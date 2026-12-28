import type { Lang } from "../types/career.ts";

export const developmentSources = [
  {tc:"O*NET 職業內容模型", en:"O*NET Content Model", href:"https://www.onetcenter.org/content.html"},
  {tc:"美國人事管理局工作分析指引", en:"OPM Job Analysis Checklist", href:"https://www.opm.gov/policy-data-oversight/assessment-and-selection/job-analysis/job_analysis_checklist.pdf"},
];

export const ksao = [
  {letter:"K",tc:"知識",en:"Knowledge",question:{tc:"哪些知識有助你作判斷？",en:"What knowledge would help you make better judgements?"}},
  {letter:"S",tc:"技能",en:"Skills",question:{tc:"哪種技巧值得練習？",en:"Which technique can you practise?"}},
  {letter:"A",tc:"能力",en:"Abilities",question:{tc:"哪些能力有助你應付新要求？",en:"Which abilities would help you adapt to new demands?"}},
  {letter:"O",tc:"其他特質",en:"Other characteristics",question:{tc:"哪個工作習慣有助你完成任務？",en:"Which work habit could help you follow through?"}},
];

export function developmentCopy(lang:Lang) {
  return lang==="tc"?{
    topics:["可以發展的優勢","可能遇到的困難與對策","求職時可以這樣問"],
    heading:"角色解讀",practice:"KSAO 發展方向",
    context:"這些是可以發展的方向。興趣測驗沒有評定你的性格、能力或工作表現。",
    next:"KSAO 指四個發展方向。想想哪一項最能幫你發揮這三種興趣。",
  }:{
    topics:["A strength to develop","A potential pitfall and how to handle it","A question to ask an employer"],
    heading:"Character notes",practice:"KSAO development",
    context:"Use these ideas to decide what to develop. The quiz does not assess personality, ability or job performance.",
    next:"KSAO describes four areas for growth. Which would help you pursue these interests?",
  };
}
