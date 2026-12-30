import type { AIAnalysisResult, CareerDataset, QuizInput } from "../types/career.ts";
import { analyzeStudent } from "./aiEngine.ts";
import { journeyFor } from "./quizJourney.ts";
import { skillAreas, stages } from "./pathways.ts";
import { createDefaultQuizInput, RIASEC_KEYS, maxProgressBytes } from "./quizDefaults.ts";
import { MAX_RATING, SKIP_RATING } from "./individualRatings.ts";

// Bump the format if the item IDs, scales or seed-to-question mapping change.
const format = "HKCQ-progress-1";

// Allowlist fields in both directions. In particular, do not serialise the
// report object, free-text notes, contacts, coach state or browser history.
export function encodeProgress(quiz: QuizInput, result?: AIAnalysisResult) {
  const {mode,form,questionSeed,mirror,editing,reviewReturn,skippedChoiceAt,riasecAnswers,pairs,sliders,
    answeredPreferences,track,strengthTraits,electives,skillFocus} = quiz;
  return JSON.stringify({
    format,mode,form,questionSeed,mirror,editing,reviewReturn,skippedChoiceAt,step:quiz.resumeAt ?? quiz.step,
    riasecAnswers,pairs:pairs ?? {},sliders,track,strengthTraits,electives,skillFocus:skillFocus ?? [],
    answeredPreferences:answeredPreferences?.filter(x=>x!=="note") ?? [],
    report:!!result,chosen:result?.archetype.chosen,
  });
}

function check(valid: unknown): asserts valid {
  if (!valid) throw new Error("Invalid quiz progress");
}
function record(value: unknown, keys: readonly string[]): asserts value is Record<string,unknown> {
  check(value && typeof value==="object" && !Array.isArray(value));
  check(Object.keys(value).every(k=>keys.includes(k)));
}
function choices<T extends string>(list: unknown, keys: readonly T[], max=keys.length): T[] {
  check(Array.isArray(list) && list.length<=max && new Set(list).size===list.length);
  check(list.every(key=>keys.includes(key)));
  return list;
}
function integer(value: unknown, low: number, high: number): value is number {
  return typeof value==="number" && Number.isInteger(value) && value>=low && value<=high;
}

export type RestoredProgress = {quiz:QuizInput; result:AIAnalysisResult | null};

export function decodeProgress(text:string, data:CareerDataset): RestoredProgress {
  check(text.length<=maxProgressBytes);
  const raw:unknown=JSON.parse(text);
  record(raw,["format","mode","form","questionSeed","mirror","editing","reviewReturn","skippedChoiceAt","step",
    "riasecAnswers","pairs","sliders","track","strengthTraits","electives","skillFocus",
    "answeredPreferences","report","chosen"]);
  check(raw.format===format && (raw.mode==="ratings" || raw.mode==="hybrid"));
  check(typeof raw.form==="string" && Object.hasOwn(stages,raw.form));
  check(typeof raw.report==="boolean");
  const quiz=createDefaultQuizInput(raw.mode);
  quiz.form=raw.form as QuizInput["form"];
  if (raw.questionSeed!==undefined) {
    check(integer(raw.questionSeed,0,0xffffffff));
    quiz.questionSeed=raw.questionSeed;
  }
  for(const key of ["mirror","editing"] as const) {
    const value=raw[key];
    if (value!==undefined) {
      check(typeof value==="boolean");
      quiz[key]=value;
    }
  }
  check(raw.track==="degree" || raw.track==="applied" || raw.track==="unsure");
  quiz.track=raw.track;
  quiz.strengthTraits=choices(raw.strengthTraits,RIASEC_KEYS,2);
  quiz.skillFocus=choices(raw.skillFocus,skillAreas.map(a=>a.id),3);
  quiz.electives=choices(raw.electives,data.electives.map(e=>e.id));
  const sliders=Object.keys(quiz.sliders) as (keyof QuizInput["sliders"])[];
  record(raw.sliders, sliders);
  for (const key of sliders) {
    const v=raw.sliders[key];
    check(integer(v,0,100));
    quiz.sliders[key]=v;
  }
  quiz.answeredPreferences=choices(raw.answeredPreferences,
    [...sliders,"strengths","year","subjects","route","skills"]);
  const {questions,pairs}=journeyFor(quiz);
  record(raw.riasecAnswers,questions.map(q=>q.id));
  const direct=quiz.mode==="ratings";
  for(const [id,v] of Object.entries(raw.riasecAnswers)) {
    check(integer(v,direct ? SKIP_RATING : 0,direct ? MAX_RATING : 4));
    quiz.riasecAnswers[id]=v;
  }

  // Follow-ups depend on the core answers. Read those first, then derive the
  // exact permitted scene IDs again. Picks are activity identities, not sides.
  const answers=raw.pairs;
  function readPairs(scenes: typeof pairs) {
    for(const scene of scenes) {
      const value=(answers as Record<string,unknown>)[scene.id];
      if(value===undefined) continue;
      if(value==="equal" || value==="skip") quiz.pairs![scene.id]=value;
      else {
        record(value,["pick","strength"]);
        const pick=[scene.a.area,scene.b.area].find(key=>key===value.pick);
        check(pick);
        check(value.strength===1 || value.strength===2);
        quiz.pairs![scene.id]={pick,strength:value.strength};
      }
    }
  }
  check(answers && typeof answers==="object" && !Array.isArray(answers));
  readPairs(pairs.filter(scene=>!scene.revisit));
  const route=journeyFor(quiz);
  record(answers,route.pairs.map(p=>p.id));
  readPairs(route.pairs.filter(scene=>scene.revisit));
  check(integer(raw.step,1,route.end));
  quiz.step=raw.step;
  const firstMissing=[...questions.map(q=>quiz.riasecAnswers[q.id]),
    ...route.pairs.map(s=>quiz.pairs?.[s.id])].indexOf(undefined);
  if(firstMissing>=0) check(!raw.report && quiz.step<=firstMissing+1);
  if (raw.reviewReturn!==undefined) {
    if (direct) {
      check(quiz.step<=questions.length && quiz.riasecAnswers[questions[quiz.step-1].id]!==undefined);
    } else {
      const pair=route.pairs[quiz.step-route.firstChoice];
      check(!quiz.editing && !raw.report && firstMissing<0 && pair && quiz.pairs?.[pair.id]==="skip");
      check(raw.reviewReturn===route.firstPreference);
    }
    check(integer(raw.reviewReturn,1,firstMissing<0 ? route.end : firstMissing+1));
    quiz.reviewReturn=raw.reviewReturn;
  }
  if (raw.skippedChoiceAt!==undefined) {
    check(quiz.editing && integer(raw.skippedChoiceAt,1,route.firstPreference-1));
    quiz.skippedChoiceAt=raw.skippedChoiceAt;
  }
  check(raw.chosen===undefined || (raw.report && typeof raw.chosen==="string" && /^[RIASEC]{3}$/.test(raw.chosen)));
  const result=raw.report ? analyzeStudent(data,quiz,raw.chosen as string | undefined) : null;
  check(result?.archetype.chosen===raw.chosen);
  return {quiz,result};
}
