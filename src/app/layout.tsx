import type { Metadata } from "next";
import { Instrument_Serif, Space_Grotesk, Unbounded } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { Providers } from "@/components/providers";
import { SiteFrame } from "@/components/site-frame";
import { localizePortfolioData, normalizeLocale } from "@/lib/i18n-utils";
import { getPortfolioData } from "@/lib/portfolio-data";
import { escapeJsonLd } from "@/lib/sanitize";
import "./globals.css";

export const dynamic = "force-dynamic";

const spaceGroteskSans = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-editorial",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const [rawLocale, rawData] = await Promise.all([
    getLocale(),
    getPortfolioData(),
  ]);
  const locale = normalizeLocale(rawLocale);
  const { config } = localizePortfolioData(rawData, locale);

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || config.siteUrl || "http://localhost:3000";

  return {
    metadataBase: new URL(siteUrl),
    alternates: { canonical: "./" },
    title: config.title,
    description: config.descriptionLong,
    keywords: config.keywords,
    authors: [{ name: config.author }],
    openGraph: {
      title: config.title,
      description: config.descriptionShort,
      url: siteUrl,
      images: [
        {
          url: "/assets/profile.png",
          width: 800,
          height: 600,
          alt: `${config.author} Portfolio Preview`,
        },
      ],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: config.title,
      description: config.descriptionShort,
      images: ["/assets/profile.png"],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [rawLocale, messages, rawData] = await Promise.all([
    getLocale(),
    getMessages(),
    getPortfolioData(),
  ]);
  const locale = normalizeLocale(rawLocale);
  const { config } = localizePortfolioData(rawData, locale);

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: config.author,
    url: config.siteUrl,
    description: config.tagline,
    sameAs: [
      config.social.github,
      config.social.linkedin,
      config.social.instagram,
    ].filter(Boolean),
  };

  return (
    <html
      lang={locale}
      className={[
        spaceGroteskSans.variable,
        unbounded.variable,
        instrumentSerif.variable,
        "font-sans",
      ].join(" ")}
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: escapeJsonLd(personJsonLd) }}
        />
      </head>
      <body>
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Providers rawData={rawData}>
            <SiteFrame>{children}</SiteFrame>
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
