import { useEffect, useRef, useState } from "react";
import { BookDown } from "lucide-react";
import type { Lang } from "../types/career.ts";
import "./readingDownload.css";

// The reading edition has no dependency on a visitor's quiz results or search.
export function ReadingDownload({lang}:{lang:Lang}) {
  return <Booklet key={lang} lang={lang}/>;
}

function Booklet({lang}:{lang:Lang}) {
  const tc=lang==="tc";
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState(false);
  const [href,setHref]=useState("");
  const request=useRef<AbortController|null>(null);
  const file="HK-Career-Quest-RIASEC-"+lang+".pdf";
  useEffect(()=>()=>{
    request.current?.abort();
    if(href) URL.revokeObjectURL(href);
  },[href]);
  async function download() {
    const job=new AbortController();
    request.current=job;
    setBusy(true);
    setError(false);
    try {
      const {guidePdf}=await import("../output/guidePdf.ts");
      if(job.signal.aborted)return;
      const data=await guidePdf(lang);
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
      <a href={href} target="_blank" rel="noopener noreferrer">{tc?"開啟指南 PDF":"Open guide PDF"}</a>
      <a href={href} download={file}>{tc?"再次下載":"Save again"}</a>
    </div>:<button type="button" id="download-handbook" onClick={download} disabled={busy}>
      <BookDown aria-hidden="true" size={20}/>{tc?"下載指南 PDF":"Save guide PDF"}
    </button>}
    <span role="status">{busy?(tc?"正在製作指南…":"Preparing guide…"):
      error?(tc?"無法製作指南，請再試一次。":"Couldn’t prepare the guide. Please retry."):
      tc?"包括六章指南、練習頁、全部網誌和研究資料。":"Includes all six chapters, a worksheet, every article and the research notes."}</span>
  </div>;
}
