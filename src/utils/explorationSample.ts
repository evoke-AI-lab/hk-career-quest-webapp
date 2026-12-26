import { roundRobin, warmUps, type Scene } from "../engine/choiceBank.ts";
import { followUps, scaleAnswer } from "../engine/choiceScoring.ts";
import { createDefaultQuizInput } from "../engine/quizDefaults.ts";
import type { PairAnswer, ProfileCaution, QuizInput } from "../types/career.ts";

// Public examples contain only a preset name. Generate actual choices, including
// their follow-up route, so previews use the same checks as a completed quiz.
const samples: ProfileCaution[] = ["oneSide", "mixed", "insufficient", "similar", "lowInterest"];
export function explorationSample(key: string): QuizInput | null {
  if (!samples.some(id => id === key)) return null;
  const input = createDefaultQuizInput();
  for (const q of warmUps) input.riasecAnswers[q.id] = key === "lowInterest" ? 1 : 2;
  function choose(scene: Scene): PairAnswer {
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
