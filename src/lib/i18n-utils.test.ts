import { describe, expect, it } from "vitest";
import {
  localizePortfolioData,
  normalizeLocale,
  pickLocalized,
} from "./i18n-utils";
import { DEFAULT_PORTFOLIO_DATA } from "@/data/defaults";

describe("i18n-utils", () => {
  it("normalizes unknown locales to id", () => {
    expect(normalizeLocale("en")).toBe("en");
    expect(normalizeLocale("EN")).toBe("en");
    expect(normalizeLocale("id")).toBe("id");
    expect(normalizeLocale("fr")).toBe("id");
    expect(normalizeLocale(undefined)).toBe("id");
    expect(normalizeLocale(null)).toBe("id");
  });

  it("falls back to non-empty language when active locale is empty", () => {
    expect(pickLocalized({ id: "Halo", en: "" }, "en")).toBe("Halo");
    expect(pickLocalized({ id: "", en: "Hello" }, "id")).toBe("Hello");
    expect(pickLocalized({ id: "   ", en: "Hello" }, "id")).toBe("Hello");
    expect(pickLocalized({ id: ["Satu"], en: [] }, "en")).toEqual(["Satu"]);
    expect(pickLocalized({ id: [], en: ["One"] }, "id")).toEqual(["One"]);
  });

  it("returns primitive values unchanged", () => {
    expect(pickLocalized("plain string", "en")).toBe("plain string");
  });

  it("localizes full portfolio dataset cleanly for both id and en", () => {
    const idData = localizePortfolioData(DEFAULT_PORTFOLIO_DATA, "id");
    const enData = localizePortfolioData(DEFAULT_PORTFOLIO_DATA, "en");

    expect(idData.locale).toBe("id");
    expect(enData.locale).toBe("en");
    expect(idData.skills.length).toBe(18);
    expect(enData.projects.length).toBe(5);
    expect(idData.config.author).toBe("Nathaviela Thalita Kirana");
    expect(enData.config.tagline).toBeTruthy();
  });
});
