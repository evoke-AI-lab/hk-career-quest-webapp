import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUp,
  ChevronDown,
  RotateCw,
  Search,
  Shuffle,
  SlidersHorizontal,
} from "lucide-react";
import type {
  AIAnalysisResult,
  CareerDataset,
  Lang,
  ListedCard,
  NlpLabel,
  RiasecKey,
} from "../types/career.ts";
import { quietly, useCareers } from "../data/useCareers.ts";
import { conversationalSearch, RIASEC_KEYS } from "../engine/aiEngine.ts";
import { CareerCard3D } from "./CareerCard3D.tsx";
import { LoadNotice } from "./LoadNotice.tsx";
import { TcgElementCrest } from "./TcgIcons.tsx";
import { ELEM_COLORS } from "../utils/format.ts";

export type TrackFilter = "all" | "shortage" | "degree" | "applied";
export type ScopeFilter = "all" | "featured";
export type SortMode = "match" | "pay" | "growth" | "qf" | "alpha";

const BATCH_SIZE = 24;

interface CardDeckGalleryProps {
  data: CareerDataset<ListedCard>;
  lang: Lang;
  selectedElectives: string[];
  aiResult: AIAnalysisResult | null;
  sortMode: SortMode;
  onChangeSort: (mode: SortMode) => void;
  flippedSlugs: Set<string>;
  savedSlugs: Set<string>;
  compareSlugs: string[];
  onToggleFlip: (slug: string) => void;
  onFlipAllToggle: (slugs: string[], shouldFlip: boolean) => void;
  onToggleSave: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
  onOpenDetail: (slug: string) => void;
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

export function CardDeckGallery({
  data,
  lang,
  selectedElectives,
  aiResult,
  sortMode,
  onChangeSort,
  flippedSlugs,
  savedSlugs,
  compareSlugs,
  onToggleFlip,
  onFlipAllToggle,
  onToggleSave,
  onToggleCompare,
  onOpenDetail,
  onAskAi,
}: CardDeckGalleryProps) {
  const [query, setQuery] = useState("");
  const [scopeFilter, setScopeFilter] = useState<ScopeFilter>("all");
  const [socGroupFilter, setSocGroupFilter] = useState("ALL");
  const [riasecFilter, setRiasecFilter] = useState<RiasecKey | "ALL">("ALL");
  const [electiveFilter, setElectiveFilter] = useState("ALL");
  const [trackFilter, setTrackFilter] = useState<TrackFilter>("all");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [mysterySlug, setMysterySlug] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const tc = lang === "tc";

  const cardIndexMap = useMemo(
    () => new Map(data.cards.map((c, idx) => [c.slug, idx])),
    [data.cards]
  );

  const featuredCount = useMemo(
    () => data.cards.filter((c) => c.featured).length || data.meta.featured_count || 64,
    [data.cards, data.meta.featured_count]
  );

  // All careers can be listed before their texts are there. A search needs the texts, so it waits for them rather than
  // give an answer that leaves careers out.
  const { search } = useCareers();
  const searchable = search.value;
  const searchWaits = !searchable && query.trim() !== "";
  const searchRes: {
    hits: { card: ListedCard; score: number; matchedLabels: NlpLabel[] }[];
    positives: NlpLabel[];
    negations: NlpLabel[];
  } = useMemo(() => {
    if (searchable) return conversationalSearch(searchable, query);
    const listed = query.trim() ? [] : data.cards;
    return { hits: listed.map((card) => ({ card, score: 0, matchedLabels: [] })), positives: [], negations: [] };
  }, [searchable, data.cards, query]);

  const filtered = useMemo(() => {
    const list = searchRes.hits.filter(({ card }) => {
      if (scopeFilter === "featured" && !card.featured) return false;
      if (socGroupFilter !== "ALL" && (card.soc_group || card.soc.slice(0, 2)) !== socGroupFilter)
        return false;
      if (riasecFilter !== "ALL" && card.riasec_top3[0] !== riasecFilter) return false;
      if (electiveFilter !== "ALL" && !card.dse.includes(electiveFilter)) return false;
      if (trackFilter === "shortage" && !card.lwb.shortage) return false;
      if (trackFilter === "degree" && card.track !== "degree") return false;
      if (trackFilter === "applied" && card.track === "degree") return false;
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (query.trim() && b.score !== a.score) return b.score - a.score;
      if (sortMode === "match" && aiResult) {
        return (
          (aiResult.bySlug[b.card.slug]?.totalPct || 0) -
          (aiResult.bySlug[a.card.slug]?.totalPct || 0)
        );
      }
      if (sortMode === "pay") {
        return (
          b.card.csd.med_hkd - a.card.csd.med_hkd ||
          Number(Boolean(b.card.featured)) - Number(Boolean(a.card.featured)) ||
          (b.card.lwb.annual_pct || 0) - (a.card.lwb.annual_pct || 0)
        );
      }
      if (sortMode === "growth") {
        return (
          (b.card.lwb.annual_pct || -99) - (a.card.lwb.annual_pct || -99) ||
          Number(Boolean(b.card.featured)) - Number(Boolean(a.card.featured))
        );
      }
      if (sortMode === "qf") {
        return (
          b.card.hkqf - a.card.hkqf ||
          Number(Boolean(b.card.featured)) - Number(Boolean(a.card.featured)) ||
          b.card.csd.med_hkd - a.card.csd.med_hkd
        );
      }
      return a.card.title_en.localeCompare(b.card.title_en);
    });
    return sorted;
  }, [
    searchRes,
    scopeFilter,
    socGroupFilter,
    riasecFilter,
    electiveFilter,
    trackFilter,
    query,
    sortMode,
    aiResult,
  ]);

  const activeExtraFilters =
    (socGroupFilter !== "ALL" ? 1 : 0) +
    (electiveFilter !== "ALL" ? 1 : 0) +
    (trackFilter !== "all" ? 1 : 0);

  const shownCount = Math.min(visibleCount, filtered.length);
  const remainingCount = Math.max(0, filtered.length - shownCount);
  const visibleItems = useMemo(
    () => filtered.slice(0, shownCount),
    [filtered, shownCount]
  );

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(filtered.length, prev + BATCH_SIZE));
  }, [filtered.length]);

  // Smooth infinite scroll ("roll down and load more") via IntersectionObserver
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || remainingCount <= 0 || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisibleCount((prev) => Math.min(filtered.length, prev + BATCH_SIZE));
        }
      },
      { rootMargin: "360px 0px" }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [remainingCount, filtered.length]);

  const anyFlippedVisible = visibleItems.some((x) => flippedSlugs.has(x.card.slug));
  const mysteryCard = mysterySlug ? data.cards.find((c) => c.slug === mysterySlug) || null : null;

  const drawMysteryCard = () => {
    const pool = filtered.length > 0 ? filtered.map((x) => x.card) : data.cards;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    if (picked) {
      setMysterySlug(picked.slug);
      if (!flippedSlugs.has(picked.slug)) onToggleFlip(picked.slug);
    }
  };

  const resetAll = () => {
    setQuery("");
    setScopeFilter("all");
    setSocGroupFilter("ALL");
    setRiasecFilter("ALL");
    setElectiveFilter("ALL");
    setTrackFilter("all");
    setVisibleCount(BATCH_SIZE);
    setMysterySlug(null);
    onChangeSort(aiResult ? "match" : "pay");
  };

  const rNames = tc ? RIASEC_SHORT_TC : RIASEC_SHORT_EN;
  const loadedPct = filtered.length > 0 ? Math.round((shownCount / filtered.length) * 100) : 0;

  return (
    <section id="view-cards">
      {/* CLEAN MOBILE-OPTIMIZED VAULT HEADER */}
      <div className="vault-bar">
        <div className="vault-search-row">
          <div className="search-wrap">
            <Search size={16} className="search-icon" aria-hidden="true" />
            <input
              id="gallery-search-input"
              type="search"
              className="input-box vault-search-input"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setVisibleCount(BATCH_SIZE);
              }}
              placeholder={
                tc
                  ? `搜尋 ${data.cards.length} 職業，例「設計不要生物」「外科」「寫code」...`
                  : `Search ${data.cards.length} careers, e.g. "creative without biology"...`
              }
            />
          </div>

          <button
            type="button"
            id="gallery-toggle-filters-btn"
            className={`vault-act-btn ${filtersOpen || activeExtraFilters > 0 ? "active" : ""}`}
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
            <span>{tc ? "篩選" : "Filter"}</span>
            {activeExtraFilters > 0 ? (
              <span className="vault-badge tnum">{activeExtraFilters}</span>
            ) : null}
          </button>

          <button
            type="button"
            id="gallery-mystery-btn"
            className="vault-act-btn is-accent"
            onClick={drawMysteryCard}
            title={tc ? "隨機抽卡" : "Mystery Draw"}
          >
            <Shuffle size={15} aria-hidden="true" />
            <span className="hide-xs">{tc ? "抽卡" : "Draw"}</span>
          </button>
        </div>

        {/* SINGLE HORIZONTAL SWIPEABLE ELEMENT & SCOPE RAIL */}
        <div className="h-scroll-rail">
          <button
            type="button"
            id="filter-scope-all"
            className={`filter-chip ${scopeFilter === "all" ? "active" : ""}`}
            onClick={() => {
              setScopeFilter("all");
              setVisibleCount(BATCH_SIZE);
            }}
          >
            {tc ? `全部 ${data.cards.length}` : `All ${data.cards.length}`}
          </button>
          <button
            type="button"
            id="filter-scope-featured"
            className={`filter-chip ${scopeFilter === "featured" ? "active" : ""}`}
            onClick={() => {
              setScopeFilter("featured");
              setVisibleCount(BATCH_SIZE);
            }}
          >
            {tc ? `精選 ${featuredCount}` : `Top ${featuredCount}`}
          </button>
          <span className="chip-divider" aria-hidden="true" />
          <button
            type="button"
            id="filter-riasec-ALL"
            className={`filter-chip ${riasecFilter === "ALL" ? "active" : ""}`}
            onClick={() => {
              setRiasecFilter("ALL");
              setVisibleCount(BATCH_SIZE);
            }}
          >
            {tc ? "全屬性" : "All Traits"}
          </button>
          {RIASEC_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              id={`filter-riasec-${k}`}
              className={`filter-chip ${riasecFilter === k ? "active" : ""}`}
              onClick={() => {
                setRiasecFilter(k);
                setVisibleCount(BATCH_SIZE);
              }}
            >
              <span
                style={{
                  color: riasecFilter === k ? "currentColor" : ELEM_COLORS[k],
                  display: "inline-flex",
                  alignItems: "center",
                }}
              >
                <TcgElementCrest code={k} size={13} />
              </span>
              {rNames[k]}
            </button>
          ))}
        </div>

        {/* COLLAPSIBLE CLEAN FILTER PANEL */}
        {filtersOpen ? (
          <div id="gallery-filter-panel" className="filter-drawer">
            <div className="filter-drawer-grid">
              {data.soc_groups && data.soc_groups.length > 0 ? (
                <select
                  id="gallery-sector-filter"
                  className="select-box"
                  value={socGroupFilter}
                  onChange={(e) => {
                    setSocGroupFilter(e.target.value);
                    setVisibleCount(BATCH_SIZE);
                  }}
                  aria-label={tc ? "行業大類" : "Sector"}
                >
                  <option value="ALL">{tc ? "全部 22 個行業大類" : "All 22 Sectors"}</option>
                  {data.soc_groups.map((g) => (
                    <option key={g.code} value={g.code}>
                      {g.code} · {tc ? g.tc : g.en}
                    </option>
                  ))}
                </select>
              ) : null}

              <select
                id="gallery-elective-filter"
                className="select-box"
                value={electiveFilter}
                onChange={(e) => {
                  setElectiveFilter(e.target.value);
                  setVisibleCount(BATCH_SIZE);
                }}
                aria-label={tc ? "DSE 選修科" : "DSE Elective"}
              >
                <option value="ALL">{tc ? "全部 DSE 選修科" : "All DSE Subjects"}</option>
                {data.electives.map((el) => (
                  <option key={el.id} value={el.id}>
                    {tc ? el.tc : el.en}
                  </option>
                ))}
              </select>

              <select
                id="gallery-sort-select"
                className="select-box"
                value={sortMode}
                onChange={(e) => {
                  onChangeSort(e.target.value as SortMode);
                  setVisibleCount(BATCH_SIZE);
                }}
                aria-label={tc ? "排序" : "Sort"}
              >
                {aiResult ? (
                  <option value="match">{tc ? "排序：AI 配對" : "Sort: Best Match"}</option>
                ) : null}
                <option value="pay">{tc ? "排序：統計月入" : "Sort: Highest Pay"}</option>
                <option value="growth">{tc ? "排序：2028 增長" : "Sort: Fastest Growth"}</option>
                <option value="qf">{tc ? "排序：資歷級別" : "Sort: HKQF Level"}</option>
                <option value="alpha">{tc ? "排序：A–Z" : "Sort: A–Z"}</option>
              </select>
            </div>

            <div className="filter-drawer-row">
              <div className="chip-row">
                {(
                  [
                    ["all", tc ? "全部路線" : "All Tracks"],
                    ["shortage", tc ? "2028 短缺" : "2028 Shortage"],
                    ["degree", tc ? "學士 QF5–6" : "Degree"],
                    ["applied", tc ? "VTC / 應用" : "VTC / Applied"],
                  ] as Array<[TrackFilter, string]>
                ).map(([id, lbl]) => (
                  <button
                    key={id}
                    type="button"
                    id={`filter-track-${id}`}
                    className={`filter-chip ${trackFilter === id ? "active" : ""}`}
                    onClick={() => {
                      setTrackFilter(id);
                      setVisibleCount(BATCH_SIZE);
                    }}
                  >
                    {lbl}
                  </button>
                ))}
              </div>

              <div className="toolbar-btn-group">
                <button
                  type="button"
                  id="gallery-flip-all-btn"
                  className="pill-btn"
                  onClick={() =>
                    onFlipAllToggle(
                      visibleItems.map((x) => x.card.slug),
                      !anyFlippedVisible
                    )
                  }
                >
                  <RotateCw size={13} />
                  {anyFlippedVisible
                    ? tc
                      ? "全部翻正"
                      : "Flip Front"
                    : tc
                    ? "已載入翻背"
                    : "Flip Back"}
                </button>
                <button type="button" id="gallery-reset-btn" className="pill-btn" onClick={resetAll}>
                  {tc ? "重設" : "Reset"}
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {(searchRes.positives.length > 0 || searchRes.negations.length > 0) && (
          <div className="token-row" style={{ marginTop: 0 }}>
            {searchRes.positives.map((x) => (
              <span key={x.id} className="token-pos">
                + {tc ? x.tc : x.en}
              </span>
            ))}
            {searchRes.negations.map((x) => (
              <span key={x.id} className="token-neg">
                − {tc ? `排除 ${x.tc}` : `Exclude ${x.en}`}
              </span>
            ))}
          </div>
        )}
      </div>

      {mysteryCard ? (
        <div className="wildcard-box" style={{ marginBottom: 14 }}>
          <div>
            <span className="wildcard-eyebrow">{tc ? "隨機抽卡" : "Mystery Draw"}</span>
            <h3 className="wildcard-title">
              {tc ? mysteryCard.title_tc : mysteryCard.title_en} ({mysteryCard.riasec_top3})
            </h3>
            <p className="wildcard-sub">{tc ? mysteryCard.hook_tc : mysteryCard.hook_en}</p>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onOpenDetail(mysteryCard.slug)}
            >
              {tc ? "查看" : "Inspect"}
            </button>
            <button type="button" className="btn-secondary" onClick={() => setMysterySlug(null)}>
              {tc ? "收起" : "Close"}
            </button>
          </div>
        </div>
      ) : null}

      <div id="gallery-results-anchor" className="results-bar">
        <span id="gallery-results-count" className="tnum">
          {searchWaits
            ? null
            : filtered.length > 0
            ? tc
              ? `已顯示 ${shownCount} / ${filtered.length} 張卡牌（往下滑動自動載入）`
              : `Showing ${shownCount} of ${filtered.length} cards (scroll to load more)`
            : tc
            ? "找不到符合的職業卡"
            : "No matching career cards"}
        </span>
        {(query || activeExtraFilters > 0 || riasecFilter !== "ALL" || scopeFilter !== "all") &&
        !filtersOpen ? (
          <button type="button" id="gallery-reset-btn" className="pill-btn" onClick={resetAll}>
            {tc ? "清除篩選" : "Clear Filters"}
          </button>
        ) : null}
      </div>

      {!searchable && (searchWaits || search.state === "failed") ? (
        <LoadNotice lang={lang} state={search.state} onRetry={() => quietly(search.load())} />
      ) : null}

      {searchWaits ? null : visibleItems.length > 0 ? (
        <div id="gallery-grid" className="card-grid">
          {visibleItems.map(({ card, matchedLabels }) => (
            <CareerCard3D
              key={card.slug}
              card={card}
              cardIndex={cardIndexMap.get(card.slug)}
              totalCards={data.cards.length}
              lang={lang}
              electives={data.electives}
              selectedElectives={selectedElectives}
              isFlipped={flippedSlugs.has(card.slug)}
              isSaved={savedSlugs.has(card.slug)}
              isCompared={compareSlugs.includes(card.slug)}
              matchObj={aiResult ? aiResult.bySlug[card.slug] : null}
              searchMatchedLabels={matchedLabels}
              onToggleFlip={onToggleFlip}
              onToggleSave={onToggleSave}
              onToggleCompare={onToggleCompare}
              onOpenDetail={onOpenDetail}
              onAskAi={onAskAi}
            />
          ))}
        </div>
      ) : (
        <div className="mbti-card" style={{ textAlign: "center" }}>
          <p style={{ marginTop: 0 }}>
            {tc ? "找不到符合條件的職業卡牌。" : "No career cards match those filters."}
          </p>
          <button type="button" className="btn-primary" onClick={resetAll}>
            {tc ? "重設全部篩選" : "Reset Filters"}
          </button>
        </div>
      )}

      {/* SMOOTH INFINITE SCROLL SENTINEL + PROGRESS + LOAD MORE FALLBACK */}
      {filtered.length > 0 && (
        <div className="infinite-footer">
          <div className="load-progress-meta tnum">
            <span>
              {tc
                ? `已載入 ${shownCount} / ${filtered.length} 張 (${loadedPct}%)`
                : `Loaded ${shownCount} of ${filtered.length} cards (${loadedPct}%)`}
            </span>
          </div>
          <div className="load-progress-track" aria-hidden="true">
            <div className="load-progress-fill" style={{ width: `${loadedPct}%` }} />
          </div>

          {remainingCount > 0 ? (
            <>
              <div ref={sentinelRef} id="gallery-scroll-sentinel" className="scroll-sentinel" aria-hidden="true" />
              <button
                type="button"
                id="gallery-load-more-btn"
                className="load-more-btn"
                onClick={loadMore}
              >
                <ChevronDown size={16} aria-hidden="true" />
                <span>
                  {tc
                    ? `載入更多 (+${Math.min(BATCH_SIZE, remainingCount)} · 尚餘 ${remainingCount} 張)`
                    : `Load More (+${Math.min(BATCH_SIZE, remainingCount)} · ${remainingCount} left)`}
                </span>
              </button>
            </>
          ) : (
            <span className="end-of-deck-pill">
              {tc ? `已顯示全部 ${filtered.length} 張職業卡牌` : `All ${filtered.length} career cards loaded`}
            </span>
          )}
        </div>
      )}

      {shownCount > BATCH_SIZE && (
        <button
          type="button"
          id="vault-top-btn"
          className="vault-top-btn"
          aria-label={tc ? "返回頂部" : "Back to top"}
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <ArrowUp size={16} aria-hidden="true" />
          <span>{tc ? "頂部" : "Top"}</span>
        </button>
      )}
    </section>
  );
}
