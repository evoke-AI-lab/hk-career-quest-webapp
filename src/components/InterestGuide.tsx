import { useLayoutEffect, useState, type RefObject } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { interestName, profiles } from "../engine/interestNames.ts";
import { RIASEC_KEYS } from "../engine/quizDefaults.ts";
import type { Lang, RiasecKey } from "../types/career.ts";
import type { OpenGuide } from "../utils/entry.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { PaperCharacter } from "./InterestProfile.tsx";
import "./interestGuide.css";

type GuideProps = { lang: Lang; startLabel: string; onStart: () => void; onGuide: OpenGuide };
type Area = RiasecKey | "all";
export type DirectoryState = { query: string; area: Area; scroll: number };

// One situation, six different ways to join in. The examples use this app's
// characters as illustrations. A single activity doesn't determine a code.
const festival: Record<RiasecKey, { code: string; tc: [string, string]; en: [string, string] }> = {
  R: {
    code: "RCE",
    tc: ["動手製作、操作工具，或在戶外活動。", "接好台上的咪高峰，逐支試音。"],
    en: ["Building things, using tools or working outdoors.", "Set up the microphones and test each one."],
  },
  I: {
    code: "IRC",
    tc: ["觀察現象、提出問題，再找證據驗證想法。", "比較不同位置的音量，找出回音的來源。"],
    en: ["Asking questions and testing ideas with evidence.", "Compare sound levels around the hall to find the echo."],
  },
  A: {
    code: "ASE",
    tc: ["用圖像、文字、音樂或表演表達想法。", "為開場表演寫一段旋律，跟同學合奏。"],
    en: ["Expressing ideas through art, words, music or performance.", "Write a tune for the opening act and play it with friends."],
  },
  S: {
    code: "SIA",
    tc: ["聆聽、教導或陪伴別人，協助他們解決困難。", "陪首次上台的同學綵排，聽聽他擔心甚麼。"],
    en: ["Listening, teaching or helping people through a problem.", "Help a nervous first-time performer rehearse."],
  },
  E: {
    code: "EAI",
    tc: ["提出主張、說服別人，帶領團隊達成目標。", "向學生會推介音樂會，爭取場地和資助。"],
    en: ["Pitching ideas, persuading others and leading a team.", "Pitch the concert to the student union to secure a venue and funding."],
  },
  C: {
    code: "CEA",
    tc: ["整理資料、核對細節，按程序處理事情。", "編排出場次序，逐一核對表演時間。"],
    en: ["Organising information, checking details and following a process.", "Draw up the running order and double-check every time slot."],
  },
};

export function InterestGuide({ lang, onGuide, onStart, startLabel, onArea }: GuideProps & {onArea: (key: RiasecKey) => void}) {
  const tc = lang === "tc";
  return <section id="view-riasec" className="field-guide">
    <header className="guide-header">
      <div>
        <p className="guide-kicker">{tc ? "霍蘭德職業興趣理論" : "Holland’s career interests"}</p>
        <h1>{tc ? "認識 RIASEC" : "What is RIASEC?"}</h1>
        <p>{tc ? "六個字母，代表六類你可能喜歡的活動。想像全校一起籌辦音樂會，你最想參與哪個環節？"
          : "Each letter stands for a type of activity you might enjoy. Imagine putting on a school concert. Which part would you like to try?"}</p>
      </div>
      <div className="guide-links">
        <button id="guide-characters" type="button" onClick={()=>onGuide("characters")}>{tc ? "120 個角色" : "120 characters"}</button>
        <button id="guide-start" type="button" className="guide-primary" onClick={onStart}>{startLabel}<ArrowRight size={17} aria-hidden="true"/></button>
      </div>
    </header>
    <div className="area-cards">
      {RIASEC_KEYS.map(letter => {
        const entry = festival[letter];
        const [description, example] = entry[lang];
        return <article key={letter} data-guide-area={letter} data-hue={letter}>
          <div className="area-heading">
            <div>
              <b aria-hidden="true">{letter}</b>
              <h2><span className="reader-only">{letter} </span>{interestLabels[letter][lang]}</h2>
              {tc && <span lang="en">{interestLabels[letter].en}</span>}
            </div>
            <div aria-hidden="true"><PaperCharacter item={interestName(entry.code)!} lang={lang}/></div>
          </div>
          <div className="area-example">
            <p>{description}</p>
            <p><strong>{tc ? "音樂會上" : "At the concert"}</strong>{example}</p>
            <button className="guide-link" type="button" onClick={()=>onArea(letter)}>
              {tc ? "看 "+letter+" 開首的 20 個角色" : "20 characters starting with "+letter}
              <ArrowRight size={16} aria-hidden="true"/>
            </button>
          </div>
        </article>;
      })}
    </div>
    <div className="guide-example">
      <div className="guide-portrait"><PaperCharacter item={interestName("RCI")!} lang={lang}/></div>
      <div>
        <p className="guide-kicker">{tc ? "組合例子　R · C · I" : "One example   R · C · I"}</p>
        <h2>{tc ? "三個字母怎樣變成一個角色？" : "How do three letters become a character?"}</h2>
        <p>{tc ? "假如你最喜歡動手試音（R），其次是逐項核對（C），再來是找出回音的原因（I），你的興趣代碼就是 RCI，對應「現實策略家」。"
          : "Suppose you prefer testing the microphones (R), then checking details (C), then investigating the echo (I). That gives you RCI, the Practical Strategist."}</p>
        <p>{tc ? "首兩項興趣組成 15 種角色類型。按首三項的次序，合共有 120 個角色。同分時可以並排比較。職業配對會參考全部六項興趣。"
          : "The first two interests form one of 15 pairs. Putting your top three in order gives 120 possible characters. You can compare tied results. Career matching uses all six interests."}</p>
        <button className="guide-link" type="button" onClick={()=>onGuide("characters")}>{tc ? "看看全部角色" : "Meet all 120 characters"}<ArrowRight size={16} aria-hidden="true"/></button>
      </div>
    </div>
    <footer className="guide-note">
      {tc ? "興趣反映你想嘗試甚麼，並不評定能力。角色和例子由 Starling Mind Limited 創作，並非霍蘭德理論的正式分類。"
        : "Interests describe what you enjoy. They don’t measure ability. Starling Mind Limited created the characters and examples for this app. They are separate from the official Holland categories."}
      {" "}<a href="https://www.onetonline.org/find/descriptor/browse/1.B.1" target="_blank" rel="noopener noreferrer">{tc ? "參考資料（英文）" : "O*NET career interest types"}</a>
    </footer>
  </section>;
}

type DirectoryProps = GuideProps & { snapshot: RefObject<DirectoryState>; onSelect: (code: string) => void };
export function CharacterDirectory({lang, startLabel, onGuide, onStart, snapshot, onSelect}: DirectoryProps) {
  const tc = lang === "tc";
  const [query, setQuery] = useState(() => snapshot.current.query);
  const [area, setArea] = useState<Area>(() => snapshot.current.area);
  useLayoutEffect(() => () => {
    snapshot.current = {query, area, scroll:window.scrollY};
  },[area,query,snapshot]);
  const needle = query.trim().toLowerCase().replace(/[\s·-]/g, "");
  const matches = profiles.filter(item => {
    if (area !== "all" && item.code[0] !== area) return false;
    return [item.code, item.title.en, item.title.tc, item.motif.en, item.motif.tc].some(text=>
      text.toLowerCase().replace(/[\s·-]/g,"").includes(needle));
  });
  return <section id="view-characters" className="field-guide">
    <header className="guide-header">
      <div>
        <p className="guide-kicker">{tc ? "興趣角色圖鑑" : "Character guide"}</p>
        <h1>{tc ? "120 個摺紙角色" : "120 paper characters"}</h1>
        <p>{tc ? "按第一項興趣篩選，或直接搜尋。點選角色，看看這組興趣可以怎樣發揮。" : "Filter by the first interest or search by name or code. Pick a character to see how they approach a challenge."}</p>
      </div>
      <div className="guide-links">
        <button type="button" onClick={()=>onGuide("riasec")}>{tc ? "認識 RIASEC" : "About RIASEC"}</button>
        <button type="button" className="guide-primary" onClick={onStart}>{startLabel}<ArrowRight size={17} aria-hidden="true"/></button>
      </div>
    </header>
    <div className="guide-filters">
      <label className="directory-search">
        <Search aria-hidden="true" size={18}/>
        <input id="character-search" type="search" autoComplete="off" maxLength={64}
          aria-label={tc ? "搜尋角色名稱、道具或代碼" : "Find a character, prop or code"}
          placeholder={tc ? "名稱、道具或代碼" : "Name, prop or code"}
          value={query} onChange={event=>setQuery(event.target.value)}/>
        {query && <button type="button" aria-label={tc ? "清除搜尋" : "Clear search"} onClick={()=>setQuery("")}><X size={17} aria-hidden="true"/></button>}
      </label>
      <div role="group" aria-label={tc ? "第一項興趣" : "First interest"} className="directory-filter">
        <button type="button" id="filter-all" aria-pressed={area==="all"} onClick={()=>setArea("all")}>{tc ? "全部" : "All"}</button>
        {RIASEC_KEYS.map(k=><button type="button" id={"filter-"+k} key={k} data-hue={k}
          aria-pressed={area===k} onClick={()=>setArea(k)} aria-label={k+" "+interestLabels[k][lang]}>
          {k}<span>{interestLabels[k][lang]}</span>
        </button>)}
      </div>
    </div>
    <p className="directory-count" role="status">{tc ? "共 "+matches.length+" 個角色" : matches.length === 1 ? "1 character" : matches.length+" characters"}
      {area!=="all" && " · "+interestLabels[area][lang]}</p>
    {matches.length ? <div className="character-grid">
      {matches.map(item=><button type="button" key={item.code} data-library-code={item.code} data-hue={item.code[0]}
        aria-label={item.code+" · "+item.title[lang]} onClick={()=>onSelect(item.code)}>
        <span className="mini-scene"><PaperCharacter item={item} lang={lang} lazy/></span>
        <span className="directory-name"><b>{item.code}</b><strong>{item.title[lang]}</strong></span>
      </button>)}
    </div> : <div className="directory-empty">
      <p>{tc ? "找不到相符的角色，不妨試試「RCI」或「策略家」。" : "Try a different name, or search for RCI."}</p>
      <button id="characters-reset" type="button" className="guide-link" onClick={()=>{setQuery("");setArea("all");}}>{tc ? "顯示全部角色" : "Show all characters"}</button>
    </div>}
  </section>;
}
