import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Compass, House, LibraryBig } from "lucide-react";
import { articles, type Article } from "../engine/practiceArticles.ts";
import { sourceList } from "../engine/practiceSources.ts";
import { articleScenes, sourceScenes } from "../engine/readingScenes.ts";
import { readingUrl, sampleUrl } from "../utils/entrance.ts";
import { libraryUrl } from "../utils/references.ts";
import { ReadingScene } from "./ReadingScene.tsx";
import { PortalBar } from "./PortalBar.tsx";
import { Handbook } from "./Handbook.tsx";
import { ReadingDownload } from "./ReadingDownload.tsx";
import type { Lang } from "../types/career.ts";
import "./readingRoom.css";

function articleLink(lang:Lang,slug?:string) {
  return readingUrl(new URL(location.href),lang,"blog",slug).href;
}
function Cover({article,lang,priority=false}:{article:Article;lang:Lang;priority?:boolean}) {
  return <span className="read-cover">
    <ReadingScene scene={articleScenes[article.slug]} lang={lang} priority={priority}/>
    <b>{article.code}</b>
  </span>;
}

function ArticleIndex({lang}:{lang:Lang}) {
  const tc=lang==="tc";
  return <>
    <header className="read-heading">
      <p className="read-tag">{tc?"生涯網誌":"Career blog"} · HK Career Quest</p>
      <h1>{tc?"知道代碼之後呢？":"I have my code. What now?"}</h1>
      <p>{tc?"從最近困擾你的一個問題開始。每篇都有一個可以帶走的問題、可以試的小行動，以及研究的原文和限制。":
        "Start with a question that’s been on your mind. Each article leaves you with something to ask, something to try and a note on the evidence."}</p>
    </header>
    <ReadingDownload lang={lang}/>
    <div className="read-index">
      {articles.map(a=><a key={a.slug} href={articleLink(lang,a.slug)} data-article={a.slug}>
        <Cover article={a} lang={lang} priority={a===articles[0]}/>
        <div>
          <span className="read-tag">{a[lang].category}</span>
          <h2>{a[lang].title}</h2>
          <p>{a[lang].lead}</p>
          <strong>{tc?"閱讀文章":"Read article"} <ArrowRight size={17} aria-hidden="true"/></strong>
        </div>
      </a>)}
    </div>
  </>;
}

function Essay({article,lang}:{article:Article;lang:Lang}) {
  const tc=lang==="tc";
  const text=article[lang];
  const next=articles[(articles.indexOf(article)+1)%articles.length];
  return <article className="read-essay" data-article={article.slug}>
    <a className="read-back" href={articleLink(lang)}><ArrowLeft size={17} aria-hidden="true"/>{tc?"所有文章":"All articles"}</a>
    <header className="read-heading">
      <Cover article={article} lang={lang} priority/>
      <div>
        <p className="read-tag">{text.category} · {tc?"生涯網誌":"Career blog"}</p>
        <h1>{text.title}</h1>
      </div>
    </header>
    <p className="read-lead">{text.lead}</p>
    {text.sections.map(([heading,body])=><section key={heading}><h2>{heading}</h2><p>{body}</p></section>)}
    <aside className="read-try">
      <b>{tc?"問問自己":"A question to keep"}</b>
      <h2>{text.question}</h2>
      <p>{text.practice}</p>
    </aside>
    <section className="read-evidence">
      <h2>{tc?"研究說到哪一步？":"How far does the evidence go?"}</h2>
      <p>{text.evidence}</p>
      <ol>
        {article.sources.map(id=>{
          const source=sourceList.find(r=>r.id===id)!;
          return <li key={id}><a href={source.url} target="_blank" rel="noopener noreferrer">
            <span className="evidence-picture" aria-hidden="true">
              <ReadingScene scene={sourceScenes[id]} lang={lang}/>
              <b>{id}</b>
            </span><span>{source.title}<small>{source.venue}</small></span>
            <ArrowUpRight size={17} aria-hidden="true"/></a></li>;
        })}
      </ol>
      <a className="read-back" href={libraryUrl(new URL(location.href),lang).href}>
        <LibraryBig aria-hidden="true" size={19}/>{tc?"查閱來源的用途及限制":"See source notes and limitations"}</a>
    </section>
    <a className="read-next" href={articleLink(lang,next.slug)}>
      <ReadingScene scene={articleScenes[next.slug]} lang={lang}/>
      <span><small>{tc?"下一篇":"Read next"}</small>{next[lang].title}</span>
    </a>
  </article>;
}

export default function ReadingRoom({section,initialLang}:{section:"learn"|"blog";initialLang:Lang}) {
  const [lang,setLang]=useState(initialLang);
  const tc=lang==="tc";
  const current=new URL(location.href);
  const article=section==="blog"?articles.find(a=>a.slug===current.searchParams.get("article")):undefined;
  const title=section==="learn"?tc?"RIASEC 完整指南":"RIASEC handbook":article?.[lang].title??(tc?"生涯網誌":"Career blog");
  useEffect(()=>{
    document.documentElement.lang=tc?"zh-HK":"en";
    document.title=title+" · HK Career Quest";
    if(location.protocol!=="file:") {
      const url=readingUrl(new URL(location.href),lang,section,article?.slug);
      url.hash=location.hash;
      history.replaceState(null,"",url);
    }
  },[lang,section,article,tc,title]);
  useEffect(()=>{
    if(location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  },[]);
  return <>
    <PortalBar lang={lang}/>
    <header className="read-nav">
      <nav>
        <a href={"?lang="+lang} className="read-home"><House aria-hidden="true" size={18}/><span>HK Career Quest</span></a>
        <div>
          <a href={readingUrl(current,lang,"learn").href} aria-current={section==="learn"?"page":undefined}><BookOpen size={17} aria-hidden="true"/>{tc?"完整指南":"Handbook"}</a>
          <a href={articleLink(lang)} aria-current={section==="blog"?"page":undefined}>{tc?"生涯網誌":"Blog"}</a>
          <a href={libraryUrl(current,lang).href}>{tc?"研究資料庫":"Research"}</a>
        </div>
        <button type="button" onClick={()=>setLang(tc?"en":"tc")} lang={tc?"en":"zh-HK"}>{tc?"EN":"繁中"}</button>
        <a className="read-quiz" href={"?view=quiz&lang="+lang}><Compass size={17} aria-hidden="true"/>{tc?"參加測驗":"Take the quiz"}</a>
      </nav>
    </header>
    <main className="reading-room">
      {section==="learn"?<Handbook lang={lang}/>:article?<Essay lang={lang} article={article}/>:<ArticleIndex lang={lang}/>}
      <footer>
        <h2>{tc?"換你來探索":"Your turn to explore"}</h2>
        <div>
          <a className="read-quiz" href={"?view=quiz&lang="+lang}>{tc?"參加測驗":"Take the quiz"}<ArrowRight size={18} aria-hidden="true"/></a>
          <a href={sampleUrl(current,lang).href}>{tc?"試看完整報告":"See a sample report"}</a>
          <a href={libraryUrl(current,lang).href}>{tc?"研究資料庫":"Research library"} · {sourceList.length}</a>
        </div>
      </footer>
    </main>
  </>;
}
