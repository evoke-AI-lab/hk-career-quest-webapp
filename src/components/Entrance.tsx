import { useState, type CSSProperties } from "react";
import { BookOpen, BookOpenText, ClipboardList, Compass, Eye, FileText, Hammer, HeartHandshake,
  Layers, LockKeyhole, Megaphone, Palette, Search, SlidersHorizontal, UsersRound } from "lucide-react";
import { RIASEC_KEYS } from "../engine/quizDefaults.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { readingCovers } from "../engine/readingCovers.ts";
import { concertScenes } from "../engine/concertScenes.ts";
import { ReadingScene } from "./ReadingScene.tsx";
import { areas } from "../engine/interestAreas.ts";
import { readingUrl, sampleUrl, welcomeCast } from "../utils/entrance.ts";
import { StagePicker } from "./StagePicker.tsx";
import { PaperFigure } from "./PaperFigure.tsx";
import { ResearchLink } from "./ResearchLink.tsx";
import type { Lang, QuizInput, RiasecKey } from "../types/career.ts";
import "./entrance.css";

const symbols = {R: Hammer, I: Search, A: Palette, S: HeartHandshake, E: Megaphone, C: ClipboardList};
type Props = {
  lang:Lang; quiz:QuizInput; hasResult:boolean; isSample:boolean;
  onChange:(quiz:QuizInput)=>void; onStart:()=>void; onSettings:()=>void; onOwnQuiz:()=>void;
  onCards:()=>void; onGuide:()=>void; onCharacters:(key?:RiasecKey)=>void; onProfile:(code:string)=>void;
};

export function Entrance({lang,quiz,hasResult,isSample,onChange,onStart,onSettings,onOwnQuiz,onGuide,onCards,onCharacters,onProfile}:Props) {
  const tc=lang==="tc";
  const [area,pick]=useState<RiasecKey>("R");
  const info=areas[area][lang];
  const current=new URL(location.href);
  const resume=!!(quiz.step || quiz.resumeAt);
  const pairs=quiz.mode==="hybrid";
  const start=hasResult ? isSample ? (tc?"返回示範報告":"Return to sample") : (tc?"開啟我的報告":"Open my report")
    : resume ? (tc?"繼續測驗":"Resume quiz") : (tc?"開始測驗":"Start the quiz");
  const example=sampleUrl(current,lang).href;
  const base=location.protocol==="file:" ? "./" : import.meta.env.BASE_URL;
  return <div id="view-home" className="entrance">
    <section className="entry-hero" aria-labelledby="entry-title">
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
      <div className="entry-copy">
        <p className="entry-kicker"><Compass aria-hidden="true" size={19}/>{tc?"霍蘭德職業興趣探索":"Holland career interests"} · RIASEC</p>
        <h1 id="entry-title">{tc?<>做甚麼事，<br/>會讓你<em>忘了時間</em>？</>:<>What makes you<br/><em>lose track of time?</em></>}</h1>
        <p className="entry-intro">{tc?"從你喜歡的活動出發，認識六種興趣，找出你的三個字母、摺紙角色和相關職業。":"Explore six interests through activities you enjoy. Discover your three-letter code, a paper character and careers worth a closer look."}</p>
        {!hasResult && !resume && <StagePicker quiz={quiz} lang={lang} onChange={onChange} compact/>}
        <div className="entry-launch">
          <button id="entry-start" type="button" className="entry-start" onClick={isSample?onOwnQuiz:onStart}>
            {hasResult&&!isSample?<FileText aria-hidden="true" size={21}/>:<Compass size={22} aria-hidden="true"/>}{isSample?(tc?"自己試做":"Take the quiz"):start}
          </button>
          {hasResult&&isSample&&<button type="button" onClick={onStart}><Eye aria-hidden="true" size={18}/>{start}</button>}
          {!hasResult && <a href={example} target="_blank" rel="noopener noreferrer" id="entry-sample">
            <Eye size={18} aria-hidden="true"/>{tc?"試看報告":"Sample report"}</a>}
        </div>
        {!hasResult && !resume && <div className="entry-mode">
          <span>{pairs ? tc?"6 項暖身 · 18 至 20 組圖片":"6 warm-ups · 18–20 pairs"
            :tc?"30 項活動 · 7 級評分":"30 activities · 7-point scale"}</span>
          <button type="button" id="entry-settings" onClick={onSettings}><SlidersHorizontal size={15} aria-hidden="true"/>
            {tc?"更改作答方式":"Quiz options"}</button>
        </div>}
        <p className="entry-private"><LockKeyhole size={15} aria-hidden="true"/>{tc?"答案只留在這個分頁，離開前請下載報告。":"Answers stay in this tab. Save your report before closing it."}</p>
      </div>
    </section>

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
    <section className="entry-example">
      <div className="entry-poster" aria-hidden="true">
        <div className="entry-postcard">
          <PaperFigure item={welcomeCast[0]} alt="" lazy/>
          <b>SIA</b><span>{tc?"知心傾聽者":"Empathetic Listener"}</span>
        </div>
        <div className="entry-colour-key">
          {(["S","I","A"] as const).map((letter,i)=><p key={letter} data-interest={letter} style={{"--tilt":(i-1)*-3+"deg"} as CSSProperties}>
            <b>{letter}</b>{interestLabels[letter][lang]}</p>)}
        </div>
      </div>
      <div>
        <p className="entry-kicker">{tc?"示範角色 · SIA":"Example character · SIA"}</p>
        <h2>{tc?"為甚麼是這三個字母？":"How do three letters fit together?"}</h2>
        <p>{tc?"同樣是聆聽，有人想讓對方感到被理解（S），也想弄清事情的來龍去脈（I），再替難以說出口的感受找一個貼切的比喻（A）。這就是 SIA「知心傾聽者」的一種讀法。":"For SIA, listening might mean helping someone feel understood (S), tracing what happened (I) and finding an image for a feeling they struggle to put into words (A). Which part matters most to you?"}</p>
        <p>{tc?"報告會解釋三項興趣的次序，用六項分數比較 923 個職業。你可以下載完整 PDF，或只分享角色的圖片和短片。":"Your report explains the order and uses all six scores to compare 923 careers. Save the complete PDF or share just a character image or video."}</p>
        <div className="entry-choices">
          <button onClick={()=>onCharacters()}><UsersRound size={18} aria-hidden="true"/>{tc?"120 個角色":"120 characters"}</button>
          <button onClick={onCards}><Layers size={18} aria-hidden="true"/>{tc?"923 張職業卡":"923 career cards"}</button>
          <button onClick={onGuide}>{tc?"試組三個字母":"Try a code"}</button>
        </div>
      </div>
    </section>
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
      <button type="button" className="entry-start" onClick={onStart}><Compass size={21} aria-hidden="true"/>{start}</button>
    </section>
  </div>;
}
