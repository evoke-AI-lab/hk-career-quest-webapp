import type { AIAnalysisResult, CareerCard, RiasecKey } from "../types/career.ts";
import { RIASEC_KEYS, pearsonCorr, profileSimilarity } from "./aiEngine.ts";
import { awaitingChoice } from "./interestNames.ts";

type Profile = Record<RiasecKey,number>;
export type InterestComparison = {
  card: CareerCard;
  correlation: number;
  percent: number;
  rank: number | null;
};

// Compare just the six numbers the reader can inspect. The app expresses the
// distance between centred unit profiles as a percentage. This is distinct
// from the older weighted exploration score and from confidence in the quiz.
export function compareInterests(student: Profile, job: Profile) {
  const a = RIASEC_KEYS.map(k => student[k]);
  const b = RIASEC_KEYS.map(k => job[k]);
  if (!a.every(v => Number.isFinite(v) && v >= 0 && v <= 100) ||
      !b.every(v => Number.isFinite(v) && v >= 1 && v <= 7) ||
      Math.max(...a) === Math.min(...a) || Math.max(...b) === Math.min(...b)) return null;
  const correlation = pearsonCorr(a,b);
  return { correlation, percent: profileSimilarity(correlation,1) };
}

export const SHORTLIST_SIZE = 6;
export function reportComparisons(result: AIAnalysisResult) {
  const all: InterestComparison[] = [];
  const picks: InterestComparison[] = [];
  const { archetype, showMatches, evidence } = result;
  const tentative = archetype.provisional && archetype.options.length > 0 &&
    !awaitingChoice(archetype) && (evidence?.reason === "mixed" || evidence?.reason === "similar");
  if (showMatches || tentative) {
    for (const {card} of result.allScored) {
      const score = compareInterests(result.studentRiasec, card.riasec);
      if (score) all.push({card, ...score, rank:null});
    }
    all.sort((a,b) => b.correlation - a.correlation || a.card.id - b.card.id);
    const groups = new Set<string>();
    for (const [i,m] of all.entries()) {
      // A pair with the same displayed percentage shares a rank. With uncertain
      // preferences show varied examples, never a numbered career ranking.
      if (showMatches) m.rank = all[i-1]?.percent === m.percent ? all[i-1].rank : i+1;
      const group = m.card.soc_group ?? m.card.soc.slice(0,2);
      if (picks.length >= SHORTLIST_SIZE || (tentative && groups.has(group))) continue;
      groups.add(group);
      picks.push(m);
    }
    // Provisional results offer varied examples. Keep the full list and the
    // next/previous detail controls in card order without suggesting a rank.
    if (tentative) all.sort((a,b)=>a.card.id-b.card.id);
  }
  return { all, picks, bySlug: new Map(all.map(m=>[m.card.slug,m])) };
}
export type ReportComparisons = ReturnType<typeof reportComparisons>;
