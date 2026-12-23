import type { RiasecKey } from "../types/career.ts";

// The six interests in the words of the test and its result.

export const RIASEC_SHORT_EN: Record<RiasecKey, string> = {
  R: "Hands-On (R)",
  I: "Analytical (I)",
  A: "Creative (A)",
  S: "Helper (S)",
  E: "Leader (E)",
  C: "Organizer (C)",
};

export const RIASEC_SHORT_TC: Record<RiasecKey, string> = {
  R: "實務動手 (R)",
  I: "研究解難 (I)",
  A: "藝術創意 (A)",
  S: "社會助人 (S)",
  E: "企業領導 (E)",
  C: "秩序規劃 (C)",
};

export const RIASEC_PLAIN_EN: Record<RiasecKey, string> = {
  R: "Build, fix, test physical gear, spaces & outdoor projects.",
  I: "Decode logic, science, math, AI & complex evidence.",
  A: "Create visuals, apps, music, stories & original style.",
  S: "Coach, heal, teach & uplift people face-to-face.",
  E: "Lead teams, pitch ventures, negotiate & drive impact.",
  C: "Master numbers, rules, risk audits & precision systems.",
};

export const RIASEC_PLAIN_TC: Record<RiasecKey, string> = {
  R: "親手製作、檢修實體裝置、工程與戶外實戰任務。",
  I: "拆解編程數理、科學實驗、AI 與深度數據證據。",
  A: "創作介面設計、視覺影視、音樂故事與原創美學。",
  S: "同理輔導、教學啟發、復康醫療與面對面助人。",
  E: "帶領團隊、商業創業提案、談判說服與統籌盛事。",
  C: "精準財務核數、法規風險把關與高秩序系統運作。",
};
