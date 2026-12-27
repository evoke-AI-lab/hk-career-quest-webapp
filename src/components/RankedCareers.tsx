import { ExternalLink, Search } from "lucide-react";
import { useMemo, useState, type CSSProperties } from "react";
import { ui } from "../../lib/i18n";
import { onetCode } from "../data/onetCode.ts";
import { conversationalSearch, RIASEC_KEYS } from "../engine/aiEngine.ts";
import { SHORTLIST_SIZE, type InterestComparison } from "../engine/interestComparison.ts";
import { careerStep } from "../engine/pathways.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import type { ReportProps } from "./CareerStory.tsx";
import { CareerCard3D } from "./CareerCard3D.tsx";

function MatchDetails({ item, report }: {item: InterestComparison; report: ReportProps}) {
  const { quiz, lang, aiResult } = report;
  const tc = lang === "tc";
  const { card, percent, correlation } = item;
  const code = onetCode(card);
  return (
    <details className="match-more">
      <summary>{tc ? "比較六項興趣" : "Compare six interests"}</summary>
      <table>
        <caption>{tc ? "O*NET 職業興趣代碼" : "O*NET interest code"} · <b>{code}</b></caption>
        <thead><tr>
          <th scope="col">{tc ? "興趣" : "Interest"}</th>
          <th scope="col">{tc ? "你" : "You"}<small>0–100</small></th>
          <th scope="col">O*NET<small>1–7</small></th>
        </tr></thead>
        <tbody>{RIASEC_KEYS.map(k =>
          <tr key={k}>
            <th scope="row"><span className="interest-coin" style={{"--ink": "var(--hk-" + k.toLowerCase() + ")"} as CSSProperties} data-letter={k}>{k}</span>{interestLabels[k][lang]}</th>
            <td>{aiResult.studentRiasec[k]}</td>
            <td>{card.riasec[k].toFixed(2)}</td>
          </tr>
        )}</tbody>
      </table>
      <p>{tc ? "兩欄的量尺不同。比較的是六項分數的高低分布。" :
        "The columns use different scales. We compare the pattern of highs and lows across all six."}</p>
      <p className="match-math">r ≈ {correlation.toFixed(4)} · {ui(lang)("similarity")} {percent}%</p>
      <a className="match-source" href={card.urls.onet} target="_blank" rel="noopener noreferrer">
        {card.onet_title} · O*NET {card.soc} <ExternalLink size={14} aria-hidden="true"/>
      </a>
      <p>{careerStep(card,quiz.form,quiz.skillFocus ?? [],lang)}</p>
    </details>
  );
}

function MatchCard({item, report}: {item: InterestComparison; report: ReportProps}) {
  const {card, percent, rank} = item;
  const {lang, quiz, data} = report;
  const tc = lang === "tc";
  const slug = card.slug;
  return (
    <div className="ranked-entry" role="group" aria-label={tc ? card.title_tc : card.title_en} data-position={rank ?? undefined}>
      <div className="matched-card" data-rank={rank ?? undefined}>
        <div className="match-banner" data-tentative={rank === null || undefined}>
          <div className="match-caption">
            {rank === null ? <span>{tc ? "暫供參考" : "Tentative"}</span>
              : <span className="match-rank">{ui(lang)("prefRank",{n:String(rank)})}</span>}
            <span className="match-label">{ui(lang)("similarity")}</span>
          </div>
          <strong className="match-value tnum">{percent}<span>%</span></strong>
          <span className="match-meter" aria-hidden="true"><span style={{width:percent+"%"}}/></span>
        </div>
        <CareerCard3D card={card} cardIndex={card.id-1} totalCards={data.cards.length}
          lang={lang} electives={data.electives} selectedElectives={quiz.electives}
          isFlipped={report.flippedSlugs.has(slug)} isSaved={report.savedSlugs.has(slug)}
          isCompared={report.compareSlugs.includes(slug)} onToggleFlip={report.onToggleFlip}
          onToggleSave={report.onToggleSave} onToggleCompare={report.onToggleCompare}
          onOpenDetail={report.onOpenDetail} onAskAi={report.onOpenAdvisor} />
      </div>
      <MatchDetails item={item} report={report}/>
    </div>
  );
}

export function RankedCareers({ report }: { report: ReportProps }) {
  const { aiResult, lang, data, comparisons } = report;
  const tc = lang === "tc";
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(SHORTLIST_SIZE);
  const searching = !!query.trim();
  // A lookup runs across the full library, without changing the shortlist or shared card filters.
  const results = useMemo(() => {
    if (!query.trim()) return comparisons.picks;
    const found = new Set(conversationalSearch(data, query).hits.map(item => item.card.slug));
    return comparisons.all.filter(item => found.has(item.card.slug));
  }, [comparisons, data, query]);
  const heading = searching ? (tc ? "搜尋結果" : "Search results")
    : aiResult.showMatches ? (tc ? "興趣最相近的職業" : "Your closest interest matches")
      : (tc ? "六個職業的興趣相似度" : "Six careers to compare");
  const searchLabel = tc ? "搜尋其他職業或卡號" : "Find a career or card number";
  return (
    <section className="ranked-careers" id="report-rankings" aria-labelledby="ranked-heading">
      <div className="report-heading">
        <div>
          <span className="report-small">{tc ? "你的興趣與職業" : "Your interests and careers"}</span>
          <h2 id="ranked-heading" tabIndex={-1}>{heading}</h2>
        </div>
        <label className="library-search report-search">
          <Search size={18} aria-hidden="true"/>
          <input id="report-career-search" type="search" autoComplete="off" placeholder={searchLabel}
            aria-label={searchLabel} value={query} onChange={e => {
              setLimit(SHORTLIST_SIZE);
              setQuery(e.target.value);
            }} />
        </label>
      </div>
      <p className="score-notice">
        {aiResult.showMatches ?
          (tc ? "百分比越高，你的六項興趣分布與工作越相近。同分的職業並列。" :
            "A higher percentage means the job’s interest pattern is closer to yours. Equal percentages share a rank.")
          : (tc ? "這次的喜好可能隨情境改變。百分比只比較這次的興趣分布，職業例子不分排名。" :
            "Your preferences varied. These tentative percentages compare this session’s interests only. Careers are unranked.")}
        {" "}{tc ? "分數接近的職業都值得探索。相似度不代表能力或受聘機會。" : "Treat close scores alike. They don’t measure ability or hiring chances."}
      </p>
      <details className="similarity-method">
        <summary>{tc ? "百分比怎樣計算？" : "How is this percentage calculated?"}</summary>
        <p>{tc ? "我們將報告上六項興趣分數，逐項對照 O*NET 31.1 的六項職業評分。職業代碼只列出一至三項主要興趣，計算時則採用全部六項。"
          : "We compare all six scores shown in your report with six O*NET 31.1 ratings. The job code highlights one to three interests, but all six count."}</p>
        <p>{tc ? "先計算皮爾遜相關係數 r，再由本程式換算成相似度，四捨五入至整數。O*NET 並無提供個人配對百分比。"
          : "HK Career Quest converts the Pearson correlation r into a similarity percentage, rounded to the nearest whole number. O*NET supplies the occupational ratings. This app calculates your percentage."}</p>
        <p className="match-math">100 × (1 − √((1 − r) / 2))</p>
        <p>{tc ? "分布方向完全相同為 100%，完全相反為 0%。科目、技能和工作模式不計入這個百分比。"
          : "Identical patterns give 100% and opposite patterns give 0%. Subjects, skills and work style do not change this comparison."}</p>
        <a href="https://www.onetcenter.org/dictionary/31.1/excel/career_interest_types.html" target="_blank" rel="noopener noreferrer">
          {tc ? "核對 O*NET 職業興趣資料" : "Check O*NET career interest data"} <ExternalLink size={14} aria-hidden="true"/>
        </a>
      </details>
      {searching && <div className="lookup-state">
        <span role="status">{results.length
          ? tc ? "找到 " + results.length + " 個職業" : results.length + (results.length === 1 ? " career found" : " careers found")
          : ui(lang)("noCards")}</span>
        <button type="button" onClick={() => {
          setQuery("");
          setLimit(SHORTLIST_SIZE);
          document.getElementById("report-career-search")?.focus();
        }}>{tc ? "返回六個職業" : "Back to six careers"}</button>
      </div>}
      <div id="report-grid" className="card-grid">
        {results.slice(0,limit).map(item => <MatchCard key={item.card.slug} item={item} report={report}/>)}
      </div>
      <div className="report-end">
        {searching && limit < results.length &&
          <button type="button" className="report-btn" id="report-load-more" onClick={()=>setLimit(n=>n+SHORTLIST_SIZE)}>
            {tc ? "顯示更多搜尋結果" : "Show more results"}
          </button>}
        <button type="button" className="report-btn" id="report-library" onClick={report.onBrowseAllCards}>
          {tc ? "瀏覽全部職業卡" : "Browse all career cards"}
        </button>
      </div>
    </section>
  );
}
