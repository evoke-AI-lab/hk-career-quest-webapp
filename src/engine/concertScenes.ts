import type { RiasecKey } from "../types/career.ts";

export type Scene={id:string;code:string;tc:string;en:string};

// The entrance needs just these six scenes, independent of the longer reading tabs.
export const concertScenes:Record<RiasecKey,Scene>={
  R:{id:"concert-r",code:"RCE",tc:"RCE 在咪高峰旁，把音響線接到揚聲器。",en:"RCE connects a cable to the stage speaker beside the microphone."},
  I:{id:"concert-i",code:"IRC",tc:"IRC 走到觀眾席，用聲級計量度音量。",en:"IRC takes a sound level reading from the audience seats."},
  A:{id:"concert-a",code:"ASE",tc:"ASE 躍起彈結他，和鼓手合奏。",en:"ASE leaps into a guitar riff as a friend plays drums."},
  S:{id:"concert-s",code:"SIA",tc:"SIA 坐在後台，聆聽即將上台的結他手說話。",en:"SIA sits beside the guitarist backstage, listening before the performance."},
  E:{id:"concert-e",code:"EAI",tc:"EAI 用舞台模型向學生會介紹音樂會計劃，台下有同學舉手。",en:"EAI pitches the concert with a model stage. A pupil raises a hand."},
  C:{id:"concert-c",code:"CEA",tc:"CEA 對照時鐘，把樂器圖卡排成演出流程。",en:"CEA puts the acts in running order on a board by the clock."},
};

// One situation, six different ways to join in. The examples use this app's
// characters as illustrations. A single activity doesn't determine a code.
export const festival: Record<RiasecKey, { tc: [string, string]; en: [string, string] }> = {
  R: {
    tc: ["動手製作、操作工具，或在戶外活動。", "接好台上的咪高峰，逐支試音。"],
    en: ["Building things, using tools or working outdoors.", "Set up the microphones and test each one."],
  },
  I: {
    tc: ["觀察現象、提出問題，再找證據驗證想法。", "比較不同位置的音量，找出回音的來源。"],
    en: ["Asking questions and testing ideas with evidence.", "Compare sound levels around the hall to find the echo."],
  },
  A: {
    tc: ["用圖像、文字、音樂或表演表達想法。", "為開場表演寫一段旋律，跟同學合奏。"],
    en: ["Expressing ideas through art, words, music or performance.", "Write a tune for the opening act and play it with friends."],
  },
  S: {
    tc: ["聆聽、教導或陪伴別人，協助他們解決困難。", "陪首次上台的同學綵排，聽聽他擔心甚麼。"],
    en: ["Listening, teaching or helping people through a problem.", "Help a nervous first-time performer rehearse."],
  },
  E: {
    tc: ["提出主張、說服別人，帶領團隊達成目標。", "向學生會推介音樂會，爭取場地和資助。"],
    en: ["Pitching ideas, persuading others and leading a team.", "Pitch the concert to the student union to secure a venue and funding."],
  },
  C: {
    tc: ["整理資料、核對細節，按程序處理事情。", "編排出場次序，逐一核對表演時間。"],
    en: ["Organising information, checking details and following a process.", "Draw up the running order and double-check every time slot."],
  },
};
