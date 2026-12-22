import { Printer, Trash2 } from "lucide-react";
import type {
  AIAnalysisResult,
  CareerDataset,
  Lang,
  ListedCard,
  RiasecKey,
} from "../types/career.ts";
import { quietly, useCareers } from "../data/useCareers.ts";
import { RIASEC_KEYS } from "../engine/aiEngine.ts";
import { isAwaited, type ResultState } from "../engine/testResult.ts";
import { CareerCard3D } from "./CareerCard3D.tsx";
import { LoadNotice } from "./LoadNotice.tsx";

interface SavedDeckViewProps {
  data: CareerDataset<ListedCard>;
  lang: Lang;
  selectedElectives: string[];
  aiResult: AIAnalysisResult | null;
  resultState: ResultState;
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
  aiResult,
  resultState,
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
  const { search } = useCareers();
  const bySlug = new Map(data.cards.map((c) => [c.slug, c]));
  const savedCards = Array.from(savedSlugs)
    .map((s) => bySlug.get(s))
    .filter((c) => c !== undefined);

  if (savedCards.length === 0) {
    return (
      <section id="view-deck" className="quiz-shell">
        <h2 style={{ marginTop: 0 }}>
          {lang === "tc" ? "我的臨時收藏牌組" : "My Session Career Deck"}
        </h2>
        <p style={{ color: "var(--text-secondary)" }}>
          {lang === "tc"
            ? "點擊任何職業卡屬性欄上的「收藏書籤」圖示即可收進這張臨時牌組——只存於當前瀏覽器記憶體，隨時可列印保存。"
            : "Tap the Bookmark icon on any TCG card type bar to build a private session deck kept strictly in browser memory—ready to print or discuss with the AI Advisor."}
        </p>
        <button type="button" id="deck-go-cards-btn" className="btn-primary" onClick={onGoCards}>
          {lang === "tc" ? `瀏覽全部 ${data.cards.length} 張卡牌` : `Browse All ${data.cards.length} Cards`}
        </button>
      </section>
    );
  }

  // Live Deck Insights
  const rSums: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const elecCounts = new Map<string, number>();
  let paySum = 0;
  for (const c of savedCards) {
    paySum += c.csd.med_hkd;
    for (const k of RIASEC_KEYS) rSums[k] += c.riasec[k];
    for (const e of c.dse) elecCounts.set(e, (elecCounts.get(e) || 0) + 1);
  }
  const deckTop3 = RIASEC_KEYS.slice()
    .sort((a, b) => rSums[b] - rSums[a])
    .slice(0, 3)
    .join("");
  const avgPay = Math.round(paySum / savedCards.length);
  const elecMap = new Map(data.electives.map((e) => [e.id, lang === "tc" ? e.tc : e.en]));
  const topElecs = Array.from(elecCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => elecMap.get(id) || id);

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
            {lang === "tc"
              ? `我的收藏牌組 (${savedCards.length})`
              : `My Session Deck (${savedCards.length} Cards)`}
          </h2>
          <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)" }}>
            {lang === "tc" ? "牌組綜合特質：" : "Deck Signature:"}{" "}
            <strong className="tnum">{deckTop3}</strong> •{" "}
            {lang === "tc" ? "平均統計組別月入：" : "Avg C&SD Group:"}{" "}
            <strong className="tnum">HKD {avgPay.toLocaleString()}</strong> •{" "}
            {lang === "tc" ? "常見選修：" : "Top DSE Overlap:"}{" "}
            <strong>{topElecs.join(" / ")}</strong>
          </div>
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

      {search.failures > 0 || isAwaited(resultState) ? (
        <LoadNotice
          lang={lang}
          load={search}
          isResult={isAwaited(resultState)}
          onRetry={() => quietly(search.load())}
        />
      ) : null}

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
            matchObj={aiResult ? aiResult.bySlug[card.slug] : null}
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
