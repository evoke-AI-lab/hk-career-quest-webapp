import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Plus, Search, Sparkles, Trash2, X } from "lucide-react";
import type {
  AIAnalysisResult,
  CareerCard,
  CareerDataset,
  Lang,
  RiasecKey,
} from "../types/career.ts";
import { quietly, useCareers, useDetails } from "../data/useCareers.ts";
import { RIASEC_KEYS } from "../engine/aiEngine.ts";
import { isAwaited, type ResultState } from "../engine/testResult.ts";
import { fmtSigned, getCardArtSrc } from "../utils/format.ts";
import { LoadNotice } from "./LoadNotice.tsx";
import { RiasecRadar, type RadarSeries } from "./RiasecRadar.tsx";
import { TcgElementCrest, TcgRarityGems } from "./TcgIcons.tsx";

interface CompareArenaProps {
  data: CareerDataset;
  lang: Lang;
  compareSlugs: string[];
  aiResult: AIAnalysisResult | null;
  resultState: ResultState;
  selectedElectives: string[];
  onToggleCompare: (slug: string) => void;
  onSetCompareSlugs: (slugs: string[]) => void;
  onGoCards: () => void;
  onOpenDetail: (slug: string) => void;
  onAskAiCompare: () => void;
}

const COMPARE_COLORS = ["var(--brand-primary)", "var(--elem-s)", "var(--elem-r)"];

const COMPARE_PRESETS: Array<{
  id: string;
  en: string;
  tc: string;
  slugs: string[];
}> = [
  {
    id: "tech",
    en: "AI Eng vs Cyber vs UX/UI",
    tc: "AI 工程 vs 網安 vs UX/UI",
    slugs: ["ai_software_eng", "cybersecurity_analyst", "ux_ui_designer"],
  },
  {
    id: "health",
    en: "Doctor vs Nurse vs Pharmacist",
    tc: "醫生 vs 護士 vs 藥劑師",
    slugs: ["medical_doctor", "registered_nurse", "pharmacist"],
  },
  {
    id: "finlaw",
    en: "Lawyer vs Quant vs CPA",
    tc: "律師 vs 計量金融 vs 會計師",
    slugs: ["lawyer", "quant_fintech", "cpa_accountant"],
  },
  {
    id: "build",
    en: "Architect vs Civil vs Psychologist",
    tc: "建築師 vs 土木 vs 心理學家",
    slugs: ["architect", "civil_eng", "psychologist"],
  },
];

export function CompareArena({
  data,
  lang,
  compareSlugs,
  aiResult,
  resultState,
  selectedElectives,
  onToggleCompare,
  onSetCompareSlugs,
  onGoCards,
  onOpenDetail,
  onAskAiCompare,
}: CompareArenaProps) {
  const [query, setQuery] = useState("");
  const tc = lang === "tc";

  const bySlug = useMemo(() => new Map(data.cards.map((c) => [c.slug, c])), [data.cards]);
  const elecMap = useMemo(
    () => new Map(data.electives.map((e) => [e.id, tc ? e.tc : e.en])),
    [data.electives, tc]
  );
  const selectedElecSet = useMemo(() => new Set(selectedElectives), [selectedElectives]);

  const picked = useMemo(
    () => compareSlugs.map((s) => bySlug.get(s)).filter((c): c is CareerCard => Boolean(c)),
    [compareSlugs, bySlug]
  );
  const { detailed, load: detailsLoad, retry } = useDetails(picked);

  // Which careers match depends on their search words too, so the picker waits for those.
  const { search } = useCareers();
  const searchable = search.value;
  const searchHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !searchable) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return searchable.cards
      .filter((c) => {
        const hay = `${c.title_en} ${c.title_tc} ${c.riasec_top3} ${c.soc} ${c.tags.join(" ")}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      })
      .sort((a, b) => Number(b.featured) - Number(a.featured) || b.csd.med_hkd - a.csd.med_hkd)
      .slice(0, 8);
  }, [searchable, query]);

  const radarSeries: RadarSeries[] = useMemo(() => {
    const out: RadarSeries[] = picked.map((card, i) => {
      const vals = {} as Record<RiasecKey, number>;
      for (const k of RIASEC_KEYS) vals[k] = Math.round((card.riasec[k] / 7) * 100);
      return {
        label: card.slug,
        color: COMPARE_COLORS[i],
        fillOpacity: 0.16,
        values: vals,
      };
    });
    if (aiResult && picked.length > 0) {
      out.push({
        label: "student_profile",
        color: "var(--elem-a)",
        fillOpacity: 0.06,
        dashed: true,
        values: aiResult.studentRiasec,
      });
    }
    return out;
  }, [picked, aiResult]);

  // Auto-computed winner insights when >= 2 occupations are compared
  const maxPay = picked.length ? Math.max(...picked.map((c) => c.csd.med_hkd)) : 1;
  const minPay = picked.length ? Math.min(...picked.map((c) => c.csd.med_hkd)) : 0;
  const maxUgc = picked.length ? Math.max(...picked.map((c) => c.ugc.deg_mo_hkd)) : 1;
  const minHours = picked.length ? Math.min(...picked.map((c) => c.csd.hours_wk)) : 0;
  const maxGrowth = picked.length
    ? Math.max(...picked.map((c) => c.lwb.annual_pct ?? -99))
    : 0;

  const payWinner = picked.length >= 2 ? picked.find((c) => c.csd.med_hkd === maxPay) || null : null;
  const growthWinner =
    picked.length >= 2
      ? picked.find((c) => (c.lwb.annual_pct ?? -99) === maxGrowth) || null
      : null;
  const hoursWinner =
    picked.length >= 2 ? picked.find((c) => c.csd.hours_wk === minHours) || null : null;

  const bestFitWinner = useMemo(() => {
    if (!aiResult || picked.length < 2) return null;
    let best: { card: CareerCard; score: number } | null = null;
    for (const c of picked) {
      const m = aiResult.bySlug[c.slug];
      if (m && (!best || m.totalPct > best.score)) best = { card: c, score: m.totalPct };
    }
    return best;
  }, [aiResult, picked]);

  const sharedElectives = useMemo(() => {
    if (picked.length < 2) return [];
    const first = picked[0].dse;
    return first.filter((id) => picked.every((c) => c.dse.includes(id)));
  }, [picked]);

  const loadTop3FromQuiz = () => {
    if (!aiResult) return;
    onSetCompareSlugs(aiResult.topMatches.slice(0, 3).map((m) => m.card.slug));
    setQuery("");
  };

  return (
    <section id="view-compare" className="cmp-arena">
      {/* TOP CONTROL HUB + INLINE 923-OCCUPATION PICKER */}
      <div className="quiz-shell cmp-hub">
        <div className="cmp-hub-head">
          <div>
            <h2 className="cmp-title">
              {tc ? "職業對比競技場" : "Occupation Compare Arena"}
              <span className="cmp-slot-pill tnum">{picked.length} / 3</span>
            </h2>
            <p className="cmp-sub">
              {tc
                ? "直接搜尋全部 923 個職業或點選熱門組合，並排比較 RIASEC 雷達、統計處月入、2028 人力、DSE 選修、升學及 O*NET 技能。"
                : "Search any of the 923 occupations or load a HK student matchup to compare RIASEC profiles, HK wages, 2028 outlook, DSE electives, pathways, and O*NET skills side-by-side."}
            </p>
          </div>
          <div className="cmp-hub-actions">
            {picked.length > 0 && (
              <>
                <button
                  type="button"
                  id="cmp-ask-ai-btn"
                  className="btn-primary"
                  onClick={onAskAiCompare}
                >
                  <Sparkles size={14} />
                  {tc ? "請 AI 比較" : "Ask AI Coach"}
                </button>
                <button
                  type="button"
                  id="cmp-clear-btn"
                  className="pill-btn"
                  onClick={() => onSetCompareSlugs([])}
                >
                  <Trash2 size={13} />
                  {tc ? "清空" : "Clear"}
                </button>
              </>
            )}
            <button type="button" id="cmp-go-cards-btn" className="pill-btn" onClick={onGoCards}>
              {tc ? "瀏覽 923 卡庫" : "Browse 923 Vault"}
            </button>
          </div>
        </div>

        {/* DIRECT 923-OCCUPATION SEARCH PICKER */}
        <div className="cmp-picker-wrap">
          <div className="cmp-search-box">
            <Search size={15} className="cmp-search-icon" aria-hidden="true" />
            <input
              id="cmp-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                tc
                  ? "例：工程、律師"
                  : "e.g. engineer"
              }
              aria-label={tc ? "搜尋職業加入對比" : "Search occupations to compare"}
            />
            {query && (
              <button
                type="button"
                className="cmp-search-clear"
                onClick={() => setQuery("")}
                aria-label={tc ? "清除搜尋" : "Clear search"}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {query.trim().length > 0 && (
            <div id="cmp-search-results" className="cmp-search-dropdown" role="listbox">
              {!searchable ? (
                <LoadNotice lang={lang} load={search} onRetry={() => quietly(search.load())} />
              ) : searchHits.length === 0 ? (
                <div className="cmp-search-empty">
                  {tc ? "找不到相符職業，請試試其他關鍵字。" : "No matching occupations found."}
                </div>
              ) : (
                searchHits.map((c) => {
                  const isAdded = compareSlugs.includes(c.slug);
                  return (
                    <button
                      key={c.slug}
                      type="button"
                      className={`cmp-search-hit ${isAdded ? "is-added" : ""}`}
                      onClick={() => {
                        onToggleCompare(c.slug);
                        setQuery("");
                      }}
                    >
                      <img
                        src={getCardArtSrc(c.art_key || c.slug)}
                        alt=""
                        loading="lazy"
                        width={64}
                        height={48}
                        className="cmp-hit-thumb"
                      />
                      <span className="cmp-hit-meta">
                        <strong>{tc ? c.title_tc : c.title_en}</strong>
                        <small className="tnum">
                          {c.riasec_top3} · QF{c.hkqf} · HKD {c.csd.med_hkd.toLocaleString()}/mo
                        </small>
                      </span>
                      <span className="cmp-hit-act">
                        {isAdded ? <Check size={14} /> : <Plus size={14} />}
                        {isAdded ? (tc ? "已選" : "Added") : tc ? "加入" : "Add"}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* 1-CLICK QUICK PRESETS & TOP-3 QUIZ LOADER */}
        <div className="cmp-presets-row">
          <span className="cmp-presets-lbl">{tc ? "一鍵載入：" : "Quick Load:"}</span>
          {aiResult && (
            <button
              type="button"
              id="cmp-load-top3-btn"
              className="cmp-preset-chip is-accent"
              onClick={loadTop3FromQuiz}
            >
              <Sparkles size={12} />
              {tc ? "我的測驗 Top 3" : "My Top 3 Matches"}
            </button>
          )}
          {COMPARE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              id={`cmp-preset-${p.id}`}
              className="cmp-preset-chip"
              onClick={() => {
                onSetCompareSlugs(p.slugs);
                setQuery("");
              }}
            >
              {tc ? p.tc : p.en}
            </button>
          ))}
        </div>

        {/* While a search is open, its own notice says it */}
        {isAwaited(resultState) && !query.trim() ? (
          <LoadNotice lang={lang} load={search} isResult onRetry={() => quietly(search.load())} />
        ) : null}

        {/* 3 VISUAL TCG ARTWORK SLOTS */}
        <div className="cmp-slots-grid">
          {[0, 1, 2].map((slotIdx) => {
            const card = picked[slotIdx];
            if (!card) {
              return (
                <div key={`empty-${slotIdx}`} className="cmp-slot-card is-empty">
                  <div className="cmp-slot-empty-num tnum">
                    {tc ? `空位 ${slotIdx + 1}` : `Slot ${slotIdx + 1}`}
                  </div>
                  <div className="cmp-slot-empty-hint">
                    {tc
                      ? "在上方搜尋職業或點選熱門組合"
                      : "Search above or pick a quick matchup"}
                  </div>
                </div>
              );
            }
            const match = aiResult?.bySlug[card.slug] || null;
            const suit = (card.riasec_top3[0] || "I") as RiasecKey;
            return (
              <div
                key={card.slug}
                className="cmp-slot-card"
                style={{ borderTopColor: COMPARE_COLORS[slotIdx] }}
              >
                <div className="cmp-slot-art-wrap">
                  <img
                    src={getCardArtSrc(card.art_key || card.slug)}
                    alt={tc ? card.title_tc : card.title_en}
                    loading="lazy"
                    width={800}
                    height={600}
                    className="cmp-slot-art"
                    onClick={() => onOpenDetail(card.slug)}
                  />
                  <button
                    type="button"
                    className="cmp-slot-remove"
                    onClick={() => onToggleCompare(card.slug)}
                    aria-label={tc ? "移除對比" : "Remove from compare"}
                  >
                    <X size={13} />
                  </button>
                  {match && (
                    <span className="cmp-slot-fit tnum">
                      {match.totalPct}% · {match.fitTier}
                    </span>
                  )}
                </div>
                <div className="cmp-slot-body">
                  <div className="cmp-slot-head">
                    <span
                      className="cmp-slot-dot"
                      style={{ background: COMPARE_COLORS[slotIdx] }}
                      aria-hidden="true"
                    />
                    <TcgElementCrest code={suit} size={13} />
                    <span className="tnum cmp-slot-code">{card.riasec_top3}</span>
                    <TcgRarityGems level={card.hkqf} size={9} />
                    <span className="tnum cmp-slot-qf">QF{card.hkqf}</span>
                  </div>
                  <button
                    type="button"
                    className="cmp-slot-title-btn"
                    onClick={() => onOpenDetail(card.slug)}
                  >
                    <span>{tc ? card.title_tc : card.title_en}</span>
                    <ArrowUpRight size={14} />
                  </button>
                  <div className="cmp-slot-sub">{tc ? card.title_en : card.title_tc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ONLY RENDER RADAR, VERDICT STRIP & 12-DIMENSION MATRIX WHEN >= 1 CARD PICKED */}
      {picked.length > 0 && (
        <>
          {/* OVERLAID RIASEC RADAR + KEY DIFFERENCE WINNERS */}
          <div className="quiz-shell cmp-radar-panel">
            <div className="cmp-radar-info">
              <h3 className="cmp-section-title">
                {tc ? "重疊 RIASEC 性格雷達與核心優勢" : "Overlaid RIASEC Radar & Key Winners"}
              </h3>
              <div className="cmp-legend-list">
                {picked.map((c, i) => (
                  <span key={c.slug} className="cmp-legend-item">
                    <span
                      className="cmp-legend-swatch"
                      style={{ background: COMPARE_COLORS[i] }}
                      aria-hidden="true"
                    />
                    <strong>{tc ? c.title_tc : c.title_en}</strong>
                    <span className="tnum" style={{ opacity: 0.75 }}>
                      ({c.riasec_top3})
                    </span>
                  </span>
                ))}
                {aiResult && (
                  <span className="cmp-legend-item">
                    <span className="cmp-legend-swatch is-dashed" aria-hidden="true" />
                    <strong>{tc ? "你的測驗輪廓" : "Your Profile"}</strong>
                    <span className="tnum" style={{ opacity: 0.75 }}>
                      ({aiResult.archetype.topCode})
                    </span>
                  </span>
                )}
              </div>

              {picked.length >= 2 ? (
                <div className="cmp-winners-grid">
                  {payWinner && (
                    <div className="cmp-winner-card">
                      <span className="cmp-win-k">{tc ? "最高組別月入" : "Highest C&SD Pay"}</span>
                      <strong>{tc ? payWinner.title_tc : payWinner.title_en}</strong>
                      <small className="tnum">
                        HKD {payWinner.csd.med_hkd.toLocaleString()}/mo
                        {maxPay > minPay
                          ? ` (+${(maxPay - minPay).toLocaleString()})`
                          : tc
                          ? "（相同）"
                          : " (tied)"}
                      </small>
                    </div>
                  )}
                  {growthWinner && (
                    <div className="cmp-winner-card">
                      <span className="cmp-win-k">{tc ? "最快 2028 增長" : "Fastest 2028 Growth"}</span>
                      <strong>{tc ? growthWinner.title_tc : growthWinner.title_en}</strong>
                      <small className="tnum">
                        {fmtSigned(growthWinner.lwb.annual_pct, "%/yr")} ·{" "}
                        {tc ? growthWinner.lwb.bal_2028_tc : growthWinner.lwb.bal_2028_en}
                      </small>
                    </div>
                  )}
                  {hoursWinner && (
                    <div className="cmp-winner-card">
                      <span className="cmp-win-k">{tc ? "較佳工時平衡" : "Lowest Weekly Hours"}</span>
                      <strong>{tc ? hoursWinner.title_tc : hoursWinner.title_en}</strong>
                      <small className="tnum">
                        {hoursWinner.csd.hours_wk} {tc ? "小時／週" : "hrs/wk"}
                      </small>
                    </div>
                  )}
                  {bestFitWinner ? (
                    <div className="cmp-winner-card">
                      <span className="cmp-win-k">{tc ? "最切合你的性格" : "Closest to Your Profile"}</span>
                      <strong>{tc ? bestFitWinner.card.title_tc : bestFitWinner.card.title_en}</strong>
                      <small className="tnum">{bestFitWinner.score}% AI Match</small>
                    </div>
                  ) : (
                    <div className="cmp-winner-card">
                      <span className="cmp-win-k">{tc ? "共通 DSE 選修科" : "Shared DSE Electives"}</span>
                      <strong>
                        {sharedElectives.length > 0
                          ? sharedElectives.map((id) => elecMap.get(id) || id).join(" · ")
                          : tc
                          ? "選修方向各有側重"
                          : "Distinct subject tracks"}
                      </strong>
                      <small>
                        {sharedElectives.length > 0
                          ? tc
                            ? "選讀這些科目可同時保留以上出路"
                            : "Keeps all compared pathways open"
                          : tc
                          ? "可參閱下方選科細項"
                          : "Check DSE row below"}
                      </small>
                    </div>
                  )}
                </div>
              ) : (
                <p className="cmp-one-hint">
                  {tc
                    ? "再加入 1 至 2 個職業，即可解鎖薪酬差額、增長優勝及共通 DSE 選修對比分析！"
                    : "Add 1 or 2 more occupations above to unlock salary delta, growth leader, and shared DSE elective comparisons!"}
                </p>
              )}
            </div>

            <div className="cmp-radar-box">
              <RiasecRadar id="compare-arena-radar" series={radarSeries} lang={lang} />
            </div>
          </div>

          {/* FULL 12-DIMENSION SIDE-BY-SIDE MATRIX */}
          <div className="compare-table-wrap">
            <table className="compare-table">
              <thead>
                <tr>
                  <th>{tc ? "比較維度 (12 項)" : "Dimension (12 Metrics)"}</th>
                  {picked.map((c, i) => (
                    <th key={c.slug} className="cmp-col-head">
                      <span
                        className="cmp-col-accent"
                        style={{ background: COMPARE_COLORS[i] }}
                        aria-hidden="true"
                      />
                      <button
                        type="button"
                        className="cmp-th-link"
                        onClick={() => onOpenDetail(c.slug)}
                      >
                        {tc ? c.title_tc : c.title_en}
                      </button>
                      <div className="cmp-th-meta tnum">
                        {c.riasec_top3} · HKQF {c.hkqf} · {c.soc}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {/* 1. Personal AI Match & O*NET Pearson r */}
                {aiResult && (
                  <tr>
                    <th>{tc ? "你的 AI 配對度" : "Your AI Fit (O*NET r)"}</th>
                    {picked.map((c) => {
                      const m = aiResult.bySlug[c.slug];
                      return (
                        <td key={c.slug} className="tnum">
                          {m ? (
                            <>
                              <strong>{m.totalPct}%</strong>{" "}
                              <span className={`cmp-tier-pill tier-${m.fitTier.toLowerCase()}`}>
                                {m.fitTier} Fit
                              </span>
                              <div className="cmp-cell-sub">
                                Pearson r = {m.pearsonR.toFixed(2)}
                              </div>
                            </>
                          ) : (
                            "—"
                          )}
                        </td>
                      );
                    })}
                  </tr>
                )}

                {/* 2. C&SD Median Salary + Visual Bar */}
                <tr>
                  <th>{tc ? "統計處職業組別月入" : "C&SD Group Median"}</th>
                  {picked.map((c) => {
                    const pct = Math.max(12, Math.round((c.csd.med_hkd / maxPay) * 100));
                    const isTop = picked.length >= 2 && c.csd.med_hkd === maxPay;
                    return (
                      <td key={c.slug} className="tnum">
                        <div className="cmp-val-line">
                          <strong>HKD {c.csd.med_hkd.toLocaleString()}</strong>/mo
                          {isTop && <span className="cmp-win-badge">{tc ? "最高" : "Top"}</span>}
                        </div>
                        <div className="cmp-bar-track" aria-hidden="true">
                          <div className="cmp-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="cmp-cell-sub">
                          5Y {fmtSigned(c.csd.growth_5y_pct, "%")} ·{" "}
                          {tc ? c.csd.mocc_tc : c.csd.mocc_en}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* 3. Work Hours & Sector Size */}
                <tr>
                  <th>{tc ? "每週工時與就業人數" : "Work Hours & HK Workforce"}</th>
                  {picked.map((c) => {
                    const isBest = picked.length >= 2 && c.csd.hours_wk === minHours;
                    return (
                      <td key={c.slug} className="tnum">
                        <div className="cmp-val-line">
                          <strong>{c.csd.hours_wk}h</strong> / {tc ? "週" : "wk"}
                          {isBest && (
                            <span className="cmp-win-badge">{tc ? "較輕鬆" : "Lowest"}</span>
                          )}
                        </div>
                        <div className="cmp-cell-sub">
                          {c.csd.employed_k.toLocaleString()}k {tc ? "香港從業員" : "employed in HK"}{" "}
                          (5Y {fmtSigned(c.csd.emp_5y_pct, "%")})
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* 4. UGC Graduate Avg */}
                <tr>
                  <th>{tc ? "UGC 學士畢業平均" : "UGC Degree Grad Avg"}</th>
                  {picked.map((c) => {
                    const pct = Math.max(12, Math.round((c.ugc.deg_mo_hkd / maxUgc) * 100));
                    return (
                      <td key={c.slug} className="tnum">
                        <strong>HKD {c.ugc.deg_mo_hkd.toLocaleString()}</strong>/mo
                        <div className="cmp-bar-track" aria-hidden="true">
                          <div className="cmp-bar-fill is-teal" style={{ width: `${pct}%` }} />
                        </div>
                        <div className="cmp-cell-sub">
                          {tc ? c.ugc.cat_tc : c.ugc.cat_en} ({c.ugc.year})
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* 5. 2028 HK Manpower Outlook */}
                <tr>
                  <th>{tc ? "2028 香港人力趨勢" : "2028 HK Outlook (LWB)"}</th>
                  {picked.map((c) => {
                    const isShortage =
                      c.lwb.bal_2028_en.toLowerCase().includes("shortage") ||
                      c.lwb.bal_2028_tc.includes("短缺");
                    return (
                      <td key={c.slug}>
                        <div className="cmp-val-line tnum">
                          <strong>{fmtSigned(c.lwb.annual_pct, "%/yr")}</strong>
                          <span className={`cmp-status-pill ${isShortage ? "is-hot" : ""}`}>
                            {tc ? c.lwb.bal_2028_tc : c.lwb.bal_2028_en}
                          </span>
                        </div>
                        <div className="cmp-cell-sub">
                          {tc ? c.lwb.industry_tc : c.lwb.industry_en}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* 6 to 12 need the details of the careers */}
                {detailed ? (
                  <>
                    {/* 6. AI Resilience */}
                    <tr>
                      <th>{tc ? "AI 時代抗代力" : "AI Era Resilience"}</th>
                      {detailed.map((c) => (
                        <td key={c.slug}>
                          <span className={`cmp-ai-pill ai-${c.ai_tier.toLowerCase()}`}>
                            {c.ai_tier}
                          </span>
                          <div className="cmp-cell-sub" style={{ marginTop: 4 }}>
                            {tc ? c.ai_note_tc : c.ai_note_en}
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* 7. Suggested DSE Electives */}
                    <tr>
                      <th>{tc ? "建議 HKDSE 選修" : "Suggested HKDSE Electives"}</th>
                      {detailed.map((c) => (
                        <td key={c.slug}>
                          <div className="cmp-chip-list">
                            {c.dse.map((id) => (
                              <span
                                key={id}
                                className={`cmp-mini-chip ${selectedElecSet.has(id) ? "is-match" : ""}`}
                              >
                                {elecMap.get(id) || id}
                              </span>
                            ))}
                          </div>
                          <div className="cmp-cell-sub" style={{ marginTop: 5 }}>
                            {tc ? c.dse_note_tc : c.dse_note_en}
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* 8. University & Applied Pathways */}
                    <tr>
                      <th>{tc ? "大學學位與多元進修" : "Degree & Applied Pathways"}</th>
                      {detailed.map((c) => (
                        <td key={c.slug}>
                          <ul className="cmp-mini-list">
                            {(tc ? c.study_tc : c.study_en).slice(0, 3).map((st) => (
                              <li key={st}>{st}</li>
                            ))}
                          </ul>
                          <div className="cmp-cell-sub" style={{ marginTop: 5 }}>
                            <strong>{tc ? "多元路徑：" : "Alt / VTC:"}</strong>{" "}
                            {tc ? c.alt_tc : c.alt_en}
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* 9. Licensing & Registration */}
                    <tr>
                      <th>{tc ? "香港專業註冊／牌照" : "HK Licensing & Regulation"}</th>
                      {detailed.map((c) => (
                        <td key={c.slug}>{tc ? c.reg_tc : c.reg_en}</td>
                      ))}
                    </tr>

                    {/* 10. Core Knowledge (O*NET 31.1) */}
                    <tr>
                      <th>{tc ? "核心知識 (O*NET)" : "Core Knowledge (O*NET)"}</th>
                      {detailed.map((c) => (
                        <td key={c.slug}>
                          <div className="cmp-ksa-list">
                            {c.knowledge.slice(0, 3).map((k) => (
                              <div key={k.name} className="cmp-ksa-row">
                                <span>{k.name}</span>
                                <strong className="tnum">{k.score.toFixed(1)}</strong>
                              </div>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* 11. Core Skills (O*NET 31.1) */}
                    <tr>
                      <th>{tc ? "核心技能 (O*NET)" : "Core Skills (O*NET)"}</th>
                      {detailed.map((c) => (
                        <td key={c.slug}>
                          <div className="cmp-ksa-list">
                            {c.skills.slice(0, 3).map((s) => (
                              <div key={s.name} className="cmp-ksa-row">
                                <span>{s.name}</span>
                                <strong className="tnum">{s.score.toFixed(1)}</strong>
                              </div>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>

                    {/* 12. Abilities & Hot Tech Tools */}
                    <tr>
                      <th>{tc ? "核心能力與熱門工具" : "Abilities & Hot Tech"}</th>
                      {detailed.map((c) => (
                        <td key={c.slug}>
                          <div className="cmp-ksa-list" style={{ marginBottom: 6 }}>
                            {c.abilities.slice(0, 3).map((a) => (
                              <div key={a.name} className="cmp-ksa-row">
                                <span>{a.name}</span>
                                <strong className="tnum">{a.score.toFixed(1)}</strong>
                              </div>
                            ))}
                          </div>
                          <div className="cmp-chip-list">
                            {c.software.slice(0, 4).map((sw) => (
                              <span
                                key={sw.name}
                                className={`cmp-mini-chip ${sw.hot ? "is-hot-tech" : ""}`}
                              >
                                {sw.name}
                              </span>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>
                  </>
                ) : null}
              </tbody>
            </table>
          </div>
          {/* Below the table, not in it: on a phone the table is wider than the screen */}
          {detailed ? null : <LoadNotice lang={lang} load={detailsLoad} onRetry={retry} />}
        </>
      )}
    </section>
  );
}
