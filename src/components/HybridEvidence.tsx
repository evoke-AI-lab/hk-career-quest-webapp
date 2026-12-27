import { ui } from "../../lib/i18n";
import type { AIAnalysisResult, Lang, RiasecKey } from "../types/career.ts";
import { interestScale, warmUps } from "../engine/choiceBank.ts";
import { interestLabels } from "../utils/cardCopy.ts";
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
      <img src={getArtProps(warm.art).src} loading="lazy" width="72" height="54" alt="" />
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
    <p>{tc?"回答不足、偏好不明顯、大多選同一邊、選擇不一致或兩次以上在新情境改選另一方向時，只列出探索例子。若至少四題暖身選了不太想或完全不想，其餘最多選一般，也會暫停排名。"
      :"We leave careers unranked when there are too few comparisons, unclear preferences, strong side bias, a mixed pattern or two or more reversals in new scenes. We also pause ranking after four or more negative warm-ups with no positive ones."}</p>
    <h3>{tc?"怎樣配對角色？":"How did I get my character?"}</h3>
    <p>{tc?"首兩項興趣決定角色類型，共有 15 種。首三項興趣的次序決定你會遇見哪個摺紙角色，共有 120 個。職業配對則參考全部六項興趣。"
      :"Your first two interests identify one of 15 character types. The order of your top three gives you one of 120 paper characters. Career matching uses all six interests."}</p>
    <p>{tc?"如果你的喜好隨情境而變，或分數相近但仍可分出首三項，報告可能會顯示暫定角色。你可以參考角色的活動例子，這次的職業不分排名。若線索太少，探索嚮導會解釋原因。"
      :"If your choices vary by situation or the scores are close, you may see a provisional character. Use its example to find an activity to try. Careers stay unranked. When there is too little information for a character, the guide explains why."}</p>
    <p>{tc?"如果同分影響首三項的次序，可以選擇想先試的活動。這個選擇不會改變分數。只有通過其他檢查，職業排名才會顯示。"
      :"If a tie affects your top three, you can choose which activity to try first. Your scores stay the same. Career rankings appear only if your answers also pass the other checks."}</p>
    <p>{tc?"Starling Mind Limited 創作這些角色和名稱，方便大家討論興趣。它們並非霍蘭德理論的正式分類，也不代表能力或影響配對分數。"
      :"Starling Mind Limited created these characters and names to help you discuss your interests. They carry no scoring or diagnostic weight and are separate from the official Holland categories."}</p>
    <h3>{tc?"由興趣到職業":"From interests to careers"}</h3>
    <p>{tc?"先看六項興趣的次序。差距少於 8 分的兩項會按差距大小計算，減少輕微改動對排名的影響。再跟每個職業的興趣分布比較。回答較少、偏好差異較小或選擇較不一致時，分數會調低。"
      :"We compare the order of your six interests with each career’s interest pattern. Gaps under 8 points count in proportion to their size. This softens the effect of small changes. Fewer comparisons, weaker preferences and inconsistent choices reduce the score."}</p>
    <p>{ui(lang)("electiveMethod")}</p>
    <p>{tc?"比重為興趣 70、工作模式 15、科目或技能偏好 15。只按有作答及有資料的部分計算。初中不計選修科。自評強項、備註、薪酬及升學路線均不加減分。"
      :"Weights are 70 for interests, 15 for work style and 15 for subjects or skills. Only available, selected inputs count. Electives are omitted for S1–S3. Strengths, notes, salary and study routes have no effect on your score."}</p>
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
      <button key={card.id} type="button" onClick={()=>onDetail(card.slug)}>
        <img src={getArtProps(card.art_key||card.slug).src} loading="lazy" width={114} height={85} alt="" />
        <small>{interestLabels[card.riasec_top3[0] as RiasecKey][lang]}</small>
        <strong>{tc?card.title_tc:card.title_en}</strong>
      </button>)}</div>
  </div>;
}
