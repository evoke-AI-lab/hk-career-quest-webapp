import { useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowLeftRight, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { families, profiles, interestName } from "../engine/interestNames.ts";
import { individualItems } from "../engine/individualRatings.ts";
import { warmUps } from "../engine/choiceBank.ts";
import { getCharacterArtSrc } from "../utils/format.ts";
import { ActivityIllustration } from "./ActivityIllustration.tsx";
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
  return <span className="paper-character" data-character-code={item.code}>
    {failed ? <b>{item.code}</b> :
      <img width={640} height={960} src={getCharacterArtSrc(item.character)}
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

// Ask only about letters that actually tie. A tie at a lower position
// cannot displace a higher, untied interest.
export function TieChoice({ profile, lang, onChoose, ratings }: {
  ratings?: Record<string,number>;
  profile: ArchetypeProfile; lang: Lang; onChoose: (code?: string) => void;
}) {
  const tc = lang === "tc";
  const [prefix, setPrefix] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const pool = profile.options.filter(code=>code.startsWith(prefix));
  const slot = [0,1,2].find(i=>pool.some(code=>code[i] !== pool[0][i]));
  if (slot === undefined) return null;
  const activities = warmUps.filter(item=>pool.some(code=>code[slot] === item.dim)).map(item=>
    ratings ? individualItems.filter(q=>q.dim===item.dim).sort((a,b)=>ratings[b.id]-ratings[a.id])[0] : item);
  const choose = (letter: RiasecKey) => {
    const next = pool.filter(code=>code[slot] === letter);
    if (next.length === 1) onChoose(next[0]);
    else {
      setPrefix(next[0].slice(0,slot+1));
      heading.current?.focus();
    }
  };
  if (profile.chosen) return <div className="report-guidance tie-reset">
    <p>{tc ? `你在同分組合中選了 ${profile.chosen}。六項興趣分數維持不變。`
      : `You chose ${profile.chosen} from the tied combinations. Your six scores are unchanged.`}</p>
    <button type="button" className="report-btn" id="tie-reset" onClick={()=>onChoose()}>
      {tc ? "重新比較同分項目" : "Compare the tie again"}
    </button>
  </div>;
  return <section className="report-section tie-choice" aria-labelledby="tie-title">
    <span className="report-small">{tc ? "同分項目 · 自選" : "Tied interests · Optional"}</span>
    <h2 id="tie-title" ref={heading} tabIndex={-1} aria-live="polite">
      {prefix ? (tc ? "接着想試哪一項？" : "What would you try next?") :
        (tc ? "你想先試哪一項？" : "What would you try first?")}
    </h2>
    <p>{ratings ? (tc ? "選擇同分項目的次序，看看相應的角色。職業相似度和六項分數維持不變。" :
      "Choose which tied interest to explore first. This changes only the character. Your ratings and career similarities stay the same.") : profile.provisional
      ? (tc ? "選一項可查看暫定角色。你也可以直接查看下方的職業相似度排名。" :
        "Choose an activity to see a provisional character, or go straight to the similarity ranking below.")
      : (tc ? "可選擇同分項目的次序來查看角色。六項分數和職業相似度排名維持不變。" :
        "Choose the order to see your character. Your scores and career similarities stay the same.")}</p>
    <div className="tie-activities">
      {activities.map(item=><button type="button" key={item.dim} data-tie={item.dim} onClick={()=>choose(item.dim)}>
        <ActivityIllustration picture={item.art}/>
        <span><small>{item.dim} · {interestLabels[item.dim][lang]}</small>{tc ? item.facet_tc : item.facet_en}</span>
      </button>)}
    </div>
    {prefix && <button type="button" className="report-btn" onClick={()=>{setPrefix(""); heading.current?.focus();}}>
      {tc ? "從頭比較" : "Start comparison again"}
    </button>}
  </section>;
}

export function ProfileNotes({ profile, lang }: { profile: ArchetypeProfile; lang: Lang }) {
  const tc = lang === "tc";
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<string>();
  const {options} = profile;
  if (!options.length) return null;
  const nearby = profile.alternatives.length > 0;
  const compare = nearby ? [options[0],...profile.alternatives] : options;
  const tied = options.length > 1 && !profile.chosen;
  const selected = preview && compare.includes(preview) ? preview : undefined;
  const active = interestName(selected ?? profile.chosen ?? options[0])!;
  return <section className="name-notes report-section" aria-label={tc ? "興趣組合例子" : "Interest examples"}>
    {(tied || nearby) && <>
      <h2>{nearby ? (tc ? "分數接近的其他組合" : "Other close combinations") : (tc ? "同分的組合" : "Equally ranked combinations")}</h2>
      <p>{nearby ? (tc ? "有些興趣相差不足 3 分。看看調換次序後的例子，哪一個更像你？" :
        "Some interests are less than three points apart. Compare the examples. Which sounds more like you?") :
        (tc ? "先看看各個角色，預覽不會改變報告。" : "Preview each character without changing your report.")}</p>
      <div className="name-ties">
        {compare.length <= 6 ? compare.map(code => <button type="button" key={code} className="report-btn"
          aria-pressed={selected === code || (nearby && !selected && code===options[0])} onClick={() => setPreview(code)}>{code} · {interestName(code)!.title[lang]}</button>)
          : <select aria-label={tc ? "選擇同分組合" : "Choose a tied combination"} value={preview ?? ""}
              onChange={e=>setPreview(e.target.value || undefined)}>
              <option value="">{tc ? `查看 ${options.length} 個同分組合` : `Explore ${options.length} tied combinations`}</option>
              {options.map(code => <option key={code} value={code}>{code} · {interestName(code)!.title[lang]}</option>)}
            </select>}
      </div>
    </>}
    {(!tied || selected) && <div className="name-scene" aria-live="polite">
      {profile.provisional && !tied && !nearby && <p>{active.summary[lang]}</p>}
      {(tied || nearby) && <>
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
