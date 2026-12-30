import { changeStage } from "./engine/pathways.ts";
import { CareerContext } from "./components/careerContext.ts";
import { entryCategory, entryFormat, entryParams, entryView, guideUrl, homeUrl, type GuideView } from "./utils/entry.ts";
import { REVEAL_PAGE, STORY_LENGTH } from "./utils/storyTitles.ts";
import type { DirectoryState } from "./components/InterestGuide.tsx";
import { creator, reprint } from "./utils/education.ts";
import { CardMotion, useArtBackground } from "./utils/useArtBackground.ts";
import { t } from "../lib/i18n";
import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  Bookmark,
  BookOpen,
  Compass,
  House,
  Info,
  Layers,
  UsersRound,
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
// Compact card backs can grow vertically to keep the text readable.
import "./components/quizJourney.css";
import "./components/textReflow.css";
import "./components/hongKong.css";
import { CardDeckGallery } from "./components/CardDeckGallery.tsx";
import { codeGallery, type GallerySnapshot } from "./components/galleryState.ts";
import { PortalBar } from "./components/PortalBar.tsx";
import { ResearchLink } from "./components/ResearchLink.tsx";
import { Entrance } from "./components/Entrance.tsx";
import { useReportSession } from "./components/reportSession.ts";
import { hasWork, leaveQuiz, pauseQuiz, quickStart } from "./utils/entrance.ts";
import type { RestoredProgress } from "./engine/progressFile.ts";
const ReadingRoom=lazy(()=>import("./components/ReadingRoom.tsx"));
const ResearchLibrary=lazy(()=>import("./components/ResearchLibrary.tsx").catch(()=>({
  default:({initialLang}:{initialLang:Lang})=><main className="load-page">
    <button type="button" className="pill-btn" onClick={()=>location.reload()}>{initialLang==="tc"?"重新載入研究資料庫":"Reload research library"}</button>
  </main>,
})));
type AppView = "home" | "quiz" | "cards" | "compare" | "deck" | GuideView;

const entry = entryParams(new URL(window.location.href));
const format = entryFormat(entry);
const sampleKey = entry.get("sample") || "";
const initialCategory = entryCategory(entry);
const initialView = entryView(entry, Boolean(sampleKey));
const fullEntry = initialView!=="home" && (initialView !== "cards" || entry.has("cards") || entry.has("hk"));
const requestedStage = entry.get("stage");
const stage = requestedStage === "university" || requestedStage === "adult" ? requestedStage : undefined;

function example(preset: Omit<QuizInput, "step">, mode: QuizInput["mode"], form?: QuizInput["form"]) {
  const filled: QuizInput = {
    ...structuredClone(preset), mode, step: 1,
  };
  return form ? changeStage(filled, form) : filled;
}

export function App() {
  const preferred = entry.get("lang");
  const lang = preferred === "en" || preferred === "tc" ? preferred : visitorLang();
  const section=entry.get("view");
  if(section==="learn" || section==="blog") return <Suspense fallback={<main className="load-page" role="status">
    {lang==="tc"?"載入文章…":"Loading articles…"}
  </main>}><ReadingRoom initialLang={lang} section={section}/></Suspense>;
  if(entry.get("view")==="references") return <Suspense fallback={<main className="load-page" role="status">
    {lang==="tc"?"載入研究資料庫…":"Loading research library…"}
  </main>}><ResearchLibrary initialLang={lang}/></Suspense>;
  return <QuestLoader lang={lang}/>;
}

function QuestLoader({lang}:{lang:Lang}) {
  const { cards, search, empty } = useCareers();
  const { extra, load, retry } = useFullLibrary(fullEntry);
  // The welcome screen uses the small built-in metadata. Even a failed
  // catalogue request must not block the explanation, language or stage.
  const data = search.value ?? cards.value ?? (initialView==="home" ? {...empty,cards:[]} : null);
  if (!data || (fullEntry && !extra)) return <main className="load-page">
    <LoadNotice lang={lang} load={fullEntry ? load : cards}
      onRetry={fullEntry ? retry : () => quietly(cards.load())} />
  </main>;
  return <Quest data={data} initialLang={lang} />;
}

function Quest({ data: DATA, initialLang }: { data: CareerDataset; initialLang: Lang }) {
  const { cards: initialCards } = useCareers();
  const [detailSlug, setDetailSlug] = useState<string | null>(() =>
    DATA.cards.find(card => card.id === Number(entry.get("hk")))?.slug ?? null);
  const [licenseOpen, setLicenseOpen] = useState(false);
  const [advisorOpen, setAdvisorOpen] = useState(false);
  const [view, showView] = useState<AppView>(initialView);
  const [profileCode, selectProfile] = useState(() => entry.get("profile")?.toUpperCase() || "");
  const directory = useRef<DirectoryState>({
    query:"", area:(initialCategory[0] as DirectoryState["area"]) || "all", category:initialCategory, scroll:0,
  });
  const needsModal = Boolean(detailSlug || licenseOpen || advisorOpen);
  const needsLibrary=view!=="cards" && view!=="home";
  const { extra: other, load, retry } = useFullLibrary(needsLibrary || needsModal);
  const sample = useMemo(() => {
    if (!other || !sampleKey) return null;
    return Object.hasOwn(other.DEMO_PRESETS, sampleKey)
      ? other.DEMO_PRESETS[sampleKey] : other.explorationSample(sampleKey);
  }, [other]);
  const initialHK = useMemo(() => DATA.cards.find(card => card.id === Number(entry.get("hk"))), [DATA]);
  const [lang, setLang] = useState<Lang>(initialLang);
  const [motion, setMotion] = useState(() => !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const reportSession=useReportSession();
  const gallery = useRef<GallerySnapshot | null>(null);
  useArtBackground();

  // Ephemeral RAM-only session state — zero disk persistence
  const [quiz, setQuiz] = useState<QuizInput>(() => sample
    ? example(sample, format, stage)
    : changeStage(entry.get("practice") === "1" && entry.get("view") === "quiz"
      ? {...createDefaultQuizInput(), step:1, practice:true}
      : createDefaultQuizInput(format), stage ?? "s45"));

  // Only section names belong in browser history. The report, answers,
  // active chapter and saved cards stay in this mounted React session.
  useEffect(() => {
    const restore = (event: PopStateEvent) => {
      const params = entryParams(new URL(window.location.href));
      const next = event.state?.questView ?? entryView(params, params.has("sample"));
      if (!["home", "quiz", "cards", "deck", "compare", "profiles", "characters", "riasec"].includes(next)) return;
      if (next === "profiles") selectProfile(params.get("profile")?.toUpperCase() || "");
      setDetailSlug(null);
      setAdvisorOpen(false);
      setLicenseOpen(false);
      if (next!=="quiz") {
        reportSession.read().leave?.();
        setQuiz(leaveQuiz);
      }
      showView(next);
    };
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    window.addEventListener("popstate", restore);
    return () => {
      history.scrollRestoration = previous;
      window.removeEventListener("popstate", restore);
    };
  }, [reportSession]);

  function setView(next: AppView, code?: string, filter?: DirectoryState["area"]) {
    if (next === view) return;
    if (view==="quiz") reportSession.read().leave?.();
    const current = new URL(window.location.href);
    if (next === "profiles" && code) selectProfile(code);
    if (next === "characters" && view !== "profiles") {
      directory.current = { query:"", area:filter ?? "all", scroll:0 };
    }
    const url = next === "home" ? homeUrl(current, lang)
      : next === "compare" || next === "deck" ? current : guideUrl(current, lang, next, code);
    if (next==="characters" && directory.current.category && url.protocol!=="file:") {
      url.searchParams.set("category",directory.current.category);
    }
    try {
      history.pushState({ questView: next }, "", url.href);
    } catch {
      // Restricted embedded browsers may disallow history writes.
    }
    showView(next);
  }

  const [storyPage, setStoryPage] = useState(() => {
    if (!sample) return 0;
    const chapter = entry.get("chapter");
    return chapter === "report" ? STORY_LENGTH : chapter === "profile" ? REVEAL_PAGE :
      chapter === "reflection" ? REVEAL_PAGE + 1 : 0;
  });
  const [isSample, setSample] = useState(Boolean(sample));
  // Never persist a learner's answers. Only request the browser's own
  // leave warning while there is actual work at risk in this tab.
  const protectAnswers = !isSample && hasWork(quiz);
  useEffect(() => {
    if (!protectAnswers) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue=true; };
    window.addEventListener("beforeunload",warn);
    return () => window.removeEventListener("beforeunload",warn);
  },[protectAnswers]);
  useLayoutEffect(() => {
    const top = view === "cards" ? gallery.current?.scroll ?? 0 : view === "characters" ? directory.current.scroll : 0;
    window.scrollTo({ top, behavior: "instant" });
  }, [view]);
  function setAiResult(result:AIAnalysisResult | null) {
    reportSession.reset();
    updateResult(result);
  }
  const [aiResult, updateResult] = useState<AIAnalysisResult | null>(() => sample && other ? other.analyzeStudent(DATA, quiz) : null);
  const comparisons = useMemo(() => aiResult && other ? other.reportComparisons(aiResult) : undefined, [aiResult, other]);
  // Browsing the report does not turn over the same card in the library.
  const [libraryFaces, setLibraryFaces] = useState<Set<string>>(() => new Set());
  const [reportFaces, setReportFaces] = useState<Set<string>>(() => new Set());
  const [flippedSlugs, setFlippedSlugs] = view === "quiz"
    ? [reportFaces, setReportFaces] as const : [libraryFaces, setLibraryFaces] as const;
  const [savedSlugs, setSavedSlugs] = useState<Set<string>>(() => new Set());
  const [{ slugs: compareSlugs, notice, attempt }, setComparison] = useState<{
    slugs: string[];
    notice?: "compareFull" | "comparePresetFull";
    attempt: number;
  }>({ slugs: [], attempt: 0 });
  useEffect(() => {
    if (!notice) return;
    const dismiss = () => setComparison(prev => ({ ...prev, notice: undefined }));
    const timer = window.setTimeout(dismiss, 6000);
    // Clear stale feedback before the next action, including keyboard-activated clicks.
    window.addEventListener("click", dismiss, true);
    window.addEventListener("cancel", dismiss, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("click", dismiss, true);
      window.removeEventListener("cancel", dismiss, true);
    };
  }, [notice, attempt]);
  const [previewOrder, setPreviewOrder] = useState<string[]>();
  const [wordsOnly, setWordsOnly] = useState(false);

  const [advisorCards, setAdvisorCards] = useState<CareerCard[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Only a copy that runs on its own uses these, and keeps them in memory only.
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

  // An empty group explicitly clears the list. A quick pick must fit as a whole.
  // Return success so the picker can keep a rejected search available for retry.
  const updateComparison = useCallback((choice: string | string[]) => {
    let next: string[];
    if (Array.isArray(choice)) {
      next = choice.length ? [...new Set([...compareSlugs, ...choice])] : [];
    } else {
      next = compareSlugs.includes(choice)
        ? compareSlugs.filter(slug => slug !== choice)
        : [...compareSlugs, choice];
    }
    if (next.length > 3) {
      setComparison(prev => ({
        slugs: prev.slugs, attempt: prev.attempt + 1,
        notice: Array.isArray(choice) ? "comparePresetFull" : "compareFull",
      }));
      return false;
    }
    setComparison({ slugs: next, attempt: 0 });
    return true;
  }, [compareSlugs]);

  const runAnalysis = (fullReport=false) => {
    if (!other) return;
    setSample(false);
    setStoryPage(fullReport===true ? STORY_LENGTH : 0);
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

  const resetTest = (start: boolean) => {
    const blank = changeStage(createDefaultQuizInput(quiz.mode), quiz.form);
    setQuiz(start ? quickStart(blank) : blank);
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
  const inCharacters = view === "characters" || view === "profiles";
  const compareNotice = notice && (
    <div key={attempt} role="alert" className="compare-notice">{t(locale, notice)}</div>
  );
  const focused = view === "quiz" && !aiResult && quiz.step > 0;
  const quizHelp = focused && quiz.mode!=="minip30";
  const homeLabel = tc ? "返回首頁" : "Home";
  const home=view==="home";
  const compactNavigation=home && !savedSlugs.size && !compareSlugs.length;
  const progress=home && !aiResult && (quiz.resumeAt || quiz.step) ? other?.checkpoint(quiz,lang) : undefined;
  const character=aiResult?.archetype;
  const summary=character && (character.chosen || character.options.length===1) && character.topCode.length===3
    ? {code:character.topCode,title:tc ? character.title_tc : character.title_en} : undefined;
  const inStory=!!aiResult && storyPage<STORY_LENGTH;
  function openQuiz() {
    if (home && !aiResult) setQuiz(quickStart(quiz));
    setView("quiz");
  }
  function restoreProgress({quiz:next,result}:RestoredProgress) {
    if (isSample || aiResult || quiz.step || quiz.resumeAt || hasWork(quiz)) return;
    setQuiz(next);
    setStoryPage(result ? STORY_LENGTH : 0);
    setAiResult(result);
    setView("quiz");
  }
  function launchFromHome() {
    // The explicit report action skips to the cover. The navigation
    // and sample shortcut always resume an unfinished story.
    if (aiResult && !isSample) {
      reportSession.remember({returnTo:undefined});
      setStoryPage(STORY_LENGTH);
    }
    openQuiz();
  }
  function startPersonal() {
    if (view==="quiz") {
      const url=guideUrl(new URL(location.href), lang, "quiz");
      try { history.replaceState({questView:"quiz"}, "", url.href); } catch { /* embedded */ }
    }
    resetTest(true);
    setView("quiz");
  }
  const startLabel = aiResult ? (tc ? "返回報告" : "Back to report") : t(locale, "exploreInterests");
  const guideLabel=tc?"霍蘭德代碼及 RIASEC 指南":"Holland codes and RIASEC guide";
  function browseCode(code:string) {
    gallery.current=codeGallery(code);
    setView("cards");
  }
  function goHome() {
    if (view==="quiz" && !aiResult) setQuiz(leaveQuiz);
    if (gallery.current) gallery.current.scroll = 0;
    if (view === "home") window.scrollTo({ top: 0, behavior: "instant" });
    else setView("home");
  }

  return (
    <CareerContext value={{ form: quiz.form, skillFocus: quiz.skillFocus, comparisons }}>
    <CardMotion value={motion}>
      {/* Not during the activity: its answers are only in memory, and leaving by accident would lose them. */}
      {!focused && <PortalBar lang={lang} />}
      {/* CLEAN MINIMAL MOBILE-FIRST TOP BAR */}
      <header className={"topbar"+(focused?" topbar-focus":home?" topbar-entry":"")} data-welcome={compactNavigation||undefined}>
        <div className="topbar-inner">
          <button
            type="button"
            id="app-home"
            className="brand brand-btn"
            onClick={goHome}
            aria-label={homeLabel}
          >
            <div className="brand-mark" aria-hidden="true">
              {view === "home" ? <Compass size={18} /> : <House size={18} />}
            </div>
            <span className="brand-title">
              {view === "home" ? (tc ? "香港職涯探索卡" : "HK Career Quest") : homeLabel}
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
              id="nav-characters-btn"
              aria-current={inCharacters ? "page" : undefined}
              className={`nav-btn ${inCharacters ? "active" : ""}`}
              onClick={() => setView("characters")}
            >
              <UsersRound size={16} aria-hidden="true" />
              {t(locale, "charactersTab")}
            </button>
            <button type="button" id="nav-riasec-btn" aria-label={guideLabel} title={guideLabel}
              aria-current={view==="riasec"?"page":undefined}
              className={"nav-btn"+(view==="riasec"?" active":"")} onClick={()=>setView("riasec")}>
              <BookOpen size={16} aria-hidden="true"/>RIASEC
            </button>
            <button
              type="button"
              id="nav-quiz-btn"
              aria-describedby={home && !isSample?"entry-privacy":undefined}
              aria-current={view === "quiz" ? "page" : undefined}
              className={`nav-btn ${view === "quiz" ? "active" : ""}`}
              onClick={openQuiz}
            >
              <Compass size={16} aria-hidden="true" />{inStory ? (isSample ? (tc?"示範故事":"Sample story") : (tc?"我的故事":"My story"))
                : aiResult ? isSample ? (tc?"示範報告":"Sample report") : (tc ? "我的報告" : "My report")
                : home ? progress ? (tc?"繼續測驗":"Resume quiz") : (tc?"開始測驗":"Start quiz") : t(locale, "exploreInterests")}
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
            {view==="quiz" && storyPage===STORY_LENGTH && aiResult && other
              ? <other.ReportContents lang={lang} sample={isSample}
                  pending={aiResult.archetype.options.length>1&&!aiResult.archetype.chosen}
                  hasCareers={!!comparisons?.picks.length} hasPlan={!!(aiResult.showMatches && comparisons?.picks.length)}/>
              : !focused && <ResearchLink lang={lang} header/>}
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
        {view==="home" && <Entrance lang={lang} quiz={quiz} onChange={setQuiz} hasResult={!!aiResult} isSample={isSample}
          onOwnQuiz={startPersonal} onStart={launchFromHome} progress={progress} result={summary} onRestore={restoreProgress}
          chapter={storyPage<STORY_LENGTH ? storyPage+1 : undefined}
          onJob={(slug,order)=>{setPreviewOrder(order);setDetailSlug(slug);}}
          onContinueStory={()=>{
            if (storyPage>=STORY_LENGTH) {
              reportSession.remember({returnTo:undefined});
              setStoryPage(0);
            }
            setView("quiz");
          }}
          onSettings={()=>{setQuiz(pauseQuiz);setView("quiz");}} onCards={()=>setView("cards")}
          onGuide={()=>setView("riasec")} onCharacters={area=>setView("characters",undefined,area)}
          onProfile={code=>setView("profiles",code)}/>}
        {needsLibrary && !other && <div className="load-page">
          <LoadNotice lang={lang} load={load} onRetry={retry} />
        </div>}
        {view === "profiles" && other && (
          <other.ProfileGallery key={profileCode} lang={lang} initialCode={profileCode} startLabel={startLabel}
            onStart={() => setView("quiz")} onGuide={setView}
            jobs={{cards:DATA.cards,electives:DATA.electives,selectedElectives:quiz.electives,
              savedSlugs,compareSlugs,onToggleSave:toggleSave,onToggleCompare:updateComparison,onAskAi:openAdvisor,
              onBrowse:browseCode,onCompare:()=>setView("compare"),
              onDetail:(slug,order)=>{setPreviewOrder(order); setDetailSlug(slug);}
            }}
            onSelectCode={code => {
              const url = guideUrl(new URL(window.location.href), lang, "profiles", code);
              try { history.replaceState({questView: "profiles"}, "", url.href); } catch { /* embedded */ }
            }} />
        )}
        {view === "riasec" && other && <other.InterestGuide lang={lang} startLabel={startLabel}
          onSelect={code=>setView("profiles",code)} onBrowse={browseCode}
          onArea={key=>setView("characters", undefined, key)} onStart={() => setView("quiz")} onGuide={setView}/>}
        {view === "characters" && other && <other.CharacterDirectory lang={lang} startLabel={startLabel}
          onStart={() => setView("quiz")} onGuide={setView} snapshot={directory} onSelect={code => setView("profiles",code)}/>}
        {view === "quiz" && other && (
          <other.QuizCompass
            onRestore={restoreProgress}
            onGuide={setView}
            reportSession={reportSession}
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
            onCompare={()=>{setView("compare");reportSession.remember({returnTo:"plan-heading"});}}
            onStartOwn={startPersonal}
            onQuickUpdateAndAnalyze={quickUpdateAndAnalyze}
            onTieChoice={code => {
              setAiResult(other.analyzeStudent(DATA, quiz, code));
              setReportFaces(new Set());
            }}
            onApplyPreset={applyPreset}
            onRestartTest={()=>resetTest(false)}
            onSwitchToMiniIp={switchToMiniIp}
            onToggleFlip={toggleFlip}
            onToggleSave={toggleSave}
            onToggleCompare={updateComparison}
            onOpenDetail={(slug, order) => {
              setPreviewOrder(order ?? (comparisons?.all.length ? comparisons.all : aiResult?.allScored)?.map(m => m.card.slug));
              setDetailSlug(slug);
            }}
            onOpenAdvisor={openAdvisor}
            onBrowseAllCards={() => setView("cards")}
          />
        )}

        {view==="cards" && !initialCards.value && <div className="load-page">
          <LoadNotice lang={lang} load={initialCards} onRetry={()=>quietly(initialCards.load())}/>
        </div>}
        {view === "cards" && initialCards.value && (
          <CardDeckGallery
            onGuide={() => setView("riasec")}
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
            onToggleCompare={updateComparison}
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
            onUpdateComparison={updateComparison}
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
            onToggleCompare={updateComparison}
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
          <span className="build-label">{tc ? "版本" : "Build"} · {import.meta.env.HKCQ_BUILD}</span>
        </div>
        {home && <button type="button" className="pill-btn entry-coach" onClick={()=>openAdvisor()} aria-haspopup="dialog">
          <Sparkles size={18} aria-hidden="true"/>{t(locale,"coachButton")}
        </button>}
        <button type="button" className="pill-btn" id="footer-licence-btn" onClick={() => setLicenseOpen(true)}>
          <Info size={15} aria-hidden="true" />
          {tc ? "下載教材及查看授權" : "Teaching materials and licences"}
        </button>
      </footer>

      {/* NATIVE MOBILE APP BOTTOM TAB BAR */}
      <nav className="mobile-dock" data-welcome={compactNavigation||undefined} aria-label={t(locale, "mobileNavigation")}>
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
          id="dock-characters-btn"
          aria-label={t(locale, "charactersTab")}
          aria-current={inCharacters ? "page" : undefined}
          className={`dock-item ${inCharacters ? "active" : ""}`}
          onClick={() => setView("characters")}
        >
          <UsersRound size={20} aria-hidden="true" />
          <span>{t(locale, "charactersShort")}</span>
        </button>
        <button type="button" id="dock-riasec-btn" aria-label={guideLabel} aria-current={view==="riasec"?"page":undefined}
          className={"dock-item"+(view==="riasec"?" active":"")} onClick={()=>setView("riasec")}>
          <BookOpen size={20} aria-hidden="true"/><span>RIASEC</span>
        </button>
        <button
          type="button"
          id="dock-quiz-btn"
          aria-describedby={home && !isSample?"entry-privacy":undefined}
          aria-current={view === "quiz" ? "page" : undefined}
          className={`dock-item ${view === "quiz" ? "active" : ""}`}
          onClick={openQuiz}
        >
          <Compass size={20} aria-hidden="true" />
          <span>{inStory && !isSample ? (tc?"故事":"Story") : aiResult ? isSample ? (tc?"示範":"Sample") : (tc ? "報告" : "Report")
            : home ? progress ? (tc?"繼續":"Resume") : (tc?"開始測驗":"Start quiz") : t(locale, "quizTab")}</span>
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

      {!detailCard && compareNotice}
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
        compareNotice={compareNotice}
        isCompared={detailCard ? compareSlugs.includes(detailCard.slug) : false}
        onClose={closeDetail}
        onSelectSlug={(slug) => setDetailSlug(slug)}
        onStepCard={stepDetailCard}
        onToggleSave={toggleSave}
        onToggleCompare={updateComparison}
        onAskAi={(slug) => {
          closeDetail();
          openAdvisor(slug);
        }}
      />

      <other.LicensePrivacyModal
        open={licenseOpen}
        quizHelp={quizHelp}
        individual={quiz.mode==="ratings"}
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
