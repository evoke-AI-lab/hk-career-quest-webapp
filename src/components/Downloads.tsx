import {useEffect, useRef, useState} from "react";
import {FileDown, ImageDown, Share2} from "lucide-react";
import { shareContent, type ShareContent } from "../output/social.ts";
import { ShareStudio } from "./ShareStudio.tsx";
import type { ReportProps } from "./CareerStory.tsx";
import type { Lang } from "../types/career.ts";
import type { profiles } from "../engine/interestNames.ts";

export type Character = typeof profiles[number];
export type CardKind = "standard" | "provisional" | "chosen" | "chosen-provisional";
type Output = "card" | "back" | "report";
type Download = {url:string; name:string; type:Output};

export function Downloads({lang, item, report, compact=false}: {lang:Lang; item?:Character; report?:ReportProps; compact?:boolean}) {
  const tc=lang==="tc";
  const profile=report?.aiResult.archetype;
  const kind:CardKind=profile?.provisional ? (profile.chosen ? "chosen-provisional" : "provisional") :
    profile?.chosen ? "chosen" : "standard";
  const owner=report?.aiResult ?? item;
  const [sharing,setSharing]=useState<ShareContent>();
  const fullLabel=tc?"下載完整報告 PDF":"Download full report PDF";
  const shareLabel=tc?"分享角色圖片或動畫":"Share a character image or video";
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

  return <div className="quest-downloads" data-compact={compact||undefined}>
    <div className="save-buttons" aria-busy={!!busy}>
      {report && <button type="button" data-export="report" disabled={!!busy} onClick={()=>save("report")} aria-label={fullLabel} title={fullLabel}>
        <FileDown size={18} aria-hidden="true"/>{compact?<><span>{tc?"下載報告":"Download report"}</span> PDF</>:tc?"下載完整報告 PDF":"Full report PDF"}</button>}
      {item && <button type="button" data-open-studio disabled={!!busy} aria-haspopup="dialog" aria-label={shareLabel} title={shareLabel}
        onClick={()=>setSharing(shareContent(item,lang,kind,report?.isSample?"sample":report?"result":"gallery"))}>
        <Share2 size={18} aria-hidden="true"/>{compact?<span>{tc?"分享":"Share"}</span>:tc?"分享圖片／動畫":"Share image or video"}</button>}
      {item && !compact && <button type="button" data-export="card" disabled={!!busy} onClick={()=>save("card")}>
        <ImageDown size={18} aria-hidden="true"/>{tc?"角色卡正面 PNG":"Card front PNG"}</button>}
      {item && !compact && <button type="button" data-export="back" disabled={!!busy} onClick={()=>save("back")}>
        <ImageDown size={18} aria-hidden="true"/>{tc?"角色卡背面 PNG":"Card back PNG"}</button>}
    </div>
    <div className="file-feedback" role="status" aria-live="polite" data-failed={failure||undefined}>
      {busy ? (tc?"正在此裝置製作檔案…":"Preparing the file on this device…") :
        failure ? (tc?"未能製作檔案，請再試一次。":"Could not create the file. Please try again.") :
        file ? <>{tc?"檔案已備妥。":"File ready. "}<a href={file.url} target="_blank" rel="noopener noreferrer">
          {file.type==="report" ? (tc?"開啟 PDF":"Open PDF") : (tc?"開啟角色卡":"Open card")}</a>
          {" · "}<a href={file.url} download={file.name}>{tc?"再次下載":"Download again"}</a></> :
        report && !item && !compact ? (profile?.options.length ? (tc?"選定同分組合後即可下載個人角色卡。":"Choose a tied combination to download your character card.")
          : (tc?"本次尚未配對角色。你可在圖鑑下載喜歡的角色卡。":"No character matched yet. You can still save a card from the character guide.")) : null}
    </div>
    {sharing && sharing.lang===lang && sharing.code===item?.code && <ShareStudio content={sharing} onClose={()=>setSharing(undefined)}/>}
  </div>;
}
