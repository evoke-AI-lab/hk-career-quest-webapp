import { useCallback, useEffect, useLayoutEffect, useMemo, useState } from "react";
import {
  Bookmark,
  Compass,
  Info,
  Layers,
  Moon,
  Scale,
  Sparkles,
  Sun,
} from "lucide-react";
import type {
  ByokConfig,
  CareerDataset,
  ListedCard,
  ChatMessage,
  Lang,
  QuizInput,
} from "./types/career.ts";
import {
  analyzeStudent,
  createDefaultQuizInput,
  DEMO_PRESETS,
} from "./engine/aiEngine.ts";
import type { SortMode } from "./engine/listOrder.ts";
import { resultState as stateOfResult } from "./engine/testResult.ts";
import { LicensePrivacyModal } from "./components/LicensePrivacyModal.tsx";
import { LoadNotice } from "./components/LoadNotice.tsx";
import { QuizCompass } from "./components/QuizCompass.tsx";
import { useViews, views } from "./components/useViews.ts";
import { together } from "./data/part.ts";
import { careers, quietly, useCareers } from "./data/useCareers.ts";
import { visitorLang } from "./utils/lang.ts";
import { useEscape } from "./utils/useEscape.ts";

type AppView = "quiz" | "cards" | "compare" | "deck";

export function App() {
  const [lang, setLang] = useState<Lang>(() => visitorLang());
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [view, setView] = useState<AppView>("quiz");

  // Ephemeral RAM-only session state — zero disk persistence
  const [quiz, setQuiz] = useState<QuizInput>(() => createDefaultQuizInput());
  // The answers whose result is on the screen; null while the test is open.
  const [analysed, setAnalysed] = useState<QuizInput | null>(null);
  const [flippedSlugs, setFlippedSlugs] = useState<Set<string>>(() => new Set());
  const [savedSlugs, setSavedSlugs] = useState<Set<string>>(() => new Set());
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [sortMode, setSortMode] = useState<SortMode>("pay");

  const [detailSlug, setDetailSlug] = useState<string | null>(null);
  const [licenseOpen, setLicenseOpen] = useState(false);

  // Hybrid AI Advisor Drawer (Offline Coach + optional RAM-only BYOK)
  const [advisorOpen, setAdvisorOpen] = useState(false);
  const [advisorFocusSlug, setAdvisorFocusSlug] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [byok, setByok] = useState<ByokConfig>({
    mode: "offline",
    provider: "gemini",
    apiKey: "",
    model: "gemini-2.5-flash",
    openaiBaseUrl: "https://api.openai.com/v1",
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Before the paint, so the page never shows Chinese under index.html's lang="en" (fonts and screen readers go by it).
  useLayoutEffect(() => {
    document.documentElement.lang = lang === "tc" ? "zh-HK" : "en";
  }, [lang]);

  const { search, cards, empty } = useCareers();
  const data: CareerDataset<ListedCard> = search.value ?? cards.value ?? empty;
  const loadingViews = useViews();
  const loadedViews = loadingViews.value;

  // The first page needs neither the other views nor the careers' texts. They are loaded as soon as it is left, so they
  // are there before the last question of the test.
  const leftFirstPage = view !== "quiz" || quiz.step > 0 || advisorOpen;
  const loadRest = useCallback(() => {
    quietly(views.load());
    quietly(careers.search.load());
  }, []);
  useEffect(() => {
    if (leftFirstPage) loadRest();
  }, [leftFirstPage, loadRest]);

  const aiResult = useMemo(
    () => (analysed && search.value ? analyzeStudent(search.value, analysed) : null),
    [analysed, search.value]
  );
  const resultState = stateOfResult(analysed, aiResult, search.state);

  const bySlug = useMemo(() => new Map(data.cards.map((c) => [c.slug, c])), [data.cards]);

  const toggleFlip = useCallback((slug: string) => {
    setFlippedSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }, []);

  const flipAllToggle = useCallback((slugs: string[], shouldFlip: boolean) => {
    setFlippedSlugs((prev) => {
      const next = new Set(prev);
      for (const s of slugs) {
        if (shouldFlip) next.add(s);
        else next.delete(s);
      }
      return next;
    });
  }, []);

  const toggleSave = useCallback((slug: string) => {
    setSavedSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }, []);

  const toggleCompare = useCallback((slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      const next = prev.length >= 3 ? [...prev.slice(1), slug] : [...prev, slug];
      return next;
    });
  }, []);

  const runAnalysis = () => {
    setAnalysed(quiz);
    setSortMode("match");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const applyPreset = (presetKey: keyof typeof DEMO_PRESETS) => {
    const p = DEMO_PRESETS[presetKey];
    if (!p) return;
    const activeMode = quiz.mode === "minip30" ? "minip30" : "adaptive18";
    const totalSteps = activeMode === "minip30" ? 7 : 5;
    const filled: QuizInput = {
      ...JSON.parse(JSON.stringify(p)),
      mode: activeMode,
      step: totalSteps,
    };
    setQuiz(filled);
    setAnalysed(filled);
    setSortMode("match");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const quickUpdateAndAnalyze = (nextQuiz: QuizInput) => {
    setQuiz(nextQuiz);
    setAnalysed(nextQuiz);
    setSortMode("match");
  };

  const switchToMiniIp = () => {
    setQuiz((prev) => ({
      ...prev,
      mode: "minip30",
      step: 1,
    }));
    setAnalysed(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const wipeSession = () => {
    setQuiz(createDefaultQuizInput(quiz.mode));
    setAnalysed(null);
    setFlippedSlugs(new Set());
    setSavedSlugs(new Set());
    setCompareSlugs([]);
    setChatMessages([]);
    setByok((prev) => ({ ...prev, apiKey: "" }));
    setSortMode("pay");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openAdvisor = (focusSlug: string | null = null) => {
    setAdvisorFocusSlug(focusSlug);
    setAdvisorOpen(true);
  };

  const detailCard = detailSlug ? bySlug.get(detailSlug) || null : null;
  const stepDetailCard = useCallback(
    (delta: -1 | 1) => {
      if (!detailSlug) return;
      const idx = data.cards.findIndex((c) => c.slug === detailSlug);
      if (idx < 0) return;
      const next = data.cards[(idx + delta + data.cards.length) % data.cards.length];
      setDetailSlug(next.slug);
    },
    [detailSlug, data.cards]
  );

  const advisorFocusCard = advisorFocusSlug ? bySlug.get(advisorFocusSlug) || null : null;
  const compareCards = compareSlugs
    .map((s) => bySlug.get(s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const tc = lang === "tc";

  // What the view on the screen still waits for: the result needs the careers' texts, the others only the careers.
  const viewLoad = together(view === "quiz" ? (analysed ? [loadingViews, search] : []) : [loadingViews, cards]);
  const isWaiting = viewLoad.state !== "ready";

  // The coach closes with Escape by itself; this is for its place while it is loading.
  useEscape(advisorOpen && !loadedViews, () => setAdvisorOpen(false));

  return (
    <>
      {/* CLEAN MINIMAL MOBILE-FIRST TOP BAR */}
      <header className="topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand brand-btn"
            onClick={() => setView("quiz")}
            aria-label={tc ? "返回首頁" : "Home"}
          >
            <div className="brand-mark" aria-hidden="true">
              <Compass size={18} />
            </div>
            <span className="brand-title">
              {tc ? "香港職涯探索卡" : "HK Career Quest"}
            </span>
          </button>

          <nav className="nav-tabs desktop-nav" aria-label="Primary sections">
            <button
              type="button"
              id="nav-quiz-btn"
              className={`nav-btn ${view === "quiz" ? "active" : ""}`}
              onClick={() => setView("quiz")}
            >
              {tc ? "人格測驗" : "Career Test"}
            </button>
            <button
              type="button"
              id="nav-cards-btn"
              className={`nav-btn ${view === "cards" ? "active" : ""}`}
              onClick={() => setView("cards")}
            >
              <Layers size={14} aria-hidden="true" />
              {tc ? `${data.meta.card_count} 卡庫` : `${data.meta.card_count} Cards`}
            </button>
            <button
              type="button"
              id="nav-compare-btn"
              className={`nav-btn ${view === "compare" ? "active" : ""}`}
              onClick={() => setView("compare")}
            >
              {tc ? "對比" : "Compare"}
              {compareSlugs.length > 0 ? (
                <span id="nav-compare-count" className="nav-count">
                  {compareSlugs.length}
                </span>
              ) : null}
            </button>
            <button
              type="button"
              id="nav-deck-btn"
              className={`nav-btn ${view === "deck" ? "active" : ""}`}
              onClick={() => setView("deck")}
            >
              {tc ? "收藏" : "My Deck"}
              {savedSlugs.size > 0 ? (
                <span id="nav-deck-count" className="nav-count">
                  {savedSlugs.size}
                </span>
              ) : null}
            </button>
          </nav>

          <div className="top-actions">
            <button
              type="button"
              id="topbar-advisor-btn"
              className="pill-btn desktop-only-btn"
              style={{ color: "var(--brand-primary)" }}
              onClick={() => openAdvisor(detailSlug)}
            >
              <Sparkles size={13} aria-hidden="true" />
              <span>{tc ? "AI 顧問" : "AI Coach"}</span>
            </button>
            <button
              type="button"
              id="topbar-lang-btn"
              className="pill-btn"
              onClick={() => setLang((l) => (l === "en" ? "tc" : "en"))}
            >
              {lang === "en" ? "繁中" : "EN"}
            </button>
            <button
              type="button"
              id="topbar-theme-btn"
              className="icon-pill-btn"
              aria-label={tc ? "切換深淺主題" : "Toggle theme"}
              title={tc ? "切換深淺主題" : "Toggle theme"}
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
            >
              {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
            </button>
            <button
              type="button"
              id="topbar-license-btn"
              className="icon-pill-btn"
              aria-label={tc ? "私隱與開源授權" : "Privacy & Open License"}
              title={tc ? "私隱與開源授權" : "Privacy & Open License"}
              onClick={() => setLicenseOpen(true)}
            >
              <Info size={15} />
            </button>
          </div>
        </div>
      </header>

      <main className="page-wrap">
        {view === "quiz" && !analysed && (
          <QuizCompass
            data={data}
            lang={lang}
            quiz={quiz}
            onChangeQuiz={setQuiz}
            onRunAnalysis={runAnalysis}
            onApplyPreset={applyPreset}
            onBrowseAllCards={() => setView("cards")}
          />
        )}

        {isWaiting && (
          <section className="load-page">
            <LoadNotice lang={lang} load={viewLoad} isResult={view === "quiz"} onRetry={loadRest} />
            {view === "quiz" && (
              <button type="button" id="load-back-btn" className="btn-text-link" onClick={() => setAnalysed(null)}>
                {tc ? "返回測驗" : "Back to the test"}
              </button>
            )}
          </section>
        )}

        {view === "quiz" && aiResult && loadedViews && (
          <loadedViews.QuizResult
            data={data}
            lang={lang}
            quiz={quiz}
            aiResult={aiResult}
            flippedSlugs={flippedSlugs}
            savedSlugs={savedSlugs}
            compareSlugs={compareSlugs}
            onQuickUpdateAndAnalyze={quickUpdateAndAnalyze}
            onWipeSession={wipeSession}
            onSwitchToMiniIp={switchToMiniIp}
            onToggleFlip={toggleFlip}
            onToggleSave={toggleSave}
            onToggleCompare={toggleCompare}
            onOpenDetail={(slug) => setDetailSlug(slug)}
            onOpenAdvisor={(slug) => openAdvisor(slug || null)}
            onBrowseRanked={() => {
              setSortMode("match");
              setView("cards");
            }}
          />
        )}

        {view === "cards" && !isWaiting && loadedViews && (
          <loadedViews.CardDeckGallery
            data={data}
            lang={lang}
            selectedElectives={quiz.electives}
            aiResult={aiResult}
            resultState={resultState}
            sortMode={sortMode}
            onChangeSort={setSortMode}
            flippedSlugs={flippedSlugs}
            savedSlugs={savedSlugs}
            compareSlugs={compareSlugs}
            onToggleFlip={toggleFlip}
            onFlipAllToggle={flipAllToggle}
            onToggleSave={toggleSave}
            onToggleCompare={toggleCompare}
            onOpenDetail={(slug) => setDetailSlug(slug)}
            onAskAi={(slug) => openAdvisor(slug)}
          />
        )}

        {view === "compare" && !isWaiting && loadedViews && (
          <loadedViews.CompareArena
            data={data}
            lang={lang}
            compareSlugs={compareSlugs}
            aiResult={aiResult}
            resultState={resultState}
            selectedElectives={quiz.electives}
            onToggleCompare={toggleCompare}
            onSetCompareSlugs={(slugs) => setCompareSlugs(slugs.slice(0, 3))}
            onGoCards={() => setView("cards")}
            onOpenDetail={(slug) => setDetailSlug(slug)}
            onAskAiCompare={() => openAdvisor(null)}
          />
        )}

        {view === "deck" && !isWaiting && loadedViews && (
          <loadedViews.SavedDeckView
            data={data}
            lang={lang}
            selectedElectives={quiz.electives}
            aiResult={aiResult}
            resultState={resultState}
            flippedSlugs={flippedSlugs}
            savedSlugs={savedSlugs}
            compareSlugs={compareSlugs}
            onToggleFlip={toggleFlip}
            onToggleSave={toggleSave}
            onToggleCompare={toggleCompare}
            onOpenDetail={(slug) => setDetailSlug(slug)}
            onAskAi={(slug) => openAdvisor(slug)}
            onClearDeck={() => setSavedSlugs(new Set())}
            onGoCards={() => setView("cards")}
          />
        )}
      </main>

      <footer className="site-footer">
        <span>MIT Code · O*NET 31.1 (CC BY 4.0) · HK C&amp;SD · DATA.GOV.HK</span>
        <span>{tc ? "零帳戶 · 僅於本機 RAM 運作" : "Zero accounts · 100% in-browser RAM"}</span>
      </footer>

      {/* NATIVE MOBILE APP BOTTOM TAB BAR */}
      <nav className="mobile-dock" aria-label="Mobile navigation">
        <button
          type="button"
          id="dock-quiz-btn"
          className={`dock-item ${view === "quiz" ? "active" : ""}`}
          onClick={() => setView("quiz")}
        >
          <Compass size={20} aria-hidden="true" />
          <span>{tc ? "測驗" : "Test"}</span>
        </button>
        <button
          type="button"
          id="dock-cards-btn"
          className={`dock-item ${view === "cards" ? "active" : ""}`}
          onClick={() => setView("cards")}
        >
          <Layers size={20} aria-hidden="true" />
          <span>{tc ? "923 卡庫" : "Cards"}</span>
        </button>
        <button
          type="button"
          id="dock-compare-btn"
          className={`dock-item ${view === "compare" ? "active" : ""}`}
          onClick={() => setView("compare")}
        >
          <span className="dock-icon-wrap">
            <Scale size={20} aria-hidden="true" />
            {compareSlugs.length > 0 ? <em className="dock-badge">{compareSlugs.length}</em> : null}
          </span>
          <span>{tc ? "對比" : "Compare"}</span>
        </button>
        <button
          type="button"
          id="dock-deck-btn"
          className={`dock-item ${view === "deck" ? "active" : ""}`}
          onClick={() => setView("deck")}
        >
          <span className="dock-icon-wrap">
            <Bookmark size={20} aria-hidden="true" />
            {savedSlugs.size > 0 ? <em className="dock-badge">{savedSlugs.size}</em> : null}
          </span>
          <span>{tc ? "收藏" : "Deck"}</span>
        </button>
        <button
          type="button"
          id="dock-ai-btn"
          className={`dock-item ${advisorOpen ? "active" : ""}`}
          onClick={() => openAdvisor(detailSlug)}
        >
          <Sparkles size={20} aria-hidden="true" />
          <span>{tc ? "AI 顧問" : "AI"}</span>
        </button>
      </nav>

      {loadedViews && (
        <loadedViews.CardDetailModal
          key={detailCard?.slug || "closed"}
          card={detailCard}
          data={data}
          lang={lang}
          selectedElectives={quiz.electives}
          isSaved={detailCard ? savedSlugs.has(detailCard.slug) : false}
          isCompared={detailCard ? compareSlugs.includes(detailCard.slug) : false}
          onClose={() => setDetailSlug(null)}
          onSelectSlug={(slug) => setDetailSlug(slug)}
          onStepCard={stepDetailCard}
          onToggleSave={toggleSave}
          onToggleCompare={toggleCompare}
          onAskAi={(slug) => {
            setDetailSlug(null);
            openAdvisor(slug);
          }}
        />
      )}

      <LicensePrivacyModal
        open={licenseOpen}
        lang={lang}
        onClose={() => setLicenseOpen(false)}
      />

      {loadedViews && (
        <loadedViews.ByokAdvisorDrawer
          open={advisorOpen}
          lang={lang}
          quiz={quiz}
          analysed={analysed}
          aiResult={aiResult}
          resultState={resultState}
          focusCard={advisorFocusCard}
          compareCards={compareCards}
          byok={byok}
          messages={chatMessages}
          onChangeByok={setByok}
          onAppendMessage={(msg) => setChatMessages((prev) => [...prev, msg])}
          onClearMessages={() => setChatMessages([])}
          onClose={() => setAdvisorOpen(false)}
        />
      )}
      {advisorOpen && !loadedViews && (
        <div className="drawer-backdrop" role="dialog" aria-modal="true" aria-label={tc ? "AI 顧問" : "AI Coach"}>
          <aside className="drawer-panel load-page">
            <LoadNotice lang={lang} load={loadingViews} onRetry={loadRest} />
            <button type="button" className="btn-text-link" onClick={() => setAdvisorOpen(false)}>
              {tc ? "關閉" : "Close"}
            </button>
          </aside>
        </div>
      )}
    </>
  );
}

export default App;
