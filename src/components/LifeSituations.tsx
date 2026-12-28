import { useId } from "react";
import { BookOpen, Palette, FileSearch, BriefcaseBusiness, MessageCircleQuestion, ArrowUpRight } from "lucide-react";
import type { CareerCard, Lang } from "../types/career.ts";
import { lifeCases, openCases } from "../engine/lifeCases.copy.ts";
import { subjects, situations } from "../utils/references.ts";
import { ResearchLink } from "./ResearchLink.tsx";
import "./lifeSituations.css";

const icons={study:BookOpen,hobby:Palette,search:FileSearch,work:BriefcaseBusiness};
type Props = { code:string; lang:Lang; cards:CareerCard[] };

function Action({lang,children}:{lang:Lang;children:string}) {
  return <p className="case-action"><strong>{lang==="tc"?"試一試":"Try this"}</strong>{" "}{children}</p>;
}

export function LifeSituations({code,lang,cards}:Props) {
  const row=code?lifeCases[code]:openCases, tc=lang==="tc", id=useId();
  const card=code?cards.find(c=>c.id===lifeCases[code].role):undefined;
  return <section className="life-cases" data-code={code} aria-labelledby={id}>
    <h3 id={id}>{code?(tc?"把 "+code+" 放進日常生活":"Try "+code+" in everyday life")
      :(tc?"先從一件日常小事開始":"Start with an everyday task")}</h3>
    <p className="case-intro">{tc?"選一個你熟悉的情境，看看哪個步驟令你想繼續。":
      "Choose a familiar situation. Notice which part makes you want to keep going."}</p>
    <div className="life-grid">
      {situations.map(topic=>{
        const Icon=icons[topic];
        const [experiment,reflection]=row[topic][lang];
        const useRole=card && (topic==="search" || topic==="work");
        return <article key={topic} data-topic={topic}>
          <h4><Icon size={19} aria-hidden="true"/>{subjects[topic][lang]}</h4>
          {useRole && <p className="case-setting">{tc?"例子 · "+card.title_tc:"Example · "+card.title_en}</p>}
          <Action lang={lang}>{experiment}</Action>
          <p className="case-follow"><MessageCircleQuestion size={18} aria-hidden="true"/>{reflection}</p>
          <ResearchLink lang={lang} topic={topic}/>
        </article>;
      })}
    </div>
    {card && <p className="case-role">
      {tc?"求職和在職例子取材自本角色的十大相關職業之一「":"The two work examples use one of this character’s ten occupations, "}
      <a href={card.urls.onet} target="_blank" rel="noopener noreferrer">
        {tc?card.title_tc:card.title_en} · O*NET {card.soc}<ArrowUpRight size={15} aria-hidden="true"/>
      </a>
      {tc?"」為背景，由本網站編寫。":". These exercises were written for Career Quest."}
    </p>}
  </section>;
}
