import { changeStage } from "./engine/pathways.ts";
import { CareerContext } from "./components/careerContext.ts";
import { entryView } from "./utils/entry.ts";
import { creator, reprint } from "./utils/education.ts";
import { CardMotion, useArtBackground } from "./utils/useArtBackground.ts";
import { t } from "../lib/i18n";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  Compass,
  Info,
  Layers,
  Columns2,
  Sparkles,
} from "lucide-react";
import { useCareers, quietly } from "./data/useCareers.ts";
import { visitorLang } from "./utils/lang.ts";
import { useFullLibrary } from "./components/useViews.ts";
import { LoadNotice } from "./components/LoadNotice.tsx";
import type {
  AIAnalysisResult,
  ByokConfig,
  CareerCard,
  CareerDataset,
  ChatMessage,
  Lang,
  QuizInput,
} from "./types/career.ts";
import { createDefaultQuizInput } from "./engine/quizDefaults.ts";
// Keep the shared header, card and dock metrics in the initial stylesheet.
// Opening the reverse or a report must never move the card's footer.
import "./components/quizJourney.css";
import "./components/hongKong.css";
import { CardDeckGallery, type GallerySnapshot } from "./components/CardDeckGallery.tsx";
type AppView = "quiz" | "cards" | "compare" | "deck" | "profiles";

const entry = new URLSearchParams(window.location.search);
const sampleKey = entry.get("sample") || "";
const fullEntry = Boolean(entryView(entry, Boolean(sampleKey)) !== "cards" || entry.has("cards") || entry.has("hk"));
const requestedStage = entry.get("stage");
const stage = requestedStage === "university" || requestedStage === "adult" ? requestedStage : undefined;

function example(preset: Omit<QuizInput, "step">, mode: QuizInput["mode"], form?: QuizInput["form"]) {
  const filled: QuizInput = {
    ...structuredClone(preset), mode, step: 1,
  };
  return form ? changeStage(filled, form) : filled;
}

export function App() {
  const { cards, search } = useCareers();
  const { extra, load, retry } = useFullLibrary(fullEntry);
  const preferred = entry.get("lang");
  const lang = preferred === "en" || preferred === "tc" ? preferred : visitorLang();
  const data = search.value ?? cards.value;
  if (!data || (fullEntry && !extra)) return <main className="load-page">
    <LoadNotice lang={lang} load={fullEntry ? load : cards}
      onRetry={fullEntry ? retry : () => quietly(cards.load())} />
  </main>;
  return <Quest data={data} initialLang={lang} />;
}

function Quest({ data: DATA, initialLang }: { data: CareerDataset; initialLang: Lang }) {
  const [detailSlug, setDetailSlug] = useState<string | null>(() =>
    DATA.cards.find(card => card.id === Number(entry.get("hk")))?.slug ?? null);
  const [licenseOpen, setLicenseOpen] = useState(false);
  const [advisorOpen, setAdvisorOpen] = useState(false);
  const [view, setView] = useState<AppView>(() => entryView(entry, Boolean(sampleKey)));
  const needsModal = Boolean(detailSlug || licenseOpen || advisorOpen);
  const { extra: other, load, retry } = useFullLibrary(view !== "cards" || needsModal);
  const sample = other && Object.hasOwn(other.DEMO_PRESETS, sampleKey) ? other.DEMO_PRESETS[sampleKey] : null;
  const initialHK = useMemo(() => DATA.cards.find(card => card.id === Number(entry.get("hk"))), [DATA]);
  const [lang, setLang] = useState<Lang>(initialLang);
  const [motion, setMotion] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const gallery = useRef<GallerySnapshot | null>(null);
  useArtBackground();

  // Ephemeral RAM-only session state — zero disk persistence
  const [quiz, setQuiz] = useState<QuizInput>(() => sample
    ? example(sample, "hybrid", stage)
    : changeStage(entry.get("practice") === "1" && entry.get("view") === "quiz"
      ? {...createDefaultQuizInput(), step:1, practice:true}
      : createDefaultQuizInput(), stage ?? "s45"));
  const [storyPage, setStoryPage] = useState(() => sample && entry.get("chapter") === "profile" ? 1 : 0);
  const [isSample, setSample] = useState(Boolean(sample));
  useLayoutEffect(() => {
    window.scrollTo({ top: view === "cards" ? gallery.current?.scroll ?? 0 : 0, behavior: "instant" });
  }, [view]);
  const [aiResult, setAiResult] = useState<AIAnalysisResult | null>(() => sample && other ? other.analyzeStudent(DATA, quiz) : null);
  // Browsing the report does not turn over the same card in the library.
  const [libraryFaces, setLibraryFaces] = useState<Set<string>>(() => new Set());
  const [reportFaces, setReportFaces] = useState<Set<string>>(() => new Set());
  const [flippedSlugs, setFlippedSlugs] = view === "quiz"
    ? [reportFaces, setReportFaces] as const : [libraryFaces, setLibraryFaces] as const;
  const [savedSlugs, setSavedSlugs] = useState<Set<string>>(() => new Set());
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [previewOrder, setPreviewOrder] = useState<string[]>();
  const [wordsOnly, setWordsOnly] = useState(false);

  // Standalone preview keeps provider settings in memory only.
  const [advisorCards, setAdvisorCards] = useState<CareerCard[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const [byok, setByok] = useState<ByokConfig>({
    mode: "offline",
    provider: "gemini",
    apiKey: "",
    model: "gemini-2.5-flash",
    openaiBaseUrl: "https://api.openai.com/v1",
  });
  useEffect(() => {
    document.documentElement.lang = lang === "tc" ? "zh-HK" : "en";
    document.title = lang === "tc" ? "香港職涯探索卡 · HK Career Quest" : "HK Career Quest · 香港職涯探索卡";
  }, [lang]);

  const bySlug = useMemo(
    () => new Map(DATA.cards.map((c) => [c.slug, c])),
    [DATA]
  );

  const toggleFlip = useCallback((slug: string) => {
    setFlippedSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }, [setFlippedSlugs]);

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
    if (!other) return;
    setSample(false);
    setStoryPage(0);
    setReportFaces(new Set());
    const res = other.analyzeStudent(DATA, quiz);
    setAiResult(res);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const applyPreset = (presetKey: string) => {
    if (!other || !Object.hasOwn(other.DEMO_PRESETS, presetKey)) return;
    const filled = example(other.DEMO_PRESETS[presetKey], quiz.mode, quiz.form);
    setStoryPage(0);
    setReportFaces(new Set());
    setSample(true);
    setQuiz(filled);
    setAiResult(other.analyzeStudent(DATA, filled));
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const quickUpdateAndAnalyze = (nextQuiz: QuizInput) => {
    if (!other) return;
    setQuiz(nextQuiz);
    const revised = other.analyzeStudent(DATA, nextQuiz);
    setAiResult(revised);
  };

  const switchToMiniIp = () => {
    setQuiz((prev) => ({
      ...prev,
      mode: "minip30",
      step: 1, editing: false, resumeAt: undefined,
      duelAnswers: {},
      riasecAnswers: {},
    }));
    setAiResult(null);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const restartTest = () => {
    setQuiz(changeStage(createDefaultQuizInput(quiz.mode), quiz.form));
    setStoryPage(0);
    setReportFaces(new Set());
    setSample(false);
    setAiResult(null);
    setChatMessages([]);
    setByok(prev => ({...prev, mode:"offline", apiKey:""}));
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const openAdvisor = (slug?: string) => {
    const card = slug && bySlug.get(slug);
    setAdvisorCards(card ? [card] : []);
    setAdvisorOpen(true);
  };

  const closeDetail = () => {
    setDetailSlug(null);
    setPreviewOrder(undefined);
  };

  const detailCard = detailSlug ? bySlug.get(detailSlug) || null : null;
  const stepDetailCard = useCallback(
    (delta: -1 | 1) => {
      if (!detailSlug) return;
      const previewIndex = previewOrder?.indexOf(detailSlug) ?? -1;
      if (previewOrder && previewIndex >= 0) {
        setDetailSlug(previewOrder[(previewIndex + delta + previewOrder.length) % previewOrder.length]);
        return;
      }
      const idx = DATA.cards.findIndex((c) => c.slug === detailSlug);
      if (idx < 0) return;
      const next = DATA.cards[(idx + delta + DATA.cards.length) % DATA.cards.length];
      setDetailSlug(next.slug);
    },
    [detailSlug, previewOrder, DATA]
  );

  const compareCards = compareSlugs
    .map((s) => bySlug.get(s))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const tc = lang === "tc";
  const locale = tc ? "zh-HK" : "en";
  const focused = view === "quiz" && !aiResult && quiz.step > 0;
  const quizHelp = focused && quiz.mode==="hybrid";

  return (
    <CareerContext value={quiz}>
    <CardMotion value={motion}>
      {/* CLEAN MINIMAL MOBILE-FIRST TOP BAR */}
      <header className={"topbar"+(focused?" topbar-focus":"")}>
        <div className="topbar-inner">
          <button
            type="button"
            className="brand brand-btn"
            onClick={() => {
              if (focused) {
                setQuiz({ ...quiz, step: 0, practice: false, resumeAt: quiz.practice ? undefined : quiz.step });
              }
              setView("cards");
            }}
            aria-label={t(locale, "openCards")}
          >
            <div className="brand-mark" aria-hidden="true">
              <Compass size={18} />
            </div>
            <span className="brand-title">
              {tc ? "香港職涯探索卡" : "HK Career Quest"}
            </span>
          </button>

          <nav className="nav-tabs desktop-nav" aria-label={tc ? "主要功能" : "Primary sections"}>
            <button
              type="button"
              id="nav-cards-btn"
              aria-current={view === "cards" ? "page" : undefined}
              className={`nav-btn ${view === "cards" ? "active" : ""}`}
              onClick={() => setView("cards")}
            >
              <Layers size={14} aria-hidden="true" />
              {t(locale, "libraryTab", { count: String(DATA.meta.card_count) })}
            </button>
            <button
              type="button"
              id="nav-quiz-btn"
              aria-current={view === "quiz" ? "page" : undefined}
              className={`nav-btn ${view === "quiz" ? "active" : ""}`}
              onClick={() => setView("quiz")}
            >
              <Compass size={16} aria-hidden="true" />{aiResult ? (tc ? "我的報告" : "My report") : t(locale, "exploreInterests")}
            </button>
            <button
              type="button"
              id="nav-compare-btn"
              aria-current={view === "compare" ? "page" : undefined}
              className={`nav-btn ${view === "compare" ? "active" : ""}`}
              onClick={() => setView("compare")}
            >
              <Columns2 size={16} aria-hidden="true" />{t(locale, "compare")}
              {compareSlugs.length > 0 ? (
                <span id="nav-compare-count" className="nav-count">
                  {compareSlugs.length}
                </span>
              ) : null}
            </button>
            <button
              type="button"
              id="nav-deck-btn"
              aria-current={view === "deck" ? "page" : undefined}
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
              className="pill-btn coach-launch"
              style={{ color: "var(--brand-primary)" }}
              aria-haspopup="dialog" aria-label={t(locale, "advisor")}
              onClick={() => openAdvisor()}
            >
              <Sparkles size={13} aria-hidden="true" />
              <span>{t(locale, "coachButton")}</span>
            </button>
            <button
              type="button"
              id="topbar-lang-btn"
              className="pill-btn"
              lang={tc ? "en" : "zh-HK"}
              title={tc ? "Switch to English" : "切換至繁體中文"}
              onClick={() => setLang((l) => (l === "en" ? "tc" : "en"))}
            >
              {lang === "en" ? "繁中" : "EN"}
            </button>
            <button
              type="button"
              id="topbar-license-btn"
              className="icon-pill-btn"
              aria-label={quizHelp ? (tc?"探索指引":"Activity help") : tc ? "教材、授權與私隱" : "Teaching materials, licences and privacy"}
              title={quizHelp ? (tc?"探索指引":"Activity help") : tc ? "教材、授權與私隱" : "Teaching materials, licences and privacy"}
              onClick={() => setLicenseOpen(true)}
            >
              <Info size={15} />
            </button>
          </div>
        </div>
      </header>

      <main id="main" data-words-only={quizHelp && wordsOnly || undefined} className={"page-wrap" + (view === "quiz" && !aiResult ? " journey-main" : "")}>
        {view !== "cards" && !other && <div className="load-page">
          <LoadNotice lang={lang} load={load} onRetry={retry} />
        </div>}
        {view === "profiles" && other && (
          <other.ProfileGallery lang={lang} initialCode={entry.get("profile")!.toUpperCase()}
            onStart={() => setView("quiz")} />
        )}
        {view === "quiz" && other && (
          <other.QuizCompass
            storyPage={storyPage}
            onStoryPage={setStoryPage}
            isSample={isSample}
            onEditAnswers={(at = 1) => {
              setAiResult(null);
              setSample(false);
              setQuiz({ ...quiz, step: at, editing: true, resumeAt: undefined });
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
            data={DATA}
            lang={lang}
            quiz={quiz}
            aiResult={aiResult}
            flippedSlugs={flippedSlugs}
            savedSlugs={savedSlugs}
            compareSlugs={compareSlugs}
            onChangeQuiz={setQuiz}
            onRunAnalysis={runAnalysis}
            onQuickUpdateAndAnalyze={quickUpdateAndAnalyze}
            onApplyPreset={applyPreset}
            onRestartTest={restartTest}
            onSwitchToMiniIp={switchToMiniIp}
            onToggleFlip={toggleFlip}
            onToggleSave={toggleSave}
            onToggleCompare={toggleCompare}
            onOpenDetail={(slug) => {
              setPreviewOrder(aiResult?.allScored.map(m => m.card.slug));
              setDetailSlug(slug);
            }}
            onOpenAdvisor={openAdvisor}
            onBrowseAllCards={() => setView("cards")}
          />
        )}

        {view === "cards" && (
          <CardDeckGallery
            data={DATA}
            snapshot={gallery}
            motion={motion}
            onMotion={setMotion}
            lang={lang}
            selectedElectives={quiz.electives}
            flippedSlugs={flippedSlugs}
            savedSlugs={savedSlugs}
            compareSlugs={compareSlugs}
            onToggleFlip={toggleFlip}
            onToggleSave={toggleSave}
            onToggleCompare={toggleCompare}
            onOpenDetail={(slug, order) => {
              setPreviewOrder(order);
              setDetailSlug(slug);
            }}
            onAskAi={(slug) => openAdvisor(slug)}
          />
        )}

        {view === "compare" && other && (
          <other.CompareArena
            data={DATA}
            lang={lang}
            compareSlugs={compareSlugs}
            selectedElectives={quiz.electives}
            onToggleCompare={toggleCompare}
            onSetCompareSlugs={(slugs) => setCompareSlugs(slugs.slice(0, 3))}
            onGoCards={() => setView("cards")}
            onOpenDetail={(slug) => setDetailSlug(slug)}
            onAskAiCompare={() => { setAdvisorCards(compareCards); setAdvisorOpen(true); }}
          />
        )}

        {view === "deck" && other && (
          <other.SavedDeckView
            data={DATA}
            lang={lang}
            selectedElectives={quiz.electives}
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
        <div>
          <strong>{creator[lang]}</strong>
          <span>{reprint[lang]}</span>
        </div>
        <button type="button" className="pill-btn" id="footer-licence-btn" onClick={() => setLicenseOpen(true)}>
          <Info size={15} aria-hidden="true" />
          {tc ? "下載教材及查看授權" : "Teaching materials and licences"}
        </button>
      </footer>

      {/* NATIVE MOBILE APP BOTTOM TAB BAR */}
      <nav className="mobile-dock" aria-label={t(locale, "mobileNavigation")}>
        <button
          type="button"
          id="dock-cards-btn"
          aria-current={view === "cards" ? "page" : undefined}
          className={`dock-item ${view === "cards" ? "active" : ""}`}
          onClick={() => setView("cards")}
        >
          <Layers size={20} aria-hidden="true" />
          <span>{t(locale, "cardsTab")}</span>
        </button>
        <button
          type="button"
          id="dock-quiz-btn"
          aria-current={view === "quiz" ? "page" : undefined}
          className={`dock-item ${view === "quiz" ? "active" : ""}`}
          onClick={() => setView("quiz")}
        >
          <Compass size={20} aria-hidden="true" />
          <span>{aiResult ? (tc ? "報告" : "Report") : t(locale, "quizTab")}</span>
        </button>
        <button
          type="button"
          id="dock-compare-btn"
          aria-current={view === "compare" ? "page" : undefined}
          className={`dock-item ${view === "compare" ? "active" : ""}`}
          onClick={() => setView("compare")}
        >
          <span className="dock-icon-wrap">
            <Columns2 size={20} aria-hidden="true" />
            {compareSlugs.length > 0 ? <em className="dock-badge">{compareSlugs.length}</em> : null}
          </span>
          <span>{tc ? "對比" : "Compare"}</span>
        </button>
        <button
          type="button"
          id="dock-deck-btn"
          aria-current={view === "deck" ? "page" : undefined}
          className={`dock-item ${view === "deck" ? "active" : ""}`}
          onClick={() => setView("deck")}
        >
          <span className="dock-icon-wrap">
            <Bookmark size={20} aria-hidden="true" />
            {savedSlugs.size > 0 ? <em className="dock-badge">{savedSlugs.size}</em> : null}
          </span>
          <span>{tc ? "收藏" : "Saved"}</span>
        </button>
      </nav>

      {needsModal && !other && <div className="modal-backdrop" role="dialog" aria-modal="true">
        <div className="modal-sheet detail-loading">
          <button type="button" className="pill-btn" onClick={() => {
            closeDetail();
            setLicenseOpen(false);
            setAdvisorOpen(false);
          }}>{tc ? "關閉" : "Close"}</button>
          <LoadNotice lang={lang} load={load} onRetry={retry} />
        </div>
      </div>}
      {other && <>
      <other.CardDetailModal
        key={detailCard ? "open" : "closed"}
        initialHK={initialHK === detailCard}
        card={detailCard}
        data={DATA}
        lang={lang}
        selectedElectives={quiz.electives}
        isSaved={detailCard ? savedSlugs.has(detailCard.slug) : false}
        isCompared={detailCard ? compareSlugs.includes(detailCard.slug) : false}
        onClose={closeDetail}
        onSelectSlug={(slug) => setDetailSlug(slug)}
        onStepCard={stepDetailCard}
        onToggleSave={toggleSave}
        onToggleCompare={toggleCompare}
        onAskAi={(slug) => {
          closeDetail();
          openAdvisor(slug);
        }}
      />

      <other.LicensePrivacyModal
        open={licenseOpen}
        quizHelp={quizHelp}
        wordsOnly={wordsOnly}
        setWordsOnly={setWordsOnly}
        lang={lang}
        onClose={() => setLicenseOpen(false)}
      />

      <other.ByokAdvisorDrawer
        open={advisorOpen}
        lang={lang}
        quiz={quiz}
        aiResult={aiResult}
        cards={DATA.cards}
        initialCards={advisorCards}
        compareCards={compareCards}
        byok={byok}
        onChangeByok={setByok}
        messages={chatMessages}
        onAppendMessage={(msg) => setChatMessages((prev) => [...prev, msg])}
        onClearMessages={() => setChatMessages([])}
        onClose={() => setAdvisorOpen(false)}
      />
      </>}
    </CardMotion>
    </CareerContext>
  );
}

export default App;
