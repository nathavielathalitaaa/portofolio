import { describe, expect, it } from "vitest";
import { XII_SEMESTER_1_DATA } from "./xii-semester-1";
import idMessages from "../../messages/id.json";
import enMessages from "../../messages/en.json";

function collectLeafKeys(obj: Record<string, unknown>, prefix = ""): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const nextKey = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "object" && v !== null && !Array.isArray(v)) {
      keys.push(...collectLeafKeys(v as Record<string, unknown>, nextKey));
    } else {
      keys.push(nextKey);
    }
  }
  return keys.sort();
}

describe("xii-semester-1 data & i18n", () => {
  it("matches exact student identity and academic year", () => {
    expect(XII_SEMESTER_1_DATA.cover.name).toBe("NATHAVIELA THALITA KIRANA");
    expect(XII_SEMESTER_1_DATA.cover.className).toBe("XII SIJA 1");
    expect(XII_SEMESTER_1_DATA.cover.semester).toBe("Semester 1");
    expect(XII_SEMESTER_1_DATA.cover.academicYear).toBe("2026/2027");
  });

  it("keeps all media slots empty by default without fake photos", () => {
    expect(XII_SEMESTER_1_DATA.cover.photoUrl).toBe("");
    expect(XII_SEMESTER_1_DATA.characterAchievement.mainMediaUrl).toBe("");
    expect(XII_SEMESTER_1_DATA.characterAchievement.finalMediaUrl).toBe("");
    for (const slot of XII_SEMESTER_1_DATA.participationGallery.gallery) {
      expect(slot.src).toBe("");
    }
  });

  it("keeps XiiSemester1 and Nav.xiiSemester1 keys 1-to-1 between id.json and en.json", () => {
    expect(idMessages.Nav.xiiSemester1).toBe("XII Semester 1");
    expect(enMessages.Nav.xiiSemester1).toBe("XII Semester 1");

    const idKeys = collectLeafKeys(
      idMessages.XiiSemester1 as Record<string, unknown>
    );
    const enKeys = collectLeafKeys(
      enMessages.XiiSemester1 as Record<string, unknown>
    );

    expect(idKeys).toEqual(enKeys);
    expect(idKeys.length).toBeGreaterThan(20);
  });
});
