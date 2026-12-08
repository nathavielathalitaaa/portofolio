import { describe, expect, it } from "vitest";
import { sanitizeKeyboardSkills } from "./keyboard-sanitize";
import type { SkillLocalized } from "@/types/portfolio";

function makeSkill(overrides: Partial<SkillLocalized> & { slug: string }): SkillLocalized {
  return {
    id: overrides.id ?? overrides.slug,
    slug: overrides.slug,
    label: overrides.label ?? overrides.slug.toUpperCase(),
    shortDescription: overrides.shortDescription ?? `${overrides.slug} description`,
    color: overrides.color ?? "#ffffff",
    keyboardColor: overrides.keyboardColor ?? "#111111",
    icon: overrides.icon ?? `/assets/keyboard/logos/${overrides.slug}.svg`,
    keyboardIcon: overrides.keyboardIcon ?? `/assets/keyboard/logos/${overrides.slug}.svg`,
    shortcut: overrides.shortcut ?? "R",
    sortOrder: overrides.sortOrder ?? 1,
  };
}

describe("sanitizeKeyboardSkills", () => {
  it("deduplicates skills with identical slugs (case-insensitive)", () => {
    const input = [
      makeSkill({ id: "1", slug: "react", label: "React" }),
      makeSkill({ id: "2", slug: "React", label: "React Duplicate" }),
      makeSkill({ id: "3", slug: "nextjs", label: "Next.js" }),
    ];

    const result = sanitizeKeyboardSkills(input);
    expect(result).toHaveLength(2);
    expect(result.map((s) => s.slug)).toEqual(["react", "nextjs"]);
  });

  it("caps the list at 96 skills", () => {
    const input = Array.from({ length: 120 }, (_, i) =>
      makeSkill({ id: String(i), slug: `skill-${i}`, sortOrder: i })
    );

    const result = sanitizeKeyboardSkills(input);
    expect(result).toHaveLength(96);
    expect(result[0].slug).toBe("skill-0");
    expect(result[95].slug).toBe("skill-95");
  });

  it("falls back to a safe placeholder skill when given an empty array", () => {
    const result = sanitizeKeyboardSkills([]);
    expect(result.length).toBeGreaterThanOrEqual(1);
    expect(result[0].slug).toBeTruthy();
    expect(result[0].keyboardIcon).toBeTruthy();
  });

  it("filters out entries with empty slugs and normalizes missing icons", () => {
    const input = [
      makeSkill({ id: "1", slug: "   " }),
      makeSkill({ id: "2", slug: "python", keyboardIcon: "" }),
    ];

    const result = sanitizeKeyboardSkills(input);
    expect(result).toHaveLength(1);
    expect(result[0].slug).toBe("python");
    expect(result[0].keyboardIcon).toBe("/assets/keyboard/logos/python.svg");
  });
});
