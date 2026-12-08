import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mockAdminClient = {
  from: vi.fn(),
};

vi.mock("@/lib/supabase/admin", () => ({
  isSupabaseAdminConfigured: vi.fn(() => false),
  createSupabaseAdminClient: vi.fn(() => mockAdminClient),
}));

vi.mock("resend", () => ({
  Resend: vi.fn().mockImplementation(() => ({
    emails: {
      send: vi.fn().mockResolvedValue({ data: { id: "email-1" }, error: null }),
    },
  })),
}));

import { POST } from "./route";
import { isSupabaseAdminConfigured } from "@/lib/supabase/admin";

describe("POST /api/send", () => {
  const originalResend = process.env.RESEND_API_KEY;

  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.RESEND_API_KEY;
    vi.mocked(isSupabaseAdminConfigured).mockReturnValue(false);
  });

  afterEach(() => {
    if (originalResend) {
      process.env.RESEND_API_KEY = originalResend;
    } else {
      delete process.env.RESEND_API_KEY;
    }
  });

  it("rejects requests when honeypot website field is filled", async () => {
    const req = new NextRequest("http://localhost:3000/api/send", {
      method: "POST",
      body: JSON.stringify({
        fullName: "Spam Bot",
        email: "bot@example.com",
        message: "Buy cheap things right now!",
        website: "https://spam.example.com",
      }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("rejects invalid email or short message with 400", async () => {
    const req = new NextRequest("http://localhost:3000/api/send", {
      method: "POST",
      body: JSON.stringify({
        fullName: "N",
        email: "not-an-email",
        message: "short",
        website: "",
      }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 429 when IP hash exceeds 5 requests in 10 minutes", async () => {
    vi.mocked(isSupabaseAdminConfigured).mockReturnValue(true);

    mockAdminClient.from.mockReturnValue({
      select: () => ({
        eq: () => ({
          gte: async () => ({ count: 5, error: null }),
        }),
      }),
    });

    const req = new NextRequest("http://localhost:3000/api/send", {
      method: "POST",
      body: JSON.stringify({
        fullName: "Nathaviela User",
        email: "user@example.com",
        message: "Hello, this is a valid message for testing rate limit.",
        website: "",
      }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.10",
      },
    });

    const res = await POST(req);
    expect(res.status).toBe(429);
  });

  it("saves to Supabase when configured and under rate limit", async () => {
    vi.mocked(isSupabaseAdminConfigured).mockReturnValue(true);
    const insertMock = vi.fn().mockResolvedValue({ error: null });

    mockAdminClient.from.mockReturnValue({
      select: () => ({
        eq: () => ({
          gte: async () => ({ count: 1, error: null }),
        }),
      }),
      insert: insertMock,
    });

    const req = new NextRequest("http://localhost:3000/api/send", {
      method: "POST",
      body: JSON.stringify({
        fullName: "Nathaviela User",
        email: "user@example.com",
        message: "Hello, this is a valid message for testing persistence.",
        website: "",
      }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.11",
      },
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(insertMock).toHaveBeenCalledTimes(1);
  });

  it("gracefully falls back when neither Supabase nor Resend is configured", async () => {
    const req = new NextRequest("http://localhost:3000/api/send", {
      method: "POST",
      body: JSON.stringify({
        fullName: "Local Tester",
        email: "tester@example.com",
        message: "Testing graceful fallback without env keys.",
        website: "",
      }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(data.mode).toBe("fallback");
  });
});
