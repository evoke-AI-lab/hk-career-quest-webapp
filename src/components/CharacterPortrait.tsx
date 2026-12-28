import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { portraitContrasts, portraitQuote } from "../engine/characterInsights.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import type { Lang, RiasecKey } from "../types/career.ts";
import type { portraits } from "../engine/characterVoices.copy.ts";
import "./characterPortrait.css";

type Portrait=(typeof portraits)[string][Lang];

export function CharacterPortrait({portrait,code,storyLang}:{portrait:Portrait;code:string;storyLang?:Lang}) {
  const id=useId();
  const [expanded,setExpanded]=useState(false);
  const tc=storyLang==="tc";
  return <div className="heart-reading" data-portrait={code}>
    <p>{portrait.drive}</p>
    <div id={id} className={storyLang && !expanded?"heart-rest":undefined}>
      <p>{portrait.fit}</p>
      <p>{portrait.blindSpot}</p>
      <p className="heart-ending">{portrait.closing}</p>
    </div>
    {storyLang && <button type="button" className="heart-more" aria-controls={id} aria-expanded={expanded}
      onClick={()=>setExpanded(!expanded)}>
      {expanded?(tc?"收起":"Show less"):(tc?"繼續讀下去":"Read on")} <ChevronDown size={18} aria-hidden="true"/>
    </button>}
  </div>;
}

// The neighbouring entries open in place. Reading a different character here
// must not select a tied result or change the report's scores.
export function NearbyPortraits({code,lang}:{code:string;lang:Lang}) {
  const tc=lang==="tc";
  const [current,...others]=portraitContrasts(code,lang);
  return <section className="nearby" key={code} data-neighbours={code}>
    <div className="nearby-title">
      <h3>{tc?"哪一句最像你的心聲？":"Which one sounds most like you?"}</h3>
      <p>{tc?"也許有幾句都很熟悉。點開另一個角色，看看哪一段最像你。":"More than one might ring true. Open another portrait and see which parts feel familiar."}</p>
      <div className="nearby-current">
        <strong><b>{code}</b> {current.name}</strong>
        <p>{current.portrait.reward}</p>
      </div>
    </div>
    <div className="nearby-options">
      {others.map(({code:other,name,portrait},i)=>{
        const third=other[2] as RiasecKey;
        return <details key={other} data-neighbour={other}>
          <summary>
            <span><strong><b>{other}</b> {name}</strong>
              <small>{i===0?(tc?"首兩項對調":"First two reversed"):
                (tc?"第三項換成 ":"Third interest ")+third+" · "+interestLabels[third][lang]}</small>
              <span>{portrait.reward}</span>
            </span>
            <ChevronDown size={18} aria-hidden="true"/>
          </summary>
          <blockquote className="heart-quote">{portraitQuote(other,lang)}</blockquote>
          <CharacterPortrait portrait={portrait} code={other}/>
        </details>;
      })}
    </div>
  </section>;
}
