import { useId, useState, type CSSProperties } from "react";
import { ChevronDown } from "lucide-react";
import { RIASEC_KEYS } from "../engine/aiEngine.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { hollandCode } from "../utils/education.ts";
import { getArtProps } from "../utils/layeredArt.ts";
import { awaitingChoice } from "../engine/interestNames.ts";
import type { AIAnalysisResult, Lang, RiasecKey } from "../types/career.ts";
import "./interestTrail.css";

// Only show evidence from this run. A missing choice is never replaced with a sample.
export function InterestTrail({ result, lang, placement }: {
  result: AIAnalysisResult; lang: Lang; placement: "story" | "report";
}) {
  const [open, setOpen] = useState<RiasecKey>();
  const panel = useId();
  const tc = lang === "tc";
  const profile = result.archetype;
  const flat = !profile.options.length;
  const keys = flat ? RIASEC_KEYS : [...profile.topCode] as RiasecKey[];
  const choices = result.evidence?.areas;
  const activity = open && choices?.[open].activities[0];
  // A deterministic sort order on equal scores is not a chosen code.
  if ((result.evidence || result.individual) && awaitingChoice(profile)) return null;
  const label = flat || awaitingChoice(profile) ? (tc ? "興趣方向" : "Interest areas") : hollandCode[lang];

  return <div className={"interest-trail " + (placement === "story" ? "story-interests" : "report-code")}>
    <div role="group" className="trail-chips" data-many={keys.length > 3 || undefined} aria-label={label}>
      {keys.map(key => {
        const name = interestLabels[key][lang];
        const content = <>
          <b className="interest-coin" data-letter={key} style={{"--ink":"var(--hk-" + key.toLowerCase()+")"} as CSSProperties}>{key}</b>
          <span>{name}</span>
        </>;
        if (result.individual && placement==="report") return <button type="button" className="trail-tag" key={key}
          aria-label={key+" · "+name+(tc ? "，查看五項活動評分" : ", see all five activity ratings")}
          onClick={()=>{
            const row=document.querySelector<HTMLDetailsElement>("#interest-"+key);
            if (row) {
              row.open=true;
              row.scrollIntoView({block:"center"});
              row.querySelector("summary")?.focus({preventScroll:true});
            }
          }}>{content}<ChevronDown size={15} aria-hidden="true"/></button>;
        if (!choices?.[key].activities.length) return <div className="trail-tag" key={key}>{content}</div>;
        const expanded = open === key;
        return <button type="button" key={key} className="trail-tag" aria-expanded={expanded}
          aria-label={key+" · "+name + (tc ? "，查看選過的活動" : ", see your choice")}
          aria-controls={expanded ? panel : undefined} onClick={() => setOpen(expanded ? undefined : key)}>
          {content}<ChevronDown size={15} aria-hidden="true"/>
        </button>;
      })}
    </div>
    {activity && <div key={open} className="choice-peek" data-hue={open} id={panel} role="status">
      <img width="80" height="60" src={getArtProps(activity.art).src} alt="" />
      <div><small>{tc ? "你選過的活動" : "An activity you chose"}</small>{activity[lang]}</div>
    </div>}
  </div>;
}
