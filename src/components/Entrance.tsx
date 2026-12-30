import { useState } from "react";
import { BookOpen, BookOpenText, Check, ClipboardList, Compass, Eye, FileText, Hammer, HeartHandshake,
  Layers, LockKeyhole, Megaphone, Palette, Play, Search, SlidersHorizontal, UsersRound } from "lucide-react";
import { createDefaultQuizInput, RIASEC_KEYS } from "../engine/quizDefaults.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { readingCovers } from "../engine/readingCovers.ts";
import { concertScenes } from "../engine/concertScenes.ts";
import { ReadingScene } from "./ReadingScene.tsx";
import { detailTrigger } from "./detailTrigger.ts";
import { areas } from "../engine/interestAreas.ts";
import { changeStage, pastSchool } from "../engine/pathways.ts";
import type { Checkpoint } from "../engine/visitorJourney.ts";
import { exampleReport, readingUrl, sampleUrl, welcomeCast } from "../utils/entrance.ts";
import { getArtProps } from "../utils/layeredArt.ts";
import { StagePicker } from "./StagePicker.tsx";
import { RestoreProgress, type RestoreAction } from "./RestoreProgress.tsx";
import { PaperFigure } from "./PaperFigure.tsx";
import { ResearchLink } from "./ResearchLink.tsx";
import type { Lang, QuizInput, RiasecKey } from "../types/career.ts";
import "./entrance.css";

const symbols = {R: Hammer, I: Search, A: Palette, S: HeartHandshake, E: Megaphone, C: ClipboardList};
type Props = {
  lang:Lang; quiz:QuizInput; hasResult:boolean; isSample:boolean; progress?:Checkpoint;
  result?:{code:string; title:string}; chapter?:number;
  onChange:(quiz:QuizInput)=>void; onStart:()=>void; onSettings:()=>void; onOwnQuiz:()=>void;
  onCards:()=>void; onGuide:()=>void; onCharacters:(key?:RiasecKey)=>void; onProfile:(code:string)=>void;
  onContinueStory:()=>void;
  onRestore:RestoreAction;
  onJob:(slug:string,order:string[])=>void;
};

function Example({lang,href,onProfile,onJob}:Pick<Props,"lang"|"onProfile"|"onJob"> & {href:string}) {
  const tc=lang==="tc";
  const demo=exampleReport;
  return <section className="entry-example" aria-labelledby="example-heading">
    <div className="example-copy">
      <p className="entry-kicker"><FileText size={18} aria-hidden="true"/>{tc?"示範報告":"Sample report"}</p>
      <h2 id="example-heading">{tc?"測驗後，會看到甚麼？":"What will you discover?"}</h2>
      <p>{tc?"這位示範者最喜歡創作（A），其次是帶動他人（E）和幫助別人（S）。這三項興趣組成了 AES「暖心先行者」。":"In this example, creating (A) comes first, followed by bringing people on board (E) and helping them (S). Together, they form AES, the Warm-hearted Trailblazer."}</p>
      <p>{tc?"報告會用六項興趣分數比較 923 個職業。百分比表示興趣有多相似，與能力無關。":"Your report compares all six interests with 923 careers. A higher percentage means closer interests, regardless of ability."}</p>
      <a href={href} target="_blank" rel="noopener noreferrer"><Eye aria-hidden="true" size={18}/>{tc?"查看完整示範報告":"Open the sample report"}</a>
    </div>
    <div className="example-result">
      <button className="example-character" type="button" onClick={()=>onProfile(demo.code)}>
        <PaperFigure item={demo} alt="" lazy/>
        <span className="example-mix" aria-hidden="true">{[...demo.code].map(k=><i key={k} data-interest={k}/>)}</span>
        <strong>{demo.code}</strong><span>{demo[lang]}</span>
      </button>
      <div className="example-matches">
        <strong>{tc?"示範配對 · 首三位":"Sample matches"}</strong>
        {demo.jobs.map(job=><button key={job.slug} type="button"
          {...detailTrigger(()=>onJob(job.slug,demo.jobs.map(item=>item.slug)))}>
          <img width="64" height="62" loading="lazy" src={getArtProps(job.slug).src} alt=""/>
          <span>{job[lang]}</span><b>{job.percent}%</b>
        </button>)}
      </div>
    </div>
  </section>;
}

export function Entrance({lang,quiz,hasResult,isSample,progress,result,chapter,onChange,onStart,onSettings,onOwnQuiz,onGuide,onCards,onCharacters,onProfile,onContinueStory,onJob,onRestore}:Props) {
  const tc=lang==="tc";
  const [area,pick]=useState<RiasecKey>("R");
  const [formats,setFormats]=useState(false);
  const info=areas[area][lang];
  const current=new URL(location.href);
  const resume=!hasResult && !!(quiz.step || quiz.resumeAt);
  const fresh=!hasResult && !resume;
  const pairs=quiz.mode==="hybrid";
  const start=hasResult ? isSample ? (tc?"自己試做":"Take the quiz") : (tc?"開啟我的報告":"Open my report")
    : resume ? (tc?"繼續測驗":"Resume quiz") : (tc?"免費開始測驗":"Start free quiz");
  const example=sampleUrl(current,lang,quiz.form).href;
  const base=location.protocol==="file:" ? "./" : import.meta.env.BASE_URL;
  const introduction=quiz.form==="adult"
    ? tc?"從喜歡的活動找出你的興趣角色，看看現職有哪些地方適合你，也探索轉職方向。"
      :"Find your interest profile, see what fits in your current role and explore a career change."
    : pastSchool(quiz.form)
    ? tc?"從喜歡的活動找出你的興趣角色，為實習和第一份工作找方向。"
      :"Discover your interest profile and explore internships and first jobs you might enjoy."
    : tc?"從喜歡的活動找出你的興趣角色，看看哪些職業值得探索，為選科找方向。"
      :"Discover your interest profile and explore careers that can guide your subject choices.";
  const launch=isSample?onOwnQuiz:onStart;
  return <div id="view-home" className="entrance" data-state={fresh?"new":resume?"paused":"finished"}>
    <section className="entry-hero" aria-labelledby="entry-title">
      <div className="entry-copy">
        <p className="entry-kicker"><Compass aria-hidden="true" size={19}/>{tc?"RIASEC 職業興趣測驗":"RIASEC career interest quiz"}</p>
        {fresh ? <>
          <h1 id="entry-title">{tc?<>你喜歡做的事，<br/>能變成<em>甚麼工作</em>？</>:<>What work would <br/>you <em>enjoy doing?</em></>}</h1>
          <p className="entry-intro" aria-live="polite" aria-atomic="true">{introduction}</p>
          <StagePicker quiz={quiz} lang={lang} onChange={onChange} compact/>
        </> : resume ? <>
          <h1 id="entry-title">{tc?<>歡迎回來！<br/><em>繼續上次的探索</em></>:<>Welcome back!<br/><em>Pick up here.</em></>}</h1>
          {progress && <div className="entry-progress">
            <p><strong>{progress.label}</strong><span>{progress.phase!=="ready" && (tc?"第 "+progress.position+" 項，共 "+progress.total+" 項":"Item "+progress.position+" of "+progress.total)}</span></p>
            <progress max={progress.total} value={progress.phase==="ready"?1:progress.position-1} aria-label={progress.label}/>
          </div>}
          <p className="entry-intro">{tc?"之前的選擇仍在這個分頁。你可以隨時暫停，回看或修改答案。":"Your choices are still in this tab. Pause whenever you want to check or change an answer."}</p>
        </> : <>
          <h1 id="entry-title">{isSample?(tc?"這是一份示範報告":"Explore a sample report"):result?<><em>{result.code}</em><br/>{result.title}</>:(tc?"你的興趣報告":"Your interest report")}</h1>
          <p className="entry-intro">{isSample?(tc?"用自己的答案，找出你感興趣的職業。":"Use your own answers to discover careers you might enjoy."):
            tc?"重看你喜歡的活動，挑選有興趣的職業卡作比較，或下載完整報告。":"Revisit your favourite activities, compare career cards or download your full report."}</p>
        </>}
        <div className="entry-launch">
          <button id="entry-start" type="button" className="entry-start" onClick={launch}
            aria-describedby={isSample?undefined:"entry-privacy"}>
            {hasResult&&!isSample?<FileText aria-hidden="true" size={21}/>:<Play size={18} fill="currentColor" aria-hidden="true"/>}{start}
          </button>
          {hasResult && (isSample?<button type="button" onClick={onStart}><Eye aria-hidden="true" size={18}/>{chapter?(tc?"繼續示範故事":"Resume sample story"):(tc?"返回示範":"View sample")}</button>
            :<button id="entry-story" type="button" onClick={onContinueStory}><BookOpen size={18} aria-hidden="true"/>{chapter?(tc?"繼續故事":"Resume story"):(tc?"重溫故事":"Replay story")}</button>)}
          {fresh && <a href={example} target="_blank" rel="noopener noreferrer" id="entry-sample"
            aria-label={tc?"試看報告（在新分頁開啟）":"Sample report (opens in a new tab)"}>
            <Eye size={18} aria-hidden="true"/>{tc?"試看報告":"Sample report"}</a>}
          {resume && <button type="button" id="entry-review" onClick={onSettings}>
            <ClipboardList aria-hidden="true" size={17}/>{tc?"查看進度":"Progress"}</button>}
        </div>
        {!isSample && <p className="entry-private" id="entry-privacy"><LockKeyhole size={15} aria-hidden="true"/><span>
          <strong>{tc?"重新整理或關閉分頁會清除答案。":"Refreshing or closing this tab clears answers."}</strong>{" "}
          {hasResult ? tc?"可在報告下載進度檔。":"Save a progress file from your report."
            : tc?"按「暫停」可下載進度檔。":"Pause to save a file."}</span></p>}
        {fresh && <>
          <div className="entry-mode">
            <span>{pairs ? tc?"6 項暖身 · 15 組配對 + 3 至 5 組跟進題":"6 warm-ups · 15 pairs + 3–5 follow-ups"
              :tc?"30 項活動 · 7 級評分":"30 activities · 7-point scale"}</span>
            <button type="button" id="entry-settings" aria-expanded={formats} aria-controls="entry-formats" onClick={()=>setFormats(!formats)}><SlidersHorizontal size={16} aria-hidden="true"/>
              {tc?"作答方式":"Quiz options"}</button>
          </div>
          <div id="entry-formats" hidden={!formats}>
            <div role="group" aria-label={tc?"作答方式":"Question format"}>
              {(["ratings","hybrid"] as const).map(mode=><button type="button" key={mode}
                id={"entry-mode-"+mode} aria-pressed={mode===quiz.mode} onClick={()=>{
                  if (mode!==quiz.mode) onChange(changeStage(createDefaultQuizInput(mode),quiz.form));
                }}>
                <span>{mode===quiz.mode && <Check size={16} aria-hidden="true"/>}
                  {mode==="ratings"?(tc?"逐項評分":"Individual ratings"):(tc?"圖像配對":"Picture pairs")}</span>
                {mode==="ratings"?(tc?"逐一評分，表達喜歡程度。":"Rate how much you’d enjoy each activity."):(tc?"先比較 15 組，再答 3 至 5 組。可選一樣喜歡。":"15 pairs, then 3–5 follow-ups. You can like both equally.")}
              </button>)}
            </div>
            <button id="entry-advanced" type="button" onClick={onSettings}>{tc?"查看詳細設定和示範":"More options and examples"}</button>
          </div>
        </>}
        {fresh && <RestoreProgress lang={lang} onRestore={onRestore}/>}
      </div>
      <div className="entry-scene">
        <img className="entry-harbour" alt="" src={base+"scenes/harbour.webp"} width="1536" height="1024" fetchPriority="high"/>
        <div aria-hidden="true" className="entry-flags">
          {RIASEC_KEYS.map(letter=><span key={letter} data-interest={letter}>{letter}</span>)}
        </div>
        <div className="entry-cast">
          {welcomeCast.map(item=><button type="button" key={item.code} onClick={()=>onProfile(item.code)}
            aria-label={tc?"認識 "+item.code+" 角色":"Meet the "+item.code+" character"}>
            <PaperFigure item={item} alt=""/><b>{item.code}</b>
          </button>)}
        </div>
      </div>
    </section>

    {fresh && <Example lang={lang} href={example} onProfile={onProfile} onJob={onJob}/>}

    <section className="entry-interests" aria-labelledby="entry-areas">
      <div className="entry-heading"><div>
        <h2 id="entry-areas">{tc?"RIASEC 是甚麼？":"What is RIASEC?"}</h2>
        <p>{tc?"霍蘭德把職業興趣分成六類。點選一個字母，看看哪種滿足感最像你的心情。":"Holland described six kinds of career interests. Choose a letter to see which part of an activity draws you in."}</p>
      </div><a href={readingUrl(current,lang,"learn").href} target="_blank" rel="noopener noreferrer">
        <BookOpenText size={18} aria-hidden="true"/>{tc?"完整指南":"Read the guide"}</a></div>
      <div className="entry-six" role="group" aria-labelledby="entry-areas">
        {RIASEC_KEYS.map(k=>{
          const Icon=symbols[k];
          return <button type="button" data-interest={k} key={k} aria-pressed={area===k}
            aria-controls="entry-area-detail" onClick={()=>pick(k)}>
            <span><b>{k}</b><Icon size={26} aria-hidden="true"/></span>{interestLabels[k][lang]}
          </button>;
        })}
      </div>
      <div className="entry-detail" data-interest={area} id="entry-area-detail">
        <ReadingScene scene={concertScenes[area]} lang={lang}/>
        <div aria-live="polite" aria-atomic="true">
          <span className="entry-role">{area} · {interestLabels[area][lang]}</span>
          <strong>{info.question}</strong>
          <p>{info.detail}</p>
          <button type="button" onClick={()=>onCharacters(area)}><UsersRound size={18} aria-hidden="true"/>
            {tc?"看 "+area+" 開首的角色":"Meet "+area+" characters"}</button>
        </div>
      </div>
    </section>
    <div className="entry-choices">
      <button onClick={()=>onCharacters()}><UsersRound size={18} aria-hidden="true"/>{tc?"120 個角色":"120 characters"}</button>
      <button onClick={onCards}><Layers size={18} aria-hidden="true"/>{tc?"923 張職業卡":"923 career cards"}</button>
      <button onClick={onGuide}>{tc?"試組三個字母":"Try a code"}</button>
    </div>
    <section className="entry-read">
      <h2>{tc?"讀懂結果，想想下一步":"Make sense of your results"}</h2>
      <div className="entry-reading">
        <a href={readingUrl(current,lang,"learn").href} target="_blank" rel="noopener noreferrer">
          <ReadingScene scene={readingCovers.guide} lang={lang}/><BookOpenText aria-hidden="true"/>
          <strong>{tc?"RIASEC 完整指南":"RIASEC handbook"}</strong>
          <span>{tc?"六角形、分數、同分和相似度怎樣讀？":"Read the hexagon, scores, ties and match percentages."}</span></a>
        <a href={readingUrl(current,lang,"blog").href} target="_blank" rel="noopener noreferrer" id="entry-blog">
          <ReadingScene scene={readingCovers.blog} lang={lang}/><BookOpen aria-hidden="true"/>
          <strong>{tc?"生涯網誌":"Career blog"}</strong>
          <span>{tc?"選科、求職、與家人商量時，怎樣用興趣作參考？":"Use interests to weigh a course, a job or a family decision."}</span></a>
        <div><ReadingScene scene={readingCovers.library} lang={lang}/><ResearchLink lang={lang}/>
          <span>{tc?"查閱研究原文、香港資源和應用限制。":"Find original research, Hong Kong resources and limits."}</span></div>
      </div>
      <button type="button" className="entry-start" onClick={launch}><Compass size={21} aria-hidden="true"/>{start}</button>
    </section>
  </div>;
}
