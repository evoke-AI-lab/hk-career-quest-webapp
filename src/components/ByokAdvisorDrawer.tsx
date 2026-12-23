import { useEffect, useRef, useState } from "react";
import { Check, Copy, Eraser, Eye, KeyRound, Send, Sparkles, X } from "lucide-react";
import type {
  AIAnalysisResult,
  ByokConfig,
  CareerCard,
  ChatMessage,
  Lang,
  QuizInput,
} from "../types/career.ts";
import { together } from "../data/part.ts";
import { quietly, useCareers, useDetails } from "../data/useCareers.ts";
import { advisorTargets, type OfflineAdvisorTopic } from "../engine/aiEngine.ts";
import { buildAnonymizedContext, callByokAdvisor } from "../engine/byokClient.ts";
import { contextToSend, offlineAnswer, type CoachQuestion } from "../engine/coach.ts";
import { isAwaited, type ResultState } from "../engine/testResult.ts";
import { useEscape } from "../utils/useEscape.ts";
import { useVisibleArea } from "../utils/useVisibleArea.ts";
import { LoadNotice } from "./LoadNotice.tsx";

interface ByokAdvisorDrawerProps {
  open: boolean;
  lang: Lang;
  quiz: QuizInput;
  /** The answers of the finished test, or null when no test was done. */
  analysed: QuizInput | null;
  aiResult: AIAnalysisResult | null;
  resultState: ResultState;
  focusCard: CareerCard | null;
  compareCards: CareerCard[];
  byok: ByokConfig;
  messages: ChatMessage[];
  onChangeByok: (next: ByokConfig) => void;
  onAppendMessage: (msg: ChatMessage) => void;
  onClearMessages: () => void;
  onClose: () => void;
}

export function ByokAdvisorDrawer({
  open,
  lang,
  quiz,
  analysed,
  aiResult,
  resultState,
  focusCard,
  compareCards,
  byok,
  messages,
  onChangeByok,
  onAppendMessage,
  onClearMessages,
  onClose,
}: ByokAdvisorDrawerProps) {
  const [inputText, setInputText] = useState("");
  const [busy, setBusy] = useState<"loading" | "asking" | null>(null);
  const [showPayload, setShowPayload] = useState(false);
  const [copiedCtx, setCopiedCtx] = useState(false);
  // A question that got no answer because something it needs could not be loaded.
  const [unanswered, setUnanswered] = useState<{ question: CoachQuestion; failures: number } | null>(null);

  const careers = useCareers();
  const isOffline = byok.mode === "offline";
  // Loaded while the visitor picks a question
  useDetails(open && isOffline ? advisorTargets({ aiResult, focusCard, compareCards }) : []);
  const focus = useDetails(open && focusCard ? [focusCard] : []);

  useEscape(open, onClose);
  const area = useVisibleArea(open);

  // A new question goes to the top, so that its answer has the whole panel.
  const head = useRef<HTMLDivElement>(null);
  const lastQuestion = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const question = lastQuestion.current;
    if (!question || !head.current) return;
    // Below the head, which stays in place and is higher when the career in it has a long name
    question.style.scrollMarginTop = `${head.current.offsetHeight + 10}px`;
    question.scrollIntoView({ block: "start" });
  }, [open, messages.length]);

  if (!open) return null;

  // Exactly what would be sent. Null until the result of the test and the details of the career in it are there.
  const anonymizedCtx =
    focus.detailed && !isAwaited(resultState)
      ? buildAnonymizedContext(lang, quiz, aiResult, focus.detailed[0] ?? null, compareCards)
      : null;

  const ask = (topic: OfflineAdvisorTopic, promptText: string) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: promptText,
    };
    onAppendMessage(userMsg);
    setUnanswered(null);
    return answer({ topic, history: [...messages, userMsg], quiz, analysed, focusCard, compareCards });
  };

  const answer = async (question: CoachQuestion, failures = 0) => {
    let text: string;
    setBusy("loading");
    try {
      text = await (isOffline ? offlineAnswer : contextToSend)(careers, question, lang);
    } catch {
      setUnanswered({ question, failures: failures + 1 });
      return;
    } finally {
      setBusy(null);
    }
    setUnanswered(null);

    if (isOffline) {
      onAppendMessage({
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        content: text,
        sourceLabel: lang === "tc" ? "本機離線 AI 教練" : "Offline On-Device Coach",
      });
      return;
    }

    setBusy("asking");
    const res = await callByokAdvisor(byok, text, question.history, lang);
    setBusy(null);

    if (res.ok) {
      onAppendMessage({
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        content: res.reply,
        sourceLabel: `${byok.provider === "gemini" ? "Gemini Direct" : "OpenAI Direct"} (${byok.model})`,
      });
    } else {
      onAppendMessage({
        id: `e-${Date.now() + 1}`,
        role: "assistant",
        content: `[BYOK] ${res.error}`,
        sourceLabel: lang === "tc" ? "連線提示" : "BYOK Notice",
      });
    }
  };

  const quickChips: Array<[OfflineAdvisorTopic, string, string]> = [
    [
      "compare",
      "Compare Top / Focus Careers",
      "對比分析這幾個職業的 2028 前景與薪酬",
    ],
    [
      "portfolio",
      "My S4–S6 Portfolio Plan",
      "為我設計中四至中六作品集及活動建議",
    ],
    [
      "backup",
      "VTC / Applied Backup Track",
      "介紹相關 VTC 高級文憑及多元銜接路徑",
    ],
    [
      "aiproof",
      "AI-Resilient Skills Now",
      "這條路在 AI 時代要加強哪些核心能力？",
    ],
  ];

  const copyPayload = () => {
    if (anonymizedCtx !== null && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(anonymizedCtx).then(() => {
        setCopiedCtx(true);
        setTimeout(() => setCopiedCtx(false), 2200);
      });
    }
  };

  const lastQuestionId = messages.findLast((msg) => msg.role === "user")?.id;
  // Not when the conversation it belongs to was cleared
  const openQuestion = unanswered && messages.includes(unanswered.question.history.at(-1)!) ? unanswered : null;

  return (
    <div
      ref={area}
      id="byok-advisor-drawer"
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer-panel">
        <div ref={head} className="drawer-head">
          <div>
            <h3
              id="drawer-title"
              style={{ margin: 0, fontSize: "1.02rem", display: "flex", alignItems: "center", gap: 6 }}
            >
              <Sparkles size={16} style={{ color: "var(--brand-primary)" }} />
              {lang === "tc" ? "混合私隱 AI 生涯顧問" : "Hybrid Private AI Advisor"}
            </h3>
            <span style={{ fontSize: "0.73rem", color: "var(--text-secondary)" }}>
              {focusCard
                ? lang === "tc"
                  ? `聚焦卡牌：${focusCard.title_tc}`
                  : `Focused Card: ${focusCard.title_en}`
                : lang === "tc"
                ? "零伺服器儲存 • 離線預設 + 可選直連自攜金鑰"
                : "Zero Server • Offline Default + Optional Direct BYOK"}
            </span>
          </div>
          <button type="button" id="drawer-close-btn" className="pill-btn" onClick={onClose}>
            <X size={15} />
          </button>
        </div>

        <div className="drawer-config">
          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              id="advisor-mode-offline"
              className={`filter-chip ${byok.mode === "offline" ? "active" : ""}`}
              onClick={() => onChangeByok({ ...byok, mode: "offline" })}
            >
              {lang === "tc" ? "離線即時教練 (免金鑰)" : "Offline Coach (No Key)"}
            </button>
            <button
              type="button"
              id="advisor-mode-byok"
              className={`filter-chip ${byok.mode === "byok" ? "active" : ""}`}
              onClick={() => onChangeByok({ ...byok, mode: "byok" })}
            >
              <KeyRound size={12} />
              {lang === "tc" ? "自攜金鑰 BYOK 直連" : "Live BYOK AI"}
            </button>
          </div>

          {byok.mode === "byok" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 7, marginTop: 4 }}>
              <div className="byok-model-row">
                <select
                  id="byok-provider-select"
                  className="select-box"
                  value={byok.provider}
                  onChange={(e) => {
                    const p = e.target.value as "gemini" | "openai";
                    onChangeByok({
                      ...byok,
                      provider: p,
                      model: p === "gemini" ? "gemini-2.5-flash" : "gpt-4o-mini",
                    });
                  }}
                >
                  <option value="gemini">Google Gemini Direct</option>
                  <option value="openai">OpenAI / Compatible</option>
                </select>
                <input
                  id="byok-model-input"
                  className="input-box"
                  value={byok.model}
                  onChange={(e) => onChangeByok({ ...byok, model: e.target.value })}
                  placeholder="Model ID"
                />
              </div>

              {byok.provider === "openai" && (
                <input
                  id="byok-baseurl-input"
                  className="input-box"
                  value={byok.openaiBaseUrl}
                  onChange={(e) => onChangeByok({ ...byok, openaiBaseUrl: e.target.value })}
                  placeholder="https://api.openai.com/v1"
                />
              )}

              <div style={{ display: "flex", gap: 6 }}>
                <input
                  id="byok-key-input"
                  type="password"
                  autoComplete="off"
                  className="input-box"
                  value={byok.apiKey}
                  onChange={(e) => onChangeByok({ ...byok, apiKey: e.target.value })}
                  placeholder={
                    lang === "tc"
                      ? "API Key（僅存於 RAM，絕不儲存）"
                      : "API key (RAM only, never saved)"
                  }
                />
                {byok.apiKey && (
                  <button
                    type="button"
                    id="byok-clear-key-btn"
                    className="btn-danger-ghost"
                    onClick={() => onChangeByok({ ...byok, apiKey: "" })}
                  >
                    {lang === "tc" ? "清鑰" : "Clear"}
                  </button>
                )}
              </div>
            </div>
          )}

          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              id="advisor-inspect-payload-btn"
              className="pill-btn"
              onClick={() => setShowPayload((s) => !s)}
            >
              <Eye size={12} />
              {showPayload
                ? lang === "tc"
                  ? "收起傳送內容"
                  : "Hide Payload Preview"
                : lang === "tc"
                ? "檢視匿名傳送內容 (0 PII)"
                : "Inspect Anonymized Context"}
            </button>
            <button
              type="button"
              className="pill-btn"
              disabled={anonymizedCtx === null}
              onClick={copyPayload}
            >
              {copiedCtx ? <Check size={12} /> : <Copy size={12} />}
              {copiedCtx ? (lang === "tc" ? "已複製" : "Copied") : lang === "tc" ? "複製情境" : "Copy Context"}
            </button>
            {messages.length > 0 && (
              <button type="button" className="pill-btn" onClick={onClearMessages}>
                <Eraser size={12} />
                {lang === "tc" ? "清空對話" : "Clear Chat"}
              </button>
            )}
          </div>

          {showPayload && anonymizedCtx === null && (
            <LoadNotice
              lang={lang}
              load={together(isAwaited(resultState) ? [careers.search, focus.load] : [focus.load])}
              isResult={isAwaited(resultState)}
              onRetry={() => {
                focus.retry();
                quietly(careers.search.load());
              }}
            />
          )}
          {showPayload && anonymizedCtx !== null && (
            <pre
              className="tnum"
              style={{
                margin: 0,
                padding: 9,
                borderRadius: 8,
                background: "var(--bg-canvas)",
                border: "1px solid var(--border-subtle)",
                fontSize: "0.71rem",
                whiteSpace: "pre-wrap",
                maxHeight: 150,
                overflowY: "auto",
              }}
            >
              {anonymizedCtx}
            </pre>
          )}
        </div>

        <div className="drawer-messages">
          {messages.length === 0 ? (
            <div style={{ fontSize: "0.84rem", color: "var(--text-secondary)", lineHeight: 1.55 }}>
              {lang === "tc"
                ? "選擇下方快捷提問即時取得本機顧問分析，或輸入你自己的升學／選科問題："
                : "Pick a quick prompt below for instant structured Hong Kong advice, or type your own question:"}
            </div>
          ) : null}

          {messages.map((msg) => (
            <div
              key={msg.id}
              ref={msg.id === lastQuestionId ? lastQuestion : undefined}
              className={`chat-msg ${msg.role}`}
            >
              {msg.sourceLabel ? <span className="chat-meta">{msg.sourceLabel}</span> : null}
              {msg.content}
            </div>
          ))}

          {busy && !openQuestion ? (
            <div className="chat-msg assistant">
              {busy === "loading"
                ? lang === "tc"
                  ? "載入中…"
                  : "Loading…"
                : lang === "tc"
                ? "正在安全連線運算回覆..."
                : "Contacting your configured AI directly..."}
            </div>
          ) : null}
          {openQuestion ? (
            <LoadNotice
              lang={lang}
              load={{ state: busy ? "loading" : "failed", failures: openQuestion.failures }}
              onRetry={() => void answer(openQuestion.question, openQuestion.failures)}
            />
          ) : null}
        </div>

        <div className="drawer-compose">
          <div className="chip-row">
            {quickChips.map(([topic, enLbl, tcLbl]) => {
              const txt = lang === "tc" ? tcLbl : enLbl;
              return (
                <button
                  key={topic}
                  type="button"
                  id={`advisor-quick-${topic}`}
                  className="filter-chip"
                  disabled={busy !== null}
                  onClick={() => void ask(topic, txt)}
                >
                  {txt}
                </button>
              );
            })}
          </div>

          <form
            className="drawer-question"
            onSubmit={(e) => {
              e.preventDefault();
              const q = inputText.trim();
              if (!q || busy) return;
              setInputText("");
              void ask("custom", q);
            }}
          >
            <input
              id="advisor-chat-input"
              className="input-box"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                lang === "tc"
                  ? "輸入你的問題"
                  : "Ask your question"
              }
            />
            <button
              type="submit"
              id="advisor-send-btn"
              className="btn-primary"
              disabled={busy !== null || !inputText.trim()}
              aria-label="Send message"
            >
              <Send size={15} />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
