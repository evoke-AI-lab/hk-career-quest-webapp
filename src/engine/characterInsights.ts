import type { Lang, RiasecKey } from "../types/career.ts";
import { interestName } from "./interestNames.ts";
import { directions } from "./interestSituations.copy.ts";
import { activityMeanings, connections } from "./characterActivities.copy.ts";
import { characterQuestions } from "./characterQuestions.copy.ts";

const pair = (tc: string, en: string) => ({tc,en});

export function characterInsights(code:string, lang:Lang) {
  const profile=interestName(code)!;
  return {interest:profile.summary[lang],style:profile.example[lang],question:characterQuestions[code][lang]};
}

// Keep the same scene and the same order on paper, on screen and in the
// directory. All three activities are examples, never additional answers.
export function characterReading(code:string, lang:Lang) {
  const one=directions.get(code.slice(0,2))!;
  const two=directions.get(code[1]+code[0])!;
  const {title,strength,friction,adjust,start:first,follow}=one[lang];
  const profile=interestName(code)!;
  const second=two[lang].start,third=profile.third[lang];
  const actions=[first,second,third];
  const parts=([...code] as RiasecKey[]).map((key,i)=>({key,meaning:activityMeanings[key][lang],action:actions[i]}));
  return {title,strength,friction,adjust,scene:one.scene[lang],summary:profile.summary[lang],parts,
    connection:connections[code.slice(0,2)][lang],
    first,second,third,follow,otherFollow:two[lang].follow,question:characterQuestions[code][lang]};
}

export const reading = [
  { ...pair("O*NET 職業興趣六類型","O*NET career interest types"), href:"https://www.onetonline.org/find/descriptor/browse/1.B.1" },
  { ...pair("O*NET 工作風格","O*NET work styles"), href:"https://www.onetonline.org/find/descriptor/browse/1.D" },
  { ...pair("O*NET 興趣量表技術手冊","O*NET Interest Profiler manual"), href:"https://www.onetcenter.org/reports/IP_Manual.html" },
  { ...pair("中文 SDS 量表研究（香港及內地）","Chinese SDS study in Hong Kong and mainland China"), href:"https://hub.hku.hk/handle/10722/53589" },
];
export const basis = pair(
  "O*NET 把興趣和工作風格分開描述。第一項興趣有六個方向，配上第二項組成 30 個有次序的類別。每類有四個角色，分別代表四個可能的第三項興趣。這 120 個角色和示範情境由 Starling Mind 原創，供你探索喜好。測驗沒有量度性格或能力，配色比例也不參與計分。",
  "O*NET describes interests and work styles separately. Six leading interests and five possible second interests make 30 ordered categories. Each has four possible third interests. Starling Mind created these 120 characters and scenarios for reflection. The quiz measures no personality traits or abilities. Colour shares play no part in scoring."
);
