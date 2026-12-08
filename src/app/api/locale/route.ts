import { NextRequest, NextResponse } from "next/server";
import { LOCALE_COOKIE_NAME, normalizeLocale } from "@/lib/i18n-utils";

export async function POST(req: NextRequest) {
  let rawLocale: string | null = null;
  try {
    const body = await req.json();
    if (body && typeof body.locale === "string") {
      rawLocale = body.locale;
    }
  } catch {
    // Malformed or empty JSON safely falls back to default locale ('id')
  }

  const locale = normalizeLocale(rawLocale);
  const response = NextResponse.json({ locale }, { status: 200 });

  response.cookies.set(LOCALE_COOKIE_NAME, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  return response;
}
