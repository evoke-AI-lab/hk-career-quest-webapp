import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ContactRound, Info, Layers, Columns2, Search } from "lucide-react";
import type { CareerCard, ElectiveMeta, Lang } from "../types/career.ts";
import { onetCode } from "../data/onetCode.ts";
import { relatedCareers } from "../engine/hollandSearch.ts";
import { CareerCard3D } from "./CareerCard3D.tsx";
import { PaperCharacter, type Variant } from "./CharacterCard.tsx";
import { InlineSimilarity } from "./InterestBadge.tsx";
import { useComparisons } from "./careerContext.ts";
import "./characterCareers.css";

export type CareerLinks = {
  cards: CareerCard[];
  electives: ElectiveMeta[];
  selectedElectives: string[];
  savedSlugs: Set<string>;
  compareSlugs: string[];
  onToggleSave: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
  onAskAi: (slug: string) => void;
  onBrowse: (code: string) => void;
  onCompare: () => void;
  onDetail: (slug: string, order: string[]) => void;
};

const positionText = (index: number) => String(index+1).padStart(2,"0");

type Props = { item:Variant; lang:Lang; links:CareerLinks; onReturn:()=>void };

function ContinueExploring({item,lang,links,onReturn}: Props) {
  const tc = lang==="tc";
  const selected = links.compareSlugs.map(slug=>links.cards.find(c=>c.slug===slug))
    .flatMap(c=>c ? [tc ? c.title_tc : c.title_en] : []);
  const ready = selected.length>=2;
  const prompt = selected.length===1
    ? (tc ? "再選一張職業卡" : "Pick one more card")
    : (tc ? "你最想試哪兩份工作？" : "Which two jobs would you try?");
  return <aside className="job-exits" data-hue={item.code[0]}>
    <div>
      <h3>{ready ? (tc ? "已選的職業卡" : "Your selected cards") : prompt}</h3>
      {selected.length>0 && <p className="selected-careers">{selected.join(" · ")}</p>}
      {!ready && <p>{tc ? "在職業卡底部按「對比」，就可以並排看看工作的異同。" :
        "Tap Compare at the foot of each card to see the jobs side by side."}</p>}
      <div className="career-actions">
        {ready && <button type="button" className="deck-link" id="profile-compare" onClick={links.onCompare}>
          <Columns2 size={17} aria-hidden="true"/>{tc ? "對比 "+selected.length+" 張卡" : "Compare "+selected.length+" cards"}
        </button>}
        <button type="button" className="deck-link" onClick={()=>links.onBrowse(item.code)}>
          <Layers size={17} aria-hidden="true"/>{tc ? "更多 "+item.code+" 職業" : "Explore "+item.code+" careers"}
        </button>
        <button type="button" className="deck-link" id="profile-return" onClick={onReturn}>
          <ContactRound size={17} aria-hidden="true"/>{tc ? "返回 "+item.code+" 角色卡" : "Back to "+item.code}
        </button>
      </div>
    </div>
    <div className="exit-figure" aria-hidden="true"><PaperCharacter item={item} lang={lang} lazy/></div>
  </aside>;
}

export function CharacterCareers(props:Props) {
  const {item:{code}, lang, links} = props;
  const tc = lang==="tc";
  const list = useMemo(()=>relatedCareers(links.cards,code), [links.cards,code]);
  const order = list.map(entry=>entry.card.slug);
  const personal = Boolean(useComparisons()?.bySlug.size);
  const section = useRef<HTMLElement>(null);
  const hand = useRef<HTMLOListElement>(null);
  // A shared link may arrive before the lazy character view mounts.
  useEffect(()=>{
    if (window.location.hash !== "#character-jobs") return;
    const frame=requestAnimationFrame(()=>{
      section.current?.focus({preventScroll:true});
      section.current?.scrollIntoView({block:"start",behavior:"instant"});
    });
    return ()=>cancelAnimationFrame(frame);
  },[]);
  function jump(index:number) {
    const target=hand.current?.children[index];
    if (!target) return;
    target.querySelector("select")?.focus({preventScroll:true});
    target.scrollIntoView({block:"start",behavior:"instant"});
  }
  // The selected character owns its faces. Saves and comparisons follow the student.
  const [turned,setTurned] = useState<Set<string>>(()=>new Set());
  function turn(slug: string) {
    setTurned(previous=>{
      const next = new Set(previous);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }
  const open = (slug:string)=>links.onDetail(slug, order);
  return <section className="character-jobs" id="character-jobs" ref={section} data-jobs-for={code} tabIndex={-1} aria-labelledby="jobs-title">
    <header className="jobs-heading">
      <h2 id="jobs-title">{tc ? code+" 的 10 張職業卡" : "10 career cards for "+code}</h2>
      <button type="button" className="deck-link" id="browse-code" onClick={()=>links.onBrowse(code)}
        aria-label={tc ? "更多職業，按 "+code+" 搜尋" : "More careers matching "+code}>
        <Search size={17} aria-hidden="true"/>{tc ? "更多職業" : "More careers"}
      </button>
    </header>
    <div className="jobs-intro">
      <p>{tc ? "點卡面翻卡，按編號換卡。" : "Tap the card to flip it or the number to jump to another career."}</p>
      <details>
        <summary><Info size={16} aria-hidden="true"/>{tc ? "怎樣選卡？" : "Why these cards?"}</summary>
        <p>{tc ? "先列出 O*NET 興趣代碼相同的職業，再列出至少有一個共同字母的職業。我們比較六項評分，看看有多少組符合 "+code[0]+" 在 "+code[1]+" 之前、"+code[1]+" 在 "+code[2]+" 之前，以及三項均高於其餘興趣的次序。兩項同分算半次。組內次序愈接近，排列愈前。角色配色不影響排名。" :
          "Exact O*NET codes come first, then other careers with at least one letter in common. We compare all six ratings against the order "+code.split("").join(" → ")+", with those three ahead of the others. Each pair in that order counts once, and a tie counts half. More agreements come first within each group. Costume colours play no part."}</p>
      </details>
    </div>
    {personal && <p className="personal-note">{tc ? "卡片依角色的興趣次序排列，百分比來自你的個人報告。" :
      "Cards follow the character’s interest order. The percentages come from your own report."}</p>}
    <div className="career-layout">
      <ol className="career-hand" ref={hand}>
        {list.map(({card,exact,shared},i)=>{
          return <li key={card.slug} data-related-job={card.id} data-high-point={onetCode(card)} data-exact={exact}>
            <div className="career-heading">
              <label className="career-picker">
                <span aria-hidden="true">{positionText(i)}<ChevronDown size={15}/></span>
                <select value={i} aria-label={tc?"跳至職業卡":"Jump to career card"}
                  onChange={e=>jump(Number(e.target.value))}>
                  {list.map(({card:choice},j)=><option value={j} key={choice.id}>
                    {positionText(j)+" · "+(tc ? choice.title_tc : choice.title_en)}
                  </option>)}
                </select>
              </label>
              <div className="career-overlap">
                <span>{exact ? (tc ? "相同代碼" : "Exact code") : (tc ? "共同興趣" : "Shared")}</span>
                <span className="shared-code">{[...shared].map(k=><b key={k} data-hue={k}>{k}</b>)}</span>
              </div>
              <InlineSimilarity slug={card.slug} lang={lang}/>
            </div>
            <CareerCard3D card={card} idSuffix="-character" lang={lang}
              electives={links.electives} selectedElectives={links.selectedElectives}
              isFlipped={turned.has(card.slug)} onToggleFlip={turn}
              isSaved={links.savedSlugs.has(card.slug)} onToggleSave={links.onToggleSave}
              isCompared={links.compareSlugs.includes(card.slug)} onToggleCompare={links.onToggleCompare}
              onOpenDetail={open} onAskAi={links.onAskAi}/>
          </li>;
        })}
      </ol>
      <ContinueExploring {...props}/>
    </div>
  </section>;
}
