import type { RiasecKey } from "../types/career.ts";

declare global {
  interface Window {
    __EMBEDDED_CARD_ART__?: Record<string, string>;
  }
}

export const ELEM_COLORS: Record<RiasecKey, string> = {
  R: "var(--elem-r)",
  I: "var(--elem-i)",
  A: "var(--elem-a)",
  S: "var(--elem-s)",
  E: "var(--elem-e)",
  C: "var(--elem-c)",
};

export interface TcgSuitMeta {
  code: RiasecKey;
  suitEn: string;
  suitTc: string;
  cssSuit: string;
}

export const TCG_SUITS: Record<RiasecKey, TcgSuitMeta> = {
  R: { code: "R", suitEn: "FORGE", suitTc: "鑄造·實務", cssSuit: "r" },
  I: { code: "I", suitEn: "AETHER", suitTc: "智穹·研究", cssSuit: "i" },
  A: { code: "A", suitEn: "PRISM", suitTc: "稜鏡·藝術", cssSuit: "a" },
  S: { code: "S", suitEn: "VERDANT", suitTc: "翠澤·社會", cssSuit: "s" },
  E: { code: "E", suitEn: "SOVEREIGN", suitTc: "冠冕·企業", cssSuit: "e" },
  C: { code: "C", suitEn: "AEGIS", suitTc: "聖盾·常規", cssSuit: "c" },
};

export function getRarityTier(hkqf: number): {
  code: "uncommon" | "rare" | "mythic";
  en: string;
  tc: string;
} {
  if (hkqf >= 6) return { code: "mythic", en: "MYTHIC · QF6", tc: "傳奇 · QF6" };
  if (hkqf === 5) return { code: "rare", en: "RARE · QF5", tc: "稀有 · QF5" };
  if (hkqf === 4) return { code: "uncommon", en: "APPLIED · QF4", tc: "精鑄 · QF4" };
  if (hkqf === 3) return { code: "uncommon", en: "CRAFT · QF3", tc: "匠藝 · QF3" };
  return { code: "uncommon", en: `ENTRY · QF${Math.max(1, hkqf)}`, tc: `初階 · QF${Math.max(1, hkqf)}` };
}

export function fmtSigned(num: number | null | undefined, suffix = ""): string {
  if (num === null || num === undefined || !Number.isFinite(num)) return "—";
  return `${num >= 0 ? "+" : ""}${num}${suffix}`;
}

export function getCardArtSrc(artKey: string): string {
  return window.__EMBEDDED_CARD_ART__?.[artKey] || `${import.meta.env.BASE_URL}cards/${artKey}.webp`;
}

export function fmtCardNo(indexZeroBased: number, total = 923): string {
  const n = Math.max(1, indexZeroBased + 1);
  return `HK·${String(n).padStart(3, "0")}/${String(total).padStart(3, "0")}`;
}
