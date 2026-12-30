import type { AIAnalysisResult, CareerCard, RiasecKey } from "../types/career.ts";
import { RIASEC_KEYS, pearsonCorr, profileSimilarity } from "./aiEngine.ts";

type Profile = Record<RiasecKey,number>;
export type InterestComparison = {
  card: CareerCard;
  correlation: number;
  percent: number;
  rank: number;
  tentative: boolean;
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

// Descriptive only. Compare positions within the two centred unit profiles
// used by Pearson r, never raw differences between the two rating scales.
export function patternHighlights(student: Profile, job: Profile) {
  if (!compareInterests(student,job)) return null;
  function describe(profile: Profile) {
    const values=RIASEC_KEYS.map(key=>profile[key]);
    const mean=values.reduce((sum,value)=>sum+value,0)/values.length;
    const centred=values.map(v=>v-mean);
    const length=Math.hypot(...centred);
    return {peak:Math.max(...values),unit:centred.map(v=>v/length)};
  }
  const a=describe(student), b=describe(job);
  const shared=RIASEC_KEYS.filter(k=>student[k]===a.peak && job[k]===b.peak);
  const gaps=b.unit.map((v,i)=>v-a.unit[i]);
  const largest=gaps.reduce((best,gap)=>Math.abs(gap)>Math.abs(best) ? gap : best);
  if (Math.abs(largest)<1e-10) return {shared};
  return {shared,difference:RIASEC_KEYS[gaps.indexOf(largest)],higher:largest>0 ? "career" : "student"};
}

export const SHORTLIST_SIZE = 6;
export function reportComparisons(result: AIAnalysisResult) {
  const all: InterestComparison[] = [];
  const { archetype, showMatches, evidence } = result;
  // Character tie-breaking only affects the illustration. Already disclosed
  // six-score profiles support comparison even while career advice is on hold.
  // Withheld hybrid profiles are flat and fail the variance check above.
  const canCompare = showMatches || (evidence &&
    (!evidence.reason || evidence.reason === "mixed" || evidence.reason === "similar"));
  if (canCompare) {
    for (const {card} of result.allScored) {
      const score = compareInterests(result.studentRiasec, card.riasec);
      if (score) all.push({card, ...score, rank:0, tentative:archetype.provisional});
    }
    all.sort((a,b) => b.correlation - a.correlation || a.card.id - b.card.id);
    for (const [i,m] of all.entries()) {
      // Two percentages that round to the same number share a rank.
      m.rank = all[i-1]?.percent === m.percent ? all[i-1].rank : i+1;
    }
  }
  const picks = all.slice(0,SHORTLIST_SIZE);
  return { all, picks, bySlug: new Map(all.map(m=>[m.card.slug,m])), student:result.studentRiasec };
}
export type ReportComparisons = ReturnType<typeof reportComparisons>;
