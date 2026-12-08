import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPortfolioData } from "@/lib/portfolio-data";
import {
  createSupabaseAdminClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/admin";

const PinVerifySchema = z.object({
  pin: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "PIN must be 6 digits"),
});

const WINDOW_MS = 60 * 1000;
const MAX_WRONG_ATTEMPTS = 2;
const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

// In-memory sliding window fallback (works without Supabase and in unit tests)
const memoryAttempts = new Map<string, number[]>();

export function __resetPinAttemptsForTests() {
  memoryAttempts.clear();
}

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

function constantTimePinMatch(inputPin: string, expectedPin: string): boolean {
  const a = Buffer.from(inputPin, "utf8");
  const b = Buffer.from(expectedPin, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

function getRecentMemoryTimestamps(ipHash: string, now: number): number[] {
  const cutoff = now - WINDOW_MS;
  const recent = (memoryAttempts.get(ipHash) ?? []).filter((ts) => ts > cutoff);
  if (recent.length > 0) {
    memoryAttempts.set(ipHash, recent);
  } else {
    memoryAttempts.delete(ipHash);
  }
  return recent;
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

  const parsed = PinVerifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "PIN must be 6 digits" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const ipHash = hashIp(getClientIp(req));
  const now = Date.now();
  const cutoffIso = new Date(now - WINDOW_MS).toISOString();

  // Check rate limit across memory and optional Supabase pin_attempts table
  let recentTimestamps = getRecentMemoryTimestamps(ipHash, now);

  if (isSupabaseAdminConfigured()) {
    try {
      const db = createSupabaseAdminClient();
      const { data: rows, error } = await db
        .from("pin_attempts")
        .select("created_at")
        .eq("ip_hash", ipHash)
        .gte("created_at", cutoffIso)
        .order("created_at", { ascending: true });

      if (!error && rows && rows.length > recentTimestamps.length) {
        recentTimestamps = rows.map((r) => new Date(r.created_at).getTime());
      }
    } catch {
      // Fall back to in-memory window if table is not yet created
    }
  }

  if (recentTimestamps.length >= MAX_WRONG_ATTEMPTS) {
    const oldest = recentTimestamps[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + WINDOW_MS - now) / 1000)
    );
    return NextResponse.json(
      {
        error: "Too many failed attempts. Please wait before trying again.",
        retryAfterSeconds,
      },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  const expectedPin = process.env.STUDENT_CARD_PIN?.trim() || "025707";
  const matched = constantTimePinMatch(parsed.data.pin, expectedPin);

  if (!matched) {
    const updated = [...recentTimestamps, now];
    memoryAttempts.set(ipHash, updated);

    if (isSupabaseAdminConfigured()) {
      try {
        const db = createSupabaseAdminClient();
        await db.from("pin_attempts").insert({ ip_hash: ipHash });
      } catch {
        // Ignore if pin_attempts table does not exist yet
      }
    }

    const attemptsRemaining = Math.max(0, MAX_WRONG_ATTEMPTS - updated.length);
    return NextResponse.json(
      {
        error: "Invalid PIN",
        attemptsRemaining,
      },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  // Clear attempts on successful match
  memoryAttempts.delete(ipHash);
  if (isSupabaseAdminConfigured()) {
    try {
      const db = createSupabaseAdminClient();
      await db.from("pin_attempts").delete().eq("ip_hash", ipHash);
    } catch {
      // Ignore if pin_attempts table does not exist yet
    }
  }

  const portfolio = await getPortfolioData();
  const { cover } = portfolio.semester2;
  const { config } = portfolio;

  return NextResponse.json(
    {
      card: {
        nama: cover.namaSiswa,
        nis: cover.nis,
        kelas: cover.kelas,
        sekolah: "SMK Telkom Sidoarjo",
        email: config.email,
        whatsapp: config.social.whatsapp,
        github: config.social.github,
        linkedin: config.social.linkedin,
        fotoPath: cover.fotoDiriPath,
      },
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
