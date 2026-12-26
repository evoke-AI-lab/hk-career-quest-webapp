import source from "../data/hk.json" with { type: "json" };
import type { CareerCard, Lang } from "../types/career.ts";

type Label = Record<Lang, string>;
interface Family extends Label { group: string; page: number }
export interface Group extends Label {
  amount: number;
  previous: number;
  change: number;
  hours: number;
  employedK: number;
  previousK: number;
  employmentChange: number;
  range: string | null;
}
interface Post extends Label {
  amount: number; date: string; deptEn: string; deptTc: string; archiveEn: string; archiveTc: string;
}
interface IncomeBand { unit?: string; direct?: number; jobCode?: string; employeesPage?: number; low: number | null; high: number | null; share: number; pdfPage: number; pdfPageTc: number }
interface Directory {
  areas: Record<string, Label>;
  profiles: Record<string, Label>;
  ranks: Record<string, Label & {scale: string; page: number; points: string[]; amounts: number[]}>;
  guides: Record<string, Label & { noteEn: string; noteTc: string; urlEn: string; urlTc: string }>;
  workplaces: Record<string, Label & {
    table: string; period: string; short: Label | null; sites: boolean; people: number;
    units: number | string | null; vacancies: number | string | null;
  }>;
  surveys: Record<string, Label & { date: string; report: string; reportTc: string }>;
  examples: Record<string, Label & { unitEn: string; unitTc: string; vacancyEn: string; vacancyTc: string; sector: string; subEn: string; subTc: string; page: number; staff: number; vacancies: number | null;
    other?: number; otherEn?: string; otherTc?: string; rate?: string; base?: number;
    levelEn?: string; levelTc?: string; short?: Label; band?: IncomeBand }>;
  family: Record<string, Family>;
  groups: Record<string, Group>;
  ranges: Record<string, Label & { quartiles: number[] }>;
  monthly: Record<string, Label & { amount: number; industry: string; hours: number; days: number; industryEn: string; industryTc: string }>;
  daily: Record<string, Label & { amount: number }>;
  posts: Record<string, Post>;
  counts: Record<string, Label & { series: string; count: number }>;
  specialists: Record<string, Label & { count: number; board: string; year: number; urlEn: string; urlTc: string }>;
}

const refs: Directory = source;
export const { lwb, ugc, overall } = source;
export const ngoScaleURL = (l: Lang, page: number) => `https://www.swd.gov.hk/storage/asset/section/586/${l}/Salary_Scale_of_Common_Posts.pdf#page=${page}`;
export const csbScaleURL = (l: Lang, scale: string) => `https://www.csb.gov.hk/${l==="tc" ? "tc_chi" : "english"}/admin/pay/${scale==="MOD" ? "43" : "42"}.html`;
export const scaleRange = (rank: Directory["ranks"][string]) => money(rank.amounts[0]) + "–" + number(rank.amounts[2]);
export const indexURL = "https://www.censtatd.gov.hk/FileManager/EN/699/ISCO-08_CodeList.pdf";
export const table = (id: string, lang: Lang) => `https://www.censtatd.gov.hk/${lang}/web_table.html?id=${id}`;
export const govData = (id: string, lang: Lang) => `https://data.gov.hk/${lang}-data/dataset/${id}`;
export const onetURL = "https://www.onetcenter.org/db_releases.html";
export const hkeaa = (lang: Lang) => `https://www.hkeaa.edu.hk/${lang === "en" ? "en" : "tc"}/hkdse/assessment/subject_information/`;
const teachingFile = (file: string) =>
  (location.protocol === "file:" ? "./" : import.meta.env.BASE_URL) + "education/" + file;
export const csvURL = (lang: Lang) => teachingFile(`HKHC-sources-${lang}.csv`);
export const referenceBookURL = () => teachingFile("HKHC-923-References.xlsx");
export const number = (n: number) => n.toLocaleString("en-HK");
export const money = (n: number) => "HK$" + number(n);
export const signed = (n: number) => (n > 0 ? "+" : "") + n.toFixed(1) + "%";
export const persons = (n: number) => number(Math.round(n * 1000));

export function hkFacts({ hk }: Pick<CareerCard,"hk">) {
  const family = hk.family ? refs.family[hk.family] : undefined;
  const group = family && refs.groups[family.group];
  const range = group?.range ? refs.ranges[group.range] : undefined;
  const monthly = hk.monthly ? refs.monthly[hk.monthly] : undefined;
  const daily = hk.daily ? refs.daily[hk.daily] : undefined;
  const post = hk.post ? refs.posts[hk.post] : undefined;
  const specialist = hk.specialist ? refs.specialists[hk.specialist] : undefined;
  const count = hk.count ? refs.counts[hk.count] : undefined;
  const job = hk.survey ? refs.examples[hk.survey] : undefined;
  const survey = job && refs.surveys[job.sector];
  const workplace = hk.workplace ? refs.workplaces[hk.workplace] : undefined;
  const guides = hk.guides?.map(key => refs.guides[key]);
  const rank = hk.rank ? refs.ranks[hk.rank] : undefined;
  const profile = hk.edb ? refs.profiles[hk.edb] : undefined;
  const dictionary = hk.dictionary ? refs.profiles[hk.dictionary] : undefined;
  const area = hk.area ? refs.areas[hk.area] : undefined;
  return { area, rank, profile, dictionary, family, group, range, monthly, daily, post, count, specialist, job, survey, workplace, guides };
}

export function bandLabel({ low, high }: IncomeBand) {
  if (low === null) return "≤ " + money(high!);
  if (high === null) return "≥ " + money(low);
  return money(low) + "–" + number(high);
}

export function payScope(job: Directory["examples"][string], lang: Lang) {
  const tc = lang === "tc";
  if (job.band?.direct) return tc ? "直接聘用的全職僱員" : "direct full-time employees";
  if (job.sector === "insurance" || job.sector === "maritime-services") return tc ? "僱員" : "employees";
  return tc ? "全職僱員" : "full-time employees";
}

export function surveyGroup(job: Directory["examples"][string], lang: Lang) {
  if (job.sector === "retail-trade" && job.short?.en === "Retail logistics managers") {
    return lang === "tc" ? "零售物流管理職務組別" : "Retail logistics managers";
  }
  return job[lang].replace(/\s*[;；]\s*/g, lang === "tc" ? "、" : " / ");
}

export function surveyURL(job: { sector: string; page: number }, lang: Lang) {
  return "https://manpower-survey.vtc.edu.hk" + (lang === "tc" ? "/tc" : "") + "/industry/" +
    job.sector + "/jobs" + (job.page > 1 ? "/page" + job.page : "");
}

export function localStandards({ hk }: CareerCard, lang: Lang) {
  if (!hk.area) return;
  return {
    url: `https://www.hkqf.gov.hk/${hk.area}/${lang}/scs`,
    label: (lang === "tc" ? "資歷架構能力標準 · " : "HKQF competency standards · ") + refs.areas[hk.area][lang],
  };
}

export function localLinks(card: CareerCard, lang: Lang) {
  const { hk } = card;
  const tc = lang === "tc";
  const paths: { url: string; label: string }[] = [];
  if (hk.dictionary) paths.push({
    url: `https://occupation-dictionary.vtc.edu.hk/${tc ? "tc/" : ""}occupation/${hk.dictionary}`,
    label: (tc ? "職訓局職業資料庫 · " : "VTC Occupation Dictionary · ") + refs.profiles[hk.dictionary][lang],
  });
  if (hk.edb) paths.push({
    url: `https://lifeplanning.edb.gov.hk/${lang}/career/career-information/${hk.edb}`,
    label: (tc ? "教育局 · " : "EDB · ") + refs.profiles[hk.edb][lang],
  });
  if (hk.esls) paths.push({
    url: `https://www.labour.gov.hk/common/public/pdf/sld/ESLS_LCP%28${tc ? "Chi" : "Eng"}%29.pdf#page=${hk.esls[lang]}`,
    label: (tc ? "勞工處 · 補充勞工優化計劃參考職位 " : "Labour Department · ESLS scheme post ") + hk.esls.code,
  });
  if (hk.sector && hkFacts({ hk }).job?.sector !== hk.sector) paths.push({
    url: `https://manpower-survey.vtc.edu.hk${tc ? "/tc" : ""}/industry/${hk.sector}${hk.sector === "accountancy" ? "" : "/jobs"}`,
    label: tc ? "職業訓練局 · 相關行業人力調查" : "VTC industry manpower survey",
  });
  const standards = localStandards(card, lang);
  if (standards) paths.push(standards);
  return paths;
}

export const shortGroups: Record<string, Label> = {
  "1": { en: "Managers", tc: "經理" },
  "2": { en: "Professionals", tc: "專業人員" },
  "3": { en: "Associate professionals", tc: "輔助專業人員" },
  "4": { en: "Clerical support", tc: "文書支援人員" },
  "5": { en: "Services & sales", tc: "服務及銷售人員" },
  "6": { en: "Craft & related trades", tc: "工藝及有關技工" },
  "7": { en: "Operators & assemblers", tc: "機台操作及裝配員" },
  "8": { en: "Elementary occupations", tc: "非技術工人" },
  "9": { en: "Other occupations", tc: "其他職業" },
};

export function marketNote(card: CareerCard, lang: Lang): string {
  const tc = lang === "tc";
  const { family, group, monthly, daily, post, job, survey, rank } = hkFacts(card);
  if (!family || !group) return tc ? "本卡未配對香港職業組別，未提供本地薪酬數據。" : "No Hong Kong group or local pay figure is assigned to this card.";
  const en = `C&SD, Q3 2026. The monthly median for the entire “${group.en}” group is ${money(group.amount)}. This cannot establish pay for this job.`;
  const zh = `政府統計處 2026 年第三季「${group.tc}」整個組別的每月就業收入中位數為 ${money(group.amount)}，不能據此推算個別職位的薪金。`;
  let example = "";
  if (monthly) example = tc
    ? `政府統計處 2026 年 6 月「${monthly.tc}」（${monthly.industryTc}）的平均月薪為 ${money(monthly.amount)}。`
    : `C&SD June 2026 reference, ${monthly.en} (${monthly.industryEn}), mean monthly salary ${money(monthly.amount)}. `;
  else if (daily) example = tc
    ? `2026 年 9 月公共部門建築工程「${daily.tc}」的平均日薪為 ${money(daily.amount)}。`
    : `C&SD September 2026 public sector construction reference, ${daily.en}, mean daily wage ${money(daily.amount)}. `;
  else if (job?.band && survey) example = tc
    ? `職訓局人力調查（${survey.date}）「${survey.tc}」的「${surveyGroup(job,lang)}」組別中，${payScope(job,lang)}的${job.band.unit === "day" ? "平均日薪" : "月均薪酬"}以 ${bandLabel(job.band)} 佔比最高（${job.band.share}%）。`
    : `VTC survey on ${survey.date}, ${survey.en}, ${surveyGroup(job,lang)}. For ${payScope(job,lang)}, the most common ${job.band.unit === "day" ? "daily wage" : "monthly pay"} band was ${bandLabel(job.band)} (${job.band.share}%). `;
  else if (post) example = tc
    ? `政府招聘存檔 #${card.hk.post}（${post.date}）「${post.tc}」所列月薪下限為 ${money(post.amount)}，只適用於該次招聘。`
    : `Government archive #${card.hk.post} on ${post.date}, ${post.en}, advertised a minimum of ${money(post.amount)} per month for that post alone. `;
  else if (rank) example = tc
    ? `社署非政府機構「${rank.tc}」參考薪級（2026 年 4 月）由 ${scaleRange(rank)}。整筆撥款機構可自行訂薪。`
    : `SWD NGO example, April 2026 · ${rank.en} scale ${scaleRange(rank)} per month. This is for general reference only under the Lump Sum Grant. `;
  return example + (tc ? zh : en);
}
