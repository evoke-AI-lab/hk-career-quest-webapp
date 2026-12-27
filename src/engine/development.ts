import type { Lang } from "../types/career.ts";

export const developmentSources = [
  {tc:"O*NET 職業內容模型", en:"O*NET Content Model", href:"https://www.onetcenter.org/content.html"},
  {tc:"美國人事管理局工作分析指引", en:"OPM Job Analysis Checklist", href:"https://www.opm.gov/policy-data-oversight/assessment-and-selection/job-analysis/job_analysis_checklist.pdf"},
];

export const ksao = [
  {letter:"K",tc:"知識",en:"Knowledge",question:{tc:"要先了解甚麼原理？",en:"What would help you understand this task?"}},
  {letter:"S",tc:"技能",en:"Skills",question:{tc:"哪個步驟可以反覆練習？",en:"Which technique can you practise?"}},
  {letter:"A",tc:"能力",en:"Abilities",question:{tc:"過程中需要怎樣觀察、推理或想像？",en:"What will you need to notice, reason through or imagine?"}},
  {letter:"O",tc:"其他特質",en:"Other characteristics",question:{tc:"哪個工作習慣有助你完成任務？",en:"Which work habit could help you follow through?"}},
];

export function developmentCopy(lang:Lang) {
  return lang==="tc"?{
    topics:["可以發揮的優勢","容易忽略的地方","職涯選擇"],
    heading:"角色解讀",practice:"KSAO 成長練習",
    context:"把這些情境當作反思起點。興趣測驗沒有評定你的性格、能力或工作表現。",
    next:"選一項先試，留下作品或紀錄，再想想自己願不願意多做一次。",
  }:{
    topics:["Possible strength","Watch out for","Career choices"],
    heading:"Character notes",practice:"KSAO practice",
    context:"Use these situations for reflection. The quiz does not assess personality, ability or job performance.",
    next:"Try one exercise. Keep a sample or a note, then ask yourself if you would do it again.",
  };
}
