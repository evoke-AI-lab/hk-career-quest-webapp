import { useEffect, useState } from "react";
import { ArrowUpRight, BookOpen, House, LibraryBig, Search, X } from "lucide-react";
import type { Lang } from "../types/career.ts";
import { references } from "../engine/references.copy.ts";
import { libraryTopic, libraryUrl, subjects, type Filter } from "../utils/references.ts";
import { PortalBar } from "./PortalBar.tsx";
import "./researchLibrary.css";

const normalize = (s:string) => s.normalize("NFKC").toLowerCase().trim();
const filters = Object.keys(subjects) as Filter[];

export default function ResearchLibrary({initialLang}:{initialLang:Lang}) {
  const [lang,setLang]=useState(initialLang);
  const [topic,setTopic]=useState(()=>libraryTopic(new URL(location.href).searchParams.get("topic")));
  const [query,setQuery]=useState("");
  const tc=lang==="tc";
  const title=tc?"研究資料庫":"Research library";
  const search=normalize(query);
  const results=references.filter(r=>{
    if(topic!=="all" && r.topic!==topic) return false;
    const values=[r.title,r.id,r.venue,r.url,...[subjects[r.topic],r.question,r.finding,r.use,r.limit].flatMap(c=>[c.tc,c.en])];
    return !search || values.some(s=>normalize(s).includes(search));
  });
  useEffect(()=>{
    document.documentElement.lang=tc?"zh-HK":"en";
    document.title=title+" · HK Career Quest";
    if(location.protocol!=="file:") history.replaceState(null,"",libraryUrl(new URL(location.href),lang,topic));
  },[tc,lang,title,topic]);

  return <>
    <PortalBar lang={lang}/>
    <header className="research-top">
      <div>
        <a href={"?lang="+lang}><House size={19} aria-hidden="true"/>HK Career Quest</a>
        <a href={"?view=riasec&lang="+lang}><BookOpen size={17} aria-hidden="true"/>RIASEC</a>
        <button type="button" onClick={()=>setLang(tc?"en":"tc")} lang={tc?"en":"zh-HK"}>{tc?"EN":"繁中"}</button>
      </div>
    </header>
    <main className="research-main">
      <header>
        <div className="research-heading"><LibraryBig size={31} aria-hidden="true"/><h1>{title}</h1></div>
        <p>{tc?"哪些結論有研究支持？哪些是給你試做的例子？每項資料都列明來源、用法和限制。":
          "What did the research find? What could you try? Each source includes a practical example and a limit on what it can tell you."}</p>
        <p>{tc?"120 個角色及練習由本站編寫，供探索興趣。研究未有驗證這些角色，也不能據此判斷性格或能力。":
          "The app’s 120 characters and practice scenes are original prompts. The sources do not validate these characters or establish a reader’s personality or ability."}</p>
      </header>
      <div className="research-tools">
        <div role="group" aria-label={tc?"按主題篩選":"Filter by topic"}>
          {filters.map(k=><button type="button" key={k} aria-pressed={topic===k} onClick={()=>setTopic(k)} data-topic={k}>{subjects[k][lang]}</button>)}
        </div>
        <label>
          <Search size={19} aria-hidden="true"/>
          <input type="text" value={query} onChange={e=>setQuery(e.target.value)}
            autoComplete="off" enterKeyHint="search" aria-label={tc?"搜尋研究資料":"Search references"}
            placeholder={tc?"搜尋主題、出處或編號":"Search topic, source or number"}/>
          {query&&<button type="button" aria-label={tc?"清除搜尋":"Clear search"} onClick={()=>setQuery("")}><X size={18} aria-hidden="true"/></button>}
        </label>
      </div>
      <div className="research-count">
        <strong role="status">{tc?"顯示 "+results.length+" / "+references.length+" 項資料":results.length+" of "+references.length+" sources"}</strong>
        <span>{tc?"原文會在新分頁開啟，需連接網絡。":"Original sources open online in a new tab."}</span>
      </div>
      {results.length===0&&<section className="research-empty">
        <h2>{tc?"找不到相符資料":"No matching references"}</h2>
        <button type="button" onClick={()=>{setQuery("");setTopic("all")}}>{tc?"顯示全部資料":"Show all sources"}</button>
      </section>}
      <div className="research-grid">
        {results.map(r=><article key={r.id} data-source={r.id} data-section={r.topic}>
          <header><b>{r.id}</b><span>{subjects[r.topic][lang]}</span></header>
          <h2>{r.question[lang]}</h2>
          <p className="source-title" lang={/[一-龥]/.test(r.title)?"zh-HK":"en"}>{r.title}</p>
          <small>{r.venue}</small>
          <dl>
            <div><dt>{tc?"來源重點":"What it says"}</dt><dd>{r.finding[lang]}</dd></div>
            <div><dt>{tc?"在這裏怎樣用":"How we use it"}</dt><dd>{r.use[lang]}</dd></div>
            <div><dt>{tc?"解讀限制":"Limits"}</dt><dd>{r.limit[lang]}</dd></div>
          </dl>
          <a target="_blank" rel="noopener noreferrer" href={r.url}
            aria-label={(tc?"在新分頁閱讀原文 · ":"Open original in a new tab · ")+r.title}>
            {tc?"閱讀原文":"Read original"}<ArrowUpRight size={18} aria-hidden="true"/>
          </a>
        </article>)}
      </div>
    </main>
  </>;
}
