import { useId, useState, type CSSProperties, type RefObject } from "react";
import { Lightbulb, Footprints, MessageCircleQuestion, TriangleAlert, BookOpen, Check } from "lucide-react";
import { colours } from "../engine/characterDesign.ts";
import { reflectOnInterests, researchLinks, researchNote, type Reflection } from "../engine/interestReflection.ts";
import { interestName } from "../engine/interestNames.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import type { Lang, RiasecKey } from "../types/career.ts";
import type { ReportProps } from "./CareerStory.tsx";
import { ActivityIllustration } from "./ActivityIllustration.tsx";
import { PaperScene, ExplorationGuide } from "./PaperScene.tsx";
import { PaperCharacter } from "./CharacterCard.tsx";
import "./reflection.css";
import { LifeSituations, StorySituation } from "./LifeSituations.tsx";
import { ResearchLink } from "./ResearchLink.tsx";

function Mark({letter}:{letter:string}) {
  return <b className="interest-coin" data-letter={letter}
    style={{"--ink":colours[letter as RiasecKey]} as CSSProperties}>{letter}</b>;
}

function Takeaways({model,story=false}:{model:Reflection;story?:boolean}) {
  const {reading,exercise,labels}=model;
  if(!reading) return <div className="reflection-open">
    <p>{exercise.scene}</p>
    <ul>{exercise.roles.map(({key,task})=><li key={key}><Mark letter={key}/><span>{task}</span></li>)}</ul>
    <p>{exercise.question}</p>
    {!story && <p>{exercise.adjust}</p>}
  </div>;
  const lines=[
    {Icon:Lightbulb,heading:labels.strength,body:reading.strength},
    {Icon:TriangleAlert,heading:labels.friction,body:reading.friction},
    {Icon:Footprints,heading:labels.adjust,body:reading.adjust},
  ];
  return <dl className="reflection-lines">
    {lines.map(({Icon,heading,body})=><div key={heading}>
      <dt><Icon size={21} aria-hidden="true"/>{heading}</dt>
      <dd>{body}</dd>
    </div>)}
  </dl>;
}

function Question({model}:{model:Reflection}) {
  if(!model.reading) return null;
  return <div className="reflection-question">
    <Mark letter={model.code[2]}/>
    <div><strong>{model.labels.question}</strong><p>{model.reading.question}</p></div>
  </div>;
}

export function ReflectionStory({report,heading}:{report:ReportProps;heading:RefObject<HTMLHeadingElement|null>}) {
  const {lang,quiz,aiResult}=report;
  const model=reflectOnInterests(quiz,aiResult,lang);
  const {reading,exercise,code}=model;
  const tc=lang==="tc", item=code?interestName(code):undefined;
  return <>
    <div className="story-artwork story-portrait reflection-portrait">
      <PaperScene sky="night">
        {item ? <PaperCharacter item={item} lang={lang}/> : <ExplorationGuide prop="telescope" lang={lang}/>}
      </PaperScene>
    </div>
    <div className="reflection-story" data-reflection={model.kind}>
      {reading && item ? <StorySituation key={code} code={code} lang={lang} form={quiz.form} cards={report.data.cards}
        heading={heading} label={(aiResult.archetype.provisional?(tc?"暫定 · ":"Tentative · "):"")+item.code+" · "+item.title[lang]}/> : <>
        <header>
          <span>{model.kind==="tied" ? (tc?"同分興趣":"Tied interests") : (tc?"探索練習":"An experiment")}</span>
          <h1 ref={heading} tabIndex={-1}>{exercise!.title}</h1>
        </header>
        <Takeaways model={model} story/>
      </>}
    </div>
  </>;
}

// This is a discussion prompt, not another test item. It has no connection
// to answer state, scoring, browser storage, AI messages or downloaded files.
function TwoStarts({model,lang}:{model:Reflection;lang:Lang}) {
  const [choice,setChoice]=useState<number>();
  const id=useId(), tc=lang==="tc";
  if(!model.reading) return null;
  const {reading:r,code}=model;
  const options=[
    {label:r.first, feedback:r.follow},
    {label:r.second, feedback:r.otherFollow},
    {label:tc?"兩樣都想試":"I would try both", feedback:tc?
      "想像兩次分工都試過了。哪一步令你在活動結束後仍然想繼續？為甚麼？":
      "Picture trying each role. Which part would you want to carry on doing after the event, and why?"},
    {label:tc?"想換個情境":"Change the setting", feedback:tc?
      "試把題材換成自己熟悉的事，保留同樣的分工。你的選擇會改變嗎？":
      "Try the same roles with a subject you care about. Would that change what you want to do?"}
  ];
  return <div className="reflection-starts">
    <h3 id={id}>{model.labels.compare}</h3>
    <p>{r.scene} {tc?"選一項看看追問，分數和角色維持不變。":"Choose a starting point to see a question. Your scores and character stay the same."}</p>
    <div role="group" aria-labelledby={id}>
      {options.map(({label},i)=><button type="button" key={i} aria-pressed={choice===i}
        onClick={()=>setChoice(choice===i?undefined:i)}>
        {i<2 && <Mark letter={code[i]}/>}<span>{label}</span>
        {choice===i&&<Check size={18} aria-hidden="true"/>}
      </button>)}
    </div>
    <div role="status" aria-atomic="true">{choice!==undefined &&
      <p><MessageCircleQuestion size={20} aria-hidden="true"/>{options[choice].feedback}</p>}</div>
  </div>;
}

function Evidence({model,report}:{model:Reflection;report:ReportProps}) {
  const {lang,aiResult}=report, tc=lang==="tc";
  if(!model.evidence.length) return null;
  return <div className="reflection-evidence">
    <h3>{model.labels.choices}</h3>
    <p>{aiResult.individual ? (tc?"每類列出一項你評分最高的活動。":"One of your highest-rated activities in each area.")
      : (tc?"每類舉一個例子。次數涵蓋該類所有已答配對，分數亦考慮偏好強度和暖身。":
        "One example per area. Counts cover all its answered pairs. Scores also reflect preference strength and warm-ups.")}</p>
    <p className="angles-intro">{tc?"每項活動下面列出兩個可能吸引你的地方。哪些符合你的經驗？你也可能另有想法。":"Consider two parts of each task. Which appeals to you? It could be both, neither or something else."}</p>
    <ul>{model.evidence.map(({key,task,art,answer,angles})=><li key={key} data-clue={key}>
      <ActivityIllustration picture={art} lazy/>
      <div>
        <strong><Mark letter={key}/>{interestLabels[key][lang]}</strong>
        <span>{task}</span>
        <small>{answer}</small>
        <span className="activity-angles">{angles}</span>
      </div>
    </li>)}</ul>
    {model.contrast && <div className="reflection-contrast">
      <strong>{model.labels.context}</strong>
      <p>{model.contrast}</p>
    </div>}
  </div>;
}

export function ReflectionReport({report}:{report:ReportProps}) {
  const {lang,quiz,aiResult}=report, tc=lang==="tc";
  const model=reflectOnInterests(quiz,aiResult,lang);
  const {labels,reading,exercise,code}=model;
  return <section id="self-discovery" className="report-section reflection-report" aria-labelledby="reflection-heading" data-reflection={model.kind}>
    <header>
      <span className="report-small">{code?code+" · "+(tc?"優勢與挑戰":"Strengths & challenges"):(tc?"自我探索":"Self-exploration")}</span>
      <h2 id="reflection-heading" tabIndex={-1}>{reading ? (tc?"甚麼情況下最想投入？":"When do you want to get involved?") : exercise!.title}</h2>
      <p>{model.context}</p>
    </header>
    <LifeSituations code={reading?code:""} lang={lang} cards={report.data.cards}/>
    <div className="reflection-spread">
      <div>
        {reading && <><h3>{reading.title}</h3><p className="reflection-setting">{reading.scene}</p></>}
        <Takeaways model={model}/>
        <Question model={model}/>
      </div>
      <Evidence model={model} report={report}/>
    </div>
    <TwoStarts model={model} lang={lang}/>
    <div className="reflection-next">
      <h3>{tc?"怎樣知道自己是否擅長？":"How could you check a strength?"}</h3>
      <p>{model.trial}</p>
      <p>{labels.boundary}</p>
    </div>
    <details className="reflection-research">
      <summary><BookOpen aria-hidden="true" size={17}/>{tc?"研究依據與解讀限制":"Research and limits"}</summary>
      <p>{researchNote[lang]}</p>
      <ul>{researchLinks.map(r=><li key={r.href}><a href={r.href} target="_blank" rel="noreferrer">{r[lang]}</a></li>)}</ul>
    </details>
    <ResearchLink lang={lang}/>
  </section>;
}
