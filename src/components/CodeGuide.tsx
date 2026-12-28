import { useId, useState, type CSSProperties, type RefObject } from "react";
import { MessagesSquare, ClipboardList, Lightbulb, MessageCircleQuestion } from "lucide-react";
import { colours } from "../engine/characterDesign.ts";
import { characterReading } from "../engine/characterInsights.ts";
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
// alongside the example, never as a weight or a job match percentage.
export function CodeGuide({reading,lang,scores,answers,short=false}:Props & {
  scores?:Scores; answers?:Reflection["evidence"]; short?:boolean;
}) {
  const tc=lang==="tc";
  return <div className="code-guide">
    {!short && <div className="code-caption">
      <h3>{tc?"同一件事，三種興趣":"Three interests in one activity"}</h3>
      <p>{reading.scene}</p>
    </div>}
    <ol className="code-parts">
      {reading.parts.map(({key,meaning,action})=>{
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
            </> : <p className="code-action">{action}</p>}
          </div>
        </li>;
      })}
    </ol>
    {!answers && <div className="reflection-question">
      <MessageCircleQuestion size={21} aria-hidden="true"/>
      <p>{reading.question}</p>
    </div>}
  </div>;
}

export function StoryGuide({label,heading,model,scores,individual,reading,lang}:Props & {
  label:string; heading:RefObject<HTMLHeadingElement|null>;model:Reflection;scores:Scores;individual:boolean;
}) {
  const tc=lang==="tc", [requestedAnswers,setShowAnswers]=useState(false);
  const hasAnswers=model.evidence.length>0, showAnswers=hasAnswers && requestedAnswers;
  const id=useId();

  const tabs=[
    {id:"example",label:tc?"生活例子":"Example",Icon:Lightbulb},
    {id:"answers",label:tc?"測驗答案":"Quiz answers",Icon:ClipboardList},
  ];
  return <div className="story-case" data-code={model.code}>
    <header><span>{label}</span></header>
    {hasAnswers && <div role="group" className="story-contexts" aria-label={tc?"怎樣理解這三個字母":"Understand the three letters"}>
      {tabs.map(({id:topic,label,Icon})=><button type="button" key={topic} data-topic={topic}
        aria-controls={id} aria-pressed={showAnswers===(topic==="answers")}
        onClick={()=>setShowAnswers(topic==="answers")}><Icon size={17} aria-hidden="true"/>{label}</button>)}
    </div>}
    <div id={id} aria-live="polite" aria-atomic="true">
      <h1 ref={heading} tabIndex={-1}>{showAnswers
        ? (individual?(tc?"每類評分最高的活動":"A top rating in each area"):(tc?"回看你選過的活動":"Activities you chose"))
        : reading.scene}</h1>
      <CodeGuide reading={reading} lang={lang} short scores={showAnswers?scores:undefined} answers={showAnswers?model.evidence:undefined}/>
      {showAnswers && <p className="answer-note"><MessagesSquare size={18} aria-hidden="true"/>
        <span>{individual ? (tc?"單題評分只代表一項活動。每類的平均分換算成 100 分制，略過的題目不計。":"Each score out of 100 uses the average of all ratings in that area. Skips do not count.")
          : (tc?"次數按整類配對計算。分數亦計入偏好程度和暖身。":"Counts cover each area. Scores also reflect how strongly you chose and your warm-ups.")}</span>
      </p>}
    </div>
  </div>;
}
