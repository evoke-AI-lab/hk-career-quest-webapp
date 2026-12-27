import type { Lang } from "../types/career.ts";
import type { InterestComparison } from "../engine/interestComparison.ts";
import { ui } from "../../lib/i18n";
import { useComparisons } from "./careerContext.ts";

export function InterestBadge({item, lang}: {item: InterestComparison; lang: Lang}) {
  const {card, rank, percent} = item;
  return <div className="match-banner" data-career={card.slug} data-tentative={rank === null || undefined}>
    <div className="match-caption">
      {rank === null ? <span>{lang==="tc" ? "暫供參考" : "Tentative"}</span>
        : <span className="match-rank">{ui(lang)("prefRank",{n:String(rank)})}</span>}
      <span className="match-label">{ui(lang)("similarity")}</span>
    </div>
    <strong className="match-value tnum">{percent}<span>%</span></strong>
    <span className="match-meter" aria-hidden="true"><span style={{width:percent+"%"}}/></span>
  </div>;
}

export function InlineSimilarity({slug, lang}: {slug:string; lang:Lang}) {
  const match = useComparisons()?.bySlug.get(slug);
  if (!match) return null;
  return <div className="inline-similarity" data-career={slug} data-tentative={match.rank===null || undefined}>
    <span>{match.rank===null ? (lang==="tc" ? "相似度（暫供參考）" : "Tentative similarity") : ui(lang)("similarity")}</span>
    <strong className="tnum">{match.percent}%</strong>
  </div>;
}
