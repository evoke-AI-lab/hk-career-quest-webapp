import type { Lang, QuizInput } from "../types/career.ts";

// Keep the illustration index tiny. The title, reading and scoring data stay in the later bundle.
export const welcomeCast = [
  { code:"SIA", character:"03" },
  { code:"AER", character:"54" },
  { code:"IRC", character:"17" },
] as const;

export function quickStart(quiz: QuizInput): QuizInput {
  if (quiz.step > 0) return quiz;
  return {
    ...quiz, step:quiz.resumeAt || 1, resumeAt:undefined,
    mirror:quiz.resumeAt ? quiz.mirror : quiz.mode==="ratings" ? undefined : Math.random()<.5,
  };
}

// Open separate reading and sample tabs without forwarding a private query or fragment.
function freshPage(current:URL) {
  const url=new URL(current);
  url.hash="";
  url.search="";
  return url;
}
export function sampleUrl(current:URL, lang:Lang) {
  const url=freshPage(current);
  url.search=new URLSearchParams({lang,sample:"creative",format:"ratings",chapter:"report"}).toString();
  return url;
}
export function readingUrl(current:URL,lang:Lang,view:"learn"|"blog",article?:string) {
  const url=freshPage(current);
  url.search=new URLSearchParams({lang,view}).toString();
  if (view==="blog" && article) url.searchParams.set("article",article);
  return url;
}
