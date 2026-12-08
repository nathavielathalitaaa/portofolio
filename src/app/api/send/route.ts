import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { DEFAULT_PORTFOLIO_DATA } from "@/data/defaults";
import { stripControlChars } from "@/lib/sanitize";
import {
  createSupabaseAdminClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/admin";

const ContactSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(10).max(5000),
  website: z.string().optional().default(""),
});

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

function getClientIp(req: NextRequest): string {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function hashIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex");
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const fullName = stripControlChars(parsed.data.fullName).trim();
  const email = stripControlChars(parsed.data.email).trim();
  const message = parsed.data.message.replace(/\r\n?/g, "\n").trim();
  const website = parsed.data.website;

  if (website.trim().length > 0 || fullName.length < 2 || message.length < 10) {
    return NextResponse.json(
      { error: "Invalid submission" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const ipHash = hashIp(getClientIp(req));
  let persisted = false;
  let emailed = false;

  if (isSupabaseAdminConfigured()) {
    const supabaseAdmin = createSupabaseAdminClient();
    const windowStart = new Date(
      Date.now() - RATE_LIMIT_WINDOW_MS
    ).toISOString();

    const { count, error: countError } = await supabaseAdmin
      .from("contact_messages")
      .select("id", { count: "exact", head: true })
      .eq("ip_hash", ipHash)
      .gte("created_at", windowStart);

    if (!countError && (count ?? 0) >= RATE_LIMIT_MAX_REQUESTS) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const { error: insertError } = await supabaseAdmin
      .from("contact_messages")
      .insert({
        full_name: fullName,
        email,
        message,
        ip_hash: ipHash,
        is_read: false,
      });

    if (insertError) {
      return NextResponse.json(
        { error: "Failed to save message" },
        { status: 500, headers: NO_STORE_HEADERS }
      );
    }
    persisted = true;
  }

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const resend = new Resend(resendKey);
      const recipient =
        process.env.ADMIN_EMAIL || DEFAULT_PORTFOLIO_DATA.config.email;

      await resend.emails.send({
        from: "Portfolio Contact <onboarding@resend.dev>",
        to: [recipient],
        replyTo: email,
        subject: `Portfolio Message from ${fullName}`,
        text: `Name: ${fullName}\nEmail: ${email}\n\n${message}`,
      });
      emailed = true;
    } catch {
      // Do not fail the request if Supabase persistence already succeeded
    }
  }

  const mode = persisted || emailed ? "live" : "fallback";
  return NextResponse.json(
    { ok: true, mode, persisted, emailed },
    { headers: NO_STORE_HEADERS }
  );
}
