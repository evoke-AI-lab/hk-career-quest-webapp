import type { AIAnalysisResult, CareerCard, Lang, QuizInput } from "../types/career.ts";
import { generateLocalAdvisorReply, type OfflineAdvisorTopic } from "./aiEngine.ts";
import { buildCareerContext, cardContext } from "./careerContext.ts";

export interface CoachQuestion {
  lang: Lang;
  selected: CareerCard[];
  quiz: QuizInput;
  aiResult: AIAnalysisResult | null;
}

// The library and the summary fit in the search dataset. A question never
// blocks on an unrelated details batch, even with no cards selected.
export function offlineAnswer(
  { lang, selected, quiz, aiResult }: CoachQuestion,
  cards: CareerCard[],
  topic: OfflineAdvisorTopic,
  prompt: string
) {
  return generateLocalAdvisorReply(lang, topic, {
    quiz, aiResult, cards, customQuestion: prompt,
    focusCard: selected.length === 1 ? selected[0] : null,
    compareCards: selected.slice(0, 3),
  });
}

// A single string is used for the preview and the request. No history,
// free-text quiz answer or later change of selection can reach this snapshot.
export function contextToSend(
  { lang, selected, quiz, aiResult }: CoachQuestion,
  includeCards = false,
  includeProfile = false
): string {
  return [
    includeCards && cardContext(lang, selected),
    includeProfile && aiResult && buildCareerContext(lang, quiz, aiResult, null, []),
  ].filter(Boolean).join("\n");
}
