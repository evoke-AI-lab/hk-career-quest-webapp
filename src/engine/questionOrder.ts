import type { QuizSpark, StyleSliderDef } from "./aiEngine.ts";
import type { Scene } from "./choiceBank.ts";
import { RIASEC_KEYS } from "./quizDefaults.ts";

// Rebuild the display order from one in-memory draw. Scoring, adaptive selection
// and the source banks always use the original item IDs and canonical order.
export function questionOrder(seed: number | undefined, items: QuizSpark[], core: Scene[],
  extra: Scene[], preferences: StyleSliderDef[]) {
  // Examples and the separately licensed questionnaire retain their supplied order.
  if (seed === undefined) return {questions:items, pairs:[...core,...extra], styles:preferences};

  let state = seed;
  function pick(length: number) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor(state / 2**32 * length);
  }
  function shuffle<T>(values: T[]) {
    const out = values.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = pick(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  // Deal one activity from each interest per round, including the six warm-ups.
  const byArea = RIASEC_KEYS.map(key => shuffle(items.filter(q => q.dim === key)));
  const questions: QuizSpark[] = [];
  for (let i = 0; i < byArea[0].length; i++) {
    const round = shuffle(byArea.map(group => group[i]));
    if (round[0].dim === questions.at(-1)?.dim) {
      const j = 1 + pick(round.length - 1);
      [round[0], round[j]] = [round[j], round[0]];
    }
    questions.push(...round);
  }

  // Each consecutive triple in the bank covers all six interests once. At the
  // boundary between two core rounds exactly one pair avoids both previous areas.
  const rounds: Scene[][] = [];
  for (let i = 0; i < core.length; i += 3) rounds.push(core.slice(i,i+3));
  const pairs: Scene[] = [];
  for (const group of shuffle(rounds)) {
    const round = shuffle(group);
    const last = pairs.at(-1);
    if (last) {
      const previous = [last.a.area, last.b.area];
      const j = round.findIndex(p => !previous.includes(p.a.area) && !previous.includes(p.b.area));
      if (j > 0) [round[0], round[j]] = [round[j], round[0]];
    }
    pairs.push(...round);
  }

  // A changed answer may add or remove rechecks. Keep the other sections stable
  // and the full-coverage rechecks ahead of any additional targeted pairs.
  const styles = shuffle(preferences);
  pairs.push(...shuffle(extra.slice(0,3)), ...shuffle(extra.slice(3)));
  return {questions, pairs, styles};
}
