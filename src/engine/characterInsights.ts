import type { Lang } from "../types/career.ts";
import { activities } from "./characterActivities.copy.ts";

// An interest is a kind of activity, never a claim about a learner's traits.
// Swapping the first two letters changes the starting point of the story.
const pair = (tc: string, en: string) => ({tc,en});
const starts: Record<string, ReturnType<typeof pair>> = {
  RI:pair("動手試做，從實物的變化找出原因","Building something to find out how it works"),
  RA:pair("運用工具和物料，做出有個人風格的作品","Working with tools and materials to give an object a distinctive look"),
  RS:pair("一邊動手做，一邊幫別人掌握做法","Working with your hands while helping someone learn a task"),
  RE:pair("先做出看得見的成果，爭取大家一起推行","Making a working example to win support for an idea"),
  RC:pair("依照規格組裝物件，逐步核對成品","Putting pieces together and checking the fit against a plan"),
  IR:pair("從一條問題出發，用實物驗證推想","Following a question into a hands-on test"),
  IA:pair("追查線索，把發現轉化成新的表達方式","Tracing clues and finding an imaginative way to express a discovery"),
  IS:pair("追問事情的原理，幫別人理解當中關鍵","Exploring how something works so someone else can understand it"),
  IE:pair("找出問題背後的原因，推動大家嘗試改變","Investigating a problem to make a case for change"),
  IC:pair("對照不同線索，從有條理的紀錄找出規律","Following a trail of evidence and finding patterns in records"),
  AR:pair("先構思外形和感覺，再把想像做成實物","Imagining a form or feeling and making it tangible"),
  AI:pair("從一個創意出發，查找能豐富作品的細節","Starting with an idea and researching details that bring it to life"),
  AS:pair("用故事、圖畫或表演回應別人的感受","Using a story, image or performance to connect with someone’s feelings"),
  AE:pair("構思新作品，號召不同的人一起實現","Inventing something original and bringing a team together to realise it"),
  AC:pair("把創意編排成彼此呼應的一系列細節","Shaping a creative idea into a carefully arranged sequence"),
  SR:pair("先了解別人的需要，再一起動手解決眼前困難","Listening to a need and tackling a practical task together"),
  SI:pair("從別人的疑問出發，陪對方找出困難所在","Listening to someone’s question and exploring what is getting in the way"),
  SA:pair("陪伴別人，用創作讓對方表達自己的想法","Helping someone express an idea through creative activity"),
  SE:pair("先關心誰需要支援，再召集伙伴一起行動","Spotting who needs support and bringing people together to help"),
  SC:pair("了解每個人的需要，把支援安排得井井有條","Learning what people need and organising the support they receive"),
  ER:pair("帶領團隊落實計劃，親自參與現場工作","Leading a project and taking part in the practical work"),
  EI:pair("提出值得推行的改變，再查證理據","Championing a change and examining the case for it"),
  EA:pair("爭取機會帶領團隊，試出新穎的表達方式","Winning an opportunity to lead a creative experiment"),
  ES:pair("牽頭組織一項活動，讓參與者彼此支援","Starting an initiative that helps people support one another"),
  EC:pair("統籌各方資源，守住時間和預算","Coordinating people and resources around a timetable or budget"),
  CR:pair("先整理規格和次序，再按步驟操作器材","Organising the steps and equipment before putting a plan into practice"),
  CI:pair("先整理資料，再從意外的差異追查原因","Organising information and investigating an unexpected difference"),
  CA:pair("整理一批素材，再想出吸引人的呈現方法","Getting material in order and giving it an engaging form"),
  CS:pair("整理複雜的程序，讓有需要的人更容易使用","Making a complex process easier for someone to follow"),
  CE:pair("把時限和資源列清楚，協調大家作決定","Mapping out constraints and getting people to agree on a decision"),
};
const extra: Record<string, ReturnType<typeof pair>> = {
  R:pair("親手試一次","try it out with real materials"),
  I:pair("追問成效背後的原因","investigate why it worked"),
  A:pair("加入自己的創作意念","give it an original twist"),
  S:pair("聽聽用家的想法","listen to the people involved"),
  E:pair("爭取別人支持下一步","rally support for a next step"),
  C:pair("記下可重複使用的步驟","record a process others can repeat"),
};
export function characterInsights(code:string, lang:Lang) {
  const pair = starts[code.slice(0,2)][lang];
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
  "O*NET 把興趣和工作風格分開描述。六項興趣中依次選出三項，便有 6 × 5 × 4 個組合。這 120 個角色和示範情境由 Starling Mind 原創，供你探索喜好。測驗沒有量度性格或能力，配色比例也不參與計分。",
  "O*NET describes interests and work styles separately. Ordering three of six interests gives 6 × 5 × 4 combinations. Starling Mind created these 120 characters and scenarios for reflection. The quiz measures no personality traits or abilities. Colour shares play no part in scoring."
);
