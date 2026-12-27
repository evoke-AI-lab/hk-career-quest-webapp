import { families, combinations } from "./interestNames.copy.ts";
import { closeInterests } from "./choiceScoring.ts";
import type { ArchetypeProfile, TraitBreakdown } from "../types/career.ts";

export { families };

// A shared noun for each of the 15 unordered pairs, then an adjective
// written for each of the eight ordered three-letter variations.
const byPair = new Map(families.flatMap(f => [[f.key, f], [f.key[1]+f.key[0], f]] as const));
export const profiles = combinations.map(({code, adjective, summary, example, character, motif}) => {
  const pair = code.slice(0,2);
  const family = byPair.get(pair)!;
  const title = { en: adjective.en + " " + family.noun.en, tc: adjective.tc + family.noun.tc };
  return { code, family, title, summary, example, character, motif };
});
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
  const family = unique?.family ?? (candidates.every(p => p.family === candidates[0].family) ? candidates[0]?.family : undefined);
  const leaders = third.pct === fourth.pct ? ranked.filter(t => t.pct > third.pct) : ranked.slice(0,3);
  const leading = leaders.length ? leaders : ranked.filter(t => t.pct === first.pct);
  const topCode = open ? "" : unique?.code ?? leading.map(t => t.key).join("");
  let title = { en: "Open to exploration", tc: "自由探索" };
  let summary = { en: "There is no clear order yet.", tc: "興趣方向尚未分明。" };
  if (unique) {
    title = unique.title;
    summary = unique.summary;
  } else if (family) {
    title = family.noun;
    summary = third.pct === fourth.pct
      ? { en: "There’s a tie for third. Compare the different ways these two interests can come together.", tc: "有多項興趣並列第三。看看首兩項興趣配上不同方向，可以怎樣發揮。" }
      : { en: "Your two leading interests are tied. See which way of starting feels more like you.", tc: "首兩項興趣得分相同。看看兩種做法，想想自己會從哪一步開始。" };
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
    title_en:title.en, title_tc:title.tc, tagline:family?.tagline,
    summary_en:summary.en, summary_tc:summary.tc,
  };
}
