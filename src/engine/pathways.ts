import { onetCode } from "../data/onetCode.ts";
import type { CareerCard, CareerStage, Lang, QuizInput, RiasecKey, ScoredCareer } from "../types/career.ts";
import { precise } from "./scoreMath.ts";
import { skillLabel } from "../utils/cardCopy.ts";
import { storyTitle } from "../utils/storyTitles.ts";

export const stages = {
  s13: { en: "S1–S3", tc: "中一至中三" },
  s45: { en: "S4–S5", tc: "中四至中五" },
  s6: { en: "S6", tc: "中六" },
  university: { en: "University", tc: "大專及大學" },
  adult: { en: "Adult", tc: "成人" },
} satisfies Record<CareerStage, Record<Lang, string>>;

export const pastSchool = (stage: CareerStage) => stage === "university" || stage === "adult";

// The internal S4–S5 default selects a school route. It is not a declared year.
export function stageLabel(quiz: Pick<QuizInput,"form"|"answeredPreferences">, lang:Lang) {
  if (quiz.form==="s45" && !quiz.answeredPreferences?.includes("year")) {
    return lang==="tc" ? "中學生" : "Secondary school";
  }
  return stages[quiz.form][lang];
}

export function changeStage(quiz: QuizInput, form: CareerStage): QuizInput {
  if (quiz.form === form) return quiz;
  return {
    ...quiz, form,
    track: pastSchool(form) ? "unsure" : quiz.track,
    electives: pastSchool(form) ? [] : quiz.electives,
    skillFocus: pastSchool(form) ? quiz.skillFocus ?? [] : [],
  };
}

// Each choice maps to actual skills in the deck. These are preferences, not ability tests.
export const skillAreas = [
  { id: "analysis", en: "Analysing information", tc: "分析資料", skills: ["Systems Analysis", "Systems Evaluation", "Mathematics", "Science"] },
  { id: "people", en: "Understanding people", tc: "理解他人需要", skills: ["Social Perceptiveness", "Service Orientation", "Active Listening"] },
  { id: "explain", en: "Teaching and presenting", tc: "教學及演說", skills: ["Instructing", "Speaking", "Learning Strategies"] },
  { id: "write", en: "Writing and editing", tc: "撰寫及編輯", skills: ["Writing", "Reading Comprehension"] },
  { id: "build", en: "Making and repairing", tc: "製作及維修", skills: ["Equipment Maintenance", "Repairing", "Installation", "Operation and Control", "Equipment Selection"] },
  { id: "digital", en: "Software and design", tc: "程式開發及設計", skills: ["Programming", "Technology Design", "Operations Analysis"] },
  { id: "quality", en: "Checking quality", tc: "品質檢查", skills: ["Quality Control Analysis", "Monitoring", "Operations Monitoring"] },
  { id: "solve", en: "Solving problems", tc: "解決問題", skills: ["Troubleshooting", "Complex Problem Solving", "Judgment and Decision Making"] },
  { id: "influence", en: "Negotiating", tc: "協商及說服", skills: ["Negotiation", "Persuasion"] },
  { id: "plan", en: "Managing projects", tc: "項目管理", skills: ["Coordination", "Time Management", "Management of Personnel Resources", "Management of Financial Resources"] },
];

export function cardSkills(card: CareerCard) {
  return [...card.skills, ...card.tskills].sort((a, b) => b.score - a.score);
}

export function skillFit(card: CareerCard, selected: string[]) {
  const skills = cardSkills(card);
  const chosen = skillAreas.filter(area => selected.includes(area.id));
  const relevant = chosen.map(area => skills.find(skill => area.skills.includes(skill.name)));
  const matched = relevant.flatMap(skill => skill && skill.score >= 3 ? [skill.name] : []);
  // One strongest published importance per chosen area. Missing means omitted.
  const ratings = relevant.flatMap(skill => skill ? [skill.score] : []);
  const pct = ratings.length ? Math.round(precise(25 * (ratings.reduce((sum,n) => sum+n, 0) / ratings.length - 1))) : null;
  return { matched, pct };
}

export function skillNames(card: CareerCard, selected: string[], tc: boolean) {
  const matches = skillFit(card, selected).matched;
  const names = Array.from(new Set([...matches, ...cardSkills(card).map(s => s.name)]));
  return names.map(s => skillLabel(s, tc));
}

export const verbs: Record<RiasecKey, Record<Lang, string>> = {
  R: { en: "Build and repair", tc: "動手製作和修理" },
  I: { en: "Investigate a question", tc: "找出問題背後的原因" },
  A: { en: "Design something new", tc: "設計新作品" },
  S: { en: "Help someone learn", tc: "協助別人學習" },
  E: { en: "Bring a team together", tc: "帶領團隊完成目標" },
  C: { en: "Organise the details", tc: "整理資料和核對細節" },
};

// Suggested activities use public or fictional material. They do not fill gaps in skill ratings.
const practiceIdeas: Partial<Record<number, Record<Lang,string>>> = {
  148: {en: "Compare two years of sales in a public annual report and explain one change.",tc: "比較一份公開年報內兩年的銷售數字，解釋一項變化。"},
  150: {en: "List two risks in a fictional business plan and explain what might change each one.",tc: "從虛構的營運計劃找出兩項風險，說明哪些因素會影響它們。"},
  232: {en: "Compare readings from two clocks for a week. When did they start to drift?",tc: "連續一星期記錄兩個時鐘的讀數，看看何時出現差距。"},
  282: {en: "Plot a week of public rainfall data and write one question the chart raises.",tc: "利用公開雨量數據繪製一週圖表，提出一個值得研究的問題。"},
  396: {en: "Sketch two lighting plans for the same stage, one for dawn and one for dusk.",tc: "為同一舞台畫兩張燈光草圖，分別表現日出和黃昏。"},
  423: {en: "Read a hospital’s public guide to a heart clinic and write three questions for a staff interview.",tc: "閱讀醫院的心臟科門診簡介，擬定三條訪問醫護人員的問題。"},
  440: {en: "Use a hospital’s public guide to map who helps a patient during rehabilitation.",tc: "參考醫院的公開資料，列出協助骨科病人復康的不同專業人員。"},
  441: {en: "Read a children’s hospital guide and outline how its team supports families.",tc: "參考兒童醫院的介紹，整理醫療團隊支援家庭的方法。"},
  455: {en: "Compare the card’s duties with the Fire Services Department’s ambulance service.",tc: "比較卡上的工作與消防處救護服務的異同。"},
  471: {en: "Use fictional clinic visits to make a chart of waiting times by weekday.",tc: "利用虛構的門診紀錄，製作一幅按星期幾顯示輪候時間的圖表。"},
  555: {en: "Use a public cremation service guide to map the administrative steps for a family.",tc: "參考公眾火化服務指南，畫出家屬辦理手續的流程。"},
  889: {en: "Compare two routes for a fictional passenger and list costs besides travel time.",tc: "替一位虛構乘客比較兩條路線，列出車程以外要考慮的費用。"},
};

export function careerStep(card: CareerCard, stage: CareerStage, selected: string[], lang: Lang) {
  const tc = lang === "tc";
  const [skill] = skillNames(card, selected, tc);
  const title = storyTitle(card, lang);
  if (card.id === 68) {
    if (stage === "university") return tc
      ? "選一項立法會議案，為校園討論會準備一分鐘發言，比較兩方的理據。"
      : "Pick a LegCo motion. Prepare a one-minute campus debate speech that weighs both sides.";
    if (stage === "adult") return tc
      ? "選一項影響你工作或社區的立法會議案，寫下你會向議員提出的兩個問題。"
      : "Choose a LegCo motion affecting your work or neighbourhood. Draft two questions for a representative.";
    return tc ? "挑一項你關心的校規。訪問意見不同的同學，試寫一份修訂建議。"
      : "Choose a school rule. Interview two classmates who disagree about it and draft an amendment.";
  }
  if (card.id === 128 || card.id === 306) {
    return tc ? "閱讀司法機構的職務介紹。找出一個這位司法人員需要決定的問題，以及作決定前要知道的事。"
      : "Read the Judiciary’s role description. Pick one decision the officer makes and list the facts they would need.";
  }
  if (!card.hk.family) {
    if (stage==="university") return tc
      ? `「${title}」採用海外職業資料。挑一項工作，在本地實習介紹找相似職責，比較入職條件。`
      : `“${title}” is an overseas example. Compare one task with a Hong Kong internship description.`;
    if (stage==="adult") return tc
      ? `「${title}」採用海外職業資料。在本地職位空缺搜尋相近職責，留意不同職稱和要求。`
      : `This overseas example may use a different title here. Search Hong Kong job ads for duties similar to “${title}”.`;
    return tc ? `「${title}」採用海外職業資料。跟老師討論香港哪種工作也涉及這些任務。`
      : `This is an overseas example. Ask a teacher which jobs in Hong Kong involve similar tasks to “${title}”.`;
  }
  if (!skill) {
    const idea = practiceIdeas[card.id]?.[lang] ?? (tc ? card.hook_tc : card.hook_en);
    if (stage==="university") return tc ? `設計一個課程專題，${idea}` : `For a course project, ${idea[0].toLowerCase()+idea.slice(1)}`;
    if (stage==="adult") return tc ? `試用你的工作經驗，${idea}` : `Draw on your work experience. ${idea}`;
    return tc ? `試在課堂上，${idea}` : `In class, ${idea[0].toLowerCase()+idea.slice(1)}`;
  }
  if (stage === "university") return tc
    ? `找一個與「${title}」相關的實習機會。從課程專題中選一個例子，說明你如何運用「${skill}」。`
    : `Search for internships in “${title}”. Choose a course project that shows your ${skill.toLowerCase()} skills.`;
  if (stage === "adult") return tc
    ? `比較兩個「${title}」的職位空缺。找出共同要求，寫下你如何用「${skill}」解決過往的問題。`
    : `Compare two job ads for “${title}”. Describe a time you used ${skill.toLowerCase()} to meet a similar need.`;
  if (stage === "s13") return tc
    ? `找一段介紹「${title}」工作日常的短片。哪個環節讓你最想親自試一試？`
    : `Watch a day-in-the-life video about ${title}. Which task would you try first?`;
  if (stage === "s6") return tc
    ? `找一個與「${title}」相關的課程，看看當中哪項實習能讓你練習「${skill}」。`
    : `Find a course related to ${title}. Look for a placement where you could practise ${skill.toLowerCase()}.`;
  return tc
    ? `選一項「${title}」的日常工作，問老師怎樣把它變成一次小型專題，練習「${skill}」。`
    : `Pick a task from the “${title}” card. Ask a teacher how to use it in a project on ${skill.toLowerCase()}.`;
}

// These are extra ideas, not additional points in the main ranking. Look beyond
// the first six and avoid just suggesting a different title for similar work.
function titleTerms(card: CareerCard) {
  return new Set((card.title_en.toLowerCase().match(/[a-z]{4,}/g) ?? [])
    .filter(word => !["other", "except", "including", "related", "with"].includes(word))
    .map(word => word.replace(/s$/, "")));
}

export function explorationPicks(ranked: ScoredCareer[]) {
  const lead = ranked[0]?.card;
  if (!lead) return [];
  const terms = titleTerms(lead);
  const groups = new Set([lead.soc_group]);
  const used = new Set<string>();
  const picks: { match: ScoredCareer; sharedSkill: string }[] = [];
  const skills = cardSkills(lead).filter(s => s.score >= 3).slice(0, 8);
  // Prefer a distinctive link over a very general skill shared by most jobs.
  const frequency = new Map<string, number>();
  for (const { card } of ranked) {
    for (const {name} of cardSkills(card).filter(s => s.score >= 3).slice(0, 8)) frequency.set(name, (frequency.get(name) ?? 0) + 1);
  }
  const common = skills.sort((a, b) => (frequency.get(a.name) ?? 0) - (frequency.get(b.name) ?? 0));
  const candidates = ranked.slice(6).filter(m => !m.penalized && m.card.soc_group !== lead.soc_group);
  for (const relaxed of [false, true]) {
    for (const match of candidates) {
      const { card } = match;
      if (groups.has(card.soc_group)) continue;
      const words = titleTerms(card);
      if (!relaxed && [...words].some(word => terms.has(word))) continue;
      const other = new Set(cardSkills(card).filter(s => s.score >= 3).slice(0, 8).map(s => s.name));
      const shared = common.find(s => other.has(s.name) && (relaxed || !used.has(s.name)));
      if (!shared) continue;
      picks.push({ match, sharedSkill: shared.name });
      groups.add(card.soc_group);
      used.add(shared.name);
      for (const word of words) terms.add(word);
      if (picks.length === 3) return picks;
    }
  }
  // A role with no published skill ratings can still have related interests.
  for (const match of candidates) {
    if (picks.length === 3) break;
    if (groups.has(match.card.soc_group) || !onetCode(match.card).includes(onetCode(lead)[0])) continue;
    groups.add(match.card.soc_group);
    picks.push({match, sharedSkill: ""});
  }
  return picks;
}
