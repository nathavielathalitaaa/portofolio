import type { MetadataRoute } from "next";
import { DEFAULT_PORTFOLIO_DATA } from "@/data/defaults";

export default function robots(): MetadataRoute.Robots {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    DEFAULT_PORTFOLIO_DATA.config.siteUrl ||
    "http://localhost:3000";

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/admin", "/admin/login"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
