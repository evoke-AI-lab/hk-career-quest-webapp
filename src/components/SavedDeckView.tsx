import { ui } from "../../lib/i18n";
import { cardSkills } from "../engine/pathways.ts";
import { useCareerStage } from "./careerContext.ts";
import { skillLabel } from "../utils/cardCopy.ts";
import { Printer, Trash2 } from "lucide-react";
import { hollandCode } from "../utils/education.ts";
import type {
  CareerCard,
  CareerDataset,
  Lang,
  RiasecKey,
} from "../types/career.ts";
import { RIASEC_KEYS } from "../engine/aiEngine.ts";
import { CareerCard3D } from "./CareerCard3D.tsx";

interface SavedDeckViewProps {
  data: CareerDataset;
  lang: Lang;
  selectedElectives: string[];
  flippedSlugs: Set<string>;
  savedSlugs: Set<string>;
  compareSlugs: string[];
  onToggleFlip: (slug: string) => void;
  onToggleSave: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
  onOpenDetail: (slug: string) => void;
  onAskAi: (slug: string) => void;
  onClearDeck: () => void;
  onGoCards: () => void;
}

export function SavedDeckView({
  data,
  lang,
  selectedElectives,
  flippedSlugs,
  savedSlugs,
  compareSlugs,
  onToggleFlip,
  onToggleSave,
  onToggleCompare,
  onOpenDetail,
  onAskAi,
  onClearDeck,
  onGoCards,
}: SavedDeckViewProps) {
  const bySlug = new Map(data.cards.map((c) => [c.slug, c]));
  const { postSchool } = useCareerStage();
  const savedCards = Array.from(savedSlugs)
    .map((s) => bySlug.get(s))
    .filter((c): c is CareerCard => Boolean(c));

  if (savedCards.length === 0) {
    return (
      <section id="view-deck" className="quiz-shell">
        <h2 style={{ marginTop: 0 }}>
          {ui(lang)("savedCards")}
        </h2>
        <p style={{ color: "var(--text-secondary)" }}>
          {ui(lang)("noBookmarks")}
        </p>
        <button type="button" id="deck-go-cards-btn" className="btn-primary" onClick={onGoCards}>
          {lang === "tc" ? `瀏覽全部 ${data.cards.length} 張卡牌` : `Browse All ${data.cards.length} Cards`}
        </button>
      </section>
    );
  }

  // Live Deck Insights
  const rSums: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const commonCounts = new Map<string, number>();
  let withLocalReference = 0;
  for (const c of savedCards) {
    if (c.hk.family) withLocalReference++;
    for (const k of RIASEC_KEYS) rSums[k] += c.riasec[k];
    for (const e of postSchool ? cardSkills(c).slice(0, 4).map(s => s.name) : c.dse) commonCounts.set(e, (commonCounts.get(e) || 0) + 1);
  }
  const deckTop3 = RIASEC_KEYS.slice()
    .sort((a, b) => rSums[b] - rSums[a])
    .slice(0, 3)
    .join("");
  const elecMap = new Map(data.electives.map((e) => [e.id, lang === "tc" ? e.tc : e.en]));
  const commonThemes = Array.from(commonCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => postSchool ? skillLabel(id, lang === "tc") : elecMap.get(id) || id);

  return (
    <section id="view-deck">
      <div
        className="quiz-shell"
        style={{
          marginBottom: 16,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div>
          <h2 style={{ margin: "0 0 6px" }}>
            {ui(lang)("savedCards")} · {savedCards.length}
          </h2>
          <details className="deck-themes"><summary>{postSchool ? ui(lang)("skill") : ui(lang)("subjects")} · {deckTop3}</summary>
            {hollandCode[lang]}{" "}
            <strong className="tnum">{deckTop3}</strong> •{" "}
            {lang === "tc" ? "有香港參考組別" : "With HK group data"}{" "}
            <strong className="tnum">{withLocalReference}/{savedCards.length}</strong> •{" "}
            {postSchool ? (lang === "tc" ? "常用技能" : "Common skills") : (lang === "tc" ? "常見選修" : "Common electives")} ·{" "}
            <strong>{commonThemes.join(" / ") || "—"}</strong>
          </details>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            id="deck-print-btn"
            className="btn-secondary"
            onClick={() => window.print()}
          >
            <Printer size={14} />
            {lang === "tc" ? "列印／PDF" : "Print / PDF"}
          </button>
          <button
            type="button"
            id="deck-clear-btn"
            className="btn-danger-ghost"
            onClick={onClearDeck}
          >
            <Trash2 size={14} />
            {lang === "tc" ? "清空牌組" : "Clear Deck"}
          </button>
        </div>
      </div>

      <div className="card-grid">
        {savedCards.map((card) => (
          <CareerCard3D
            key={card.slug}
            card={card}
            cardIndex={data.cards.findIndex((x) => x.slug === card.slug)}
            totalCards={data.cards.length}
            lang={lang}
            electives={data.electives}
            selectedElectives={selectedElectives}
            isFlipped={flippedSlugs.has(card.slug)}
            isSaved={savedSlugs.has(card.slug)}
            isCompared={compareSlugs.includes(card.slug)}
            onToggleFlip={onToggleFlip}
            onToggleSave={onToggleSave}
            onToggleCompare={onToggleCompare}
            onOpenDetail={onOpenDetail}
            onAskAi={onAskAi}
          />
        ))}
      </div>
    </section>
  );
}
