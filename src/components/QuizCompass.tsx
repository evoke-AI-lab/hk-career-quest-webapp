import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Layers,
  ShieldCheck,
  Swords,
} from "lucide-react";
import type {
  CareerDataset,
  Lang,
  QuizInput,
  QuizMode,
  RiasecKey,
  SecondaryForm,
  TrackPref,
} from "../types/career.ts";
import {
  analyzeStudent,
  computeAdaptiveDuels,
  DEMO_PRESETS,
  DUEL_SCENARIOS,
  getActiveQuizItems,
  RIASEC_KEYS,
  STYLE_SLIDERS,
} from "../engine/aiEngine.ts";
import { ELEM_COLORS, getCardArtSrc } from "../utils/format.ts";
import { RIASEC_PLAIN_EN, RIASEC_PLAIN_TC, RIASEC_SHORT_EN, RIASEC_SHORT_TC } from "../utils/riasec.ts";
import { TcgCheckIcon, TcgElementCrest, TcgMoodIcon } from "./TcgIcons.tsx";

interface QuizCompassProps {
  data: CareerDataset;
  lang: Lang;
  quiz: QuizInput;
  onChangeQuiz: (next: QuizInput) => void;
  onRunAnalysis: () => void;
  onApplyPreset: (key: keyof typeof DEMO_PRESETS) => void;
  onBrowseAllCards: () => void;
}

const LIKERT_OPTIONS: ReadonlyArray<{
  val: 0 | 1 | 2 | 3 | 4;
  tone: string;
  shortEn: string;
  shortTc: string;
  ariaEn: string;
  ariaTc: string;
}> = [
  { val: 0, tone: "d2", shortEn: "No way", shortTc: "完全不想", ariaEn: "Strongly Dislike", ariaTc: "非常不喜歡" },
  { val: 1, tone: "d1", shortEn: "Not really", shortTc: "不太想", ariaEn: "Dislike", ariaTc: "不太喜歡" },
  { val: 2, tone: "n0", shortEn: "Meh", shortTc: "一般", ariaEn: "Neutral / Unsure", ariaTc: "一般或不確定" },
  { val: 3, tone: "a1", shortEn: "Sounds fun", shortTc: "有興趣", ariaEn: "Like", ariaTc: "有點喜歡" },
  { val: 4, tone: "a2", shortEn: "Love it!", shortTc: "很想做", ariaEn: "Strongly Like", ariaTc: "非常喜歡" },
];

export function QuizCompass({
  data,
  lang,
  quiz,
  onChangeQuiz,
  onRunAnalysis,
  onApplyPreset,
  onBrowseAllCards,
}: QuizCompassProps) {
  const [showMissingAlert, setShowMissingAlert] = useState(false);
  const [duelCursor, setDuelCursor] = useState(0);

  const tc = lang === "tc";

  const activeMode: QuizMode = quiz.mode === "minip30" ? "minip30" : "adaptive18";
  const activeItems = useMemo(() => getActiveQuizItems(activeMode), [activeMode]);
  const likertPages = activeItems.length / 6; // 3 for adaptive18, 5 for minip30
  const duelStep = likertPages + 1; // 4 for adaptive18, 6 for minip30
  const contextStep = likertPages + 2; // 5 for adaptive18, 7 for minip30
  const totalSteps = contextStep;

  const adaptiveDuels = useMemo(
    () => computeAdaptiveDuels(activeMode, quiz.riasecAnswers),
    [activeMode, quiz.riasecAnswers]
  );

  // Lightweight <0.1ms preliminary Top-3 computation for Stage 3 Strength Check
  const prelimBreakdown = useMemo(() => {
    if (quiz.step !== contextStep) return [];
    const lite = analyzeStudent({ ...data, cards: [] }, quiz);
    return lite.traitBreakdown;
  }, [quiz, contextStep, data]);

  const setStep = (step: number) => {
    setShowMissingAlert(false);
    if (step === duelStep) setDuelCursor(0);
    onChangeQuiz({ ...quiz, step });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleElective = (id: string) => {
    const exists = quiz.electives.includes(id);
    const electives = exists
      ? quiz.electives.filter((e) => e !== id)
      : [...quiz.electives, id];
    onChangeQuiz({ ...quiz, electives });
  };

  const toggleStrengthTrait = (k: RiasecKey) => {
    const cur = quiz.strengthTraits || [];
    const nextTraits = cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k];
    onChangeQuiz({ ...quiz, strengthTraits: nextTraits });
  };

  const setSparkVal = (id: string, val: number) => {
    setShowMissingAlert(false);
    onChangeQuiz({
      ...quiz,
      riasecAnswers: { ...quiz.riasecAnswers, [id]: val },
    });
  };

  const setDuelChoice = (pairId: string, choice: RiasecKey | "tie") => {
    const nextAnswers = { ...quiz.duelAnswers, [pairId]: choice };
    onChangeQuiz({
      ...quiz,
      duelAnswers: nextAnswers,
    });
    if (duelCursor < adaptiveDuels.length - 1) {
      setDuelCursor(duelCursor + 1);
    }
  };

  const setSliderVal = (key: keyof QuizInput["sliders"], val: number) => {
    onChangeQuiz({
      ...quiz,
      sliders: { ...quiz.sliders, [key]: val },
    });
  };

  const appendNoteChip = (snippet: string) => {
    const cur = quiz.freeText.trim();
    if (cur.toLowerCase().includes(snippet.toLowerCase())) return;
    onChangeQuiz({
      ...quiz,
      freeText: cur ? `${cur}, ${snippet}` : snippet,
    });
  };

  // ==================== 1. WELCOMING LAUNCH SCREEN (Step 0) ====================
  if (quiz.step === 0) {
    return (
      <section id="view-quiz" className="app-flow-wrap">
        <div className="welcome-stage">
          <span className="welcome-trust-pill">
            <ShieldCheck size={14} aria-hidden="true" />
            {tc
              ? "3 階段適性鎖碼 · O*NET 統計引擎 · 零私隱儲存"
              : "3-Stage Adaptive Code-Lock · O*NET r · Zero Data Stored"}
          </span>

          <h1 id="hero-main-heading" className="welcome-title">
            {tc
              ? "找出並鎖定你的香港職涯密碼"
              : "Discover & Lock Your HK Career Code"}
          </h1>

          <p className="welcome-sub">
            {activeMode === "minip30"
              ? tc
                ? `官方 30 題 O*NET Mini-IP + 視覺對決，以精準相關統計配對全部 ${data.meta.card_count} 張香港職業卡牌。`
                : `Official 30-item O*NET Mini-IP + visual tie-breakers matching all ${data.meta.card_count} HK career cards.`
              : tc
              ? `約 68 秒三階段精準羅盤：18 題香港現代興趣 + 2–5 場視覺二選一對決 + 密碼解碼，即時配對 ${data.meta.card_count} 張卡牌。`
              : `~68s 3-Stage Precision Compass: 18 modern HK interest sparks + 2–5 visual duels + live Code-Lock across ${data.meta.card_count} cards.`}
          </p>

          {/* Visual 3-Card Collectible Booster Fan */}
          <div className="welcome-card-fan" aria-hidden="true">
            <div className="fan-card fan-left">
              <img src={getCardArtSrc("architect")} alt="" width={280} height={210} />
            </div>
            <div className="fan-card fan-center">
              <img src={getCardArtSrc("ai_software_eng")} alt="" width={280} height={210} />
            </div>
            <div className="fan-card fan-right">
              <img src={getCardArtSrc("medical_doctor")} alt="" width={280} height={210} />
            </div>
          </div>

          {/* Clean Dual-Mode Selector: 3-Stage Adaptive Compass vs Official O*NET Mini-IP 30 */}
          <div className="mode-switch-pill" role="radiogroup" aria-label={tc ? "測驗模式" : "Test Mode"}>
            <button
              type="button"
              id="quiz-mode-adaptive18"
              role="radio"
              aria-checked={activeMode === "adaptive18"}
              className={`mode-switch-btn ${activeMode === "adaptive18" ? "active" : ""}`}
              onClick={() => onChangeQuiz({ ...quiz, mode: "adaptive18" })}
            >
              <strong>{tc ? "精準適性 · ~68秒" : "Adaptive · ~68s"}</strong>
              <span>{tc ? "18 題 + 視覺對決 · 推薦" : "18 Qs + Duels · Best"}</span>
            </button>
            <button
              type="button"
              id="quiz-mode-minip30"
              role="radio"
              aria-checked={activeMode === "minip30"}
              className={`mode-switch-btn ${activeMode === "minip30" ? "active" : ""}`}
              onClick={() => onChangeQuiz({ ...quiz, mode: "minip30" })}
            >
              <strong>{tc ? "官方 O*NET 30 題" : "O*NET Mini-IP · 30 Qs"}</strong>
              <span>{tc ? "~2 分鐘 · 標準輔導版" : "~2 min · Counseling"}</span>
            </button>
          </div>

          <div className="welcome-cta-stack">
            <button
              type="button"
              id="hero-start-quiz-btn"
              className="btn-start-hero"
              onClick={() => setStep(1)}
            >
              <span>
                {activeMode === "minip30"
                  ? tc
                    ? "開始 30 題 O*NET 標準測驗"
                    : "Start 30-Item O*NET Test"
                  : tc
                  ? "開始 68 秒精準職涯羅盤"
                  : "Start 68s Adaptive Compass"}
              </span>
              <ArrowRight size={18} aria-hidden="true" />
            </button>

            <button
              type="button"
              id="hero-browse-cards-btn"
              className="btn-text-link"
              onClick={onBrowseAllCards}
            >
              <Layers size={15} aria-hidden="true" />
              <span>
                {tc
                  ? `直接瀏覽全部 ${data.meta.card_count} 張職業卡牌`
                  : `Or explore all ${data.meta.card_count} career cards`}
              </span>
            </button>
          </div>

          {/* Subtle Sample Personas for Instant Preview */}
          <div className="welcome-samples">
            <span className="welcome-samples-lbl">
              {tc ? "或一鍵預覽範例結果：" : "Or preview an instant sample:"}
            </span>
            <div className="welcome-samples-row">
              <button
                type="button"
                id="demo-preset-tech"
                className="sample-chip"
                onClick={() => onApplyPreset("tech")}
              >
                {tc ? "創科編程" : "AI & Tech"}
              </button>
              <button
                type="button"
                id="demo-preset-healthNoBlood"
                className="sample-chip"
                onClick={() => onApplyPreset("healthNoBlood")}
              >
                {tc ? "助人（不要血/生物）" : "Helper (No Bio/Blood)"}
              </button>
              <button
                type="button"
                id="demo-preset-creative"
                className="sample-chip"
                onClick={() => onApplyPreset("creative")}
              >
                {tc ? "設計與 3D" : "3D & UX Creator"}
              </button>
              <button
                type="button"
                id="demo-preset-applied"
                className="sample-chip"
                onClick={() => onApplyPreset("applied")}
              >
                {tc ? "VTC 實務航空" : "Hands-On VTC"}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ==================== 2. GUIDED INTEREST-FIRST 3-STAGE QUESTIONNAIRE ====================
  const safeStep = Math.max(1, Math.min(totalSteps, quiz.step));
  const progressPct = Math.round((safeStep / totalSteps) * 100);
  const isLikertStep = safeStep >= 1 && safeStep <= likertPages;
  const isDuelStep = safeStep === duelStep;
  const isContextStep = safeStep === contextStep;

  const likertPageIdx = safeStep - 1; // 0..2 (adaptive18) or 0..4 (minip30)
  const stepSparks = isLikertStep
    ? activeItems.slice(likertPageIdx * 6, (likertPageIdx + 1) * 6)
    : [];
  const answeredOnPage = stepSparks.filter(
    (sp) => typeof quiz.riasecAnswers[sp.id] === "number"
  ).length;
  const unansweredOnPage = stepSparks.filter(
    (sp) => typeof quiz.riasecAnswers[sp.id] !== "number"
  );

  const stageLabel = isLikertStep
    ? tc
      ? `階段 1 / 3 · 興趣火花 (${likertPageIdx + 1}/${likertPages})`
      : `STAGE 1 OF 3 · INTERESTS (${likertPageIdx + 1}/${likertPages})`
    : isDuelStep
    ? tc
      ? "階段 2 / 3 · 視覺二選一對決"
      : "STAGE 2 OF 3 · VISUAL SHOWDOWN"
    : tc
    ? "階段 3 / 3 · 強項與香港背景"
    : "STAGE 3 OF 3 · STRENGTHS & HK PATH";

  const clampedDuelIdx = Math.max(0, Math.min(adaptiveDuels.length - 1, duelCursor));
  const curDuel = adaptiveDuels[clampedDuelIdx] || null;
  const duelsAnsweredCount = adaptiveDuels.filter((d) => Boolean(quiz.duelAnswers[d.id])).length;

  const handleContinueClick = () => {
    if (isLikertStep && unansweredOnPage.length > 0) {
      setShowMissingAlert(true);
      const firstId = unansweredOnPage[0]?.id;
      if (firstId) {
        document
          .getElementById(`likert-row-${firstId}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    if (safeStep < totalSteps) setStep(safeStep + 1);
    else onRunAnalysis();
  };

  const fillRemainingNeutralAndContinue = () => {
    const nextAnswers = { ...quiz.riasecAnswers };
    for (const sp of unansweredOnPage) {
      nextAnswers[sp.id] = 2;
    }
    setShowMissingAlert(false);
    const nextStep = Math.min(totalSteps, safeStep + 1);
    if (nextStep === duelStep) setDuelCursor(0);
    onChangeQuiz({
      ...quiz,
      riasecAnswers: nextAnswers,
      step: nextStep,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section id="view-quiz" className="app-flow-wrap">
      <div className="step-shell">
        {/* Clean Sticky Mobile Progress Header */}
        <div className="step-progress-head">
          <button
            type="button"
            id="quiz-prev-btn"
            className="step-back-btn"
            onClick={() => setStep(Math.max(0, safeStep - 1))}
            aria-label={tc ? "返回上一步" : "Go back"}
          >
            <ArrowLeft size={17} aria-hidden="true" />
            <span>{tc ? "返回" : "Back"}</span>
          </button>

          <span className="step-counter tnum">
            {tc ? `第 ${safeStep} / ${totalSteps} 步` : `Step ${safeStep} of ${totalSteps}`}
          </span>

          <span className="step-pct tnum">{progressPct}%</span>
        </div>

        <div
          className="step-progress-track"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="step-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <div className="stage-eyebrow-row">
          <span className="stage-eyebrow-pill">{stageLabel}</span>
          {isLikertStep ? (
            <span className="stage-count-pill tnum" id="likert-answered-counter">
              {tc ? `已答 ${answeredOnPage} / ${stepSparks.length}` : `${answeredOnPage} / ${stepSparks.length} answered`}
            </span>
          ) : isDuelStep ? (
            <span className="stage-count-pill tnum" id="duel-answered-counter">
              {tc
                ? `對決 ${duelsAnsweredCount} / ${adaptiveDuels.length}`
                : `${duelsAnsweredCount} / ${adaptiveDuels.length} duels`}
            </span>
          ) : null}
        </div>

        {/* ==================== STAGE 1: ALL-POINT LABELED LIKERT STEPS ==================== */}
        {isLikertStep && (
          <div className="step-body">
            <h1 className="step-question">
              {tc ? "如果這是你日常會做的事，你有多想做？" : "Would you enjoy doing this activity?"}
            </h1>
            <p className="step-hint">
              {tc
                ? "先別想成績或人工，單憑直覺點選 5 個選項之一。"
                : "Ignore grades & pay for now — tap the option that matches your gut feeling."}
            </p>

            <div className="likert-list">
              {stepSparks.map((sp) => {
                const rawVal = quiz.riasecAnswers[sp.id];
                const isAnswered = typeof rawVal === "number";
                const isMissing = showMissingAlert && !isAnswered;
                return (
                  <div
                    key={sp.id}
                    id={`likert-row-${sp.id}`}
                    className={`likert-item likert-card-row ${isMissing ? "is-missing" : ""} ${
                      isAnswered ? "is-answered" : ""
                    }`}
                  >
                    <div className="likert-q-head">
                      <span className="likert-facet-tag">{tc ? sp.facet_tc : sp.facet_en}</span>
                      {isMissing ? (
                        <span className="likert-missing-tag">
                          {tc ? "請點選" : "Tap one"}
                        </span>
                      ) : null}
                    </div>
                    <p className="likert-statement">{tc ? sp.tc : sp.en}</p>
                    <div
                      className="likert-tile-row"
                      role="radiogroup"
                      aria-label={tc ? sp.tc : sp.en}
                    >
                      {LIKERT_OPTIONS.map((opt) => {
                        const active = isAnswered && rawVal === opt.val;
                        return (
                          <button
                            key={opt.val}
                            type="button"
                            id={`likert-${sp.id}-${opt.val}`}
                            role="radio"
                            aria-checked={active}
                            aria-label={tc ? opt.ariaTc : opt.ariaEn}
                            className={`likert-tile tone-${opt.tone} ${active ? "selected" : ""}`}
                            onClick={() => setSparkVal(sp.id, opt.val)}
                          >
                            <TcgMoodIcon level={opt.val} size={20} className="likert-tile-ico" />
                            <span className="likert-tile-lbl">
                              {tc ? opt.shortTc : opt.shortEn}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== STAGE 2: ADAPTIVE VISUAL HEAD-TO-HEAD DUELS ==================== */}
        {isDuelStep && curDuel && (
          <div className="step-body">
            <h1 className="step-question">
              {tc
                ? "星期六早上只能選一個實戰項目，你會選哪張？"
                : "If you had a free Saturday project, which would you pick?"}
            </h1>
            <p className="step-hint">
              {tc
                ? `系統針對你分數最接近的範疇挑選了 ${adaptiveDuels.length} 場對決，幫你零同分鎖定主密碼。`
                : `We picked ${adaptiveDuels.length} head-to-head matchups from your closest traits to eliminate ties.`}
            </p>

            {/* Duel Progress Switcher Dots */}
            <div className="duel-progress-bar" role="tablist" aria-label="Duel matchups">
              {adaptiveDuels.map((d, idx) => {
                const picked = quiz.duelAnswers[d.id];
                return (
                  <button
                    key={d.id}
                    type="button"
                    id={`duel-dot-${idx}`}
                    className={`duel-dot-pill tnum ${idx === clampedDuelIdx ? "is-current" : ""} ${
                      picked ? "is-done" : ""
                    }`}
                    onClick={() => setDuelCursor(idx)}
                  >
                    {picked ? <TcgCheckIcon size={10} /> : null}
                    <span>{idx + 1}</span>
                  </button>
                );
              })}
            </div>

            {(() => {
              const scenA = DUEL_SCENARIOS[curDuel.a][curDuel.scenarioIdx % 3];
              const scenB = DUEL_SCENARIOS[curDuel.b][curDuel.scenarioIdx % 3];
              const curPick = quiz.duelAnswers[curDuel.id];
              return (
                <div className="duel-arena" id="duel-arena-stage">
                  <div className="duel-grid">
                    <button
                      type="button"
                      id="duel-pick-a"
                      className={`duel-card ${curPick === curDuel.a ? "selected" : ""}`}
                      onClick={() => setDuelChoice(curDuel.id, curDuel.a)}
                    >
                      <div className="duel-art-frame">
                        <img
                          src={getCardArtSrc(scenA.artKey)}
                          alt={tc ? scenA.title_tc : scenA.title_en}
                          width={800}
                          height={600}
                        />
                        {curPick === curDuel.a ? (
                          <span className="duel-picked-badge">
                            <TcgCheckIcon size={12} />
                            {tc ? "已選" : "Picked"}
                          </span>
                        ) : null}
                      </div>
                      <div className="duel-card-body">
                        <span className="duel-suit-tag" style={{ color: ELEM_COLORS[curDuel.a] }}>
                          <TcgElementCrest code={curDuel.a} size={14} />
                          <span>{tc ? RIASEC_SHORT_TC[curDuel.a] : RIASEC_SHORT_EN[curDuel.a]}</span>
                        </span>
                        <strong className="duel-card-title">
                          {tc ? scenA.title_tc : scenA.title_en}
                        </strong>
                        <p className="duel-card-hook">
                          {tc ? scenA.hook_tc : scenA.hook_en}
                        </p>
                      </div>
                    </button>

                    <div className="duel-vs-badge" aria-hidden="true">
                      <Swords size={15} />
                      <span>VS</span>
                    </div>

                    <button
                      type="button"
                      id="duel-pick-b"
                      className={`duel-card ${curPick === curDuel.b ? "selected" : ""}`}
                      onClick={() => setDuelChoice(curDuel.id, curDuel.b)}
                    >
                      <div className="duel-art-frame">
                        <img
                          src={getCardArtSrc(scenB.artKey)}
                          alt={tc ? scenB.title_tc : scenB.title_en}
                          width={800}
                          height={600}
                        />
                        {curPick === curDuel.b ? (
                          <span className="duel-picked-badge">
                            <TcgCheckIcon size={12} />
                            {tc ? "已選" : "Picked"}
                          </span>
                        ) : null}
                      </div>
                      <div className="duel-card-body">
                        <span className="duel-suit-tag" style={{ color: ELEM_COLORS[curDuel.b] }}>
                          <TcgElementCrest code={curDuel.b} size={14} />
                          <span>{tc ? RIASEC_SHORT_TC[curDuel.b] : RIASEC_SHORT_EN[curDuel.b]}</span>
                        </span>
                        <strong className="duel-card-title">
                          {tc ? scenB.title_tc : scenB.title_en}
                        </strong>
                        <p className="duel-card-hook">
                          {tc ? scenB.hook_tc : scenB.hook_en}
                        </p>
                      </div>
                    </button>
                  </div>

                  <div className="duel-skip-row">
                    <button
                      type="button"
                      id="duel-tie-btn"
                      className={`duel-tie-btn ${curPick === "tie" ? "selected" : ""}`}
                      onClick={() => setDuelChoice(curDuel.id, "tie")}
                    >
                      {tc ? "兩者同樣吸引，略過這一場" : "Equally torn — skip this pair"}
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        {/* ==================== STAGE 3: HK STRENGTH CHECK + CONTEXT + VIBE ==================== */}
        {isContextStep && (
          <div className="step-body">
            <h1 className="step-question">
              {tc ? "最後一步！鎖定強項與香港背景" : "Final step — your strengths & HK context"}
            </h1>
            <p className="step-hint">
              {tc
                ? "標示你有信心的範疇與 DSE 選修科，系統會區分「優勢契合」與「潛力成長」路線。"
                : "Optional — tag what you're confident at & your HKDSE subjects to personalize every route."}
            </p>

            {/* HK Competence / Strength Quick-Tag (Leung & Hou, 2005/2014) */}
            <div className="choice-group strength-check-card">
              <span className="choice-group-lbl">
                <Award size={15} aria-hidden="true" style={{ verticalAlign: "-2px", marginRight: 6 }} />
                {tc
                  ? "你最有信心做得好的 1–2 項能力？（根據你的前四興趣）"
                  : "Which of your top areas do you feel confident doing well? (Pick 1–2)"}
              </span>
              <div className="strength-grid">
                {(prelimBreakdown.length > 0
                  ? prelimBreakdown.slice(0, 4).map((x) => x.key)
                  : RIASEC_KEYS.slice(0, 4)
                ).map((k) => {
                  const selected = (quiz.strengthTraits || []).includes(k);
                  return (
                    <button
                      key={k}
                      type="button"
                      id={`quiz-strength-${k}`}
                      className={`strength-pick-btn ${selected ? "selected" : ""}`}
                      onClick={() => toggleStrengthTrait(k)}
                    >
                      <span className="strength-pick-top">
                        <span style={{ color: ELEM_COLORS[k], display: "inline-flex" }}>
                          <TcgElementCrest code={k} size={16} />
                        </span>
                        <strong>{tc ? RIASEC_SHORT_TC[k] : RIASEC_SHORT_EN[k]}</strong>
                        {selected ? <TcgCheckIcon size={13} /> : null}
                      </span>
                      <span className="strength-pick-sub">
                        {tc ? RIASEC_PLAIN_TC[k] : RIASEC_PLAIN_EN[k]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="choice-group">
              <span className="choice-group-lbl">{tc ? "你現時就讀？" : "Which form are you in?"}</span>
              <div className="big-choice-grid">
                {(
                  [
                    ["s13", tc ? "中一至中三" : "S1–S3", tc ? "探索興趣階段" : "Exploring options"],
                    ["s45", tc ? "中四至中五" : "S4–S5", tc ? "DSE 選科備戰" : "HKDSE track"],
                    ["s6", tc ? "中六" : "S6", tc ? "籌劃升學出路" : "Finalizing path"],
                  ] as Array<[SecondaryForm, string, string]>
                ).map(([id, title, sub]) => (
                  <button
                    key={id}
                    type="button"
                    id={`quiz-form-${id}`}
                    className={`big-choice-card ${quiz.form === id ? "selected" : ""}`}
                    onClick={() => onChangeQuiz({ ...quiz, form: id })}
                  >
                    <strong>{title}</strong>
                    <span>{sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="choice-group">
              <span className="choice-group-lbl">{tc ? "升學或入行方向？" : "Preferred direction?"}</span>
              <div className="big-choice-grid">
                {(
                  [
                    ["unsure", tc ? "開放探索" : "Open to All", tc ? "大學及職專皆可" : "Show every route"],
                    ["degree", tc ? "大學學士" : "University", tc ? "學位專業路線" : "Degree pathways"],
                    ["applied", tc ? "應用 / VTC" : "Hands-On / VTC", tc ? "較快實務入行" : "Faster skill entry"],
                  ] as Array<[TrackPref, string, string]>
                ).map(([id, title, sub]) => (
                  <button
                    key={id}
                    type="button"
                    id={`quiz-track-${id}`}
                    className={`big-choice-card ${quiz.track === id ? "selected" : ""}`}
                    onClick={() => onChangeQuiz({ ...quiz, track: id })}
                  >
                    <strong>{title}</strong>
                    <span>{sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="choice-group">
              <span className="choice-group-lbl">
                {tc ? "HKDSE 選修科（可多選或留空）" : "HKDSE electives you take or enjoy (Optional)"}
              </span>
              <div className="elec-pill-grid">
                {data.electives.map((el) => {
                  const selected = quiz.electives.includes(el.id);
                  return (
                    <button
                      key={el.id}
                      type="button"
                      id={`quiz-elec-${el.id}`}
                      className={`elec-pill-btn ${selected ? "selected" : ""}`}
                      onClick={() => toggleElective(el.id)}
                    >
                      <span>{tc ? el.tc : el.en}</span>
                      {selected ? <TcgCheckIcon size={13} /> : <span className="elec-plus">+</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="choice-group">
              <span className="choice-group-lbl">{tc ? "理想工作節奏" : "Work vibe"}</span>
              <div className="vibe-list">
                {STYLE_SLIDERS.map((sl) => {
                  const v = quiz.sliders[sl.id];
                  const activeIdx = v <= 33 ? 0 : v >= 67 ? 2 : 1;
                  return (
                    <div key={sl.id} className="vibe-row">
                      {[
                        { idx: 0, target: 15, lbl: tc ? sl.left_tc : sl.left_en },
                        { idx: 1, target: 50, lbl: tc ? "兩者皆可" : "Balanced" },
                        { idx: 2, target: 85, lbl: tc ? sl.right_tc : sl.right_en },
                      ].map((opt) => (
                        <button
                          key={opt.idx}
                          type="button"
                          className={`vibe-pill ${activeIdx === opt.idx ? "active" : ""}`}
                          onClick={() => setSliderVal(sl.id, opt.target)}
                        >
                          {opt.lbl}
                        </button>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="note-box">
              <label htmlFor="quiz-freetext-input" className="choice-group-lbl">
                {tc
                  ? "有沒有特別喜歡或想避開的事？（可留空）"
                  : "Anything you love or want to avoid? (Optional)"}
              </label>
              <div className="quick-note-chips">
                {(tc
                  ? ["喜歡寫 code", "討厭生物和血", "喜歡設計與 3D", "想讀 VTC 實務"]
                  : ["Love coding", "No blood or biology", "Art & 3D design", "Hands-on VTC"]
                ).map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    className="sample-chip"
                    onClick={() => appendNoteChip(chip)}
                  >
                    + {chip}
                  </button>
                ))}
              </div>
              <textarea
                id="quiz-freetext-input"
                className="free-textarea"
                value={quiz.freeText}
                onChange={(e) => onChangeQuiz({ ...quiz, freeText: e.target.value })}
                placeholder={
                  tc
                    ? "例：「喜歡幫人但怕見血」或「想砌機械人」…"
                    : 'e.g. "Love helping people, no blood" or "Python & robotics"...'
                }
              />
            </div>
          </div>
        )}

        {/* Unanswered Guard Prompt (Non-blocking escape for undecided users) */}
        {isLikertStep && showMissingAlert && unansweredOnPage.length > 0 ? (
          <div id="quiz-missing-alert" className="missing-prompt">
            <div className="missing-prompt-text">
              <AlertTriangle size={15} aria-hidden="true" />
              <span>
                {tc
                  ? `本頁尚有 ${unansweredOnPage.length} 題未選，憑直覺點選會最準確！`
                  : `${unansweredOnPage.length} item${unansweredOnPage.length > 1 ? "s" : ""} left on this page — rating each gives the sharpest code!`}
              </span>
            </div>
            <button
              type="button"
              id="quiz-fill-neutral-btn"
              className="missing-escape-btn"
              onClick={fillRemainingNeutralAndContinue}
            >
              {tc ? "其餘設為「一般」並繼續" : "Mark remaining as Meh & continue"}
            </button>
          </div>
        ) : null}

        {/* STICKY BIG MOBILE-FRIENDLY FOOTER CTA */}
        <div className="step-footer-cta">
          <button
            type="button"
            id="quiz-next-btn"
            className="btn-start-hero"
            onClick={handleContinueClick}
          >
            <span>
              {isContextStep
                ? tc
                  ? "揭曉並鎖定我的職涯密碼"
                  : "Unlock My Career Code"
                : isDuelStep
                ? duelsAnsweredCount >= adaptiveDuels.length
                  ? tc
                    ? "完成對決，前往最後一步"
                    : "Continue to Final Step"
                  : tc
                  ? "略過其餘對決並繼續"
                  : "Continue to Final Step"
                : tc
                ? "繼續下一步"
                : "Continue"}
            </span>
            <ArrowRight size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
