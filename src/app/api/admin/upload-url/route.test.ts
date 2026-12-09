import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mockServerAuth = {
  auth: {
    getUser: vi.fn(),
  },
};

const mockStorageBucket = {
  createSignedUploadUrl: vi.fn(),
  getPublicUrl: vi.fn(),
};

const mockAdminClient = {
  storage: {
    from: vi.fn(() => mockStorageBucket),
  },
};

vi.mock("@/lib/supabase/server", async () => {
  const actual = await vi.importActual<typeof import("@/lib/supabase/server")>(
    "@/lib/supabase/server"
  );
  return {
    ...actual,
    createSupabaseServerClient: vi.fn(async () => mockServerAuth),
  };
});

vi.mock("@/lib/supabase/admin", () => ({
  isSupabaseAdminConfigured: vi.fn(() => true),
  createSupabaseAdminClient: vi.fn(() => mockAdminClient),
}));

import { POST } from "./route";
import { createSupabaseServerClient } from "@/lib/supabase/server";

describe("POST /api/admin/upload-url", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.ADMIN_EMAIL = "admin@nathaviela.dev";
    vi.mocked(createSupabaseServerClient).mockResolvedValue(
      mockServerAuth as never
    );
  });

  it("returns 401 when user is unauthenticated", async () => {
    mockServerAuth.auth.getUser.mockResolvedValue({
      data: { user: null },
      error: null,
    });

    const req = new NextRequest("http://localhost:3000/api/admin/upload-url", {
      method: "POST",
      body: JSON.stringify({
        filename: "photo.png",
        contentType: "image/png",
        size: 1024,
      }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 403 when authenticated user email does not match ADMIN_EMAIL", async () => {
    mockServerAuth.auth.getUser.mockResolvedValue({
      data: { user: { email: "intruder@example.com" } },
      error: null,
    });

    const req = new NextRequest("http://localhost:3000/api/admin/upload-url", {
      method: "POST",
      body: JSON.stringify({
        filename: "photo.png",
        contentType: "image/png",
        size: 1024,
      }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(403);
  });

  it("returns 400 for disallowed MIME type or oversized file", async () => {
    mockServerAuth.auth.getUser.mockResolvedValue({
      data: { user: { email: "admin@nathaviela.dev" } },
      error: null,
    });

    const badMimeReq = new NextRequest(
      "http://localhost:3000/api/admin/upload-url",
      {
        method: "POST",
        body: JSON.stringify({
          filename: "malware.exe",
          contentType: "application/x-msdownload",
          size: 1024,
        }),
        headers: { "Content-Type": "application/json" },
      }
    );

    const badMimeRes = await POST(badMimeReq);
    expect(badMimeRes.status).toBe(400);

    const tooBigReq = new NextRequest(
      "http://localhost:3000/api/admin/upload-url",
      {
        method: "POST",
        body: JSON.stringify({
          filename: "huge.mp4",
          contentType: "video/mp4",
          size: 60 * 1024 * 1024,
        }),
        headers: { "Content-Type": "application/json" },
      }
    );

    const tooBigRes = await POST(tooBigReq);
    expect(tooBigRes.status).toBe(400);
  });

  it("returns signed upload URL and publicUrl for valid admin request", async () => {
    mockServerAuth.auth.getUser.mockResolvedValue({
      data: { user: { email: "ADMIN@nathaviela.dev" } },
      error: null,
    });

    mockStorageBucket.createSignedUploadUrl.mockResolvedValue({
      data: {
        signedUrl: "https://example.supabase.co/storage/v1/upload/sign/...",
        token: "signed-token-123",
        path: "uploads/123-photo.png",
      },
      error: null,
    });

    mockStorageBucket.getPublicUrl.mockReturnValue({
      data: {
        publicUrl:
          "https://example.supabase.co/storage/v1/object/public/portfolio-media/uploads/123-photo.png",
      },
    });

    const req = new NextRequest("http://localhost:3000/api/admin/upload-url", {
      method: "POST",
      body: JSON.stringify({
        filename: "photo.png",
        contentType: "image/png",
        size: 1024 * 1024,
      }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.signedUrl).toContain("https://");
    expect(data.token).toBe("signed-token-123");
    expect(data.publicUrl).toContain("portfolio-media");
  });

  it("accepts PDF certificate uploads and infers MIME when browser sends octet-stream", async () => {
    mockServerAuth.auth.getUser.mockResolvedValue({
      data: { user: { email: "admin@nathaviela.dev" } },
      error: null,
    });

    mockStorageBucket.createSignedUploadUrl.mockResolvedValue({
      data: {
        signedUrl: "https://example.supabase.co/storage/v1/upload/sign/pdf",
        token: "pdf-token",
        path: "certificates/123-cert.pdf",
      },
      error: null,
    });

    mockStorageBucket.getPublicUrl.mockReturnValue({
      data: {
        publicUrl:
          "https://example.supabase.co/storage/v1/object/public/portfolio-media/certificates/123-cert.pdf",
      },
    });

    const req = new NextRequest("http://localhost:3000/api/admin/upload-url", {
      method: "POST",
      body: JSON.stringify({
        filename: "cert.pdf",
        contentType: "application/octet-stream",
        size: 512 * 1024,
        folder: "certificates",
      }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.token).toBe("pdf-token");
  });

  it("rejects mismatched extension vs contentType with specific 400 reason", async () => {
    mockServerAuth.auth.getUser.mockResolvedValue({
      data: { user: { email: "admin@nathaviela.dev" } },
      error: null,
    });

    const req = new NextRequest("http://localhost:3000/api/admin/upload-url", {
      method: "POST",
      body: JSON.stringify({
        filename: "photo.png",
        contentType: "application/pdf",
        size: 1024,
      }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.error).toContain("File extension does not match contentType");
  });
});
