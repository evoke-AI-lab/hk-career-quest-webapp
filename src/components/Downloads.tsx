import {useEffect, useRef, useState} from "react";
import {FileDown, ImageDown} from "lucide-react";
import type { ReportProps } from "./CareerStory.tsx";
import type { Lang } from "../types/career.ts";
import type { profiles } from "../engine/interestNames.ts";

export type Character = typeof profiles[number];
export type CardKind = "standard" | "provisional" | "chosen" | "chosen-provisional";
type Output = "card" | "back" | "report";
type Download = {url:string; name:string; type:Output};

export function Downloads({lang, item, report}: {lang:Lang; item?:Character; report?:ReportProps}) {
  const tc=lang==="tc";
  const profile=report?.aiResult.archetype;
  const kind:CardKind=profile?.provisional ? (profile.chosen ? "chosen-provisional" : "provisional") :
    profile?.chosen ? "chosen" : "standard";
  const owner=report?.aiResult ?? item;
  const [progress,setProgress]=useState<{owner:typeof owner; lang:Lang; busy?:Output; failure?:boolean; file?:Download}>();
  const {busy,failure,file}=progress?.owner===owner && progress?.lang===lang ? progress : {};
  const task=useRef<AbortController | null>(null);
  useEffect(()=>{
    const request=new AbortController();
    task.current=request;
    return ()=>request.abort();
  },[lang,owner]);
  useEffect(()=>()=>{if(file) URL.revokeObjectURL(file.url);},[file]);

  async function save(type:Output) {
    const request=task.current;
    if(!request || request.signal.aborted || busy) return;
    setProgress({owner,lang,busy:type});
    try {
      const blob= type==="report"
        ? await (await import("../output/reportPdf.ts")).reportPdf(report!)
        : await (await import("../output/characterCard.ts")).characterCard(item!,lang,kind,type==="back"?"back":"front");
      if (request.signal.aborted) return;
      const name=type==="report" ? "HK-Career-Quest-"+(report?.isSample?"Sample-":"")+"Report-"+lang+".pdf"
        : "HK-Career-Quest-"+item!.code+(type==="back"?"-back-":"-")+lang+".png";
      const url=URL.createObjectURL(blob);
      // The visible link also lets mobile users open the file in a viewer
      // if the browser declines a scripted download after asynchronous work.
      setProgress({owner,lang,file:{url,name,type}});
      const link=document.createElement("a");
      link.href=url;
      link.download=name;
      document.body.append(link);
      link.click();
      link.remove();
    } catch {
      if(!request.signal.aborted) setProgress({owner,lang,failure:true});
    }
  }

  return <div className="quest-downloads">
    <div className="save-buttons" aria-busy={!!busy}>
      {report && <button type="button" data-export="report" disabled={!!busy} onClick={()=>save("report")}>
        <FileDown size={18} aria-hidden="true"/>{tc?"下載完整報告 PDF":"Full report PDF"}</button>}
      {item && <button type="button" data-export="card" disabled={!!busy} onClick={()=>save("card")}>
        <ImageDown size={18} aria-hidden="true"/>{tc?"角色卡正面 PNG":"Card front PNG"}</button>}
      {item && <button type="button" data-export="back" disabled={!!busy} onClick={()=>save("back")}>
        <ImageDown size={18} aria-hidden="true"/>{tc?"角色卡背面 PNG":"Card back PNG"}</button>}
    </div>
    <div className="file-feedback" role="status" aria-live="polite" data-failed={failure||undefined}>
      {busy ? (tc?"正在此裝置製作檔案…":"Preparing the file on this device…") :
        failure ? (tc?"未能製作檔案，請再試一次。":"Could not create the file. Please try again.") :
        file ? <>{tc?"檔案已備妥。":"File ready. "}<a href={file.url} target="_blank" rel="noopener noreferrer">
          {file.type==="report" ? (tc?"開啟 PDF":"Open PDF") : (tc?"開啟角色卡":"Open card")}</a>
          {" · "}<a href={file.url} download={file.name}>{tc?"再次下載":"Download again"}</a></> :
        report && !item ? (profile?.options.length ? (tc?"選定同分組合後即可下載個人角色卡。":"Choose a tied combination to download your character card.")
          : (tc?"本次尚未配對角色。你可在圖鑑下載喜歡的角色卡。":"No character matched yet. You can still save a card from the character guide.")) : null}
    </div>
  </div>;
}
