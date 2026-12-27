import type { ReportComparisons } from "./interestComparison.ts";
import type { ConversationalSearchHit } from "../types/career.ts";
import { hkFacts } from "../utils/hongKong.ts";

export type SortMode = "number" | "group" | "alpha" | "similarity";

// The default stays in card order. Search relevance always takes precedence.
export function compareByOrder(sortMode: SortMode, query = "", comparisons?: ReportComparisons) {
  const scores = comparisons?.all[0]?.rank ? comparisons.bySlug : undefined;
  const searching = Boolean(query.trim());
  return (a: ConversationalSearchHit, b: ConversationalSearchHit) => {
    if (searching && b.score !== a.score) return b.score - a.score;
    if (sortMode === "similarity") {
      const aMatch = scores?.get(a.card.slug);
      const bMatch = scores?.get(b.card.slug);
      return (bMatch?.correlation ?? -2) - (aMatch?.correlation ?? -2) || a.card.id - b.card.id;
    }
    if (sortMode === "number") return a.card.id - b.card.id;
    if (sortMode === "group") {
      const ag = hkFacts(a.card).group;
      const bg = hkFacts(b.card).group;
      return (bg?.amount ?? -1) - (ag?.amount ?? -1) || a.card.id - b.card.id;
    }
    return a.card.title_en.localeCompare(b.card.title_en);
  };
}
