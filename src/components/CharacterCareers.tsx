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
  const pair=code.slice(0,2);
  const pairCount=list.filter(entry=>entry.tier>=3).length;
  const exactCount=links.cards.filter(card=>onetCode(card)===code).length;
  const coverage=exactCount
    ? (tc?"職業庫中有 "+exactCount+" 個職業的 O*NET 代碼與 "+code+" 完全相同。":
      exactCount+(exactCount===1?" occupation has":" occupations have")+" the exact O*NET code "+code+".")
    : (tc?"職業庫中未有 O*NET 代碼完全符合 "+code+" 的職業。以下列出相近的興趣組合。":
      "No occupation in this library has the exact O*NET code "+code+". These careers have related interests.");
  const reasons=tc ? ["共同興趣","首項相同","首項相同","首兩項相同","代碼相同"]
    : ["Shared interest","Same first","Same first","Same first two","Exact code"];
  const personal = Boolean(useComparisons()?.bySlug.size);
  const matchCount=pairCount
    ? (tc?pairCount+" 個職業以 "+pair+" 開首":pairCount+(pairCount===1?" code starts":" codes start")+" with "+pair)
    : (tc?"未有 "+pair+"，先看以 "+code[0]+" 開首的職業":"No "+pair+" codes. Showing "+code[0]+" first");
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
      <h2 id="jobs-title">{tc ? code+" 的 10 張職業卡" : "10 careers for "+code}</h2>
      <button type="button" className="deck-link" id="browse-code" onClick={()=>links.onBrowse(code)}
        aria-label={tc ? "更多職業，按 "+code+" 搜尋" : "More careers matching "+code}>
        <Search size={17} aria-hidden="true"/>{tc ? "更多職業" : "More careers"}
      </button>
    </header>
    <p className={personal?"jobs-order personal-note":"jobs-order"}>
      <span data-exact-count={exactCount}>{coverage}</span>
      {personal && (tc?" 百分比是你的個人興趣相似度。":" Percentages use your own quiz answers.")}
    </p>
    <div className="jobs-intro">
      <p>{tc ? "點卡面翻卡，按編號換卡。" : "Tap to flip. Jump by number."}</p>
      <details>
        <summary><Info size={16} aria-hidden="true"/>{tc ? "怎樣選卡？" : "Why these?"}</summary>
        <p>{personal && <>{matchCount}{tc?"。按角色的興趣次序排卡，百分比則來自你的測驗報告。":". The character sets the order. Each percentage comes from your quiz report. "}</>}{tc ? "先找 O*NET 代碼為 "+code+" 的職業，再找以 "+pair+" 開首的職業。餘下先找以 "+code[0]+" 開首、也有 "+code[1]+" 的職業，然後是其他以 "+code[0]+" 開首的職業。每組內會比較全部六項評分，計算符合角色次序的興趣配對數，首三項排在其餘三項之前。每組同分的興趣計半次。配色比例不參與排名。" :
          "First come O*NET codes matching "+code+", then others starting with "+pair+". Next come codes starting with "+code[0]+" that also include "+code[1]+", then the remaining codes starting with "+code[0]+". Within a group, we compare all six ratings in pairs. Each pair in the character’s order counts once and a tie counts half. The three letters come ahead of the other interests. Colours do not affect the order."}</p>
      </details>
    </div>
    <div className="career-layout">
      <ol className="career-hand" ref={hand}>
        {list.map(({card,exact,shared,tier},i)=>{
          return <li key={card.slug} data-related-job={card.id} data-high-point={onetCode(card)} data-exact={exact} data-match-tier={tier}>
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
                <span>{reasons[tier]}</span>
                <span className="shared-code" title={"O*NET · "+onetCode(card)}>
                  <span className="visually-hidden">O*NET </span>
                  {[...onetCode(card)].map(k=><b key={k} data-hue={k} data-shared={shared.includes(k)}>{k}</b>)}
                </span>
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
