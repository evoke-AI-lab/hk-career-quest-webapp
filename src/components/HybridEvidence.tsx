import { ui } from "../../lib/i18n";
import type { AIAnalysisResult, Lang, RiasecKey } from "../types/career.ts";
import { warmUps } from "../engine/choiceBank.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { getArtProps } from "../utils/layeredArt.ts";

const mood = {
  tc: ["完全不想","不太想","一般","有點想","很想"],
  en: ["No way","Not keen","Neutral","Yes","Love it"],
};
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
        <strong>{record.rating==null ? tc?"略過":"Skipped" : mood[lang][record.rating]}</strong>
      </span>
    </div>
    <div>{tc ? `在 ${record.compared} 次有作答的比較中，你有 ${record.selected} 次較喜歡這類活動。`
      : `You preferred this kind of activity in ${record.selected} of ${record.compared} comparisons you answered.`}</div>
    {record.activities.length > 0 && <ul className="chosen-examples">
      {record.activities.map(a=><li key={a.en}>{a[lang]}</li>)}
    </ul>}
  </>;
}

export function HybridMethod({ lang }: { lang: Lang }) {
  const tc=lang==="tc";
  return <details className="report-section report-optional report-method">
    <summary>{tc?"怎樣得出這份報告？":"How did we get these results?"}</summary>
    <p>{tc?"這是 Starling Mind 的原創職涯探索活動。結果供討論和試做活動之用。這個版本仍待香港學生實測，無法預測能力、成績或受聘機會。"
      :"Starling Mind designed this activity for career exploration. It still needs testing with Hong Kong students. Use it for discussion and experiments. It cannot predict ability, grades or hiring."}</p>
    <h3>{tc?"由活動到興趣":"From activities to interests"}</h3>
    <p>{tc?"暖身每個方向各有一題。接着 15 組圖比較全部六個方向，每個方向出現五次。再用 3 至 5 個新情境重看部分選擇。"
      :"Each interest has one warm-up. The 15 picture pairs cover every combination of six interests. Each appears five times. Then 3–5 new scenes revisit some choices."}</p>
    <p>{tc?"明顯偏向的一方得 1，稍偏向得 0.5，另一方取相反數。一樣得 0，略過不計。重複配對先取平均。相對偏好指數以配對平均佔八成，暖身比個人平均高低多少佔兩成。"
      :"A strong choice gives +1 to that side and −1 to the other. A slight preference gives +½ and −½. Equal counts as zero and skips are left out. We average repeated pairs first. The relative index combines comparisons (80%) with the warm-up score relative to your own average (20%)."}</p>
    <p>{tc?"如果回答不足、經常只選同一邊、偏好相近或未見一致的選擇模式，就只列出可探索的職業。暖身全選不太想或完全不想時，也會暫停排名。"
      :"If there are too few choices, little separation, mixed signals across situations, almost all picks on one side or only low warm-up ratings, you get ideas to explore without a ranking."}</p>
    <h3>{tc?"由興趣到職業":"From interests to careers"}</h3>
    <p>{ui(lang)("scoreMethod")}</p>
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
