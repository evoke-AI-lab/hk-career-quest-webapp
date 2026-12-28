import { interestName } from "../engine/interestNames.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { useId } from "react";
import { BookOpen, Palette, FileSearch, BriefcaseBusiness, MessageCircleQuestion } from "lucide-react";
import type { Lang, RiasecKey } from "../types/career.ts";
import { lifeCases, openCases } from "../engine/lifeCases.copy.ts";
import { subjects, situations } from "../utils/references.ts";
import { ResearchLink } from "./ResearchLink.tsx";
import "./lifeSituations.css";

const icons={study:BookOpen,hobby:Palette,search:FileSearch,work:BriefcaseBusiness};

export function LifeSituations({code,lang}:{code:string;lang:Lang}) {
  const row=code?lifeCases[code]:openCases, tc=lang==="tc", id=useId();
  const character=interestName(code);
  const captions=tc ?
    {study:"選課時留意",hobby:"甚麼會讓你持續投入",search:"選擇職位時留意",work:"工作時可嘗試"} :
    {study:"Look for a chance to",hobby:"What might keep you engaged?",search:"Look for opportunities to",work:"Ways to develop"};
  return <section className="life-cases" data-code={code} aria-labelledby={id}>
    <h3 id={id}>{character && code+" "+character.title[lang]+" · "}{tc?"學習、興趣與工作選擇":"Study, hobbies and working life"}</h3>
    <p className="case-intro">{code
      ? (tc?"每行對應一項興趣。哪些是你最重視的條件？哪一項可以留待工餘發展？"
        :"Each line follows one letter of your code. Which interests matter most at work? Which could you enjoy outside it?")
      : (tc?"不需要先選定角色，也可以了解自己的喜好。":"You can explore these preferences without choosing a character.")}</p>
    <div className="life-grid">
      {situations.map(topic=>{
        const Icon=icons[topic];
        const [advice,reflection]=row[topic][lang];
        return <article key={topic} data-topic={topic}>
          <h4><Icon size={19} aria-hidden="true"/>{subjects[topic][lang]}</h4>
          {typeof advice==="string" ? <p className="case-action">{advice}</p> : <>
            <p className="choice-focus">{captions[topic]}</p>
            <ol className="case-action">
              {advice.map((point,i)=>{
                const key=code[i] as RiasecKey;
                return <li key={key} data-interest={key}>
                  <b className="interest-coin" data-letter={key} aria-label={key+" · "+interestLabels[key][lang]}
                    style={{background:"var(--hk-"+key.toLowerCase()+")"}}>{key}</b>
                  <span>{point}</span>
                </li>;
              })}
            </ol>
          </>}
          <p className="case-follow"><MessageCircleQuestion size={18} aria-hidden="true"/>{reflection}</p>
          <ResearchLink lang={lang} topic={topic}/>
        </article>;
      })}
    </div>
  </section>;
}
