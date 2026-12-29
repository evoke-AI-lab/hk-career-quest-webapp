import type { Lang, RiasecKey } from "../types/career.ts";
import type { ReportProps } from "./CareerStory.tsx";
import { journeyFor } from "../engine/quizJourney.ts";
import { MAX_RATING, rated, ratingScale } from "../engine/individualRatings.ts";

export function RatingRecord({report,area}: {report:ReportProps; area:RiasecKey}) {
  const {lang,quiz,aiResult,onEditAnswers}=report;
  const {count,sum}=aiResult.individual!.areas[area];
  const tc = lang==="tc";
  return <div className="rating-record" data-area={area}>
    <ul>{journeyFor(quiz).questions.map((item,i)=>{
      if (item.dim!==area) return null;
      const v=quiz.riasecAnswers[item.id];
      const edit=tc ? "修改" : "Edit";
      return <li key={item.id}>
        <span>{item[lang]}
          <strong>{rated(v) ? ratingScale[v][lang]+" · "+(v+1)+"/"+ratingScale.length : tc ? "已略過" : "Skipped"}</strong>
        </span>
        <button type="button" aria-label={edit+" · "+item[lang]} onClick={()=>onEditAnswers(i+1)}>{edit}</button>
      </li>;
    })}</ul>
    <p>{count>=4 ? (tc ? "本項得分" : "Interest score")+" · ("+(sum+count)+" ÷ "+count+" − 1) ÷ "+MAX_RATING+" × 100 ≈ "+aiResult.studentRiasec[area]
      : tc ? `已評分 ${count} 項，還需評分 ${4-count} 項。` : `${count} rated. Rate ${4-count} more in this area.`}</p>
  </div>;
}

export function RatingMethod({lang}:{lang:Lang}) {
  const tc=lang==="tc";
  return <details className="report-section report-optional report-method" data-edition="individual">
    <summary>{tc?"逐項評分怎樣計算？":"How do individual ratings work?"}</summary>
    <p>{tc?"這 30 項活動由香港職涯探索卡團隊編寫，每個興趣方向各有五項。不同階段使用相同的題目和計分方法。這是一項探索活動，仍待香港使用者實測。"
      :"HK Career Quest uses 30 original activities, five per interest. Every stage uses the same questions and scoring. This exploratory format still needs testing with Hong Kong participants."}</p>
    <p>{tc?"每項活動由 1「很不喜歡」至 7「很喜歡」，4 代表「一般」。每題只計入一個方向，略過的題目不計。把該方向的平均評分減 1，再除以 6、乘以 100，最後四捨五入至整數。"
      :"Rate each activity from 1 (Dislike a lot) to 7 (Like a lot). A 4 means Neutral. Each activity counts towards one interest. We exclude skips, subtract 1 from the average rating, divide by 6 and multiply by 100. We round the result to the nearest whole number."}</p>
    <p>{tc?"每個方向至少要評分四項。如果所有方向的平均評分都不高於 4，或最高與最低平均評分相差不足 0.75 級，就暫不配對。這些是本程式的試行規則。"
      :"Each interest needs at least four ratings. We pause matching if no average exceeds 4, or if the highest and lowest averages differ by less than 0.75 on the seven-point scale. These are trial rules for this app."}</p>
    <p>{tc?"角色由首三項興趣的次序決定。同分時可自行選擇先探索哪個方向。職業相似度以六項分數對照 O*NET 職業資料。選擇角色、工作偏好和自評技能都不會改變百分比。"
      :"Your three leading interests suggest a character. You can choose the order of tied interests. All six scores count towards career similarity. Your choice of character, work style and skills leave those percentages unchanged."}</p>
    <p>{tc?"這份報告只供探索興趣，無法評定能力或預測受聘機會。SDS 和 O*NET Interest Profiler 各有自己的題目和計分方法。"
      :"Use the report to explore interests. It cannot predict ability or hiring. The SDS and O*NET Interest Profiler have their own questions and scoring."}</p>
    <a href={(location.protocol==="file:" ? "./" : import.meta.env.BASE_URL)+"education/hybrid.html#"+lang}
      target="_blank" rel="noopener noreferrer">{tc?"比較兩種作答方式及查看研究資料":"Compare formats and review the research"}</a>
  </details>;
}
