import { useRef, useState, type CSSProperties } from "react";
import { RotateCw, Sparkle, Star, Check } from "lucide-react";
import { getCharacterArtSrc } from "../utils/format.ts";
import { renderPortrait } from "../utils/characterCanvas.ts";
import { costume, colours } from "../engine/characterDesign.ts";
import { characterReading, portraitQuote } from "../engine/characterInsights.ts";
import { profiles } from "../engine/interestNames.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import type { Lang, RiasecKey } from "../types/career.ts";
import { Downloads } from "./Downloads.tsx";
import "./characterCard.css";

export type Variant = (typeof profiles)[number];
type Props = { item: Variant; lang: Lang };

export function PaperCharacter({ item, lang, lazy }: { item: Variant; lang: Lang; lazy?: boolean }) {
  const [failed, setFailed] = useState<string>();
  const portrait = useRef<HTMLCanvasElement>(null);
  return <span key={item.code} className="paper-character" data-character-code={item.code}>
    {failed===item.code ? <b>{item.code}</b> :
      <><img width={640} height={960} src={getCharacterArtSrc(item.character)}
        alt={item.title[lang] + " · " + item.motif[lang]} referrerPolicy="no-referrer"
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

export function PaperColours({code, lang, strip=false}: {code:string; lang:Lang; strip?:boolean}) {
  return <span className={strip ? "paper-colours strip" : "paper-colours"} aria-hidden={strip || undefined}>
    {costume(code).map(({letter,percent,colour})=><span key={letter} style={{
      width:percent+"%",background:colour,color:letter==="C"?"white":"#081528"
    }}>{!strip && <><b>{letter}</b> {percent}%</>}</span>)}
    {!strip && <small>{lang==="tc"?"角色配色比例，與興趣分數無關。":"Colour shares in the costume, independent of your interest scores."}</small>}
  </span>;
}


function frame(code: string) {
  const [first, second, third] = [...code] as RiasecKey[];
  return {"--first":colours[first], "--second":colours[second], "--third":colours[third]} as CSSProperties;
}

// The same portrait, three-colour edge and nameplate appear in the library
// and the category picker. Only the selected card needs a large canvas.
function Portrait({item, lang, mini=false}: Props & { mini?: boolean }) {
  return <span className={mini ? "mini-scene portrait-scene" : "portrait-scene"}>
    <span className="paper-sun" aria-hidden="true"/>
    <span className="paper-hills" aria-hidden="true"/>
    <Sparkle className="paper-star one" aria-hidden="true" fill="currentColor"/>
    <Sparkle className="paper-star two" aria-hidden="true" fill="currentColor"/>
    <Sparkle className="paper-star three" aria-hidden="true" fill="currentColor"/>
    <PaperCharacter item={item} lang={lang} lazy={mini}/>
    <b className="portrait-code">{item.code}</b>
  </span>;
}

export function CharacterTile({item, lang, selected, onChoose}: Props & {
  selected?: boolean; onChoose: (code:string) => void;
}) {
  const third=item.code[2] as RiasecKey;
  const difference=selected===undefined ? "" : item.interests[lang][2];
  return <button type="button" className="character-tile" data-hue={item.code[0]} style={frame(item.code)}
    data-library-code={selected===undefined ? item.code : undefined}
    data-code={selected===undefined ? undefined : item.code}
    aria-pressed={selected} aria-label={[item.code,item.title[lang],difference].filter(Boolean).join(" · ")} onClick={()=>onChoose(item.code)}>
    <Portrait item={item} lang={lang} mini/>
    <PaperColours code={item.code} lang={lang} strip/>
    <span className="directory-name"><strong>{item.title[lang]}</strong>
      {!difference && <span className="library-voice">{portraitQuote(item.code,lang)}</span>}
      {difference && <span className="third-choice" data-third={third}>
        <b style={{background:"var(--hk-"+third.toLowerCase()+")"}}>{third}</b>
        {difference}
      </span>}
    </span>
    {selected && <span className="selected-mark"><Check size={16} strokeWidth={3.5} aria-hidden="true"/></span>}
  </button>;
}

export function CharacterCard({item,lang,embedded}:Props & {embedded:boolean}) {
  const [back,showBack] = useState(false);
  const tc = lang==="tc";
  const Name = embedded ? "h2" : "h1";
  const turnLabel = back ? (tc ? "翻回正面" : "Show front") : (tc ? "翻看背面" : "Flip card");
  const code = item.code;
  return <article className="name-card" data-profile={code} data-hue={code[0]} style={frame(code)}
    aria-label={code+" · "+item.title[lang]}>
    <div className="portrait-sleeve">
      <div className="portrait-inner" data-reverse={back}>
        <div className="portrait-front" inert={back}>
          <Portrait item={item} lang={lang}/>
          <PaperColours code={code} lang={lang} strip/>
          <div className="portrait-label">
            <Name>{item.title[lang]}</Name>
            <div className="profile-quote">{portraitQuote(code,lang)}</div>
          </div>
          <ol className="portrait-interests" aria-label={tc?"三項興趣":"Three interests"}>
            {[...code].map(key=><li key={key} data-hue={key}>
              <b>{key}</b>{interestLabels[key as RiasecKey][lang]}
            </li>)}
          </ol>
        </div>
        <div className="portrait-reverse" inert={!back}>
          <div className="reverse-id"><b>{code}</b> {item.title[lang]}</div>
          <div className="reverse-story">
            <strong>{tc ? "興趣焦點" : "What draws you in"}</strong>
            <p>{item.summary[lang]}</p>
            <strong>{tc ? "適合發揮的環境" : "Working conditions"}</strong>
            <p>{characterReading(code,lang).environment}</p>
            <strong>{tc ? "想一想" : "Your turn"}</strong>
            <p>{characterReading(code,lang).question}</p>
          </div>
          <PaperColours code={code} lang={lang}/>
        </div>
      </div>
      <div className="portrait-rim">
        <span><Star aria-hidden="true" fill="currentColor" size={13}/>{String(profiles.indexOf(item)+1).padStart(3,"0")} / {profiles.length}</span>
        <button type="button" className="portrait-turn" aria-pressed={back} onClick={()=>showBack(!back)}
          onKeyDown={e=>{if(e.key==="Escape" && back)showBack(false)}}>
          <RotateCw aria-hidden="true" size={16}/>{turnLabel}
        </button>
      </div>
    </div>
    <Downloads lang={lang} item={item}/>
  </article>;
}
