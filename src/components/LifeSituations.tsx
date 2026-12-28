import { useId, useState, type RefObject } from "react";
import { BookOpen, Palette, FileSearch, BriefcaseBusiness, MessageCircleQuestion, ArrowUpRight } from "lucide-react";
import type { CareerCard, CareerStage, Lang } from "../types/career.ts";
import type { Topic } from "../engine/references.copy.ts";
import { lifeCases, openCases } from "../engine/lifeCases.copy.ts";
import { subjects, situations } from "../utils/references.ts";
import { ResearchLink } from "./ResearchLink.tsx";
import "./lifeSituations.css";

const icons={study:BookOpen,hobby:Palette,search:FileSearch,work:BriefcaseBusiness};
type Props = { code:string; lang:Lang; cards:CareerCard[] };

function Action({lang,children}:{lang:Lang;children:string}) {
  return <p className="case-action"><strong>{lang==="tc"?"試一試":"Try this"}</strong>{" "}{children}</p>;
}

function CheckIn({question,lang}:{question:string;lang:Lang}) {
  return <div className="case-check reflection-question">
    <MessageCircleQuestion aria-hidden="true" size={25}/>
    <div><strong>{lang==="tc"?"再想一步":"What about you?"}</strong>
    <p>{question}</p></div>
  </div>;
}

// The scene switch is private, unscored and independent of the questionnaire.
export function StorySituation({code,lang,cards,form,heading,label}:Props & {
  label:string; form:CareerStage; heading:RefObject<HTMLHeadingElement|null>;
}) {
  const [topic,choose]=useState<Topic>(form==="adult"?"work":"study");
  const row=lifeCases[code], tc=lang==="tc";
  const card=cards.find(c=>c.id===row.role);
  const [question,experiment,reflection]=row[topic][lang];
  const job=card && (topic==="search" || topic==="work");
  return <div className="story-case" data-code={code}>
    <header><span>{label}</span><ResearchLink lang={lang} topic={topic}/></header>
    <div role="group" className="story-contexts" aria-label={tc?"切換生活情境":"Change the situation"}>
      {situations.map(key=>{
        const Icon=icons[key];
        return <button type="button" key={key} data-topic={key} aria-pressed={topic===key} onClick={()=>choose(key)}>
          <Icon size={17} aria-hidden="true"/>{subjects[key][lang]}
        </button>;
      })}
    </div>
    <div className="story-example" aria-live="polite" aria-atomic="true">
      {job && <div className="case-caption">{tc?"模擬情境 · "+card.title_tc:"Practice scenario · "+card.title_en}</div>}
      <h1 ref={heading} tabIndex={-1}>{question}</h1>
      <Action lang={lang}>{experiment}</Action>
      <CheckIn question={reflection} lang={lang}/>
    </div>
  </div>;
}

export function LifeSituations({code,lang,cards}:Props) {
  const row=code?lifeCases[code]:openCases, tc=lang==="tc", id=useId();
  const card=code?cards.find(c=>c.id===lifeCases[code].role):undefined;
  return <section className="life-cases" data-code={code} aria-labelledby={id}>
    <h3 id={id}>{code?(tc?"把 "+code+" 放進日常生活":"Try "+code+" in everyday life")
      :(tc?"先從一件日常小事開始":"Start with an everyday task")}</h3>
    <p className="case-intro">{tc?"選一個熟悉的情境。哪一部分想自己做？哪一部分想交給別人？":
      "Pick a familiar situation. Which part would you take on, and which would you hand over?"}</p>
    <div className="life-grid">
      {situations.map(topic=>{
        const Icon=icons[topic];
        const [question,experiment,reflection]=row[topic][lang];
        return <article key={topic} data-topic={topic}>
          <h4><Icon size={19} aria-hidden="true"/>{subjects[topic][lang]}</h4>
          <p className="case-prompt">{question}</p>
          <Action lang={lang}>{experiment}</Action>
          <p className="case-follow"><MessageCircleQuestion size={18} aria-hidden="true"/>{reflection}</p>
          <ResearchLink lang={lang} topic={topic}/>
        </article>;
      })}
    </div>
    {card && <p className="case-role">
      {tc?"求職及在職例子以「":"Job search and workplace scenarios draw on "}
      <a href={card.urls.onet} target="_blank" rel="noopener noreferrer">
        {tc?card.title_tc:card.title_en} · O*NET {card.soc}<ArrowUpRight size={15} aria-hidden="true"/>
      </a>
      {tc?"」為背景，由本網站編寫。":" as a setting. The examples are original exercises."}
    </p>}
  </section>;
}
