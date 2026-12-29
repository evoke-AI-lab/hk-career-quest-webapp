import { use, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, Download, ExternalLink, Film, Image, LockKeyhole, RotateCcw, Share2, X } from "lucide-react";
import { duration, formats, type ShareContent, type SocialFormat } from "../output/social.ts";
import { CardMotion } from "../utils/useArtBackground.ts";
import "./shareStudio.css";

type Media="png"|"mp4";
type Ready={file:File;url:string;native:boolean};
type Selection={content:ShareContent;format:SocialFormat;media:Media};

function SharePreview({content,format,media}:Selection) {
  const tc=content.lang==="tc";
  const moving=media==="mp4";
  const motion=use(CardMotion);
  const canvas=useRef<HTMLCanvasElement>(null);
  const [ready,setReady]=useState<Ready>();
  const [failed,setFailed]=useState(false);
  const [shareError,setShareError]=useState(false);
  const [retry,setRetry]=useState(0);
  const [percent,setPercent]=useState(0);
  const replay=useRef<(()=>void)|null>(null);
  const {width,height}=formats[format];

  useEffect(()=>{
    const preview=canvas.current!;
    const controller=new AbortController();
    const {signal}=controller;
    let release:(()=>void)|undefined;
    let url:string|undefined,frame=0;
    async function prepare() {
      const {socialArt,socialPng}=await import("../output/socialArt.ts");
      if(signal.aborted) return;
      const art=await socialArt(content,format);
      if(signal.aborted){art.dispose();return;}
      release=art.dispose;
      const ctx=preview.getContext("2d",{alpha:false});
      if(!ctx) throw Error("No preview canvas");
      function play() {
        cancelAnimationFrame(frame);
        const start=performance.now();
        function render(now:number) {
          if(signal.aborted) return;
          const t=Math.min(duration,(now-start)/1000);
          art.draw(ctx!,t);
          if(t<duration) frame=requestAnimationFrame(render);
        }
        frame=requestAnimationFrame(render);
      }
      art.draw(ctx);
      replay.current=play;
      if(moving && motion) play();
      const blob=moving
        ? await (await import("../output/socialVideo.ts")).socialVideo(art,signal,setPercent)
        : await socialPng(art);
      if(signal.aborted) return;
      const name=["HK-Career-Quest",content.code,content.lang,format].join("-")+"."+media;
      const file=new File([blob],name,{type:blob.type});
      url=URL.createObjectURL(file);
      let native=false;
      try {native=typeof navigator.share==="function" && !!navigator.canShare?.({files:[file]});}
      catch { /* Some embedded browsers restrict file sharing. The file links still work. */ }
      setReady({file,url,native});
    }
    prepare().catch(()=>{if(!signal.aborted)setFailed(true);});
    return ()=>{
      controller.abort();
      cancelAnimationFrame(frame);
      replay.current=null;
      if(url) URL.revokeObjectURL(url);
      release?.();
    };
  },[content,format,media,moving,retry,motion]);

  async function share() {
    if(!ready?.native) return;
    setShareError(false);
    try {await navigator.share({files:[ready.file]});}
    catch(error) {
      if(!(error instanceof DOMException && error.name==="AbortError")) setShareError(true);
    }
  }

  return <>
    <div className="studio-art" data-size={format}>
      <canvas ref={canvas} width={width/2} height={height/2} role="img"
        aria-label={[content.badge,content.code,content.title,content.quote].join(" · ")}/>
      {moving&&<button type="button" className="studio-replay" onClick={()=>replay.current?.()} aria-label={tc?"重播動畫":"Replay animation"}>
        <RotateCcw size={19} aria-hidden="true"/></button>}
    </div>
    <div className="studio-export">
      <div className="studio-spec"><b>{content.code} · {content.title}</b>
        <span>{width} × {height} · {moving?"MP4":"PNG"}</span>
      </div>
      <div aria-live="polite" role="status">
        {failed?<div className="studio-fail">
          <span>{moving ? (tc?"這部裝置未能製作短片。可改用圖片，或再試一次。":"This device couldn’t make the clip. Choose an image or retry."):
            (tc?"未能載入插畫。請重試。":"Couldn’t load the artwork. Please retry.")}</span>
          <button type="button" onClick={()=>{setPercent(0);setFailed(false);setRetry(n=>n+1);}}>{tc?"重試":"Retry"}</button>
        </div>:!ready?<div className="studio-progress">
          <span>{moving?(tc?"正在製作短片 ":"Creating video ")+percent+"%":tc?"正在準備圖片…":"Preparing image…"}</span>
          <progress max="100" value={moving?percent:undefined} aria-label={tc?"製作進度":"Export progress"}/>
        </div>:<div className="studio-actions">
          <a data-download={media} download={ready.file.name} href={ready.url}>
            <Download size={19} aria-hidden="true"/>{tc?"下載":"Save"} {media.toUpperCase()}
          </a>
          {ready.native&&<button data-share={media} type="button" onClick={share}>
            <Share2 size={18} aria-hidden="true"/>{tc?"分享":"Share"}</button>}
          <a data-open={media} target="_blank" rel="noopener noreferrer" href={ready.url}>
            <ExternalLink size={16} aria-hidden="true"/>{tc?"開啟":"Open"}</a>
        </div>}
        {shareError&&<p>{tc?"未能開啟裝置分享。請先下載檔案。":"Sharing unavailable. Save the file first."}</p>}
      </div>
      <p className="studio-how">{format==="story"
        ?tc?"在 Instagram 或 Facebook 建立限時動態，選取這個檔案。":"Select the file when creating an Instagram or Facebook Story."
        :tc?"在 Instagram、Threads 或 Facebook 建立帖文，加入這個檔案。":"Attach the file to a new Instagram, Threads or Facebook post."}
        {" "}{tc?"手機未能下載？按「開啟」，再從裝置選單儲存。":"On mobile, you can also tap Open and save from the device menu."}</p>
    </div>
  </>;
}

export function ShareStudio({content,onClose}:{content:ShareContent;onClose:()=>void}) {
  const tc=content.lang==="tc";
  const dialog=useRef<HTMLDialogElement>(null);
  const caption=useRef<HTMLTextAreaElement>(null);
  const [format,selectFormat]=useState<SocialFormat>("post");
  const [media,selectMedia]=useState<Media>("png");
  const [copied,setCopied]=useState<"ok"|"manual">();
  useEffect(()=>{
    const el=dialog.current!;
    const focus=document.activeElement;
    el.showModal();
    return ()=>{
      el.close();
      if(focus instanceof HTMLElement) focus.focus({preventScroll:true});
    };
  },[]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(content.caption);
      setCopied("ok");
    } catch {
      caption.current?.focus();
      caption.current?.select();
      setCopied("manual");
    }
  }

  return createPortal(<dialog ref={dialog} className="share-studio" aria-labelledby="studio-title"
    onCancel={event=>{event.preventDefault();onClose();}}
    onTouchStart={e=>e.stopPropagation()} onTouchEnd={e=>e.stopPropagation()}
    onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
    <div className="studio-shell">
      <header>
        <h2 id="studio-title">{tc?"分享角色":"Share a character"}</h2>
        <button type="button" onClick={onClose} aria-label={tc?"關閉分享":"Close sharing"}><X size={22} aria-hidden="true"/></button>
      </header>
      <div className="studio-body">
        <div className="studio-controls">
          <div className="studio-shapes" role="group" aria-label={tc?"畫面比例":"Aspect ratio"}>
            {(Object.keys(formats) as SocialFormat[]).map(key=><button key={key} type="button" data-format={key}
              onClick={()=>selectFormat(key)} aria-pressed={format===key}>
              <span aria-hidden="true" style={{aspectRatio:formats[key].ratio.replace(":","/")}}/>
              <strong>{formats[key][content.lang]}</strong><small>{formats[key].ratio}</small>
            </button>)}
          </div>
          <div className="studio-kinds" role="group" aria-label={tc?"檔案格式":"File type"}>
            <button type="button" data-media="png" onClick={()=>selectMedia("png")} aria-pressed={media==="png"}>
              <Image size={17} aria-hidden="true"/>{tc?"圖片":"Image"}</button>
            <button type="button" data-media="mp4" onClick={()=>selectMedia("mp4")} aria-pressed={media==="mp4"}>
              <Film size={17} aria-hidden="true"/>{tc?duration+" 秒動畫":duration+"s video"}</button>
          </div>
        </div>
        <SharePreview key={format+media} content={content} format={format} media={media}/>
        <div className="studio-caption">
          <div>
            <label htmlFor="studio-copy">{tc?"帖文文字":"Caption"}</label>
            <button type="button" onClick={copy} aria-live="polite">
              {copied==="ok"?<Check size={17} aria-hidden="true"/>:<Copy size={17} aria-hidden="true"/>}
              {copied==="ok"?(tc?"已複製":"Copied"):copied==="manual"?(tc?"請手動複製":"Copy manually"):tc?"複製文字":"Copy caption"}
            </button>
          </div>
          <textarea id="studio-copy" ref={caption} readOnly value={content.caption} rows={3} spellCheck={false}/>
          <p><LockKeyhole size={16} aria-hidden="true"/>{tc?"檔案在裝置上製作。只包含角色資料，沒有答案或分數。發佈前由你決定分享對象。":"Made on your device. Only the character is included. Answers and scores stay private. You choose who sees it."}</p>
        </div>
      </div>
    </div>
  </dialog>,document.body);
}
