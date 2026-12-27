import { individualItems } from "../engine/individualRatings.ts";
import type { ReportComparisons } from "../engine/interestComparison.ts";
import { onetCode } from "../data/onetCode.ts";
import { preload } from "react-dom";
import { Catchphrase, ProfileCharacters, ProfileSummary } from "./InterestProfile.tsx";
import { getCharacterArtSrc } from "../utils/format.ts";
import { awaitingChoice, charactersFor } from "../engine/interestNames.ts";
import { openProfileCopy, provisionalCopy } from "../utils/profileMessage.ts";
import { ui } from "../../lib/i18n";
import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Bookmark, ChevronRight } from "lucide-react";
import { DUEL_SCENARIOS } from "../engine/aiEngine.ts";
import { cardSkills, careerStep, explorationPicks, skillFit } from "../engine/pathways.ts";
import { skillLabel } from "../utils/cardCopy.ts";
import { ActivityIllustration } from "./ActivityIllustration.tsx";
import { getArtProps } from "../utils/layeredArt.ts";
import { storyTitle } from "../utils/storyTitles.ts";
import { PaperScene } from "./PaperScene.tsx";
import { InterestTrail } from "./InterestTrail.tsx";
import type { AIAnalysisResult, Lang, RiasecKey, ScoredCareer } from "../types/career.ts";
import type { QuizCompassProps } from "./QuizCompass.tsx";
import "./careerStory.css";

export type ReportProps = QuizCompassProps & {
  aiResult: AIAnalysisResult;
  discoveries: ReturnType<typeof explorationPicks>;
  comparisons: ReportComparisons;
};

import { STORY_LENGTH } from "../utils/storyTitles.ts";

const leadLines: Record<RiasecKey, Record<Lang, string>> = {
  R: { en: "You like to build and test.", tc: "你喜歡動手製作。" },
  I: { en: "You want to know why.", tc: "你喜歡追問「為甚麼」。" },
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
  const overlap = aiResult.traitBreakdown.slice(0, 3).find(t => onetCode(card).includes(t.key));
  const skill = cardSkills(card)[0]?.name;
  if (!skill || (overlap && aiResult.validity.status === "valid")) {
    return (tc ? card.hook_tc : card.hook_en).replace(/\n/g, "");
  }
  return tc ? `這份工作會用到「${skillLabel(skill, true)}」。你會想經常運用這項技能嗎？`
    : `This role involves ${skill.toLowerCase()}. Would you enjoy using that skill regularly?`;
}

function StoryArtwork({art, page, characters, lang, flat}: {
  art: string; page: number; characters: ReturnType<typeof charactersFor>; lang: Lang; flat: boolean;
}) {
  const reveal = page === 1;
  const last = page === STORY_LENGTH - 1;
  if (reveal || last || (page === 0 && flat)) {
    return <div className="story-artwork story-portrait">
      <PaperScene sky={last ? "night" : reveal ? "sunset" : "harbour"}>
        {reveal && characters.length > 0 && <div className="paper-shower" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) =>
            <i key={i} style={{"--spread": (i % 2 ? -1 : 1) * (14 + i*1.9) + "cqw",
              "--drift": (i % 5) * 8 + 4 + "cqh", "--delay": (i % 7) * .045 + "s"} as CSSProperties} />)}
        </div>}
        <ProfileCharacters items={characters} lang={lang} prop={last ? "telescope" : reveal ? "balloon" : "map"}/>
      </PaperScene>
    </div>;
  }
  return <div className="story-artwork story-snap" aria-hidden="true">
    <div className="story-print">
      {art.includes("/") ? <ActivityIllustration picture={art}/> :
        <img src={getArtProps(art).src} width={800} height={600} alt="" draggable={false} fetchPriority="high" />}
    </div>
  </div>;
}

export function CareerStory(props: ReportProps) {
  const { aiResult: result, lang, storyPage: page, onStoryPage, quiz, discoveries, isSample } = props;
  const tc = lang === "tc";
  const last = page === STORY_LENGTH - 1;
  const top = result.traitBreakdown[0];
  const unranked = !result.showMatches;
  const guidance = !result.archetype.options.length ? openProfileCopy(result,lang) : null;
  const pending = !!(result.evidence || result.individual) && awaitingChoice(result.archetype);
  const provisional = result.archetype.provisional ? provisionalCopy(result,lang) : null;
  const close = result.validity.status === "low_diff";
  const tiedLeaders = result.traitBreakdown.filter(t => top.posterior - t.posterior < .06);
  const characters = charactersFor(result.archetype);
  // Start the next chapter's portraits while the learner reads the first.
  if (page === 0) for (const item of characters) {
    preload(getCharacterArtSrc(item.character), { as:"image", referrerPolicy:"no-referrer" });
  }
  const { all, picks } = props.comparisons;
  const lead = picks.length ? result.bySlug[picks[0].card.slug] : result.allScored[0];
  const other = unranked ? undefined : discoveries[0];
  const picked = result.evidence?.areas[top.key].activities[0];
  const jobPage = page >= 2 && page <= 4;
  const example = page === 4 && other ? all.find(m => m.card.slug === other.match.card.slug) : picks[page-2];
  // Without a usable profile, show illustrative activities only.
  const match = !jobPage ? null : example ? result.bySlug[example.card.slug] : result.allScored[(page-2)*2];
  const slug = match?.card.slug;
  const saved = !!slug && props.savedSlugs.has(slug);
  const sampleTask = DUEL_SCENARIOS[top.key][0];
  const touch = useRef<{x: number; y: number} | null>(null);
  const rated = result.individual && individualItems.find(item=>item.facet_en===top.driversEn[0]);
  const art = match ? match.card.art_key || match.card.slug
    : picked?.art ?? rated?.art ?? sampleTask.artKey;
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
  if (result.individual && driver) {
    label = tc ? "你喜歡的活動" : "An activity you liked";
    line = tc ? `你喜歡「${driver}」。這件事最吸引你的地方是甚麼？` :
      `You liked “${driver}”. What about it appeals to you?`;
  }
  if (picked) {
    label = tc ? "你選過的活動" : "A choice you made";
    line = tc ? `「${picked.tc}」\n哪一步最吸引你？` : `You chose “${picked.en}”. Which part sounds the most fun?`;
  }
  if (guidance) {
    label = tc ? "你的興趣起點" : "Your starting point";
    title = guidance.title;
    line = guidance.reason;
  } else if (pending) {
    label = tc ? "你的興趣起點" : "Your starting point";
    title = tc ? "幾項興趣同分。" : "Some interests are tied.";
    line = tc ? "你可以在完整報告中選擇想先試的活動，看看相應的角色。" :
      "In the full report, choose which activity to try first to reveal a character.";
  } else if (provisional) {
    label = tc ? "你的興趣起點" : "Your starting point";
    title = tc ? "你想再試哪一項？" : "What would you try again?";
    line = provisional.reason + (picked ? (tc ? `你曾選擇「${picked.tc}」。` : ` You chose “${picked.en}”.`) : "");
  } else if (close) {
    label = tc ? "你的興趣起點" : "What draws you in";
    title = tc ? "你的興趣不只一面。" : "It’s a close call.";
    line = tiedLeaders.length > 2 ? (tc ? "幾個方向同樣吸引你。回想剛才的活動，哪兩項最想一起試？"
        : "Several interests stand out together. Which two activities would you like to try together?")
      : (tc ? `「${sparks[top.key].tc}」和「${sparks[result.traitBreakdown[1].key].tc}」的得分很接近，兩個方向都值得一試。`
        : `Your scores for ${sparks[top.key].en} and ${sparks[result.traitBreakdown[1].key].en} are close. Both are worth exploring.`);
  }
  if (page === 1) {
    label = tc ? "你的興趣角色" : "Meet your character";
    if (guidance) {
      label = tc ? "為甚麼暫未配對到角色？" : "Why no character match yet?";
      title = tc ? "六個方向，都可以試。" : "Six ways to explore.";
      line = guidance.explanation;
    } else {
      const profile = result.archetype;
      title = tc ? profile.title_tc : profile.title_en;
      line = tc ? profile.summary_tc : profile.summary_en;
      if (pending) {
        label = tc ? `${profile.options.length} 個同分組合` : `${profile.options.length} tied combinations`;
        if (!characters.length) {
          line = tc ? "有多項興趣同分。打開完整報告，逐一看看適合你的角色和例子。" :
            "Several interests are tied. Open your full report to explore each character and example.";
        }
      } else if (provisional) {
        label = provisional.label;
        line = provisional.reason + (tc ? "" : " ") + provisional.summary;
      } else if (profile.chosen) {
        label = tc ? "你選擇的角色" : "Your chosen character";
      }
    }
  } else if (match) {
    title = storyTitle(match.card, lang);
    label = page === 2 ? (tc ? "值得一試的職業" : "One career to explore")
      : page === 3 ? (tc ? "另一個探索方向" : "Another career to explore") : (tc ? "跨界探索" : "A different field");
    line = page === 4 && other?.sharedSkill ? (tc ? `這份工作跟第一個職業都需要「${skillLabel(other.sharedSkill, true)}」。換個環境，你還想試嗎？`
      : `This role and your first match both use ${other.sharedSkill.toLowerCase()}. Would you try it in this setting?`) : matchLine(match, props);
    if (unranked) {
      label = example ? (example.tentative ? (tc ? "興趣相似度 · 暫供參考" : "Tentative comparison") :
        (tc ? "興趣相似度" : "Interest similarity")) :
        tc ? "不分排名 · 試想一下" : "Unranked career idea";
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
    if (unranked) {
      title = tc ? "找兩件不同的事試試。" : "Try two different things.";
      line = tc ? "各花十分鐘，例如畫一幅地圖，再教朋友一個小技巧。你較想繼續做哪一樣？"
        : "Spend ten minutes drawing a map, then ten teaching a friend a trick. Which would you keep doing?";
    }
  }
  const next = last ? (tc ? "查看完整報告" : "See full report")
    : page === 0 ? (guidance ? (tc ? "看看六項興趣" : "See interests")
      : pending ? (tc ? "看看同分組合" : "See tied interests") : (tc ? "揭曉角色" : "Meet your character"))
    : page === 1 ? (tc ? "探索職業" : "Explore careers")
    : page === 4 ? (tc ? "下一步" : "What’s next?")
    : (tc ? "下一頁" : "Next");
  const long = title.length > (tc ? 12 : 27);
  const extraLong = title.length > (tc ? 19 : 52);
  return (
    <section id="view-quiz" className="career-story" data-chapter={page + 1} data-role-story={!!match || undefined} data-hue={match?.card.riasec_top3[0] ?? (guidance ? undefined : top.key)}
      data-open-profile={!!guidance || undefined} aria-label={tc ? "職涯故事" : "Career story"} aria-roledescription={tc ? "投影片" : "Slideshow"}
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
        <button type="button" id="story-skip" onClick={() => onStoryPage(STORY_LENGTH)}>{full}<ChevronRight size={17} aria-hidden="true"/></button>
        <div className="story-progress" aria-hidden="true">
          {Array.from({length: STORY_LENGTH}, (_, i) => <i key={i} className={i <= page ? "played" : ""} />)}
        </div>
      </div>
      <div className="story-panel" key={page}>
        <StoryArtwork art={art} lang={lang} page={page} characters={characters} flat={!!guidance || pending}/>
        <div className="story-copy" data-wordy={line.length > (tc ? 42 : 105) || undefined}>
          <span className="story-label">{label}</span>
          <h1 tabIndex={-1} ref={heading} className={extraLong ? "long extra-long" : long ? "long" : ""}>{title}</h1>
          {page === 1 && !provisional && result.archetype.tagline && <Catchphrase text={result.archetype.tagline} lang={lang}/>}
          <p>{page === 1 ? <ProfileSummary text={line} lang={lang}/> : line}</p>
          {page === 0 && guidance && <p className="story-tip">{guidance.tip}</p>}
          {page === 1 && <InterestTrail result={result} lang={lang} placement="story"/>}
          {match && example && <div className="story-score">
            <div className="story-meter"><strong className="tnum">{example.percent}%</strong>
              <span>{tc ? "興趣相似度" : "Interest similarity"}</span>
              <div aria-hidden="true"><i style={{width: example.percent+"%"}}/></div>
            </div>
            <span className="story-meaning">{ui(lang)("storyNote")}</span>
          </div>}
          {slug && <div className="story-actions">
            <button type="button" id="story-detail" onClick={() => props.onOpenDetail(slug)}>{tc ? "職業詳情" : "Job details"}</button>
            <button type="button" id="story-save" aria-pressed={saved} onClick={() => props.onToggleSave(slug)}>
              <Bookmark size={17} fill={saved ? "currentColor" : "none"}/>{saved ? (tc ? "已收藏" : "Saved") : (tc ? "收藏" : "Save")}
            </button>
          </div>}
        </div>
      </div>
      <div className="story-navigation">
        {page > 0 ? <button type="button" id="story-back" onClick={() => onStoryPage(page - 1)}><ArrowLeft size={18} aria-hidden="true"/>{tc ? "上一頁" : "Back"}</button>
          : <button type="button" id="story-edit" onClick={isSample ? props.onRestartTest : ()=>props.onEditAnswers()}>
            {isSample ? (tc ? "自己試做" : "Take the test") : (tc ? "修改答案" : "Edit answers")}
          </button>}
        <button type="button" id="story-next" onClick={() => onStoryPage(page + 1)}>{next}<ArrowRight size={19} aria-hidden="true"/></button>
      </div>
    </section>
  );
}
