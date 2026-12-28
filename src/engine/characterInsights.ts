import type { Lang, RiasecKey } from "../types/career.ts";
import { interestName } from "./interestNames.ts";
import { orderedInterests } from "./orderedInterests.copy.ts";
import { activityMeanings } from "./characterActivities.copy.ts";
import { playbooks } from "./characterPlaybooks.copy.ts";

const pair = (tc: string, en: string) => ({tc,en});

// One source for the directory, story, report, and both exports. The letter
// order describes priority, never steps in a task or an ability ranking.
export function characterReading(code:string, lang:Lang) {
  const profile=interestName(code)!;
  const {first,second,driver,environment,follow}=orderedInterests[code.slice(0,2)][lang];
  const reversePair=orderedInterests[code[1]+code[0]][lang];
  const third=profile.third[lang], headline=playbooks[code][lang].title;
  const actions=[first,second,third];
  const parts=([...code] as RiasecKey[]).map((key,i)=>({key,meaning:activityMeanings[key][lang],action:actions[i]}));
  return {headline,summary:profile.summary[lang],driver,environment,follow,parts,
    reverse:reversePair.driver,otherFollow:reversePair.follow,first,second,third,question:profile.question[lang]};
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

export const reading = [
  { ...pair("O*NET 職業興趣六類型","O*NET career interest types"), href:"https://www.onetonline.org/find/descriptor/browse/1.B.1" },
  { ...pair("O*NET 工作風格","O*NET work styles"), href:"https://www.onetonline.org/find/descriptor/browse/1.D" },
  { ...pair("O*NET 興趣量表技術手冊","O*NET Interest Profiler manual"), href:"https://www.onetcenter.org/reports/IP_Manual.html" },
  { ...pair("中文 SDS 量表研究（香港及內地）","Chinese SDS study in Hong Kong and mainland China"), href:"https://hub.hku.hk/handle/10722/53589" },
];
export const basis = pair(
  "O*NET 把興趣和工作風格分開描述。第一項興趣有六個方向，配上第二項組成 30 個有次序的類別。每類有四個角色，分別代表四個可能的第三項興趣。這 120 個角色和解讀由 Starling Mind 原創，供你探索喜好。測驗沒有量度性格或能力，配色比例也不參與計分。",
  "O*NET describes interests and work styles separately. Six leading interests and five possible second interests make 30 ordered categories. Each has four possible third interests. Starling Mind created these 120 characters and prompts for reflection. The quiz measures no personality traits or abilities. Colour shares play no part in scoring."
);
