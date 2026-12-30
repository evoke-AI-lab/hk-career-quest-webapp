import { portraitQuote } from "../engine/characterInsights.ts";
import { HollandCode, PossibleCodes } from "./HollandCode.tsx";
import { interestScale } from "../data/onetCode.ts";
import { useComparisons } from "./careerContext.ts";
import { detailTrigger } from "./detailTrigger.ts";
import { Bookmark, BookOpenText, Check, ChevronRight, Columns2, FileText, Play, RotateCcw } from "lucide-react";
import { readingUrl } from "../utils/entrance.ts";
import { currentPart, visitReportPart } from "./reportSession.ts";
import { onetCode } from "../data/onetCode.ts";
import { InterestTrail } from "./InterestTrail.tsx";
import { PaperScene } from "./PaperScene.tsx";
import { ProfileCharacters, ProfileNotes, ProfileSummary, TieChoice } from "./InterestProfile.tsx";
import { awaitingChoice, charactersFor } from "../engine/interestNames.ts";
import { openProfileCopy, provisionalCopy } from "../utils/profileMessage.ts";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { hasMiniIp, RIASEC_KEYS } from "../engine/aiEngine.ts";
import { careerStep, explorationPicks, pastSchool, skillAreas, stageLabel, verbs } from "../engine/pathways.ts";
import type { AIAnalysisResult, RiasecKey } from "../types/career.ts";
import { interestLabels, skillLabel } from "../utils/cardCopy.ts";
import { getArtProps } from "../utils/layeredArt.ts";
import { hollandCode } from "../utils/education.ts";
import { careerTitle, STORY_LENGTH } from "../utils/storyTitles.ts";
import { CareerStory, type ReportProps } from "./CareerStory.tsx";
import { RankedCareers } from "./RankedCareers.tsx";
import { ProjectChoice } from "./ProjectChoice.tsx";
import { RiasecRadar } from "./RiasecRadar.tsx";
import type { QuizCompassProps } from "./QuizCompass.tsx";
import { RatingMethod, RatingRecord } from "./RatingEvidence.tsx";
import { ActivityRecord, HybridMethod, OpenIdeas } from "./HybridEvidence.tsx";
import { journeyFor } from "../engine/quizJourney.ts";
import { Downloads } from "./Downloads.tsx";
import { SaveProgress } from "./SaveProgress.tsx";
import { SimilarityNote } from "./InterestReason.tsx";
import { ReflectionReport } from "./Reflection.tsx";
import "./careerReport.css";

export function CareerReport(props: QuizCompassProps & { aiResult: AIAnalysisResult }) {
  const result = props.aiResult;
  const comparisons = useComparisons()!;
  const discoveries = useMemo(() => result.showMatches
    ? explorationPicks(comparisons.all.map(m => result.bySlug[m.card.slug])) : [], [result, comparisons]);
  const report = { ...props, comparisons, discoveries };
  return props.storyPage < STORY_LENGTH ? <CareerStory {...report}/> : <FullReport {...report}/>;
}

const ink = (key: RiasecKey) => ({ "--ink": `var(--hk-${key.toLowerCase()})` } as CSSProperties);

function Interests({ report }: {report: ReportProps}) {
  const { quiz, lang, aiResult: result } = report;
  const tc = lang === "tc";
  const flat = !result.archetype.options.length;
  const e = result.evidence;
  const direct = result.individual;
  const [selected, setSelected] = useState(0);
  const bars = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = bars.current;
    if (!node || flat || !window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        node.classList.add("bars-revealed");
        observer.disconnect();
      }
    }, {threshold: .1});
    observer.observe(node);
    return () => observer.disconnect();
  }, [flat]);
  const {picks} = report.comparisons;
  const match = picks[selected] ?? picks[0];
  const compareJob = match?.card ?? result.allScored[0].card;
  const values = Object.fromEntries(RIASEC_KEYS.map(k => [k, interestScale(compareJob.riasec[k])])) as Record<RiasecKey, number>;
  const signals = pastSchool(quiz.form)
    ? skillAreas.filter(s => quiz.skillFocus?.includes(s.id)).map(s => s[lang])
    : report.data.electives.filter(s => quiz.electives.includes(s.id)).map(s => s[lang]);
  const needs = [
    { label: tc ? "自評強項" : "Your strengths", items: quiz.strengthTraits.map(k => verbs[k][lang]) },
    { label: pastSchool(quiz.form) ? (tc ? "想運用的技能" : "Skills to use") : (tc ? "選修科目" : "Electives"), items: signals },
    { label: tc ? "想探索" : "Interests in your notes", items: result.detectedInterests.map(d => d[lang]) },
    { label: tc ? "希望避開" : "Prefer to avoid", items: result.detectedAvoidances.map(d => d[lang]) },
  ].filter(item => item.items.length);
  return (
    <section className="report-section report-profile">
      <div className="profile-list">
        <span className="report-small">{direct ? (tc ? `逐項評分 · 已評 ${direct.answered} 項 · 略過 ${direct.skipped} 項` : `Individual ratings · ${direct.answered} rated · ${direct.skipped} skipped`) : e ? (tc ? `暖身 ${result.itemCount} 題 · 已答 ${e.answered} 組 · 略過 ${e.skipped} 組` : `${result.itemCount} warm-ups · ${e.answered} answered · ${e.skipped} skipped`) : tc ? `${result.itemCount} 項活動 · ${result.duelsCompleted} 次二選一` : `${result.itemCount} activities · ${result.duelsCompleted} head-to-head choices`}</span>
        <h2 id="interest-heading" tabIndex={-1}>{tc ? "六項興趣分布" : "Your six interests"}</h2>
        <p>{result.archetype.provisional ? (tc ? "這些數字反映你這次的選擇，可能隨情境改變。點開各項看看自己選過的活動。"
          : "These scores describe this session and may vary with the situation. Open each interest to see your choices.")
          : flat ? (tc ? "這次的選擇還不足以可靠地比較興趣，因此暫時沒有相似度百分比。點開各項回顧你的選擇。" : "Your choices don’t yet give a clear enough pattern for a reliable percentage. Open each area to review your choices.")
          : e ? (tc ? "點開各項回顧你選過的活動。數字表示你在這六項中較偏好甚麼，與能力無關。" : "Tap an interest to see your choices. Scores compare your preferences across the six areas. They don’t measure ability.")
          : tc ? "點開各項，查看哪些活動影響了分數。分數反映興趣，與能力無關。" : "Open each area to see what shaped it. Scores reflect your interest in activities, independent of ability."}</p>
        <div className="report-bars" ref={bars} data-unranked={(flat && !direct) || undefined}>
          {result.traitBreakdown.map(t => {
            const drivers = tc ? t.driversTc : t.driversEn;
            return (
              <details key={t.key} id={"interest-"+t.key} style={ink(t.key)}>
                <summary>
                  <b className="interest-coin" data-letter={t.key}>{t.key}</b>
                  <strong>{interestLabels[t.key][lang]}</strong>
                  {direct && direct.areas[t.key].count<4 ? <><span/><span className="tnum">–</span></> :
                    (!flat || direct) && <><span className="interest-bar"><i style={{width: t.pct + "%"}} /></span>
                  <span className="tnum">{t.pct}</span></>}
                </summary>
                <div className="bar-evidence">
                  {direct ? <RatingRecord area={t.key} report={report}/> : e ? <ActivityRecord area={t.key} lang={lang} result={result}/> : <>
                  {drivers.length > 0 && <div>{tc ? "喜歡的活動　" : "Activities you liked · "}{drivers.join(tc ? "、" : ", ")}</div>}
                  {tc ? `活動評分 ${t.rawScore} / ${t.maxRaw}　對決中選了 ${t.duelWins} 次` : `Activity ratings ${t.rawScore} / ${t.maxRaw} · Picked in ${t.duelWins} head-to-head choices`}</>}
                  {t.isStrength && <div>{tc ? "你也選了這方面作為強項。" : "You also picked this as a strength."}</div>}
                </div>
              </details>
            );
          })}
        </div>
        {e && <p className="report-fine">{tc ? `選了其中一項 ${e.directional} 次 · 兩項一樣 ${e.equal} 次` : `Preferred one ${e.directional} · Equal ${e.equal}`}</p>}
        {direct ? <p className="report-fine">{tc ? "每個方向按平均評分換算為 0 至 100 分。第 4 級「一般」相當於 50 分。略過的活動不計分。" :
          "We convert each average to a 0–100 score. A rating of 4 (Neutral) equals 50. Skips do not count."}</p> : !flat && <p className="report-fine">{e ? (tc ? "偏好指數由 0 至 100，50 是中點。高於 50 表示你較偏好這類活動。" : "The preference index runs from 0 to 100. Above the midpoint of 50, your answers lean towards that kind of activity.") : tc ? "以 100 分為滿分，綜合活動評分、二選一及備註中的興趣。" : "Scores out of 100 combine activity ratings, head-to-head choices and interests mentioned in your notes."}</p>}
        {!flat && result.archetype.options.length === 1 && (result.traitBreakdown[2].pct <= 50 ||
          result.traitBreakdown[2].pct - result.traitBreakdown[3].pct < 3) &&
          <p className="report-fine">{result.traitBreakdown[2].pct <= 50
            ? (tc ? "角色按首三項興趣配對。排第三的活動未必特別吸引你，值得再看看自己的選擇。"
              : "Your character reflects your top three interests. Third place can still mean limited interest. Revisit those choices to see how you feel.")
            : (tc ? "第三和第四項得分接近，不妨比較兩項的活動。"
              : "Third and fourth are close. Compare the activities in both.")}</p>}
        {needs.map(item => <div className="report-need" key={item.label}><b>{item.label}</b><span>{item.items.join(tc ? "、" : ", ")}</span></div>)}
      </div>
      {!match ? <OpenIdeas result={result} lang={lang} onDetail={report.onOpenDetail}/> :
      <div className="profile-radar">
        <label htmlFor="report-compare">{tc ? "與職業的興趣分布比較" : "Compare interest patterns"}</label>
        <select id="report-compare" value={selected} onChange={e => setSelected(Number(e.target.value))}>
          {picks.map((m,i) => <option value={i} key={m.card.slug}>{m.percent}% · {tc ? m.card.title_tc : m.card.title_en}</option>)}
        </select>
        <RiasecRadar lang={lang} series={[
          {label: tc ? "職業" : "Career", color: "#ce6c24", values, dashed: true, fillOpacity: .08},
          {label: tc ? "你" : "You", color: "var(--brand-primary)", values: result.studentRiasec, fillOpacity: .15},
        ]}/>
        <p className="report-fine">{tc ? "圖中把 O*NET 的 1 至 7 分換算至 0 至 100，方便對照。" : "The chart rescales O*NET ratings from 1–7 to 0–100 for comparison."}</p>
        <div className="profile-key"><span>{tc ? "你" : "You"}</span><span>{tc ? "職業" : "Career"}</span></div>
        <button type="button" className="report-btn" {...detailTrigger(() => report.onOpenDetail(match.card.slug))}>
          {tc ? "興趣相似度" : "Interest similarity"} · {match.percent}%
        </button>
      </div>}
      <nav className="report-reading" aria-label={tc?"延伸閱讀":"Further reading"}>
        <a target="_blank" rel="noopener noreferrer" href={readingUrl(new URL(location.href),lang,"learn").href+"#code"}>
          <BookOpenText size={18} aria-hidden="true"/>{tc?"怎樣讀三個字母？":"How do I read the three letters?"}
        </a>
        <a target="_blank" rel="noopener noreferrer" href={readingUrl(new URL(location.href),lang,"blog",match?"highest-match":"many-interests").href}>
          {match?(tc?"一定要選相似度最高的工作嗎？":"Should I choose the highest match?"):
            (tc?"興趣接近，怎樣找方向？":"Where do I start if scores are close?")}
        </a>
      </nav>
    </section>
  );
}

function NextSteps({ report }: {report: ReportProps}) {
  const { quiz, lang, aiResult: result, discoveries } = report;
  const tc = lang === "tc";
  const [selected,choose]=useState(()=>report.reportSession.read().choice ?? 0);
  const matches=report.comparisons.all.slice(0,3);
  const order=matches.map(m=>m.card.slug);
  const lead=result.bySlug[order[0]];
  const current=matches[selected]??matches[0];
  const card=current.card;
  const saved=report.savedSlugs.has(card.slug);
  const title=tc?card.title_tc:card.title_en;
  const existing=report.compareSlugs.some(slug=>!order.includes(slug));
  const tied=report.comparisons.all[3]?.rank===matches[2]?.rank;
  return (
    <section className="report-section discovery-section" aria-labelledby="plan-heading">
      <span className="report-small">{tc ? "從興趣到行動" : "From interest to action"}</span>
      <h2 id="plan-heading" tabIndex={-1}>{tc?"哪份工作讓你想試一試？":"Which would you like to try?"}</h2>
      <p>{tc?"這三個職業的興趣分布與你最接近。選一張卡，看看日常工作和你可以試的第一步。":
        "Choose one of your three closest matches to see a daily task and a first step you can try."}
        {tied && (tc?"另有同分職業，可在完整排名查看。":" Other careers share a rank. See the full list for ties.")}</p>
      {current.tentative && <p className="plan-caution">{tc?"這次的相似度暫供參考。":"These matches are tentative."}</p>}
      <div className="plan-picks" role="group" aria-labelledby="plan-heading">
        {matches.map((m,i)=>{
          const code=onetCode(m.card);
          return <button type="button" className="plan-card" key={m.card.slug} data-interest={code[0]}
            aria-pressed={m===current} aria-controls="plan-action" onClick={()=>{report.reportSession.remember({choice:i});choose(i);}}>
            <strong>{tc?m.card.title_tc:m.card.title_en}</strong>
            <span className="plan-score"><b>{m.percent}%</b><span className="reader-only">{tc?"興趣相似度":"interest match"}</span>
              <span>{code}</span></span>
            <span className="plan-art"><img src={getArtProps(m.card.art_key||m.card.slug).src} width={240} height={190} loading="lazy" alt=""/>
              {m===current && <i><Check size={16} strokeWidth={3} aria-hidden="true"/></i>}
            </span>
          </button>;
        })}
      </div>
      <div id="plan-action">
        <div aria-live="polite" aria-atomic="true">
          <h3>{title}</h3>
          <p>{tc?card.hook_tc:card.hook_en}</p>
          <h4>{quiz.form==="university" ? (tc?"實習前可以試試":"Before applying for an internship")
            : quiz.form==="adult" ? (tc?"轉職前可以試試":"Before making a change")
            : tc?"在學期間可以試試":"While you’re at school"}</h4>
          <p>{careerStep(card,quiz.form,quiz.skillFocus??[],lang)}</p>
        </div>
        <div className="plan-actions">
          <button type="button" id="plan-detail" className="report-btn filled" {...detailTrigger(()=>report.onOpenDetail(card.slug,order))}>
            <FileText aria-hidden="true" size={18}/>{tc?"查看職業卡":"Open career card"}</button>
          <button type="button" id="plan-save" className="report-btn" aria-pressed={saved} onClick={()=>report.onToggleSave(card.slug)}>
            <Bookmark size={18} aria-hidden="true" fill={saved?"currentColor":"none"}/>{saved?(tc?"已收藏":"Saved"):(tc?"收藏":"Save")}</button>
          <button type="button" id="plan-compare" className="report-btn" onClick={()=>{
            if(existing || report.onToggleCompare(order)) report.onCompare();
          }}><Columns2 size={18} aria-hidden="true"/>{existing?(tc?"查看已選對比":"View comparison"):(tc?"對比這三份工作":"Compare all three")}</button>
        </div>
      </div>
      {discoveries.length > 0 && <>
        <h3>{tc ? "探索其他範疇" : "What else could you try?"}</h3>
        <p>{tc ? `這些工作與「${careerTitle(lead, lang)}」有相近的技能或興趣。`
          : `These jobs share a skill or interest with ${careerTitle(lead, lang)}.`}</p>
        <div className="discovery-jobs">
          {discoveries.map(({match, sharedSkill}) => (
            <button type="button" key={match.card.slug} {...detailTrigger(() => report.onOpenDetail(match.card.slug))}>
              <img src={getArtProps(match.card.art_key || match.card.slug).src} alt="" width={160} height={120} loading="lazy"/>
              <span><b>{report.comparisons.all.find(m => m.card.slug === match.card.slug)?.percent}%</b><strong>{careerTitle(match, lang)}</strong><small>{sharedSkill ? skillLabel(sharedSkill, tc) : interestLabels[lead.card.riasec_top3[0] as RiasecKey][lang]}</small></span>
            </button>
          ))}
        </div>
      </>}
    </section>
  );
}

function MatchOverview({report}:{report:ReportProps}) {
  const {comparisons,lang}=report;
  const tc=lang==="tc";
  const top=comparisons.picks.slice(0,3);
  if (!top.length) return null;
  return <div className="match-overview">
    <h2>{top[0].tentative ? (tc?"興趣相似度 · 暫供參考":"Tentative interest similarities")
      : (tc?"興趣最相近的職業":"Closest interest matches")}</h2>
    <ol className="overview-jobs" role="list">
      {top.map(({card,rank,percent})=><li key={card.slug}>
        <button type="button" {...detailTrigger(()=>report.onOpenDetail(card.slug,top.map(m=>m.card.slug)))}>
          <span className="overview-rank"><span className="reader-only">{tc?"排名":"Rank "}</span>{rank}</span>
          <span>{tc ? card.title_tc : card.title_en} <small>{onetCode(card)}</small></span>
          <b>{percent}%</b><ChevronRight size={15} aria-hidden="true"/>
        </button>
      </li>)}
    </ol>
    <p><SimilarityNote lang={lang}/>{comparisons.all[3]?.rank===top[2]?.rank &&
      (tc?" 完整排名另有同分職業。":" The full list includes more tied careers.")}</p>
  </div>;
}

function FullReport(props: ReportProps) {
  const { lang, quiz, aiResult: result, isSample } = props;
  const tc = lang === "tc";
  const { status } = result.validity;
  const hasComparisons = props.comparisons.picks.length > 0;
  const flat = !result.archetype.options.length;
  const provisional = result.archetype.provisional ? provisionalCopy(result,lang) : null;
  const pending = !!(result.evidence || result.individual) && awaitingChoice(result.archetype);
  const [checked, setChecked] = useState(false);
  const [clipboard, setClipboard] = useState<{ text: string; ok: boolean }>();
  const verify = result.closeRunnerUp;
  const titleRef = useRef<HTMLHeadingElement>(null);
  const restartButton = useRef<HTMLButtonElement>(null);
  const restartDialog = useRef<HTMLDialogElement>(null);
  const careerExamples = (hasComparisons ? props.comparisons.picks : result.allScored).slice(0, 4);
  const prompt = tc ? [
    `我在香港，現階段是${stageLabel(quiz,"tc")}。`,
    !result.showMatches ? "請提供不同方向讓我嘗試，職業建議不分排名。" :
      result.archetype.options.length > 1 ? "我較有興趣的方向當中有幾項同分，請把同分項目視為同樣重要。" : `按${hollandCode.tc}，我較有興趣的方向包括 ${result.archetype.topCode.split("").join("、")}。`,
    !result.showMatches ? "" : `六項${result.individual ? "活動興趣評分" : "相對興趣指數"}為 ${result.traitBreakdown.map(t => t.key + " " + t.pct).join("、")}。`,
    quiz.skillFocus?.length ? `我想運用的技能包括${skillAreas.filter(a => quiz.skillFocus?.includes(a.id)).map(a => a.tc).join("、")}。` : "",
    quiz.electives.length ? `我的選修科目包括${props.data.electives.filter(e => quiz.electives.includes(e.id)).map(e => e.tc).join("、")}。` : "",
    result.detectedInterests.length ? `我想探索${result.detectedInterests.map(x => x.tc).join("、")}。` : "",
    result.detectedAvoidances.length ? `我想避開${result.detectedAvoidances.map(x => x.tc).join("、")}。` : "",
    `請比較以下職業的日常工作和技能要求，並解釋哪些方面可能符合我的興趣。${careerExamples.map(m => m.card.title_tc).join("、")}。`,
    quiz.form === "adult" ? "請建議我如何運用已有經驗，並設計一個轉職前可做的小實驗。"
      : quiz.form === "university" ? "請建議我如何透過實習及課程專題，了解這些工作是否適合自己。"
      : "請按我的年級建議可嘗試的活動和升學方向。",
    "請以香港繁體中文回答。"
  ].filter(Boolean).join("\n") : [result.externalPrompt,
    "Compare the daily tasks and skills in these examples and explain how they might relate to my interests.",
    careerExamples.map(m => m.card.title_en).join(", ") + ".",
  ].join("\n");
  const copied = clipboard?.text === prompt && clipboard.ok;
  const manual = clipboard?.text === prompt && !clipboard.ok;
  const characters = charactersFor(result.archetype);
  const guidance = flat ? openProfileCopy(result,lang) : null;
  const tip = guidance?.tip ?? provisional?.tip ?? (status === "low_diff" && !pending
    ? (tc ? "首兩項興趣得分接近。點開看看你選過的活動，再想想最想試哪一項。" : "Your top interests are close. Open them to compare the activities you chose.")
    : null);
  const {reportSession}=props;
  // Read the bookmark once. Replaying the story should open a fresh cover.
  const [bookmark] = useState(()=>({result,id:reportSession.read().returnTo}));
  const back=bookmark.result===result ? bookmark.id : undefined;
  useEffect(()=>{
    reportSession.remember({returnTo:undefined,leave:()=>reportSession.remember({returnTo:currentPart()})});
    return ()=>reportSession.remember({leave:undefined});
  },[reportSession,result]);
  useEffect(() => {
    if (back && back!=="report-cover-title" && document.getElementById(back)) {
      visitReportPart(back);
      return;
    }
    // The sample report loads asynchronously, after the browser resolves a fragment.
    if (!back && isSample && !result.archetype.chosen && window.location.hash === "#self-discovery") {
      const section = document.getElementById("self-discovery");
      if (section) {
        document.getElementById("reflection-heading")?.focus({preventScroll:true});
        section.scrollIntoView({block:"start",behavior:"instant"});
        return;
      }
    }
    if (!back && isSample && !result.archetype.chosen && window.location.hash === "#similarity-list") {
      const first = document.getElementById("job-position-0");
      if (first) {
        first.focus({preventScroll:true});
        first.scrollIntoView({block:"start", behavior:"instant"});
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    titleRef.current?.focus({preventScroll:true});
  }, [isSample, result.archetype.chosen,back]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(prompt);
      setClipboard({ text: prompt, ok: true });
    } catch {
      setClipboard({ text: prompt, ok: false });
    }
  }
  return (
    <div className="career-report" id="view-quiz">
      {isSample && <div className="report-sample-note">
        <strong>{tc?"示範報告":"Sample report"}</strong>
        <span>{tc?"以下結果來自示範答案。":"These results use example answers."}</span>
        <button type="button" id="sample-start-own" onClick={props.onStartOwn}><Play size={15} aria-hidden="true" fill="currentColor"/>
          {tc?"開始我的測驗":"Take my own quiz"}</button>
      </div>}
      <header className="report-intro" data-characters={characters.length || undefined}>
        <div className="report-summary">
          <span className="report-small">{stageLabel(quiz,lang)} · {result.individual ? (tc ? "逐項評分" : "Individual ratings") : (tc ? "圖像配對" : "Picture pairs")}{characters.length===1 && " · "+characters[0].code}</span>
          {provisional && !pending && <span className="provisional-label">{provisional.label}</span>}
          <h1 id="report-cover-title" tabIndex={-1} ref={titleRef}>{guidance ? guidance.title
            : pending ? (tc ? `有 ${result.archetype.options.length} 個可能角色` : `${result.archetype.options.length} possible characters`)
            : tc ? result.archetype.title_tc : result.archetype.title_en}</h1>
          {guidance && <p className="profile-sentence">{guidance.explanation}</p>}
          <MatchOverview report={props}/>
        </div>
        {!isSample && <div className="report-progress">
          <strong className="progress-notice">{tc?"重新整理或關閉分頁會清除答案及報告。":"Refreshing or closing this tab clears your answers and report."}</strong>
          <SaveProgress quiz={quiz} lang={lang} result={result}/>
        </div>}
        <Downloads report={props} lang={lang} item={characters.length===1 ? characters[0] : undefined}/>
        <PaperScene sky="sunset">
          <ProfileCharacters items={characters} lang={lang}/>
        </PaperScene>
        <div className="report-cover">
          {characters.length===1 && <div data-report-category={characters[0].category.key}>
            <HollandCode code={characters[0].code} lang={lang} chosen={!!result.archetype.chosen}/>
            <blockquote className="heart-quote">{portraitQuote(characters[0].code,lang)}</blockquote>
          </div>}
          {pending && <PossibleCodes codes={result.archetype.options} lang={lang}/>}
          {!guidance && <p className="profile-sentence">{pending ? <>{tc ? "有幾項興趣同分。" : "Some interests are tied. "}
              <button type="button" className="tie-jump" onClick={() => {
                const title = document.getElementById("tie-title");
                title?.parentElement?.scrollIntoView({block:"center"});
                title?.focus({preventScroll:true});
              }}>{tc ? "選擇想先試的活動" : "Choose what to try first"}</button></>
            : provisional ? provisional.reason + (tc ? "" : " ") + provisional.summary
            : <ProfileSummary text={tc ? result.archetype.summary_tc : result.archetype.summary_en} lang={lang}/>}</p>}
          {!flat && <InterestTrail key={result.archetype.topCode} result={result} lang={lang} placement="report"/>}
          <div className="report-tools">
            <button type="button" className="report-btn filled" id="report-reflect" onClick={()=>{
              const title=document.getElementById("reflection-heading");
              title?.closest("section")?.scrollIntoView({block:"start"});
              title?.focus({preventScroll:true});
            }}>{flat || pending ? (tc?"比較興趣方向":"Explore interests") : (tc?"了解我的興趣組合":"Understand my code")}</button>
            {result.showMatches && hasComparisons && <button type="button" className="report-btn" id="report-plan"
              onClick={()=>visitReportPart("plan-heading")}>{tc?"探索首三個職業":"Explore my top three"}</button>}
            <button type="button" className="report-btn" id="report-jump" onClick={() => {
              const destination = hasComparisons ? "ranked-heading" : pending ? "tie-title" : "interest-heading";
              const title = document.getElementById(destination);
              title?.closest("section")?.scrollIntoView({block:"start"});
              title?.focus({preventScroll:true});
            }}>
              {hasComparisons ? (tc ? `查看 ${props.comparisons.all.length} 個職業排名` : `See all ${props.comparisons.all.length} similarities`) :
                pending ? (tc ? "釐清同分項目" : "Review tied interests") : (tc ? "回顧六項興趣" : "Review interests")}
            </button>
            <button type="button" className="report-btn" id="report-replay" onClick={() => props.onStoryPage(0)}>
              <RotateCcw size={16} aria-hidden="true"/>{tc ? "重溫故事" : "Replay story"}
            </button>
          </div>
        </div>
        <div className="report-paths">
          <div>
            <button type="button" id="report-guide" onClick={()=>props.onGuide("riasec")}>
              {tc ? "認識 RIASEC" : "About RIASEC"}<ChevronRight size={16} aria-hidden="true"/>
            </button>
            <button type="button" id="report-characters" onClick={()=>props.onGuide("characters")}>
              {tc ? "120 個角色" : "120 characters"}<ChevronRight size={16} aria-hidden="true"/>
            </button>
          </div>
          <div>
            <button type="button" id="report-edit" onClick={()=>props.onEditAnswers()}>{tc ? "修改答案" : "Edit answers"}</button>
            <button type="button" id="report-restart" ref={restartButton}
              aria-haspopup={isSample ? undefined : "dialog"}
              onClick={isSample ? props.onRestartTest : () => restartDialog.current?.showModal()}>
              {isSample ? (tc ? "自己試做" : "Take the test") : (tc ? "重做測驗" : "New test")}
            </button>
          </div>
        </div>
      </header>
      {!isSample && (
        <dialog id="report-restart-dialog" className="report-restart-dialog" ref={restartDialog}
          aria-labelledby="report-restart-title" aria-describedby="report-restart-warning"
          onClose={() => restartButton.current?.focus({ preventScroll: true })}
          onKeyDown={event => {
            // WebKit can skip buttons on Tab. Both directions cycle the two choices.
            if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return;
            event.preventDefault();
            const [keep, start] = event.currentTarget.querySelectorAll("button");
            (event.target === keep ? start : keep).focus();
          }}>
          <h2 id="report-restart-title">{tc ? "要開始新測驗嗎？" : "Start a new test?"}</h2>
          <p id="report-restart-warning">{tc
            ? "開始新測驗會清除此分頁的答案和報告。已下載的檔案會保留。"
            : "Starting a new test clears this tab’s answers and report. Any downloaded files will remain."}</p>
          <div className="report-tools">
            <button type="button" className="report-btn filled" id="report-keep"
              onClick={() => restartDialog.current?.close()}>
              {tc ? "保留報告" : "Keep report"}
            </button>
            <button type="button" className="report-btn" id="report-start-new" onClick={() => {
              props.onRestartTest();
              requestAnimationFrame(() => document.getElementById("hero-start-quiz-btn")?.focus());
            }}>
              {tc ? "開始新測驗" : "Start new test"}
            </button>
          </div>
        </dialog>
      )}
      {result.archetype.options.length > 1 && (result.evidence || result.individual) && <TieChoice
        key={"tie-" + (result.archetype.chosen ?? result.archetype.options.join("-"))}
        profile={result.archetype} lang={lang} onChoose={props.onTieChoice} ratings={result.individual ? quiz.riasecAnswers : undefined}/>}
      {tip && <div className="report-guidance" role="note"><p>{tip}</p>
        {!result.showMatches && result.evidence && !isSample && <button type="button" className="report-btn" id="review-pairs"
          onClick={()=>props.onEditAnswers(result.evidence?.reason==="lowInterest" ? 1 : journeyFor(quiz).firstChoice)}>
          {result.evidence.reason==="lowInterest" ? (tc?"再試暖身活動":"Revisit warm-ups") : (tc?"重看圖像選擇":"Review picture pairs")}</button>}
      </div>}
      <ReflectionReport report={props} key={result.archetype.chosen ?? result.archetype.topCode}/>
      {!flat && <ProfileNotes profile={result.archetype} cards={props.data.cards} lang={lang} key={"notes-" + (result.archetype.chosen ?? result.archetype.options.join("-"))}/>}
      <Interests report={props}/>
      {result.showMatches && hasComparisons && <NextSteps report={props}/>}

      {hasComparisons && <RankedCareers report={props}/>}
      {verify && !checked && <details className="report-section report-optional">
        <summary>{tc ? "兩項興趣接近。再選一次，微調結果" : "Two interests are close. Try one more choice"}</summary>
        <p>{tc ? "你會選哪個項目？選擇後會立即更新報告。" : "Which project would you choose? Your report will update with your choice."}</p>
        <ProjectChoice pair={[verify.letterA, verify.letterB]} lang={lang} scene={2} prefix="verify" onPick={k => {
          setChecked(true);
          setClipboard(undefined);
          props.onQuickUpdateAndAnalyze({...quiz, duelAnswers: {...quiz.duelAnswers, [verify.id]: k}});
        }} />
      </details>}
      {checked && <p className="report-guidance" role="status">{tc ? "已按你的選擇更新報告及排名。" : "Report and rankings updated with your choice."}</p>}
      <div className="report-tools report-support" id="report-support" tabIndex={-1}>
        <button type="button" className="report-btn" onClick={() => props.onOpenAdvisor()}>{tc ? "詢問 AI 顧問" : "Ask the AI coach"}</button>
        <button type="button" className="report-btn" onClick={copy}>{copied ? (tc ? "已複製" : "Copied") : (tc ? "複製職涯提問" : "Copy coaching prompt")}</button>
        {hasMiniIp && quiz.mode !== "minip30" && <button type="button" className="report-btn" onClick={props.onSwitchToMiniIp}>{tc ? "試做 30 題版" : "Try 30 questions"}</button>}
      </div>
      {manual && <textarea aria-label={tc ? "職涯提問" : "Coaching prompt"} readOnly rows={5} onFocus={e => e.target.select()} value={prompt} />}
      <div className="format-retry">
        <a id="other-format" target="_blank" rel="noopener noreferrer"
          href={"?view=quiz&lang="+lang+"&format="+(result.individual ? "pairs" : "ratings")}>
          {result.individual ? (tc ? "在新分頁試試圖像配對" : "Try picture pairs in a new tab")
            : (tc ? "在新分頁試試逐項評分" : "Try individual ratings in a new tab")}</a>
        <span>{tc ? "保留此分頁即可比較兩份報告。重新整理會清除答案。" :
          "Keep this tab open to compare reports. Refreshing clears your answers."}</span>
      </div>
      {result.individual ? <RatingMethod lang={lang}/> : result.evidence ? <HybridMethod lang={lang}/> : <details className="report-section report-optional report-method">
        <summary>{tc ? "如何理解配對百分比？" : "How do match percentages work?"}</summary>
        <p>{tc ? "興趣相似度只反映你與這份工作的興趣分布有多接近，無法預測受聘機會或工作表現。" : "The percentage compares your interest pattern with a role’s. It cannot predict hiring or performance."}</p>
        <p>{tc ? "本程式按六項興趣分數和 O*NET 職業評分的分布計算相似度。科目、技能和工作模式不計入相似度。" : "The app compares all six displayed interests with O*NET occupational ratings. Subjects, skills and work style are separate."}</p>
      </details>}
      {!hasComparisons && <div className="report-end">
        <button type="button" className="report-btn" id="report-library" onClick={props.onBrowseAllCards}>
          {tc ? "瀏覽全部職業卡" : "Browse all career cards"}
        </button>
      </div>}
    </div>
  );
}
