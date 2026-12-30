import type { QuizInput, QuizMode, RiasecKey } from "../types/career.ts";

export const RIASEC_KEYS: RiasecKey[] = ["R", "I", "A", "S", "E", "C"];
export const maxProgressBytes = 16 * 1024;

export function createDefaultQuizInput(mode: QuizMode = "hybrid"): QuizInput {
  return {
    step: 0,
    mode,
    form: "s45",
    track: "unsure",
    electives: [],
    riasecAnswers: {}, // Zero pre-filled neutral bias — every item starts cleanly unanswered!
    duelAnswers: {},
    pairs: {},
    strengthTraits: [],
    sliders: { handsDigital: 50, soloPeople: 50, structCreative: 50, fastAcademic: 50 },
    freeText: "",
  };
}
