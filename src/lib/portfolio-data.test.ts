import { afterEach, describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
import { DEFAULT_PORTFOLIO_DATA } from "@/data/defaults";
import { getPortfolioData } from "./portfolio-data";

describe("getPortfolioData", () => {
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const originalAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  afterEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl;
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = originalAnon;
    vi.restoreAllMocks();
  });

  it("returns DEFAULT_PORTFOLIO_DATA without throwing when Supabase env vars are unset", async () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    const data = await getPortfolioData();
    expect(data).toEqual(DEFAULT_PORTFOLIO_DATA);
  });

  it("falls back per-table when Supabase returns empty skills or errored tables", async () => {
    const customConfigRow = {
      id: 1,
      title: { id: "Custom ID", en: "Custom EN" },
      author: "Nathaviela Thalita Kirana",
      author_first_name: "Nathaviela",
      author_last_name: "Thalita",
      tagline: { id: "AI Builder", en: "AI Builder" },
      description_short: { id: "Short ID", en: "Short EN" },
      description_long: { id: "Long ID", en: "Long EN" },
      email: "heythismyword@gmail.com",
      site_url: "https://nathaviela.vercel.app",
      resume_url: "",
      semester1_url: "https://refleksi-siswa-zc2zpz1.gamma.site/nathaviela",
      github_username: "nathavielathalitaaa",
      github_repo: "portofolio",
      social: DEFAULT_PORTFOLIO_DATA.config.social,
      keywords: ["AI"],
    };

    const mockSupabase = {
      from: (table: string) => ({
        select: () => {
          if (table === "site_config") {
            return {
              eq: () => ({
                maybeSingle: async () => ({ data: customConfigRow, error: null }),
              }),
            };
          }
          if (table === "skills") {
            return {
              order: async () => ({ data: [], error: null }),
            };
          }
          if (table === "experiences") {
            return {
              order: async () => ({
                data: null,
                error: new Error("permission denied"),
              }),
            };
          }
          if (table === "projects") {
            return {
              order: async () => ({ data: [], error: null }),
            };
          }
          return Promise.resolve({ data: [], error: null });
        },
      }),
    } as unknown as SupabaseClient;

    const data = await getPortfolioData(mockSupabase);

    expect(data.config.title).toEqual({ id: "Custom ID", en: "Custom EN" });
    expect(data.skills).toEqual(DEFAULT_PORTFOLIO_DATA.skills);
    expect(data.experiences).toEqual(DEFAULT_PORTFOLIO_DATA.experiences);
    expect(data.projects).toEqual(DEFAULT_PORTFOLIO_DATA.projects);
    expect(data.semester2).toEqual(DEFAULT_PORTFOLIO_DATA.semester2);
  });
});
