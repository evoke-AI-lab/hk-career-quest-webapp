// What the coach needs to answer. Each function loads what the question uses, and fails when that cannot be loaded.
import type { Careers } from "../data/careers.ts";
import type { CareerCard, ChatMessage, Lang, QuizInput } from "../types/career.ts";
import { advisorTargets, analyzeStudent, generateLocalAdvisorReply, type OfflineAdvisorTopic } from "./aiEngine.ts";
import { buildAnonymizedContext } from "./byokClient.ts";

/** A question, with everything it was asked about: tried again later, it is still about the same careers. */
export interface CoachQuestion {
  topic: OfflineAdvisorTopic;
  /** The conversation up to and including the question. */
  history: ChatMessage[];
  quiz: QuizInput;
  /** The answers of the finished test, or null when no test was done. */
  analysed: QuizInput | null;
  focusCard: CareerCard | null;
  compareCards: CareerCard[];
}

const resultOf = async (careers: Careers, answers: QuizInput | null) =>
  answers && analyzeStudent(await careers.search.load(), answers);

/** The reply of the offline coach. */
export async function offlineAnswer(careers: Careers, question: CoachQuestion, lang: Lang): Promise<string> {
  let targets = advisorTargets({ ...question, aiResult: null });
  if (targets.length === 0) targets = advisorTargets({ ...question, aiResult: await resultOf(careers, question.analysed) });
  const detailed = await careers.loadDetails(targets);
  return generateLocalAdvisorReply(lang, question.topic, detailed, question.history.at(-1)?.content);
}

/** What the pupil's own AI is told about the test and the careers. */
export async function contextToSend(careers: Careers, question: CoachQuestion, lang: Lang): Promise<string> {
  const { quiz, analysed, focusCard, compareCards } = question;
  const [aiResult, [focus = null]] = await Promise.all([
    resultOf(careers, analysed),
    careers.loadDetails(focusCard ? [focusCard] : []),
  ]);
  return buildAnonymizedContext(lang, quiz, aiResult, focus, compareCards);
}
