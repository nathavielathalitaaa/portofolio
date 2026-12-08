import { describe, expect, it } from "vitest";
import {
  escapeJsonLd,
  safeHexColor,
  safeHref,
  safeMediaUrl,
  sanitizeSlug,
  SiteConfigSchema,
  SkillSchema,
} from "./sanitize";
import { DEFAULT_PORTFOLIO_DATA } from "@/data/defaults";

describe("sanitize utilities", () => {
  describe("safeHref", () => {
    it("allows https, http, mailto, tel, and relative / paths", () => {
      expect(safeHref("https://example.com/path")).toBe(
        "https://example.com/path"
      );
      expect(safeHref("http://localhost:3000")).toBe("http://localhost:3000");
      expect(safeHref("mailto:heythismyword@gmail.com")).toBe(
        "mailto:heythismyword@gmail.com"
      );
      expect(safeHref("tel:+6289530025707")).toBe("tel:+6289530025707");
      expect(safeHref("/semester-2")).toBe("/semester-2");
    });

    it("rejects javascript:, data:, vbscript:, protocol-relative //, and empty", () => {
      expect(safeHref("javascript:alert(1)")).toBe("#");
      expect(safeHref("  JaVaScRiPt:alert(1)")).toBe("#");
      expect(safeHref("data:text/html,<script>alert(1)</script>")).toBe("#");
      expect(safeHref("vbscript:msgbox(1)")).toBe("#");
      expect(safeHref("//evil.example.com")).toBe("#");
      expect(safeHref("")).toBe("#");
    });
  });

  describe("safeMediaUrl", () => {
    it("allows https, http, and relative / paths", () => {
      expect(safeMediaUrl("https://cdn.example.com/img.png")).toBe(
        "https://cdn.example.com/img.png"
      );
      expect(safeMediaUrl("/assets/HRIS_SINERGI.png")).toBe(
        "/assets/HRIS_SINERGI.png"
      );
    });

    it("rejects javascript:, data:, mailto:, and protocol-relative //", () => {
      expect(safeMediaUrl("javascript:alert(1)")).toBe("");
      expect(safeMediaUrl("data:text/html,<script>1</script>")).toBe("");
      expect(safeMediaUrl("data:image/svg+xml,<svg/>")).toBe("");
      expect(safeMediaUrl("//evil.com/x.png")).toBe("");
      expect(safeMediaUrl("")).toBe("");
    });
  });

  describe("safeHexColor", () => {
    it("accepts valid 3-char and 6-char hex colors", () => {
      expect(safeHexColor("#fff")).toBe("#fff");
      expect(safeHexColor("#38BDF8")).toBe("#38BDF8");
    });

    it("rejects CSS injection payloads and returns fallback", () => {
      expect(safeHexColor("red; background: url(evil)")).toBe("#38bdf8");
      expect(safeHexColor("#12345", "#000000")).toBe("#000000");
      expect(safeHexColor("rgb(0,0,0)")).toBe("#38bdf8");
    });
  });

  describe("sanitizeSlug", () => {
    it("normalizes to lowercase [a-z0-9_-] max 48 chars", () => {
      expect(sanitizeSlug("  React.JS / Next! ")).toBe("react-js-next");
      expect(sanitizeSlug("my_skill-01")).toBe("my_skill-01");
      expect(sanitizeSlug("a".repeat(80)).length).toBe(48);
    });
  });

  describe("escapeJsonLd", () => {
    it("escapes < characters to prevent </script> breakout", () => {
      const output = escapeJsonLd({ name: "</script><script>alert(1)</script>" });
      expect(output).not.toContain("<");
      expect(output).toContain("\\u003c/script>");
    });
  });

  describe("Zod schemas", () => {
    it("validates default siteConfig and skill", () => {
      expect(SiteConfigSchema.safeParse(DEFAULT_PORTFOLIO_DATA.config).success).toBe(
        true
      );
      expect(SkillSchema.safeParse(DEFAULT_PORTFOLIO_DATA.skills[0]).success).toBe(
        true
      );
    });
  });
});
