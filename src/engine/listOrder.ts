import type { AIAnalysisResult, CareerCard } from "../types/career.ts";

export type SortMode = "match" | "pay" | "growth" | "qf" | "alpha";

/** The order the list is in: "match" needs a result of the test, so until there is one it is by pay. */
export const orderInUse = (chosen: SortMode, aiResult: AIAnalysisResult | null): SortMode =>
  chosen === "match" && !aiResult ? "pay" : chosen;

const featuredFirst = (a: CareerCard, b: CareerCard) => Number(Boolean(b.featured)) - Number(Boolean(a.featured));

export function compareByOrder(order: SortMode, aiResult: AIAnalysisResult | null) {
  const match = (card: CareerCard) => aiResult?.bySlug[card.slug]?.totalPct || 0;
  const orders: Record<SortMode, (a: CareerCard, b: CareerCard) => number> = {
    match: (a, b) => match(b) - match(a),
    pay: (a, b) =>
      b.csd.med_hkd - a.csd.med_hkd ||
      featuredFirst(a, b) ||
      (b.lwb.annual_pct || 0) - (a.lwb.annual_pct || 0),
    growth: (a, b) => (b.lwb.annual_pct || -99) - (a.lwb.annual_pct || -99) || featuredFirst(a, b),
    qf: (a, b) => b.hkqf - a.hkqf || featuredFirst(a, b) || b.csd.med_hkd - a.csd.med_hkd,
    alpha: (a, b) => a.title_en.localeCompare(b.title_en),
  };
  return orders[order];
}
