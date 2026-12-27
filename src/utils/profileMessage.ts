import type { AIAnalysisResult, Lang, ProfileCaution } from "../types/career.ts";

type Guidance = { reason: string; explanation: string; tip: string };
const cautions: Record<ProfileCaution, Record<Lang, Guidance>> = {
  oneSide: {
    tc: {
      reason: "你幾乎每次都選同一邊，暫時難以分辨哪些活動最吸引你。",
      explanation: "大部分選擇都在同一邊，難以分辨是活動內容還是位置影響了選擇，因此未能排出首三項興趣。",
      tip: "選哪一邊都可以。你也可以試試「逐項評分」，分別表達喜好。",
    },
    en: {
      reason: "You picked the same side almost every time, so it’s hard to tell which activities you prefer.",
      explanation: "Most choices were on the same side. We can’t tell whether the activity or its position mattered, so the order of your top three is unclear.",
      tip: "Choose the activity you prefer, wherever it appears. Try Individual ratings to judge each one on its own.",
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

export function openProfileCopy(result: Pick<AIAnalysisResult, "evidence"|"individual">, lang: Lang) {
  const e = result.evidence;
  const tc = lang === "tc";
  if (result.individual?.reason) {
    const title=tc?"暫未配對到角色":"No character match yet";
    const reason=result.individual.reason;
    if (reason==="insufficient") return {
      title,
      reason:tc?"有些方向未評滿四項活動，暫時未能比較六項興趣。":"Some interests have fewer than four ratings, so we can’t compare all six yet.",
      explanation:tc?"需要為每個方向至少四項活動評分，才有足夠資料配對角色和職業。":"Each area needs four ratings before we can suggest a character or compare careers.",
      tip:tc?"打開下方的興趣分布，可查看或補答略過的活動。":"Open each interest below to review or rate skipped activities.",
    };
    if (reason==="lowInterest") return {
      title,
      reason:tc?"這次沒有任何一個方向的平均分高於「一般」。":"None of the six averages was above Neutral.",
      explanation:tc?"這些例子可能不合你的口味，即使有些活動得分較高，仍未足以配對角色。":"These examples may not appeal to you. A higher score alone would give a misleading impression of your interests.",
      tip:tc?"想想工作以外，你會主動做哪些事？":"What would you choose to do in your own time?",
    };
    return {
      title,
      reason:tc?"六項活動評分的平均分很接近，未能分出明顯的偏好。":"The averages for all six interests are too close to identify a clear pattern.",
      explanation:tc?"最高和最低平均評分相差不足 0.75 級。這時候，即使很小的差別也會影響角色和職業配對。":"Your highest and lowest averages differ by less than 0.75 on the seven-point scale. Tiny changes could shift the character and career matches.",
      tip:tc?"回顧各項活動，想想哪一項令你最期待。":"Look back over the activities. Which one would you look forward to most?",
    };
  }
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
      ? (tc ? `你在同分組合中選了 ${code}。職業相似度維持不變。`
        : `You chose ${code} from the tied combinations. Career similarities stay the same.`)
      : (tc ? `${code} 反映你這次得分最高的三項興趣。` : `${code} reflects your top three interests today.`),
    tip: tc ? "相似度排名暫供參考。比較兩個職業的日常工作，想想你較想試哪一項。"
      : "The similarity ranking is tentative. Compare the daily activities of two jobs. Which would you try first?",
  };
}
