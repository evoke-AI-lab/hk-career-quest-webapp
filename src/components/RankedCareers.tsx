import { getArtProps } from "../utils/layeredArt.ts";
import { InterestBadge } from "./InterestBadge.tsx";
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
  const {card, rank} = item;
  const {lang, quiz, data} = report;
  const tc = lang === "tc";
  const slug = card.slug;
  return (
    <div className="ranked-entry" role="group" aria-label={tc ? card.title_tc : card.title_en} data-position={rank ?? undefined}>
      <div className="matched-card" data-rank={rank ?? undefined}>
        <InterestBadge item={item} lang={lang}/>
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

const PAGE_SIZE = 24;

function SimilarityIndex({items, report}: {items: InterestComparison[]; report: ReportProps}) {
  const {lang, onOpenDetail} = report;
  const tc = lang === "tc";
  const [page, setPage] = useState(0);
  const start = page*PAGE_SIZE;
  const visible = items.slice(start,start+PAGE_SIZE);
  const pages = Math.ceil(items.length/PAGE_SIZE);
  const move = (index: number) => {
    setPage(index);
    const target = document.getElementById("index-summary");
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:"start"});
  };
  const controls = (location: "top"|"bottom") => pages>1 && <div className="index-controls">
    <button type="button" id={"index-prev-"+location} disabled={!page} onClick={()=>move(page-1)}>
      {tc?"上一頁":"Previous"}</button>
    <select aria-label={tc ? "跳至頁數" : "Jump to page"} id={"index-page-"+location}
      value={page} onChange={e=>move(Number(e.target.value))}>
      {Array.from({length:pages},(_,i)=><option key={i} value={i}>{tc ? `第 ${i+1} / ${pages} 頁` : `Page ${i+1} of ${pages}`}</option>)}
    </select>
    <button type="button" id={"index-next-"+location} disabled={page>=pages-1} onClick={()=>move(page+1)}>
      {tc?"下一頁":"Next"}</button>
  </div>;
  if (!items.length) return null;
  return <div className="match-index">
    {pages > 1 && <div className="index-row">
      <p id="index-summary" role="status" tabIndex={-1}>
        {tc ? `顯示第 ${start+1} 至 ${start+visible.length} 個，共 ${items.length} 個職業` :
          `Showing ${start+1}–${start+visible.length} of ${items.length} careers`}
      </p>
      {controls("top")}
    </div>}
    <ul className="index-grid" id="similarity-list">
      {visible.map(item => {
        const {card, percent, rank} = item;
        return <li key={card.slug} data-career={card.slug}>
          <button type="button" className="match-summary" aria-haspopup="dialog" onClick={()=>onOpenDetail(card.slug,items.length>1 ? items.map(m=>m.card.slug) : undefined)}>
            <img src={getArtProps(card.art_key || card.slug).src} loading="lazy" alt="" width="72" height="64"/>
            <span>
              <span className="match-name">{tc ? card.title_tc : card.title_en}</span>
              <small>HKHC {String(card.id).padStart(3,"0")} · {onetCode(card)}</small>
            </span>
            <span className="index-percent" data-tentative={rank===null || undefined}>
              <span className="reader-only">{ui(lang)("similarity")}</span>
              <strong>{percent}%</strong>
              <small>{rank===null ? (tc ? "暫供參考" : "Tentative") : ui(lang)("prefRank",{n:String(rank)})}</small>
            </span>
          </button>
          <MatchDetails item={item} report={report}/>
        </li>;
      })}
    </ul>
    {controls("bottom")}
  </div>;
}

export function RankedCareers({ report }: { report: ReportProps }) {
  const { aiResult, lang, data, comparisons } = report;
  const tc = lang === "tc";
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(SHORTLIST_SIZE);
  const [expanded, setExpanded] = useState(false);
  const searching = !!query.trim();
  // A lookup runs across the full library, without changing the shortlist or shared card filters.
  const results = useMemo(() => {
    if (!expanded && !query.trim()) return comparisons.picks;
    const found = query.trim() ? new Set(conversationalSearch(data, query).hits.map(item => item.card.slug)) : null;
    return found ? comparisons.all.filter(item => found.has(item.card.slug)) : comparisons.all;
  }, [comparisons, data, query, expanded]);
  const heading = searching ? (tc ? "搜尋結果" : "Search results")
    : expanded ? (tc ? "所有職業的興趣相似度" : "Interest similarity for every career")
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
      <div className="match-view" role="group" aria-label={tc ? "選擇檢視方式" : "Career list view"}>
        <button type="button" id="match-six" aria-pressed={!expanded} onClick={()=>{
          setQuery(""); setExpanded(false); setLimit(SHORTLIST_SIZE);
        }}>{tc ? "六張職業卡" : "Six career cards"}</button>
        <button type="button" id="match-all" aria-pressed={expanded} onClick={()=>{
          setQuery(""); setExpanded(true);
        }}>{tc ? `全部 ${comparisons.all.length} 個相似度` : `All ${comparisons.all.length} percentages`}</button>
      </div>
      {searching && <div className="lookup-state">
        <span role="status">{results.length
          ? tc ? "找到 " + results.length + " 個職業" : results.length + (results.length === 1 ? " career found" : " careers found")
          : ui(lang)("noCards")}</span>
        <button type="button" onClick={() => {
          setQuery("");
          setLimit(SHORTLIST_SIZE);
          document.getElementById("report-career-search")?.focus();
        }}>{expanded ? (tc ? "清除搜尋" : "Clear search") : (tc ? "返回六個職業" : "Back to six careers")}</button>
      </div>}
      {expanded ? <SimilarityIndex key={query} report={report} items={results}/> : <div id="report-grid" className="card-grid">
        {results.slice(0,limit).map(item => <MatchCard key={item.card.slug} item={item} report={report}/>)}
      </div>}
      <div className="report-end">
        {!expanded && searching && limit < results.length &&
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
