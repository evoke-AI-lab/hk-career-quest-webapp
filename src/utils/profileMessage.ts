import type { AIAnalysisResult, Lang, ProfileCaution } from "../types/career.ts";

const cautions:Record<ProfileCaution,Record<Lang,string>> = {
  insufficient: {
    tc:"暫時未有足夠的配對作比較。你可以重看選項，或先探索不同職業。",
    en:"We need more comparisons to suggest an order. Revisit the picture pairs or explore a mix of careers.",
  },
  oneSide: {
    tc:"你大多選了同一邊。試想像兩幅圖交換位置，你仍會選同一項活動嗎？",
    en:"Most choices were on the same side. Imagine switching the pictures around. Would you pick the same activities?",
  },
  mixed: {
    tc:"你的選擇隨情境而變。先看看自己選過的活動，想想各有甚麼吸引之處。",
    en:"Your choices vary by situation. Look at the activities you picked and see what drew you to each one.",
  },
  similar: {
    tc:"你的選擇未顯示明顯偏好。先試兩項不同的活動，看看哪一項令你想再做一次。",
    en:"No clear favourite yet. Try two different activities and notice which one you want to do again.",
  },
  lowInterest: {
    tc:"大部分暖身活動都不太吸引你。可以重看暖身題，或從卡庫找一件更想試的事。",
    en:"Most warm-ups didn’t appeal to you. Revisit those activities or find a more appealing one in the deck.",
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
