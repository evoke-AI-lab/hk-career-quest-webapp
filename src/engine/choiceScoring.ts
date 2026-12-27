import { precise } from "./scoreMath.ts";
import { roundRobin, newScenes, warmUps, type Scene } from "./choiceBank.ts";
import type { ChoiceEvidence, PairAnswer, QuizInput, RiasecKey as Area } from "../types/career.ts";

// HKHC exploratory rules v2. All constants are design choices, not calibrated
// item parameters. See public/education/hybrid.html for worked examples and the pilot protocol.
export const closeInterests = (x: number, y: number) => precise(Math.abs(x - y)) < .06;
export const interestIndex = (value: number) => Math.round(precise(50 + 50 * value));
const MIN_AGREEMENT = .60;
const KEYS: Area[] = ["R", "I", "A", "S", "E", "C"];
const byArea = <T,>(f: (key: Area) => T) => Object.fromEntries(KEYS.map(k => [k, f(k)])) as Record<Area, T>;
const mean = (v: number[]) => v.reduce((a,b) => a+b, 0) / Math.max(1, v.length);
type Answers = Pick<Partial<QuizInput>, "riasecAnswers" | "pairs" | "mirror">;
const areasIn = (item: Scene) => [item.a.area, item.b.area];
export const visiblePair = (s: Scene, mirror?: boolean) => mirror ? [s.b, s.a] as const : [s.a, s.b] as const;

function rating(input: Answers, k: Area) {
  const v = input.riasecAnswers?.[warmUps.find(item => item.dim === k)!.id];
  return typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= 4 ? v : undefined;
}

function validAnswer(input: Answers, scene: Scene): PairAnswer | undefined {
  const a = input.pairs?.[scene.id];
  if (a === "equal" || a === "skip") return a;
  if (a && areasIn(scene).includes(a.pick) && (a.strength === 1 || a.strength === 2)) return a;
}

// Average repeated comparisons *within* a pair first. "Equal" is evidence
// of equal preference. "Not sure" contributes neither a win nor a tie.
function collect(input: Answers, follow: Scene[]) {
  const ratings = byArea(k => rating(input, k));
  const known = Object.values(ratings).filter(v => v !== undefined);
  const ratingMean = mean(known);
  const areas = byArea<ChoiceEvidence["areas"][Area]>(k => ({
    selected: 0, compared: 0, rating: ratings[k], preference: 0, activities: [],
  }));
  const values = byArea(() => [] as number[]);
  const comparisons: {first: Area; second: Area; contrast: number[]}[] = [];
  let core = 0, extra = 0, skipped = 0, equal = 0, directional = 0;
  let rechecked = 0, reversals = 0;
  let sideA = 0, sideB = 0, observed = 0, distinct = 0;
  for (const [i, scene] of roundRobin.entries()) {
    const contrast: number[] = [];
    const first = scene.a.area, second = scene.b.area;
    const secondLook = newScenes[i];
    for (const item of follow.includes(secondLook) ? [scene, secondLook] : [scene]) {
      const answer = validAnswer(input, item);
      if (answer === undefined) continue;
      if (item.revisit) extra++; else core++;
      if (answer === "skip") { skipped++; continue; }
      areas[first].compared++;
      areas[second].compared++;
      if (answer === "equal") {
        equal++;
        contrast.push(0);
        continue;
      }
      directional++;
      if (!item.revisit) {
        if (answer.pick === visiblePair(item, input.mirror)[0].area) sideA++;
        else sideB++;
      }
      const task = item.a.area === answer.pick ? item.a : item.b;
      const area = areas[answer.pick];
      area.selected++;
      area.activities.push({ en: task.en, tc: task.tc, art: task.art });
      contrast.push((answer.pick === first ? 1 : -1) * answer.strength / 2);
    }
    if (!contrast.length) continue;
    if (contrast.length === 2) {
      rechecked++;
      if (contrast[0] * contrast[1] < 0) reversals++;
    }
    comparisons.push({ first, second, contrast });
    const effect = mean(contrast);
    observed++;
    if (effect !== 0) distinct++;
    values[first].push(effect);
    values[second].push(-effect);
  }
  const scores = byArea(k => {
    const preference = mean(values[k]);
    areas[k].preference = preference;
    // Centring means an identical set of warm-up ratings contributes zero.
    const anchor = ((ratings[k] ?? ratingMean) - ratingMean) / 4;
    return precise(.8 * preference + .2 * anchor);
  });
  // Can one profile describe these choices? For a complete six-area round
  // robin, mean signed preference × 5/6 is the least-squares potential
  // (Jiang et al.). For incomplete coverage this is a conservative check
  // using observed means, never an invented outcome for a skipped pair.
  // Average *squared* errors within a pair so reversals still cost evidence.
  let residual = 0, energy = 0;
  for (const { first, second, contrast } of comparisons) {
    const expected = (areas[first].preference - areas[second].preference) * 5 / 6;
    residual += mean(contrast.map(v => (v - expected) ** 2));
    energy += mean(contrast.map(v => v ** 2));
  }
  const agreement = energy > 0 ? precise(Math.max(0, 1 - residual / energy)) : 0;
  const evidence: ChoiceEvidence = { areas, ratingMean, core, extra, equal, directional, skipped,
    observed, agreement, answered: directional + equal, rechecked, reversals };
  return { scores, evidence, known, sideA, sideB, observed, distinct, values };
}

// Choose the reassessments once from the 15 core answers. The first three
// always form a complete matching, so even a six-way tie covers all areas.
// The last two are reserved for close leaders, ties and missing answers.
const matchings = roundRobin.flatMap((p, i) => {
  const rest = roundRobin.filter(q => areasIn(q).every(k => !areasIn(p).includes(k)));
  return rest.flatMap(q => {
    const j = roundRobin.indexOf(q);
    if (j <= i) return [];
    return rest.filter(r => roundRobin.indexOf(r) > j && areasIn(r).every(k => !areasIn(q).includes(k)))
      .map(r => [i,j,roundRobin.indexOf(r)]);
  });
});

export function followUps(input: Answers): Scene[] {
  const { scores, evidence } = collect(input, []);
  const leader = Math.max(...Object.values(scores));
  const ordered = Object.values(scores).sort((a,b) => b-a);
  const count = 3 + Number(precise(ordered[0]-ordered[1]) < .12 || evidence.skipped > 0)
    + Number(precise(ordered[2]-ordered[3]) < .12 || evidence.skipped > 1);
  const priority = roundRobin.map(scene => {
    const a = scores[scene.a.area], b = scores[scene.b.area];
    const ans = validAnswer(input, scene);
    const gap = precise(Math.abs(a - b));
    const missing = ans === undefined || ans === "skip";
    return precise((missing ? 6 : ans === "equal" ? .8 : 0) +
      (precise(leader - Math.max(a,b)) < .12 && gap < .16 ? 1 : 0) - gap);
  });
  const sum = (group: number[]) => precise(group.reduce((v,i) => v + priority[i], 0));
  // A fixed file-order tie-break repeatedly picked the earliest scenes.
  // Rotate only exact ties, using the sequence of core activity choices.
  // Ignore strength, language, side, stage and all follow-up answers. This
  // never changes the priority or adds a random term to any score.
  let state = roundRobin.reduce((n, scene) => {
    const v = validAnswer(input,scene);
    const digit = !v || v === "skip" ? 0 : v === "equal" ? 1 : v.pick === scene.a.area ? 2 : 3;
    return 4*n + digit;
  }, 0);
  function tieKey() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state;
  }
  const totals = matchings.map(sum);
  const highest = Math.max(...totals);
  const candidates = matchings.filter((_,i) => totals[i] === highest);
  const best = candidates[Math.floor(tieKey() / 2**32 * candidates.length)];
  const ties = priority.map(tieKey);
  const rank = (i: number,j: number) => priority[j] - priority[i] || ties[i] - ties[j];
  const chosen = best.slice().sort(rank);
  const other = roundRobin.map((_,i) => i).filter(i => !chosen.includes(i)).sort(rank);
  for (const i of other) {
    if (chosen.length === count) break;
    if (chosen.slice(3).some(j => areasIn(roundRobin[j]).some(k => areasIn(roundRobin[i]).includes(k)))) continue;
    chosen.push(i);
  }
  return chosen.map(i => newScenes[i]);
}

// Only retain answers to scenes still on this route, including after edits.
export function onRoute(input: QuizInput): QuizInput {
  const valid = new Set([...roundRobin, ...followUps(input)].map(s => s.id));
  return { ...input, pairs: Object.fromEntries(Object.entries(input.pairs ?? {}).filter(([id]) => valid.has(id))) };
}

export function choiceProfile(input: Answers) {
  const route = followUps(input);
  const {scores,evidence,known,sideA,sideB,observed,distinct,values} = collect(input, route);
  const vector = KEYS.map(k => scores[k]);
  const centre = mean(vector);
  const spread = Math.sqrt(mean(vector.map(v => (v-centre)**2)));
  const rawOrder = vector.slice().sort((a,b) => b-a);
  const main = sideA + sideB;
  // Five consistent wins against all other areas are meaningful, even
  // when every comparison between the remaining five was answered Equal.
  const focused = KEYS.some(k => values[k].length===5 && values[k].every(v => v > 0));
  // An explicit skip can be replaced by a new scene. An unanswered or
  // invalid response on the current route is an unfinished questionnaire.
  const complete = evidence.core === roundRobin.length && evidence.extra === route.length;
  const littleAppeal = known.every(v => v <= 2) && known.filter(v => v <= 1).length >= 4;
  if (!complete || known.length < 6 || observed < 12 || evidence.rechecked < 2 ||
      KEYS.some(k => values[k].length < 3)) evidence.reason = "insufficient";
  else if (main >= 10 && Math.max(sideA,sideB) / main >= .9) evidence.reason = "oneSide";
  else if (littleAppeal) evidence.reason = "lowInterest";
  else if ((distinct < 6 && !focused) || precise(spread) < .11) evidence.reason = "similar";
  else if (evidence.reversals >= 2 || evidence.agreement < MIN_AGREEMENT) evidence.reason = "mixed";

  // A character can describe this session even when the answers do not
  // support career rankings. Weakly differentiated profiles need both
  // enough nonzero comparisons and an unambiguous displayed top three.
  // Neither complete ties nor a handful of preferences qualify.
  const ordered = rawOrder.map(interestIndex);
  const distinctTop = ordered.slice(0,3).every((n,i) => n > ordered[i+1]);
  const canDescribe = !evidence.reason || evidence.reason === "mixed" ||
    (evidence.reason === "similar" && distinct >= 6 && distinctTop);

  // Magnitude contributes to separation, never to a probability estimate.
  const signal = evidence.reason ? 0 : (observed / 15) * spread / Math.hypot(spread, .20)
    * Math.sqrt(evidence.agreement);
  // For careers use the order of the six interests. Give partial credit
  // for gaps under 8 index points (0.16 on the centred scale). This keeps
  // ties tied and avoids a large jump when two close scores cross. Strength
  // still affects both the six displayed scores and signal above.
  const matchVector = vector.map(x => precise(vector.reduce((sum, y) =>
    sum + Math.max(-1, Math.min(1, (x-y) / .16)), 0) / 5));
  const close = !evidence.reason && closeInterests(rawOrder[0],rawOrder[1]);
  return { scores, vector, matchVector, spread, evidence, signal, close, canDescribe };
}

export function demoChoices(ratings: Record<string,number>) {
  const input: Answers = { riasecAnswers: ratings, pairs: {} };
  const answer = (item: Scene) => {
    const a = rating(input,item.a.area) ?? 2;
    const b = rating(input,item.b.area) ?? 2;
    input.pairs![item.id] = a === b ? "equal" :
      { pick: a > b ? item.a.area : item.b.area, strength: Math.abs(a-b) >= 2 ? 2 : 1 };
  };
  roundRobin.forEach(answer);
  followUps(input).forEach(answer);
  return input.pairs!;
}

// The visible letter always refers to a screen position. The stored choice
// refers to an activity, even if both positions are swapped on the next run.
export function scaleAnswer(scene: Scene, mirror: boolean, index: number): PairAnswer {
  if (index === 2) return "equal";
  const [left,right] = visiblePair(scene, mirror);
  return { pick: (index < 2 ? left : right).area, strength: Math.abs(index - 2) === 2 ? 2 : 1 };
}
