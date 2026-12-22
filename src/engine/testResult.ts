import type { LoadState } from "../data/part.ts";
import type { AIAnalysisResult, QuizInput } from "../types/career.ts";

/**
 * Whether there is a result of the test. The result needs the careers' texts, so a finished test can be without one for a
 * while ("loading", "failed"). That is not the same as "none", when no test was done.
 */
export type ResultState = "none" | "loading" | "failed" | "ready";

export function resultState(answers: QuizInput | null, result: AIAnalysisResult | null, texts: LoadState): ResultState {
  if (!answers) return "none";
  if (result) return "ready";
  return texts === "failed" ? "failed" : "loading";
}

/** A test was done, but its result is not there. */
export const isAwaited = (state: ResultState) => state === "loading" || state === "failed";
