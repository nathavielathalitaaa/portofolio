import type { MetadataRoute } from "next";
import { DEFAULT_PORTFOLIO_DATA } from "@/data/defaults";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    DEFAULT_PORTFOLIO_DATA.config.siteUrl ||
    "http://localhost:3000";

  return [
    {
      url: siteUrl,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteUrl}/xi-semester-2`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/xii-semester-1`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
  ];
}
