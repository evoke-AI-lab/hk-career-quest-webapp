import { roundRobin, warmUps, type Scene } from "../engine/choiceBank.ts";
import { followUps, scaleAnswer } from "../engine/choiceScoring.ts";
import { createDefaultQuizInput } from "../engine/quizDefaults.ts";
import type { PairAnswer, ProfileCaution, QuizInput } from "../types/career.ts";

// Public examples contain only a preset name. Generate actual choices, including
// their follow-up route, so previews use the same checks as a completed quiz.
const samples: ProfileCaution[] = ["oneSide", "mixed", "insufficient", "similar", "lowInterest"];
export function explorationSample(key: string): QuizInput | null {
  if (key !== "varied" && key !== "nearby" && !samples.some(id => id === key)) return null;
  const input = createDefaultQuizInput();
  if (key === "varied") input.form = "university";
  const ratings = key === "varied" ? "132402" : key === "nearby" ? "422202" : key === "lowInterest" ? "111111" : "222222";
  warmUps.forEach((q,i) => { input.riasecAnswers[q.id] = Number(ratings[i]); });
  let step = 0;
  function choose(scene: Scene): PairAnswer {
    if (key === "varied") {
      const button = [0,3,2,4,1,5][step++ % 6];
      return button === 5 ? "skip" : scaleAnswer(scene, false, button);
    }
    if (key === "nearby") {
      const order = "ASIRCE";
      return scaleAnswer(scene, false, order.indexOf(scene.a.area) < order.indexOf(scene.b.area) ? 1 : 3);
    }
    if (key === "insufficient") return "skip";
    if (key === "similar") return "equal";
    if (key === "oneSide") return scaleAnswer(scene, false, 0);
    const order = key === "mixed" && scene.revisit ? "CESAIR" : "RIASEC";
    return scaleAnswer(scene, false, order.indexOf(scene.a.area) < order.indexOf(scene.b.area) ? 0 : 4);
  }
  const pairs: Record<string, PairAnswer> = {};
  input.pairs = pairs;
  for (const scene of roundRobin) pairs[scene.id] = choose(scene);
  for (const scene of followUps(input)) pairs[scene.id] = choose(scene);
  return input;
}
