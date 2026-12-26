import { useState, type CSSProperties } from "react";
import { ArrowRight, ArrowLeftRight, ChevronDown, Sparkles } from "lucide-react";
import { families, profiles, interestName } from "../engine/interestNames.ts";
import type { ArchetypeProfile, CareerCard, Lang, RiasecKey } from "../types/career.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { hollandCode } from "../utils/education.ts";
import { getArtProps } from "../utils/layeredArt.ts";
import "./interestProfile.css";

type GalleryProps = { lang: Lang; cards: CareerCard[]; initialCode: string; onStart?: () => void };
type Variant = (typeof profiles)[number];

export function Catchphrase({ text, lang }: { text: Record<Lang,string>; lang: Lang }) {
  return <div className="profile-quote" lang={lang === "tc" ? "yue-Hant-HK" : "en"}>
    {lang === "tc" ? "「" + text.tc + "」" : "“" + text.en + "”"}
  </div>;
}

function NameCard({ item, lang, cards }: { item: Variant; lang: Lang; cards: CareerCard[] }) {
  const tc = lang === "tc";
  const illustration = cards.find(c => c.id === item.illustration);
  return <article className="name-card" aria-live="polite" aria-atomic="true" data-profile={item.code}>
    <div className="name-sticker" aria-hidden="true">
      {illustration && <img {...getArtProps(illustration.art_key || illustration.slug, item.code)} alt="" width={400} height={300}/>}
      <svg viewBox="0 0 100 100" fill="none">
        {Array.from({length: 6}, (_,i) => <path key={i} d="M50 0V100" stroke="currentColor" strokeWidth={13} transform={`rotate(${30*i} 50 50)`}/>)}
      </svg>
    </div>
    <div className="name-lead">
      <h2>{item.title[lang]}</h2>
      <Catchphrase text={item.family.tagline} lang={lang}/>
      <p>{item.summary[lang]}</p>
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
export function ProfileGallery({ lang, cards, initialCode, onStart }: GalleryProps) {
  const [selection, select] = useState(initialCode);
  const item = interestName(selection) ?? profiles[0];
  const tc = lang === "tc";
  const options = profiles.filter(p => p.family === item.family);
  const copy = tc ? "首兩項興趣決定基本稱呼。對調次序或更改第三項，看看名稱和例子有甚麼分別。"
    : "The first two interests share a nickname. Swap their order or change the third interest to see how the name and example change.";
  return <div className="name-gallery">
    {onStart && <div className="name-heading">
      <div>
        <span className="name-eyebrow"><Sparkles size={16} aria-hidden="true"/>{tc ? "興趣組合示例" : "Sample interest profiles"}</span>
        <h1>{tc ? "15 個稱呼，120 個組合" : "15 nicknames, 120 combinations"}</h1>
      </div>
      <button type="button" className="name-cta" onClick={onStart}>{tc ? "開始興趣探索" : "Explore my interests"}<ArrowRight size={18} aria-hidden="true"/></button>
    </div>}
    <div className="name-stage">
      <div className="name-controls">
        <div className="name-switch">
          <label><span>{tc ? "基本稱呼" : "Nickname"}</span>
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
      <NameCard item={item} lang={lang} cards={cards}/>
    </div>
    <p className="name-note">{tc
      ? "這些稱呼由 Starling Mind Limited 創作，方便你記住和討論自己的興趣。職業配對會參考全部六項興趣，稱呼本身不計分。"
      : "Starling Mind Limited created these nicknames to help you talk about your interests. Career matching uses all six interests. The nicknames carry no points."}</p>
  </div>;
}

export function ProfileNotes({ profile, lang, cards }: { profile: ArchetypeProfile; lang: Lang; cards: CareerCard[] }) {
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
      <p>{tc ? "以下組合的分數相同。選一個看看例子，職業排名會保持不變。" : "These orders are tied. Choose one to see an example. Your career ranking stays the same."}</p>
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
      {tied && <><h3>{active.title[lang]}</h3><Catchphrase text={active.family.tagline} lang={lang}/><p>{active.summary[lang]}</p></>}
      <div><strong>{tc ? "想像一下" : "Picture this"}</strong> {active.example[lang]}</div>
    </div>}
    <details onToggle={event=>setOpen(event.currentTarget.open)}>
      <summary>{tc ? "瀏覽全部 15 個稱呼及 120 個組合" : "Explore all 15 nicknames and 120 combinations"}</summary>
      {open && <ProfileGallery key={active.code} lang={lang} cards={cards} initialCode={active.code}/>}
    </details>
  </section>;
}
