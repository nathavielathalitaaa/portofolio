import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createSupabaseAdminClient,
  isSupabaseAdminConfigured,
} from "@/lib/supabase/admin";
import {
  assertAdminEmail,
  createSupabaseServerClient,
} from "@/lib/supabase/server";

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
const ALLOWED_VIDEO_MIMES = new Set(["video/mp4", "video/webm"]);

function isAllowedMimeType(mime: string): boolean {
  const normalized = mime.trim().toLowerCase();
  return normalized.startsWith("image/") || ALLOWED_VIDEO_MIMES.has(normalized);
}

const UploadRequestSchema = z.object({
  filename: z.string().trim().min(1).max(200),
  contentType: z
    .string()
    .trim()
    .refine(isAllowedMimeType, "Only image/*, video/mp4, or video/webm allowed"),
  size: z.number().int().positive().max(MAX_UPLOAD_BYTES),
  folder: z.string().trim().optional().default("uploads"),
});

function sanitizeFilename(name: string): string {
  const base = name.split(/[/\\]/).pop() || "upload";
  return base.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function sanitizeFolder(folder: string): string {
  const cleaned = folder.replace(/[^a-zA-Z0-9_-]/g, "");
  return cleaned || "uploads";
}

export async function POST(req: NextRequest) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    assertAdminEmail(user.email, process.env.ADMIN_EMAIL);
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Supabase Storage is not configured" },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = UploadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid upload metadata", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { filename, folder } = parsed.data;
  const objectPath = `${sanitizeFolder(folder)}/${Date.now()}-${sanitizeFilename(filename)}`;

  const adminClient = createSupabaseAdminClient();
  const bucket = adminClient.storage.from("portfolio-media");

  const { data, error: signError } =
    await bucket.createSignedUploadUrl(objectPath);

  if (signError || !data) {
    return NextResponse.json(
      { error: signError?.message || "Failed to create signed upload URL" },
      { status: 500 }
    );
  }

  const {
    data: { publicUrl },
  } = bucket.getPublicUrl(data.path);

  return NextResponse.json({
    signedUrl: data.signedUrl,
    token: data.token,
    path: data.path,
    publicUrl,
  });
}
