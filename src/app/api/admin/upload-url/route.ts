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
const MIME_TO_EXTENSIONS: Record<string, string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
  "image/svg+xml": [".svg"],
  "image/avif": [".avif"],
  "video/mp4": [".mp4"],
  "video/webm": [".webm"],
};

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store",
};

function isAllowedMimeType(mime: string): boolean {
  return Object.prototype.hasOwnProperty.call(
    MIME_TO_EXTENSIONS,
    mime.trim().toLowerCase()
  );
}

function hasMatchingExtension(filename: string, mime: string): boolean {
  const allowedExts = MIME_TO_EXTENSIONS[mime.trim().toLowerCase()];
  if (!allowedExts) return false;
  const lowerName = filename.trim().toLowerCase();
  return allowedExts.some((ext) => lowerName.endsWith(ext));
}

const UploadRequestSchema = z
  .object({
    filename: z.string().trim().min(1).max(200),
    contentType: z
      .string()
      .trim()
      .refine(isAllowedMimeType, "Disallowed file MIME type"),
    size: z.number().int().positive().max(MAX_UPLOAD_BYTES),
    folder: z.string().trim().optional().default("uploads"),
  })
  .refine((data) => hasMatchingExtension(data.filename, data.contentType), {
    message: "File extension does not match contentType",
    path: ["filename"],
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
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    assertAdminEmail(user.email, process.env.ADMIN_EMAIL);
  } catch {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Supabase Storage is not configured" },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const parsed = UploadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid upload metadata" },
      { status: 400, headers: NO_STORE_HEADERS }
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
      { error: "Failed to create signed upload URL" },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  const {
    data: { publicUrl },
  } = bucket.getPublicUrl(data.path);

  return NextResponse.json(
    {
      signedUrl: data.signedUrl,
      token: data.token,
      path: data.path,
      publicUrl,
    },
    { headers: NO_STORE_HEADERS }
  );
}
