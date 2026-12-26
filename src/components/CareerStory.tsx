import { Catchphrase, ProfileCharacters } from "./InterestProfile.tsx";
import { charactersFor } from "../engine/interestNames.ts";
import { openMessage } from "../utils/profileMessage.ts";
import { ui } from "../../lib/i18n";
import { useEffect, useRef, type CSSProperties } from "react";
import { Bookmark } from "lucide-react";
import { DUEL_SCENARIOS, RIASEC_KEYS } from "../engine/aiEngine.ts";
import { cardSkills, careerStep, explorationPicks, skillFit } from "../engine/pathways.ts";
import { interestLabels, skillLabel } from "../utils/cardCopy.ts";
import { getArtProps } from "../utils/layeredArt.ts";
import { storyTitle } from "../utils/storyTitles.ts";
import { hollandCode } from "../utils/education.ts";
import type { AIAnalysisResult, Lang, RiasecKey, ScoredCareer } from "../types/career.ts";
import type { QuizCompassProps } from "./QuizCompass.tsx";
import "./careerStory.css";

export type ReportProps = QuizCompassProps & {
  aiResult: AIAnalysisResult;
  discoveries: ReturnType<typeof explorationPicks>;
};

import { STORY_LENGTH } from "../utils/storyTitles.ts";

const leadLines: Record<RiasecKey, Record<Lang, string>> = {
  R: { en: "You want to get your hands on it.", tc: "你喜歡親手試，親手做。" },
  I: { en: "You want to know why.", tc: "你喜歡追問『為甚麼』。" },
  A: { en: "You see what could be.", tc: "你想把靈感變成作品。" },
  S: { en: "You enjoy helping others.", tc: "你喜歡幫助別人。" },
  E: { en: "You like getting people involved.", tc: "你喜歡號召大家，一起行動。" },
  C: { en: "You find order in the details.", tc: "你喜歡把事情整理得井井有條。" },
};

const sparks: Record<RiasecKey, Record<Lang, string>> = {
  R: { en: "making something work", tc: "動手製作" },
  I: { en: "finding answers", tc: "追尋答案" },
  A: { en: "creating something new", tc: "發揮創意" },
  S: { en: "supporting others", tc: "支援別人" },
  E: { en: "taking the lead", tc: "帶領團隊" },
  C: { en: "keeping track of details", tc: "整理細節" },
};

// Use the role's own skills and the learner's choices, including when there is no strong lead.
function matchLine(match: ScoredCareer, props: ReportProps) {
  const { quiz, lang, aiResult } = props;
  const tc = lang === "tc";
  const { card } = match;
  const area = skillFit(card, quiz.skillFocus ?? []).matched[0];
  if (area) return tc
    ? `這份工作會用到「${skillLabel(area, true)}」，跟你想運用的技能相符。`
    : `Your skill preferences line up with this role, especially ${area.toLowerCase()}.`;
  const overlap = aiResult.traitBreakdown.slice(0, 3).find(t => card.riasec_top3.includes(t.key));
  const skill = cardSkills(card)[0]?.name;
  if (!skill || (overlap && aiResult.validity.status === "valid")) {
    return (tc ? card.hook_tc : card.hook_en).replace(/\n/g, "");
  }
  return tc ? `這份工作會用到「${skillLabel(skill, true)}」。你會想經常運用這項技能嗎？`
    : `This role involves ${skill.toLowerCase()}. Would you enjoy using that skill regularly?`;
}

function StoryArtwork({ art, codes, lang, page, characters }: {
  art: string; codes: RiasecKey[]; lang: Lang; page: number; characters: ReturnType<typeof charactersFor>;
}) {
  const fan = page === 1;
  if (fan && characters.length) {
    return <div className="story-artwork story-portrait">
      <ProfileCharacters items={characters} lang={lang}/>
      {characters.length === 1 && <div className="story-interests">
        {codes.map(key => <span key={key}>
          <b className="interest-coin" data-letter={key} style={{ "--ink": `var(--hk-${key.toLowerCase()})` } as CSSProperties}>{key}</b>
          {interestLabels[key][lang]}
        </span>)}
      </div>}
    </div>;
  }
  return (
    <div className="story-artwork" aria-hidden={!fan}>
      <svg viewBox="0 0 500 500" aria-hidden="true" className="story-rhythm">
        {Array.from({ length: 12 }, (_, i) => (
          <ellipse key={i} cx="250" cy="250" rx={225 - i * 5} ry={188 - i * 11} transform={`rotate(${i * 7 + page * 27} 250 250)`} />
        ))}
      </svg>
      {fan ? (
        <div className={"story-fan" + (codes.length > 3 ? " story-six" : "")}>
          {codes.map(key => (
            <span key={key} className="story-letter" style={{ "--ink": `var(--hk-${key.toLowerCase()})` } as CSSProperties}>
              <b data-letter={key}>{key}</b><small>{interestLabels[key][lang]}</small>
            </span>
          ))}
        </div>
      ) : (
        <div className="story-cutout">
          <img key={art} src={getArtProps(art).src} width={800} height={600} alt="" draggable={false} fetchPriority="high" />
        </div>
      )}
      <svg className="story-asterisk" viewBox="0 0 100 100" aria-hidden="true">
        {Array.from({ length: 6 }, (_, i) => <path key={i} d="M 50 0 V 100" stroke="currentColor" strokeWidth="13" transform={`rotate(${i * 30} 50 50)`} />)}
      </svg>
    </div>
  );
}

export function CareerStory(props: ReportProps) {
  const { aiResult: result, lang, storyPage: page, onStoryPage, quiz, discoveries, isSample } = props;
  const tc = lang === "tc";
  const last = page === STORY_LENGTH - 1;
  const top = result.traitBreakdown[0];
  const flat = result.validity.status === "flat";
  const close = result.validity.status === "low_diff";
  const tiedLeaders = result.traitBreakdown.filter(t => top.posterior - t.posterior < .06);
  const codes = flat ? RIASEC_KEYS : result.archetype.topCode.split("") as RiasecKey[];
  const characters = charactersFor(result.archetype);
  const lead = result.allScored[0];
  const other = flat ? undefined : discoveries[0];
  const picked = result.evidence?.areas[top.key].activities[0];
  const match = flat && page >= 2 && page <= 4 ? result.allScored[(page-2)*2] : page === 2 ? lead : page === 3 ? result.allScored[1] : page === 4 ? (other?.match ?? result.allScored[2]) : null;
  const slug = match?.card.slug;
  const saved = !!slug && props.savedSlugs.has(slug);
  const sampleTask = DUEL_SCENARIOS[top.key][0];
  const touch = useRef<{x: number; y: number} | null>(null);
  const art = match ? match.card.art_key || match.card.slug
    : last ? flat ? "social_worker" : lead.card.art_key || lead.card.slug
    : flat ? "ux_ui_designer" : picked?.art ?? sampleTask.artKey;
  const full = tc ? "完整報告" : "Full report";
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    heading.current?.focus({preventScroll: true});
    function navigate(event: KeyboardEvent) {
      if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || event.defaultPrevented ||
        document.querySelector('[role="dialog"],dialog[open]') ||
        (event.target instanceof Element && event.target.closest('input,textarea,select,[contenteditable],.topbar,.mobile-dock'))) return;
      if (event.key === "ArrowRight" || (event.key === "ArrowLeft" && page > 0)) {
        event.preventDefault();
        onStoryPage(page + (event.key === "ArrowRight" ? 1 : -1));
      }
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [page, onStoryPage]);

  let label = tc ? "你的興趣起點" : "What draws you in";
  let title = leadLines[top.key][lang];
  const driver = (tc ? top.driversTc : top.driversEn)[0];
  let line = driver ? (tc ? `你選了與「${driver}」有關的活動。想像一下，每天都有機會這樣做。` : `You picked activities around ${driver}. Imagine making that part of your day.`)
    : (tc ? `從你的選擇看來，你可能會享受${sparks[top.key].tc}的過程。` : `Your choices suggest you might enjoy ${sparks[top.key].en}.`);
  if (picked) {
    label = tc ? "你選過的活動" : "A choice you made";
    line = tc ? `你選了「${picked.tc}」。你最期待哪一部分？` : `You chose “${picked.en}”. Which part sounds the most fun?`;
  }
  if (flat || close) {
    label = tc ? "你的興趣起點" : "What draws you in";
    title = flat ? (tc ? "你的興趣還有很多可能。" : "Your options are wide open.")
      : (tc ? "你的興趣不只一面。" : "It’s a close call.");
    line = flat ? openMessage(result,lang)
      : tiedLeaders.length > 2 ? (tc ? "幾個方向同樣吸引你。回想剛才的活動，哪兩項最想一起試？"
        : "Several interests stand out together. Which two activities would you like to try together?")
      : (tc ? `「${sparks[top.key].tc}」和「${sparks[result.traitBreakdown[1].key].tc}」的得分很接近，兩個方向都值得一試。`
        : `Your scores for ${sparks[top.key].en} and ${sparks[result.traitBreakdown[1].key].en} are close. Both are worth exploring.`);
  }
  if (page === 1) {
    label = hollandCode[lang];
    if (flat) {
      title = tc ? "六個方向，都可以試。" : "Six ways to explore.";
      line = tc ? "暫時沒有明顯的首選。想像自己在不同工作中的一天，再看看哪一種吸引你。" : "There’s no clear favourite yet. Picture a day in each role and see what interests you.";
    } else {
      const profile = result.archetype;
      title = tc ? profile.title_tc : profile.title_en;
      line = tc ? profile.summary_tc : profile.summary_en;
      if (profile.options.length > 1) {
        label = tc ? `${profile.options.length} 個同分組合` : `${profile.options.length} tied combinations`;
        if (!characters.length) {
          line = tc ? "有多項興趣同分。打開完整報告，逐一看看適合你的角色和例子。" :
            "Several interests are tied. Open your full report to explore each character and example.";
        }
      }
    }
  } else if (match) {
    title = storyTitle(match.card, lang);
    label = page === 2 ? (flat ? (tc ? "第一個探索方向" : "A starting point") : (tc ? "值得一試的職業" : "One career to explore"))
      : page === 3 ? (tc ? "另一個探索方向" : "Another career to explore") : (tc ? "跨界探索" : "A different field");
    line = page === 4 && other?.sharedSkill ? (tc ? `這份工作跟第一個職業都需要「${skillLabel(other.sharedSkill, true)}」。換個環境，你還想試嗎？`
      : `This role and your first match both use ${other.sharedSkill.toLowerCase()}. Would you try it in this setting?`) : matchLine(match, props);
    if (flat) {
      label = tc ? "不分排名 · 試想一下" : "An idea to explore";
      line = (tc ? match.card.hook_tc : match.card.hook_en).replace(/\n/g, "");
    }
  } else if (last) {
    label = tc ? "下一步" : "One thing to try";
    title = lead.card.id === 68 ? (tc ? "揀一項你關心的議題。" : "Pick an issue you care about.")
      : !lead.card.skills.length || [128,306].includes(lead.card.id) ? (tc ? "試一項小練習。" : "Try a short exercise.")
      : quiz.form === "university" ? (tc ? "從一份實習開始。" : "Try an internship search.")
      : quiz.form === "adult" ? (tc ? "把經驗帶到新崗位。" : "See where your skills travel.")
      : (tc ? "先試一項工作任務。" : "Try one small experiment.");
    line = careerStep(lead.card, quiz.form, quiz.skillFocus ?? [], lang);
    if (flat) {
      title = tc ? "找兩件不同的事試試。" : "Try two different things.";
      line = tc ? "各花十分鐘，例如畫一幅地圖，再教朋友一個小技巧。你較想繼續做哪一樣？"
        : "Spend ten minutes drawing a map, then ten teaching a friend a trick. Which would you keep doing?";
    }
  }
  const long = title.length > (tc ? 12 : 27);
  const extraLong = title.length > (tc ? 19 : 52);
  return (
    <section id="view-quiz" className="career-story" data-chapter={page + 1} data-role-story={!!match || undefined}
      aria-label={tc ? "職涯故事" : "Career story"} aria-roledescription={tc ? "投影片" : "Slideshow"}
      onTouchStart={e => {
        const t = e.touches[0];
        touch.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
      }}
      onTouchCancel={() => { touch.current = null; }}
      onTouchEnd={e => {
        const start = touch.current;
        touch.current = null;
        if (!start || e.touches.length) return;
        const dx = e.changedTouches[0].clientX - start.x;
        const dy = e.changedTouches[0].clientY - start.y;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6 && (dx < 0 || page > 0)) {
          onStoryPage(page + (dx < 0 ? 1 : -1));
        }
      }}>
      <div className="story-top">
        <span>{isSample ? (tc ? "示範故事" : "Sample story") : (tc ? "我的職涯故事" : "My career story")}</span>
        <span className="story-count tnum">{String(page + 1).padStart(2, "0")} / {String(STORY_LENGTH).padStart(2, "0")}</span>
        <button type="button" id="story-skip" onClick={() => onStoryPage(STORY_LENGTH)}>{full}</button>
        <div className="story-progress" aria-hidden="true">
          {Array.from({length: STORY_LENGTH}, (_, i) => <i key={i} className={i <= page ? "played" : ""} />)}
        </div>
      </div>
      <div className="story-panel" key={page}>
        <div className="story-copy" data-wordy={line.length > (tc ? 42 : 105) || undefined}>
          <span className="story-label">{label}</span>
          <h1 tabIndex={-1} ref={heading} className={extraLong ? "long extra-long" : long ? "long" : ""}>{title}</h1>
          {page === 1 && result.archetype.tagline && <Catchphrase text={result.archetype.tagline} lang={lang}/>}
          {match && !flat && <div className="story-score"><strong>{match.totalPct}%</strong>{ui(lang)("similarity")}<span className="story-meaning">{ui(lang)("storyNote")}</span></div>}
          <p>{line}</p>
          {slug && <div className="story-actions">
            <button type="button" id="story-detail" onClick={() => props.onOpenDetail(slug)}>{tc ? "職業詳情" : "Job details"}</button>
            <button type="button" id="story-save" aria-pressed={saved} onClick={() => props.onToggleSave(slug)}>
              <Bookmark size={17} fill={saved ? "currentColor" : "none"}/>{saved ? (tc ? "已收藏" : "Saved") : (tc ? "收藏" : "Save")}
            </button>
          </div>}
        </div>
        <StoryArtwork art={art} codes={codes} lang={lang} page={page} characters={characters} />
      </div>
      <div className="story-navigation">
        {page > 0 ? <button type="button" id="story-back" onClick={() => onStoryPage(page - 1)}>{tc ? "上一頁" : "Back"}</button>
          : <button type="button" id="story-edit" onClick={isSample ? props.onRestartTest : ()=>props.onEditAnswers()}>
            {isSample ? (tc ? "自己試做" : "Take the test") : (tc ? "修改答案" : "Edit answers")}
          </button>}
        <button type="button" id="story-next" onClick={() => onStoryPage(page + 1)}>{last ? (tc ? "查看完整報告" : "See full report") : (tc ? "下一頁" : "Next")}</button>
      </div>
    </section>
  );
}
