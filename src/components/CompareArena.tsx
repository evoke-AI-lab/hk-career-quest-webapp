import { interestScale, onetCode } from "../data/onetCode.ts";
import { useDetails } from "../data/useCareers.ts";
import { LoadNotice } from "./LoadNotice.tsx";
import { ui } from "../../lib/i18n";
import { InlineSimilarity } from "./InterestBadge.tsx";
import { detailTrigger } from "./detailTrigger.ts";
import { useCareerStage } from "./careerContext.ts";
import { cardSkills, careerStep, skillNames } from "../engine/pathways.ts";
import "./compareArena.css";
import { interestLabels, skillLabel } from "../utils/cardCopy.ts";
import { hollandCode } from "../utils/education.ts";
import { getArtProps } from "../utils/layeredArt.ts";
import { useMemo, useState } from "react";
import { ArrowUpRight, Check, Plus, Search, Sparkles, Trash2, X } from "lucide-react";
import type {
  CareerCard,
  CareerDataset,
  Lang,
  RiasecKey,
} from "../types/career.ts";
import { RIASEC_KEYS } from "../engine/aiEngine.ts";
import { scaleRange, ngoScaleURL, bandLabel, payScope, surveyGroup, surveyURL, hkFacts, indexURL, localLinks, money, persons, signed, table } from "../utils/hongKong.ts";
import { SourceLink } from "./HongKongPanel";
import { RiasecRadar, type RadarSeries } from "./RiasecRadar.tsx";
import { TcgElementCrest } from "./TcgIcons.tsx";

interface CompareArenaProps {
  data: CareerDataset;
  lang: Lang;
  compareSlugs: string[];
  selectedElectives: string[];
  onUpdateComparison: (choice: string | string[]) => boolean;
  onGoCards: () => void;
  onOpenDetail: (slug: string) => void;
  onAskAiCompare: () => void;
}

const COMPARE_COLORS = ["var(--brand-primary)", "var(--elem-s)", "var(--elem-r)"];

const COMPARE_PRESETS: Array<{
  id: string;
  en: string;
  tc: string;
  slugs: string[];
}> = [
  {
    id: "tech",
    en: "Software vs Security vs UX/UI",
    tc: "軟件開發 vs 網安 vs UX/UI",
    slugs: ["ai_software_eng", "cybersecurity_analyst", "ux_ui_designer"],
  },
  {
    id: "health",
    en: "Doctor vs Nurse vs Pharmacist",
    tc: "醫生 vs 護士 vs 藥劑師",
    slugs: ["medical_doctor", "registered_nurse", "pharmacist"],
  },
  {
    id: "finlaw",
    en: "Law vs Finance vs Accounting",
    tc: "法律 vs 計量金融 vs 會計",
    slugs: ["lawyer", "quant_fintech", "cpa_accountant"],
  },
  {
    id: "build",
    en: "Architect vs Civil vs Psychologist",
    tc: "建築師 vs 土木 vs 心理學家",
    slugs: ["architect", "civil_eng", "psychologist"],
  },
];

export function CompareArena({
  data,
  lang,
  compareSlugs,
  selectedElectives,
  onUpdateComparison,
  onGoCards,
  onOpenDetail,
  onAskAiCompare,
}: CompareArenaProps) {
  const [query, setQuery] = useState("");
  const tc = lang === "tc";
  const { form, skillFocus, postSchool } = useCareerStage();

  const bySlug = useMemo(() => new Map(data.cards.map((c) => [c.slug, c])), [data.cards]);
  const elecMap = useMemo(
    () => new Map(data.electives.map((e) => [e.id, tc ? e.tc : e.en])),
    [data.electives, tc]
  );
  const selectedElecSet = useMemo(() => new Set(selectedElectives), [selectedElectives]);

  const picked = useMemo(
    () => compareSlugs.map((s) => bySlug.get(s)).filter((c): c is CareerCard => Boolean(c)),
    [compareSlugs, bySlug]
  );

  const { detailed, load, retry } = useDetails(picked);
  const searchHits = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);
    return data.cards
      .filter((c) => {
        const hay = `HKHC ${String(c.id).padStart(3, "0")} ${c.onet_title} ${c.title_en} ${c.title_tc} ${onetCode(c)} ${c.soc} ${c.tags.join(" ")}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      })
      .sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id)
      .slice(0, 8);
  }, [data.cards, query]);

  const radarSeries: RadarSeries[] = useMemo(() => {
    const out: RadarSeries[] = picked.map((card, i) => {
      const vals = {} as Record<RiasecKey, number>;
      for (const k of RIASEC_KEYS) vals[k] = interestScale(card.riasec[k]);
      return {
        label: card.slug,
        color: COMPARE_COLORS[i],
        fillOpacity: 0.16,
        values: vals,
      };
    });
    return out;
  }, [picked]);

  const common = picked.length > 1
    ? RIASEC_KEYS.filter(k => picked.every(c => onetCode(c).includes(k))) : [];
  // All careers use the same 1–7 scale here. Show an observable
  // difference between the selected careers, independent of quiz results.
  const range=(key:RiasecKey)=>{
    const values=picked.map(card=>card.riasec[key]);
    return Math.max(...values)-Math.min(...values);
  };
  const gap=picked.length<2 ? null : RIASEC_KEYS.reduce((a,b)=>range(a)>=range(b) ? a : b);
  const groupCodes = new Set(picked.map(c => hkFacts(c).family?.group).filter(Boolean));
  const groupRepeated = groupCodes.size < picked.filter(c => c.hk.family).length;
  const missing = tc ? "暫無資料" : "Unavailable";
  const any = (field: keyof CareerCard["hk"]) => picked.some(c => c.hk[field]);

  const sharedItems = useMemo(() => {
    if (picked.length < 2) return [];
    if (postSchool) {
      const skills = picked.map(c => [...c.skills, ...c.tskills].filter(x => x.score >= 3));
      return skills[0].filter(s => skills.every(row => row.some(x => x.name === s.name))).slice(0, 4).map(s => s.name);
    }
    const first = picked[0].dse;
    return first.filter((id) => picked.every((c) => c.dse.includes(id)));
  }, [picked, postSchool]);

  return (
    <section id="view-compare" className="cmp-arena">
      {/* TOP CONTROL HUB + INLINE 923-OCCUPATION PICKER */}
      <div className="quiz-shell cmp-hub">
        <div>
          <h2 className="cmp-title">
            {tc ? "職業對比" : "Compare occupations"}
            <span className="cmp-slot-pill tnum">{picked.length} / 3</span>
          </h2>
          {!gap && <p className="cmp-sub">{ui(lang)("compareInfo")}</p>}
        </div>
        {gap && <div className="cmp-winners-grid">
          <div className="cmp-winner-card cmp-contrast">
            <h3>{range(gap)===0 ? (tc ? "六項興趣評分相同" : "Identical interest ratings")
              : (tc?"最大差異 · ":"Largest gap · ")+interestLabels[gap][lang]+" ("+gap+")"}</h3>
            <small>{tc?"美國 O*NET 31.1 · 量表 1 至 7 分":"US O*NET 31.1 · scale of 1–7"}</small>
            {picked.map(c=><button key={c.slug} type="button" {...detailTrigger(()=>onOpenDetail(c.slug))}>
              <span>{tc?c.title_tc:c.title_en} <small>{onetCode(c)}</small></span>
              {range(gap)>0 && <b className="tnum">{c.riasec[gap].toFixed(2)}</b>}<ArrowUpRight size={17} aria-hidden="true"/>
            </button>)}
          </div>
          <div className="cmp-winner-card">
            <h3>{tc ? "O*NET 代碼的共同興趣" : "Shared O*NET interests"}</h3>
            <strong>{common.map(k=>interestLabels[k][lang]+" ("+k+")").join(" · ") || (tc ? "沒有共同代碼" : "No shared letters")}</strong>
          </div>
          <div className="cmp-winner-card">
            <h3>{postSchool ? (tc ? "共通技能" : "Shared skills") : tc ? "共通科目靈感" : "Shared subject ideas"}</h3>
            <strong>{sharedItems.map(id => postSchool ? skillLabel(id, tc) : elecMap.get(id)).join(" · ") || (tc ? "未找到共同項目" : "No common items identified")}</strong>
            <small>{postSchool ? tc ? "各項重要程度均達 3/5" : "Importance ≥ 3/5 in every role" : tc ? "只供探索興趣" : "Ideas for exploration"}</small>
          </div>
        </div>}
        <div className="cmp-hub-actions">
            {picked.length > 0 && (
              <>
                <button
                  type="button"
                  id="cmp-ask-ai-btn"
                  className="btn-primary"
                  onClick={onAskAiCompare}
                >
                  <Sparkles size={14} />
                  {tc ? "請 AI 比較" : "Ask AI Coach"}
                </button>
                <button
                  type="button"
                  id="cmp-clear-btn"
                  className="pill-btn"
                  onClick={() => onUpdateComparison([])}
                >
                  <Trash2 size={13} />
                  {tc ? "清空" : "Clear"}
                </button>
              </>
            )}
            <button type="button" id="cmp-go-cards-btn" className="pill-btn" onClick={onGoCards}>
              {tc ? "瀏覽 923 張卡" : "Browse 923 cards"}
            </button>
        </div>

        {/* DIRECT 923-OCCUPATION SEARCH PICKER */}
        <div className="cmp-picker-wrap">
          <div className="cmp-search-box">
            <Search size={15} className="cmp-search-icon" aria-hidden="true" />
            <input
              id="cmp-search-input"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui(lang)("compareSearch")}
              aria-label={tc ? "搜尋職業加入對比" : "Search occupations to compare"}
            />
            {query && (
              <button
                type="button"
                className="cmp-search-clear"
                onClick={() => setQuery("")}
                aria-label={tc ? "清除搜尋" : "Clear search"}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {query.trim().length > 0 && (
            <div id="cmp-search-results" className="cmp-search-dropdown" role="group" aria-label={ui(lang)("compareSearch")}>
              {searchHits.length === 0 ? (
                <div className="cmp-search-empty">
                  {tc ? "找不到相符職業，請試試其他關鍵字。" : "No matching occupations found."}
                </div>
              ) : (
                searchHits.map((c) => {
                  const isAdded = compareSlugs.includes(c.slug);
                  return (
                    <button
                      key={c.slug}
                      type="button"
                      aria-pressed={isAdded}
                      className={`cmp-search-hit ${isAdded ? "is-added" : ""}`}
                      onClick={() => {
                        if (onUpdateComparison(c.slug)) setQuery("");
                      }}
                    >
                      <img
                        {...getArtProps(c.art_key || c.slug, onetCode(c))}
                        alt=""
                        width={64}
                        height={48}
                        className="cmp-hit-thumb"
                      />
                      <span className="cmp-hit-meta">
                        <strong>{tc ? c.title_tc : c.title_en}</strong>
                        <small className="tnum">
                          {onetCode(c)} · HKHC {String(c.id).padStart(3, "0")}
                        </small>
                      </span>
                      <span className="cmp-hit-act">
                        {isAdded ? <Check size={14} /> : <Plus size={14} />}
                        {isAdded ? (tc ? "已選" : "Added") : tc ? "加入" : "Add"}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* 1-CLICK QUICK PRESETS & TOP-3 QUIZ LOADER */}
        <div className="cmp-presets-row">
          <span className="cmp-presets-lbl">{tc ? "快速對比" : "Quick picks"}</span>
          {COMPARE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              id={`cmp-preset-${p.id}`}
              className="cmp-preset-chip"
              onClick={() => {
                if (onUpdateComparison(p.slugs)) setQuery("");
              }}
            >
              {tc ? p.tc : p.en}
            </button>
          ))}
        </div>

        {/* 3 VISUAL TCG ARTWORK SLOTS */}
        <div className="cmp-slots-grid">
          {[0, 1, 2].map((slotIdx) => {
            const card = picked[slotIdx];
            if (!card) {
              return (
                <div key={`empty-${slotIdx}`} className="cmp-slot-card is-empty">
                  <div className="cmp-slot-empty-num tnum">
                    {tc ? `空位 ${slotIdx + 1}` : `Slot ${slotIdx + 1}`}
                  </div>
                  <div className="cmp-slot-empty-hint">
                    {tc
                      ? "在上方搜尋職業或點選熱門組合"
                      : "Search above or pick a quick matchup"}
                  </div>
                </div>
              );
            }
            const suit = (onetCode(card)[0] || "I") as RiasecKey;
            return (
              <div
                key={card.slug}
                className="cmp-slot-card"
                style={{ borderTopColor: COMPARE_COLORS[slotIdx] }}
              >
                <div className="cmp-slot-art-wrap">
                  <button type="button" className="cmp-art-link" {...detailTrigger(() => onOpenDetail(card.slug))}>
                    <img
                      {...getArtProps(card.art_key || card.slug, onetCode(card))}
                      alt={tc ? card.title_tc : card.title_en}
                      width={800}
                      height={600}
                      className="cmp-slot-art"
                    />
                  </button>
                  <button
                    type="button"
                    className="cmp-slot-remove"
                    onClick={() => onUpdateComparison(card.slug)}
                    aria-label={tc ? "移除對比 · "+card.title_tc : "Remove from compare · "+card.title_en}
                  >
                    <X size={13} />
                  </button>
                </div>
                <div className="cmp-slot-body">
                  <div className="cmp-slot-head">
                    <span
                      className="cmp-slot-dot"
                      style={{ background: COMPARE_COLORS[slotIdx] }}
                      aria-hidden="true"
                    />
                    <TcgElementCrest code={suit} size={13} />
                    <span className="tnum cmp-slot-code">{onetCode(card)}</span>

                    <span className="tnum cmp-slot-qf">HKHC {String(card.id).padStart(3, "0")}</span>
                  </div>
                  <button
                    type="button"
                    className="cmp-slot-title-btn"
                    {...detailTrigger(() => onOpenDetail(card.slug))}
                  >
                    <span>{tc ? card.title_tc : card.title_en}</span>
                    <ArrowUpRight size={14} />
                  </button>
                  <div className="cmp-slot-sub">{tc ? card.title_en : card.title_tc}</div>
                  <InlineSimilarity slug={card.slug} lang={lang}/>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* COMPARE SELECTED CARDS */}
      {picked.length > 0 && (
        <>
          {/* INTEREST PROFILES */}
          <div className="quiz-shell cmp-radar-panel">
            <div className="cmp-radar-info">
              <h3 className="cmp-section-title">
                {hollandCode[lang]}
              </h3>
              <div className="cmp-legend-list">
                {picked.map((c, i) => (
                  <span key={c.slug} className="cmp-legend-item">
                    <span
                      className="cmp-legend-swatch"
                      style={{ background: COMPARE_COLORS[i] }}
                      aria-hidden="true"
                    />
                    <strong>{tc ? c.title_tc : c.title_en}</strong>
                    <span className="tnum" style={{ opacity: 0.75 }}>
                      ({onetCode(c)})
                    </span>
                  </span>
                ))}
              </div>

              {picked.length===1 && <p className="cmp-one-hint">{tc ? "可再加入一至兩個職業作比較。" : "Add one or two more occupations to compare."}</p>}
            </div>
            <div className="cmp-radar-box">
              <RiasecRadar id="compare-arena-radar" series={radarSeries} lang={lang} />
            </div>
          </div>
          <div className="hk-context">
            <strong>{tc ? "如何比較香港數據" : "Reading the Hong Kong figures"}</strong>
            <p className="hk-note">
              {groupRepeated && (tc ? "部分職業屬同一大組別，所以會顯示相同的組別數字。" : "Some cards share a group, so you will see the same figures for them. ")}
              {tc ? "組別數據涵蓋一整類職業，不包括外籍家庭傭工。個別職位的薪酬及工時可能有別。請留意行業、日期和日薪或月薪的分別。"
                : "Group figures cover a broad occupation group and exclude foreign domestic helpers. Individual pay and hours vary. Check the industry, period and unit before comparing figures."}
            </p>
            <div className="hk-links">
              <SourceLink href={table("210-06317A",lang)} label={tc ? "政府統計處 · 每月就業收入" : "C&SD · Monthly earnings"} />
              <SourceLink href={table("210-06312A",lang)} label={tc ? "工作時數" : "Hours worked"} />
              <SourceLink href={table("210-06308A",lang)} label={tc ? "就業人數" : "Employment"} />
            </div>
          </div>
          {picked.length>1 && <p id="cmp-scroll-hint">
            {tc?"向左右掃動表格，或選取表格後按左右方向鍵，查看其他職業。"
              :"Swipe the table sideways or focus it and use the left and right arrow keys to see other occupations."}
          </p>}
          <div className="compare-table-wrap" tabIndex={0} role="region" aria-describedby={picked.length>1?"cmp-scroll-hint":undefined}
            onKeyDown={e=>{
              // Leave arrow keys on controls inside the region alone.
              if(e.target!==e.currentTarget || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
              if(e.key!=="ArrowRight" && e.key!=="ArrowLeft") return;
              const el=e.currentTarget;
              const column=el.querySelector(".cmp-col-head")?.getBoundingClientRect().width;
              if(!column || el.scrollWidth<=el.clientWidth) return;
              e.preventDefault();
              const next=Math.round(el.scrollLeft/column)+(e.key==="ArrowRight" ? 1 : -1);
              el.scrollLeft=next*column;
            }}
            aria-label={tc ? "職業對比表" : "Career comparison table"}>
            <table className="compare-table" style={{ "--careers": picked.length } as React.CSSProperties}>
              <thead>
                <tr>
                  <th scope="col">{tc ? "比較項目" : "Compare"}</th>
                  {picked.map((c, i) => (
                    <th scope="col" key={c.slug} className="cmp-col-head">
                      <span
                        className="cmp-col-accent"
                        style={{ background: COMPARE_COLORS[i] }}
                        aria-hidden="true"
                      />
                      <button
                        type="button"
                        className="cmp-th-link"
                        {...detailTrigger(() => onOpenDetail(c.slug))}
                      >
                        {tc ? c.title_tc : c.title_en}
                      </button>
                      <div className="cmp-th-meta tnum">
                        {onetCode(c)} · SOC · {c.soc}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>{tc ? "香港參考分類" : "HK comparison family"}</th>
                  {picked.map(c => {
                    const { family } = hkFacts(c);
                    return <td key={c.slug}>
                      {family ? <SourceLink href={`${indexURL}#page=${family.page}`} label={`${c.hk.family} · ${family[lang]}`} /> : tc ? "未配對本地分類" : "No local comparison"}
                      <div className="cmp-cell-sub">{tc ? "由編輯按職務配對" : "Editorial match by duties"}</div>
                    </td>;
                  })}
                </tr>
                {(any("monthly") || any("daily")) && <tr>
                  <th>{tc ? "指定職位例子" : "Selected trade examples"}</th>
                  {picked.map(c => {
                    const { monthly, daily } = hkFacts(c);
                    return <td key={c.slug}>{monthly ? <>
                      <strong>{money(monthly.amount)} {tc ? "平均月薪" : "mean / month"}</strong>
                      <div className="cmp-cell-sub">{monthly[lang]} · {tc ? monthly.industryTc : monthly.industryEn}</div>
                      <SourceLink href={table("220-19013",lang)} label={tc ? "統計處 · 2026 年 6 月" : "C&SD · June 2026"}/>
                    </> : daily ? <>
                      <strong>{money(daily.amount)} {tc ? "平均日薪" : "mean / day"}</strong>
                      <div className="cmp-cell-sub">{daily[lang]} · {tc ? "公共部門建築工程" : "Public sector construction"}</div>
                      <SourceLink href={table("220-20001",lang)} label={tc ? "統計處 · 2026 年 9 月" : "C&SD · September 2026"}/>
                    </> : missing}</td>;
                  })}
                </tr>}
                {any("survey") && <tr>
                  <th>{tc ? "職訓局職務組別及最常見薪酬組別" : "VTC job group and most common pay band"}</th>
                  {picked.map(c => {
                    const {job,survey} = hkFacts(c);
                    return <td key={c.slug}>{job && survey ? <>
                      <strong>{surveyGroup(job,lang)}</strong>
                      <div className="cmp-cell-sub">{survey[lang]} · {survey.date}</div>
                      {job.levelEn && <div className="cmp-cell-sub">{tc ? job.levelTc : job.levelEn}</div>}
                      {job.band ? <div>
                        <SourceLink href={tc ? survey.reportTc + "#page=" + job.band.pdfPageTc : survey.report + "#page=" + job.band.pdfPage} label={bandLabel(job.band) + (job.band.unit === "day" ? tc ? " / 日" : " / day" : tc ? " / 月" : " / mo")} />
                        <div className="cmp-cell-sub">{payScope(job,lang)} · {job.band.share}%</div>
                      </div> : <div className="cmp-cell-sub">{tc ? "本卡未提供薪酬組別" : "No pay band shown"}</div>}
                      <SourceLink href={surveyURL(job,lang)} label={tc ? "職訓局調查" : "VTC survey"} />
                    </> : missing}</td>;
                  })}
                </tr>}
                {any("rank") && <tr>
                  <th>{tc ? "非政府機構薪級例子" : "NGO pay scale example"}</th>
                  {picked.map(c => {
                    const {rank} = hkFacts(c);
                    return <td key={c.slug}>{rank ? <>
                      <strong>{scaleRange(rank)} {tc ? "每月" : "/ mo"}</strong>
                      <div className="cmp-cell-sub">{rank[lang]} · {rank.scale} {rank.points[0]}–{rank.points[2]}</div>
                      <div className="cmp-cell-sub">{tc ? "整筆撥款機構僅供參考" : "Indicative only under the Lump Sum Grant"}</div>
                      <SourceLink href={ngoScaleURL(lang,rank.page)} label={tc ? "社會福利署 · 2026 年 4 月" : "SWD · Apr 2026"} />
                    </> : missing}</td>;
                  })}
                </tr>}
                {any("post") && <tr>
                  <th>{tc ? "政府招聘存檔例子" : "Archived government post"}</th>
                  {picked.map(c => {
                    const {post} = hkFacts(c);
                    return <td key={c.slug}>{post ? <>
                      <strong>{money(post.amount)} {tc ? "該次月薪下限" : "min / month in this ad"}</strong>
                      <div className="cmp-cell-sub">{post[lang]} · {tc ? post.deptTc : post.deptEn}</div>
                      <SourceLink href={tc ? post.archiveTc : post.archiveEn} label={post.date + " · #" + c.hk.post} />
                    </> : missing}</td>;
                  })}
                </tr>}
                <tr>
                  <th>{tc ? "組別月入中位數" : "Group median per month"}<br/>2026 Q3</th>
                  {picked.map(c => {
                    const { group } = hkFacts(c);
                    return <td key={c.slug}>{group ? <>
                      <strong>{money(group.amount)}</strong>
                      <div className="cmp-cell-sub">{group[lang]}</div>
                      <div className="cmp-cell-sub">{tc ? "五年名義變動" : "5-year nominal change"} · {signed(group.change)}</div>
                    </> : missing}</td>;
                  })}
                </tr>
                <tr>
                  <th>{tc ? "組別工時中位數及就業人數" : "Group median hours and employment"}<br/>2026 Q3</th>
                  {picked.map(c => {
                    const { group } = hkFacts(c);
                    return <td key={c.slug}>{group ? <>
                      <strong>{group.hours}{tc ? " 小時" : " h"}</strong> {tc ? " · 受訪前七天" : " · previous seven days"}
                      <div className="cmp-cell-sub">{tc ? "就業人數約 " : "Employed ≈ "}{persons(group.employedK)}</div>
                    </> : missing}</td>;
                  })}
                </tr>

                {postSchool ? (
                  <tr>
                    <th>{tc ? "可轉移技能與下一步" : "Transferable skills and next steps"}</th>
                    {picked.map(c => (
                      <td key={c.slug}>
                        <div className="cmp-chip-list">{skillNames(c, skillFocus, tc).slice(0, 3).map(name =>
                          <span className="cmp-mini-chip" key={name}>{name}</span>)}</div>
                        <div className="cmp-cell-sub">{careerStep(c, form, skillFocus, lang)}</div>
                      </td>
                    ))}
                  </tr>
                ) : <tr>
                  <th>{tc ? "文憑試科目靈感" : "HKDSE ideas"}</th>
                  {picked.map((c) => (
                    <td key={c.slug}>
                      <div className="cmp-chip-list">
                        {c.dse.map((id) => (
                          <span
                            key={id}
                            className={`cmp-mini-chip ${selectedElecSet.has(id) ? "is-match" : ""}`}
                          >
                            {elecMap.get(id) || id}
                          </span>
                        ))}
                      </div>
                      <div className="cmp-cell-sub" style={{ marginTop: 5 }}>
                        {c.dse.length ? tc ? "供探索興趣，入學要求以院校公佈為準。" : "Check admission rules with each institution." : missing}
                      </div>
                    </td>
                  ))}
                </tr>}

                {!detailed ? <tr><td colSpan={picked.length + 1}>
                  <LoadNotice lang={lang} load={load} onRetry={retry} />
                </td></tr> : (["skills","knowledge","abilities"] as const).map(key => <tr key={key}>
                  <th>{{skills: tc ? "技能" : "Skills", knowledge: tc ? "知識" : "Knowledge", abilities: tc ? "能力" : "Abilities"}[key]}<br/>{tc ? "重要程度 · 1 至 5" : "Importance · 1–5"}</th>
                  {detailed.map(c => {
                    const rows = key === "skills" ? cardSkills(c) : c[key];
                    return <td key={c.slug}>
                      <div className="cmp-ksa-list">{rows.length ? rows.slice(0, 4).map(k =>
                        <div key={k.name} className="cmp-ksa-row">
                          <span>{skillLabel(k.name, tc)}</span>
                          <strong className="tnum">{k.score.toFixed(2)}</strong>
                        </div>) : missing}</div>
                    </td>;
                  })}
                </tr>)}
                <tr><th>{tc ? "資料來源" : "Original records"}</th>
                  {picked.map(c => <td key={c.slug}>
                    {localLinks(c, lang).map(l => <div key={l.url}><SourceLink href={l.url} label={l.label}/></div>)}
                    <SourceLink href={c.urls.onet} label={`US O*NET · ${c.soc}`} />
                  </td>)}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
