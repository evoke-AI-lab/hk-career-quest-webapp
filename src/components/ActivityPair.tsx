import { useEffect, useState } from "react";
import { Check, Clapperboard, RotateCcw, Sparkles, Undo2 } from "lucide-react";
import { visiblePair, scaleAnswer } from "../engine/choiceScoring.ts";
import type { Scene } from "../engine/choiceBank.ts";
import type { Lang, PairAnswer } from "../types/career.ts";
import { getArtProps } from "../utils/layeredArt.ts";
import { HarbourScene } from "./QuestArt.tsx";

type Props = {
  scene: Scene;
  mirror?: boolean;
  answer?: PairAnswer;
  onAnswer: (v: PairAnswer) => void;
  lang: Lang;
  progress: string;
  demo?: boolean;
};

export function ActivityPair({scene, mirror = false, answer, onAnswer, lang, progress, demo}: Props) {
  const tc = lang === "tc";
  const tasks = visiblePair(scene,mirror);
  const labels = tc ? ["明顯偏向","稍偏向","一樣","稍偏向","明顯偏向"] :
    ["Strongly","Slightly","Equal","Slightly","Strongly"];
  const names = tc ? ["明顯偏向 A","稍偏向 A","兩項一樣","稍偏向 B","明顯偏向 B"] :
    ["Definitely A","Lean towards A","Equal preference","Lean towards B","Definitely B"];
  const chosen = answer === "equal" ? 2 : answer === "skip" ? 5 : answer ?
    2 + (answer.pick === tasks[0].area ? -answer.strength : answer.strength) : -1;
  const tap = (i: number) => onAnswer(scaleAnswer(scene,mirror,i));
  return <div className="choice-stage">
    <header className="choice-heading">
      <h1 className="journey-question" id="quest-prompt" tabIndex={-1}>
        <span className="reader-only">{progress} </span>
        <span className="scene-label"><Sparkles aria-hidden="true"/>{scene[lang]}</span>
        <span>{tc ? "你較想試哪一項？" : "Which would you rather do?"}</span>
      </h1>
    </header>
    <div className="choice-art">
      {tasks.map((task,i) => {
        const side = i === 0 ? "A" : "B";
        const active = i === 0 ? chosen===0 || chosen===1 : chosen===3 || chosen===4;
        return <div className="action-ticket" key={i}
          id={"pair-card-"+side.toLowerCase()} data-picked={active || undefined}>
          <span className="action-image" aria-hidden="true">
            <img src={getArtProps(task.art).src} alt="" draggable={false} width="800" height="600" />
          </span>
          <span className="action-text">
            <b>{side}</b><span id={"action-"+i}>{task[lang]}</span>
          </span>
        </div>;
      })}
    </div>
    <div className="choice-controls">
      <div className="choice-scale" role="group" aria-labelledby="quest-prompt" aria-describedby="action-0 action-1">
        {labels.map((label,i) => <button type="button" key={i} className="scale-tap"
          id={"prefer-"+(i+1)} aria-pressed={chosen===i} aria-keyshortcuts={String(i+1)}
          aria-label={names[i]} aria-describedby={i<2?"action-0":i>2?"action-1":undefined}
          onClick={()=>tap(i)}>
          <span aria-hidden="true">{chosen===i ? <Check strokeWidth={3.2}/> : i===2 ? "=" : i<2?"A":"B"}</span>
          <strong>{label}</strong>
        </button>)}
      </div>
      <button className="pair-unsure" id="pair-unsure" type="button" aria-pressed={chosen===5} onClick={()=>onAnswer("skip")}>
        {chosen===5 && <Check aria-hidden="true" size={17}/>}
        {tc?"還未想好，略過這題":"Not sure · Skip this one"}
      </button>
      {demo && <p className="practice-reply" role="status">{chosen < 0
        ? tc?"試選一次，答案不計分。":"Try a choice. This round is unscored."
        : chosen === 5 ? tc?"這題會略過，不作比較。":"Skipped. Neither option counts."
        : chosen === 2 ? tc?"你對兩項的興趣相同，兩邊都不佔優。":"You feel the same about both. Neither has an edge."
        : (names[chosen]+(tc?"。你可以再試一次。":". Try a different choice."))}</p>}
    </div>
  </div>;
}

const practice: Scene = {
  id:"practice", revisit:false, en:"A harbour music video", tc:"海港音樂短片",
  a:{area:"A",art:"musicians_singers",en:"Sing the chorus on camera",tc:"在鏡頭前唱出副歌"},
  b:{area:"R",art:"camera_operators_television_video",en:"Operate the camera for the shoot",tc:"操作攝影機拍攝表演"},
};

export function Practice({lang, onClose}:{lang:Lang; onClose:(start:boolean)=>void}) {
  const [answer,setAnswer] = useState<PairAnswer>();
  const tc = lang==="tc";
  const label = tc?"試玩":"Practice";
  const direct = new URLSearchParams(window.location.search).get("practice") === "1";
  useEffect(()=>{ window.scrollTo(0,0); document.getElementById("quest-prompt")?.focus({preventScroll:true}); },[]);
  return <section id="view-quiz" className="journey-frame" data-quiz-phase="practice"
    onKeyDown={e=>{
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.nativeEvent.isComposing) return;
      if (/^[1-5]$/.test(e.key)) { e.preventDefault(); setAnswer(scaleAnswer(practice,false,Number(e.key)-1)); }
      if (e.key==="Escape") onClose(false);
    }}>
    <HarbourScene/>
    <div className="journey-column">
      <div className="journey-current">
        <button type="button" onClick={()=>onClose(false)}><Undo2 aria-hidden="true"/>{tc?"返回":"Back"}</button>
        <div className="journey-count"><Clapperboard size={17} aria-hidden="true"/>{label}</div>
        <button type="button" onClick={()=>setAnswer(undefined)}><RotateCcw aria-hidden="true"/>{tc?"重試":"Reset"}</button>
      </div>
      <div className="journey-layout"><div className="journey-page">
        <ActivityPair scene={practice} lang={lang} progress={label} answer={answer} onAnswer={setAnswer} demo/>
      </div></div>
      <div className="journey-exit">
        <button type="button" id="practice-start" className="journey-primary" onClick={()=>onClose(!direct)}>
          <Sparkles size={18} aria-hidden="true"/>{direct ? tc?"選擇階段，開始探索":"Choose your stage" : tc?"開始興趣探索":"Start exploring"}
        </button>
      </div>
    </div>
  </section>;
}
