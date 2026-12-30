import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, ChevronRight, CircleCheck, FileText, Pause, Play, Sparkles, Undo2 } from "lucide-react";
import { getArtProps } from "../utils/layeredArt.ts";
import { getActivityArtSrc } from "../utils/format.ts";
import { changeStage } from "../engine/pathways.ts";
import { createDefaultQuizInput, DEMO_PRESETS, hasMiniIp } from "../engine/aiEngine.ts";
import { activityPictures, journeyFor } from "../engine/quizJourney.ts";
import type { AIAnalysisResult, CareerDataset, Lang, QuizInput, RiasecKey } from "../types/career.ts";
import { StagePicker } from "./StagePicker.tsx";
import { ActivityPair, Practice } from "./ActivityPair.tsx";
import { ratingScale, SKIP_RATING } from "../engine/individualRatings.ts";
import { interestScale } from "../engine/choiceBank.ts";
import { onRoute, scaleAnswer, visiblePair } from "../engine/choiceScoring.ts";
import { ProjectChoice } from "./ProjectChoice.tsx";
import { CareerReport } from "./CareerReport.tsx";
import { pauseQuiz, quickStart } from "../utils/entrance.ts";
import { checkpoint } from "../engine/visitorJourney.ts";
import { AnswerReview } from "./AnswerReview.tsx";
import { RestoreProgress, type RestoreAction } from "./RestoreProgress.tsx";
import { SaveProgress } from "./SaveProgress.tsx";
import { QuizPreferences } from "./QuizPreferences.tsx";
import { PaperScene } from "./PaperScene.tsx";
import { ActivityScene, WelcomeCast } from "./QuestArt.tsx";
import "./choices.css";
import "./individual.css";
import "./visitorJourney.css";
import "./shortQuiz.css";
import type { OpenGuide } from "../utils/entry.ts";

import type { ReportMemory } from "./reportSession.ts";

export interface QuizCompassProps {
  onRestore: RestoreAction;
  reportSession:ReportMemory;
  onGuide: OpenGuide;
  storyPage: number;
  onStoryPage: (page: number) => void;
  onEditAnswers: (at?: number) => void;
  isSample: boolean;
  data: CareerDataset;
  lang: Lang;
  quiz: QuizInput;
  aiResult: AIAnalysisResult | null;
  flippedSlugs: Set<string>;
  savedSlugs: Set<string>;
  compareSlugs: string[];
  onChangeQuiz: (next: QuizInput) => void;
  onRunAnalysis: (fullReport?:boolean) => void;
  onQuickUpdateAndAnalyze: (next: QuizInput) => void;
  onTieChoice: (code?: string) => void;
  onApplyPreset: (key: keyof typeof DEMO_PRESETS) => void;
  onRestartTest: () => void;
  onSwitchToMiniIp: () => void;
  onToggleFlip: (slug: string) => void;
  onToggleSave: (slug: string) => void;
  onToggleCompare: (slug: string | string[]) => boolean;
  onCompare: () => void;
  onStartOwn: () => void;
  onOpenDetail: (slug: string, order?: string[]) => void;
  onOpenAdvisor: (focusSlug?: string) => void;
  onBrowseAllCards: () => void;
}

const feelings = [
  {...interestScale[0], path:"M10 26q8-10 16 0"},
  {...interestScale[1], path:"M11 25q7-5 14 0"},
  {...interestScale[2], path:"M12 23h12"},
  {...interestScale[3], path:"M10 21q8 9 16 0"},
  {...interestScale[4], path:"M9 20h18a9 9 0 0 1-18 0Z"},
] as const;

function Expression({value}:{value: number}) {
  return <svg viewBox="0 0 36 36" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    {value===4 ? <path d="M7 15q4-7 8 0m6 0q4-7 8 0"/> : <path d="M11 13v2m14-2v2" strokeWidth="3.9"/>}
    <path d={feelings[value].path} fill={value===4?"currentColor":"none"}/>
  </svg>;
}

function FirstPage({data, quiz, lang, onChangeQuiz, onApplyPreset, onBrowseAllCards, onGuide,onRestore}:QuizCompassProps) {
  const tc=lang==="tc";
  const [confirm,setConfirm] = useState(false);
  const resume=quiz.resumeAt;
  const progress=resume ? checkpoint(quiz,lang) : null;
  const heading=useRef<HTMLHeadingElement>(null);
  useLayoutEffect(()=>{
    window.scrollTo({top:0,behavior:"instant"});
    if (resume) heading.current?.focus({preventScroll:true});
  },[resume]);
  const direct=quiz.mode==="ratings";
  const extended=hasMiniIp && quiz.mode==="minip30";
  const reset=()=> {
    onChangeQuiz(changeStage(createDefaultQuizInput(quiz.mode),quiz.form));
    setConfirm(false);
  };
  return <section id="view-quiz" className="quiz-start" data-quiz-phase="start">
    <div className="quiz-book" data-paused={!!resume||undefined}>
      <PaperScene sky="harbour"><WelcomeCast lang={lang}/></PaperScene>
      <div className="quiz-cover">
        <div className="cover-copy">
          <span className="edition-mark">{resume ? (tc?"測驗已暫停":"Quiz paused") : (tc?"RIASEC 職業興趣測驗":"RIASEC career interest quiz")}</span>
          <h1 id="hero-main-heading" ref={heading} tabIndex={-1}>{progress ? <>{progress.label}
            {progress.phase!=="ready" && <em> {progress.position} / {progress.total}</em>}</>
            : tc ? <>你想<em>怎樣作答？</em></> : <>How would you <em>like to answer?</em></>}</h1>
          <p>{resume ? (tc ? "可在此分頁繼續。重新整理或關閉分頁會清除答案。" : "Resume here. Refreshing or closing this tab clears your answers.")
            : direct ? (tc ? "逐一為 30 項活動評分，用 1 至 7 表示你有多喜歡每一項。" :
              "Rate 30 activities from 1 to 7 by how much you’d enjoy each one.")
            : extended ? (tc ? "30 題改編自 O*NET® Mini-IP，另有二選一活動。" : "30 activities adapted from O*NET® Mini-IP, plus a few comparisons.")
            : tc ? "先為 6 項活動評分，再比較 15 組圖片及 3 至 5 組跟進題。"
              : "Rate six activities, then compare 15 pairs and 3–5 follow-ups."}</p>
        </div>
        <div className="cover-actions">
        {!resume && <div className="quiz-formats">
          <span id="quiz-format-label">{tc ? "作答方式" : "Question format"}</span>
          <div className="stage-options" role="group" aria-labelledby="quiz-format-label">
            {(["ratings","hybrid","minip30"] as const).filter(mode=>mode!=="minip30" || hasMiniIp).map(mode=>
              <button type="button" id={"quiz-mode-"+mode} key={mode}
                aria-pressed={mode===quiz.mode}
                onClick={()=>onChangeQuiz(changeStage(createDefaultQuizInput(mode),quiz.form))}>
                {mode==="ratings" ? (tc?"逐項評分":"Individual ratings") :
                  mode==="hybrid" ? (tc?"圖像配對":"Picture pairs") : tc?"30 題改編版":"30 adapted activities"}
              </button>)}
          </div>
        </div>}
        {!resume && <StagePicker quiz={quiz} lang={lang} onChange={onChangeQuiz} compact />}
        <button type="button" id="hero-start-quiz-btn" className="journey-primary" aria-describedby={resume?undefined:"quiz-privacy"}
          onClick={()=>onChangeQuiz(quickStart(quiz))}>
          <Play size={17} aria-hidden="true"/>{resume ? tc ? "繼續測驗" : "Resume quiz" : tc ? "開始測驗" : "Start quiz"}
        </button>
        {resume && direct && <AnswerReview quiz={quiz} lang={lang} onSelect={onChangeQuiz}/>}
        {!resume && <strong id="quiz-privacy" className="progress-notice">{tc?"重新整理或關閉分頁會清除答案。":"Refreshing or closing this tab clears your answers."}</strong>}
        {resume ? <SaveProgress quiz={quiz} lang={lang}/> : <RestoreProgress lang={lang} onRestore={onRestore}/>}
        <div className="start-secondary">
          {!resume && !direct && !extended ? <button id="practice-pair" type="button" onClick={()=>onChangeQuiz({...quiz,step:1,practice:true})}>
            {tc?"試玩 A/B":"Try a question"}</button> :
          <button type="button" id="hero-browse-cards-btn" onClick={onBrowseAllCards}>{tc ? `瀏覽 ${data.cards.length} 張卡` : `Browse ${data.cards.length} cards`}</button>}
          {resume ? <button type="button" onClick={()=>setConfirm(true)}>{tc?"重新開始":"Start over"}</button>
          : <details className="launch-samples">
            <summary>{tc?"示範報告":"Sample story"}</summary>
            <div>
              {([["tech","創科編程","AI & tech"],["healthNoBlood","關懷他人","Helping people"],["creative","創意設計","Design"],["applied","動手製作","Hands-on"]] as const).map(([key,zh,en])=>
                <button type="button" id={"demo-preset-"+key} key={key} onClick={()=>onApplyPreset(key)}>{tc?zh:en}</button>)}
            </div>
          </details>}
        </div>
        {resume && confirm && <div className="launch-reset" role="group" aria-label={tc?"清除本次答案":"Reset activity"}>
          <p>{tc?"清除此分頁的答案？已下載的進度檔會保留。":"Clear answers from this tab? Downloaded files will remain."}</p>
          <button type="button" onClick={()=>setConfirm(false)}>{tc?"保留":"Keep"}</button>
          <button type="button" onClick={reset}>{tc?"清除":"Clear"}</button>
        </div>}
        </div>
        <div className="cover-links">
          <button type="button" id="quiz-guide" onClick={()=>onGuide("riasec")}>{tc ? "認識 RIASEC" : "About RIASEC"}<ChevronRight size={16} aria-hidden="true"/></button>
          <button type="button" id="quiz-characters" onClick={()=>onGuide("characters")}>{tc ? "120 個角色" : "120 characters"}<ChevronRight size={16} aria-hidden="true"/></button>
        </div>
        {!resume && <a className="format-link" target="_blank" rel="noopener noreferrer"
          href={(location.protocol==="file:" ? "./" : import.meta.env.BASE_URL)+"education/hybrid.html#"+lang}>
          {tc?"兩種作答方式有何分別？":"How do the two formats differ?"}
        </a>}
      </div>
    </div>
  </section>;
}

function OneAtATime({quiz, lang, data, onChangeQuiz: update, onRunAnalysis: finish}: QuizCompassProps) {
  const tc = lang === "tc";
  const {step, phase, index, count, questions, legacy, pairs, preference, firstChoice, firstExtra, firstPreference,
    firstOptional, pendingPairStep, section, sections} = journeyFor(quiz);
  const direct = quiz.mode === "ratings";
  const rating = phase === "ratings";
  const levels = direct ? ratingScale : feelings;
  const choice = phase === "choice" || phase === "refine";
  const item = questions[index];
  const pair = legacy[index];
  const scene = choice ? pairs[step-firstChoice] : undefined;
  const ready = phase === "ready";
  const [locked,lock] = useState(false);
  const gate = useRef<ReturnType<typeof window.setTimeout> | null>(null);
  const current = useRef<HTMLElement>(null);
  const hasAnswers = questions.every(q=>quiz.riasecAnswers[q.id] !== undefined);
  const titles:Record<string,string> = tc
    ? { ratings:direct ? "活動評分" : "暖身", choice:"選擇", refine:"再試試", style:"工作偏好", ready:"完成", optional:"補充資料" }
    : { ratings:direct ? "Activities" : "Warm-up", choice:"Choices", refine:"More pairs", style:"Style", ready:"Done", optional:"Extras" };
  const progress = ((index + 1) / count)*100;
  const optional = phase==="style" || phase==="optional";
  const reviewTitle = tc ? (choice ? "核對配對" : "修改評分") : "Review";
  const coreComplete = phase==="style" && index===0 && !quiz.editing;
  const skippedPairs = coreComplete ? pairs.flatMap((pair,i) =>
    quiz.pairs?.[pair.id]==="skip" ? [{pair,position:firstChoice+i}] : []) : [];
  const stages = optional || ready ? [sections[section]] : sections.slice(0,-3);
  const active = rating ? quiz.riasecAnswers[item.id] : undefined;
  const go = (next: QuizInput, position: number) => update({...next,step:position,resumeAt:undefined});
  const pause = () => update(pauseQuiz(quiz));
  const previous = () => {
    if (quiz.reviewReturn) return go({...quiz,reviewReturn:undefined},quiz.reviewReturn);
    if (step === 1) return hasAnswers || active !== undefined ? pause() : go(quiz, 0);
    if (step === firstPreference && quiz.skippedChoiceAt != null) {
      return go({ ...quiz, skippedChoiceAt: undefined }, quiz.skippedChoiceAt);
    }
    go(quiz, step - 1);
  };
  const advance = (next: QuizInput) => {
    if (gate.current !== null) return;
    // Show a single, deliberate selection before moving. Store the answer
    // immediately, so switching language or leaving never loses the tap.
    // Home can be tapped during the short animation before the timer fires.
    const destination = next.reviewReturn ?? step+1;
    const accepted = next.reviewReturn ? {...next,reviewReturn:undefined} : next;
    update({ ...accepted, resumeAt: destination });
    lock(true);
    gate.current = window.setTimeout(()=>{
      gate.current=null;
      lock(false);
      go(accepted,destination);
    },window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 100 : 260);
  };
  useEffect(()=>()=>{if(gate.current!==null) window.clearTimeout(gate.current);},[]);
  useLayoutEffect(()=>{
    window.scrollTo({top:0,behavior:"instant"});
    current.current?.querySelector<HTMLElement>(coreComplete?"#activity-complete":"#quest-prompt")?.focus({preventScroll:true});
  },[step,quiz.reviewReturn,coreComplete]);
  const upcoming = step < firstChoice-1 ? activityPictures[questions[index+1].id]
    : pairs[step+1-firstChoice]?.a.art;
  useEffect(()=>{
    if (upcoming) {
      new Image().src = upcoming.includes("/") ? getActivityArtSrc(upcoming) : getArtProps(upcoming).src;
    }
  },[upcoming]);

  const answer = (v: number) => {
    const next = { ...quiz, riasecAnswers:{...quiz.riasecAnswers,[item.id]:v},
      duelAnswers:active===v ? quiz.duelAnswers : {}, skippedChoiceAt:undefined };
    advance(direct || isAdapted ? next : onRoute(next));
  };
  const graded = (v: ReturnType<typeof scaleAnswer>) => {
    if (!scene) return;
    const next=onRoute({...quiz, pairs:{...quiz.pairs,[scene.id]:v}});
    if (quiz.reviewReturn || (phase==="refine" && pendingPairStep===step && !quiz.editing)) {
      // Revising a core skip may replace, add or remove follow-up scenes.
      // Ask only the gaps on this route. Keep ordinary Back and report
      // editing sequential when the current pair already has an answer.
      const route=journeyFor(next);
      next.reviewReturn=route.pendingPairStep ?? route.firstPreference;
    }
    advance(next);
  };
  // A tap on a non-interactive illustration can move focus to the page.
  // Keep numeric shortcuts working in that case, without making the art a control.
  useEffect(() => {
    if ((!scene && !(direct && rating)) || locked) return;
    function onPageKey(e: KeyboardEvent) {
      if (e.target !== document.body || e.repeat || e.isComposing || e.altKey || e.ctrlKey || e.metaKey ||
        e.shiftKey || e.defaultPrevented || !/^[1-7]$/.test(e.key) || (scene && Number(e.key)>5) ||
        document.querySelector('dialog[open], [aria-modal=true]')) return;
      const option = current.current?.querySelector<HTMLButtonElement>(rating
        ? "#activity-" + index + "-" + (Number(e.key)-1) : "#prefer-" + e.key);
      if (option) { e.preventDefault(); option.click(); }
    }
    document.addEventListener("keydown", onPageKey);
    return () => document.removeEventListener("keydown", onPageKey);
  }, [locked, scene, rating, direct, index]);
  const pick = (v: RiasecKey|"tie") => advance({...quiz,duelAnswers:{...quiz.duelAnswers,[pair.id]:v}});
  const afterSchool = quiz.form==="adult" || quiz.form==="university";
  const isAdapted = quiz.mode==="minip30" && hasMiniIp;
  const label = ready ? titles.ready : tc ? `${titles[phase]}第 ${index+1} 題，共 ${count} 題`
    : `${titles[phase]}, ${index+1} of ${count}`;
  return <section id="view-quiz" className="journey-frame" data-quiz-phase={phase} data-format={quiz.mode} ref={current}
    onKeyDown={e=>{
      if(e.repeat && ["Enter"," "].includes(e.key)) e.preventDefault();
      if(e.repeat || locked || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.nativeEvent.isComposing || e.target instanceof HTMLTextAreaElement) return;
      if(rating && /^[1-7]$/.test(e.key) && Number(e.key)<=levels.length) { e.preventDefault(); answer(Number(e.key)-1); }
      else if(scene && /^[1-5]$/.test(e.key)) { e.preventDefault(); graded(scaleAnswer(scene,!!quiz.mirror,Number(e.key)-1)); }
      else if(e.key==="Escape") { e.preventDefault();pause(); }
    }}>
    <div className="journey-column" data-busy={locked || undefined} aria-busy={locked || undefined}>
      <div className="journey-current">
        <button type="button" id="quiz-prev-btn" onClick={previous} disabled={locked}><Undo2 aria-hidden="true"/>{tc?"返回":"Back"}</button>
        <div className="journey-count" id={rating?"likert-answered-counter":choice?"duel-answered-counter":"pref-counter"}>
          <span>{quiz.reviewReturn?reviewTitle:optional?(tc?"選填":"Optional"):titles[phase]}</span>{!ready && <><strong>{index+1}</strong><span>/ {count}</span></>}
        </div>
        <button type="button" id="quiz-pause-btn" disabled={locked} onClick={pause}><Pause aria-hidden="true"/>{tc?"暫停":"Pause"}</button>
      </div>
      <div aria-label={titles[phase]} className="journey-progress" role="progressbar" aria-valuemin={0} aria-valuemax={count} aria-valuenow={index+1} aria-valuetext={label}>
        {stages.map(({count:size,phase:name}, i) => (
          <div key={i} style={{flexGrow:name==="refine"?4:size}} aria-hidden="true">
            <i style={{width:(optional||ready?progress:i<section?100:i===section?progress:0)+"%"}}/>
          </div>
        ))}
      </div>
      <div className="journey-layout">
        <div className="journey-page" key={phase+index} data-complete={coreComplete||undefined}>
          {coreComplete && <div className="core-complete">
            <h2 tabIndex={-1} id="activity-complete"><CircleCheck size={23} aria-hidden="true"/>
              {tc?"興趣測驗已完成":"Your results are ready"}</h2>
            <div className="complete-actions">
              <button type="button" id="quiz-skip-preferences" disabled={locked} onClick={()=>finish()}>
                <Sparkles aria-hidden="true" size={18}/>{tc?"看我的職涯故事":"See my story"}
              </button>
              <button type="button" id="quiz-full-report" disabled={locked} onClick={()=>finish(true)}>
                <FileText aria-hidden="true" size={18}/>{tc?"直接看報告":"Full report"}
              </button>
            </div>
            {direct && <AnswerReview lang={lang} quiz={quiz} disabled={locked} onSelect={update}/>}
            {skippedPairs.length>0 && <details id="skipped-pair-list">
              <summary>{tc?"核對已略過的配對":"Review skipped pairs"} · {skippedPairs.length}</summary>
              <p>{tc?"按「返回」可保留原來的選擇。更改答案後，可能會有新的跟進題。"
                :"Back keeps your original choice. Changing an answer may bring up new follow-ups."}</p>
              {skippedPairs.map(({pair,position})=>
                <button key={pair.id} type="button" disabled={locked}
                  onClick={()=>go({...quiz,reviewReturn:firstPreference},position)}>
                  <strong>{pair.revisit?titles.refine:titles.choice} {position-(pair.revisit?firstExtra:firstChoice)+1} · {pair[lang]}</strong>
                  {visiblePair(pair,quiz.mirror).map(task=><span key={task.area}>{task[lang]}</span>)}
                </button>)}
            </details>}
          </div>}
          {rating ? <>
            <ActivityScene picture={activityPictures[item.id]}/>
            <div className="journey-reply">
              {direct && <p className="rate-stem" id="rate-stem">{tc?"你會有多喜歡這項活動？":"How much would you enjoy this activity?"}</p>}
              {isAdapted && <p className="adapted-intro">{tc?"你有多想試試？":"How much would you enjoy this?"}</p>}
              <h1 className="journey-question" id="quest-prompt" tabIndex={-1}>
                <span className="reader-only">{label}{tc?"。":". "}</span>
                {tc && item.phrases_tc ? <span className="prompt-phrases">
                  <span>{item.phrases_tc[0]}</span><span>{item.phrases_tc[1]}</span>
                </span> : item[lang]}
              </h1>
              <div className={direct ? "feelings rating-levels" : "feelings"} role="group" aria-labelledby={direct ? "rate-stem quest-prompt" : "quest-prompt"} id={"activity-row-"+index}>
                {levels.map((f,n)=><button type="button" className="feeling" key={n} id={`activity-${index}-${n}`}
                  aria-pressed={active===n} aria-keyshortcuts={String(n+1)} onClick={()=>answer(n)}>
                  {direct ? <span className="level-value">{n+1}</span> :
                    <span className="expression">{active===n?<Check strokeWidth={3} aria-hidden="true"/>:<Expression value={n}/>}</span>}
                  <span className="level-label">{f[lang]}</span>
                </button>)}
              </div>
              {direct && <button type="button" id="rate-skip" className="pair-unsure" aria-pressed={active===SKIP_RATING}
                onClick={()=>answer(SKIP_RATING)}>{active===SKIP_RATING && <Check aria-hidden="true" size={16}/>}
                {tc ? "未能判斷，略過這題" : "Can’t tell yet · Skip this activity"}</button>}
            </div>
          </> : scene ? <ActivityPair scene={scene} lang={lang} progress={label}
            mirror={quiz.mirror} answer={quiz.pairs?.[scene.id]} onAnswer={graded}/>
          : choice ? <div className="journey-pair">
            <h1 className="journey-question" id="quest-prompt" tabIndex={-1}>
              <span className="reader-only">{label}{tc?"。":". "}</span>{tc?"你會先試哪一項？":"Which would you try first?"}
            </h1>
            <ProjectChoice pair={[pair.a,pair.b]} scene={pair.scenarioIdx} lang={lang} choice={quiz.duelAnswers[pair.id]} onPick={pick} short/>
          </div> : ready ? <div className="choice-ready">
            <div className="start-art"><PaperScene sky="sunset"/></div>
            <h1 className="journey-question" id="quest-prompt" tabIndex={-1}>{tc?"你的職涯故事準備好了！":"Your career story is ready"}</h1>
            <button className="journey-primary" id="view-story" type="button" onClick={()=>finish()}>
              <Sparkles aria-hidden="true" size={21}/>{tc?"看我的職涯故事":"See my career story"}
            </button>
            <button className="complete-report" type="button" onClick={()=>finish(true)}>{tc?"直接看完整報告":"Open full report"}</button>
            <button id="add-context" type="button" onClick={()=>go(quiz,firstOptional)}>
              {afterSchool ? tc ? "選填強項和技能" : "Add strengths and skills" : tc ? "選填強項和學習興趣" : "Add strengths and study interests"}
            </button>
          </div> : <QuizPreferences page={preference} firstStyle={phase==="style" && index===0} data={data} lang={lang} quiz={quiz} onUpdate={update} onAdvance={next => advance({
            ...next, answeredPreferences: [...new Set([...(next.answeredPreferences ?? []), preference])],
          })} onFinish={()=>finish()}/>}
        </div>
      </div>
      <div className="journey-exit">
        {rating && quiz.reviewReturn && <p className="journey-hint">{tc?"重新評分後會返回原來的進度。按「返回」可保留原來的答案。":"Rate again to resume, or go back to keep your answer."}</p>}
        {rating && !quiz.editing && !quiz.reviewReturn && <p className="journey-hint">{direct && index===0 ?
          (tc?"按喜歡程度選 1 至 7，選好便會前往下一題。":"Choose 1–7 by interest. The next activity opens automatically.") : direct ? (tc?"按喜好作答，暫時不用考慮經驗、薪酬或入職要求。":"Focus on enjoyment. Set aside experience, pay and qualifications.")
          : tc?"想想自己有多想試，無需經驗。":"Choose by interest. No experience needed."}</p>}
        {choice && !scene && <button type="button" className="quiet-action" id="quiz-next-btn" disabled={locked} onClick={()=>go({...quiz,skippedChoiceAt:step},firstPreference)}>{tc?"略過餘下回合":"Skip remaining choices"}</button>}
        {!rating && !choice && !ready && !coreComplete && preference!=="note" && <button type="button" className="quiet-action" id="quiz-skip-preferences" disabled={locked} onClick={()=>finish()}>
          {quiz.editing
            ? (tc?"沿用目前偏好，查看結果":"Keep current preferences and see results")
            : (tc?"略過餘下偏好，查看結果":"Skip the rest and see results")}
        </button>}
        {quiz.editing && hasAnswers && !quiz.reviewReturn && (rating || choice) && <div className="edit-jumps">
          {direct && <AnswerReview quiz={quiz} lang={lang} onSelect={update} disabled={locked}/>}
          {rating && !direct && <button type="button" disabled={locked} onClick={()=>go(quiz,firstChoice)}>{titles.choice}</button>}
          {pendingPairStep === step
            ? <p className="journey-hint">{tc?"這是新配對，請選擇或略過。":"New pair. Choose an option or skip."}</p>
            : pendingPairStep !== null
            ? <button type="button" disabled={locked} id="review-next" onClick={()=>go(quiz,pendingPairStep)}>
                {tc?"回答新配對":"See new pairs"}
              </button>
            : <>
              <button type="button" disabled={locked} onClick={()=>go({...quiz,skippedChoiceAt:step},firstPreference)}>{titles.style}</button>
              <button type="button" disabled={locked} onClick={()=>finish()}>{tc?"更新報告":"Update report"}</button>
            </>}
        </div>}
      </div>
    </div>
  </section>;
}

export function QuizCompass(props: QuizCompassProps) {
  if(props.aiResult) return <CareerReport {...props} aiResult={props.aiResult}/>;
  if (props.quiz.practice) return <Practice lang={props.lang} onClose={start=>{
    const next = {...props.quiz, practice:false, step:0};
    props.onChangeQuiz(start ? quickStart(next) : next);
  }}/>;
  return props.quiz.step===0 ? <FirstPage {...props}/> : <OneAtATime {...props}/>;
}
