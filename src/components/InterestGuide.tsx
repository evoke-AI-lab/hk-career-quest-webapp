import { useLayoutEffect, useState, type RefObject } from "react";
import { ArrowLeftRight, ArrowRight, Search, X } from "lucide-react";
import { CategoryPicker, InterestOrder } from "./CategoryPicker.tsx";
import { categories, directoryMatches, directoryPrefix, interestName } from "../engine/interestNames.ts";
import { RIASEC_KEYS } from "../engine/quizDefaults.ts";
import type { Lang, RiasecKey } from "../types/career.ts";
import type { OpenGuide } from "../utils/entry.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { CharacterTile, PaperCharacter, PaperColours } from "./CharacterCard.tsx";
import { reading } from "../engine/characterInsights.ts";
import { developmentSources, ksao } from "../engine/development.ts";
import { ResearchLink } from "./ResearchLink.tsx";
import { readingUrl } from "../utils/entrance.ts";
import "./interestGuide.css";

type GuideProps = { lang: Lang; startLabel: string; onStart: () => void; onGuide: OpenGuide };
type Area = RiasecKey | "all";
export type DirectoryState = { query: string; area: Area; category?: string; scroll: number };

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

type GuideActions={onSelect:(code:string)=>void;onBrowse:(code:string)=>void};
export function InterestGuide({ lang, onGuide, onStart, startLabel, onArea, onSelect, onBrowse }: GuideProps & GuideActions & {onArea: (key: RiasecKey) => void}) {
  const tc = lang === "tc";
  return <section id="view-riasec" className="field-guide">
    <header className="guide-header">
      <div>
        <p className="guide-kicker">{tc ? "霍蘭德職業興趣理論" : "Holland’s career interests"}</p>
        <h1>{tc ? "霍蘭德代碼與 RIASEC" : "Holland codes and RIASEC"}</h1>
        <p>{tc ? "六個字母，代表六類你可能喜歡的活動。想像全校一起籌辦音樂會，你最想參與哪個環節？"
          : "Each letter stands for a type of activity you might enjoy. Imagine putting on a school concert. Which part would you like to try?"}</p>
      </div>
      <div className="guide-links">
        <button id="guide-characters" type="button" onClick={()=>onGuide("characters")}>{tc ? "120 個角色" : "120 characters"}</button>
        <button id="guide-start" type="button" className="guide-primary" onClick={onStart}>{startLabel}<ArrowRight size={17} aria-hidden="true"/></button>
      </div>
    </header>
    <div className="guide-intro">
      <h2>{tc?"代碼怎樣讀？":"How do I read a code?"}</h2>
      <p>{tc?"霍蘭德用六類興趣描述人喜歡的活動和不同的工作環境。一個人可以同時喜歡幾類活動。把較感興趣的方向依次寫成字母，就會得到興趣代碼。":"Holland’s six interest areas describe activities people enjoy and the work environments they may want to explore. You can enjoy several areas. Write your strongest interests in order to form a code."}</p>
      <button type="button" className="guide-link" onClick={()=>document.getElementById("try-code")?.focus()}>
        {tc?"試組三個字母":"Try a three-letter code"}<ArrowRight size={16} aria-hidden="true"/>
      </button>
      <ResearchLink lang={lang}/>
      <nav className="guide-further">
        <a href={readingUrl(new URL(location.href),lang,"learn").href} target="_blank" rel="noopener noreferrer">{tc?"RIASEC 完整指南":"RIASEC handbook"} ↗</a>
        <a href={readingUrl(new URL(location.href),lang,"blog").href} target="_blank" rel="noopener noreferrer">{tc?"生涯網誌":"Career blog"} ↗</a>
      </nav>
    </div>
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
        <p>{tc ? "圖鑑按首兩項興趣的次序分成 30 類。AE 以藝術型為主，重視創作。EA 以企業型為主，重視帶領團隊。每類有 4 個角色，分別代表餘下 4 種第三項興趣。同分時可並排比較。個人職業配對會參考全部六項興趣。"
          : "The first two interests give 30 categories in this guide. AE starts with making art. EA starts with leading a team. Each has four possible third interests, giving 120 characters in all. You can compare ties. Personal career matches use all six scores."}</p>
        <p>{tc ? "以 RCI 為例，服飾和道具的配色是紅色 50%、紫色 30%、橙色 20%。顏色依次對應三個字母，比例只用於設計。" :
          "RCI wears 50% red, 30% purple and 20% orange across the coloured paper. These shares follow the letter order and apply only to the design."}</p>
        <button className="guide-link" type="button" onClick={()=>onGuide("characters")}>{tc ? "看看全部角色" : "Meet all 120 characters"}<ArrowRight size={16} aria-hidden="true"/></button>
      </div>
    </div>
    <CodeWorkshop lang={lang} onSelect={onSelect} onBrowse={onBrowse}/>
    <section className="guide-reading">
      <h2>{tc?"從代碼到職業":"From codes to careers"}</h2>
      <article>
        <h3>{tc?"為何有些職業只有一兩個字母？":"Why do some jobs have shorter codes?"}</h3>
        <p>{tc?"職業卡沿用 O*NET 公布的一至三個主要興趣字母。即使代碼較短，仍有全部六項評分。例如代碼只有 IR，也可以比較這份工作的藝術型或社會型評分。":
          "The cards use the one to three leading letters published by O*NET. Even a job labelled IR has six ratings. You can still check its Artistic or Social rating."}</p>
      </article>
      <article>
        <h3>{tc?"如何按興趣搜尋？":"How do I search by interest?"}</h3>
        <p>{tc?"輸入 ARE 會先找到代碼完全相同的職業，然後按興趣次序列出相近職業。要找代碼有 R 但沒有 A 的職業，可輸入 R -A，或在篩選選單指定包含或排除的字母。":
          "Search for ARE to see exact codes first, then nearby interest patterns. Type R -A for a job code containing R anywhere but no A, or choose the letters in Filters."}</p>
      </article>
      <article>
        <h3>{tc?"我的相似度和角色清單有何分別？":"Why might my report differ from a character’s list?"}</h3>
        <p>{tc?"角色清單只用三個字母的次序。完整報告用你全部六項分數的高低分布，跟各職業的六項 O*NET 評分比較。百分比由本程式計算，不能預測入職機會、能力或滿意程度。":
          "A character supplies three letters in order. Your personal report compares the pattern of all six scores with each occupation’s six O*NET ratings. The app calculates the percentage. It cannot predict hiring, ability or satisfaction."}</p>
      </article>
      <article>
        <h3>{tc?"同分或沒有配對時怎麼辦？":"What if I get a tie or no match?"}</h3>
        <p>{tc?"同分時可比較幾個組合，在報告選擇最想試的活動。這只改變角色。若作答資料不足，請回看提示，想想你會喜歡哪項活動，毋須勉強選擇。":
          "Compare tied combinations and choose an activity to reveal a character. Your scores stay the same. If the answers give too little evidence, read the explanation in the report and revisit a few activities without forcing a choice."}</p>
      </article>
    </section>
    <section className="guide-reading" id="guide-ksao">
      <h2>{tc?"從興趣到練習 · KSAO":"From interests to practice · KSAO"}</h2>
      <p className="guide-ksao-intro">{tc?
        "例如你想為學校設計隊衫，可以用以下四個角度拆解工作。120 個角色各有一組練習，方便你由喜歡的活動開始，累積作品和經驗。":
        "Imagine designing a team shirt. These four questions break the job into things you can explore. Each of the 120 characters has its own exercises to help you build experience and collect examples of your work."}</p>
      {ksao.map((k,i)=><article key={k.letter}>
        <h3>{k.letter+" · "+k[lang]}</h3>
        <p><strong>{k.question[lang]}</strong> {(tc?[
          "了解布料伸展時圖案會怎樣變形。","設計兩個印花位置，做成紙樣讓隊友試看。",
          "想像舉手時衣服的摺痕會遮住哪一部分。","先聽不同隊員的意見，再決定要修改甚麼。",
        ]:[
          "Learn how a print changes when fabric stretches.","Test two print placements with paper samples.",
          "Picture where the shirt will fold when a player raises an arm.","Hear from different teammates before choosing what to revise.",
        ])[i]}</p>
      </article>)}
    </section>
    <footer className="guide-note">
      {tc ? "興趣反映你想嘗試甚麼，並不評定能力。角色和例子由 Starling Mind Limited 創作，並非霍蘭德理論的正式分類。"
        : "Interests describe what you enjoy. They don’t measure ability. Starling Mind Limited created the characters and examples for this app. They are separate from the official Holland categories."}
      <h3>{tc?"延伸閱讀及資料來源":"Further reading and sources"}</h3>
      <ul>{[...reading,...developmentSources,{tc:"O*NET 31.1 職業興趣評分與代碼",en:"O*NET 31.1 occupational ratings and codes",href:"https://www.onetcenter.org/dictionary/31.1/excel/career_interest_types.html"}]
        .map(r=><li key={r.href}><a href={r.href} target="_blank" rel="noopener noreferrer">{r[lang]}</a></li>)}</ul>
    </footer>
  </section>;
}

function CodeWorkshop({lang,onSelect,onBrowse}:GuideActions & {lang:Lang}) {
  const [code,setCode]=useState("ARE");
  const tc=lang==="tc", item=interestName(code)!;
  function change(i:number,k:string) {
    const next=[...code];
    const prev=next.indexOf(k);
    if(prev!==-1) next[prev]=code[i];
    next[i]=k;
    setCode(next.join(""));
  }
  return <section className="guide-workshop" id="try-code" tabIndex={-1} data-hue={code[0]}>
    <div className="code-demo" aria-live="polite">
      <PaperCharacter item={item} lang={lang}/>
      <strong>{code} · {item.title[lang]}</strong>
      <PaperColours code={code} lang={lang}/>
    </div>
    <div>
      <h2>{tc?"試組你的興趣代碼":"Build an interest code"}</h2>
      <p>{tc?"依次選出三個方向，看看角色和服飾如何轉變。若字母已用過，兩個位置會互換。這個練習不會改動報告。":
        "Choose three interests in order and watch the character and colours change. Choosing a letter already in use swaps its position. This exercise leaves your report untouched."}</p>
      <div className="code-pickers">
        {[...code].map((k,i)=><label key={i}>
          {tc?["第一","第二","第三"][i]:["First","Second","Third"][i]}
          <select value={k} onChange={e=>change(i,e.target.value)}>
            {RIASEC_KEYS.map(key=><option key={key} value={key}>{key+" · "+interestLabels[key][lang]}</option>)}
          </select>
        </label>)}
      </div>
      <p><strong>{item.category.key} · {item.category.name[lang]}</strong>　{item.summary[lang]}</p>
      <div className="guide-links">
        <button type="button" id="code-to-profile" onClick={()=>onSelect(code)}>{tc?"認識 "+code:"Meet "+code}</button>
        <button type="button" className="guide-primary" id="code-to-library" onClick={()=>onBrowse(code)}>{tc?"搜尋 "+code+" 職業":"Find "+code+" careers"}<ArrowRight size={16} aria-hidden="true"/></button>
      </div>
    </div>
  </section>;
}

type DirectoryProps = GuideProps & { snapshot: RefObject<DirectoryState>; onSelect: (code: string) => void };
export function CharacterDirectory({lang, startLabel, onGuide, onStart, snapshot, onSelect}: DirectoryProps) {
  const tc = lang === "tc";
  const [query, setQuery] = useState(() => snapshot.current.query);
  const [area, setArea] = useState<Area>(() => snapshot.current.area);
  const [category, setCategory] = useState(() => snapshot.current.category ?? "");
  useLayoutEffect(() => () => {
    snapshot.current = {query, area, category, scroll:window.scrollY};
  },[area,category,query,snapshot]);
  function filter(next:Area, pair="") {
    // An explicit category change supersedes a conflicting previous code.
    const code=directoryPrefix(query);
    if (code && ((next!=="all" && next!==code[0]) || (pair && !code.startsWith(pair)))) setQuery("");
    setArea(next);
    setCategory(pair);
    // Only a public category belongs in a shared link. Search text stays in memory.
    if (location.protocol === "file:") return;
    const url = new URL(location.href);
    if (pair) url.searchParams.set("category",pair);
    else url.searchParams.delete("category");
    try { history.replaceState(history.state,"",url.href); } catch { /* embedded */ }
  }
  function choosePair(key:string) {
    setQuery("");
    filter(key ? key[0] as RiasecKey : "all",key);
  }
  function search(text:string) {
    const prefix=directoryPrefix(text);
    if (prefix.length>=2 && (category || area!=="all")) filter("all");
    setQuery(text);
  }
  const matches = directoryMatches(query,area,category);
  const groups = categories.map(group=>({
    group, items:matches.filter(item=>item.category===group),
  })).filter(({items})=>items.length);
  const pair = groups.length===1 && matches.length===4 ? groups[0].group.key : "";
  const reverse = pair && pair[1]+pair[0];
  return <section id="view-characters" className="field-guide">
    <header className="guide-header">
      <div>
        <p className="guide-kicker">{tc ? "興趣角色圖鑑 · 30 個類別" : "Character guide · 30 categories"}</p>
        <h1>{tc ? "120 個摺紙角色" : "120 paper characters"}</h1>
        <p>{tc ? "首兩項興趣決定類別。點選角色看解讀和 10 張職業卡。" : "The first two letters set the category. Pick a character for its story and ten career cards."}</p>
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
          placeholder={tc ? "名稱、道具或代碼（如 AE）" : "Name, prop or code (e.g. AE)"}
          value={query} onChange={event=>search(event.target.value)}/>
        {query && <button type="button" aria-label={tc ? "清除搜尋" : "Clear search"} onClick={()=>setQuery("")}><X size={17} aria-hidden="true"/></button>}
      </label>
      <CategoryPicker lang={lang} all value={category} choose={choosePair}/>
      <div role="group" aria-label={tc ? "第一項興趣" : "First interest"} className="directory-filter">
        <button type="button" id="filter-all" aria-pressed={area==="all"} onClick={()=>filter("all")}>{tc ? "全部" : "All"}</button>
        {RIASEC_KEYS.map(k=><button type="button" id={"filter-"+k} key={k} data-hue={k}
          aria-pressed={area===k} onClick={()=>filter(k)} aria-label={k+" "+interestLabels[k][lang]}>
          {k}<span>{interestLabels[k][lang]}</span>
        </button>)}
      </div>
    </div>
    <div className="directory-count">
      <span role="status">{tc ? "共 "+groups.length+" 個類別 · "+matches.length+" 個角色" :
        groups.length+(groups.length===1?" category":" categories")+" · "+matches.length+(matches.length===1?" character":" characters")}</span>
      {reverse && <button type="button" id="category-reverse" className="guide-link" onClick={()=>choosePair(reverse)}>
        <ArrowLeftRight size={16} aria-hidden="true"/>{tc?"對調為 ":"Swap to "}{reverse}
      </button>}
    </div>
    {matches.length ? <div className="directory-groups">
      {groups.map(({group,items})=><section className="directory-category" key={group.key}
        data-character-category={group.key} aria-labelledby={"category-"+group.key}>
        <header>
          <h2 id={"category-"+group.key}>
            <span className="category-letters">{[...group.key].map(k=><b key={k} data-hue={k}>{k}</b>)}</span>
            {group.name[lang]}
          </h2>
          <p className="directory-order"><InterestOrder pair={group.key} lang={lang}/></p>
          <p>{group.focus[lang]}{tc?"。":"."}</p>
        </header>
        <div className="character-grid">
          {items.map(item=><CharacterTile key={item.code} item={item} lang={lang} onChoose={onSelect}/>)}
        </div>
      </section>)}
    </div> : <div className="directory-empty">
      <p>{tc ? "找不到相符的角色，不妨試試「RCI」或「策略家」。" : "Try a different name, or search for RCI."}</p>
      <button id="characters-reset" type="button" className="guide-link" onClick={()=>{setQuery("");filter("all");}}>{tc ? "顯示全部角色" : "Show all characters"}</button>
    </div>}
  </section>;
}
