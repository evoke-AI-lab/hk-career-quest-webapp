import { directions } from "./interestSituations.copy.ts";
import { series, combinations } from "./interestNames.copy.ts";
import { categories } from "./characterCategories.ts";
import { closeInterests } from "./choiceScoring.ts";
import type { ArchetypeProfile, TraitBreakdown } from "../types/career.ts";

export { categories, series };

// Keep every original portrait and name. The old shared noun links two
// companion categories for browsing only. It never determines a result.
const surnames = new Map(series.flatMap(f => [[f.key,f], [f.key[1]+f.key[0],f]] as const));
export const profiles = categories.flatMap(category => {
  const series = surnames.get(category.key)!;
  return combinations.filter(p=>p.code.startsWith(category.key)).map(p=>{
    const {code, adjective, summary, third, character, motif} = p;
    const first=directions.get(code.slice(0,2))!, second=directions.get(code[1]+code[0])!;
    const example={
      tc:first.tc.start+"，"+second.tc.start+"，"+third.tc+"。",
      en:first.en.start+". "+second.en.start+". "+third.en+".",
    };
    const title = { en: adjective.en + " " + series.noun.en, tc: adjective.tc + series.noun.tc };
    return {code, category, series, title, summary, third, example, character, motif};
  });
});

const normalise = (value:string) => value.normalize("NFKC").toLowerCase().replace(/[\s·-]/g,"");
export function directoryPrefix(query:string) {
  const text=normalise(query);
  return /^[riasec]{1,3}$/.test(text) && new Set(text).size===text.length ? text.toUpperCase() : "";
}

export function directoryMatches(query:string, area="all", category="") {
  const text=normalise(query);
  const prefix=directoryPrefix(query);
  return profiles.filter(item=>{
    if (area!=="all" && item.code[0]!==area) return false;
    if (category && item.category.key!==category) return false;
    if (!text) return true;
    if (prefix) return item.code.startsWith(prefix);
    return [item.title.en,item.title.tc,item.motif.en,item.motif.tc,item.category.name.tc,item.category.name.en]
      .some(name=>normalise(name).includes(text));
  });
}
const byCode = new Map(profiles.map(p => [p.code, p]));
export function interestName(code: string) { return byCode.get(code); }

// Show every compatible character together, or leave the choice to the
// report picker for large groups. Never break a tie by array order.
export function charactersFor(profile: ArchetypeProfile) {
  if (profile.chosen) return [byCode.get(profile.chosen)!];
  return profile.options.length <= 6 ? profile.options.map(code => byCode.get(code)!) : [];
}

export const awaitingChoice = (profile: ArchetypeProfile) => profile.options.length > 1 && !profile.chosen;

type Score = Pick<TraitBreakdown, "key" | "pct">;
type CharacterContext = {
  provisional: boolean;
  choice?: string;
  scores: Record<Score["key"], number>;
};

// One swap at a time, using unrounded indices and the existing three-point
// boundary. Include every near neighbour across the third-place boundary.
function nearby(ranked: Score[], scores: CharacterContext["scores"]) {
  const keys = ranked.map(item => item.key);
  const alternatives: string[] = [];
  for (let i=0; i<3; i++) {
    for (let j=i+1; j<(i === 2 ? keys.length : i+2); j++) {
      if (!closeInterests(scores[keys[i]],scores[keys[j]])) continue;
      const next = keys.slice();
      [next[i],next[j]] = [next[j],next[i]];
      alternatives.push(next.slice(0,3).join(""));
    }
  }
  return alternatives;
}

/** Read the six scores in report order. This is a display layer only.
 * Equal displayed scores can occupy either position. If a tie crosses
 * third place, keep the shared leaders and offer all compatible codes.
 */
export function describeInterests(ranked: Score[], open: boolean, context?: CharacterContext): ArchetypeProfile {
  const [first, second, third, fourth] = ranked;
  const values = new Map(ranked.map(t => [t.key, t.pct]));
  const candidates = open ? [] : profiles.filter(p =>
    [...p.code].every((key,i) => values.get(key as Score["key"]) === ranked[i].pct)
  );
  const selected = candidates.length > 1 ? candidates.find(p => p.code === context?.choice) : undefined;
  const unique = candidates.length === 1 ? candidates[0] : selected;
  const category = unique?.category ?? (candidates.every(p => p.category === candidates[0].category)
    ? candidates[0]?.category : undefined);
  const sharedSeries = candidates.every(p=>p.series===candidates[0].series) ? candidates[0]?.series : undefined;
  const leaders = third.pct === fourth.pct ? ranked.filter(t => t.pct > third.pct) : ranked.slice(0,3);
  const leading = leaders.length ? leaders : ranked.filter(t => t.pct === first.pct);
  const topCode = open ? "" : unique?.code ?? leading.map(t => t.key).join("");
  let title = { en: "Open to exploration", tc: "自由探索" };
  let summary = { en: "There is no clear order yet.", tc: "興趣方向尚未分明。" };
  if (unique) {
    title = unique.title;
    summary = unique.summary;
  } else if (category) {
    title = category.name;
    summary = { en: "There’s a tie for third. Compare the different ways these two interests can come together.", tc: "有多項興趣並列第三。看看首兩項興趣配上不同方向，可以怎樣發揮。" };
  } else if (sharedSeries) {
    // A first-place tie cannot supply one leading category or its catchphrase.
    title = sharedSeries.noun;
    summary = { en: "Your two leading interests are tied. Compare both orders and see where you would start.", tc: "首兩項興趣得分相同。比較兩種次序，想想自己想先試哪一種活動。" };
  } else if (!open) {
    title = topCode.length === 1 ? { en: "One interest stands out", tc: "一個方向特別突出" }
      : { en: "More than one way to start", tc: "試試不同組合" };
    summary = { en: "Some interests are tied. Compare the examples and see what you would try first.", tc: "有幾項興趣得分相同。比較各個例子，想想自己最想先試哪一項。" };
  }
  return {
    topCode, primary:(unique?.code[0] ?? first.key) as Score["key"],
    secondary:(unique?.code[1] ?? second.key) as Score["key"], options:candidates.map(p => p.code),
    provisional: !open && !!context?.provisional,
    chosen: selected?.code,
    alternatives: candidates.length === 1 && context ? nearby(ranked,context.scores) : [],
    title_en:title.en, title_tc:title.tc, tagline:category?.tagline,
    summary_en:summary.en, summary_tc:summary.tc,
  };
}
