import type { SkillLocalized } from "@/types/portfolio";

const MAX_KEYBOARD_SKILLS = 96;

const FALLBACK_SKILL: SkillLocalized = {
  id: "fallback-react",
  slug: "react",
  label: "React",
  shortDescription: "UI library for interactive web applications.",
  color: "#61dafb",
  keyboardColor: "#61dafb",
  icon: "/assets/keyboard/logos/react.svg",
  keyboardIcon: "/assets/keyboard/logos/react.svg",
  shortcut: "R",
  sortOrder: 0,
};

/**
 * Ensures the 3D keyboard receives between 1 and 96 skills with unique slugs
 * and valid icon paths, satisfying @chibi3d/runtime's createKeyboardScene contract.
 */
export function sanitizeKeyboardSkills(
  skills: SkillLocalized[]
): SkillLocalized[] {
  const seen = new Set<string>();
  const sanitized: SkillLocalized[] = [];

  for (const skill of skills) {
    const slug = skill.slug.trim().toLowerCase();
    if (!slug || seen.has(slug)) {
      continue;
    }
    seen.add(slug);

    const icon =
      skill.icon?.trim() || `/assets/keyboard/logos/${slug}.svg`;
    const keyboardIcon =
      skill.keyboardIcon?.trim() || icon;

    sanitized.push({
      ...skill,
      slug,
      icon,
      keyboardIcon,
    });

    if (sanitized.length >= MAX_KEYBOARD_SKILLS) {
      break;
    }
  }

  return sanitized.length > 0 ? sanitized : [FALLBACK_SKILL];
}
