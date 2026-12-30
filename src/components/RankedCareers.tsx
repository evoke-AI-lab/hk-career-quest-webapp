import { createCardObserver } from "./cardObserver.ts";
import type { ReportMemory } from "./reportSession.ts";
import { InterestBadge } from "./InterestBadge.tsx";
import { InterestReason, SimilarityNote } from "./InterestReason.tsx";
import { ArrowUp, ExternalLink, Search } from "lucide-react";
import { createContext, memo, use, useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { ui } from "../../lib/i18n";
import { onetCode } from "../data/onetCode.ts";
import { RIASEC_KEYS } from "../engine/aiEngine.ts";
import { findCareers, noRules } from "../engine/hollandSearch.ts";
import { CodeSummary, HollandFilters } from "./HollandFilters.tsx";
import { SHORTLIST_SIZE, type InterestComparison } from "../engine/interestComparison.ts";
import { careerStep } from "../engine/pathways.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import type { ReportProps } from "./CareerStory.tsx";
import { CareerCard3D } from "./CareerCard3D.tsx";
import { CareerSearch } from "./CareerSearch.tsx";

// Only mounted faces and expanded tables need to subscribe to changes such as
// saving, comparing or flipping a card. The other scores can stay untouched.
const CardReport = createContext<ReportProps | null>(null);
type MatchProps = {item: InterestComparison; lang: ReportProps["lang"]};

function MatchDetails({item, lang, active}: MatchProps & {active:boolean}) {
  const tc = lang === "tc";
  const { card, percent, correlation } = item;
  const [open,setOpen] = useState(false);
  const report = open ? use(CardReport) : null;
  const label=tc ? "為何是這個百分比？" : "Why this percentage?";
  // Avoid constructing 923 disclosure widgets while filtering the full list.
  // Focus or proximity brings one into use. Keep open explanations in place.
  if (!active && !open) return <div className="match-reserve" aria-hidden="true">{label}</div>;
  return (
    <details className="match-more" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>{label}
        <span className="reader-only"> · {tc ? card.title_tc : card.title_en}</span></summary>
      {report && <><InterestReason slug={card.slug} lang={lang}/><table>
        <caption>{tc ? "O*NET 職業興趣代碼" : "O*NET interest code"} · <b>{onetCode(card)}</b></caption>
        <thead><tr>
          <th scope="col">{tc ? "興趣" : "Interest"}</th>
          <th scope="col">{tc ? "你" : "You"}<small>0–100</small></th>
          <th scope="col">O*NET<small>1–7</small></th>
        </tr></thead>
        <tbody>{RIASEC_KEYS.map(k =>
          <tr key={k}>
            <th scope="row"><span className="interest-coin" style={{"--ink": "var(--hk-" + k.toLowerCase() + ")"} as CSSProperties} data-letter={k}>{k}</span>{interestLabels[k][lang]}</th>
            <td>{report.aiResult.studentRiasec[k]}</td>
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
      <p>{careerStep(card,report.quiz.form,report.quiz.skillFocus ?? [],lang)}</p></>}
    </details>
  );
}

const MatchCard = memo(function MatchCard({item, lang, position, order, observe, flipped, deferDetails}: MatchProps & {
  position: number;
  flipped?: boolean;
  deferDetails?: boolean;
  order?: string[];
  observe?: ReturnType<typeof createCardObserver>;
}) {
  const {card, rank} = item;
  const title = lang === "tc" ? card.title_tc : card.title_en;
  const slug = card.slug;
  const [near, setNear] = useState(false);
  const [focused, setFocused] = useState(false);
  const register = useCallback((node: HTMLLIElement | null) => {
    if (node && observe) return observe(node, setNear);
  }, [observe]);
  // Scrolling away must never remove the currently focused action.
  const report = !observe || near || focused || flipped ? use(CardReport) : null;
  return (
    <li className="ranked-entry" id={"job-position-"+position} data-career={slug} data-rank={rank}
      aria-label={title} ref={register} tabIndex={report ? -1 : 0}
      onFocus={() => setFocused(true)} onBlur={e => {
        if (!(e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget))) setFocused(false);
      }}>
      <div className="matched-card" data-rank={rank}>
        <InterestBadge item={item} lang={lang}/>
        <MatchDetails item={item} lang={lang} active={!deferDetails || Boolean(report)}/>
        {report ? (
          <CareerCard3D card={card} cardIndex={card.id-1} totalCards={report.data.cards.length}
            lang={lang} electives={report.data.electives} selectedElectives={report.quiz.electives}
            isFlipped={report.flippedSlugs.has(slug)} isSaved={report.savedSlugs.has(slug)}
            isCompared={report.compareSlugs.includes(slug)} onToggleFlip={report.onToggleFlip}
            onToggleSave={report.onToggleSave} onToggleCompare={report.onToggleCompare}
            onOpenDetail={selected => report.onOpenDetail(selected, order)} onAskAi={report.onOpenAdvisor} />
        ) : (
          <div className="ranked-cover">HKHC {String(card.id).padStart(3,"0")}</div>
        )}
      </div>
    </li>
  );
});

const PAGE_SIZE = 24;

const SimilarityIndex = memo(function SimilarityIndex({items, lang, paged, memory, listKey, flipped}: {
  memory:ReportMemory; listKey:string;
  flipped:Set<string>;
  items: InterestComparison[]; lang: ReportProps["lang"]; paged: boolean;
}) {
  const observe = useMemo(() => createCardObserver(), []);
  const order = useMemo(() => items.length > 1 ? items.map(item => item.card.slug) : undefined, [items]);
  const tc = lang === "tc";
  const [page, setPage] = useState(()=>{
    const saved=memory.read().page;
    return paged && saved?.key===listKey ? saved.index : 0;
  });
  useEffect(()=>{memory.remember({page:{key:listKey,index:page}});},[memory,listKey,page]);
  const start = paged ? page*PAGE_SIZE : 0;
  const visible = paged ? items.slice(start,start+PAGE_SIZE) : items;
  const pages = Math.ceil(items.length/PAGE_SIZE);
  const move = (index: number) => {
    setPage(index);
    const target = document.getElementById("index-summary");
    target?.focus({preventScroll:true});
    target?.scrollIntoView({block:"start"});
  };
  const controls = (location: "top"|"bottom") => pages>1 && paged && <div className="index-controls">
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
    {pages > 1 && paged && <div className="index-row">
      <p id="index-summary" role="status" tabIndex={-1}>
        {tc ? `顯示第 ${start+1} 至 ${start+visible.length} 個，共 ${items.length} 個職業` :
          `Showing ${start+1}–${start+visible.length} of ${items.length} careers`}
      </p>
      {controls("top")}
    </div>}
    {!paged && pages>1 && <nav className="index-shortcuts" aria-label={tc?"排名快速導覽":"Ranking shortcuts"}>
      <select aria-label={tc?"跳至職業位置":"Jump to position"} id="index-jump" value="" onChange={e=>{
        if (!e.target.value) return;
        const target = document.getElementById("job-position-"+e.target.value);
        target?.focus({preventScroll:true});
        target?.scrollIntoView({block:"start"});
      }}>
        <option disabled value="">{tc?"跳至位置":"Jump to"}</option>
        {Array.from({length:Math.ceil(items.length/50)},(_,i)=>
          <option key={i} value={i*50}>{i*50+1}–{Math.min((i+1)*50,items.length)}</option>)}
      </select>
      <button type="button" onClick={()=>{
        const target=document.getElementById("ranked-heading");
        target?.focus({preventScroll:true});
        target?.scrollIntoView({block:"start"});
      }}><ArrowUp size={15} aria-hidden="true"/>{tc?"回到排名頂部":"Top of list"}</button>
      <button type="button" onClick={()=>{
        const target=document.getElementById("report-library");
        target?.focus({preventScroll:true});
        target?.scrollIntoView({block:"center"});
      }}>{tc?"略過列表":"Skip list"}</button>
    </nav>}
    <ol className="card-grid ranking-grid" id="similarity-list" start={start+1} role="list">
      {visible.map((item,i) => (
        <MatchCard key={item.card.slug} item={item} lang={lang} position={start+i} order={order}
          flipped={flipped.has(item.card.slug)} deferDetails={visible.length>PAGE_SIZE}
          observe={i >= 3 ? observe : undefined}/>
      ))}
    </ol>
    {controls("bottom")}
  </div>;
});

export function RankedCareers({ report }: { report: ReportProps }) {
  const { aiResult, lang, data, comparisons } = report;
  const tc = lang === "tc";
  const memory=report.reportSession;
  const [query, setQuery] = useState(()=>memory.read().list?.query ?? "");
  const [rules,setRules]=useState(()=>memory.read().list?.rules ?? noRules);
  const [textOnly,setTextOnly]=useState(()=>memory.read().list?.textOnly ?? false);
  function reset() { setRules(noRules); setTextOnly(false); setQuery(""); setLimit(SHORTLIST_SIZE); }
  const [limit, setLimit] = useState(()=>memory.read().list?.limit ?? SHORTLIST_SIZE);
  const [view, setView] = useState(()=>memory.read().list?.view ?? "paged");
  const listKey=JSON.stringify([view,query,rules,textOnly]);
  useEffect(()=>{
    memory.remember({list:{query,rules,textOnly,limit,view},...(view==="six"?{page:undefined}:{})});
  },[memory,query,rules,textOnly,limit,view]);
  const expanded = view !== "six";
  const searching = !!(query.trim() || rules.include || rules.exclude);
  const found=useMemo(()=>searching ? findCareers(data,query,rules,textOnly) : null,[data,query,rules,textOnly,searching]);
  // A lookup runs across the full library, without changing the shortlist or shared card filters.
  const results = useMemo(() => {
    if (!found) return expanded ? comparisons.all : comparisons.picks;
    if (found.parsed?.code) return found.hits.flatMap(h=>comparisons.bySlug.get(h.card.slug) ?? []);
    const slugs=new Set(found.hits.map(h=>h.card.slug));
    return comparisons.all.filter(m=>slugs.has(m.card.slug));
  }, [comparisons,found,expanded]);
  const heading = searching ? (tc ? "搜尋結果" : "Search results")
    : expanded ? (tc ? `${comparisons.all.length} 個職業的興趣相似度` : `Interest match · ${comparisons.all.length} careers`)
    : (tc ? "興趣最相近的六個職業" : "Six closest interest matches");
  const searchLabel = tc ? "職業、卡號或代碼，例如 ARE" : "Career, ID or code like ARE";
  return (
    <section className="ranked-careers" id="report-rankings" aria-labelledby="ranked-heading">
      <div className="report-heading">
        <div>
          <h2 id="ranked-heading" tabIndex={-1}>{heading}</h2>
        </div>
        <label className="library-search report-search">
          <Search size={18} aria-hidden="true"/>
          <CareerSearch id="report-career-search" label={searchLabel} query={query}
            onSearch={value => {
              setLimit(SHORTLIST_SIZE);
              setTextOnly(false);
              setQuery(value);
            }} />
        </label>
      </div>
      <p className="score-notice">
        {aiResult.archetype.provisional && <strong>{tc ? "暫供參考。" : "Tentative results. "}</strong>}
        {found?.parsed?.code ? (tc?"現按代碼排序。百分比和排名仍來自你的完整報告。":"Sorted by code. Percentages and ranks still refer to your full report.") :
         tc ? "相似度由高至低排列，同分並列。" :
          "Highest similarity first. Ties share a rank."}{" "}
        <SimilarityNote lang={lang}/>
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
      <details className="report-filters">
        <summary>{tc?"按 RIASEC 包含或排除職業":"Include or exclude RIASEC letters"}</summary>
        <HollandFilters lang={lang} rules={rules} onChange={value=>{setRules(value);setLimit(SHORTLIST_SIZE);}}/>
      </details>
      <CodeSummary lang={lang} rules={rules} code={found?.parsed?.code} exclude={found?.parsed?.exclude}
        exact={found?.hits.filter(h=>h.exact).length??0} reset={reset}
        asText={found?.parsed ? ()=>setTextOnly(true) : undefined}/>
      <div className="match-view" role="group" aria-label={tc ? "選擇檢視方式" : "Career list view"}>
        <button type="button" id="match-all" aria-pressed={view==="all"} onClick={()=>{
          reset(); setView("all");
        }}>{tc ? `全部 ${comparisons.all.length} 張` : `All ${comparisons.all.length}`}</button>
        <button type="button" id="index-mode" aria-pressed={view==="paged"} onClick={()=>setView("paged")}>
          {tc ? `每頁 ${PAGE_SIZE} 張` : `${PAGE_SIZE} per page`}
        </button>
        <button type="button" id="match-six" aria-pressed={!expanded} onClick={()=>{
          reset(); setView("six");
        }}>{tc ? "首 6 張" : "Top 6"}</button>
      </div>
      {searching && <div className="lookup-state">
        <span role="status">{results.length
          ? tc ? "找到 " + results.length + " 個職業" : results.length + (results.length === 1 ? " career found" : " careers found")
          : ui(lang)("noCards")}</span>
        <button type="button" onClick={() => {
          reset();
          document.getElementById("report-career-search")?.focus();
        }}>{expanded ? (tc ? "清除搜尋" : "Clear search") : (tc ? "返回六個職業" : "Back to six careers")}</button>
      </div>}
      <CardReport value={report}>
        {expanded ? (
          <SimilarityIndex key={listKey} listKey={listKey} memory={memory} paged={view==="paged"} lang={lang} items={results}
            flipped={report.flippedSlugs}/>
        ) : (
          <ol id="report-grid" className="card-grid ranking-grid" role="list">
            {results.slice(0,limit).map((item,i) =>
              <MatchCard key={item.card.slug} item={item} lang={lang} position={i}/>)}
          </ol>
        )}
      </CardReport>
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
