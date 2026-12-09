import { describe, expect, it } from "vitest";
import { DEFAULT_PORTFOLIO_DATA } from "@/data/defaults";
import { formatExperiencePeriod } from "./i18n-utils";
import idMessages from "../../messages/id.json";
import enMessages from "../../messages/en.json";

describe("content alignment", () => {
  it("aligns SahabatBuku project data with Open API and SIBI description", () => {
    const sahabatBuku = DEFAULT_PORTFOLIO_DATA.projects.find(
      (p) => p.slug === "sahabatbuku"
    );

    expect(sahabatBuku).toBeDefined();
    expect(sahabatBuku?.subtitle).toEqual({
      id: "AI-Assisted Learning Platform",
      en: "AI-Assisted Learning Platform",
    });
    expect(sahabatBuku?.summary.id).toContain("Open API");
    expect(sahabatBuku?.summary.id).toContain(
      "Sistem Isyarat Bahasa Indonesia (SIBI)"
    );
    expect(sahabatBuku?.summary.en).toContain("Open API");
    expect(sahabatBuku?.summary.en).toContain(
      "Indonesian Sign Language (SIBI)"
    );
    expect(sahabatBuku?.backendSkills).toEqual(["laravel", "php", "mysql"]);
  });

  it("includes Hero.projectsCta in both id and en messages", () => {
    expect(idMessages.Hero.projectsCta).toBe("Lihat Proyek");
    expect(enMessages.Hero.projectsCta).toBe("View Projects");
  });

  it("formats experience periods cleanly without redundant years", () => {
    expect(
      formatExperiencePeriod({ start: "2026", end: "2026" }, "Sekarang")
    ).toBe("2026");
    expect(
      formatExperiencePeriod({ start: "2025", end: "2025" }, "Sekarang")
    ).toBe("2025");
    expect(
      formatExperiencePeriod({ start: "2024", end: "Present" }, "Sekarang")
    ).toBe("2024 - Sekarang");
  });
});
