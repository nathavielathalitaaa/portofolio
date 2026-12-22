import { describe, expect, it } from "vitest";
import { XII_SEMESTER_1_DATA } from "./xii-semester-1";
import idMessages from "../../messages/id.json";
import enMessages from "../../messages/en.json";
import inventory from "../../public/assets/semester-xii-1/metadata/certificates-inventory.json";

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

describe("xii-semester-1 verified data, metadata, & i18n", () => {
  it("matches exact student identity, academic year, and portrait path", () => {
    expect(XII_SEMESTER_1_DATA.cover.name).toBe("NATHAVIELA THALITA KIRANA");
    expect(XII_SEMESTER_1_DATA.cover.className).toBe("XII SIJA 1");
    expect(XII_SEMESTER_1_DATA.cover.semester).toBe("Semester 1");
    expect(XII_SEMESTER_1_DATA.cover.academicYear).toBe("2026/2027");
    expect(XII_SEMESTER_1_DATA.cover.photoUrl).toBe(
      "/assets/semester-xii-1/identity/portrait.webp"
    );
    expect(XII_SEMESTER_1_DATA.generalReflection).toHaveLength(3);
  });

  it("includes all 13 verified certificates (5 competitions + 8 training) matching inventory", () => {
    expect(XII_SEMESTER_1_DATA.competitions.items).toHaveLength(5);
    expect(XII_SEMESTER_1_DATA.trainingPrograms.items).toHaveLength(8);
    expect(inventory.totalCertificates).toBe(13);
    expect(inventory.certificates).toHaveLength(13);

    for (const item of [
      ...XII_SEMESTER_1_DATA.competitions.items,
      ...XII_SEMESTER_1_DATA.trainingPrograms.items,
    ]) {
      expect(item.thumbPath).toMatch(
        /^\/assets\/semester-xii-1\/certificates\/thumbs\/.+\.webp$/
      );
      expect(item.previewPath).toMatch(
        /^\/assets\/semester-xii-1\/certificates\/previews\/.+\.webp$/
      );
      expect(item.originalPath).toMatch(
        /^\/assets\/semester-xii-1\/certificates\/(competitions|training)\/.+\.(pdf|png|jpg|webp)$/
      );
    }
  });

  it("includes 7 verified visual documentation videos with posters and aspect ratios", () => {
    const videos = XII_SEMESTER_1_DATA.visualDocumentation.videos;
    expect(videos).toHaveLength(7);
    expect(videos[0].featured).toBe(true);

    videos.forEach((v, idx) => {
      const n = idx + 1;
      expect(v.src).toBe(`/assets/semester-xii-1/videos/optimized/video-${n}.mp4`);
      expect(v.poster).toBe(
        `/assets/semester-xii-1/videos/posters/poster-${n}.webp`
      );
      expect(v.durationSeconds).toBeGreaterThan(0);
      expect(v.aspectRatio).toBe(n <= 5 ? "9/16" : "16/9");
    });
  });

  it("keeps hydroponic character achievement media slots empty", () => {
    expect(XII_SEMESTER_1_DATA.characterAchievement.mainMediaUrl).toBe("");
    expect(XII_SEMESTER_1_DATA.characterAchievement.finalMediaUrl).toBe("");
    expect(XII_SEMESTER_1_DATA.characterAchievement.plants).toHaveLength(2);
  });

  it("keeps XiiSemester1 and Nav.xiiSemester1 keys 1-to-1 between id.json and en.json", () => {
    expect(idMessages.Nav.xiiSemester1).toBe("XII Semester 1");
    expect(enMessages.Nav.xiiSemester1).toBe("XII Semester 1");

    expect(idMessages.XiiSemester1.sections.pesanNumber).toBe("06");
    expect(enMessages.XiiSemester1.sections.pesanNumber).toBe("06");
    expect(idMessages.XiiSemester1.sections.portfolioCountLabel).toContain(
      "{count}"
    );
    expect(enMessages.XiiSemester1.sections.portfolioCountLabel).toContain(
      "{count}"
    );
    expect(idMessages.XiiSemester1.cover.subKicker).toBe(
      "Target Pengembangan Siswa"
    );
    expect(enMessages.XiiSemester1.cover.subKicker).toBe(
      "Student Growth Targets"
    );
    expect(idMessages.XiiSemester1.colophon.exportZine).toBe(
      "Ekspor Edisi PDF"
    );
    expect(enMessages.XiiSemester1.colophon.exportZine).toBe(
      "Export Issue PDF"
    );
    expect(idMessages.XiiSemester1.sections.statusDraft).toBe("DRAFT");
    expect(enMessages.XiiSemester1.sections.statusFilled).toBe("FILLED");
    expect(idMessages.XiiSemester1.sections.refAnchorA).toBe("REF. A");
    expect(enMessages.XiiSemester1.sections.refAnchorB).toBe("REF. B");

    const idKeys = collectLeafKeys(
      idMessages.XiiSemester1 as Record<string, unknown>
    );
    const enKeys = collectLeafKeys(
      enMessages.XiiSemester1 as Record<string, unknown>
    );

    expect(idKeys).toEqual(enKeys);
    expect(idKeys.length).toBeGreaterThan(25);
  });
});
