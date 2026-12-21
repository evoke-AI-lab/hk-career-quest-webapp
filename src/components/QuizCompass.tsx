import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  Copy,
  Layers,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Swords,
  Zap,
} from "lucide-react";
import type {
  AIAnalysisResult,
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
import {
  ELEM_COLORS,
  fmtSigned,
  getCardArtSrc,
  TCG_SUITS,
} from "../utils/format.ts";
import { CareerCard3D } from "./CareerCard3D.tsx";
import { RiasecRadar } from "./RiasecRadar.tsx";
import { TcgCheckIcon, TcgElementCrest, TcgMoodIcon } from "./TcgIcons.tsx";

interface QuizCompassProps {
  data: CareerDataset;
  lang: Lang;
  quiz: QuizInput;
  aiResult: AIAnalysisResult | null;
  flippedSlugs: Set<string>;
  savedSlugs: Set<string>;
  compareSlugs: string[];
  onChangeQuiz: (next: QuizInput) => void;
  onRunAnalysis: () => void;
  onQuickUpdateAndAnalyze: (next: QuizInput) => void;
  onApplyPreset: (key: keyof typeof DEMO_PRESETS) => void;
  onWipeSession: () => void;
  onSwitchToMiniIp: () => void;
  onToggleFlip: (slug: string) => void;
  onToggleSave: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
  onOpenDetail: (slug: string) => void;
  onOpenAdvisor: (focusSlug?: string) => void;
  onBrowseRanked: () => void;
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

const RIASEC_SHORT_EN: Record<RiasecKey, string> = {
  R: "Hands-On (R)",
  I: "Analytical (I)",
  A: "Creative (A)",
  S: "Helper (S)",
  E: "Leader (E)",
  C: "Organizer (C)",
};

const RIASEC_SHORT_TC: Record<RiasecKey, string> = {
  R: "實務動手 (R)",
  I: "研究解難 (I)",
  A: "藝術創意 (A)",
  S: "社會助人 (S)",
  E: "企業領導 (E)",
  C: "秩序規劃 (C)",
};

const RIASEC_PLAIN_EN: Record<RiasecKey, string> = {
  R: "Build, fix, test physical gear, spaces & outdoor projects.",
  I: "Decode logic, science, math, AI & complex evidence.",
  A: "Create visuals, apps, music, stories & original style.",
  S: "Coach, heal, teach & uplift people face-to-face.",
  E: "Lead teams, pitch ventures, negotiate & drive impact.",
  C: "Master numbers, rules, risk audits & precision systems.",
};

const RIASEC_PLAIN_TC: Record<RiasecKey, string> = {
  R: "親手製作、檢修實體裝置、工程與戶外實戰任務。",
  I: "拆解編程數理、科學實驗、AI 與深度數據證據。",
  A: "創作介面設計、視覺影視、音樂故事與原創美學。",
  S: "同理輔導、教學啟發、復康醫療與面對面助人。",
  E: "帶領團隊、商業創業提案、談判說服與統籌盛事。",
  C: "精準財務核數、法規風險把關與高秩序系統運作。",
};

export function QuizCompass({
  data,
  lang,
  quiz,
  aiResult,
  flippedSlugs,
  savedSlugs,
  compareSlugs,
  onChangeQuiz,
  onRunAnalysis,
  onQuickUpdateAndAnalyze,
  onApplyPreset,
  onWipeSession,
  onSwitchToMiniIp,
  onToggleFlip,
  onToggleSave,
  onToggleCompare,
  onOpenDetail,
  onOpenAdvisor,
  onBrowseRanked,
  onBrowseAllCards,
}: QuizCompassProps) {
  const [radarTargetSlug, setRadarTargetSlug] = useState<string | null>(null);
  const [chartMode, setChartMode] = useState<"bars" | "radar">("bars");
  const [copied, setCopied] = useState(false);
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
    if (aiResult || quiz.step !== contextStep) return [];
    const lite = analyzeStudent({ ...data, cards: [] }, quiz);
    return lite.traitBreakdown;
  }, [aiResult, quiz, contextStep, data]);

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

  const toggleStrengthTrait = (k: RiasecKey, liveReanalyze = false) => {
    const cur = quiz.strengthTraits || [];
    const exists = cur.includes(k);
    const nextTraits = exists ? cur.filter((x) => x !== k) : [...cur, k];
    const nextQuiz: QuizInput = { ...quiz, strengthTraits: nextTraits };
    if (liveReanalyze) onQuickUpdateAndAnalyze(nextQuiz);
    else onChangeQuiz(nextQuiz);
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

  const copyPrompt = async () => {
    if (!aiResult) return;
    try {
      await navigator.clipboard.writeText(aiResult.externalPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  // ==================== 1. RESULT REVEAL SCREEN + STAGE 3 CODE-LOCK ====================
  if (aiResult) {
    const activeMatch =
      aiResult.topMatches.find((m) => m.card.slug === radarTargetSlug) ||
      aiResult.topMatches[0];
    const primarySuit = TCG_SUITS[aiResult.archetype.primary] || TCG_SUITS.I;

    const targetVals = {} as Record<RiasecKey, number>;
    for (const k of RIASEC_KEYS) {
      targetVals[k] = Math.round((activeMatch.card.riasec[k] / 7) * 100);
    }
    const compareSeries = [
      {
        label: "You",
        color: "var(--brand-primary)",
        fillOpacity: 0.22,
        values: aiResult.studentRiasec,
      },
      {
        label: activeMatch.card.title_en,
        color: "var(--elem-s)",
        fillOpacity: 0.14,
        values: targetVals,
      },
    ];

    const top3Breakdown = aiResult.traitBreakdown.slice(0, 3);
    const runnerUp = aiResult.closeRunnerUp;
    const runnerScenA = runnerUp ? DUEL_SCENARIOS[runnerUp.letterA][2] : null;
    const runnerScenB = runnerUp ? DUEL_SCENARIOS[runnerUp.letterB][2] : null;

    return (
      <section id="view-quiz" className="app-flow-wrap">
        <div id="ai-match-report" className="result-stack">
          {/* Iconic 16Personalities Hero Type Banner */}
          <div className={`type-hero tcg-suit-${primarySuit.cssSuit}`}>
            <div className="type-hero-crest">
              <TcgElementCrest code={aiResult.archetype.primary} size={34} />
            </div>
            <span className="type-hero-eyebrow tnum">
              {tc ? "你的香港職涯人格密碼" : "YOUR HK CAREER CODE"} · {aiResult.archetype.topCode}
            </span>
            <h1 id="hero-main-heading" className="type-hero-title">
              {tc ? aiResult.archetype.title_tc : aiResult.archetype.title_en}
            </h1>
            <p className="type-hero-sub">
              {tc ? aiResult.archetype.summary_tc : aiResult.archetype.summary_en}
            </p>

            {(aiResult.detectedInterests.length > 0 ||
              aiResult.detectedAvoidances.length > 0) && (
              <div className="type-hero-tokens">
                {aiResult.detectedInterests.map((x) => (
                  <span key={x.id} className="type-pill-pos">
                    + {tc ? x.tc : x.en}
                  </span>
                ))}
                {aiResult.detectedAvoidances.map((x) => (
                  <span key={x.id} className="type-pill-neg">
                    − {tc ? `避開 ${x.tc}` : `Avoid ${x.en}`}
                  </span>
                ))}
              </div>
            )}

            <div className="type-hero-actions">
              <button
                type="button"
                id="report-open-advisor-btn"
                className="btn-hero-solid"
                onClick={() => onOpenAdvisor(activeMatch.card.slug)}
              >
                <Sparkles size={15} />
                {tc ? "問 AI 生涯顧問" : "Ask AI Coach"}
              </button>
              <button
                type="button"
                id="report-view-all-btn"
                className="btn-hero-ghost"
                onClick={onBrowseRanked}
              >
                <Layers size={15} />
                {tc ? `全部 ${data.cards.length} 張排名` : `All ${data.cards.length} Ranked`}
              </button>
              <button
                type="button"
                id="quiz-wipe-btn"
                className="btn-hero-ghost"
                onClick={onWipeSession}
              >
                <RotateCcw size={14} />
                {tc ? "重新測驗" : "Retake"}
              </button>
            </div>
          </div>

          {/* Profile Validity & Statistical Fit Notice (when flat or low differentiation) */}
          {aiResult.validity.status !== "valid" && (
            <div id="quiz-validity-banner" className={`validity-banner is-${aiResult.validity.status}`}>
              <div className="validity-banner-body">
                <AlertTriangle size={18} aria-hidden="true" />
                <div>
                  <strong>
                    {aiResult.validity.status === "flat"
                      ? tc
                        ? "偵測到平均作答（無法準確配對）"
                        : "Flat / Uniform Ratings Detected"
                      : tc
                      ? "興趣分數接近（建議完成對決或 30 題標準）"
                      : "Low Profile Differentiation"}
                  </strong>
                  <p>{tc ? aiResult.validity.note_tc : aiResult.validity.note_en}</p>
                </div>
              </div>
              {aiResult.quizMode === "adaptive18" && aiResult.validity.status === "low_diff" ? (
                <button
                  type="button"
                  id="validity-upgrade-minip-btn"
                  className="pill-btn"
                  onClick={onSwitchToMiniIp}
                >
                  {tc ? "切換 30 題 O*NET 標準" : "Try 30-Q O*NET Mode"}
                </button>
              ) : (
                <button type="button" className="pill-btn" onClick={onWipeSession}>
                  {tc ? "重新作答" : "Retake"}
                </button>
              )}
            </div>
          )}

          {/* STAGE 3: INTERACTIVE CODE-LOCK & TRANSPARENT EXPLANATION PANEL */}
          <div id="code-lock-panel" className="mbti-card code-lock-panel">
            <div className="mbti-card-head">
              <div>
                <h2 className="mbti-section-title code-lock-heading">
                  <Lock size={16} aria-hidden="true" />
                  <span>
                    {tc
                      ? `拆解你的 ${aiResult.archetype.topCode} 職涯密碼`
                      : `Your ${aiResult.archetype.topCode} Code — Decoded`}
                  </span>
                </h2>
                <span className="mbti-section-sub">
                  {tc
                    ? "查看每個字母為何排名前三；點擊「我的強項」可即時標示優勢契合職業"
                    : "See why each letter ranked #1–#3, and tag strengths to spotlight Sweet Spot careers"}
                </span>
              </div>
            </div>

            <div className="code-lock-grid">
              {top3Breakdown.map((tb) => {
                const rankLabel =
                  tb.rank === 1
                    ? tc
                      ? "#1 主導"
                      : "#1 Primary"
                    : tb.rank === 2
                    ? tc
                      ? "#2 核心"
                      : "#2 Secondary"
                    : tc
                    ? "#3 輔助"
                    : "#3 Tertiary";
                const confLabel =
                  tb.confidence === "locked"
                    ? tc
                      ? "高確定"
                      : "Locked"
                    : tb.confidence === "strong"
                    ? tc
                      ? "明確"
                      : "Strong"
                    : tc
                    ? "接近"
                    : "Close Call";
                const drivers = tc ? tb.driversTc : tb.driversEn;
                return (
                  <div
                    key={tb.key}
                    className="code-lock-item"
                    style={{ borderTopColor: ELEM_COLORS[tb.key] }}
                  >
                    <div className="code-lock-top">
                      <span className="code-rank-pill tnum">{rankLabel}</span>
                      <span className={`code-conf-pill is-${tb.confidence}`}>{confLabel}</span>
                    </div>

                    <div className="code-lock-title-row">
                      <span
                        className="code-lock-crest"
                        style={{
                          color: ELEM_COLORS[tb.key],
                          background: `color-mix(in srgb, ${ELEM_COLORS[tb.key]} 13%, transparent)`,
                        }}
                      >
                        <TcgElementCrest code={tb.key} size={19} />
                      </span>
                      <div>
                        <strong className="code-lock-letter">
                          {tc ? RIASEC_SHORT_TC[tb.key] : RIASEC_SHORT_EN[tb.key]}
                        </strong>
                        <span className="code-lock-score tnum">
                          {tb.rawScore}/{tb.maxRaw} · {tb.pct}%
                        </span>
                      </div>
                    </div>

                    <p className="code-lock-desc">
                      {tc ? RIASEC_PLAIN_TC[tb.key] : RIASEC_PLAIN_EN[tb.key]}
                    </p>

                    <div className="code-driver-row">
                      {drivers.slice(0, 3).map((d) => (
                        <span key={d} className="code-driver-chip">
                          {d}
                        </span>
                      ))}
                      {tb.duelWins > 0 ? (
                        <span className="code-driver-chip is-duel">
                          <Swords size={10} aria-hidden="true" />
                          {tc ? `對決勝 ${tb.duelWins} 場` : `Won ${tb.duelWins} duel${tb.duelWins > 1 ? "s" : ""}`}
                        </span>
                      ) : null}
                    </div>

                    <button
                      type="button"
                      id={`result-strength-${tb.key}`}
                      className={`code-strength-btn ${tb.isStrength ? "active" : ""}`}
                      onClick={() => toggleStrengthTrait(tb.key, true)}
                    >
                      <Award size={13} aria-hidden="true" />
                      <span>
                        {tb.isStrength
                          ? tc
                            ? "已標記為我的強項"
                            : "Tagged as My Strength"
                          : tc
                          ? "我擅長這類任務"
                          : "Tag as My Strength"}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Holland Rule-of-8 1-Tap Visual Runner-Up Verification Duel */}
            {runnerUp && runnerScenA && runnerScenB ? (
              <div id="code-lock-verify-card" className="code-verify-box">
                <div className="code-verify-head">
                  <span className="code-verify-badge">
                    <Zap size={12} aria-hidden="true" />
                    {tc ? "1 鍵精密鎖定密碼" : "1-Tap Code-Lock Check"}
                  </span>
                  <strong>
                    {tc
                      ? `你的 #${runnerUp.rankA} (${runnerUp.letterA}) 與 #${runnerUp.rankB} (${runnerUp.letterB}) 分數極為接近！你更偏愛哪一個實戰畫面？`
                      : `Your #${runnerUp.rankA} (${runnerUp.letterA}) and #${runnerUp.rankB} (${runnerUp.letterB}) are almost tied — tap the scene you prefer to lock your exact order:`}
                  </strong>
                </div>

                <div className="code-verify-grid">
                  <button
                    type="button"
                    id="code-lock-pick-a"
                    className="code-verify-choice"
                    onClick={() =>
                      onQuickUpdateAndAnalyze({
                        ...quiz,
                        duelAnswers: {
                          ...quiz.duelAnswers,
                          [runnerUp.id]: runnerUp.letterA,
                        },
                      })
                    }
                  >
                    <img
                      src={getCardArtSrc(runnerScenA.artKey)}
                      alt={tc ? runnerScenA.title_tc : runnerScenA.title_en}
                      width={800}
                      height={600}
                    />
                    <div className="code-verify-meta">
                      <span className="code-verify-suit" style={{ color: ELEM_COLORS[runnerUp.letterA] }}>
                        <TcgElementCrest code={runnerUp.letterA} size={13} />
                        {tc ? RIASEC_SHORT_TC[runnerUp.letterA] : RIASEC_SHORT_EN[runnerUp.letterA]}
                      </span>
                      <strong>{tc ? runnerScenA.title_tc : runnerScenA.title_en}</strong>
                      <span>{tc ? runnerScenA.hook_tc : runnerScenA.hook_en}</span>
                    </div>
                  </button>

                  <button
                    type="button"
                    id="code-lock-pick-b"
                    className="code-verify-choice"
                    onClick={() =>
                      onQuickUpdateAndAnalyze({
                        ...quiz,
                        duelAnswers: {
                          ...quiz.duelAnswers,
                          [runnerUp.id]: runnerUp.letterB,
                        },
                      })
                    }
                  >
                    <img
                      src={getCardArtSrc(runnerScenB.artKey)}
                      alt={tc ? runnerScenB.title_tc : runnerScenB.title_en}
                      width={800}
                      height={600}
                    />
                    <div className="code-verify-meta">
                      <span className="code-verify-suit" style={{ color: ELEM_COLORS[runnerUp.letterB] }}>
                        <TcgElementCrest code={runnerUp.letterB} size={13} />
                        {tc ? RIASEC_SHORT_TC[runnerUp.letterB] : RIASEC_SHORT_EN[runnerUp.letterB]}
                      </span>
                      <strong>{tc ? runnerScenB.title_tc : runnerScenB.title_en}</strong>
                      <span>{tc ? runnerScenB.hook_tc : runnerScenB.hook_en}</span>
                    </div>
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* 16Personalities Trait Bars + Optional Radar Toggle */}
          <div className="mbti-card">
            <div className="mbti-card-head">
              <div>
                <h2 className="mbti-section-title">
                  {tc ? "你的六大職涯特質分佈" : "Your 6 Career Traits"}
                </h2>
                <span className="mbti-section-sub">
                  {tc
                    ? "MAP 貝氏融合 × O*NET Pearson r 相關配對 · 零資料儲存"
                    : "MAP Bayesian fusion × O*NET Pearson r matching · Zero data stored"}
                </span>
              </div>
              <div className="seg-toggle" role="tablist">
                <button
                  type="button"
                  id="result-toggle-bars"
                  className={`seg-btn ${chartMode === "bars" ? "active" : ""}`}
                  onClick={() => setChartMode("bars")}
                >
                  {tc ? "百分比條" : "Traits"}
                </button>
                <button
                  type="button"
                  id="result-toggle-radar"
                  className={`seg-btn ${chartMode === "radar" ? "active" : ""}`}
                  onClick={() => setChartMode("radar")}
                >
                  {tc ? "雷達圖" : "Radar"}
                </button>
              </div>
            </div>

            <div id="quiz-stat-pill" className="stat-quality-strip tnum">
              <span>
                {aiResult.quizMode === "minip30"
                  ? tc
                    ? `官方 O*NET Mini-IP 30 題${aiResult.duelsCompleted ? ` + ${aiResult.duelsCompleted} 對決` : ""}`
                    : `O*NET Mini-IP 30 Qs${aiResult.duelsCompleted ? ` + ${aiResult.duelsCompleted} Duels` : ""}`
                  : tc
                  ? `精準適性 18 題${aiResult.duelsCompleted ? ` + ${aiResult.duelsCompleted} 視覺對決` : ""}`
                  : `Adaptive 18 + ${aiResult.duelsCompleted} Visual Duels`}
              </span>
              <span>
                {tc
                  ? `最佳契合 ${aiResult.validity.bestFitCount} · 良好 ${aiResult.validity.goodFitCount} / ${data.cards.length}`
                  : `${aiResult.validity.bestFitCount} Best Fit · ${aiResult.validity.goodFitCount} Good Fit of ${data.cards.length}`}
              </span>
              {aiResult.quizMode === "adaptive18" ? (
                <button
                  type="button"
                  id="result-upgrade-minip-btn"
                  className="stat-upgrade-link"
                  onClick={onSwitchToMiniIp}
                >
                  {tc ? "切換 30 題 O*NET 標準" : "Try 30-Q O*NET Mode"}
                </button>
              ) : null}
            </div>

            {chartMode === "bars" ? (
              <div className="trait-bar-list">
                {aiResult.traitBreakdown.map((tb) => (
                  <div key={tb.key} className="trait-bar-row">
                    <div className="trait-bar-meta">
                      <span className="trait-bar-name">
                        <span style={{ color: ELEM_COLORS[tb.key], display: "inline-flex" }}>
                          <TcgElementCrest code={tb.key} size={15} />
                        </span>
                        <span>{tc ? RIASEC_SHORT_TC[tb.key] : RIASEC_SHORT_EN[tb.key]}</span>
                        {tb.isStrength ? (
                          <span className="trait-str-chip">{tc ? "強項" : "Strength"}</span>
                        ) : null}
                      </span>
                      <strong className="tnum" style={{ color: ELEM_COLORS[tb.key] }}>
                        {tb.rawScore}/{tb.maxRaw} ({tb.pct}%)
                      </strong>
                    </div>
                    <div className="trait-track">
                      <div
                        className="trait-fill"
                        style={{ width: `${tb.pct}%`, background: ELEM_COLORS[tb.key] }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="radar-wrap">
                <RiasecRadar id="quiz-result-radar" series={compareSeries} lang={lang} />
                <div className="radar-caption">
                  <span style={{ color: "var(--brand-primary)", fontWeight: 700 }}>
                    {tc ? "你的曲線" : "You"}
                  </span>{" "}
                  vs{" "}
                  <span style={{ color: "var(--elem-s)", fontWeight: 700 }}>
                    {tc ? activeMatch.card.title_tc : activeMatch.card.title_en}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Top 6 Collectible TCG Career Matches */}
          <div className="result-deck-section">
            <div className="result-deck-head">
              <div>
                <h2 className="mbti-section-title">
                  {tc ? "最適合你的 6 張職業卡牌" : "Your Top 6 Career Cards"}
                </h2>
                <span className="mbti-section-sub">
                  {tc
                    ? "點擊畫框翻看背面任務 · 點擊「詳情」查看薪酬與 DSE"
                    : "Tap card art to flip · Tap Details for pay & DSE routes"}
                </span>
              </div>
              <button
                type="button"
                id="report-copy-prompt-btn"
                className="pill-btn"
                onClick={copyPrompt}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied
                  ? tc
                    ? "已複製"
                    : "Copied"
                  : tc
                  ? "複製匿名 AI 提示"
                  : "Copy AI Prompt"}
              </button>
            </div>

            <div className="card-grid">
              {aiResult.topMatches.map((m) => (
                <CareerCard3D
                  key={m.card.slug}
                  card={m.card}
                  cardIndex={data.cards.findIndex((x) => x.slug === m.card.slug)}
                  totalCards={data.cards.length}
                  lang={lang}
                  electives={data.electives}
                  selectedElectives={quiz.electives}
                  isFlipped={flippedSlugs.has(m.card.slug)}
                  isSaved={savedSlugs.has(m.card.slug)}
                  isCompared={compareSlugs.includes(m.card.slug)}
                  matchObj={m}
                  showMatchExplain
                  isRadarFocused={activeMatch.card.slug === m.card.slug}
                  onFocusRadar={(slug) => {
                    setRadarTargetSlug(slug);
                    setChartMode("radar");
                  }}
                  onToggleFlip={onToggleFlip}
                  onToggleSave={onToggleSave}
                  onToggleCompare={onToggleCompare}
                  onOpenDetail={onOpenDetail}
                  onAskAi={(slug) => onOpenAdvisor(slug)}
                />
              ))}
            </div>
          </div>

          {/* Hidden Gem Card */}
          <div className="wildcard-box">
            <div>
              <span className="wildcard-eyebrow">
                {tc ? "2028 香港短缺潛力黑馬" : "2028 HK Shortage Hidden Gem"}
              </span>
              <h3 className="wildcard-title">
                {tc ? aiResult.wildcard.card.title_tc : aiResult.wildcard.card.title_en}{" "}
                <span className="tnum">({aiResult.wildcard.totalPct}%)</span>
              </h3>
              <p className="wildcard-sub">
                {tc ? aiResult.wildcard.card.hook_tc : aiResult.wildcard.card.hook_en} ·{" "}
                <strong className="tnum">
                  {fmtSigned(aiResult.wildcard.card.lwb.annual_pct, "%/yr")}
                </strong>
              </p>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onOpenDetail(aiResult.wildcard.card.slug)}
            >
              {tc ? "查看詳情" : "Inspect"}
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ==================== 2. WELCOMING LAUNCH SCREEN (Step 0) ====================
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
                ? `官方 30 題 O*NET Mini-IP + 視覺對決，以精準相關統計配對全部 ${data.cards.length} 張香港職業卡牌。`
                : `Official 30-item O*NET Mini-IP + visual tie-breakers matching all ${data.cards.length} HK career cards.`
              : tc
              ? `約 68 秒三階段精準羅盤：18 題香港現代興趣 + 2–5 場視覺二選一對決 + 密碼解碼，即時配對 ${data.cards.length} 張卡牌。`
              : `~68s 3-Stage Precision Compass: 18 modern HK interest sparks + 2–5 visual duels + live Code-Lock across ${data.cards.length} cards.`}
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
                  ? `直接瀏覽全部 ${data.cards.length} 張職業卡牌`
                  : `Or explore all ${data.cards.length} career cards`}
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

  // ==================== 3. GUIDED INTEREST-FIRST 3-STAGE QUESTIONNAIRE ====================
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
                      onClick={() => toggleStrengthTrait(k, false)}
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
