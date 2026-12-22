import type { Lang } from "../types/career.ts";

/**
 * The language to start in: Chinese when the first of the browser's languages this app knows is Chinese, else English.
 * Cantonese, which has a tag of its own (`yue`), is Chinese here.
 */
export function visitorLang(languages: readonly string[] = navigator.languages): Lang {
  const first = languages.find((l) => /^(zh|yue|en)(-|$)/i.test(l)) ?? "en";
  return /^en/i.test(first) ? "en" : "tc";
}
