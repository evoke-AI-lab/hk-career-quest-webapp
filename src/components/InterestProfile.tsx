import { useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowLeftRight, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { families, profiles, interestName } from "../engine/interestNames.ts";
import type { ArchetypeProfile, Lang, RiasecKey } from "../types/career.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { hollandCode } from "../utils/education.ts";
import type { OpenGuide } from "../utils/entry.ts";
import { ExplorationGuide, PaperScene, type GuideProp } from "./PaperScene.tsx";
import "./interestProfile.css";

type GalleryProps = {
  lang: Lang; initialCode: string; onStart?: () => void; startLabel?: string;
  onSelectCode?: (code: string) => void; onGuide?: OpenGuide;
};
type Variant = (typeof profiles)[number];

export function Catchphrase({ text, lang }: { text: Record<Lang,string>; lang: Lang }) {
  return <div className="profile-quote" lang={lang === "tc" ? "yue-Hant-HK" : "en"}>
    {lang === "tc" ? "「" + text.tc + "」" : "“" + text.en + "”"}
  </div>;
}

export function PaperCharacter({ item, lang, lazy }: { item: Variant; lang: Lang; lazy?: boolean }) {
  const [failed, setFailed] = useState(false);
  const base = location.protocol === "file:" ? "./" : import.meta.env.BASE_URL;
  return <span className="paper-character" data-character-code={item.code}>
    {failed ? <b>{item.code}</b> :
      <img width={640} height={960} src={base + "characters/" + item.character + ".webp"}
        alt={item.title[lang] + " · " + item.motif[lang]} referrerPolicy="no-referrer"
        loading={lazy ? "lazy" : "eager"} draggable={false} onError={() => setFailed(true)}/>}
  </span>;
}

export function ProfileCharacters({ items, lang, prop = "balloon" }: {
  items: Variant[]; lang: Lang; prop?: GuideProp;
}) {
  if (!items.length) return <ExplorationGuide lang={lang} prop={prop}/>;
  return <div className="profile-cast" data-count={items.length}>
    {items.map(item => <div key={item.code} className="profile-figure">
      <PaperCharacter item={item} lang={lang}/>
      {items.length > 1 && <strong>{item.code}</strong>}
    </div>)}
  </div>;
}

// Wrap short Chinese clauses together when space allows. Long text can always reflow.
export function ProfileSummary({ text, lang }: { text: string; lang: Lang }) {
  if (lang === "en") return text;
  return text.split(/(?<=[，。？！])/u).map((part,index) =>
    part && part.length <= 13 ? <span className="short-clause" key={index}>{part}</span> : part);
}

function NameCard({ item, lang, browse }: { item: Variant; lang: Lang; browse?: (delta:number) => void }) {
  const Name = browse ? "h1" : "h2";
  const tc = lang === "tc";
  return <article className="name-card" aria-live="polite" aria-atomic="true" data-profile={item.code}>
    <div className="name-sticker">
      <PaperScene sky="harbour">
        <ProfileCharacters items={[item]} lang={lang}/>
        {browse && <>
          <button type="button" id="character-prev" aria-label={tc ? "上一個角色" : "Previous character"} onClick={()=>browse(-1)}>
            <ChevronLeft size={23} aria-hidden="true"/>
          </button>
          <button type="button" id="character-next" aria-label={tc ? "下一個角色" : "Next character"} onClick={()=>browse(1)}>
            <ChevronRight size={23} aria-hidden="true"/>
          </button>
        </>}
      </PaperScene>
    </div>
    <div className="name-lead">
      <Name>{item.title[lang]}</Name>
      <Catchphrase text={item.family.tagline} lang={lang}/>
      <p><ProfileSummary text={item.summary[lang]} lang={lang}/></p>
    </div>
    <div className="name-interests">
      <span>{hollandCode[lang]}</span>
      <ol>{[...item.code].map(key => <li key={key}>
        <b className="interest-coin" style={{"--ink":`var(--hk-${key.toLowerCase()})`} as CSSProperties} data-letter={key}>{key}</b>
        {interestLabels[key as RiasecKey][lang]}
      </li>)}</ol>
    </div>
    <div className="name-example"><strong>{tc ? "想像一下" : "Picture this"}</strong> {item.example[lang]}</div>
  </article>;
}

const flip = (code: string) => code[1] + code[0] + code[2];

// The gallery is a separate, local preview. Its selection never becomes
// an answer, a match filter or a personalised URL.
export function ProfileGallery({ lang, initialCode, onStart, startLabel, onGuide, onSelectCode }: GalleryProps) {
  const [selection, setSelection] = useState(initialCode);
  const stage = useRef<HTMLDivElement>(null);
  function select(code: string) {
    setSelection(code);
    onSelectCode?.(code);
    // Reveal the new portrait when the picker sits below it on a small screen.
    if (stage.current && stage.current.getBoundingClientRect().top < 0) {
      stage.current.scrollIntoView({block:"start", behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
    }
  }
  const item = interestName(selection) ?? profiles[0];
  const tc = lang === "tc";
  const options = profiles.filter(p => p.family === item.family);
  function adjacent(delta: number) {
    const index = (profiles.indexOf(item) + delta + profiles.length) % profiles.length;
    select(profiles[index].code);
  }
  const copy = tc ? "首兩項興趣決定角色類型。對調次序或更改第三項，看看你會遇上誰。"
    : "The first two interests give you a character type. Swap them or change the third to meet another character.";
  return <div className="name-gallery">
    {onGuide && <div className="guide-links">
      <button type="button" id="profile-library" onClick={() => onGuide("characters")}>
        <ArrowLeft size={16} aria-hidden="true"/>{tc ? "角色圖鑑" : "Characters"}
      </button>
      <button type="button" onClick={() => onGuide("riasec")}>RIASEC</button>
      <button type="button" id="profile-resume" className="guide-primary" onClick={onStart}>{startLabel}</button>
    </div>}
    <div className="name-stage" ref={stage}>
      <NameCard item={item} lang={lang} browse={onGuide ? adjacent : undefined}/>
      <div className="name-controls">
        {onStart && <h2 className="name-heading">{tc ? "試試其他興趣組合" : "Explore other combinations"}</h2>}
        <div className="name-switch">
          <label><span>{tc ? "角色類型" : "Character type"}</span>
            <select className="name-family" value={item.family.key} onChange={event => {
              const group = families.find(f => f.key === event.target.value);
              const variants = profiles.filter(p => p.family === group);
              select((variants.find(p => p.code[2] === item.code[2]) ?? variants[0]).code);
            }}>
              {families.map(f=><option key={f.key} value={f.key}>{f.noun[lang]} · {f.key} / {f.key[1]+f.key[0]}</option>)}
            </select>
            <ChevronDown size={17} aria-hidden="true"/>
          </label>
          <label className="name-mobile">
            <span>{tc ? "三項興趣組合" : "Interest combination"}</span>
            <select className="name-order" value={item.code} onChange={event => select(event.target.value)}>
              {options.map(p=><option key={p.code} value={p.code}>{p.code} · {p.title[lang]}</option>)}
            </select>
            <ChevronDown size={17} aria-hidden="true"/>
          </label>
          <button className="name-swap" type="button" onClick={()=>select(flip(item.code))}>
            <ArrowLeftRight size={17} aria-hidden="true"/>{tc ? "對調首兩項" : "Swap first two"}
          </button>
        </div>
        <p className="name-explain">{copy}</p>
        <div className="name-options" role="group" aria-label={tc ? "選擇興趣組合" : "Choose an interest combination"}>
          {options.map(p=><button key={p.code} type="button" data-code={p.code} aria-pressed={p === item}
            onClick={()=>select(p.code)}><b>{p.code}</b><span>{p.title[lang]}</span></button>)}
        </div>
      </div>
    </div>
    <p className="name-note">{tc
      ? "Starling Mind Limited 創作這些角色，方便你跟別人分享自己的興趣。職業配對會參考全部六項興趣，角色名稱不計分。"
      : "Starling Mind Limited created these characters to help you talk about your interests. Career matching uses all six interests. The names carry no points."}</p>
  </div>;
}

export function ProfileNotes({ profile, lang }: { profile: ArchetypeProfile; lang: Lang }) {
  const tc = lang === "tc";
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<string>();
  const {options} = profile;
  if (!options.length) return null;
  const tied = options.length > 1;
  const active = interestName(preview && options.includes(preview) ? preview : options[0])!;
  return <section className="name-notes report-section" aria-label={tc ? "興趣組合例子" : "Interest examples"}>
    {tied && <>
      <h2>{tc ? "同分的組合" : "Equally ranked combinations"}</h2>
      <p>{tc ? "選擇一個同分組合，看看角色和例子。職業排名會保持不變。" : "Choose a tied combination to see its character and example. Your career ranking stays the same."}</p>
      <div className="name-ties">
        {options.length <= 6 ? options.map(code => <button type="button" key={code} className="report-btn"
          aria-pressed={preview === code} onClick={() => setPreview(code)}>{code} · {interestName(code)!.title[lang]}</button>)
          : <select aria-label={tc ? "選擇同分組合" : "Choose a tied combination"} value={preview ?? ""}
              onChange={e=>setPreview(e.target.value || undefined)}>
              <option value="">{tc ? `查看 ${options.length} 個同分組合` : `Explore ${options.length} tied combinations`}</option>
              {options.map(code => <option key={code} value={code}>{code} · {interestName(code)!.title[lang]}</option>)}
            </select>}
      </div>
    </>}
    {(!tied || preview && options.includes(preview)) && <div className="name-scene" aria-live="polite">
      {tied && <>
        <PaperCharacter key={active.code} item={active} lang={lang}/>
        <h3>{active.title[lang]}</h3><Catchphrase text={active.family.tagline} lang={lang}/><p>{active.summary[lang]}</p>
      </>}
      <div><strong>{tc ? "想像一下" : "Picture this"}</strong> {active.example[lang]}</div>
    </div>}
    <details onToggle={event=>setOpen(event.currentTarget.open)}>
      <summary>{tc ? "試試其他興趣組合" : "Try different combinations"}</summary>
      {open && <ProfileGallery key={active.code} lang={lang} initialCode={active.code}/>}
    </details>
  </section>;
}
