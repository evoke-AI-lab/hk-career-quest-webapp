import { useState } from "react";
import {
  AlertTriangle,
  Award,
  Check,
  Copy,
  Layers,
  Lock,
  RotateCcw,
  Sparkles,
  Swords,
  Zap,
} from "lucide-react";
import type {
  AIAnalysisResult,
  CareerDataset,
  Lang,
  QuizInput,
  RiasecKey,
} from "../types/career.ts";
import { DUEL_SCENARIOS, RIASEC_KEYS } from "../engine/aiEngine.ts";
import { ELEM_COLORS, fmtSigned, getCardArtSrc, TCG_SUITS } from "../utils/format.ts";
import { RIASEC_PLAIN_EN, RIASEC_PLAIN_TC, RIASEC_SHORT_EN, RIASEC_SHORT_TC } from "../utils/riasec.ts";
import { CareerCard3D } from "./CareerCard3D.tsx";
import { RiasecRadar } from "./RiasecRadar.tsx";
import { TcgElementCrest } from "./TcgIcons.tsx";

interface QuizResultProps {
  data: CareerDataset;
  lang: Lang;
  quiz: QuizInput;
  aiResult: AIAnalysisResult;
  flippedSlugs: Set<string>;
  savedSlugs: Set<string>;
  compareSlugs: string[];
  onQuickUpdateAndAnalyze: (next: QuizInput) => void;
  onWipeSession: () => void;
  onSwitchToMiniIp: () => void;
  onToggleFlip: (slug: string) => void;
  onToggleSave: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
  onOpenDetail: (slug: string) => void;
  onOpenAdvisor: (focusSlug?: string) => void;
  onBrowseRanked: () => void;
}

/** The result of the test: the profile, the Code-Lock check and the best matching careers. */
export function QuizResult({
  data,
  lang,
  quiz,
  aiResult,
  flippedSlugs,
  savedSlugs,
  compareSlugs,
  onQuickUpdateAndAnalyze,
  onWipeSession,
  onSwitchToMiniIp,
  onToggleFlip,
  onToggleSave,
  onToggleCompare,
  onOpenDetail,
  onOpenAdvisor,
  onBrowseRanked,
}: QuizResultProps) {
  const [radarTargetSlug, setRadarTargetSlug] = useState<string | null>(null);
  const [chartMode, setChartMode] = useState<"bars" | "radar">("bars");
  const [copied, setCopied] = useState(false);

  const tc = lang === "tc";

  const toggleStrengthTrait = (k: RiasecKey) => {
    const cur = quiz.strengthTraits || [];
    const nextTraits = cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k];
    onQuickUpdateAndAnalyze({ ...quiz, strengthTraits: nextTraits });
  };

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(aiResult.externalPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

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
                    onClick={() => toggleStrengthTrait(tb.key)}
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
