import type { Lang } from "../types/career.ts";
import type { InterestComparison } from "../engine/interestComparison.ts";
import { onetCode } from "../data/onetCode.ts";
import { ui } from "../../lib/i18n";
import { useComparisons } from "./careerContext.ts";

export function InterestBadge({item, lang}: {item: InterestComparison; lang: Lang}) {
  const {card, rank, percent} = item;
  return <div className="match-banner" data-career={card.slug} data-tentative={item.tentative || undefined}>
    <strong className="match-job">{lang==="tc" ? card.title_tc : card.title_en} <small>{onetCode(card)}</small></strong>
    <div className="match-caption">
      <span className="match-rank">{ui(lang)("prefRank",{n:String(rank)})}
        {item.tentative && (lang==="tc" ? " · 暫供參考" : " · Tentative")}</span>
      <span className="match-label">{ui(lang)("similarity")}</span>
    </div>
    <strong className="match-value tnum">{percent}<span>%</span></strong>
    <span className="match-meter" aria-hidden="true"><span style={{width:percent+"%"}}/></span>
  </div>;
}

export function InlineSimilarity({slug, lang}: {slug:string; lang:Lang}) {
  const match = useComparisons()?.bySlug.get(slug);
  if (!match) return null;
  return <div className="inline-similarity" data-career={slug} data-tentative={match.tentative || undefined}>
    <span>{match.tentative ? (lang==="tc" ? "相似度（暫供參考）" : "Tentative similarity") : ui(lang)("similarity")}</span>
    <strong className="tnum">{match.percent}%</strong>
  </div>;
}
