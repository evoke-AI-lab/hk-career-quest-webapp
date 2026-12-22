import {
  ArrowLeftRight,
  Bookmark,
  ChevronRight,
  Radar,
  RotateCw,
  Sparkles,
} from "lucide-react";
import type {
  ElectiveMeta,
  Lang,
  ListedCard,
  NlpLabel,
  RiasecKey,
  ScoredCareer,
} from "../types/career.ts";
import { useDetails } from "../data/useCareers.ts";
import { RIASEC_KEYS } from "../engine/aiEngine.ts";
import {
  ELEM_COLORS,
  fmtCardNo,
  fmtSigned,
  getCardArtSrc,
  getRarityTier,
  TCG_SUITS,
} from "../utils/format.ts";
import { LoadNotice } from "./LoadNotice.tsx";
import {
  TcgCheckIcon,
  TcgCoinIcon,
  TcgDemandBoltIcon,
  TcgDiamondPip,
  TcgElementCrest,
  TcgRarityGems,
  TcgShieldIcon,
  TcgTrendIcon,
} from "./TcgIcons.tsx";

interface CareerCard3DProps {
  card: ListedCard;
  cardIndex?: number;
  totalCards?: number;
  lang: Lang;
  electives: ElectiveMeta[];
  selectedElectives: string[];
  isFlipped: boolean;
  isSaved: boolean;
  isCompared: boolean;
  matchObj?: ScoredCareer | null;
  showMatchExplain?: boolean;
  searchMatchedLabels?: NlpLabel[];
  isRadarFocused?: boolean;
  onToggleFlip: (slug: string) => void;
  onToggleSave: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
  onOpenDetail: (slug: string) => void;
  onAskAi: (slug: string) => void;
  onFocusRadar?: (slug: string) => void;
}

export function CareerCard3D({
  card,
  cardIndex,
  totalCards = 923,
  lang,
  electives,
  selectedElectives,
  isFlipped,
  isSaved,
  isCompared,
  matchObj,
  showMatchExplain,
  searchMatchedLabels,
  isRadarFocused,
  onToggleFlip,
  onToggleSave,
  onToggleCompare,
  onOpenDetail,
  onAskAi,
  onFocusRadar,
}: CareerCard3DProps) {
  const primaryTitle = lang === "tc" ? card.title_tc : card.title_en;
  const secondaryTitle = lang === "tc" ? card.title_en : card.title_tc;
  const hook = lang === "tc" ? card.hook_tc : card.hook_en;
  const primaryR = (card.riasec_top3[0] as RiasecKey) || "I";
  const suit = TCG_SUITS[primaryR] || TCG_SUITS.I;
  const rarity = getRarityTier(card.hkqf);
  const elecMap = new Map(electives.map((e) => [e.id, lang === "tc" ? e.tc : e.en]));
  // The back of a card needs its details, but only once it is turned over.
  const { detailed, state: detailsState, retry } = useDetails(isFlipped ? [card] : []);
  const details = detailed?.[0];
  const triCodes = card.riasec_top3
    .slice(0, 3)
    .split("")
    .filter((k): k is RiasecKey => k in TCG_SUITS);
  const collectorNo = cardIndex !== undefined ? fmtCardNo(cardIndex, totalCards) : `SOC ${card.soc}`;

  return (
    <article
      id={`career-card-${card.slug}`}
      className={`flip-scene tcg-card tcg-suit-${suit.cssSuit} tcg-rarity-${rarity.code}`}
      data-slug={card.slug}
      data-suit={primaryR}
    >
      <div className={`flip-inner ${isFlipped ? "is-flipped" : ""}`}>
        {/* ================= FRONT FACE — AUTHENTIC COLLECTIBLE TCG CARD ================= */}
        <div className="flip-face flip-front tcg-shell">
          <div className="tcg-plate">
            {/* Subtle collector foil shimmer layer */}
            <div className="tcg-foil-sheen" aria-hidden="true" />

            {/* ZONE 1: TCG TOP NAMEPLATE BAR */}
            <header className="tcg-nameplate">
              <div className="tcg-crest-medallion" title={`${suit.suitEn} (${primaryR})`}>
                <TcgElementCrest code={primaryR} size={17} />
              </div>

              <div className="tcg-title-stack">
                <h3 className="tcg-card-name" title={primaryTitle}>
                  {primaryTitle}
                </h3>
                <span className="tcg-card-sub" title={secondaryTitle}>
                  {secondaryTitle}
                </span>
              </div>

              <div className="tcg-mana-corner">
                {matchObj ? (
                  <span
                    className="tcg-affinity-seal tnum"
                    title={lang === "tc" ? "AI 配對契合度" : "AI Match Affinity"}
                  >
                    {matchObj.totalPct}%
                  </span>
                ) : (
                  <span
                    className="tcg-mana-pips"
                    title={`RIASEC ${card.riasec_top3}`}
                    aria-label={`RIASEC ${card.riasec_top3}`}
                  >
                    {triCodes.map((k, idx) => (
                      <span
                        key={`${k}-${idx}`}
                        className={`tcg-mana-pip tcg-pip-${k.toLowerCase()}`}
                      >
                        {k}
                      </span>
                    ))}
                  </span>
                )}
              </div>
            </header>

            {/* ZONE 2: SACRED RECESSED 4:3 ARTWORK FRAME (100% UNOBSTRUCTED) */}
            <div
              className="tcg-art-bezel"
              role="button"
              tabIndex={0}
              aria-label={
                lang === "tc"
                  ? `翻開 ${primaryTitle} 卡背`
                  : `Flip ${primaryTitle} card to view quests and stats`
              }
              onClick={() => onToggleFlip(card.slug)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggleFlip(card.slug);
                }
              }}
            >
              <div className="tcg-art-window">
                <img
                  src={getCardArtSrc(card.art_key || card.slug)}
                  alt={primaryTitle}
                  loading="lazy"
                  width={800}
                  height={600}
                />
                <div className="tcg-art-vignette" aria-hidden="true" />
              </div>
            </div>

            {/* ZONE 3: ICONIC TCG TYPE-LINE BAR & INTEGRATED SVG MICRO-TOOLS */}
            <div className="tcg-typeline">
              <div className="tcg-type-meta">
                <span className="tcg-type-code tnum">{card.riasec_top3}</span>
                <span className="tcg-type-sep" aria-hidden="true" />
                <TcgRarityGems level={card.hkqf} size={10} />
                <span className="tcg-qf-tag tnum">QF{card.hkqf}</span>
                {card.lwb.shortage ? (
                  <span
                    className="tcg-shortage-seal"
                    title={lang === "tc" ? "2028 人力短缺產業" : "2028 HK Shortage Sector"}
                  >
                    <TcgDemandBoltIcon size={10} />
                    <span>{lang === "tc" ? "短缺" : "HOT"}</span>
                  </span>
                ) : null}
              </div>

              <div className="tcg-bar-tools">
                <button
                  type="button"
                  id={`btn-flip-front-${card.slug}`}
                  className="tcg-tool-btn"
                  title={lang === "tc" ? "翻轉卡牌" : "Flip Card"}
                  aria-label={lang === "tc" ? "翻轉卡牌" : "Flip Card"}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFlip(card.slug);
                  }}
                >
                  <RotateCw size={12} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  id={`btn-save-${card.slug}`}
                  className={`tcg-tool-btn ${isSaved ? "active-save" : ""}`}
                  title={lang === "tc" ? "收藏到牌組" : "Save to Deck"}
                  aria-label={lang === "tc" ? "收藏到牌組" : "Save to Deck"}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSave(card.slug);
                  }}
                >
                  <Bookmark size={12} fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  id={`btn-compare-${card.slug}`}
                  className={`tcg-tool-btn ${isCompared ? "active-cmp" : ""}`}
                  title={lang === "tc" ? "加入對比 (最多3張)" : "Add to Compare (max 3)"}
                  aria-label={lang === "tc" ? "加入對比" : "Add to Compare"}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleCompare(card.slug);
                  }}
                >
                  <ArrowLeftRight size={12} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* ZONE 4: RECESSED RULES / ABILITY PARCHMENT BOX */}
            <div className="tcg-textbox" onClick={() => onToggleFlip(card.slug)}>
              <p className={`tcg-lore-hook ${hook === undefined ? "is-loading" : ""}`}>{hook}</p>

              <div className="tcg-ornament-rule" aria-hidden="true">
                <span />
                <TcgDiamondPip size={7} />
                <span />
              </div>

              {/* Signature Abilities styled like TCG Card Moves */}
              <div className="tcg-ability-list">
                {card.skills.slice(0, 2).map((sk) => {
                  const pct = Math.min(100, Math.round((sk.score / 5) * 100));
                  return (
                    <div key={sk.name} className="tcg-ability-row">
                      <span className="tcg-ability-name">
                        <TcgDiamondPip size={6} className="tcg-ability-pip" />
                        <span>{sk.name}</span>
                      </span>
                      <span className="tcg-ability-gauge">
                        <span className="tcg-gauge-track">
                          <span className="tcg-gauge-fill" style={{ width: `${pct}%` }} />
                        </span>
                        <strong className="tnum">{sk.score.toFixed(1)}</strong>
                      </span>
                    </div>
                  );
                })}
              </div>

              {searchMatchedLabels && searchMatchedLabels.length > 0 ? (
                <div className="token-row" style={{ marginTop: 4 }}>
                  {searchMatchedLabels.slice(0, 2).map((lbl) => (
                    <span key={lbl.id} className="token-pos">
                      + {lang === "tc" ? lbl.tc : lbl.en}
                    </span>
                  ))}
                </div>
              ) : null}

              {showMatchExplain && matchObj ? (
                <div className="tcg-ai-callout">
                  <div className="tcg-ai-callout-top">
                    <span className="tcg-ai-tag-group">
                      <span className={`fit-tier-tag is-${matchObj.fitTier.toLowerCase()}`}>
                        {matchObj.fitTier === "Best"
                          ? lang === "tc"
                            ? "O*NET 最佳"
                            : "Best Fit"
                          : matchObj.fitTier === "Good"
                          ? lang === "tc"
                            ? "O*NET 良好"
                            : "Good Fit"
                          : matchObj.fitTier === "Okay"
                          ? lang === "tc"
                            ? "O*NET 參考"
                            : "Okay Fit"
                          : lang === "tc"
                          ? "探索"
                          : "Explore"}
                      </span>
                      {matchObj.competenceTag === "sweet_spot" ? (
                        <span className="comp-tag is-sweet">
                          {lang === "tc" ? "優勢契合" : "Sweet Spot"}
                        </span>
                      ) : matchObj.competenceTag === "growth_path" ? (
                        <span className="comp-tag is-growth">
                          {lang === "tc" ? "潛力成長" : "Growth Path"}
                        </span>
                      ) : null}
                    </span>
                    <span className="tnum tcg-ai-r">r={matchObj.pearsonR.toFixed(2)}</span>
                  </div>
                  <div>{lang === "tc" ? matchObj.aiNotes.whyTc : matchObj.aiNotes.whyEn}</div>
                </div>
              ) : null}

              {/* ZONE 5: ENGRAVED TCG STAT PLAQUE (PAY / TREND / AI SHIELD) */}
              <div className="tcg-stat-ribbon">
                <div className="tcg-stat-cell">
                  <span className="tcg-stat-lbl">
                    <TcgCoinIcon size={11} />
                    {lang === "tc" ? "月入" : "PAY"}
                  </span>
                  <strong className="tnum">HKD {(card.csd.med_hkd / 1000).toFixed(1)}k</strong>
                </div>
                <div className="tcg-stat-cell">
                  <span className="tcg-stat-lbl">
                    <TcgTrendIcon size={11} />
                    {lang === "tc" ? "2028" : "2028"}
                  </span>
                  <strong className={`tnum ${(card.lwb.annual_pct ?? 0) > 0 ? "is-up" : ""}`}>
                    {fmtSigned(card.lwb.annual_pct, "%")}
                  </strong>
                </div>
                <div className="tcg-stat-cell">
                  <span className="tcg-stat-lbl">
                    <TcgShieldIcon size={11} />
                    {lang === "tc" ? "AI抗代" : "AI"}
                  </span>
                  <strong>{card.ai_tier}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* COLLECTOR FOOTER RIM (DARK OUTER BORDER STRIP) */}
          <footer className="tcg-collector-rim">
            <span className="tcg-collector-id tnum">
              {collectorNo} · {suit.suitEn}
            </span>
            <div className="tcg-rim-actions">
              {onFocusRadar ? (
                <button
                  type="button"
                  className={`tcg-rim-btn ${isRadarFocused ? "is-active" : ""}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onFocusRadar(card.slug);
                  }}
                >
                  <Radar size={11} aria-hidden="true" />
                  <span>{lang === "tc" ? "雷達" : "Radar"}</span>
                </button>
              ) : null}
              <button
                type="button"
                id={`btn-detail-front-${card.slug}`}
                className="tcg-rim-btn tcg-rim-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenDetail(card.slug);
                }}
              >
                <span>{lang === "tc" ? "詳情" : "Details"}</span>
                <ChevronRight size={12} aria-hidden="true" />
              </button>
            </div>
          </footer>
        </div>

        {/* ================= BACK FACE — COLLECTOR DOSSIER REVERSE ================= */}
        <div className="flip-face flip-back tcg-shell tcg-shell-back">
          <div className="tcg-plate tcg-plate-back">
            <div className="tcg-back-ornament" aria-hidden="true" />

            <header className="tcg-nameplate">
              <div className="tcg-crest-medallion">
                <TcgElementCrest code={primaryR} size={17} />
              </div>
              <div className="tcg-title-stack">
                <h3 className="tcg-card-name">{primaryTitle}</h3>
                <span className="tcg-card-sub">
                  {card.riasec_top3} · {lang === "tc" ? rarity.tc : rarity.en} ·{" "}
                  {lang === "tc" ? card.ugc.cat_tc : card.ugc.cat_en}
                </span>
              </div>
              <button
                type="button"
                id={`btn-flip-back-${card.slug}`}
                className="tcg-tool-btn tcg-tool-wide"
                aria-label={lang === "tc" ? "翻回正面" : "Flip back to front"}
                onClick={() => onToggleFlip(card.slug)}
              >
                <RotateCw size={12} aria-hidden="true" />
                <span>{lang === "tc" ? "正面" : "Front"}</span>
              </button>
            </header>

            <div className="tcg-back-scroll">
              <div className="tcg-back-panel">
                <span className="tcg-back-label">
                  {lang === "tc" ? "一日工作微任務" : "Active Role Quests"}
                </span>
                {details ? (
                  <ul className="tcg-quest-list">
                    {(lang === "tc" ? details.quests_tc : details.quests_en).map((q) => (
                      <li key={q}>
                        <TcgDiamondPip size={6} className="tcg-quest-pip" />
                        <span>{q}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  isFlipped && <LoadNotice lang={lang} state={detailsState} onRetry={retry} />
                )}
              </div>

              <div className="tcg-back-panel">
                <span className="tcg-back-label">O*NET 31.1 RIASEC (1.0–7.0)</span>
                <div className="tcg-riasec-hex-row">
                  {RIASEC_KEYS.map((k) => (
                    <div key={k} className="tcg-hex-cell">
                      <span style={{ color: ELEM_COLORS[k] }} className="tcg-hex-crest">
                        <TcgElementCrest code={k} size={13} />
                      </span>
                      <span className="tcg-hex-letter" style={{ color: ELEM_COLORS[k] }}>
                        {k}
                      </span>
                      <strong className="tnum">{card.riasec[k].toFixed(1)}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="tcg-back-panel">
                <span className="tcg-back-label">
                  {lang === "tc" ? "HKDSE 選修符文與畢業起薪" : "HKDSE Runes & UGC Starting Pay"}
                </span>
                <div className="tcg-rune-list">
                  {card.dse.map((id) => {
                    const hit = selectedElectives.includes(id);
                    return (
                      <span key={id} className={`tcg-rune ${hit ? "is-hit" : ""}`}>
                        {hit ? <TcgCheckIcon size={10} /> : null}
                        <span>{elecMap.get(id) || id}</span>
                      </span>
                    );
                  })}
                </div>
                <div className="tcg-ugc-line tnum">
                  {lang === "tc" ? "UGC 學士初薪平均：" : "UGC Undergrad Avg:"} HKD{" "}
                  {card.ugc.deg_mo_hkd.toLocaleString()}/mo ({card.ugc.year})
                </div>
              </div>
            </div>

            <div className="tcg-back-footer-actions">
              <button
                type="button"
                id={`btn-detail-back-${card.slug}`}
                className="btn-primary tcg-back-btn"
                onClick={() => onOpenDetail(card.slug)}
              >
                <span>{lang === "tc" ? "5頁完整檔案" : "Full Dossier"}</span>
                <ChevronRight size={13} aria-hidden="true" />
              </button>
              <button
                type="button"
                id={`btn-askai-back-${card.slug}`}
                className="btn-secondary tcg-back-btn"
                onClick={() => onAskAi(card.slug)}
              >
                <Sparkles size={13} aria-hidden="true" />
                <span>{lang === "tc" ? "問 AI" : "Ask AI"}</span>
              </button>
              <button
                type="button"
                id={`btn-compare-back-${card.slug}`}
                className={`tcg-tool-btn tcg-back-cmp ${isCompared ? "active-cmp" : ""}`}
                onClick={() => onToggleCompare(card.slug)}
                title={lang === "tc" ? "對比" : "Compare"}
                aria-label={lang === "tc" ? "對比" : "Compare"}
              >
                <ArrowLeftRight size={13} aria-hidden="true" />
              </button>
            </div>
          </div>

          <footer className="tcg-collector-rim">
            <span className="tcg-collector-id tnum">
              {collectorNo} · O*NET {card.soc}
            </span>
            <span className="tcg-collector-id">{lang === "tc" ? "香港生涯探索牌組" : "HK CAREER TCG"}</span>
          </footer>
        </div>
      </div>
    </article>
  );
}
