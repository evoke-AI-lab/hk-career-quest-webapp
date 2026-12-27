import type { IndividualEvidence, QuizInput, RiasecKey } from "../types/career.ts";
import { RIASEC_KEYS as keys } from "./quizDefaults.ts";
import { precise } from "./scoreMath.ts";

// Original HK Career Quest examples, not SDS or Interest Profiler items.
// The task defines the key. The picture is illustrative and has no scoring role.
function activity(key: `${RiasecKey}${1|2|3|4|5}`, art: string, exampleSlug: string, en: string, tc: string) {
  return { id: "rate-" + key, dim: key[0] as RiasecKey, art, exampleSlug, en, tc, facet_en: en, facet_tc: tc };
}
export const individualItems = [
  activity("I1","rating-1/a","transportation_planners","Use journey times to find the cause of bus delays","從行車時間找出巴士延誤的原因"),
  activity("A1","rating-1/b","graphic_designer","Design a poster for a local film festival","為本地電影節設計海報"),
  activity("S1","rating-2/a","tutors","Show someone how to use a new phone app","教人使用新的手機應用程式"),
  activity("R1","rating-2/b","bicycle_repairers","Fix a bicycle chain that keeps slipping","修理經常鬆脫的單車鏈"),
  activity("E1","rating-3/a","fundraisers","Persuade a business to sponsor a community event","游說商戶贊助社區活動"),
  activity("C1","rating-3/b","bookkeeping_accounting_auditing_cler","Check a day’s receipts against the sales record","按銷售紀錄核對當日的收據"),

  activity("S2","rating-4/a","school_counsellor","Listen to someone talk through a difficult career decision","聽別人細說在職涯抉擇中遇到的難處"),
  activity("E2","rating-4/b","project_management_specialists","Lead a team planning the launch of a new service","帶領團隊籌備推出新服務"),
  activity("R2","rating-5/a","sound_engineering_technicians","Connect the microphones for a live show","為現場表演接駁咪高峰"),
  activity("C2","rating-5/b","secretaries_administrative_assistant","Schedule appointments so that they do not overlap","編排預約時間，避免時段重疊"),
  activity("I2","rating-6/a","zoologists_wildlife_biologists","Investigate why birds gather at one part of a wetland","研究雀鳥為何聚集在濕地的某一處"),
  activity("A2","rating-6/b","writers_authors","Write the opening scene of a radio drama","為廣播劇編寫開場的一幕"),

  activity("C3","rating-7/a","file_clerks","Organise old photographs by street and year","按街道和年份整理舊照片"),
  activity("R3","rating-7/b","carpenters","Build a small wooden shelf from measured pieces","用量好尺寸的木板製作小層架"),
  activity("A3","rating-8/a","music_sound_producer","Create a short theme tune for a podcast","為網上廣播節目創作一段主題音樂"),
  activity("I3","rating-8/b","historians","Compare old maps to trace how a neighbourhood changed","比較舊地圖，追溯一個社區的變化"),
  activity("S3","rating-9/a","social_worker","Help a new resident find local support services","協助新搬來的居民尋找區內支援服務"),
  activity("E3","rating-9/b","agents_business_managers_artists","Negotiate a performance fee with a venue manager","與場地經理商議演出費用"),

  activity("A4","rating-10/a","set_exhibit_designers","Imagine a new look for a shop window display","為商店櫥窗構思新的佈置"),
  activity("I4","rating-10/b","chemists","Test which material best protects metal from rust","測試哪種物料最能防止金屬生鏽"),
  activity("E4","rating-11/a","retail_salespersons","Pitch a new product to potential customers","向有意購買的顧客推介新產品"),
  activity("S4","rating-11/b","coaches_scouts","Coach a beginner through a badminton serve","指導羽毛球初學者練習發球"),
  activity("C4","rating-12/a","shipping_receiving_inventory_clerks","Record the quantities in a delivery of supplies","記錄每種到貨物資的數量"),
  activity("R4","rating-12/b","farmworkers_laborers_crop_nursery","Move seedlings into larger pots in a plant nursery","在苗圃把幼苗移植到大花盆"),

  activity("E5","rating-13/a","brand_manager","Convince a team to back your idea for a new campaign","說服團隊採納你提出的宣傳方案"),
  activity("C5","rating-13/b","proofreaders_copy_markers","Check a programme for errors in dates and names","校對節目表上的日期和人名"),
  activity("I5","rating-14/a","statisticians","Look for patterns in the answers to a public survey","分析公眾調查的回覆，找出當中的規律"),
  activity("A5","rating-14/b","film_director","Plan how to film a scene to create suspense","構思如何拍攝一幕戲來營造懸念"),
  activity("R5","rating-15/a","landscaping_groundskeeping_workers","Lay paving stones along a garden path","為花園小徑鋪設石板"),
  activity("S5","rating-15/b","rehabilitation_counselors","Support someone as they settle back into work after an injury","協助傷後復工的人重新適應工作"),
];

// Learners see levels 1–7. Store the zero-based position for scoring, so
// the first level contributes zero points and the middle level scores 50%.
export const ratingScale = [
  {en:"Dislike a lot",tc:"很不喜歡"},
  {en:"Dislike",tc:"不喜歡"},
  {en:"Slightly dislike",tc:"有點不喜歡"},
  {en:"Neutral",tc:"一般"},
  {en:"Slightly like",tc:"有點喜歡"},
  {en:"Like",tc:"喜歡"},
  {en:"Like a lot",tc:"很喜歡"},
] as const;
export const MAX_RATING = ratingScale.length - 1;
export const NEUTRAL_RATING = MAX_RATING / 2;
export const SKIP_RATING = -1;
export const rated = (v: number | undefined): v is number =>
  v !== undefined && Number.isInteger(v) && v >= 0 && v < ratingScale.length;

export function individualProfile(input: Pick<Partial<QuizInput>, "riasecAnswers">) {
  const answers = input.riasecAnswers ?? {};
  const areas = Object.fromEntries(keys.map(k=>[k,{count:0,sum:0}])) as IndividualEvidence["areas"];
  const evidence: IndividualEvidence = {answered:0, skipped:0, areas};
  for (const {id,dim} of individualItems) {
    const value = answers[id];
    if (value===SKIP_RATING) evidence.skipped++;
    if (!rated(value)) continue;
    evidence.answered++;
    areas[dim].count++;
    areas[dim].sum += value;
  }
  // A missing item earns no score. A skipped item is excluded from its area's denominator.
  const vector = keys.map(k=>areas[k].count ? precise(areas[k].sum / (NEUTRAL_RATING * areas[k].count) - 1) : 0);
  const scores = Object.fromEntries(keys.map((k,i)=>[k,vector[i]])) as Record<RiasecKey,number>;
  const mean = vector.reduce((a,b)=>a+b,0) / keys.length;
  const spread = Math.sqrt(vector.reduce((n,x)=>n+(x-mean)**2,0) / keys.length);
  const sorted = vector.slice().sort((a,b)=>b-a);
  const lowest = sorted[sorted.length-1];
  // Local safeguards for exploration. A tiny spread can create a high correlation by
  // chance. Preserve the 12.5-point minimum range across changes to the scale.
  if (evidence.answered+evidence.skipped!==individualItems.length || keys.some(k=>areas[k].count<4))
    evidence.reason = "insufficient";
  else if (sorted[0]<=0 && lowest<0) evidence.reason = "lowInterest";
  else if (precise(sorted[0]-lowest) < .25) evidence.reason = "similar";
  const canDescribe = !evidence.reason;
  // Keep the close-score boundary at five unrounded index points.
  const close = canDescribe && precise(sorted[0]-sorted[1]) <= .10;
  return {scores, vector, spread, evidence, canDescribe, close, mean};
}
