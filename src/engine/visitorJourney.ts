import type { Lang, QuizInput } from "../types/career.ts";
import { individualItems, SKIP_RATING } from "./individualRatings.ts";
import { journeyFor } from "./quizJourney.ts";

// Use the same adaptive route that renders the activity, even after returning home.
export function checkpoint(quiz: QuizInput, lang: Lang) {
  const { phase, index, count, questions } = journeyFor({ ...quiz, step:quiz.resumeAt ?? quiz.step });
  const labels:Record<string,[string,string]> = {
    ratings: quiz.mode==="ratings" ? ["活動評分","Activities"] : ["暖身","Warm-up"],
    choice: ["圖像配對","Picture pairs"],
    refine: ["補充配對","More pairs"],
    style: ["工作偏好","Work style"],
    ready: ["查看結果","Results"],
    optional: ["補充資料","Extra details"],
  };
  const values=questions.map(item=>quiz.riasecAnswers[item.id]);
  return {
    phase, label:labels[phase][lang==="tc"?0:1], position:index+1, total:count,
    done:values.filter(value=>value!==undefined).length,
    skipped:quiz.mode==="ratings" ? values.filter(value=>value===SKIP_RATING).length : 0,
  };
}

export type Checkpoint = ReturnType<typeof checkpoint>;

// A direct rating can be revised in isolation. Paired routes are adaptive
// and must continue to go through onRoute when answers change.
export function reviewItems(quiz: QuizInput) {
  if (quiz.mode!=="ratings") return [];
  return individualItems.flatMap((item,i)=>{
    const value=quiz.riasecAnswers[item.id];
    return value===undefined ? [] : [{ item, position:i+1, value }];
  });
}

export function returnFromReview(quiz: QuizInput, position:number): QuizInput {
  const back=quiz.reviewReturn ?? quiz.resumeAt ?? quiz.step;
  if (!back || !reviewItems(quiz).some(q=>q.position===position)) return quiz;
  return {...quiz, step:position, reviewReturn:back, resumeAt:undefined};
}
