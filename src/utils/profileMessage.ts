import type { AIAnalysisResult, Lang, ProfileCaution } from "../types/career.ts";

const cautions:Record<ProfileCaution,Record<Lang,string>> = {
  insufficient: {
    tc:"有些活動還未比較。你可以稍後再選，現在先看看不同職業。",
    en:"Some activities are still open. You can revisit them or explore a mix of careers now.",
  },
  oneSide: {
    tc:"你大多選了同一邊。試想像兩幅圖交換位置，你仍會選同一項活動嗎？",
    en:"Most choices were on the same side. Imagine switching the pictures around. Would you pick the same activities?",
  },
  mixed: {
    tc:"換個情境，你喜歡的活動也會改變。先找兩件想試的事，留意是甚麼吸引你。",
    en:"Your picks vary across situations. Try two activities and notice what makes each one appealing.",
  },
  similar: {
    tc:"你的選擇未顯示明顯偏好。先試兩項不同的活動，看看哪一項令你想再做一次。",
    en:"No clear favourite yet. Try two different activities and notice which one you want to do again.",
  },
  lowInterest: {
    tc:"暖身的活動都不太吸引你。從卡庫挑一件更想試的事，作為探索起點。",
    en:"The warm-ups didn’t appeal to you. Look for something in the deck that you would enjoy trying.",
  },
};
export function openMessage(result: AIAnalysisResult, lang: Lang) {
  const e = result.evidence;
  if (e?.reason === "similar" && e.ratingMean >= 3.5 && e.directional < 6) {
    return lang==="tc" ? "你對很多活動都有興趣，暫時還沒有明顯的首選。下次有空，哪樣最想先試？"
      : "Lots of activities appealed to you. There’s no clear favourite yet. Which one would you try this weekend?";
  }
  return cautions[e?.reason ?? "similar"][lang];
}
