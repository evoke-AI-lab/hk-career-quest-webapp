import type { AIAnalysisResult, Lang, RiasecKey } from "../types/career.ts";
import { interestScale, warmUps } from "../engine/choiceBank.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { ActivityIllustration } from "./ActivityIllustration.tsx";
import { detailTrigger } from "./detailTrigger.ts";
import { getArtProps } from "../utils/layeredArt.ts";

// Display exactly the evidence a participant gave. Keep the six enjoyment
// ratings separate from the relative comparison index and from job scores.
export function ActivityRecord({ result, lang, area }: {
  result: AIAnalysisResult; lang: Lang; area: RiasecKey;
}) {
  const tc=lang==="tc";
  const record=result.evidence!.areas[area];
  const warm=warmUps.find(t=>t.dim===area)!;
  return <>
    <div className="choice-record">
      <ActivityIllustration picture={warm.art} lazy/>
      <span>{tc ? warm.facet_tc : warm.facet_en}
        <strong>{record.rating==null ? tc?"略過":"Skipped" : interestScale[record.rating][lang]}</strong>
      </span>
    </div>
    <div>{!record.compared ? tc ? "這個方向未有作答的配對。" : "No answered comparisons for this interest." : tc ? `在 ${record.compared} 次有作答的比較中，你有 ${record.selected} 次較喜歡這類活動。`
      : `You preferred this kind of activity in ${record.selected} of ${record.compared} comparisons you answered.`}</div>
    {record.activities.length > 0 && <ul className="chosen-examples">
      {record.activities.map(a=><li key={a.en}>{a[lang]}</li>)}
    </ul>}
  </>;
}

export function HybridMethod({ lang }: { lang: Lang }) {
  const tc=lang==="tc";
  return <details className="report-section report-optional report-method" data-edition="hybrid-2">
    <summary>{tc?"怎樣得出這份報告？":"How did we get these results?"}</summary>
    <p>{tc?"這是 Starling Mind 的圖像配對探索活動（第二版）。結果供討論和試做活動之用。這個版本仍待香港學生實測，無法預測能力、成績或受聘機會。"
      :"Starling Mind created this picture-pair activity for career exploration (Hybrid 2). It still needs testing with Hong Kong students. Use it for discussion and experiments. It cannot predict ability, grades or hiring."}</p>
    <h3>{tc?"由活動到興趣":"From activities to interests"}</h3>
    <p>{tc?"暖身每個方向各有一題。接着 15 組圖比較全部六個方向，每個方向出現五次。再用 3 至 5 個新情境重看部分選擇。"
      :"Each interest has one warm-up. The 15 picture pairs cover every combination of six interests. Each appears five times. Then 3–5 new scenes revisit some choices."}</p>
    <p>{tc?"明顯偏向的一方得 1，稍偏向得 0.5，另一方取相反數。一樣得 0，略過不計。重複配對先取平均。相對偏好指數以配對平均佔八成，暖身比個人平均高低多少佔兩成。"
      :"A strong choice gives +1 to that side and −1 to the other. A slight preference gives +½ and −½. Equal counts as zero and skips are left out. We average repeated pairs first. The relative index combines comparisons (80%) with the warm-up score relative to your own average (20%)."}</p>
    <p>{tc?"回答太少、偏好不明顯、大多選同一邊，或至少四題暖身選了不太想或完全不想而其餘最多選一般，都可能令資料不足以比較職業。這時探索嚮導會解釋原因。"
      :"If you skip many comparisons, have no clear preferences, repeatedly choose the same side or give four or more negative warm-up responses with no positive ones, the guide explains why there may be too little information to compare jobs."}</p>
    <p>{tc?"成人、大學生和中學生的計分方法相同。A、B 的位置不代表任何興趣。首 15 組中，若至少有 10 次選了其中一項，當中九成或以上都選同一邊，程式會暫停配對。毋須刻意交替選邊。"
      :"All stages use the same scoring. A and B have no fixed link to an interest. In the first 15 pairs, if at least 10 choices favour one activity and 90% or more of those picks are on the same side, we pause matching. You don’t need to alternate sides."}</p>
    <h3>{tc?"怎樣配對角色？":"How did I get my character?"}</h3>
    <p>{tc?"圖鑑按首兩項興趣的次序分成 30 類，例如 AE 和 EA 各自成一類。第三項興趣決定每類四個角色中的哪一個，共有 120 個角色。職業配對則參考全部六項興趣。"
      :"Your first two interests in order identify one of 30 categories. AE and EA are separate. The third interest picks one of four paper characters in each category, giving 120 characters in all. Career matching uses all six interests."}</p>
    <p>{tc?"喜好隨情境而變，或分數相近但仍看得出偏好時，報告可能會顯示暫定角色。這時仍可比較職業，排名暫供參考。"
      :"When your preferences vary by situation or your scores are close, you may see a provisional character. You can still compare careers. Treat the similarity ranking as tentative."}</p>
    <p>{tc?"如果同分影響首三項的次序，可以選擇想先試的活動。這只會影響角色，六項分數和職業相似度維持不變。"
      :"When your top three include a tie, you can pick an activity to choose a character. All six scores and the occupational similarities stay the same."}</p>
    <p>{tc?"Starling Mind Limited 創作這些角色和名稱，方便大家討論興趣。它們並非霍蘭德理論的正式分類，也不代表能力或影響配對分數。"
      :"Starling Mind Limited created these characters and names to help you discuss your interests. They carry no scoring or diagnostic weight and are separate from the official Holland categories."}</p>
    <h3>{tc?"由興趣到職業":"From interests to careers"}</h3>
    <p>{tc?"本程式用你在報告上的六項興趣分數，與每個職業的 O*NET 31.1 六項興趣評分比較。高低分布越相似，百分比越高。這個數字只表示興趣相似度，不能預測能力或受聘機會。"
      :"The app compares the pattern of your six displayed scores with six O*NET 31.1 ratings for each job. Higher percentages mean more similar patterns. They cannot predict ability or hiring chances."}</p>
    <p>{tc?"O*NET 職業代碼只列出一至三項主要興趣。計算相似度時會用上六項分數，按百分比由高至低排列，同分並列。即使未選角色，也可以查看排名。"
      :"O*NET highlights one to three letters per job. We use all six ratings, show the highest similarities first and give equal percentages the same rank. You can view the ranking before choosing a character."}</p>
    <p><a href={(location.protocol === "file:" ? "./" : import.meta.env.BASE_URL) + "education/hybrid.html#" + lang} target="_blank" rel="noopener noreferrer">{tc?"查看研究來源、計算例子及試行計劃":"Read the research, worked example and pilot plan"}</a></p>
  </details>;
}

export function OpenIdeas({ result, lang, onDetail }: {
  result: AIAnalysisResult; lang: Lang; onDetail: (slug:string)=>void;
}) {
  const tc=lang==="tc";
  return <div className="open-ideas">
    <h2>{tc?"你會先試哪一樣？":"What would you try first?"}</h2>
    <p>{tc?"每個方向各有一個例子。點開看看工作內容。":"Here’s one example from each area. Tap one to see the work."}</p>
    <div>{result.allScored.slice(0,6).map(({card})=>
      <button key={card.id} type="button" {...detailTrigger(()=>onDetail(card.slug))}>
        <img src={getArtProps(card.art_key||card.slug).src} loading="lazy" width={114} height={85} alt="" />
        <small>{interestLabels[card.riasec_top3[0] as RiasecKey][lang]}</small>
        <strong>{tc?card.title_tc:card.title_en}</strong>
      </button>)}</div>
  </div>;
}
