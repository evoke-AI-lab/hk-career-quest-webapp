import type { AIAnalysisResult, ArchetypeProfile, QuizInput, RiasecKey } from "../types/career.ts";
import { RIASEC_KEYS } from "./quizDefaults.ts";
import { individualItems, rated } from "./individualRatings.ts";
import { warmUps } from "./choiceBank.ts";

export type AnsweredActivity = {
  key:RiasecKey; art:string; en:string; tc:string; rating?:number; warmup?:number;
};

// One actual answer per area. A neutral rating is still an answer, never a "like".
export function answeredActivities(quiz:QuizInput, result:AIAnalysisResult) {
  const items:AnsweredActivity[]=[];
  for (const {key} of result.traitBreakdown) {
    if (result.individual) {
      const answer=(q:typeof individualItems[number])=>quiz.riasecAnswers[q.id];
      const task=individualItems.filter(q=>q.dim===key && rated(answer(q))).sort((a,b)=>answer(b)-answer(a))[0];
      if (task) items.push({key,art:task.art,tc:task.tc,en:task.en,rating:answer(task)});
    } else if (result.evidence) {
      const {activities,rating}=result.evidence.areas[key];
      const first=activities[0];
      if (first) items.push({key,...first});
      else if (rating!==undefined) {
        const q=warmUps.find(w=>w.dim===key)!;
        items.push({key,art:q.art,tc:q.facet_tc,en:q.facet_en,warmup:rating});
      }
    }
  }
  return items;
}

type Reveal = {letters:RiasecKey[]; assigned?:RiasecKey; tied:boolean; group:RiasecKey[]};
export function storySteps({options,chosen}:Pick<ArchetypeProfile,"options"|"chosen">):Reveal[] {
  const codes=chosen?[chosen]:options;
  const groups=[0,1,2].map(i=>RIASEC_KEYS.filter(k=>codes.some(code=>code[i]===k)));
  return groups.map((group,i)=>{
    if (!group.length) return {letters:RIASEC_KEYS.slice(i*2,i*2+2),tied:false,group};
    if (group.length===1) return {letters:group,assigned:group[0],tied:false,group};
    // Cover every tied area once without filling any tied slot. Even a tie
    // across third place may span more interests than available slots.
    const same=groups.map((other,j)=>other[0]===group[0]?j:-1).filter(j=>j>=0);
    const letters=group.filter((_,j)=>j%same.length===same.indexOf(i));
    return {letters,group,tied:true};
  });
}
