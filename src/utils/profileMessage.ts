import type { AIAnalysisResult, Lang, ProfileCaution } from "../types/career.ts";

type Guidance = { reason: string; explanation: string; tip: string };
const cautions: Record<ProfileCaution, Record<Lang, Guidance>> = {
  oneSide: {
    tc: {
      reason: "你幾乎每次都選同一邊，暫時難以分辨哪些活動最吸引你。",
      explanation: "首三項興趣的次序決定角色。這次你大多選了同一邊，難以確定喜好次序。",
      tip: "想像兩幅圖左右對調，你還會選同一項活動嗎？",
    },
    en: {
      reason: "You picked the same side almost every time, so it’s hard to tell which activities you prefer.",
      explanation: "A character reflects your top three interests in order. Picking the same side so often left that order unclear.",
      tip: "Imagine the pictures swapping sides. Would you choose the same activities?",
    },
  },
  mixed: {
    tc: {
      reason: "你喜歡的活動隨情境而變，暫時看不出穩定的喜好次序。",
      explanation: "首三項興趣的次序決定角色。你在不同情境下有不同喜好，次序也會改變。",
      tip: "回想兩項你選過的活動，各有甚麼吸引你？",
    },
    en: {
      reason: "Your choices varied across situations, so there’s no clear order yet.",
      explanation: "A character reflects your top three interests in order. Your preferences changed with the situation.",
      tip: "Think of two activities you chose. What appealed to you about each one?",
    },
  },
  insufficient: {
    tc: {
      reason: "這次沒有足夠的圖像選擇來比較六項興趣。",
      explanation: "首三項興趣的次序決定角色。這次未有足夠的選擇來排出先後次序。",
      tip: "你可以重看略過的題目，或先瀏覽感興趣的職業。",
    },
    en: {
      reason: "There aren’t enough picture choices to compare all six interests yet.",
      explanation: "There weren’t enough choices to put your top three interests in order for a character match.",
      tip: "Revisit any pairs you skipped or browse careers that catch your eye.",
    },
  },
  similar: {
    tc: {
      reason: "幾個方向的喜好程度很接近，暫時難以分出先後。",
      explanation: "首三項興趣的次序決定角色。你對幾類活動的喜好程度太接近，難以分出先後。",
      tip: "選兩項活動試試，看看哪一項令你想再做一次。",
    },
    en: {
      reason: "Your preferences are too close to put in a clear order.",
      explanation: "Your interests were too close to rank the top three for a character match.",
      tip: "Try two activities. Which one would you like to do again?",
    },
  },
  lowInterest: {
    tc: {
      reason: "大部分暖身活動都不太吸引你，暫時難以看出你喜歡甚麼。",
      explanation: "首三項興趣的次序決定角色。吸引你的暖身活動較少，暫時難以找出首三項。",
      tip: "試從職業卡中找一件你想做的事，或重看暖身活動。",
    },
    en: {
      reason: "Few warm-up activities appealed to you, so your favourites are still unclear.",
      explanation: "Too few warm-ups caught your interest to pick a character based on your top three interests.",
      tip: "Look for a task you’d enjoy in the career cards or revisit the warm-ups.",
    },
  },
};

export function openProfileCopy(result: Pick<AIAnalysisResult, "evidence">, lang: Lang) {
  const e = result.evidence;
  const tc = lang === "tc";
  const guidance = cautions[e?.reason ?? "similar"][lang];
  const broad = e?.reason === "similar" && e.ratingMean >= 3.5 && e.directional < 6;
  const reason = broad ? (tc ? "你對很多活動都有興趣，暫時還沒有明顯的首選。"
    : "Many activities appealed to you, with no clear favourite yet.") : guidance.reason;
  return {
    title: tc ? "暫未配對到角色" : "No character match yet",
    reason,
    explanation: guidance.explanation,
    tip: broad ? (tc ? "如果週末有空，你最想先試哪一項？" : "Which one would you try first this weekend?") : guidance.tip,
  };
}

export function provisionalCopy(result: AIAnalysisResult, lang: Lang) {
  const tc = lang === "tc";
  const close = result.evidence?.reason === "similar";
  const code = result.archetype.topCode;
  return {
    label: tc ? "暫定角色" : "Provisional character",
    reason: close
      ? (tc ? "幾項興趣的得分很接近。" : "Several interests scored close together.")
      : (tc ? "你在不同情境下有不同喜好。" : "Your choices varied across situations."),
    summary: result.archetype.chosen
      ? (tc ? `你在同分組合中選了 ${code}。這次的職業例子不分排名。`
        : `You chose ${code} from the tied combinations. Careers remain unranked.`)
      : (tc ? `${code} 反映你這次得分最高的三項興趣。` : `${code} reflects your top three interests today.`),
    tip: tc ? "目前未有足夠把握排列職業。先選兩項不同的活動試試，看看哪一項令你想再做一次。"
      : "There’s too much uncertainty to rank careers. Try two different activities. Which would you do again?",
  };
}
