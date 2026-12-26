import { quietly, useDetails } from "../data/useCareers.ts";
import { LoadNotice } from "./LoadNotice.tsx";
import { Flourish, Harbour, Insignia } from "./CardInsignia";
import { useViews } from "./useViews.ts";
import { cardSkills, skillNames, verbs } from "../engine/pathways.ts";
import { useContext, type MouseEvent } from "react";
import { ui } from "../../lib/i18n";
import { CardMotion } from "../utils/useArtBackground";
import "./matchCards.css";
import { useCareerStage } from "./careerContext.ts";
import { interestLabels, skillLabel } from "../utils/cardCopy.ts";
import { creator, hollandCode, reprint } from "../utils/education.ts";
import { ReliefArt, type Depth } from "./ReliefArt.tsx";
import { tiltHandlers } from "../utils/tilt.ts";
import type { CSSProperties } from "react";
import { getArtProps, initialArtPack, usesStillArt, type ArtPack } from "../utils/layeredArt.ts";
import {

  Bookmark, Columns2,
  BookOpen, ChartNoAxesColumn, Layers, PanelsTopLeft, GraduationCap, MapPin, Zap,
  ClipboardCheck,
  Ear, Eye, Lightbulb, MessageCircle, PenLine, Radio, Puzzle, Wrench,
  Calculator, CodeXml, Handshake, FlaskConical, Network, Settings2, Timer, Users,
  type LucideIcon,
  Sparkles,
} from "lucide-react";
import type {
  CareerCard,
  ElectiveMeta,
  Lang,
  RiasecKey,
  ScoredCareer,
} from "../types/career.ts";
import { RIASEC_KEYS } from "../engine/quizDefaults.ts";
import {
  fmtCardNo,
  TCG_SUITS,
} from "../utils/format.ts";
import {
  TcgCheckIcon,
  TcgElementCrest,
} from "./TcgIcons.tsx";

const skillIcons: Record<string, LucideIcon> = {
  "Active Listening": Ear, "Reading Comprehension": BookOpen, Writing: PenLine,
  "Critical Thinking": Lightbulb, "Social Perceptiveness": Users,
  "Judgment and Decision Making": Network, Speaking: MessageCircle, Monitoring: Eye,
  Science: FlaskConical, "Operations Monitoring": Radio, Programming: CodeXml,
  Negotiation: Handshake, Instructing: GraduationCap, Coordination: Network,
  "Equipment Maintenance": Wrench, Troubleshooting: Puzzle, Mathematics: Calculator,
  "Quality Control Analysis": ClipboardCheck, Repairing: Wrench, "Active Learning": BookOpen,
  "Learning Strategies": GraduationCap, "Management of Personnel Resources": Users,
  "Time Management": Timer, "Complex Problem Solving": Puzzle, "Service Orientation": Handshake,
  "Systems Analysis": Network, "Operations Analysis": ChartNoAxesColumn, Persuasion: MessageCircle,
  "Operation and Control": Settings2, Installation: Wrench,
};

interface CareerCard3DProps {
  card: CareerCard;
  idSuffix?: string;
  nanoPlay?: boolean;
  depth?: Depth;
  artPack?: ArtPack;
  cardIndex?: number;
  totalCards?: number;
  lang: Lang;
  electives: ElectiveMeta[];
  selectedElectives: string[];
  isFlipped: boolean;
  isSaved: boolean;
  isCompared: boolean;
  matchObj?: ScoredCareer | null;
  onToggleFlip: (slug: string) => void;
  onToggleSave: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
  onOpenDetail: (slug: string) => void;
  onAskAi: (slug: string) => void;
}

function CardFaces({
  card,
  idSuffix = "",
  nanoPlay = false,
  depth = usesStillArt ? "framed" : 1,
  artPack = initialArtPack,
  cardIndex,
  totalCards = 923,
  lang,
  electives,
  selectedElectives,
  isFlipped,
  isSaved,
  isCompared,
  onToggleFlip,
  onToggleSave,
  onToggleCompare,
  onOpenDetail,
  onAskAi,
}: CareerCard3DProps) {
  const { form, skillFocus, postSchool } = useCareerStage();
  const tc = lang === "tc";
  const label = ui(lang);
  const parallax = useContext(CardMotion);
  const instanceId = card.slug + idSuffix;
  const art = getArtProps(card.art_key || card.slug, card.riasec_top3);
  const relief = Boolean(art.style && depth !== 1);
  const primaryTitle = tc ? card.title_tc : card.title_en;
  const secondaryTitle = tc ? card.title_en : card.title_tc;
  const hook = tc ? card.hook_tc : card.hook_en;
  const primaryR = (card.riasec_top3[0] as RiasecKey) || "I";
  const suit = TCG_SUITS[primaryR] || TCG_SUITS.I;
  const elecMap = new Map(electives.map((e) => [e.id, tc ? e.tc : e.en]));
  const skills = cardSkills(card);
  const shortSkills: Record<string,string> = {
    "Management of Personnel Resources": label("staffSkill"),
    "Judgment and Decision Making": label("decisionSkill"),
    "Quality Control Analysis": label("qualitySkill"),
  };
  const transferable = postSchool ? skillNames(card, skillFocus, tc).slice(0, 2) : [];
  const active = isFlipped || previewBacks;
  const { detailed, load, retry } = useDetails([card], active);
  const later = useViews(active);
  const local = later.value;
  const info = detailed?.[0];
  const quests = info ? (tc ? info.quests_tc : info.quests_en) : [];
  const triCodes = card.riasec_top3
    .slice(0, 3)
    .split("")
    .filter((k): k is RiasecKey => k in TCG_SUITS);
  const [outer = primaryR, middle = outer, inner = middle] = triCodes;
  const titleLength = card.title_en.length;
  const taskLength = quests.join("").length;
  // The HKDSE subjects share the reverse with the tasks. Longer subject
  // names may need an extra line even when the tasks themselves are short.
  const subjectLength = (postSchool ? transferable : card.dse.map(id => elecMap.get(id) || id)).join("").length;
  const longTasks = taskLength > (tc ? 113 : 250);
  const mediumTasks = taskLength >= (tc ? 86 : 150) || subjectLength > (tc ? 23 : 48);
  const frame = {
    "--frame-outer": `var(--hk-${TCG_SUITS[outer].cssSuit})`,
    "--frame-middle": `var(--hk-${TCG_SUITS[middle].cssSuit})`,
    "--frame-inner": `var(--hk-${TCG_SUITS[inner].cssSuit})`,
    "--tc-title-length": Math.max(1, card.title_tc.length),
  } as CSSProperties;
  const collectorNo = fmtCardNo(cardIndex ?? card.id - 1, totalCards);

  const flip = () => onToggleFlip(card.slug);
  const onFaceClick = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (event.defaultPrevented || target.closest("button, a, input, select, textarea, [role=button]")) return;
    const selection = window.getSelection();
    if (selection && !selection.isCollapsed && selection.anchorNode && event.currentTarget.contains(selection.anchorNode)) return;
    flip();
  };
  return (
    <article
      id={`career-card-${instanceId}`}
      className={`flip-scene tcg-card tcg-suit-${suit.cssSuit}`}
      lang={tc ? "zh-HK" : "en"}
      data-slug={card.slug}
      data-art-pack={relief ? artPack : undefined}
      data-depth={relief ? depth : undefined}
      data-still={usesStillArt && relief || undefined}
      data-parallax={parallax && relief || undefined}
      {...(relief && !usesStillArt ? tiltHandlers : {})}
      style={frame}
      data-suit={primaryR}
      data-title-size={titleLength > 75 ? "xl" : titleLength > 46 ? "long" : titleLength > 27 ? "medium" : titleLength > 18 ? "regular" : undefined}
      data-copy-size={hook.length >= (tc ? 21 : 70) ? "long" : undefined}
      data-caption={card.title_tc.length >= 9 || titleLength >= 32 ? "dense" : undefined}
      data-quest-size={longTasks ? "long" : mediumTasks ? "medium" : undefined}
      data-layered={art.style ? true : undefined}
    >
      {/* One keyboard action stays focused across both faces. Pointer users tap the face. */}
      <button type="button" id={`btn-flip-${instanceId}`} className="card-turn"
        aria-label={label(isFlipped ? "flipToFront" : "flipToBack", {title:primaryTitle})}
        onClick={flip} onKeyDown={e => {
          if (e.key === "Escape" && isFlipped) { e.preventDefault(); flip(); }
        }} />
      <div className={`flip-inner ${isFlipped ? "is-flipped" : ""}`}>
        {/* Card front */}
        <div className="flip-face flip-front tcg-shell" onClick={onFaceClick} inert={isFlipped}>
          <div className="tcg-plate">
            {/* Subtle collector foil shimmer layer */}
            <div className="tcg-foil-sheen" aria-hidden="true" />

            {/* Keep the entire 4:3 illustration clear of labels and controls. */}
            <div
              className="tcg-art-bezel"
              {...(parallax && relief ? tiltHandlers : {})}
            >
              <div className="tcg-art-window" data-riasec-art={art["data-riasec-art"]} style={art.style}>
                {relief ? (
                  <ReliefArt artKey={card.art_key || card.slug} src={art.src} title={primaryTitle} depth={depth} pack={artPack} nanoPlay={nanoPlay && !isFlipped} />
                ) : (
                  <img src={art.src} alt={primaryTitle} loading="lazy" width={800} height={600} />
                )}
                {!art.style && <div className="tcg-art-vignette" aria-hidden="true" />}
              </div>
            </div>

            <div className="tcg-readout">
              <header className="tcg-nameplate">
                <div className="tcg-title-stack">
                  <h3 className="tcg-card-name" title={tc ? card.title_tc : card.title_en}>{primaryTitle}</h3>
                  <span className="tcg-card-sub" lang={tc ? "en" : "zh-HK"} title={tc ? card.title_en : card.title_tc}>
                    {secondaryTitle}
                  </span>
                </div>
                <Insignia code={primaryR} />
              </header>
              <div className="tcg-textbox">
                <p className="tcg-lore-hook" title={hook}><span>{hook}</span></p>

                <div className="tcg-interests" data-reference={card.urls.onet}>
                  <div className="tcg-code-label"><Flourish />{hollandCode[lang]}</div>
                  <ol className="tcg-interest-list" aria-label={`${hollandCode[lang]} · ${card.riasec_top3}`}>
                    {triCodes.map(k => (
                      <li key={k} className={`tcg-pip-${k.toLowerCase()}`} title={verbs[k][lang]}>
                        <span className={`tcg-mana-pip tcg-pip-${k.toLowerCase()}`}>{k}</span>
                        <span>{interestLabels[k][lang]}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="tcg-ability-list" role="group" aria-label={label("skillsScale")} data-reference={card.urls.onet}>
                  {!skills.length && (
                    <div className="tcg-skill-prompt">
                      {tc ? "做這份工作，你會用到哪些技能？" : "Which skills would you use here?"}
                      <small>{tc ? "O*NET 暫未提供這個職業的技能評分。" : "O*NET has no skill ratings for this occupation."}</small>
                    </div>
                  )}
                  {skills.slice(0, 2).map((sk) => {
                    const Skill = skillIcons[sk.name] ?? Zap;
                    const pct = Math.min(100, Math.round((sk.score / 5) * 100));
                    return (
                      <div key={sk.name} className="tcg-ability-row" data-skill={sk.name}>
                        <span className="tcg-ability-name">
                          <Skill className="quest-skill-icon" aria-hidden="true" />
                          <span title={skillLabel(sk.name, tc)} aria-label={skillLabel(sk.name, tc)}>
                            {tc ? skillLabel(sk.name,true) : shortSkills[sk.name] || sk.name}
                          </span>
                        </span>
                        <span className="tcg-ability-gauge" title={tc ? "美國 O*NET 技能重要程度（1 至 5 分）" : "US O*NET skill importance, 1 to 5"}>
                          <span className="tcg-gauge-track">
                            <span className="tcg-gauge-fill" style={{ width: `${pct}%` }} />
                          </span>
                          <strong>{sk.score.toFixed(1)}<small>/5</small></strong>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="card-imprint" aria-hidden="true"><span>{collectorNo}</span><span>{creator[lang]}</span></div>
        </div>

        {/* Card back */}
        <div className="flip-face flip-back tcg-shell tcg-shell-back" onClick={onFaceClick} inert={!isFlipped}>
          <div className="tcg-plate tcg-plate-back">
            <div className="tcg-back-ornament" aria-hidden="true" />

            <header className="tcg-nameplate">
              <Insignia code={primaryR} />
              <div className="tcg-crest-medallion">
                <TcgElementCrest code={primaryR} size={17} />
              </div>
              <div className="tcg-title-stack">
                <h3 className="tcg-card-name">{primaryTitle}</h3>
                <span className="tcg-card-sub">
                  {card.riasec_top3} · O*NET 31.1
                </span>
              </div>
            </header>

            <div className="tcg-back-scroll">
              <div className="tcg-back-panel quest-work">
                <span className="tcg-back-label">
                  <ClipboardCheck aria-hidden="true" />{tc ? "工作例子" : "Example tasks"}
                </span>
                {!info ? (isFlipped && <LoadNotice lang={lang} load={load} onRetry={retry} />) :
                <ul className="tcg-quest-list">
                  {!quests.length && <li><span className="tcg-step">i</span><span>{tc ? "未有活動評分。可在詳情查閱美國職業描述。" : "No activity ratings. See the US role description in Details."}</span></li>}
                  {quests.map((q, i) => (
                    <li key={q}>
                      <span className="tcg-step" aria-hidden="true">{i + 1}</span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>}
              </div>

              <div className="tcg-back-panel quest-profile">
                <span className="tcg-back-label">
                  <ChartNoAxesColumn aria-hidden="true" />{hollandCode[lang]} <small>{tc ? "1–7 分" : "1–7"}</small>
                </span>
                <div className="tcg-riasec-hex-row">
                  {RIASEC_KEYS.map((k) => (
                    <div key={k} className={`tcg-hex-cell tcg-pip-${k.toLowerCase()}`} title={interestLabels[k][lang]}>
                      <span className="quest-graph" aria-hidden="true">
                        <span style={{ width: `${card.riasec[k] / 7 * 100}%` }} />
                      </span>
                      <span className={`tcg-hex-letter tcg-pip-${k.toLowerCase()}`}>
                        {k}
                      </span>
                      <span className="tcg-interest-name">{interestLabels[k][lang]}</span>
                      <strong>{card.riasec[k].toFixed(1)}</strong>
                    </div>
                  ))}
                </div>
              </div>

              <div className="tcg-back-panel quest-study">
                <span className="tcg-back-label">
                  {postSchool ? <Layers aria-hidden="true" /> : <GraduationCap aria-hidden="true" />}
                  {postSchool
                    ? form === "university" ? tc ? "實習可練習的技能" : "Skills to practise" : tc ? "可轉移技能" : "Transferable skills"
                    : tc ? "可探索的科目（非入學要求）" : "Subject ideas · optional"}
                </span>
                <div className="tcg-rune-list">
                  {!(postSchool ? transferable : card.dse).length && <span className="hk-missing">{tc ? "未有足夠資料作配對。" : "No suggestion from the available ratings."}</span>}
                  {postSchool ? transferable.map(skill => (
                    <span key={skill} className="tcg-rune">{skill}</span>
                  )) : card.dse.map((id) => {
                    const hit = selectedElectives.includes(id);
                    return (
                      <span key={id} className={`tcg-rune ${hit ? "is-hit" : ""}`}>
                        {hit ? <TcgCheckIcon size={10} /> : null}
                        <span>{elecMap.get(id) || id}</span>
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="tcg-back-panel tcg-local">
                <span className="tcg-back-label">
                  {card.hk.family ? <><Harbour /><MapPin aria-hidden="true" /></> : <BookOpen aria-hidden="true" />}
                  {card.hk.family ? tc ? "香港參考資料" : "Hong Kong context" : tc ? "職業資料來源" : "Reference sources"}
                </span>
                {local ? <>
                  <local.LocalHighlight card={card} lang={lang} />
                  <local.GroupReference card={card} lang={lang} />
                </> : active && <LoadNotice lang={lang} load={later} onRetry={() => quietly(later.load())} />}
              </div>
            </div>

          </div>
          <div className="card-imprint" aria-hidden="true">
            <span>{collectorNo}<br/>SOC {card.soc}</span>
            <span>{creator[lang]}<br/>{reprint[lang]}</span>
          </div>
        </div>
      </div>
      <footer className="tcg-collector-rim card-actions">
        <span className="serial-number" aria-label={collectorNo} title={collectorNo}>
          <span>HKHC</span> <b>{String(card.id).padStart(3,"0")}</b>
        </span>
        <button type="button" id={`btn-save-${instanceId}`} aria-pressed={isSaved}
          title={label(isSaved?"unsave":"save")} onClick={() => onToggleSave(card.slug)}>
          <Bookmark fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
          <span>{label("save")}</span>
        </button>
        <button type="button" id={`btn-compare-${instanceId}`} aria-pressed={isCompared}
          title={label(isCompared?"dropCompare":"addCompare")} onClick={() => onToggleCompare(card.slug)}>
          <Columns2 aria-hidden="true" /><span>{label("compare")}</span>
        </button>
        <button type="button" id={`btn-askai-${instanceId}`} aria-haspopup="dialog" onClick={() => onAskAi(card.slug)}>
          <Sparkles aria-hidden="true" /><span>{label("askCard")}</span>
        </button>
        <button type="button" id={`btn-detail-${instanceId}`} aria-haspopup="dialog" onClick={() => onOpenDetail(card.slug)}>
          <PanelsTopLeft aria-hidden="true" /><span>{label("details")}</span>
        </button>
      </footer>
    </article>
  );
}

// Keep the rank visible whichever way the card is turned. In the long report,
// distant cards retain their title and exact dimensions while their two faces
// are outside the render window.
// A short classroom pack can include both sides for immediate printing.
const previewBacks = new URLSearchParams(window.location.search).has("cards");

export function CareerCard3D(props: CareerCard3DProps & { deferFaces?: boolean }) {
  const { matchObj, lang, card, deferFaces } = props;
  const face = <CardFaces {...props} />;
  if (!matchObj) return face;
  const tc = lang === "tc";
  const primaryTitle = tc ? card.title_tc : card.title_en;
  return (
    <div className="matched-card" data-rank={matchObj.rank}>
      <div className="match-banner" aria-label={`${primaryTitle} · ${ui(lang)("similarity")} ${matchObj.totalPct}%`}>
        <span className="match-rank tnum">{ui(lang)("prefRank",{n:String(matchObj.rank)})}</span>
        <span className="match-meter" aria-hidden="true"><span style={{ width: matchObj.totalPct + "%" }} /></span>
        <span className="match-value"><strong className="tnum">{matchObj.totalPct}%</strong>{ui(lang)("similarity")}</span>
      </div>
      {deferFaces ? (
        <article className="deferred-card" data-slug={card.slug}>
          <span tabIndex={0}>{primaryTitle}</span>
        </article>
      ) : face}
    </div>
  );
}
