import type {Lang, RiasecKey} from "../types/career.ts";
import type {CodeRules} from "../engine/hollandSearch.ts";
import {RIASEC_KEYS} from "../engine/quizDefaults.ts";
import {interestLabels} from "../utils/cardCopy.ts";
import "./hollandFilters.css";

type Props={lang:Lang; rules:CodeRules; onChange:(value:CodeRules)=>void};
export function HollandFilters({lang,rules,onChange}:Props) {
  const tc=lang==="tc";
  function toggle(row:keyof CodeRules,letter:RiasecKey) {
    const clean={include:rules.include.replace(letter,""),exclude:rules.exclude.replace(letter,"")};
    if (!rules[row].includes(letter)) clean[row]+=letter;
    onChange(clean);
  }
  return <div className="holland-tools">
    <p>{tc?"O*NET 職業代碼 · 可選多項，字母位置不限":"O*NET job codes · Choose any letters, in any position"}</p>
    {(["include","exclude"] as const).map(row=>{
      const text=row==="include"?(tc?"必須全部包含":"Must include all"):(tc?"排除任何一項":"Exclude any");
      return <div key={row} role="group" aria-label={text} data-operation={row}>
        <strong>{text}</strong>
        {RIASEC_KEYS.map(k=><button key={k} type="button" aria-pressed={rules[row].includes(k)}
          aria-label={text+" "+k+" "+interestLabels[k][lang]} data-code-filter={row+"-"+k}
          onClick={()=>toggle(row,k)}>
          <b>{k}</b><span>{interestLabels[k][lang]}</span>
        </button>)}
      </div>;
    })}
    <small>{tc?"例如要有 R 但不要 A，在上行選 R，下行選 A。再次點選即可取消。":"For R without A, choose R above and A below. Tap again to clear."}</small>
  </div>;
}

export function CodeSummary({lang,rules,code,exclude,exact,reset,asText}:{
  lang:Lang;rules:CodeRules; code?:string;exclude?:string;exact:number;reset:()=>void;asText?:()=>void;
}) {
  const tc=lang==="tc";
  const omit=[...new Set(rules.exclude+(exclude??""))].join(" · ");
  if (!code && !omit && !rules.include) return null;
  return <div className="code-summary">
    <div role="status">
      {code && <strong>{code} · {code.length===3 ? (tc?"完全相同 "+exact+" 個":exact+" exact matches"):
        (tc?"以此開首 "+exact+" 個":exact+" starting with "+code)}</strong>}
      {rules.include && <b>{tc?"包含 ":"Include "}{[...rules.include].join(" · ")}</b>}
      {omit && <b>{tc?"排除 ":"Exclude "}{omit}</b>}
    </div>
    {code && <p>{tc?"先列出以輸入代碼開首的職業，再依次優先考慮首兩項相同、首項相同的職業。每組按 O*NET 六項興趣評分的次序排列。":
      "Codes starting with your letters come first, followed by those sharing the first two letters, then the first. Within each group we compare the order of all six O*NET ratings."}</p>}
    {asText && <button type="button" onClick={asText}>{tc?"改用關鍵字搜尋":"Search as text"}</button>}
    <button type="button" onClick={reset}>{tc?"清除條件":"Clear filters"}</button>
  </div>;
}
