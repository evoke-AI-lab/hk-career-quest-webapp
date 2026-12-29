import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { BookOpen, ChevronDown, House, LibraryBig, Maximize2, Search, X, ZoomIn, ZoomOut } from "lucide-react";
import type { Lang } from "../types/career.ts";
import type { Reference } from "../engine/references.copy.ts";
import { sourceList as references } from "../engine/practiceSources.ts";
import { libraryScene, sourceScenes } from "../engine/readingScenes.ts";
import { readingUrl } from "../utils/entrance.ts";
import { libraryTopic, libraryUrl, subjects, type Filter } from "../utils/references.ts";
import { PortalBar } from "./PortalBar.tsx";
import { ReadingDownload } from "./ReadingDownload.tsx";
import { ReadingScene } from "./ReadingScene.tsx";
import "./researchLibrary.css";

const normalize = (s:string) => s.normalize("NFKC").toLowerCase().trim();
const filters = Object.keys(subjects) as Filter[];

function Illustration({source,lang,dismiss}:{source:Reference;lang:Lang;dismiss:()=>void}) {
  const viewer=useRef<HTMLDialogElement>(null);
  const pane=useRef<HTMLDivElement>(null);
  const [zoomed,setZoomed]=useState(false);
  const scene=sourceScenes[source.id];
  const tc=lang==="tc";
  useEffect(()=>{viewer.current?.showModal()},[]);
  useLayoutEffect(()=>{
    const box=pane.current;
    if(box&&zoomed){
      box.scrollLeft=(box.scrollWidth-box.clientWidth)/2;
      box.scrollTop=(box.scrollHeight-box.clientHeight)/2;
    }
  },[zoomed]);
  return <dialog ref={viewer} className="source-viewer" onClose={dismiss}
    onClick={e=>{if(e.target===viewer.current) viewer.current?.close()}}
    aria-labelledby="scene-heading">
    <div>
      <div className="source-viewer-head">
        <strong id="scene-heading">{source.question[lang]}</strong>
        <button type="button" aria-label={tc?"關閉插畫":"Close illustration"}
          onClick={()=>viewer.current?.close()}><X aria-hidden="true"/></button>
      </div>
      <div className="scene-window">
        <div className="scene-pane" ref={pane} data-zoomed={zoomed} tabIndex={zoomed?0:undefined}>
          <ReadingScene scene={scene} lang={lang} priority/>
        </div>
        <button type="button" className="scene-zoom" aria-pressed={zoomed}
          aria-label={tc?"放大兩倍":"Double image size"} onClick={()=>setZoomed(!zoomed)}>
          {zoomed?<ZoomOut aria-hidden="true"/>:<ZoomIn aria-hidden="true"/>}
        </button>
      </div>
      <p>{scene[lang]}</p>
      <p><b>{tc?"資料重點":"Source note"}</b> {source.finding[lang]}</p>
      <a href={"?profile="+scene.code+"&lang="+lang}>{tc?"認識圖中的 "+scene.code+" 角色":"Meet the "+scene.code+" character"}</a>
    </div>
  </dialog>;
}

export default function ResearchLibrary({initialLang}:{initialLang:Lang}) {
  const [lang,setLang]=useState(initialLang);
  const [topic,setTopic]=useState(()=>libraryTopic(new URL(location.href).searchParams.get("topic")));
  const [query,setQuery]=useState("");
  const [selected,select]=useState<Reference>();
  const tc=lang==="tc";
  const title=tc?"研究資料庫":"Research library";
  const search=normalize(query);
  const codeSearch=/^[riasec]{3}$/.test(search)&&new Set(search).size===3;
  const results=references.filter(r=>{
    if(topic!=="all" && r.topic!==topic) return false;
    const scene=sourceScenes[r.id];
    if(codeSearch)return scene.code.toLowerCase()===search;
    const values=[r.title,r.id,r.venue,r.url,scene.code,...[subjects[r.topic],r.question,r.finding,r.use,r.limit,scene,scene.intro].flatMap(c=>[c.tc,c.en])];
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
      <header className="library-cover">
        <ReadingScene scene={libraryScene} lang={lang} priority/>
        <div>
          <div className="research-heading"><LibraryBig size={28} aria-hidden="true"/><h1>{title}</h1></div>
          <p>{tc?"從一個想知道的問題開始，看看研究如何幫你理解興趣。":
            "Start with a question. What can the research tell you about your interests?"}</p>
          <p>{tc?"插畫由本站角色演繹日常情境。研究未有驗證這 120 個角色，亦不能用來判斷你的性格或能力。":
            "The scenes illustrate everyday questions. These studies do not validate our 120 characters or establish your personality or ability."}</p>
          <nav className="research-read">
            <a href={readingUrl(new URL(location.href),lang,"learn").href}>{tc?"RIASEC 完整指南":"RIASEC handbook"}</a>
            <a href={readingUrl(new URL(location.href),lang,"blog").href}>{tc?"生涯網誌":"Career blog"}</a>
          </nav>
          <ReadingDownload lang={lang}/>
        </div>
      </header>
      <div className="research-tools">
        <div role="group" aria-label={tc?"按主題篩選":"Filter by topic"}>
          {filters.map(k=><button type="button" key={k} aria-pressed={topic===k} onClick={()=>setTopic(k)} data-topic={k}>{subjects[k][lang]}</button>)}
        </div>
        <label>
          <Search size={19} aria-hidden="true"/>
          <input type="text" value={query} onChange={e=>setQuery(e.target.value)}
            autoComplete="off" enterKeyHint="search" aria-label={tc?"搜尋研究資料":"Search references"}
            placeholder={tc?"搜尋主題、角色代碼或編號":"Topic, character code or number"}/>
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
          <button className="source-picture" type="button" aria-haspopup="dialog" onClick={()=>select(r)}
            aria-label={(tc?"放大插畫，":"Enlarge illustration. ")+sourceScenes[r.id][lang]}>
            <ReadingScene scene={sourceScenes[r.id]} lang={lang}/>
            <span><Maximize2 size={17} aria-hidden="true"/></span>
          </button>
          <header><b>{r.id}</b><span>{subjects[r.topic][lang]}</span><small>{sourceScenes[r.id].code}</small></header>
          <h2>{r.question[lang]}</h2>
          <p className="source-intro">{sourceScenes[r.id].intro[lang]}</p>
          <details>
            <summary>{tc?"研究重點與限制":"Findings and limits"}<ChevronDown size={20} aria-hidden="true"/></summary>
            <dl>
              <div><dt>{tc?"資料重點":"Source note"}</dt><dd>{r.finding[lang]}</dd></div>
              <div><dt>{tc?"在這裏怎樣用":"How we use it"}</dt><dd>{r.use[lang]}</dd></div>
              <div><dt>{tc?"解讀限制":"Limits"}</dt><dd>{r.limit[lang]}</dd></div>
            </dl>
            <p className="source-title" lang={/[一-龥]/.test(r.title)?"zh-HK":"en"}>{r.title}</p>
            <small>{r.venue}</small>
          </details>
          <a target="_blank" rel="noopener noreferrer" href={r.url}
            aria-label={(tc?"在新分頁閱讀原文 · ":"Open original in a new tab · ")+r.title}>
            <BookOpen size={18} aria-hidden="true"/>{tc?"閱讀原文":"Read original"}
          </a>
        </article>)}
      </div>
      {selected&&<Illustration source={selected} lang={lang} dismiss={()=>select(undefined)}/>}
    </main>
  </>;
}
