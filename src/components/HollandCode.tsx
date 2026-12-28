import type { Lang, RiasecKey } from "../types/career.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { characterCodeLabel } from "../engine/characterInsights.ts";
import "./hollandCode.css";

// Render only an actual match or an explicitly selected character. In
// particular, a shared prefix in an unresolved tie is not a Holland code.
export function HollandCode({code,lang,chosen=false}:{code:string;lang:Lang;chosen?:boolean}) {
  return <div className="character-code" data-holland-code={code}>
    <span>{characterCodeLabel[lang]}</span>
    <strong>{code}</strong>
    {chosen && <small>{lang==="tc"?"同分自選":"Chosen from a tie"}</small>}
  </div>;
}

export function PossibleCodes({codes,lang}:{codes:readonly string[];lang:Lang}) {
  const label=lang==="tc"?"可能的霍蘭德代碼":"Possible Holland codes";
  const list=codes.join(" · ");
  return codes.length<=6
    ? <div className="possible-codes"><span>{label}</span> <b>{list}</b></div>
    : <details className="possible-codes"><summary>{label} ({codes.length})</summary><b>{list}</b></details>;
}

export function InterestCues({code,lang,points}:{code:string;lang:Lang;points:readonly string[]}) {
  return <ol className="interest-cues" aria-label={lang==="tc"?"三項興趣的次序和含意":"Interests in code order"}>
    {points.map((point,i)=>{
      const letter=code[i] as RiasecKey;
      return <li key={letter} data-cue={letter}>
        <span><b data-letter={letter} className="interest-coin" style={{background:"var(--hk-"+letter.toLowerCase()+")"}}>{letter}</b>
        {interestLabels[letter][lang]}</span>
        <em>{point}</em>
      </li>;
    })}
  </ol>;
}
