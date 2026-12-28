import { ChevronDown } from "lucide-react";
import { categories } from "../engine/interestNames.ts";
import { RIASEC_KEYS } from "../engine/quizDefaults.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import type { Lang, RiasecKey } from "../types/career.ts";

export function InterestOrder({pair,lang}: {pair:string; lang:Lang}) {
  const [first, second] = [...pair].map(k=>interestLabels[k as RiasecKey][lang]);
  return lang === "tc" ? first+"為主 · "+second+"為次" : first+" first · "+second+" second";
}

export function CategoryPicker({lang, value, choose, all=false}: {
  lang:Lang; value:string; choose:(key:string)=>void; all?:boolean;
}) {
  const tc=lang==="tc";
  return <label className="category-picker">
    <select className={all ? "directory-category-picker" : "name-family"}
      aria-label={tc?"選擇角色類別":"Choose a character category"} value={value}
      onChange={event=>choose(event.target.value)}>
      {all && <option value="">{tc?"全部 30 個類別":"All 30 categories"}</option>}
      {RIASEC_KEYS.map(k=><optgroup key={k} label={k+" · "+interestLabels[k][lang]}>
        {categories.filter(c=>c.key[0]===k).map(c=>
          <option key={c.key} value={c.key}>{c.key} · {c.name[lang]}</option>)}
      </optgroup>)}
    </select>
    <ChevronDown size={16} aria-hidden="true"/>
  </label>;
}
