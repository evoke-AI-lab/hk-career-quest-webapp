import { useRef, useState } from "react";
import { getCharacterArtSrc } from "../utils/format.ts";
import { renderPortrait } from "../utils/characterCanvas.ts";
import "./paperFigure.css";

// Keep the same artwork and 50/30/20 colouring without importing the full directory on the entrance page.
export function PaperFigure({item, alt, lazy}: {item:{code:string; character:string}; alt:string; lazy?:boolean}) {
  const [failed, setFailed] = useState<string>();
  const portrait = useRef<HTMLCanvasElement>(null);
  return <span key={item.code} className="paper-character" data-character-code={item.code}>
    {failed===item.code ? <b>{item.code}</b> :
      <><img width={640} height={960} src={getCharacterArtSrc(item.character)}
        alt={alt} referrerPolicy="no-referrer"
        loading={lazy ? "lazy" : "eager"} draggable={false}
        onError={event=>{
          // A short interruption should not leave a code in place of the portrait.
          // Keep the original asset URL and never retry a discarded character.
          const img=event.currentTarget;
          if (img.dataset.retried || !/^https?:/.test(img.src)) {
            setFailed(item.code);
            return;
          }
          img.dataset.retried="true";
          const src=img.src;
          window.setTimeout(()=>{ if (img.isConnected && img.src===src) img.src=src; },250);
        }}
        onLoad={async event=>{
          const img=event.currentTarget, canvas=portrait.current;
          if (!canvas) return;
          // Lazy WebP load events can precede the first drawable frame in WebKit.
          // Wait for decode and retry a discarded frame on the next repaint.
          for (let pass=0;pass<3;pass++) {
            await img.decode().catch(()=>undefined);
            if (portrait.current!==canvas || !img.isConnected) return;
            try {
              renderPortrait(canvas,img,item.code,lazy ? 224 : 640);
              return;
            } catch {
              await new Promise(resolve=>requestAnimationFrame(resolve));
            }
          }
          img.classList.add("paper-original");
        }}/>
        <canvas ref={portrait} aria-hidden="true" width={1} height={1}/></>}
  </span>;
}
