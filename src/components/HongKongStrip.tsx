import type { CareerCard, Lang } from "../types/career";
import { scaleRange, ngoScaleURL, govData, table, surveyURL, bandLabel, hkFacts, money, number, persons, shortGroups, surveyGroup } from "../utils/hongKong";

type Props = { card: CareerCard; lang: Lang };

export function GroupReference({ card, lang }: Props) {
  const tc = lang === "tc";
  const { group, family } = hkFacts(card);
  if (!group || !family) return (
    <div className="tcg-ugc-line hk-group" data-reference={card.urls.onet}>
      <div><span>{tc ? "海外職業參考" : "International reference"}</span>
        <small>{tc ? "未配對香港組別，沒有本地薪酬數據。" : "No HK comparison group or pay estimate."}</small></div>
      <div><strong>—</strong><small>{tc ? "香港月入" : "HK earnings"}</small></div>
    </div>
  );
  return <div className="tcg-ugc-line hk-group" data-reference={table("210-06317A", lang)} data-value={money(group.amount)}>
    <div title={group[lang]}>
      <span>{tc ? "香港組別" : "HK group"} · {shortGroups[family.group][lang]}</span>
      <small>{tc ? "政府統計處 · 2026 年第三季" : "C&SD · Q3 2026"}</small>
    </div>
    <div title={tc ? "整個組別的每月就業收入中位數，不包括外籍家庭傭工。" : "Median earnings in the whole group, excluding foreign domestic helpers."}>
      <strong className="tnum">{money(group.amount)}</strong>
      <small>{tc ? "組別月入中位數" : "Group median / month"}</small>
    </div>
  </div>;
}

// Short industry captions for the reference rows on the back. Full names and the detailed
// survey title are preserved in the evidence tab and source ledgers.
const captions: Record<string, string> = {
  "electrical-and-mechanical-services": "Electrical & mech.",
  "banking-and-finance": "Banking & finance",
  "building-civil-engineering-and-built-environment": "Construction",
  "beauty-care-and-hairdressing": "Beauty & hair",
  "electronics-and-telecommunications": "Electronics & telecom",
  "innovation-and-technology": "Innovation & tech",
  "media-and-communications": "Media & comms",
  "merchandise-trading-and-e-commerce": "Trade & e-commerce",
  "print-media-and-publishing": "Print & publishing",
  "security-and-disciplined-services": "Security services",
  "healthcare-and-wellness": "Health & wellness",
  "maritime-services": "Maritime",
  "real-estates-services": "Real estate",
  "transport-and-logistics": "Transport & logistics",
  "jewellery-and-timepiece": "Jewellery & watches",
  "fashion-and-textile": "Fashion & textiles",
};

// A dated example or a population statistic. Never annualise day rates or treat an ad as the market rate.
export function LocalHighlight({ card, lang }: Props) {
  const tc = lang === "tc";
  const { monthly, daily, post, count, specialist, group, family, job, survey, workplace, rank, guides } = hkFacts(card);
  const title = tc ? "香港參考" : "HK reference";
  const item = (href: string, line: string, source: string, value: string, unit: string) =>
    <div className="tcg-stat-ribbon hk-strip" data-reference={href} data-value={value}
      data-band={value.includes("–") || undefined}>
      <div className="tcg-stat-cell">
        <strong>{line.replaceAll("/", "/\u200B")}</strong><span className="tcg-stat-lbl">{source}</span>
      </div>
      <div className="tcg-stat-cell">
        <strong className="tnum">{value}</strong><span className="tcg-stat-lbl">{unit}</span>
      </div>
    </div>;
  if (daily) return item(table("220-20001", lang), daily[lang], tc ? "統計處 · 公共工程 · 2026/09" : "C&SD · Public works · Sep 2026", money(daily.amount), tc ? "平均日薪" : "Daily mean");
  if (monthly) return item(table("220-19013", lang), monthly[lang], (tc ? "統計處 · 2026/06" : "C&SD · Jun 2026") + (monthly.industry ? ` · ${tc ? monthly.industryTc.split("（")[0] : monthly.industryEn.split(" (")[0]}` : tc ? " · 選定行業" : " · Selected sectors"), money(monthly.amount), tc ? "平均月薪" : "Monthly mean");
  if (specialist) {
    const agency = specialist.board === "DCHK" ? "牙醫管理委員會" : "醫務委員會";
    return item(tc ? specialist.urlTc : specialist.urlEn, specialist[lang],
      tc ? `${agency} · ${specialist.year} 年底` : `${specialist.board} · End ${specialist.year}`,
      number(specialist.count), tc ? "專科名冊人數" : "Specialist register");
  }
  if (count) {
    const school = count.series === "edb";
    return item(school ? govData("hk-edb-figustat-num-tea-edu-ins-sex", lang) : table("930-92082", lang), count[lang], school ? (tc ? "教育局 · 2025/26" : "EDB · 2025/26") : (tc ? "統計處 · 2025 年底" : "C&SD · End 2025"), number(count.count), school ? (tc ? "教師人數" : "Teachers") : (tc ? "註冊人數" : "On register"));
  }
  if (survey && job) {
    const role = job.short?.[lang] || surveyGroup(job, lang);
    const sector = tc ? job.sector === "building-civil-engineering-and-built-environment" ? "建造業" : survey.tc
      : captions[job.sector] || survey.en;
    const credit = `VTC ${survey.date.slice(0,4)} · ${sector}`;
    if (job.band) {
      const day = job.band.unit === "day";
      const unit = day ? "日薪" : "月薪";
      const scope = job.band.direct ? "直聘" : "";
      const url = tc ? survey.reportTc+"#page="+job.band.pdfPageTc : survey.report+"#page="+job.band.pdfPage;
      return item(url, role, job.band.direct && !tc ? `VTC ${survey.date.slice(0,4)} · Construction · Direct` : credit, bandLabel(job.band), tc ? `${scope}最常見${unit}組別` : day ? "Most common daily pay band" : "Most common monthly pay band");
    }
    if (!post) return item(surveyURL(job, lang), role, credit, number(job.staff), tc ? job.unitTc : job.unitEn === "Full-time Employees" ? "Full-time staff" : job.unitEn);
  }
  if (post && post[lang].length <= (tc ? 26 : 48)) {
    return item(tc ? post.archiveTc : post.archiveEn, post[lang], (tc ? "政府招聘存檔" : "Govt ad") + ` #${card.hk.post} · ${post.date}`, money(post.amount), tc ? "該廣告月薪下限" : "Ad minimum / month");
  }
  if (rank) return item(ngoScaleURL(lang,rank.page),rank[lang],
    tc ? "社署 · 非政府機構 · 2026/04" : "SWD · NGO example · Apr 2026",
    scaleRange(rank), tc ? "參考月薪級距" : "Pay scale / month");
  if (workplace?.short) {
    const annual = workplace.period === "2025";
    const source = tc ? `統計處 · ${annual ? "2025 平均" : "2026/09"}` : `C&SD · ${annual ? "2025 average" : "Sep 2026"}`;
    return item(table(workplace.table, lang), workplace.short[lang], source, number(workplace.people),
      workplace.sites ? tc ? "地盤工人" : "Site workers" : tc ? "行業各職務就業人數" : "Industry employment");
  }
  if (group && family) return item(table("210-06308A", lang), shortGroups[family.group][lang],
    tc ? "政府統計處 · 2026 年第三季" : "C&SD · Q3 2026",
    persons(group.employedK), tc ? "組別就業人數" : "Employed in group");
  const context = guides?.[0];
  if (context) {
    const [agency, topic] = context[lang].split(" · ");
    return item(tc ? context.urlTc : context.urlEn, topic || title, agency,
      tc ? "海外職業" : "Overseas role", tc ? "沒有薪酬估算" : "No pay estimate");
  }
  return item(card.urls.onet, title, tc ? "暫無可比數據" : "No HK estimate", "O*NET 31.1", tc ? "美國職業資料" : "US reference");
}
