import type { Lang } from "../types/career.ts";
import { patternHighlights } from "../engine/interestComparison.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { useComparisons } from "./careerContext.ts";

export function InterestReason({slug,lang}: {slug:string; lang:Lang}) {
  const report=useComparisons();
  const match=report?.bySlug.get(slug);
  if (!report || !match) return null;
  const info=patternHighlights(report.student,match.card.riasec);
  if (!info) return null;
  const tc=lang==="tc";
  const shared=info.shared.map(k=>interestLabels[k][lang]+" ("+k+")").join(tc?"、":", ");
  const gap=info.difference && interestLabels[info.difference][lang]+" ("+info.difference+")";
  return <div className="match-reason">
    <strong>{shared ? tc ? "雙方最高分的興趣包括"+shared+"。" : "Highest in both profiles · "+shared
      : tc ? "雙方最高分的興趣不同。" : "The two profiles have different leading interests."}</strong>
    {gap ? <p>{tc ? "比較六項興趣的相對高低，"+gap+" 的差距最大，在"+(info.higher==="career"?"此職業":"你的答案")+"中相對較高。"
      : "One of the biggest differences is "+gap+". Its relative score is higher in "+(info.higher==="career"?"this career’s profile.":"your answers.")}</p>
      : <p>{tc?"六項興趣的相對高低完全一致。":"The six interests follow the same pattern."}</p>}
  </div>;
}

export function SimilarityNote({lang}:{lang:Lang}) {
  return lang==="tc"
    ? <>相似度比較你與 O*NET 職業資料中六項興趣的高低分布。百分比不代表能力，也不能預測受聘機會。</>
    : <>Similarity compares the highs and lows of all six interests with O*NET career ratings. It doesn’t measure ability or predict hiring chances.</>;
}
