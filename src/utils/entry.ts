import type { Lang } from "../types/career.ts";

export type GuideView = "riasec" | "characters" | "profiles";
export type OpenGuide = (view: "riasec" | "characters") => void;
const launchKeys = ["sample", "chapter", "view", "profile", "category", "practice", "stage", "hk", "cards", "format", "article", "topic"];
const validCode = (code: string) => /^[RIASEC]{3}$/.test(code) && new Set(code).size === 3;

export function entryCategory(params: URLSearchParams) {
  const key=params.get("category")?.toUpperCase() || "";
  return params.get("view")==="characters" && /^[RIASEC]{2}$/.test(key) && key[0]!==key[1] ? key : "";
}

function clearLaunch(params: URLSearchParams, language: Lang) {
  for (const key of launchKeys) params.delete(key);
  params.set("lang", language);
}

// file: permits changing only the fragment without reloading the app. Read the
// offline route before loading a sample, a selection or its chapter.
export function entryParams(url: URL) {
  const params = new URLSearchParams(url.search);
  const route = /^#(home|cards|quiz|riasec|characters|[RIASEC]{3})-(en|tc)$/.exec(url.hash);
  if (url.protocol === "file:" && route) {
    const [, page, lang] = route;
    clearLaunch(params, lang === "tc" ? "tc" : "en");
    if (validCode(page)) params.set("profile", page);
    else if (page !== "home") params.set("view", page);
  }
  return params;
}

export function homeUrl(current: URL, language: Lang) {
  const url = new URL(current);
  if (url.protocol === "file:") url.hash = "home-" + language;
  else {
    clearLaunch(url.searchParams, language);
    url.hash = "";
  }
  return url;
}

// Only explicit public directory selections may set a profile URL.
// The quiz never routes a student's result through this function.
export function guideUrl(current: URL, language: Lang, view: GuideView | "quiz" | "cards", code?: string) {
  const url = homeUrl(current, language);
  const page = view === "profiles" ? (code && validCode(code) ? code : "characters") : view;
  if (url.protocol === "file:") url.hash = "#" + page + "-" + language;
  else url.searchParams.set(validCode(page) ? "profile" : "view", page);
  return url;
}

// Older links identify picture-pair examples. A new visitor starts with individual ratings.
export function entryFormat(params: URLSearchParams) {
  const sample = params.get("sample");
  if (params.get("practice") === "1" || params.get("format") === "pairs") return "hybrid";
  if (sample && (params.get("format") !== "ratings" ||
      !["tech","creative","applied","healthNoBlood"].includes(sample))) return "hybrid";
  return "ratings";
}

export function entryView(params: URLSearchParams, hasSample: boolean) {
  const view = params.get("view");
  if (hasSample || view === "quiz") return "quiz";
  if (view === "characters" || view === "riasec") return view;
  if (validCode(params.get("profile")?.toUpperCase() || "")) return "profiles";
  if (view==="cards" || params.has("hk") || params.has("cards") || params.has("profile")) return "cards";
  return "home";
}
