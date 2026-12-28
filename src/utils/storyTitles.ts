import type { CareerCard, Lang, ScoredCareer } from "../types/career.ts";

// Page indexes are zero based. Keep the character deep link stable.
export const REVEAL_PAGE = 4;
export const STORY_LENGTH = 7;

export function careerTitle(match: ScoredCareer, lang: Lang) {
  const card = match.card;
  return lang === "tc" ? card.title_tc : card.title_en;
}

export function storyTitle(card: CareerCard, lang: Lang) {
  return lang === "tc" ? card.title_tc : card.title_en;
}
