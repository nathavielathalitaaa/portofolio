import type { Localized } from "@/types/portfolio";

const GTX_ENDPOINT =
  "https://translate.googleapis.com/translate_a/single?client=gtx&sl=id&tl=en&dt=t&q=";

export async function translateIdToEn(text: string): Promise<string> {
  const trimmed = text.trim();
  if (!trimmed) return text;

  try {
    const res = await fetch(`${GTX_ENDPOINT}${encodeURIComponent(trimmed)}`, {
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) {
      return text;
    }

    const json = (await res.json()) as unknown;
    if (!Array.isArray(json) || !Array.isArray(json[0])) {
      return text;
    }

    const translated = (json[0] as unknown[])
      .map((segment) =>
        Array.isArray(segment) && typeof segment[0] === "string"
          ? segment[0]
          : ""
      )
      .join("")
      .trim();

    return translated || text;
  } catch {
    return text;
  }
}

export async function translateLocalizedText(
  val: Localized<string>
): Promise<Localized<string>> {
  const source = val.id ?? "";
  if (!source.trim()) {
    return { id: source, en: val.en || source };
  }

  const translated = await translateIdToEn(source);
  return {
    id: source,
    en: translated || val.en || source,
  };
}

export async function translateLocalizedList(
  val: Localized<string[]>
): Promise<Localized<string[]>> {
  const cleanItems = (val.id ?? []).map((item) => item.trim()).filter(Boolean);
  if (cleanItems.length === 0) {
    return { id: [], en: [] };
  }

  const translatedItems = await Promise.all(
    cleanItems.map((item) => translateIdToEn(item))
  );

  return {
    id: cleanItems,
    en: translatedItems,
  };
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function translateNode(node: unknown): Promise<unknown> {
  if (Array.isArray(node)) {
    return Promise.all(node.map((item) => translateNode(item)));
  }

  if (!isPlainRecord(node)) {
    return node;
  }

  if ("id" in node && "en" in node) {
    if (typeof node.id === "string") {
      return translateLocalizedText({
        id: node.id,
        en: typeof node.en === "string" ? node.en : "",
      });
    }
    if (
      Array.isArray(node.id) &&
      node.id.every((item) => typeof item === "string")
    ) {
      return translateLocalizedList({
        id: node.id as string[],
        en: Array.isArray(node.en) ? (node.en as string[]) : [],
      });
    }
  }

  const entries = await Promise.all(
    Object.entries(node).map(async ([k, v]) => [k, await translateNode(v)])
  );
  return Object.fromEntries(entries);
}

export async function translateSemester2SectionData(
  sectionKey: string,
  data: unknown
): Promise<unknown> {
  if (sectionKey === "dtp_gallery") {
    return data;
  }
  return translateNode(data);
}
