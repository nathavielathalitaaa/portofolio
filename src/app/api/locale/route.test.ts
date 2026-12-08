import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";
import { LOCALE_COOKIE_NAME } from "@/lib/i18n-utils";

describe("POST /api/locale", () => {
  it("sets NEXT_LOCALE cookie to en when requested", async () => {
    const req = new NextRequest("http://localhost:3000/api/locale", {
      method: "POST",
      body: JSON.stringify({ locale: "en" }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual({ locale: "en" });
    expect(res.cookies.get(LOCALE_COOKIE_NAME)?.value).toBe("en");
  });

  it("defaults invalid locales like fr to id without crashing", async () => {
    const req = new NextRequest("http://localhost:3000/api/locale", {
      method: "POST",
      body: JSON.stringify({ locale: "fr" }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual({ locale: "id" });
    expect(res.cookies.get(LOCALE_COOKIE_NAME)?.value).toBe("id");
  });

  it("handles malformed JSON body safely by defaulting to id", async () => {
    const req = new NextRequest("http://localhost:3000/api/locale", {
      method: "POST",
      body: "{bad-json",
      headers: { "Content-Type": "application/json" },
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data).toEqual({ locale: "id" });
    expect(res.cookies.get(LOCALE_COOKIE_NAME)?.value).toBe("id");
  });
});
