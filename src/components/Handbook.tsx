import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Lang, RiasecKey } from "../types/career.ts";
import { areas } from "../engine/interestAreas.ts";
import { RIASEC_KEYS } from "../engine/quizDefaults.ts";
import { articles } from "../engine/practiceArticles.ts";
import { sourceList } from "../engine/practiceSources.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { readingUrl } from "../utils/entrance.ts";
import { handbook } from "../engine/handbook.ts";
import { concertScenes } from "../engine/concertScenes.ts";
import { articleScenes, chapterScenes, guideScenes } from "../engine/readingScenes.ts";
import { ReadingScene } from "./ReadingScene.tsx";
import { ReadingDownload } from "./ReadingDownload.tsx";

function Sources({ids,lang}:{ids:string[];lang:Lang}) {
  return <details className="book-sources">
    <summary>{lang==="tc"?"參考原文":"Sources"} · {ids.length}</summary>
    {ids.map(id=>{
      const r=sourceList.find(x=>x.id===id)!;
      return <a key={id} target="_blank" rel="noopener noreferrer" href={r.url} title={r.title}>
        {id} · {r.question[lang]}<ArrowUpRight size={15} aria-hidden="true"/></a>;
    })}
  </details>;
}

function Hexagon({lang}:{lang:Lang}) {
  const [letter,pick]=useState<RiasecKey>("R");
  const index=RIASEC_KEYS.indexOf(letter);
  const neighbour=(move:number)=>RIASEC_KEYS[(index+move+6)%6];
  const tc=lang==="tc";
  return <div className="book-hex">
    <div className="book-dial" role="group" aria-label={tc?"選擇興趣類型":"Choose an interest area"}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <path d="M30 15.36H70L90 50 70 84.64H30L10 50Z" fill="#f2f7fb" stroke="#96aec1" strokeWidth="1.4"/>
        <path d="M30 15.36 70 84.64" transform={"rotate("+index*60+" 50 50)"} stroke="#607991" strokeWidth=".9" strokeDasharray="2 2" />
      </svg>
      <strong data-interest={letter}>{areas[letter][lang].verb}</strong>
      {RIASEC_KEYS.map((k,i)=>{
        const radians=(i-2)*Math.PI/3;
        return <button type="button" key={k} data-interest={k}
          aria-pressed={letter===k} aria-controls={"book-theme-"+k}
          aria-label={k+" · "+interestLabels[k][lang]} onClick={()=>pick(k)}
          style={{left:50+40*Math.cos(radians)+"%",top:50+40*Math.sin(radians)+"%"}}>{k}</button>;
      })}
    </div>
    <div aria-live="polite" aria-atomic="true">
      {RIASEC_KEYS.map(k=>{
        const text=areas[k][lang];
        return <section id={"book-theme-"+k} key={k} hidden={letter!==k} data-interest={k}>
          <h3>{k} · {interestLabels[k][lang]}{tc?" "+interestLabels[k].en:""}</h3>
          {letter===k&&<ReadingScene scene={concertScenes[k]} lang={lang}/>}
          <b>{text.question}</b>
          <p>{text.detail}</p><p>{text.compare}</p>
          <p className="book-prompt">{text.tryIt}</p>
        </section>;
      })}
      <small>{tc?"相鄰":"Neighbours"} · {neighbour(-1)} / {neighbour(1)}　{tc?"相對":"Opposite"} · {neighbour(3)}</small>
    </div>
  </div>;
}

export function Handbook({lang}:{lang:Lang}) {
  const tc=lang==="tc";
  const {title,intro,chapters}=handbook(lang);
  const link=(slug:string)=>{
    const a=articles.find(x=>x.slug===slug)!;
    return <a key={slug} className="book-related" href={readingUrl(new URL(location.href),lang,"blog",slug).href}>
      {a[lang].title} <ArrowRight size={18} aria-hidden="true"/></a>;
  };
  return <article className="handbook">
    <header className="read-heading book-cover">
      <div>
        <p className="read-tag">{tc?"霍蘭德職業興趣理論":"Holland’s theory of vocational interests"}</p>
        <h1>{title}</h1>
        <p>{intro}</p>
      </div>
      <ReadingScene scene={guideScenes.cover} lang={lang} priority/>
    </header>
    <ReadingDownload lang={lang}/>
    <nav aria-label={tc?"目錄":"Contents"}>{chapters.map(ch=>
      <a key={ch.id} href={"#"+ch.id}>
        <ReadingScene scene={chapterScenes[ch.id]} lang={lang}/>
        <strong>{ch.title}</strong>
      </a>)}</nav>
    {chapters.map(ch=><section id={ch.id} key={ch.id}>
      <h2>{ch.title}</h2>
      {ch.id!=="code"&&ch.id!=="hexagon"&&<ReadingScene scene={chapterScenes[ch.id]} lang={lang}/>}
      {ch.blocks.map((block,i)=>{
        switch(block.kind){
          case "text": return <p key={i}>{block.text}</p>;
          case "heading": return <h3 key={i}>{block.text}</h3>;
          case "prompt": return <p key={i} className="book-question">{block.text}</p>;
          case "diagram": return <Hexagon lang={lang} key={i}/>;
          case "examples": return <div className="book-examples" key={i}>
            <div data-interest="A"><ReadingScene scene={articleScenes["first-letter"]} lang={lang}/><b>AES</b><p>{block.first}</p></div>
            <div data-interest="E"><ReadingScene scene={guideScenes.eas} lang={lang}/><b>EAS</b><p>{block.second}</p></div>
          </div>;
          case "formula": return <div className="book-math" key={i}>
            <b>{block.caption}</b><p>{block.note}</p><strong>{block.formula}</strong><p>{block.result}</p>
          </div>;
          case "details": return <details key={i}>
            <summary>{block.summary}</summary>
            {block.texts.map(text=><p key={text}>{text}</p>)}
            {block.formula&&<div className="book-math"><strong>{block.formula}</strong><p>{block.result}</p></div>}
          </details>;
        }
      })}
      <div className="book-links">{ch.related.map(link)}</div>
      {ch.sources.length>0&&<Sources ids={ch.sources} lang={lang}/>}
    </section>)}
  </article>;
}
