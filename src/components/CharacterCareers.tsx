import { useMemo } from "react";
import { ArrowDown, ArrowRight, ChevronRight } from "lucide-react";
import type { CareerCard,Lang } from "../types/career.ts";
import { onetCode } from "../data/onetCode.ts";
import { relatedCareers } from "../engine/hollandSearch.ts";
import { getCardArtSrc } from "../utils/format.ts";

export type CareerLinks={
  cards:CareerCard[];
  onBrowse:(code:string)=>void;
  onDetail:(slug:string,order:string[])=>void;
};

export function JumpToJobs({lang}:{lang:Lang}) {
  return <button type="button" className="guide-link" id="profile-jobs-jump" onClick={()=>{
    const section=document.getElementById("character-jobs");
    section?.focus({preventScroll:true});
    section?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"});
  }}>{lang==="tc"?"查看十個相關職業":"See 10 related careers"}<ArrowDown size={16} aria-hidden="true"/></button>;
}

export function CharacterCareers({code,lang,links}:{code:string;lang:Lang;links:CareerLinks}) {
  const tc=lang==="tc";
  const list=useMemo(()=>relatedCareers(links.cards,code),[links.cards,code]);
  const order=list.map(entry=>entry.card.slug);
  return <section className="character-jobs" id="character-jobs" data-jobs-for={code} tabIndex={-1} aria-labelledby="jobs-title">
    <header>
      <h2 id="jobs-title">{tc?code+" 的十個相關職業":"10 careers related to "+code}</h2>
      <button type="button" className="guide-link" id="browse-code" onClick={()=>links.onBrowse(code)}>
        {tc?"搜尋更多職業":"Explore more careers"}<ArrowRight size={16} aria-hidden="true"/>
      </button>
    </header>
    <p>{tc?"先列出 O*NET 代碼完全相同的職業，再看其他相近組合。這是角色的探索清單，個人相似度請查看測驗報告。":
      "Exact O*NET codes come first, followed by related combinations. This list is for the character. Your quiz report shows your personal similarities."}</p>
    <details>
      <summary>{tc?"怎樣選出這十個職業？":"How are these ten selected?"}</summary>
      <p>{tc?"職業代碼須有至少一個相同字母。以 "+code+" 為例，我們比較六項職業興趣評分，看看有多少組符合 "+code[0]+" 在 "+code[1]+" 之前、"+code[1]+" 在 "+code[2]+" 之前，以及三項均高於其餘興趣等次序。兩項同分算半次。次序愈接近，排列愈前。配色比例不參與排序。":
        "A job must share at least one letter. We use all six O*NET ratings to check which pairs follow the order "+code.split("").join(" → ")+", with these three ahead of the others. A tie counts as half an agreement. More agreements come first within each group. Costume colours play no part."}</p>
    </details>
    <ol>
      {list.map(({card,exact,shared},i)=><li key={card.slug}>
        <button type="button" data-related-job={card.id} data-high-point={onetCode(card)} data-exact={exact}
          onClick={()=>links.onDetail(card.slug,order)}>
          <b className="job-number tnum">{String(i+1).padStart(2,"0")}</b>
          <img src={getCardArtSrc(card.art_key||card.slug)} alt="" loading="lazy" width="80" height="74" data-hue={onetCode(card)[0]} />
          <span>
            <strong>{tc?card.title_tc:card.title_en}</strong>
            <small>O*NET <b>{onetCode(card)}</b> · {exact ? (tc?"代碼相同":"Exact code") : (tc?"共同興趣 ":"Shared ")+[...shared].join(" · ")}</small>
          </span>
          <ChevronRight size={18} aria-hidden="true"/>
        </button>
      </li>)}
    </ol>
  </section>;
}
