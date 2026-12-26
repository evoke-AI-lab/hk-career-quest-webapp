import type { CareerCard, Lang, ScoredCareer } from "../types/career.ts";

export const STORY_LENGTH = 6;

export function careerTitle(match: ScoredCareer, lang: Lang) {
  const card = match.card;
  return lang === "tc" ? card.title_tc : card.title_en;
}

export function storyTitle(card: CareerCard, lang: Lang) {
  return lang === "tc" ? card.title_tc : card.title_en;
}
