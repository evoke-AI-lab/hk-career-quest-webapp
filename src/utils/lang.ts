import type { Lang } from "../types/career.ts";

/** The language to start in: Chinese when the first of the browser's languages this app knows is Chinese, else English. */
export function visitorLang(languages: readonly string[] = navigator.languages): Lang {
  const first = languages.find((l) => /^(zh|en)(-|$)/i.test(l)) ?? "en";
  return /^zh/i.test(first) ? "tc" : "en";
}
