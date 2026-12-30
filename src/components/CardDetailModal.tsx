import { interestScale, onetCode } from "../data/onetCode.ts";
import { useDetails } from "../data/useCareers.ts";
import { LoadNotice } from "./LoadNotice.tsx";
import { HongKongPanel, SourceLink } from "./HongKongPanel.tsx";
import { hkeaa, hkFacts, localLinks, localStandards, onetURL } from "../utils/hongKong.ts";
import { cardSkills, careerStep, skillNames } from "../engine/pathways.ts";
import { InlineSimilarity } from "./InterestBadge.tsx";
import { InterestReason } from "./InterestReason.tsx";
import "./cardDetail.css";
import { useCareerStage } from "./careerContext.ts";
import { skillLabel } from "../utils/cardCopy.ts";
import { hollandCode } from "../utils/education.ts";
import { getArtProps } from "../utils/layeredArt.ts";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  Columns2,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Images,
  Sparkles,
  X,
} from "lucide-react";
import type {
  CareerCard,
  CareerDataset,
  Lang,
  RiasecKey,
} from "../types/career.ts";
import alternateArt from "../data/alternateArt.json";
import { RIASEC_KEYS } from "../engine/aiEngine.ts";
import { ELEM_COLORS, fmtCardNo } from "../utils/format.ts";
import {
  TcgCheckIcon,
  TcgElementCrest,
} from "./TcgIcons.tsx";

interface CardDetailModalProps {
  initialHK?: boolean;
  card: CareerCard | null;
  data: CareerDataset;
  lang: Lang;
  selectedElectives: string[];
  isSaved: boolean;
  isCompared: boolean;
  compareNotice: React.ReactNode;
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

function CareerIllustration({ artKey, codes, title, tc }: { artKey: string; codes: string; title: string; tc: boolean }) {
  const [alternate, setAlternate] = useState(false);
  const hasAlternate = alternateArt.includes(artKey) &&
    (!window.__EMBEDDED_CARD_ART__ || !!window.__EMBEDDED_CARD_ART__[`alternate/${artKey}`]);

  return (
    <div className="modal-illustration">
      <img
        {...getArtProps(alternate ? `alternate/${artKey}` : artKey, alternate ? undefined : codes)}
        alt={title}
        width={800}
        height={600}
      />
      {hasAlternate && (
        <button
          type="button"
          className="scene-toggle"
          onClick={() => setAlternate((shown) => !shown)}
          aria-label={tc ? "切換工作場景" : "Switch work scene"}
          aria-pressed={alternate}
        >
          <Images size={15} />
          {tc ? "場景" : "Scene"} {alternate ? 2 : 1}/2
        </button>
      )}
    </div>
  );
}

export function CardDetailModal({
  initialHK,
  card,
  data,
  lang,
  selectedElectives,
  isSaved,
  isCompared,
  compareNotice,
  onClose,
  onSelectSlug,
  onStepCard,
  onToggleSave,
  onToggleCompare,
  onAskAi,
}: CardDetailModalProps) {
  const { form, postSchool, skillFocus } = useCareerStage();
  const [tab, setTab] = useState(initialHK ? 1 : 0);
  const dialog = useRef<HTMLDialogElement>(null);
  const open = Boolean(card);
  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!open || !modal) return;
    modal.showModal();
    return () => modal.close();
  }, [open]);

  useEffect(() => {
    if (!card) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.defaultPrevented || ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if ((ev.target as HTMLElement)?.closest?.('.hk-x')) return;
      if (ev.key === "ArrowLeft") onStepCard(-1);
      else if (ev.key === "ArrowRight") onStepCard(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, onStepCard]);

  const { detailed, load, retry } = useDetails(card ? [card] : []);
  const info = detailed?.[0];
  useLayoutEffect(() => {
    // The loading sheet's focused Close button disappears when details arrive.
    const modal = dialog.current;
    if (info && modal && !modal.contains(document.activeElement)) {
      modal.querySelector<HTMLButtonElement>("#modal-close-btn")?.focus({ preventScroll: true });
    }
  }, [info]);
  if (!card) return null;

  const tc = lang === "tc";
  const primaryTitle = tc ? card.title_tc : card.title_en;
  if (!info) {
    return <dialog ref={dialog} onCancel={onClose} className="modal-backdrop" aria-modal="true" aria-label={primaryTitle}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-sheet detail-loading">
        <button type="button" className="pill-btn" onClick={onClose}>{tc ? "關閉" : "Close"}</button>
        <LoadNotice lang={lang} load={load} onRetry={retry} />
      </div>
    </dialog>;
  }
  const secondaryTitle = tc ? card.title_en : card.title_tc;
  const primaryR = (onetCode(card)[0] as RiasecKey) || "I";
  const tabs = tc ? ["工作簡介", "香港數據", postSchool ? "技能與行動" : "升學與技能"]
    : ["Overview", "HK data", postSchool ? "Skills & next steps" : "Study & skills"];
  const { group, monthly, daily, count, post } = hkFacts(card);
  const standards = localStandards(card, lang);
  const hasLocal = Boolean(card.hk.guides?.length || card.hk.workplace || card.hk.survey || card.hk.rank || monthly || daily || count || post || localLinks(card, lang).length);
  const skills = cardSkills(card).slice(0, 6);
  const bySlug = new Map(data.cards.map((c) => [c.slug, c]));
  const elecMap = new Map(data.electives.map((e) => [e.id, tc ? e.tc : e.en]));

  return (
    <dialog
      ref={dialog}
      onCancel={onClose}
      id="card-detail-modal"
      className="modal-backdrop"
      aria-modal="true"
      aria-labelledby="modal-career-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {compareNotice}
      <div className="modal-sheet">
        <div className="modal-banner">
          <CareerIllustration
            key={card.slug}
            artKey={card.art_key || card.slug}
            codes={onetCode(card)}
            title={primaryTitle}
            tc={tc}
          />
          <div className="modal-banner-content">
            <div className="modal-top-bar">
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <span className="riasec-badge" title={hollandCode[lang]}>
                  <TcgElementCrest code={primaryR} size={13} />
                  {onetCode(card)}
                </span>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <button
                  type="button"
                  id="modal-prev-btn"
                  className="icon-act"
                  aria-label={tc ? "上一張卡" : "Previous card"}
                  onClick={() => onStepCard(-1)}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  id="modal-next-btn"
                  className="icon-act"
                  aria-label={tc ? "下一張卡" : "Next card"}
                  onClick={() => onStepCard(1)}
                >
                  <ChevronRight size={16} />
                </button>
                <button
                  type="button"
                  id="modal-save-btn"
                  aria-pressed={isSaved}
                  className={`icon-act ${isSaved ? "active-save" : ""}`}
                  aria-label={tc ? "收藏" : "Save"}
                  onClick={() => onToggleSave(card.slug)}
                >
                  <Bookmark size={14} fill={isSaved ? "currentColor" : "none"} />
                </button>
                <button
                  type="button"
                  id="modal-cmp-btn"
                  aria-pressed={isCompared}
                  className={`icon-act ${isCompared ? "active-cmp" : ""}`}
                  aria-label={tc ? "對比" : "Compare"}
                  onClick={() => onToggleCompare(card.slug)}
                >
                  <Columns2 size={14} />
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
                  aria-label={tc ? "關閉" : "Close"}
                  onClick={onClose}
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div>
              <h2 id="modal-career-title">
                {primaryTitle}
              </h2>
              <span lang={tc ? "en" : "zh-HK"} className="modal-secondary">
                {secondaryTitle} · {fmtCardNo(card.id - 1, data.cards.length)} · SOC {card.soc}
              </span>
            </div>
          </div>
        </div>

        <InlineSimilarity slug={card.slug} lang={lang}/>
        <div className="modal-tabs" role="tablist" aria-label={tc?"職業詳情":"Career details"}>
          {tabs.map((lbl, idx) => (
            <button
              key={lbl}
              type="button"
              role="tab"
              aria-selected={tab === idx}
              aria-controls={tab === idx ? "modal-tabpanel" : undefined}
              tabIndex={tab === idx ? 0 : -1}
              onKeyDown={(e) => {
                if (["ArrowLeft","ArrowRight","Home","End"].includes(e.key)) {
                  e.preventDefault();
                  const next = e.key==="Home" ? 0 : e.key==="End" ? tabs.length-1 :
                    (idx + (e.key === "ArrowLeft" ? -1 : 1) + tabs.length) % tabs.length;
                  setTab(next);
                  document.getElementById("modal-tab-" + next)?.focus();
                }
              }}
              id={`modal-tab-${idx}`}
              className={`modal-tab ${tab === idx ? "active" : ""}`}
              onClick={() => setTab(idx)}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="modal-body" key={card.slug + tab} id="modal-tabpanel" role="tabpanel" tabIndex={0} aria-labelledby={`modal-tab-${tab}`}>
          {tab === 0 && (
            <div className="modal-stack">
              <InterestReason slug={card.slug} lang={lang}/>
              <p className="modal-lead">{tc ? card.hook_tc : card.hook_en}</p>
              <button type="button" className="hk-open" onClick={() => {
                setTab(1);
                document.getElementById("modal-tab-1")?.focus();
              }}>
                <span>
                  <strong>{tc ? "查看香港數據及出處" : "Check Hong Kong data and sources"}</strong>
                  <small>{group ? (hasLocal ? tc ? "本地參考及組別資料" : "Local references and group statistics"
                    : tc ? "僅有組別資料" : "Group statistics only") + " · " + group[lang]
                    : tc ? "只提供香港背景資料，沒有本地薪酬數據。" : "Local context only. No Hong Kong pay estimate."}</small>
                </span>
                <ChevronRight size={20} />
              </button>
              <div className="ksao-grid">
                <div className="ksao-block">
                  <h4>{tc ? "工作例子" : "Example tasks"}</h4>
                  {info.tasks.length ? <ul className="clean-bullet-list">
                    {(tc ? info.quests_tc : info.quests_en).map(q => <li key={q}>{q}</li>)}
                  </ul> : <p className="hk-note">{tc ? "此職業未有工作活動評分。" : "No activity ratings available for this occupation."}</p>}
                  <p className="hk-note">{tc
                    ? "職稱、場景及工作例子由編輯按美國 O*NET 31.1 改寫。興趣及技能評分來自美國調查。香港職責及註冊要求可能有別。下方列出各例子的原文依據。"
                    : "Titles, scenes and tasks are editorial examples based on US O*NET 31.1. Ratings use US data. Duties and registration in Hong Kong can differ. Check the task references below."}</p>
                  <SourceLink href={card.urls.onet} label={`O*NET · ${card.soc}`} />
                </div>
                <div className="ksao-block">
                  <h4>{hollandCode[lang]}</h4>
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
                          <span className="tnum">{v.toFixed(2)} / 7</span>
                        </div>
                        <div className="meter-track">
                          <div
                            className="meter-fill"
                            style={{ width: `${interestScale(v)}%`, background: ELEM_COLORS[k] }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <details className="hk-details">
                <summary>{tc ? "核對工作例子 · 美國 O*NET 任務原文" : "Check these examples against the US task records"}</summary>
                <div lang="en">
                  <h3 className="hk-source-title">{card.onet_title} · {card.soc}</h3>
                  <p>{info.description}</p>
                  <ol className="hk-task-list">{info.tasks.map((t, i) => (
                    <li key={t.id}><b lang={tc ? "zh-HK" : "en"}>{(tc ? info.quests_tc : info.quests_en)[i]}</b>
                      <br/>{t.text} <small>· O*NET #{t.id}</small>
                    </li>
                  ))}</ol>
                </div>
                {info.activities.length > 0 && <p>{tc ? "美國調查中重視的工作活動（重要程度 1 至 5 分）" : "US work activities by importance (1–5)"}<br/>
                  {info.activities.map(a => (tc ? a.tc : a.name) + " " + a.score.toFixed(2)).join(" · ")}
                </p>}
                <SourceLink href={onetURL} label="O*NET® 31.1 · US Department of Labor" />
              </details>
            </div>
          )}
          {tab === 1 && <HongKongPanel card={card} lang={lang} />}
          {tab === 2 && (
            <div className="modal-stack">
              <div className="ksao-grid">
                <div className="ksao-block">
                  {postSchool ? <>
                    <h4>{form === "adult" ? tc ? "可轉移技能" : "Transferable skills" : tc ? "實習準備" : "Preparing for an internship"}</h4>
                    <div className="skill-chip-list">{skillNames(card, skillFocus, tc).slice(0, 4).map(name =>
                      <span key={name} className="skill-chip">{name}</span>)}</div>
                  </> : <>
                    <h4>{tc ? "可探索的文憑試科目" : "HKDSE subjects to explore"}</h4>
                    <ul className="hk-knowl">{card.dse.map(id =>
                      <li key={id}><strong>{selectedElectives.includes(id) && <TcgCheckIcon size={11} />} {elecMap.get(id)}</strong>
                      <span>O*NET · {skillLabel(info.topicBasis[id], tc)}</span></li>)}</ul>
                    <p className="hk-note">{card.dse.length ? tc
                      ? "編輯將 O*NET 重要程度達 3 分（滿分 5 分）的知識領域連結至相關科目，供探索興趣，並無指定入學要求。"
                      : "We link knowledge areas rated at least 3/5 by O*NET to possible subjects. Check admission requirements with each programme."
                      : tc ? "本卡暫無足夠依據建議相關科目。" : "No subject suggestions were assigned."}</p>
                    <SourceLink href={hkeaa(lang)} label={tc ? "考評局 · 科目資訊" : "HKEAA · Subject information"} />
                  </>}
                  <p className="hk-note">{careerStep(card, form, skillFocus, lang)}</p>
                </div>
                <div className="ksao-block">
                  <h4>{tc ? "技能重要程度 · 美國 O*NET" : "Skill importance · US O*NET"}</h4>
                  {skills.map(it => (
                    <div key={it.name} className="meter-row">
                      <div className="meter-head">
                        <span>{skillLabel(it.name, tc)}</span>
                        <span className="tnum">{it.score.toFixed(2)} / 5</span>
                      </div>
                      <div className="meter-track"><div className="meter-fill" style={{ width: `${it.score * 20}%` }} /></div>
                    </div>
                  ))}
                  <p className="hk-note">{skills.length ? tc ? "分數反映該職業對技能的重視程度，並非對你的能力評分。" : "These ratings describe the job. They do not assess your ability."
                    : tc ? "這個職業沒有可用的技能評分。" : "This occupation has no published skill ratings in this edition."}</p>
                  <SourceLink href={card.urls.onet} label={`O*NET 31.1 · ${card.soc}`} />
                </div>
              </div>
              {standards && <div className="ksao-block">
                <h4>{tc ? "香港業界重視哪些技能？" : "What do people practise in Hong Kong?"}</h4>
                <p className="hk-note">{tc
                  ? "我們選了一個相關行業。可在《能力標準說明》中挑選一項工作，看看需要掌握哪些技能。個別能力單元的級別不能當作整份工作的入職要求。"
                  : "We selected a related industry. Pick a task in its skills directory and see what it involves. Each level refers to an individual competency. It cannot establish an entry requirement for this whole occupation."}</p>
                <SourceLink href={standards.url} label={standards.label} />
              </div>}
              <div className="ksao-block">
                <h4>{tc ? "查閱香港課程" : "Look up Hong Kong programmes"}</h4>
                <p className="hk-note">{tc ? "課程、收生及註冊要求會因院校和職位而異，請向院校及專業團體核實。" : "Check the current course, admissions and registration rules with the institution and professional body."}</p>
                <div className="hk-links">
                  <SourceLink href={`https://www.jupas.edu.hk/${lang}/programmes-offered/`} label={tc ? "大學聯招辦法 · 課程" : "JUPAS programmes"} />
                  <SourceLink href={`https://www.vtc.edu.hk/admission/${lang}/programme/`} label={tc ? "職業訓練局 · 課程" : "VTC programmes"} />
                </div>
              </div>
              {info.rel_deck.length > 0 && (
                <div className="ksao-block">
                  <h4>{tc ? "相關職業卡 · O*NET" : "Related careers · O*NET"}</h4>
                  <div className="rel-chip-grid">
                    {info.rel_deck
                      .map((slug) => bySlug.get(slug))
                      .filter((c): c is CareerCard => Boolean(c))
                      .map((rc) => (
                        <button
                          key={rc.slug}
                          type="button"
                          className="rel-card-pill"
                          onClick={() => onSelectSlug(rc.slug)}
                        >
                          <strong>{tc ? rc.title_tc : rc.title_en}</strong>
                          <span className="tnum">
                            {onetCode(rc)}
                          </span>
                        </button>
                      ))}
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
