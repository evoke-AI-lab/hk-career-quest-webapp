import { useEffect, useRef, useState } from "react";
import { BookDown } from "lucide-react";
import type { Lang } from "../types/career.ts";
import "./readingDownload.css";

// The reading edition has no dependency on a visitor's quiz results or search.
type Props={lang:Lang;poster?:boolean};
export function ReadingDownload(props:Props) {
  return <Booklet key={props.lang} {...props}/>;
}

function Booklet({lang,poster=false}:Props) {
  const tc=lang==="tc";
  const label=poster?(tc?"六型圖解":"concert poster"):(tc?"指南":"guide");
  const description=poster?
    (tc?"一頁 A4，並排比較音樂會的六種分工。":"One A4 page comparing all six roles at the concert."):
    (tc?"33 頁圖文版，包括六章指南、練習頁、八篇網誌和 30 項研究資料。":"33 illustrated pages with six chapters, a worksheet, eight articles and 30 source notes.");
  const [busy,setBusy]=useState(false);
  const [progress,setProgress]=useState("");
  const [error,setError]=useState(false);
  const [href,setHref]=useState("");
  const request=useRef<AbortController|null>(null);
  const file="HK-Career-Quest-"+(poster?"Concert":"RIASEC")+"-"+lang+".pdf";
  useEffect(()=>()=>{
    request.current?.abort();
    if(href) URL.revokeObjectURL(href);
  },[href]);
  async function download() {
    const job=new AbortController();
    request.current=job;
    setBusy(true);
    setProgress("");
    setError(false);
    try {
      const {guidePdf}=await import("../output/guidePdf.ts");
      if(job.signal.aborted)return;
      const data=await guidePdf(lang,{
        signal:job.signal,poster,
        onProgress:(done,total)=>setProgress(done<total?(tc?"正在加入插畫 ":"Adding illustrations ")+done+" / "+total:""),
      });
      if(job.signal.aborted)return;
      const url=URL.createObjectURL(data);
      setHref(url);
      const link=document.createElement("a");
      link.href=url;
      link.download=file;
      document.body.append(link);
      link.click();
      link.remove();
    } catch {
      if(!job.signal.aborted)setError(true);
    } finally {
      if(!job.signal.aborted)setBusy(false);
    }
  }
  return <div className="book-download">
    {href?<div>
      <a href={href} target="_blank" rel="noopener noreferrer">{tc?"開啟"+label+" PDF":"Open "+label+" PDF"}</a>
      <a href={href} download={file}>{tc?"再次下載":"Save again"}</a>
    </div>:<button type="button" id={poster?"download-concert":"download-handbook"} onClick={download} disabled={busy}>
      <BookDown aria-hidden="true" size={20}/>{tc?"下載"+label+" PDF":"Save "+label+" PDF"}
    </button>}
    <span role="status">{busy?progress||(tc?"正在製作"+label+"…":"Preparing "+label+"…"):
      error?(tc?"無法製作 PDF，請再試一次。":"Couldn’t prepare the PDF. Please retry."):description}</span>
  </div>;
}
