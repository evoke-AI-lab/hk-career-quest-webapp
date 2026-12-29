import { onetCode } from "../data/onetCode.ts";
import { marketNote } from "../utils/hongKong.ts";
import { pastSchool, skillAreas, stageLabel } from "./pathways.ts";
import type {
  AIAnalysisResult,
  CareerCard,
  Lang,
  QuizInput,
} from "../types/career.ts";
import { RIASEC_KEYS } from "./aiEngine.ts";
import { hollandCode } from "../utils/education.ts";

// Structured fields only. Never include free-text answers, identity or chat history.
export function buildCareerContext(
  lang: Lang,
  quiz: QuizInput,
  aiResult: AIAnalysisResult | null,
  focusCard: CareerCard | null,
  compareCards: CareerCard[]
): string {
  const lines: string[] = [
    "Hong Kong career exploration.",
    `Preferred language is ${lang === "tc" ? "Traditional Chinese (Hong Kong)" : "English"}.`,
    `Current stage is ${stageLabel(quiz,"en")}.`,
    ...(pastSchool(quiz.form) ? [
      quiz.form === "adult"
        ? "Focus on transferable skills and career changes. Avoid secondary school advice."
        : "Focus on placements, projects and graduate roles. Avoid secondary school advice.",
      "Skills of interest include " + (skillAreas.filter(a => quiz.skillFocus?.includes(a.id)).map(a => a.en).join(", ") || "no stated preference") + ".",
    ] : [
      `Study preference is ${quiz.track}.`,
      `Selected HKDSE electives are ${quiz.electives.join(", ") || "undecided"}.`,
    ]),
  ];

  if (aiResult && !aiResult.showMatches) {
    lines.push("Offer diverse activities without a ranking or profile code. This visit has no career ranking.");
  } else if (aiResult) {
    lines.push(
      `${hollandCode[lang]} (0-100): ${RIASEC_KEYS.map((k) => `${k}:${aiResult.studentRiasec[k]}`).join(" ")}`,
      aiResult.archetype.options.length > 1 ? "Some leading interests are tied. Treat them as equally strong." :
      aiResult.validity.status === "flat" ? "No clear ordering of interests." : `Leading interests ${aiResult.archetype.topCode.split("").join(", ")}`,
      "Describe preferences only. Never report ranks, fit percentages, ability or hiring predictions."
    );
    if (aiResult.detectedAvoidances.length > 0) {
      lines.push(
        `Topics to avoid include ${aiResult.detectedAvoidances.map((a) => a.en).join(", ")}`
      );
    }
  }

  lines.push(cardContext(lang, focusCard ? [focusCard] : compareCards));
  return lines.filter(Boolean).join("\n");
}

// Keep selected careers separate from student preferences for independent opt-in.
export function cardContext(lang: Lang, cards: CareerCard[]): string {
  return cards.slice(0, 3).map(c => [
    "HKHC " + String(c.id).padStart(3,"0") + " · " + c.title_en + " · " + c.title_tc,
    lang === "tc" ? c.hook_tc : c.hook_en,
    hollandCode[lang] + " " + onetCode(c),
    marketNote(c, lang),
  ].join("\n")).join("\n\n");
}
