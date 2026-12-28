import type { Lang } from "../types/career.ts";
import { categoryFor } from "./characterCategories.ts";
import { activities } from "./characterActivities.copy.ts";

// An interest is a kind of activity, never a claim about a learner's traits.
// Swapping the first two letters changes the starting point of the story.
const pair = (tc: string, en: string) => ({tc,en});
const extra: Record<string, ReturnType<typeof pair>> = {
  R:pair("親手試一次","try it out with real materials"),
  I:pair("追問成效背後的原因","investigate why it worked"),
  A:pair("加入自己的創作意念","give it an original twist"),
  S:pair("聽聽用家的想法","listen to the people involved"),
  E:pair("爭取別人支持下一步","rally support for a next step"),
  C:pair("記下可重複使用的步驟","record a process others can repeat"),
};
export function characterInsights(code:string, lang:Lang) {
  const pair = categoryFor(code)!.focus[lang];
  const finish = extra[code[2]][lang];
  const interest = lang === "tc" ? pair+"。還可以"+finish+"。" : pair+". You could also "+finish+".";
  return {interest,...activities[code][lang]};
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
