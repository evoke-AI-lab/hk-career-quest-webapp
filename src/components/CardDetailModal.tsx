import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Sparkles,
  X,
} from "lucide-react";
import type {
  CareerDataset,
  Lang,
  ListedCard,
  RiasecKey,
} from "../types/career.ts";
import { quietly, useCareers, useDetails } from "../data/useCareers.ts";
import { RIASEC_KEYS } from "../engine/aiEngine.ts";
import { ELEM_COLORS, fmtSigned, getCardArtSrc } from "../utils/format.ts";
import { LoadNotice } from "./LoadNotice.tsx";
import {
  TcgCheckIcon,
  TcgDiamondPip,
  TcgElementCrest,
  TcgRarityGems,
} from "./TcgIcons.tsx";

interface CardDetailModalProps {
  card: ListedCard | null;
  data: CareerDataset;
  lang: Lang;
  selectedElectives: string[];
  isSaved: boolean;
  isCompared: boolean;
  onClose: () => void;
  onSelectSlug: (slug: string) => void;
  onStepCard: (delta: -1 | 1) => void;
  onToggleSave: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
  onAskAi: (slug: string) => void;
}

const RIASEC_SHORT_EN: Record<RiasecKey, string> = {
  R: "Hands-On (R)",
  I: "Analytical (I)",
  A: "Creative (A)",
  S: "Helper (S)",
  E: "Leader (E)",
  C: "Organizer (C)",
};
const RIASEC_SHORT_TC: Record<RiasecKey, string> = {
  R: "實務 (R)",
  I: "研究 (I)",
  A: "創意 (A)",
  S: "助人 (S)",
  E: "企業 (E)",
  C: "秩序 (C)",
};

export function CardDetailModal({
  card,
  data,
  lang,
  selectedElectives,
  isSaved,
  isCompared,
  onClose,
  onSelectSlug,
  onStepCard,
  onToggleSave,
  onToggleCompare,
  onAskAi,
}: CardDetailModalProps) {
  const [tab, setTab] = useState(0);
  const { search } = useCareers();
  const { detailed, state: detailsState, retry } = useDetails(card ? [card] : []);

  useEffect(() => {
    if (!card) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
      else if (ev.key === "ArrowLeft") onStepCard(-1);
      else if (ev.key === "ArrowRight") onStepCard(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, onClose, onStepCard]);

  if (!card) return null;

  const tc = lang === "tc";
  const primaryTitle = tc ? card.title_tc : card.title_en;
  const secondaryTitle = tc ? card.title_en : card.title_tc;
  const primaryR = (card.riasec_top3[0] as RiasecKey) || "I";
  const tabs = tc
    ? ["簡介與性格", "薪酬與前景", "升學與技能"]
    : ["Overview", "Pay & Outlook", "Study & Skills"];

  const bySlug = new Map(data.cards.map((c) => [c.slug, c]));
  const elecMap = new Map(data.electives.map((e) => [e.id, tc ? e.tc : e.en]));
  const aehs = data.meta.aehs_2025;

  const details = detailed?.[0];
  const hook = tc ? card.hook_tc : card.hook_en;
  const notice = (
    <LoadNotice
      lang={lang}
      state={details ? search.state : detailsState}
      onRetry={() => {
        retry();
        quietly(search.load());
      }}
    />
  );

  return (
    <div
      id="card-detail-modal"
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-career-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-sheet">
        <div className="modal-banner">
          <img src={getCardArtSrc(card.art_key || card.slug)} alt={primaryTitle} />
          <div className="modal-banner-scrim" />
          <div className="modal-banner-content">
            <div className="modal-top-bar">
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <span className="riasec-badge">
                  <TcgElementCrest code={primaryR} size={13} />
                  {card.riasec_top3}
                </span>
                <span className="riasec-badge">
                  <TcgRarityGems level={card.hkqf} size={10} />
                  <span>QF{card.hkqf}</span>
                </span>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  id="modal-prev-btn"
                  className="icon-act"
                  aria-label="Previous card"
                  onClick={() => onStepCard(-1)}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  id="modal-next-btn"
                  className="icon-act"
                  aria-label="Next card"
                  onClick={() => onStepCard(1)}
                >
                  <ChevronRight size={16} />
                </button>
                <button
                  type="button"
                  id="modal-save-btn"
                  className={`icon-act ${isSaved ? "active-save" : ""}`}
                  aria-label={tc ? "收藏" : "Save"}
                  onClick={() => onToggleSave(card.slug)}
                >
                  <Bookmark size={14} fill={isSaved ? "currentColor" : "none"} />
                </button>
                <button
                  type="button"
                  id="modal-cmp-btn"
                  className={`icon-act ${isCompared ? "active-cmp" : ""}`}
                  aria-label={tc ? "對比" : "Compare"}
                  onClick={() => onToggleCompare(card.slug)}
                >
                  <ArrowLeftRight size={14} />
                </button>
                <button
                  type="button"
                  id="modal-askai-btn"
                  className="pill-btn"
                  style={{ background: "var(--brand-primary)", color: "#fff", border: "none" }}
                  onClick={() => onAskAi(card.slug)}
                >
                  <Sparkles size={13} />
                  <span>{tc ? "問 AI" : "AI"}</span>
                </button>
                <button
                  type="button"
                  id="modal-close-btn"
                  className="icon-act"
                  aria-label="Close"
                  onClick={onClose}
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div>
              <h2 id="modal-career-title" style={{ margin: 0, fontSize: "1.34rem" }}>
                {primaryTitle}
              </h2>
              <span style={{ fontSize: "0.81rem", opacity: 0.9 }}>
                {secondaryTitle} · {card.soc}
              </span>
            </div>
          </div>
        </div>

        <div className="modal-tabs" role="tablist">
          {tabs.map((lbl, idx) => (
            <button
              key={lbl}
              type="button"
              role="tab"
              aria-selected={tab === idx}
              id={`modal-tab-${idx}`}
              className={`modal-tab ${tab === idx ? "active" : ""}`}
              onClick={() => setTab(idx)}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="modal-body">
          {/* TAB 0: OVERVIEW & TRAITS */}
          {tab === 0 && (!details || hook === undefined) && notice}
          {tab === 0 && details && hook !== undefined && (
            <div className="modal-stack">
              <p className="modal-lead">{hook}</p>

              <div className="ksao-grid">
                <div className="ksao-block">
                  <h4>{tc ? "日常會做什麼？" : "What You Do Day-to-Day"}</h4>
                  <ul className="clean-bullet-list">
                    {(tc ? details.quests_tc : details.quests_en).map((q) => (
                      <li key={q}>{q}</li>
                    ))}
                  </ul>
                  <div className="modal-callout">
                    <strong>
                      {tc ? `AI 抗代力（${card.ai_tier}）：` : `AI Resilience (${card.ai_tier}): `}
                    </strong>
                    {tc ? details.ai_note_tc : details.ai_note_en}
                  </div>
                </div>

                <div className="ksao-block">
                  <h4>{tc ? "適合性格 (RIASEC)" : "Personality Fit (RIASEC)"}</h4>
                  {RIASEC_KEYS.map((k) => {
                    const v = card.riasec[k];
                    return (
                      <div key={k} className="meter-row">
                        <div className="meter-head">
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 700 }}>
                            <span style={{ color: ELEM_COLORS[k], display: "inline-flex" }}>
                              <TcgElementCrest code={k} size={13} />
                            </span>
                            {tc ? RIASEC_SHORT_TC[k] : RIASEC_SHORT_EN[k]}
                          </span>
                          <span className="tnum">{v.toFixed(1)} / 7</span>
                        </div>
                        <div className="meter-track">
                          <div
                            className="meter-fill"
                            style={{ width: `${(v / 7) * 100}%`, background: ELEM_COLORS[k] }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 1: HK PAY & 2028 OUTLOOK */}
          {tab === 1 && (
            <div className="ksao-grid">
              <div className="ksao-block">
                <h4>{tc ? "香港統計處月入中位數" : "HK C&SD Median Pay"}</h4>
                <div className="modal-kpi tnum">HKD {card.csd.med_hkd.toLocaleString()}/mo</div>
                <p className="modal-note">
                  {tc ? card.csd.mocc_tc : card.csd.mocc_en} ·{" "}
                  <strong className="tnum">{fmtSigned(card.csd.growth_5y_pct, "%")}</strong> (5Y) ·{" "}
                  <span className="tnum">{card.csd.hours_wk}h/wk</span>
                </p>
              </div>

              <div className="ksao-block">
                <h4>{tc ? `UGC ${card.ugc.year} 畢業生平均月薪` : `UGC ${card.ugc.year} Fresh Grad Avg`}</h4>
                <div className="modal-kpi tnum">HKD {card.ugc.deg_mo_hkd.toLocaleString()}/mo</div>
                <p className="modal-note">
                  {tc ? card.ugc.cat_tc : card.ugc.cat_en} ·{" "}
                  {tc ? "副學位平均 " : "Sub-degree: "}
                  <strong className="tnum">HKD {card.ugc.sub_mo_hkd.toLocaleString()}</strong>
                </p>
                <p className="modal-note" style={{ opacity: 0.78 }}>
                  {tc
                    ? `全港中位參考：高中 HKD ${aehs.upper_sec_p50.toLocaleString()} vs 專上 HKD ${aehs.post_sec_p50.toLocaleString()}`
                    : `HK Benchmark: Upper Sec HKD ${aehs.upper_sec_p50.toLocaleString()} vs Post-Sec HKD ${aehs.post_sec_p50.toLocaleString()}`}
                </p>
              </div>

              <div className="ksao-block">
                <h4>{tc ? "2028 香港人力需求推算" : "HK 2028 Manpower Outlook"}</h4>
                <div className="modal-kpi tnum">{fmtSigned(card.lwb.annual_pct, "%/yr")}</div>
                <p className="modal-note">
                  <strong>{tc ? card.lwb.industry_tc : card.lwb.industry_en}</strong> ·{" "}
                  {tc ? card.lwb.bal_2028_tc : card.lwb.bal_2028_en}
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: STUDY PATHS, SKILLS & RELATED CARDS */}
          {tab === 2 && !details && notice}
          {tab === 2 && details && (
            <div className="modal-stack">
              <div className="ksao-grid">
                <div className="ksao-block">
                  <h4>{tc ? "建議 HKDSE 選修科" : "Helpful HKDSE Subjects"}</h4>
                  <div className="skill-chip-list" style={{ marginBottom: 8 }}>
                    {card.dse.map((id) => {
                      const hit = selectedElectives.includes(id);
                      return (
                        <span
                          key={id}
                          className="skill-chip"
                          style={
                            hit
                              ? {
                                  background: "var(--brand-primary-soft)",
                                  color: "var(--brand-primary)",
                                  border: "1px solid var(--brand-primary)",
                                }
                              : undefined
                          }
                        >
                          {hit ? <TcgCheckIcon size={11} /> : null}
                          <span>{elecMap.get(id) || id}</span>
                        </span>
                      );
                    })}
                  </div>
                  <p className="modal-note">{tc ? details.dse_note_tc : details.dse_note_en}</p>
                </div>

                <div className="ksao-block">
                  <h4>{tc ? "香港升學與 VTC 出路" : "HK Study & VTC Routes"}</h4>
                  <ul className="clean-bullet-list">
                    {(tc ? card.study_tc : card.study_en).map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                  <p className="modal-note" style={{ marginTop: 8 }}>
                    {tc ? details.alt_tc : details.alt_en}
                  </p>
                </div>

                <div className="ksao-block">
                  <h4>{tc ? "核心技能與常用工具 (O*NET)" : "Core Skills & Tools (O*NET)"}</h4>
                  {card.skills.slice(0, 4).map((it) => (
                    <div key={it.name} className="meter-row">
                      <div className="meter-head">
                        <span>{it.name}</span>
                        <span className="tnum">{it.score.toFixed(1)}</span>
                      </div>
                      <div className="meter-track">
                        <div
                          className="meter-fill"
                          style={{ width: `${Math.min(100, (it.score / 5) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                  {details.software.length > 0 && (
                    <div className="skill-chip-list" style={{ marginTop: 8 }}>
                      {details.software.slice(0, 5).map((sw) => (
                        <span key={sw.name} className="skill-chip">
                          {sw.hot ? <TcgDiamondPip size={6} /> : null}
                          <span>{sw.name}</span>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {details.rel_deck.length > 0 && (
                <div className="ksao-block">
                  <h4>{tc ? "相似職業卡牌" : "Related Career Cards"}</h4>
                  <div className="rel-chip-grid">
                    {details.rel_deck
                      .map((slug) => bySlug.get(slug))
                      .filter((c) => c !== undefined)
                      .map((rc) => (
                        <button
                          key={rc.slug}
                          type="button"
                          className="rel-card-pill"
                          onClick={() => onSelectSlug(rc.slug)}
                        >
                          <strong>{tc ? rc.title_tc : rc.title_en}</strong>
                          <span className="tnum">
                            {rc.riasec_top3} · HKD {(rc.csd.med_hkd / 1000).toFixed(1)}k
                          </span>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              <div className="modal-links-row">
                <a className="pill-btn" href={details.urls.onet} target="_blank" rel="noopener noreferrer">
                  O*NET <ExternalLink size={12} />
                </a>
                <a className="pill-btn" href={details.urls.jupas} target="_blank" rel="noopener noreferrer">
                  JUPAS <ExternalLink size={12} />
                </a>
                <a className="pill-btn" href={details.urls.vtc} target="_blank" rel="noopener noreferrer">
                  VTC <ExternalLink size={12} />
                </a>
                <a className="pill-btn" href={details.urls.hkqf} target="_blank" rel="noopener noreferrer">
                  HKQF {card.hkqf} <ExternalLink size={12} />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
