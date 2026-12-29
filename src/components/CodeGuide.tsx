import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { CharacterPortrait } from "./CharacterPortrait.tsx";
import { Heart, MessagesSquare, ClipboardList, Lightbulb, MessageCircleQuestion, TriangleAlert, Compass } from "lucide-react";
import { playbooks } from "../engine/characterPlaybooks.copy.ts";
import { colours } from "../engine/characterDesign.ts";
import { characterReading, focusLine } from "../engine/characterInsights.ts";
import type { Reflection } from "../engine/interestReflection.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import type { AIAnalysisResult, Lang, RiasecKey } from "../types/career.ts";
import "./codeGuide.css";

type Reading=ReturnType<typeof characterReading>;
type Props={lang:Lang; reading:Reading};
type Scores=AIAnalysisResult["studentRiasec"];

export function Mark({letter}:{letter:string}) {
  return <b className="interest-coin" data-letter={letter}
    style={{"--ink":colours[letter as RiasecKey]} as CSSProperties}>{letter}</b>;
}

// The gallery has no personal scores. The report shows scores out of 100
// alongside the interests, never as a weight or a job match percentage.
export function CodeGuide({reading,lang,scores,answers,short=false}:Props & {
  scores?:Scores; answers?:Reflection["evidence"]; short?:boolean;
}) {
  const tc=lang==="tc";
  const roles=tc?["主要動力","其次重視","另一個考慮"] : ["Main draw","Supporting interest","Another consideration"];
  return <div className="code-guide">
    <ol className="code-parts">
      {reading.parts.map(({key,meaning,action},i)=>{
        const actual=answers?.find(clue=>clue.key===key);
        return <li key={key} data-part={key}>
          <Mark letter={key}/>
          <div className="code-text">
            <div className="code-line">
              <strong>{interestLabels[key][lang]}</strong>
              {!short && <span>{meaning}</span>}
              {scores && <span className="code-total"><b className="code-score">{scores[key]}</b><small> / 100</small></span>}
            </div>
            {answers ? <>
              <p className="code-answer">{actual?.task ?? (tc?"這一項沒有可列出的活動。":"No activity to show for this interest.")}</p>
              {actual && <span className="code-reply">{actual.answer}{actual.mean!==undefined && <span className="item-mean">
                {tc?"平均 ":"Mean "}{actual.mean}/7</span>}</span>}
            </> : <p className="code-action"><b>{scores && scores[key]<=50 ? (tc?"問問自己":"Worth checking") : roles[i]}</b> {focusLine(action,scores?.[key],lang)}</p>}
          </div>
        </li>;
      })}
    </ol>
    {!short && <div className="code-caption">
      <h3>{tc?"選工作時可以留意甚麼？":"What to look for at work"}</h3>
      <p>{reading.environment}</p>
    </div>}
    {!answers && <div className="reflection-question">
      <MessageCircleQuestion size={21} aria-hidden="true"/>
      <p>{reading.question}</p>
    </div>}
  </div>;
}

export function StoryGuide({label,heading,model,scores,individual,reading,lang}:Props & {
  label:string; heading:RefObject<HTMLHeadingElement|null>;model:Reflection;scores:Scores;individual:boolean;
}) {
  const tc=lang==="tc", [requested,setTopic]=useState("voice");
  const hasAnswers=model.evidence.length>0;
  const topic=requested==="answers" && !hasAnswers ? "voice" : requested;
  const showAnswers=topic==="answers";
  const panel=useRef<HTMLDivElement>(null);
  const lastTopic=useRef(topic);
  // Keep the question in view when a longer tab opens above the fixed
  // phone controls. Leave the initial chapter and roomy screens alone.
  useLayoutEffect(()=>{
    if(lastTopic.current===topic) return;
    lastTopic.current=topic;
    const content=panel.current;
    const footer=content?.closest(".career-story")?.querySelector(".story-navigation");
    if(!content || !footer) return;
    const overlap=content.getBoundingClientRect().bottom-footer.getBoundingClientRect().top;
    if(overlap>0) content.scrollIntoView({block:"start",behavior:"instant"});
  },[topic]);
  const id=useId();
  const book=playbooks[model.code!][lang];
  const third=reading.parts[2].key;

  const tabs=[
    {id:"voice",label:tc?"心聲":"Portrait",Icon:Heart},
    {id:"portrait",label:tc?"興趣":"Interests",Icon:Compass},
    {id:"answers",label:tc?"答案":"Answers",Icon:ClipboardList},
  ];
  return <div ref={panel} className="story-case" data-code={model.code}>
    <header><span>{label}</span></header>
    <div role="group" className="story-contexts" aria-label={tc?"怎樣理解這三個字母":"Understand the three letters"}>
      {tabs.filter(tab=>hasAnswers || tab.id!=="answers").map(tab=><button type="button" key={tab.id} data-topic={tab.id}
        aria-controls={id} aria-pressed={topic===tab.id}
        onClick={()=>setTopic(tab.id)}><tab.Icon size={17} aria-hidden="true"/>{tab.label}</button>)}
    </div>
    <div id={id} aria-live="polite" aria-atomic="true">
      <h1 ref={heading} tabIndex={-1}>{topic==="voice" ? reading.portrait.reward : showAnswers
        ? (individual?(tc?"每類評分最高的活動":"A top rating in each area"):(tc?"回看你選過的活動":"Activities you chose"))
        : reading.headline}</h1>
      {topic==="voice" ? <CharacterPortrait portrait={reading.portrait} code={model.code!} storyLang={lang}/> :
        showAnswers ? <CodeGuide reading={reading} lang={lang} short scores={scores} answers={model.evidence}/> :
        <div className="story-insights">
          <ol className="reading-letter-order" aria-label={tc?"興趣次序":"Interest order"}>
            {reading.parts.map(({key,action})=><li key={key}><Mark letter={key}/><span>{interestLabels[key][lang]}<small>{focusLine(action,scores[key],lang)}</small></span></li>)}
          </ol>
          <dl className="reflection-lines">
            <div>
              <dt><Lightbulb size={19} aria-hidden="true"/>{tc?"可以發展的優勢":"A strength to develop"}</dt>
              <dd>{book.strength}</dd>
            </div>
            <div>
              <dt><TriangleAlert size={19} aria-hidden="true"/>{tc?"值得留意":"What to watch for"}</dt>
              <dd>{book.caution}</dd>
            </div>
          </dl>
          <div className="reflection-question">
            <MessageCircleQuestion size={19} aria-hidden="true"/><p>{scores[third]<=50 && <span className="question-score">
              {third} · {scores[third]}/100 · {scores[third]===50?(tc?"正好在中點":"At the midpoint"):(tc?"低於中點":"Below the midpoint")}
            </span>}{reading.question}</p>
          </div>
        </div>}
      {showAnswers && <p className="answer-note"><MessagesSquare size={18} aria-hidden="true"/>
        <span>{individual ? (tc?"單題評分只代表一項活動。每類的平均分換算成 100 分制，略過的題目不計。":"Each score out of 100 uses the average of all ratings in that area. Skips do not count.")
          : (tc?"次數按整類配對計算。分數亦計入偏好程度和暖身。":"Counts cover each area. Scores also reflect how strongly you chose and your warm-ups.")}</span>
      </p>}
    </div>
  </div>;
}
