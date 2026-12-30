import { portraitQuote } from "../engine/characterInsights.ts";
import { HollandCode } from "./HollandCode.tsx";
import { use, useEffect, useRef, type CSSProperties, type RefObject } from "react";
import { preload } from "react-dom";
import { ArrowLeft, ArrowRight, Bookmark, ChevronRight, Sparkles } from "lucide-react";
import type { ReportComparisons } from "../engine/interestComparison.ts";
import { type explorationPicks } from "../engine/pathways.ts";
import { answeredActivities, storySteps, type AnsweredActivity } from "../engine/storySteps.ts";
import { rated, ratingScale } from "../engine/individualRatings.ts";
import { interestScale } from "../engine/choiceBank.ts";
import { colours } from "../engine/characterDesign.ts";
import { awaitingChoice, charactersFor } from "../engine/interestNames.ts";
import { onetCode } from "../data/onetCode.ts";
import { CardMotion } from "../utils/useArtBackground.ts";
import { getCardArtSrc, getCharacterArtSrc } from "../utils/format.ts";
import { openProfileCopy, provisionalCopy } from "../utils/profileMessage.ts";
import { REVEAL_PAGE, STORY_LENGTH, storyTitle } from "../utils/storyTitles.ts";
import { ReflectionStory } from "./Reflection.tsx";
import { Downloads } from "./Downloads.tsx";
import { interestLabels } from "../utils/cardCopy.ts";
import { ProfileCharacters, ProfileSummary } from "./InterestProfile.tsx";
import { ActivityIllustration } from "./ActivityIllustration.tsx";
import { PaperScene } from "./PaperScene.tsx";
import { InterestTrail } from "./InterestTrail.tsx";
import { SimilarityNote } from "./InterestReason.tsx";
import { detailTrigger } from "./detailTrigger.ts";
import type { AIAnalysisResult, Lang, RiasecKey } from "../types/career.ts";
import type { QuizCompassProps } from "./QuizCompass.tsx";
import "./careerStory.css";

export type ReportProps = QuizCompassProps & {
  aiResult: AIAnalysisResult;
  discoveries: ReturnType<typeof explorationPicks>;
  comparisons: ReportComparisons;
};
type Chapter = {report:ReportProps; heading:RefObject<HTMLHeadingElement|null>};
const meaning:Record<RiasecKey,Record<Lang,string>>={
  R:{tc:"動手製作、操作工具或修理物件，讓東西運作起來。",en:"Making, fixing or using tools to get something working."},
  I:{tc:"觀察線索、提出問題，用證據找出原因。",en:"Following clues, asking why and testing ideas with evidence."},
  A:{tc:"用圖像、文字、表演或聲音，表達自己的創意。",en:"Expressing ideas through pictures, words, performance or sound."},
  S:{tc:"聆聽、教導或陪伴別人，一起解決困難。",en:"Listening, teaching or helping someone through a difficulty."},
  E:{tc:"提出主張，爭取支持，帶領大家完成目標。",en:"Pitching ideas, winning support and leading a group towards a goal."},
  C:{tc:"整理資料、核對細節，令每一步都有條理。",en:"Organising information and checking details so each step runs smoothly."},
};
const tint=(k:RiasecKey)=>({backgroundColor:colours[k],color:k==="C"?"white":"#091e34"});

function answerLabel(task:AnsweredActivity,lang:Lang) {
  if (rated(task.rating)) return ratingScale[task.rating][lang]+" · "+(task.rating+1)+"/7";
  if (task.warmup!==undefined) return (lang==="tc"?"暖身 · ":"Warm-up · ")+interestScale[task.warmup][lang];
  return lang==="tc"?"你選了":"You chose";
}

function Recap({report,heading}:Chapter) {
  const {lang,quiz,aiResult:result}=report;
  const tc=lang==="tc";
  const tasks=answeredActivities(quiz,result).slice(0,2);
  const input=result.individual??result.evidence;
  const open=!result.archetype.options.length;
  const warm=result.evidence && Object.values(result.evidence.areas).filter(a=>a.rating!==undefined).length;
  return <>
    <div className="story-artwork story-portrait recap-art">
      <PaperScene sky="harbour">
        {open || !tasks.length ? <ProfileCharacters items={[]} lang={lang} prop="map"/> :
          <div className="recap-prints" aria-hidden="true">
            {tasks.map((task,i)=><div className="recap-print" key={task.art}>
              <ActivityIllustration picture={task.art}/><b>{i+1}</b>
            </div>)}
          </div>}
      </PaperScene>
    </div>
    <div className="story-copy" data-recap="">
      <span className="story-label">{result.individual?(tc?"逐項評分":"Individual ratings"):
        result.evidence?(tc?"圖像配對":"Picture pairs"):(tc?"興趣探索":"Interest exploration")}</span>
      <h1 ref={heading} tabIndex={-1}>{tc?"回看你的選擇":"Your choices"}</h1>
      {input && <div className="recap-counts">
        {warm!==undefined && <span>{tc?"暖身 ":"Warm-ups "}<b>{warm}</b></span>}
        <span>{tc?"已答 ":"Answered "}<b data-answered="">{input.answered}</b></span>
        <span>{tc?"略過 ":"Skipped "}<b data-skipped="">{input.skipped}</b></span>
        {!!result.evidence?.equal && <span>{tc?"兩項一樣 ":"Equal "}<b>{result.evidence.equal}</b></span>}
      </div>}
      {open ? <p>{openProfileCopy(result,lang).reason}</p> : tasks.length ? <ol className="recap-answers">
        {tasks.map((task,i)=><li key={task.art} data-answer={task.art}>
          <b>{i+1}</b><div><small>{answerLabel(task,lang)}</small><p>{task[lang]}</p></div>
        </li>)}
      </ol> : <p>{tc?"回想你最想試的活動。接下來，看看哪些興趣和它有關。":"Think of the activities you picked. Which interests do they share?"}</p>}
      {open && <p className="story-tip">{tc?"先認識六項興趣，稍後再看看配對提示。":"Explore the six areas, then see what may help you find a match."}</p>}
    </div>
  </>;
}

function Letter({report,heading}:Chapter) {
  const {storyPage:page,aiResult:result,lang,quiz}=report;
  const steps=storySteps(result.archetype);
  const tc=lang==="tc", open=!result.archetype.options.length;
  const {letters,assigned,group,tied}=steps[page-1];
  const first=letters[0];
  const many=letters.length>1;
  const task=!open && !many ? answeredActivities(quiz,result).find(t=>t.key===first) : undefined;
  const label=open?(tc?"認識六項興趣":"Explore the six interests"):
    tied?(tc?"同分選項 · ":"Tied interests · ")+group.join(" / "):
    (tc?["第一個字母","第二個字母","第三個字母"]:["Your first letter","Your second letter","Your third letter"])[page-1];
  return <>
    <div className="story-artwork story-letter-art" data-hue={first} aria-hidden="true">
      <div className="fold-sun"/>
      <svg className="letter-flight" viewBox="0 0 400 320" fill="none">
        <path d="M-12 203 C78 266 138 210 68 157 S20 285 159 228 S316 150 354 60" />
        <g transform="translate(354 60) rotate(-28)"><path d="M-23 -13L27 -3L-16 13L-11 2Z" fill="#fffef4"/>
          <path d="M-11 2L27 -3L-16 13Z" fill="#b4c8d8"/><path d="M-20 5L27 -3L-16 13Z" fill="white"/></g>
      </svg>
      <div className="letter-tickets" data-count={letters.length}>
        {letters.map(k=><div className="fold-ticket" key={k} data-hue={k}>
          <b style={tint(k)}>{k}</b>
        </div>)}
      </div>
      {!open && <div className="collected-letters">
        {steps.map((s,i)=>{
          const ink=i<page && s.assigned;
          return <span key={i} data-now={i===page-1||undefined} style={ink?tint(ink):undefined}>
            {ink || (i<page?"=":"?")}</span>;
        })}
      </div>}
    </div>
    <div className="story-copy" data-assigned={assigned} data-competing={tied?group.join(""):undefined}>
      <span className="story-label">{label}</span>
      <h1 ref={heading} tabIndex={-1} className={many?"long":""}>
        {many ? (open?(tc?"哪類活動吸引你？":"Which would you try?"):(tc?"幾個方向同分":"More than one possibility")) :
          first+" · "+interestLabels[first][lang]}
      </h1>
      {many ? <ul className="letter-options">{letters.map(k=><li key={k}>
        <b style={tint(k)}>{k}</b><div><strong>{interestLabels[k][lang]}</strong> {meaning[k][lang]}</div></li>)}</ul>
        : <p>{meaning[first][lang]}</p>}
      {task && <div className="letter-answer" data-answer={task.art}>
        <ActivityIllustration picture={task.art}/>
        <div><small>{answerLabel(task,lang)}</small><p><ProfileSummary text={task[lang]} lang={lang}/></p></div>
      </div>}
      {tied && <p className="tie-explainer">{tc?"同分不分先後，可在完整報告中選擇次序。":"No order has been assigned to the tie. You can choose in the full report."}</p>}
    </div>
  </>;
}

function Reveal({heading,report}:Chapter) {
  const {lang,aiResult:result}=report;
  const tc=lang==="tc", profile=result.archetype;
  const items=charactersFor(profile);
  const guide=!profile.options.length ? openProfileCopy(result,lang) : null;
  const pending=awaitingChoice(profile);
  const provisional=profile.provisional?provisionalCopy(result,lang):null;
  const label=guide?(tc?"為甚麼暫未配對到角色？":"Why no match yet?"):
    pending?profile.options.length+(tc?" 個可能的霍蘭德代碼":" possible Holland codes"):
    provisional?.label ?? (profile.chosen?(tc?"你選擇的角色":"Your chosen character"):(tc?"你的興趣角色":"Meet your character"));
  const title=guide?(tc?"探索嚮導":"Your guide"):tc?profile.title_tc:profile.title_en;
  const line=guide?.explanation ?? (pending && !items.length ?
    (tc?"幾個方向同分。你可在完整報告中選擇想先試的活動，逐一認識相關角色。":"Choose an activity in your full report to explore the tied characters."):
    provisional&&!pending ? provisional.reason+(tc?"":" ")+provisional.summary : tc?profile.summary_tc:profile.summary_en);
  const key=items[0]?.code;
  return <>
    <div className="story-artwork story-portrait story-reveal">
      <PaperScene sky="sunset">
        {key && <div className="paper-shower" aria-hidden="true">
          {Array.from({length:24},(_,i)=><i key={i} style={{
            background:colours[key[i%3] as RiasecKey],"--spread":(i%2?-1:1)*(13+i*1.55)+"cqw",
            "--drift":(i%5)*8+4+"cqh","--delay":(.18+(i%7)*.045)+"s",
          } as CSSProperties}/>)}
        </div>}
        <ProfileCharacters items={items} lang={lang} prop="balloon"/>
      </PaperScene>
    </div>
    <div className="story-copy" data-wordy={line.length>(tc?40:96)||undefined}>
      <span className="story-label">{label}</span>
      <h1 ref={heading} tabIndex={-1} className={title.length>(tc?11:23)?"long":""}>{title}</h1>
      {items.length===1 && <HollandCode code={items[0].code} lang={lang} chosen={!!profile.chosen}/>}
      {items.length===1 && <blockquote className="heart-quote">{portraitQuote(items[0].code,lang)}</blockquote>}
      <p><ProfileSummary text={line} lang={lang}/></p>
      <InterestTrail result={result} lang={lang} placement="story"/>
    </div>
  </>;
}

function JobFinale({report,heading}:Chapter) {
  const {comparisons,lang,aiResult:result}=report;
  const tc=lang==="tc", ranked=!!comparisons.all.length;
  const list=(ranked?comparisons.all:result.allScored).slice(0,3).map(x=>x.card);
  const moreTied=ranked && comparisons.all[2]?.rank===comparisons.all[3]?.rank;
  return <div className="story-finale">
    <div className="story-copy">
      <span className="story-label">{ranked ? (comparisons.all[0].tentative?(tc?"興趣相似度 · 暫供參考":"Tentative interest similarities"):(tc?"興趣相似度":"Interest similarity")):
        (tc?"自由探索":"Explore freely")}</span>
      <h1 ref={heading} tabIndex={-1}>{ranked?(tc?"與你興趣最相近的三個職業":"Your three closest matches"):
        (tc?"三個職業，三種體驗":"Three careers to explore")}</h1>
      <p>{ranked ? <><SimilarityNote lang={lang}/>{moreTied &&
        (tc?" 完整排名另有同分職業。":" The full list includes more tied careers.")}</>
        : tc?"本次未有可靠的相似度。以下是三個例子，次序不分先後。":"There is no reliable percentage yet. Here are three unranked examples."}</p>
    </div>
    <ol className="finale-jobs" role="list">
      {list.map((card,i)=>{
        const m=comparisons.bySlug.get(card.slug);
        const key=onetCode(card),title=storyTitle(card,lang);
        const saved=report.savedSlugs.has(card.slug);
        return <li key={card.slug} data-hue={key[0]} data-job={card.slug} data-rank={m?.rank}>
          <button type="button" className="job-peek" id={i?"story-detail-"+(i+1):"story-detail"}
            {...detailTrigger(()=>report.onOpenDetail(card.slug,list.map(c=>c.slug)))}>
            <span className="job-name">
              <small>{m?(tc?"排名 "+m.rank:"Rank "+m.rank)+" · ":""}{key}</small>
              <strong>{title}</strong>
            </span>
            {m && <span className="story-meter"><strong className="tnum">{m.percent}%</strong>
              <span className="reader-only">{tc?"興趣相似度":"interest similarity"}</span></span>}
            <span className="job-portrait">
              <img src={getCardArtSrc(card.art_key||card.slug)} width={600} height={480} alt="" draggable={false}/>
            </span>
            <ChevronRight size={18} aria-hidden="true"/>
          </button>
          <button type="button" id={i?"story-save-"+(i+1):"story-save"} className="job-bookmark" aria-pressed={saved}
            title={tc?"收藏":"Save"} aria-label={(tc?"收藏 ":"Save ")+title} onClick={()=>report.onToggleSave(card.slug)}>
            <Bookmark size={20} fill={saved?"currentColor":"none"} aria-hidden="true"/>
          </button>
        </li>;
      })}
    </ol>
  </div>;
}

export function CareerStory(props:ReportProps) {
  const {aiResult:result,lang,storyPage:page,onStoryPage,isSample}=props;
  const tc=lang==="tc", last=page===STORY_LENGTH-1, reveal=page===REVEAL_PAGE, reflection=page===REVEAL_PAGE+1;
  const pending=awaitingChoice(result.archetype), open=!result.archetype.options.length;
  const motion=use(CardMotion);
  const heading=useRef<HTMLHeadingElement>(null);
  const revealed=page>=REVEAL_PAGE ? charactersFor(result.archetype) : [];
  const touch=useRef<{x:number;y:number}|null>(null);
  if (page===3) for(const item of charactersFor(result.archetype)) {
    preload(getCharacterArtSrc(item.character),{as:"image",referrerPolicy:"no-referrer"});
  }
  const full=tc?"完整報告":"Full report";
  const next=last?(tc?"查看完整報告":"See full report"):
    reveal?(open || pending ? (tc?"比較興趣":"Compare interests") : (tc?"讀懂 "+result.archetype.topCode:"Understand "+result.archetype.topCode)):
    reflection?(props.comparisons.all.length?(tc?"揭曉三個職業":"See top 3 careers"):(tc?"探索職業":"Explore careers")):
    page===3?(open?(tc?"查看配對提示":"Why no match?"):pending?(tc?"揭曉同分組合":"See tied characters"):(tc?"揭曉角色":"Reveal character")):
    open?(tc?"認識興趣方向":"Explore interests"):
    pending?(tc?"下一個方向":"Next interest"):
    (tc?["揭曉第一個字母","揭曉第二個字母","揭曉第三個字母"]:["First letter","Second letter","Third letter"])[page];
  const Panel=last?JobFinale:reflection?ReflectionStory:reveal?Reveal:page===0?Recap:Letter;
  const section=last?"careers":reflection?"reflection":reveal?"character":page===0?"recap":"letter";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    const title=heading.current;
    title?.focus({preventScroll:true});
    // In a short window the sticky Next row can cover the heading that
    // has just received keyboard focus. Keep the artwork in view when it fits.
    const nav=title?.closest(".career-story")?.querySelector(".story-navigation");
    if (title && nav) {
      const overlap=title.getBoundingClientRect().bottom-nav.getBoundingClientRect().top;
      if (overlap > -8) window.scrollBy({top:Math.ceil(overlap)+24,behavior:"instant"});
    }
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

  return (
    <section id="view-quiz" className="career-story" data-chapter={page+1} data-scene={section}
      data-motion={motion?"on":"off"} data-open-profile={open||undefined} aria-label={tc ? "職涯故事" : "Career story"} aria-roledescription={tc ? "投影片" : "Slideshow"}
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
        <span className="story-title">{isSample ? (tc ? "示範故事" : "Sample story") : (tc ? "我的職涯故事" : "My career story")}</span>
        <span className="story-short">{isSample ? (tc?"示範":"Sample") : (tc?"故事":"Story")}</span>
        <span className="story-count tnum">{String(page + 1).padStart(2, "0")} / {String(STORY_LENGTH).padStart(2, "0")}</span>
        <Downloads compact report={props} lang={lang} item={revealed.length===1?revealed[0]:undefined}/>
        <button type="button" id="story-skip" onClick={() => onStoryPage(STORY_LENGTH)}>{full}<ChevronRight size={17} aria-hidden="true"/></button>
        <div className="story-progress" aria-hidden="true">
          {Array.from({length: STORY_LENGTH}, (_, i) => <i key={i} className={i <= page ? "played" : ""} />)}
        </div>
      </div>
      <div className="story-panel" key={page}>
        <Panel heading={heading} report={props}/>
      </div>
      <div className="story-navigation">
        {page > 0 ? <button type="button" id="story-back" onClick={() => onStoryPage(page - 1)}><ArrowLeft size={18} aria-hidden="true"/>{tc ? "上一頁" : "Back"}</button>
          : <button type="button" id="story-edit" onClick={isSample ? props.onRestartTest : ()=>props.onEditAnswers()}>
            {isSample ? (tc ? "自己試做" : "Take the test") : (tc ? "修改答案" : "Edit answers")}
          </button>}
        <button type="button" id="story-next" onClick={() => onStoryPage(page + 1)}>{(last || page===3) && <Sparkles size={17} aria-hidden="true"/>}{next}<ArrowRight size={19} aria-hidden="true"/></button>
      </div>
    </section>
  );
}
