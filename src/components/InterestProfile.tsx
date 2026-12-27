import { useLayoutEffect, useRef, useState } from "react";
import { LayoutGrid, GalleryHorizontal, ChevronLeft, ChevronRight, ChevronDown,
  Compass, Lightbulb, TriangleAlert, Layers } from "lucide-react";
import { families, profiles, interestName } from "../engine/interestNames.ts";
import { individualItems } from "../engine/individualRatings.ts";
import { warmUps } from "../engine/choiceBank.ts";
import { basis, characterInsights, reading } from "../engine/characterInsights.ts";
import { playbooks } from "../engine/characterPlaybooks.copy.ts";
import { developmentCopy, developmentSources, ksao } from "../engine/development.ts";
import { CharacterCareers, type CareerLinks } from "./CharacterCareers.tsx";
import { CharacterCard, CharacterTile, Catchphrase, PaperCharacter, PaperColours, type Variant } from "./CharacterCard.tsx";
import { ActivityIllustration } from "./ActivityIllustration.tsx";
import type { ArchetypeProfile, Lang, RiasecKey } from "../types/career.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import type { OpenGuide } from "../utils/entry.ts";
import { ExplorationGuide, type GuideProp } from "./PaperScene.tsx";
import "./interestProfile.css";
import "./profileGallery.css";

type GalleryProps = {
  jobs?: CareerLinks;
  lang: Lang; initialCode: string; onStart?: () => void; startLabel?: string;
  onSelectCode?: (code: string) => void; onGuide?: OpenGuide;
};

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


const flip = (code: string) => code[1] + code[0] + code[2];

function Insight({code,lang}: {code:string;lang:Lang}) {
  const tc=lang==="tc";
  const text=characterInsights(code,lang);
  return <div className="profile-insight" data-insights={code}>
    <div><strong>{tc?"興趣焦點":"Interests"}</strong> {text.interest}</div>
    <div><strong>{tc?"做事風格示例":"A way to work"}</strong> {text.style}</div>
    <div className="character-question"><strong>{tc?"想一想":"Reflect"}</strong> {text.question}</div>
    <details className="insight-research">
      <summary>{tc?"這些描述有甚麼依據？":"What informs these descriptions?"}</summary>
      <p>{basis[lang]}</p>
      <ul>{[...reading,...developmentSources].map(link=><li key={link.href}><a href={link.href} target="_blank" rel="noopener noreferrer">{link[lang]}</a></li>)}</ul>
    </details>
  </div>;
}


const topicIcons = [Lightbulb, TriangleAlert, Compass];

function Topics({code, lang}: {code:string; lang:Lang}) {
  const {strength,caution,planning}=playbooks[code][lang];
  const {topics}=developmentCopy(lang);
  return <div className="practice-topics">
    {[strength,caution,planning].map((point,i)=>{
      const Icon = topicIcons[i];
      return <div key={i}>
        <h3><Icon aria-hidden="true" size={19}/>{topics[i]}</h3>
        <p>{point}</p>
      </div>;
    })}
  </div>;
}

function Practice({code, lang}: {code:string; lang:Lang}) {
  const {practice}=playbooks[code][lang];
  const labels=developmentCopy(lang);
  return <div className="practice-panel">
    <h3>{labels.practice}</h3>
    <p>{labels.next}</p>
    <dl>{ksao.map(({letter,...name},i)=><div key={letter} data-practice={letter}>
      <dt><b aria-hidden="true">{letter}</b>{name[lang]}</dt><dd>{practice[i]}</dd>
    </div>)}</dl>
  </div>;
}

function CharacterDevelopment({code,lang}: {code:string;lang:Lang}) {
  const labels=developmentCopy(lang);
  return <section className="character-development" data-development={code} aria-label={code+" "+labels.heading}>
    <div className="practice-heading">
      <span>{code}　/　{labels.heading}</span>
      <h2>{playbooks[code][lang].title}</h2>
      <p>{labels.context}</p>
    </div>
    <Topics code={code} lang={lang}/>
    <Practice code={code} lang={lang}/>
  </section>;
}

function CharacterNotes({item, lang}: {item:Variant; lang:Lang}) {
  const [panel, setPanel] = useState("overview");
  const {code} = item;
  const tc = lang==="tc";
  const headings = [
    ["overview", tc ? "角色解讀" : "Key points"],
    ["insight", tc ? "興趣與風格" : "Interests & style"],
    ["ksao", tc ? "KSAO 練習" : "KSAO practice"],
  ];
  return <section className="character-development character-notes" data-development={code}
    aria-label={code+" "+developmentCopy(lang).heading}>
    <div className="practice-heading">
      <p className="profile-eyebrow">{item.family.noun[lang]}{tc ? "系列" : " series"} · {item.motif[lang]}</p>
      <h2>{playbooks[code][lang].title}</h2>
      <p>{item.summary[lang]}</p>
    </div>
    <div className="reading-options" role="group" aria-label={tc?"角色資料":"Character information"}>
      {headings.map(([id,label])=><button type="button" key={id} id={"profile-"+id}
        aria-pressed={panel===id} aria-controls={"reading-"+id} onClick={()=>setPanel(id)}>{label}</button>)}
    </div>
    <div id="reading-overview" hidden={panel!=="overview"}>
      <Topics code={code} lang={lang}/>
    </div>
    <div id="reading-insight" hidden={panel!=="insight"}>
      <Insight code={code} lang={lang}/>
    </div>
    <div id="reading-ksao" hidden={panel!=="ksao"}>
      <Practice code={code} lang={lang}/>
    </div>
  </section>;
}

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
function reveal(node: HTMLElement | null) {
  if (!node) return;
  node.focus({preventScroll:true});
  node.scrollIntoView({block:"start",behavior:reduced()?"instant":"smooth"});
}

function CharacterFamily({item, lang, select}: {item:Variant; lang:Lang; select:(s:string)=>void}) {
  const tc = lang==="tc";
  const row = useRef<HTMLDivElement>(null);
  const options = profiles.filter(p=>p.family===item.family);
  const [edges,setEdges] = useState({first:true,last:true});
  function checkEdges() {
    const shelf=row.current;
    if (!shelf) return;
    const first=shelf.scrollLeft<=1;
    const last=shelf.scrollLeft+shelf.clientWidth>=shelf.scrollWidth-1;
    setEdges(previous=>first===previous.first && last===previous.last ? previous : {first,last});
  }
  function page(direction:number) {
    // The shelf fits 2, 4 or 8 cards. Its side padding adds up to one card gap.
    const shelf=row.current;
    if (shelf) shelf.scrollBy({left:direction*shelf.clientWidth,behavior:reduced()?"instant":"smooth"});
  }
  useLayoutEffect(()=>{
    const shelf = row.current;
    const active = shelf?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!shelf || !active) return;
    function resize() {
      if (!shelf || !active || !shelf.clientWidth) return;
      const card = active.getBoundingClientRect(), bounds = shelf.getBoundingClientRect();
      if (card.left < bounds.left || card.right > bounds.right) {
        const offset = card.left - bounds.left + shelf.scrollLeft;
        shelf.scrollLeft = Math.floor(offset/shelf.clientWidth)*shelf.clientWidth;
      }
      checkEdges();
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(shelf);
    return ()=>observer.disconnect();
  },[item]);
  function pickFamily(key:string) {
    const group = families.find(f=>f.key===key);
    const variants = profiles.filter(p=>p.family===group);
    select((variants.find(p=>p.code[2]===item.code[2]) ?? variants[0]).code);
  }
  return <section className="name-controls" id="family-cards" aria-labelledby="family-title" tabIndex={-1}>
    <div className="family-head">
      <div className="family-title-row">
        <h2 id="family-title">{tc ? "同系列角色卡" : "In this series"}</h2>
        {!(edges.first && edges.last) && <div className="family-arrows">
          <button type="button" aria-controls="series-cards" aria-label={tc?"上一組角色卡":"Previous cards in series"}
            aria-disabled={edges.first} onClick={()=>page(-1)}><ChevronLeft size={18} aria-hidden="true"/></button>
          <button type="button" aria-controls="series-cards" aria-label={tc?"下一組角色卡":"Next cards in series"}
            aria-disabled={edges.last} onClick={()=>page(1)}><ChevronRight size={18} aria-hidden="true"/></button>
        </div>}
      </div>
      <div className="name-switch">
        <label>
          <select className="name-family" aria-label={tc?"切換角色系列":"Choose a series"}
            value={item.family.key} onChange={event=>pickFamily(event.target.value)}>
            {families.map(f=><option key={f.key} value={f.key}>{f.noun[lang]} · {f.key} / {f.key[1]+f.key[0]}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true"/>
        </label>
        <button type="button" className="name-swap deck-link" onClick={()=>select(flip(item.code))}>
          {tc?"對調首兩項":"Swap first two"}
        </button>
      </div>
    </div>
    <div className="name-options" ref={row} id="series-cards" role="group" onScroll={checkEdges}
      aria-label={tc ? "選擇興趣組合" : "Choose an interest combination"}>
      {options.map(p=><CharacterTile key={p.code} item={p} lang={lang} selected={p===item} onChoose={select}/>)}
    </div>
  </section>;
}

// Browsing a character never changes the interests or career ranking in a report.
export function ProfileGallery({ lang, initialCode, onStart, startLabel, onGuide, onSelectCode, jobs }: GalleryProps) {
  const [selection, setSelection] = useState(initialCode);
  const stage = useRef<HTMLDivElement>(null);
  const item = interestName(selection) ?? profiles[0];
  const tc = lang === "tc";
  function select(code:string) {
    setSelection(code);
    onSelectCode?.(code);
  }
  function adjacent(delta:number) {
    const index = (profiles.indexOf(item) + delta + profiles.length) % profiles.length;
    select(profiles[index].code);
  }
  function pick(code:string) {
    select(code);
    // Wait until the selected card has its own dimensions before scrolling.
    requestAnimationFrame(()=>reveal(stage.current));
  }
  return <div className="name-gallery" ref={stage} tabIndex={-1} data-embedded={!onGuide || undefined}>
    {onGuide && <div className="profile-nav">
      <button type="button" id="profile-library" className="deck-link" onClick={()=>onGuide("characters")}>
        <LayoutGrid size={17} aria-hidden="true"/>{tc?"角色圖鑑":"Characters"}
      </button>
      <div className="profile-pager">
        <button type="button" id="character-prev" aria-label={tc?"上一個角色":"Previous character"} onClick={()=>adjacent(-1)}>
          <ChevronLeft size={20} aria-hidden="true"/>
        </button>
        <span aria-live="polite" aria-atomic="true">{item.code}<span className="visually-hidden"> {item.title[lang]}</span></span>
        <button type="button" id="character-next" aria-label={tc?"下一個角色":"Next character"} onClick={()=>adjacent(1)}>
          <ChevronRight size={20} aria-hidden="true"/>
        </button>
      </div>
      <div className="profile-actions">
        <button type="button" className="deck-link" onClick={()=>onGuide("riasec")}>RIASEC</button>
        <button type="button" id="profile-resume" className="deck-link" onClick={onStart}>
          {startLabel}
        </button>
      </div>
    </div>}
    <div className="name-stage">
      <CharacterCard key={item.code} item={item} lang={lang} embedded={!onGuide}/>
      <CharacterNotes item={item} lang={lang}/>
      {jobs && <div className="profile-shortcuts">
        <button type="button" id="profile-jobs-jump" className="deck-link" onClick={()=>reveal(document.getElementById("character-jobs"))}>
          <Layers size={18} aria-hidden="true"/>{tc ? "看 10 張職業卡" : "10 career cards"}
        </button>
        <button type="button" id="profile-siblings" className="deck-link" onClick={()=>reveal(document.getElementById("family-cards"))}>
          <GalleryHorizontal aria-hidden="true" size={18}/>{tc ? "同系列角色" : "More characters"}
        </button>
      </div>}
    </div>
    <CharacterFamily item={item} lang={lang} select={pick}/>
    {jobs && <CharacterCareers key={item.code} item={item} links={jobs} lang={lang} onReturn={()=>reveal(stage.current)}/>}
    <p className="name-note">{developmentCopy(lang).context}</p>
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
      <PaperColours code={active.code} lang={lang}/>
      <Insight code={active.code} lang={lang}/>
    </div>}
    {(!tied || selected) && <CharacterDevelopment code={active.code} lang={lang}/>}
    <details onToggle={event=>setOpen(event.currentTarget.open)}>
      <summary>{tc ? "試試其他興趣組合" : "Try different combinations"}</summary>
      {open && <ProfileGallery key={active.code} lang={lang} initialCode={active.code}/>}
    </details>
  </section>;
}
