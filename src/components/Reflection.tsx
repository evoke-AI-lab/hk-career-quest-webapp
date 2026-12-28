import { useId, useState, type RefObject } from "react";
import { Lightbulb, Compass, MessageCircleQuestion, TriangleAlert, BookOpen, Check } from "lucide-react";
import { CharacterPortrait, NearbyPortraits } from "./CharacterPortrait.tsx";
import { portraitQuote } from "../engine/characterInsights.ts";
import { Mark, CodeGuide, StoryGuide } from "./CodeGuide.tsx";
import { reflectOnInterests, researchLinks, researchNote, type Reflection } from "../engine/interestReflection.ts";
import { playbooks } from "../engine/characterPlaybooks.copy.ts";
import { developmentCopy } from "../engine/development.ts";
import { interestName } from "../engine/interestNames.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import type { Lang } from "../types/career.ts";
import type { ReportProps } from "./CareerStory.tsx";
import { ActivityIllustration } from "./ActivityIllustration.tsx";
import { PaperScene, ExplorationGuide } from "./PaperScene.tsx";
import { PaperCharacter } from "./CharacterCard.tsx";
import "./reflection.css";
import { LifeSituations } from "./LifeSituations.tsx";
import { ResearchLink } from "./ResearchLink.tsx";

function Takeaways({model,lang,story=false}:{model:Reflection;lang:Lang;story?:boolean}) {
  const {reading,exercise}=model;
  if(!reading) return <div className="reflection-open">
    <p>{exercise.scene}</p>
    <ul>{exercise.roles.map(({key,task})=><li key={key}><Mark letter={key}/><span>{task}</span></li>)}</ul>
    <p>{exercise.question}</p>
    {!story && <p>{exercise.adjust}</p>}
  </div>;
  const {strength,caution,planning}=playbooks[model.code][lang];
  const {topics}=developmentCopy(lang);
  const lines=[
    {Icon:Lightbulb,heading:topics[0],body:strength},
    {Icon:TriangleAlert,heading:topics[1],body:caution},
    {Icon:Compass,heading:topics[2],body:planning},
  ];
  return <dl className="reflection-lines">
    {lines.map(({Icon,heading,body})=><div key={heading}>
      <dt><Icon size={21} aria-hidden="true"/>{heading}</dt>
      <dd>{body}</dd>
    </div>)}
  </dl>;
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
      {reading && item ? <StoryGuide key={code} model={model} scores={aiResult.studentRiasec} individual={!!aiResult.individual} reading={reading} lang={lang}
        heading={heading} label={(aiResult.archetype.provisional?(tc?"暫定 · ":"Tentative · "):"")+item.code+" · "+item.title[lang]}/> : <>
        <header>
          <span>{model.kind==="tied" ? (tc?"同分興趣":"Tied interests") : (tc?"探索興趣":"Your interests")}</span>
          <h1 ref={heading} tabIndex={-1}>{exercise!.title}</h1>
        </header>
        <Takeaways model={model} lang={lang} story/>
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
    {label:r.driver, feedback:r.follow},
    {label:r.reverse, feedback:r.otherFollow},
    {label:tc?"兩者同樣重要":"Both matter equally", feedback:tc?
      "如果工作長期只能滿足其中一項，少了哪一項會令你最想轉職？":
      "If a job consistently offered only one of these, which would you miss enough to look for a change?"},
    {label:tc?"視乎工作條件":"It depends on the job", feedback:tc?
      "自主程度、合作對象和工作節奏之中，哪一項最容易改變你的取捨？":
      "Which matters most to your choice, the freedom to decide, the people involved or the pace of work?"}
  ];
  return <div className="reflection-starts">
    <h3 id={id}>{model.labels.compare}</h3>
    <p>{tc?"保留第三項 "+code[2]+"，比較 "+code+" 和 "+r.other+"。哪個組合較貼近你？選擇不會改變分數或角色。":
      "Keep "+code[2]+" in third place. Which sounds more like you, "+code+" or "+r.other+"? Your scores and character stay the same."}</p>
    <div role="group" aria-labelledby={id}>
      {options.map(({label},i)=><button type="button" key={i} aria-pressed={choice===i}
        onClick={()=>setChoice(choice===i?undefined:i)}>
        {i<2 && <strong>{i===0?code:r.other}</strong>}<span>{label}</span>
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
    <ul>{model.evidence.map(({key,task,art,answer,angles,basis})=><li key={key} data-clue={key}>
      <ActivityIllustration picture={art} lazy/>
      <div>
        <strong><Mark letter={key}/>{interestLabels[key][lang]}</strong>
        <span>{task}</span>
        <small>{basis?(tc?"此題 ":"This item "):""}{answer}</small>
        {basis && <span className="area-basis">{basis}</span>}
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
      <span className="report-small">{code?code+" · "+interestName(code)!.title[lang]:(tc?"自我探索":"Self-exploration")}</span>
      <h2 id="reflection-heading" tabIndex={-1}>{reading ? (tc?"怎樣理解霍蘭德代碼 "+code+"？":"What does the Holland code "+code+" mean?") : exercise!.title}</h2>
      {reading && <blockquote className="heart-quote">{portraitQuote(code,lang)}</blockquote>}
      {reading && <CharacterPortrait portrait={reading.portrait} code={code}/>}
      <p className="score-context">{model.context}</p>
    </header>
    {reading && <CodeGuide reading={reading} lang={lang} scores={aiResult.studentRiasec}/>}
    <div className="reflection-spread">
      <div>
        {reading && <><h3>{tc?"工作中可能有甚麼感受？":"What might this mean at work?"}</h3>
          <p className="reflection-setting">{code} · {playbooks[code][lang].title}</p></>}
        <Takeaways model={model} lang={lang}/>
      </div>
      <Evidence model={model} report={report}/>
    </div>
    {reading && <NearbyPortraits code={code} lang={lang}/>}
    <TwoStarts model={model} lang={lang}/>
    <LifeSituations code={reading?code:""} lang={lang}/>
    <div className="reflection-next">
      <h3>{tc?"喜歡做和擅長做，哪裏有重疊？":"Where do your interests and skills overlap?"}</h3>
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
