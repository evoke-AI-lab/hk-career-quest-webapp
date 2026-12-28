import type { Lang, RiasecKey } from "../types/career.ts";

// Plain-language descriptions of activity interests, independent of quiz
// answers, demonstrated skills and the fictional names given to portraits.
export const activityMeanings:Record<RiasecKey,Record<Lang,string>> = {
  R:{tc:"動手製作、維修或在戶外工作",en:"Make or repair things, or work outdoors"},
  I:{tc:"觀察、分析和找出原因",en:"Investigate questions and explain why"},
  A:{tc:"創作、設計和表達想法",en:"Create, design and express ideas"},
  S:{tc:"教導、照顧和幫助別人",en:"Teach, care for and help others"},
  E:{tc:"說服別人、帶領團隊和推動計劃",en:"Persuade, lead and get projects moving"},
  C:{tc:"整理資料、核對細節和跟進程序",en:"Organise information and check details"},
};
