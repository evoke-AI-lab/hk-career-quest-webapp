import type { Lang, RiasecKey } from "../types/career.ts";
import { portraits } from "./characterVoices.copy.ts";
import { interestName, profiles } from "./interestNames.ts";
import { lifeCases } from "./lifeCases.copy.ts";
import { activityMeanings } from "./characterActivities.copy.ts";
import { playbooks } from "./characterPlaybooks.copy.ts";

const pair = (tc: string, en: string) => ({tc,en});

// One source for the directory, story, report, and both exports. The letter
// order describes priority, never steps in a task or an ability ranking.
export function characterReading(code:string, lang:Lang) {
  const profile=interestName(code)!;
  const actions=profile.interests[lang];
  const [first,second,third]=actions;
  const other=code[1]+code[0]+code[2];
  const headline=playbooks[code][lang].title;
  const parts=([...code] as RiasecKey[]).map((key,i)=>({key,meaning:activityMeanings[key][lang],action:actions[i]}));
  return {code,headline,portrait:portraits[code][lang],summary:profile.summary[lang],driver:headline,parts,first,second,third,
    environment:lifeCases[code].search[lang][0].join(" · "),
    reverse:playbooks[other][lang].title, other,
    follow:lifeCases[code].work[lang][1],otherFollow:lifeCases[other].work[lang][1],
    question:profile.question[lang]};

}

export function portraitQuote(code:string, lang:Lang) {
  const {voice}=portraits[code][lang];
  return lang==="tc"?"「"+voice+"」":"“"+voice+"”";
}

// Keep the three interests constant in the first contrast. Then keep
// the first two in their original order and rotate only the third.
export function portraitContrasts(code:string,lang:Lang) {
  const reverse=code[1]+code[0]+code[2];
  const siblings=profiles.filter(p=>p.code!==code && p.code.startsWith(code.slice(0,2)));
  return [code,reverse,...siblings.map(p=>p.code)].map(key=>({
    code:key,name:interestName(key)!.title[lang],portrait:portraits[key][lang],
  }));
}

// A high rank among six scores does not by itself mean that a person likes
// the activities. Keep the letter, ask about its relevance, and never rescore.
export function focusLine(action:string,score:number|undefined,lang:Lang) {
  if (score===undefined || score>50) return action;
  return lang==="tc" ? "你喜歡"+action+"嗎？" : "Would you enjoy "+action[0].toLowerCase()+action.slice(1)+"?";
}

export function characterInsights(code:string, lang:Lang) {
  const {summary,parts,question}=characterReading(code,lang);
  return {interest:summary,focus:parts.map(({key,action})=>key+" · "+action),question};
}

export const characterCodeLabel = pair("角色的霍蘭德代碼","Character’s Holland code");

export const reading = [
  { ...pair("O*NET 興趣報告與首三項興趣","O*NET score report and top three interests"), href:"https://www.onetcenter.org/dl_tools/ipsf/IP_Score_Report.pdf" },
  { ...pair("O*NET 職業興趣六類型","O*NET career interest types"), href:"https://www.onetonline.org/find/descriptor/browse/1.B.1" },
  { ...pair("O*NET 工作風格","O*NET work styles"), href:"https://www.onetonline.org/find/descriptor/browse/1.D" },
  { ...pair("O*NET 興趣量表技術手冊","O*NET Interest Profiler manual"), href:"https://www.onetcenter.org/reports/IP_Manual.html" },
  { ...pair("中文 SDS 量表研究（香港及內地）","Chinese SDS study in Hong Kong and mainland China"), href:"https://hub.hku.hk/handle/10722/53589" },
];
export const basis = pair(
  "霍蘭德代碼按興趣分數由高至低排列。同分時可以保留並列或自行選擇次序。O*NET 分開描述興趣、能力和工作風格。Starling Mind 以六類興趣編寫這 120 種組合的解讀和問題，供你對照自己的經驗。這些描述沒有評定人格或能力，配色比例也不參與計分。",
  "A Holland code lists interests in descending score order. A tie can stand or you can choose its order. O*NET distinguishes interests, abilities and work styles. Starling Mind wrote these 120 interpretations for you to check against your experience. They do not assess personality or ability. Colours play no part in scoring."
);
