import type { CareerStage, Lang, QuizInput } from "../types/career.ts";

// Keep the illustration index tiny. The title, reading and scoring data stay in the later bundle.
export const welcomeCast = [
  { code:"SIA", character:"03" },
  { code:"AER", character:"54" },
  { code:"IRC", character:"17" },
] as const;

// A tiny snapshot of the existing, synthetic creative report. An integration
// test checks the code, names, artwork and scores against all three stages.
// No scoring engine or full career index is needed to show this preview.
export const exampleReport = {
  code:"AES", character:"56", tc:"暖心先行者", en:"Warm-hearted Trailblazer",
  jobs:[
    { tc:"演員", en:"Actor", slug:"actors", percent:83 },
    { tc:"音樂總監", en:"Music Director", slug:"music_sound_producer", percent:81 },
    { tc:"編舞家", en:"Choreographer", slug:"choreographers", percent:76 },
  ],
} as const;

export function hasWork(quiz: QuizInput) {
  return !!(Object.keys(quiz.riasecAnswers).length || Object.keys(quiz.pairs ?? {}).length ||
    Object.keys(quiz.duelAnswers).length || quiz.freeText.trim() || quiz.answeredPreferences?.length);
}

export function pauseQuiz(quiz: QuizInput): QuizInput {
  if (!quiz.step) return quiz;
  return {...quiz, step:0, practice:false, resumeAt:quiz.practice ? undefined : quiz.resumeAt ?? quiz.step};
}

// Leaving before the first response should keep the stage and format editable.
export function leaveQuiz(quiz: QuizInput): QuizInput {
  const paused=pauseQuiz(quiz);
  return paused.resumeAt===1 && !hasWork(quiz) ? {...paused,resumeAt:undefined} : paused;
}

export function quickStart(quiz: QuizInput): QuizInput {
  if (quiz.step > 0) return quiz;
  if (quiz.resumeAt) return {...quiz, step:quiz.resumeAt, resumeAt:undefined};
  return {
    ...quiz, step:1,
    mirror:quiz.mode==="ratings" ? undefined : quiz.mirror ?? Math.random()<.5,
    questionSeed:quiz.questionSeed ?? Math.floor(Math.random() * 2**32),
  };
}

// Open separate reading and sample tabs without forwarding a private query or fragment.
function freshPage(current:URL) {
  const url=new URL(current);
  url.hash="";
  url.search="";
  return url;
}
export function sampleUrl(current:URL, lang:Lang, form?:CareerStage) {
  const url=freshPage(current);
  url.search=new URLSearchParams({lang,sample:"creative",format:"ratings",chapter:"report"}).toString();
  if (form==="adult" || form==="university") url.searchParams.set("stage",form);
  return url;
}
export function readingUrl(current:URL,lang:Lang,view:"learn"|"blog",article?:string) {
  const url=freshPage(current);
  url.search=new URLSearchParams({lang,view}).toString();
  if (view==="blog" && article) url.searchParams.set("article",article);
  return url;
}
