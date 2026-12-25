import type { ConversationalSearchHit } from "../types/career.ts";
import { hkFacts } from "../utils/hongKong.ts";

export type SortMode = "number" | "group" | "alpha";

// Library order is independent of the visitor's profile. Only explicit search
// terms take precedence over the order chosen in the filter panel.
export function compareByOrder(sortMode: SortMode, query = "") {
  const searching = Boolean(query.trim());
  return (a: ConversationalSearchHit, b: ConversationalSearchHit) => {
    if (searching && b.score !== a.score) return b.score - a.score;
    if (sortMode === "number") return a.card.id - b.card.id;
    if (sortMode === "group") {
      const ag = hkFacts(a.card).group;
      const bg = hkFacts(b.card).group;
      return (bg?.amount ?? -1) - (ag?.amount ?? -1) || a.card.id - b.card.id;
    }
    return a.card.title_en.localeCompare(b.card.title_en);
  };
}
