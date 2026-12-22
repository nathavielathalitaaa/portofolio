import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/lib/supabase/admin", () => ({
  isSupabaseAdminConfigured: vi.fn(() => false),
  createSupabaseAdminClient: vi.fn(),
}));

import { POST, __resetPinAttemptsForTests } from "./route";

describe("POST /api/student-card/verify", () => {
  const originalPin = process.env.STUDENT_CARD_PIN;

  beforeEach(() => {
    vi.clearAllMocks();
    __resetPinAttemptsForTests();
    process.env.STUDENT_CARD_PIN = "025707";
  });

  afterEach(() => {
    if (originalPin !== undefined) {
      process.env.STUDENT_CARD_PIN = originalPin;
    } else {
      delete process.env.STUDENT_CARD_PIN;
    }
  });

  it("returns 400 for non-6-digit PIN format", async () => {
    const req = new NextRequest("http://localhost:3000/api/student-card/verify", {
      method: "POST",
      body: JSON.stringify({ pin: "abc" }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.1",
      },
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 401 with attemptsRemaining on wrong PIN and locks out with 429 after 2 failures", async () => {
    const makeReq = (pin: string) =>
      new NextRequest("http://localhost:3000/api/student-card/verify", {
        method: "POST",
        body: JSON.stringify({ pin }),
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "198.51.100.2",
        },
      });

    // 1st wrong attempt -> 401, 1 attempt remaining
    const res1 = await POST(makeReq("111111"));
    const data1 = await res1.json();
    expect(res1.status).toBe(401);
    expect(data1.attemptsRemaining).toBe(1);

    // 2nd wrong attempt -> 401, 0 attempts remaining
    const res2 = await POST(makeReq("222222"));
    const data2 = await res2.json();
    expect(res2.status).toBe(401);
    expect(data2.attemptsRemaining).toBe(0);

    // 3rd attempt within 60s -> 429 with retryAfterSeconds (even if PIN is right)
    const res3 = await POST(makeReq("025707"));
    const data3 = await res3.json();
    expect(res3.status).toBe(429);
    expect(data3.retryAfterSeconds).toBeGreaterThan(0);
    expect(data3.retryAfterSeconds).toBeLessThanOrEqual(60);
  });

  it("returns 200 with full Student ID card data on valid PIN and clears prior failures", async () => {
    const ip = "198.51.100.3";

    // 1st wrong attempt
    const failRes = await POST(
      new NextRequest("http://localhost:3000/api/student-card/verify", {
        method: "POST",
        body: JSON.stringify({ pin: "999999" }),
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
      })
    );
    expect(failRes.status).toBe(401);

    // Correct PIN
    const okRes = await POST(
      new NextRequest("http://localhost:3000/api/student-card/verify", {
        method: "POST",
        body: JSON.stringify({ pin: "025707" }),
        headers: { "Content-Type": "application/json", "x-forwarded-for": ip },
      })
    );
    const data = await okRes.json();

    expect(okRes.status).toBe(200);
    expect(data.card).toMatchObject({
      nama: "NATHAVIELA THALITA KIRANA",
      nis: "1164/0182.065",
      kelas: "XI SIJA 1",
      sekolah: "SMK Telkom Sidoarjo",
      email: "heythismyword@gmail.com",
      fotoPath: "/assets/IDENTITAS_SEMESTER2.webp",
    });
    expect(data.card.whatsapp).toContain("6289530025707");
    expect(data.card.github).toContain("github.com");
  });
});
