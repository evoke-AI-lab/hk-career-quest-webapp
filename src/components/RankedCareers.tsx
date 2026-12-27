import { ui } from "../../lib/i18n";
import { Search } from "lucide-react";
import { conversationalSearch } from "../engine/aiEngine.ts";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { careerStep, pastSchool, skillFit } from "../engine/pathways.ts";
import type { ScoredCareer } from "../types/career.ts";
import { skillLabel } from "../utils/cardCopy.ts";
import type { ReportProps } from "./CareerStory.tsx";
import { CareerCard3D } from "./CareerCard3D.tsx";

const BATCH = 12;
// Loading more rows should not re-render the hundreds of cards already in view.
const MatchCard = memo(CareerCard3D);
const MatchDetails = memo(function MatchDetails({ match, report }: {match: ScoredCareer; report: ReportProps}) {
  const { quiz, lang, data } = report;
  const tc = lang === "tc";
  const [expanded, setExpanded] = useState(false);
  const { breakdown: b, card } = match;
  const context = pastSchool(quiz.form) ? b.skillPct : b.electivePct;
  const skills = quiz.skillFocus ?? [];
  return (
    <details className="match-more" onToggle={e => setExpanded(e.currentTarget.open)}>
      <summary>{tc ? "這個分數怎樣計算？" : "Why this score?"}</summary>
      {expanded && <>
        <dl>
          <div><dt>{tc ? "興趣" : "Interests"}</dt><dd>{b.riasecPct}%</dd></div>
          {b.styleNlpPct != null && <div><dt>{tc ? "工作模式" : "Work style"}</dt><dd>{b.styleNlpPct}%</dd></div>}
          {context != null && <div><dt>{pastSchool(quiz.form) ? (tc ? "技能偏好" : "Skill preferences") : (tc ? "科目興趣" : "Subject fit")}</dt><dd>{context}%</dd></div>}
          {!report.aiResult.evidence && <div><dt>{tc ? "加減分" : "Adjustment"}</dt><dd>{b.adjustment > 0 && "+"}{b.adjustment}</dd></div>}
        </dl>
        {(() => {
          const shared = pastSchool(quiz.form)
            ? skillFit(card, skills).matched.map(s => skillLabel(s, tc))
            : data.electives.filter(e => quiz.electives.includes(e.id) && card.dse.includes(e.id)).map(e => e[lang]);
          return shared.length > 0 && <p><b>{tc ? "共同之處　" : "In common · "}</b>{shared.join(tc ? "、" : ", ")}</p>;
        })()}
        <p>{tc ? "計分比重" : "Weights"} · {tc ? "興趣" : "interests"} 70{b.styleNlpPct != null && (tc ? " · 工作模式 15" : " · style 15")}{context != null && (pastSchool(quiz.form) ? tc ? " · 技能 15" : " · skills 15" : tc ? " · 科目 15" : " · subjects 15")}{report.aiResult.evidence ? (tc ? "。只按有資料的項目計算加權平均。" : ". The average uses only the available parts.") : tc ? "。按可用項目計算加權平均，再按強項和備註加減分。" : ". The weighted average uses available inputs, then adjusts for strengths and notes."}</p>
        {!card.skills.length && <p>{tc ? "此職業沒有技能評分，計分時已略過。" : "No skill ratings were available for this role. That component was skipped."}</p>}
        {match.penalized && <p>{tc ? "這項工作可能涉及你提過想避開的內容。" : "This role may involve something you said you’d prefer to avoid."}</p>}
        <p>{careerStep(card, quiz.form, skills, lang)}</p>
      </>}
    </details>
  );
});

export function RankedCareers({ report }: { report: ReportProps }) {
  const { aiResult, lang, data, quiz } = report;
  const [query, setQuery] = useState("");
  // A search narrows this report only. Keep the original rank and leave the
  // library query, filters, and card order untouched.
  const ranked = useMemo(() => {
    if (!query.trim()) return aiResult.allScored;
    const found = new Set(conversationalSearch(data, query).hits.map(item => item.card.slug));
    return aiResult.allScored.filter(item => found.has(item.card.slug));
  }, [aiResult, data, query]);
  const tc = lang === "tc";
  const [visible, setVisible] = useState(BATCH);
  const sentinel = useRef<HTMLButtonElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState<Set<number>>(() => new Set());
  const canDefer = !query.trim() && typeof IntersectionObserver !== "undefined";
  // Keep the first batch ready for "Back to top". A single observer covers the
  // other rows and preloads them well before the person reaches them.
  useEffect(() => {
    if (!canDefer || visible <= BATCH || !grid.current) return;
    const observer = new IntersectionObserver(entries => {
      setNearby(prev => {
        const now = new Set(prev);
        for (const entry of entries) {
          const rank = Number((entry.target as HTMLElement).dataset.position);
          if (entry.isIntersecting || entry.target.contains(document.activeElement)) now.add(rank);
          else now.delete(rank);
        }
        return now;
      });
    }, { rootMargin: "1800px 0px" });
    grid.current.querySelectorAll(".ranked-entry[data-position]").forEach(entry => {
      if (Number((entry as HTMLElement).dataset.position) > BATCH) observer.observe(entry);
    });
    return () => observer.disconnect();
  }, [visible, canDefer]);
  const more = visible < ranked.length;
  const next = () => setVisible(n => Math.min(ranked.length, n + BATCH));
  useEffect(() => {
    if (!sentinel.current || !more || !canDefer) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        observer.disconnect();
        setVisible(n => Math.min(ranked.length, n + BATCH));
      }
    }, {rootMargin: "0px 0px 480px 0px"});
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [visible, more, ranked.length, canDefer]);

  return (
    <section className="ranked-careers" id="report-rankings" aria-labelledby="ranked-heading">
      <div className="report-heading">
        <div>
          <span className="report-small">{!aiResult.showMatches ? (tc ? "探索不同興趣方向，次序不分先後" : "Explore a mix of careers · Unranked") : ui(lang)("rankedBy")}</span>
          <h2 id="ranked-heading" tabIndex={-1}>{tc ? `探索 ${aiResult.allScored.length} 個職業` : `Explore ${aiResult.allScored.length} careers`}</h2>
        </div>
        <label className="library-search report-search">
          <Search size={18} aria-hidden="true"/>
          <input id="report-career-search" type="search" autoComplete="off"
            placeholder={ui(lang)("searchReport")} aria-label={ui(lang)("searchReport")} value={query}
            onChange={e => { setVisible(BATCH); setQuery(e.target.value); }} />
        </label>
      </div>
      {aiResult.showMatches && <p className="score-notice">{ui(lang)("scoreNote")}</p>}
      {!ranked.length && <p role="status">{ui(lang)("noCards")}</p>}
      <div id="report-grid" ref={grid} className="card-grid">
        {ranked.slice(0, visible).map(match => {
          const { card } = match;
          const { slug } = card;
          return (
            <div key={slug} className="ranked-entry" data-position={match.rank}
              onFocus={event => {
                if (!event.target.closest(".deferred-card")) return;
                // Tab and screen-reader navigation can enter an offscreen row.
                setNearby(prev => new Set(prev).add(match.rank));
                requestAnimationFrame(() => {
                  document.getElementById(`btn-flip-${slug}`)?.focus();
                });
              }}>
              <MatchCard deferFaces={canDefer && match.rank > BATCH && !nearby.has(match.rank)}
                card={card} cardIndex={card.id - 1} totalCards={data.cards.length}
                lang={lang} electives={data.electives} selectedElectives={quiz.electives}
                isFlipped={report.flippedSlugs.has(slug)} isSaved={report.savedSlugs.has(slug)}
                isCompared={report.compareSlugs.includes(slug)} matchObj={aiResult.showMatches ? match : null}
                onToggleFlip={report.onToggleFlip} onToggleSave={report.onToggleSave}
                onToggleCompare={report.onToggleCompare} onOpenDetail={report.onOpenDetail}
                onAskAi={report.onOpenAdvisor} />
              {aiResult.showMatches && <MatchDetails match={match} report={report} />}
            </div>
          );
        })}
      </div>
      <div className="report-end">
        <span role="status" className="tnum">{Math.min(visible, ranked.length)} / {ranked.length}</span>
        {more && <button type="button" className="report-btn" ref={sentinel} id="report-load-more" onClick={next}>
          {tc ? "載入更多職業" : "Load more careers"}
        </button>}
        <button type="button" className="report-btn" onClick={() => document.getElementById("report-rankings")?.scrollIntoView()}>{!aiResult.showMatches ? (tc ? "回到卡牌頂部" : "Back to first card") : tc ? "返回排名首位" : "Back to top matches"}</button>
      </div>
    </section>
  );
}
