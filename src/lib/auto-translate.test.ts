import { afterEach, describe, expect, it, vi } from "vitest";
import {
  translateIdToEn,
  translateLocalizedList,
  translateLocalizedText,
  translateSemester2SectionData,
} from "./auto-translate";

describe("auto-translate", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("translates Indonesian text to English via Google GTX endpoint", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [[["Hello world", "Halo dunia", null, null, 10]]],
      })
    );

    const result = await translateIdToEn("Halo dunia");
    expect(result).toBe("Hello world");
  });

  it("falls back to original text when fetch fails or returns non-200", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
      })
    );

    const result = await translateIdToEn("Halo dunia");
    expect(result).toBe("Halo dunia");

    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline")));
    const offlineResult = await translateIdToEn("Selamat pagi");
    expect(offlineResult).toBe("Selamat pagi");
  });

  it("translateLocalizedText updates en from id and handles empty strings", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [[["Software Engineer", "Insinyur Perangkat Lunak"]]],
      })
    );

    const res = await translateLocalizedText({
      id: "Insinyur Perangkat Lunak",
      en: "",
    });
    expect(res).toEqual({
      id: "Insinyur Perangkat Lunak",
      en: "Software Engineer",
    });

    const emptyRes = await translateLocalizedText({ id: "", en: "" });
    expect(emptyRes).toEqual({ id: "", en: "" });
  });

  it("translateLocalizedList translates each non-empty item in id", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: async () => [[["First item", "Poin pertama"]]],
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => [[["Second item", "Poin kedua"]]],
        })
    );

    const res = await translateLocalizedList({
      id: ["Poin pertama", "", "Poin kedua"],
      en: [],
    });

    expect(res).toEqual({
      id: ["Poin pertama", "Poin kedua"],
      en: ["First item", "Second item"],
    });
  });

  it("translateSemester2SectionData recursively translates { id, en } nodes", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [[["Translated text", "Teks asli"]]],
      })
    );

    const output = (await translateSemester2SectionData("cover", {
      judulKreatif: { id: "Teks asli", en: "" },
      namaSiswa: "NATHAVIELA THALITA KIRANA",
      nested: [{ label: { id: "Teks asli", en: "Old" } }],
    })) as {
      judulKreatif: { id: string; en: string };
      namaSiswa: string;
      nested: Array<{ label: { id: string; en: string } }>;
    };

    expect(output.judulKreatif).toEqual({
      id: "Teks asli",
      en: "Translated text",
    });
    expect(output.namaSiswa).toBe("NATHAVIELA THALITA KIRANA");
    expect(output.nested[0].label).toEqual({
      id: "Teks asli",
      en: "Translated text",
    });
  });
});
