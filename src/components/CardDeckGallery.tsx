import { useComparisons } from "./careerContext.ts";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import { ArrowUp, ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { ui } from "../../lib/i18n";
import { useFullLibrary } from "./useViews.ts";
import { LoadNotice } from "./LoadNotice.tsx";
import { FIRST_BATCH as BATCH_SIZE } from "../data/split.ts";
import { skillAreas, skillFit } from "../engine/pathways.ts";
import { RIASEC_KEYS } from "../engine/quizDefaults.ts";
import { LibraryCard } from "./CareerCard3D.tsx";
import { CareerSearch } from "./CareerSearch.tsx";
import { createCardObserver } from "./cardObserver.ts";
import type { ComponentProps } from "react";
import { flushSync } from "react-dom";
import { CodeSummary, HollandFilters } from "./HollandFilters.tsx";
import type { CareerDataset, CareerCard, Lang, RiasecKey } from "../types/career.ts";
import "./artBackground.css";
import "./cardLibrary.css";
import { selection, defaults, type Filters, type EvidenceFilter, type GallerySnapshot } from "./galleryState.ts";
export type { EvidenceFilter, GallerySnapshot } from "./galleryState.ts";

interface GalleryProps {
  data: CareerDataset;
  lang: Lang;
  selectedElectives: string[];
  motion: boolean;
  onMotion: (value: boolean) => void;
  snapshot: RefObject<GallerySnapshot | null>;
  onGuide: () => void;
  flippedSlugs: Set<string>;
  savedSlugs: Set<string>;
  compareSlugs: string[];
  onToggleFlip: (slug: string) => void;
  onToggleSave: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
  onOpenDetail: (slug: string, order?: string[]) => void;
  onAskAi: (slug: string) => void;
}

const RIASEC_SHORT_EN: Record<RiasecKey, string> = {
  R: "R Maker",
  I: "I Thinker",
  A: "A Creator",
  S: "S Helper",
  E: "E Leader",
  C: "C Organizer",
};
const RIASEC_SHORT_TC: Record<RiasecKey, string> = {
  R: "R 實務",
  I: "I 研究",
  A: "A 創意",
  S: "S 助人",
  E: "E 企業",
  C: "C 秩序",
};

// Once visited, keep the card mounted for flip state, back navigation and
// keyboard focus. Classroom selections retain their complete print layout.
function GallerySlot({observe, ...props}: ComponentProps<typeof LibraryCard> & {
  observe: ReturnType<typeof createCardObserver>;
}) {
  const [seen, setSeen] = useState(props.isFlipped);
  const watch = useCallback((node: HTMLDivElement | null) => {
    if (node && observe && !seen) return observe(node, near => { if (near) setSeen(true); });
  }, [observe,seen]);
  if (!observe) return <LibraryCard {...props}/>;
  return <div ref={watch} className="gallery-slot" tabIndex={seen ? -1 : 0}
    onFocus={() => setSeen(true)}>
    <LibraryCard {...props} placeholder={!seen}/>
  </div>;
}

export function CardDeckGallery({
  data, lang, motion, onMotion, snapshot, selectedElectives, flippedSlugs, savedSlugs, onGuide,
  compareSlugs, onToggleFlip, onToggleSave, onToggleCompare, onOpenDetail, onAskAi,
}: GalleryProps) {
  const comparisons = useComparisons();
  const canSort = Boolean(comparisons?.all[0]?.rank);
  const [filters, setFilters] = useState<Filters>(() => {
    const saved = snapshot.current;
    if (!saved) return { ...defaults, scopeFilter: selection.size ? "selection" : "all" };
    return !canSort && saved.filters.sortMode==="similarity" ? {...saved.filters,sortMode:"number"} : saved.filters;
  });
  const [visibleCount, setVisibleCount] = useState(() => snapshot.current?.visibleCount ?? BATCH_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const observe = useMemo(() => selection.size ? undefined : createCardObserver(), []);
  const [printing, setPrinting] = useState(false);
  useEffect(()=>{
    const before=()=>flushSync(()=>setPrinting(true));
    const after=()=>setPrinting(false);
    window.addEventListener("beforeprint",before);
    window.addEventListener("afterprint",after);
    return ()=>{
      window.removeEventListener("beforeprint",before);
      window.removeEventListener("afterprint",after);
    };
  },[]);
  const tc = lang === "tc";
  const label = ui(lang);
  const { query, searchMode, include, exclude, scopeFilter, socGroupFilter, riasecFilter, electiveFilter, evidenceFilter, sortMode } = filters;
  const update = (change: Partial<Filters>) => {
    setFilters(prev => ({...prev, ...change}));
    setVisibleCount(BATCH_SIZE);
  };
  // The quiz, saved deck and comparisons have their own order. Only an
  // explicit change here should change this list when a user comes back.
  useLayoutEffect(() => () => {
    snapshot.current = { filters, visibleCount, scroll: window.scrollY };
  }, [filters, visibleCount, snapshot]);

  const active = Object.keys(defaults).filter(k => k !== "query" && k !== "searchMode" &&
    defaults[k as keyof Filters] !== filters[k as keyof Filters]).length;
  const searching = Boolean(query.trim() || active);
  const paging = visibleCount > BATCH_SIZE;
  const { extra, load, retry } = useFullLibrary(searching || paging || filtersOpen || guideOpen);
  const waiting = !extra && (searching || filtersOpen);
  const searchRes = useMemo(() => extra?.findCareers(data,query,{include,exclude},searchMode==="text"),
    [extra,data,query,include,exclude,searchMode]);
  const filtered = useMemo(() => {
    if (!extra || !searchRes) return data.cards.map(card => ({ card, score: 0, exact:false }));
    const { hkFacts, compareByOrder } = extra;
    const hasPayExample = (c: CareerCard) =>
      Boolean(c.hk.monthly || c.hk.daily || hkFacts(c).job?.band || c.hk.post || c.hk.rank);
    const list = searchRes.hits.filter(({ card }) => {
      if (scopeFilter === "selection" && !selection.has(card.id)) return false;
      if (scopeFilter === "featured" && !card.featured) return false;
      if (socGroupFilter !== "ALL" && (card.soc_group || card.soc.slice(0, 2)) !== socGroupFilter)
        return false;
      if (riasecFilter !== "ALL" && card.riasec_top3[0] !== riasecFilter) return false;
      if (electiveFilter !== "ALL") {
        const matches = electiveFilter.startsWith("skill:")
          ? skillFit(card, [electiveFilter.slice(6)]).matched.length > 0
          : card.dse.includes(electiveFilter);
        if (!matches) return false;
      }
      if (evidenceFilter === "pay" && !hasPayExample(card)) return false;
      if (evidenceFilter === "survey" && !card.hk.survey) return false;
      if (evidenceFilter === "band" && !hkFacts(card).job?.band) return false;
      if (evidenceFilter === "monthly" && !card.hk.monthly) return false;
      if (evidenceFilter === "daily" && !card.hk.daily) return false;
      if (evidenceFilter === "ad" && !card.hk.post) return false;
      if (evidenceFilter === "counts" && !card.hk.count) return false;
      if (evidenceFilter === "rank" && !card.hk.rank) return false;
      if (evidenceFilter === "standards" && !card.hk.area) return false;
      if (evidenceFilter === "directory" && !card.hk.dictionary) return false;
      if (evidenceFilter === "profile" && !card.hk.dictionary && !card.hk.edb && !card.hk.esls && !card.hk.sector && !card.hk.area && !card.hk.guides) return false;
      if (evidenceFilter === "workplace" && !card.hk.workplace) return false;
      if (evidenceFilter === "guide" && !card.hk.guides) return false;
      if (evidenceFilter === "unmatched" && card.hk.family) return false;
      return true;
    });

    const sorted = [...list];
    sorted.sort(compareByOrder(sortMode, query, comparisons));
    return sorted;
  }, [extra, data, searchRes, query, scopeFilter, socGroupFilter, riasecFilter, electiveFilter, evidenceFilter, sortMode, comparisons]);

  const total = extra ? filtered.length : data.meta.card_count;
  const remaining = (paging && !extra) || waiting ? 0 : total - visibleCount;
  const loadMore = useCallback(() => setVisibleCount(n => Math.min(n+BATCH_SIZE, total)), [total]);
  useEffect(() => {
    if (!sentinelRef.current || remaining <= 0 || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) loadMore();
    }, { rootMargin: "320px 0px" });
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [remaining, loadMore]);

  const featured = useMemo(() => data.cards.filter(card => card.featured).length, [data]);
  const interestNames = tc ? RIASEC_SHORT_TC : RIASEC_SHORT_EN;
  const sources: [EvidenceFilter, string][] = [
    ["all", tc ? "全部資料" : "All sources"],
    ["pay", tc ? "相關職位薪酬例子" : "All role pay examples"],
    ["survey", tc ? "職訓局職務調查" : "VTC job surveys"],
    ["band", tc ? "職訓局薪酬組別" : "VTC pay bands"],
    ["monthly", tc ? "統計處選定職位月薪" : "C&SD monthly pay"],
    ["daily", tc ? "公共工程日薪" : "Public works day rates"],
    ["ad", tc ? "政府招聘存檔" : "Govt adverts"],
    ["counts", tc ? "註冊或教師人數" : "Staff or registers"],
    ["workplace", tc ? "行業人數及空缺" : "Industry figures"],
    ["guide", tc ? "本地職務及註冊資料" : "Local context or registration"],
    ["rank", tc ? "社署非政府機構薪級" : "SWD NGO pay scales"],
    ["standards", tc ? "資歷架構行業能力標準" : "Hong Kong skill standards"],
    ["directory", tc ? "職訓局職業資料庫" : "VTC occupation profiles"],
    ["profile", tc ? "本地職業連結" : "Local links"],
    ["unmatched", tc ? "未配對香港組別" : "No HK group"],
  ];
  const cardCount = String(total);
  const showDetails = (slug: string) => onOpenDetail(slug, searching ? filtered.map(item => item.card.slug) : undefined);
  const reset = () => update(defaults);
  const resetButton = <button type="button" className="library-link" id="gallery-reset-btn" onClick={reset}>
    {label("clearFilters")}
  </button>;
  function picker<K extends keyof Filters>(id: string, field: K, title: string, options: React.ReactNode) {
    return <label className="library-filter">
      <span>{title}</span>
      <select id={id} className="select-box" value={filters[field]}
        onChange={event => update({[field]:event.target.value})}>
        {options}
      </select>
      <ChevronDown size={16} aria-hidden="true" />
    </label>;
  }

  return <section id="view-cards">
    <div className="library-tools">
      <div className="library-toolbar">
        <label className="library-search">
          <Search size={19} aria-hidden="true"/>
          <CareerSearch id="gallery-search-input" label={label("findCards")} query={query}
            onSearch={value => update({query:value,searchMode:"auto"})}/>
        </label>
        <button type="button" id="gallery-toggle-filters-btn" className="library-toggle"
          aria-controls="gallery-filter-panel" aria-expanded={filtersOpen}
          data-active={!!active || undefined} onClick={() => setFiltersOpen(!filtersOpen)}>
          <SlidersHorizontal size={17} aria-hidden="true" />{label("filter")}
          {active > 0 && <b>{active}</b>}
        </button>
        <button type="button" id="gallery-motion-btn" className="library-toggle"
          role="switch" aria-checked={motion} aria-label={label("animationHelp")} onClick={() => onMotion(!motion)}>
          {label("motion")}<span className="motion-switch" aria-hidden="true" />
        </button>
      </div>
      {filtersOpen && extra && <div className="library-filters" id="gallery-filter-panel">
        <div className="library-filter-grid">
          {picker("gallery-scope-select","scopeFilter",label("deckPicker"),<>
            {selection.size > 0 && <option value="selection">{tc?"預覽":"Preview"} {selection.size}</option>}
            <option value="all">{label("allCards",{n:String(data.cards.length)})}</option>
            <option value="featured">{label("featured",{n:String(featured)})}</option>
          </>)}
          {picker("gallery-interest-select","riasecFilter",tc?"代碼首字母":"First letter",<>
            <option value="ALL">{label("allInterests")}</option>
            {RIASEC_KEYS.map(k => <option key={k} value={k}>{interestNames[k]}</option>)}
          </>)}
          {picker("gallery-sector-filter","socGroupFilter",label("sector"),<>
            <option value="ALL">{label("allSectors")}</option>
            {data.soc_groups?.map(g => <option key={g.code} value={g.code}>{g[lang]}</option>)}
          </>)}
          {picker("gallery-elective-filter","electiveFilter",label("subjectOrSkill"),<>
            <option value="ALL">{label("allTopics")}</option>
            <optgroup label={label("subjects")}>
              {data.electives.map(el => <option key={el.id} value={el.id}>{el[lang]}</option>)}
            </optgroup>
            <optgroup label={label("skill")}>
              {skillAreas.map(el => <option key={el.id} value={"skill:"+el.id}>{el[lang]}</option>)}
            </optgroup>
          </>)}
          {picker("gallery-evidence-filter","evidenceFilter",label("evidence"),
            sources.map(([id,name]) => <option key={id} value={id}>{name}</option>))}
          {picker("gallery-sort-select","sortMode",label("order"),<>
            <option value="number">{label("cardNo")}</option>
            {canSort && <option value="similarity">{tc ? "興趣相似度由高至低" : "Highest interest similarity"}</option>}
            <option value="group">{tc ? "按組別月入中位數" : "Group median earnings"}</option>
            <option value="alpha">A–Z</option>
          </>)}
        </div>
        <HollandFilters lang={lang} rules={{include,exclude}} onChange={update}/>
        <div className="filter-actions">
          {resetButton}
          <button type="button" id="gallery-apply-btn" className="btn-primary"
            onClick={() => { setFiltersOpen(false); document.getElementById("gallery-toggle-filters-btn")?.focus({preventScroll:true}); }}>
            {label("doneFilters",{n:cardCount})}
          </button>
        </div>
      </div>}
      <div id="gallery-results-anchor" className="library-summary">
        <span id="gallery-results-count" role="status" className="tnum">
          {!waiting && label(total ? total === 1 ? "oneCard" : "cardCount" : "noCards", {n:cardCount})}
        </span>
        {!filtersOpen && !!active && resetButton}
        <button id="library-guide" type="button" onClick={onGuide}
          aria-label={tc ? "認識 RIASEC 及興趣角色" : "RIASEC and character guide"}>RIASEC</button>
        <details className="hk-guide" onToggle={e => setGuideOpen(e.currentTarget.open)}>
          <summary>{label("viewGuide")}<ChevronDown size={15} aria-hidden="true" /></summary>
          <p>{label("guideFront")}</p>
          <p>{label("guideScales")}</p>
          <p>{label("guideMarket")}</p>
          {extra ? <extra.ReferenceDownloads lang={lang}/> : guideOpen && <LoadNotice lang={lang} load={load} onRetry={retry} />}
        </details>
      </div>
    </div>

    {!waiting && <CodeSummary lang={lang} rules={{include,exclude}} code={searchRes?.parsed?.code}
      exclude={searchRes?.parsed?.exclude} exact={filtered.filter(h=>h.exact).length} reset={reset}
      asText={searchRes?.parsed ? ()=>update({searchMode:"text"}) : undefined}/>}
    {!!comparisons?.all.length && <div className="library-matches">
      <span>{tc ? `已比較全部 ${comparisons.all.length} 個職業的興趣相似度` : `Interest similarity calculated for all ${comparisons.all.length} careers`}
        {comparisons.all[0]?.tentative && (tc ? " · 暫供參考" : " · Tentative")}</span>
      {canSort && !searchRes?.parsed?.code && <button id="gallery-order-match" type="button" aria-pressed={sortMode==="similarity"}
        onClick={()=>update({sortMode:sortMode==="similarity" ? "number" : "similarity"})}>
        {tc ? "相似度由高至低" : "Highest similarity first"}</button>}
    </div>}
    {waiting ? <LoadNotice lang={lang} load={load} onRetry={retry} /> : filtered.length ? <div id="gallery-grid" className="card-grid"
      data-selection={scopeFilter === "selection" ? filtered.length : undefined}>
      {filtered.slice(0,visibleCount).map(({card}, i) =>
        <GallerySlot key={card.slug} observe={i < 3 || printing ? undefined : observe}
          card={card} totalCards={data.meta.card_count} lang={lang}
          electives={data.electives} selectedElectives={selectedElectives}
          isFlipped={flippedSlugs.has(card.slug)} isSaved={savedSlugs.has(card.slug)}
          isCompared={compareSlugs.includes(card.slug)} onToggleFlip={onToggleFlip}
          onToggleSave={onToggleSave} onToggleCompare={onToggleCompare}
          onOpenDetail={showDetails} onAskAi={onAskAi} />
      )}
    </div> : <div className="library-empty">
      <p>{label("noResults")}</p>
      <button type="button" className="btn-primary" onClick={reset}>{label("reset")}</button>
    </div>}

    {paging && !extra && !waiting && <LoadNotice lang={lang} load={load} onRetry={retry} />}
    {remaining > 0 && <div className="infinite-footer">
      <div id="gallery-scroll-sentinel" ref={sentinelRef} aria-hidden="true" />
      <button type="button" id="gallery-load-more-btn" className="load-more-btn" onClick={loadMore}>
        {label("loadMore",{n:String(Math.min(remaining,BATCH_SIZE))})}
      </button>
    </div>}
    {visibleCount > BATCH_SIZE && <button type="button" id="vault-top-btn" className="vault-top-btn"
      onClick={() => window.scrollTo({top:0,behavior:motion?"smooth":"instant"})}>
      <ArrowUp size={16} aria-hidden="true"/>{label("top")}
    </button>}
  </section>;
}
