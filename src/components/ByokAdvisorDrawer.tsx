import { useEffect, useState } from "react";
import { Check, Copy, Eraser, Eye, KeyRound, Send, Sparkles, X } from "lucide-react";
import type {
  AIAnalysisResult,
  ByokConfig,
  CareerCard,
  ChatMessage,
  Lang,
  QuizInput,
} from "../types/career.ts";
import { careers, useDetails } from "../data/useCareers.ts";
import {
  advisorTargets,
  generateLocalAdvisorReply,
  type OfflineAdvisorTopic,
} from "../engine/aiEngine.ts";
import { buildAnonymizedContext, callByokAdvisor } from "../engine/byokClient.ts";
import { LoadNotice } from "./LoadNotice.tsx";

interface ByokAdvisorDrawerProps {
  open: boolean;
  lang: Lang;
  quiz: QuizInput;
  aiResult: AIAnalysisResult | null;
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
  aiResult,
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
  const [loading, setLoading] = useState(false);
  const [showPayload, setShowPayload] = useState(false);
  const [copiedCtx, setCopiedCtx] = useState(false);
  // A question that got no answer because the careers it is about could not be loaded.
  const [unanswered, setUnanswered] = useState<{ topic: OfflineAdvisorTopic; history: ChatMessage[] } | null>(null);

  const targets = advisorTargets({ aiResult, focusCard, compareCards });
  useDetails(open ? targets : []); // loaded while the visitor picks a question
  const focus = useDetails(open && focusCard ? [focusCard] : []);

  useEffect(() => {
    if (!open) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  // Exactly what would be sent. Null until the details of the career in it are there.
  const anonymizedCtx =
    focus.detailed && buildAnonymizedContext(lang, quiz, aiResult, focus.detailed[0] ?? null, compareCards);

  const runTopicOrQuestion = (topic: OfflineAdvisorTopic, promptText: string) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: promptText,
    };
    onAppendMessage(userMsg);
    setUnanswered(null);
    return answer(topic, [...messages, userMsg]);
  };

  const answer = async (topic: OfflineAdvisorTopic, history: ChatMessage[]) => {
    let about = careers.withDetails(targets);
    let context = anonymizedCtx;
    if (!about || context === null) {
      setLoading(true);
      try {
        about = await careers.loadDetails(targets);
        const [focused = null] = await careers.loadDetails(focusCard ? [focusCard] : []);
        context = buildAnonymizedContext(lang, quiz, aiResult, focused, compareCards);
      } catch {
        setUnanswered({ topic, history });
        return;
      } finally {
        setLoading(false);
      }
      setUnanswered(null);
    }

    if (byok.mode === "offline") {
      onAppendMessage({
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        content: generateLocalAdvisorReply(lang, topic, about, history.at(-1)?.content),
        sourceLabel: lang === "tc" ? "本機離線 AI 教練" : "Offline On-Device Coach",
      });
      return;
    }

    setLoading(true);
    const res = await callByokAdvisor(byok, context, history, lang);
    setLoading(false);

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

  return (
    <div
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
        <div className="drawer-head">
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
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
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
                      ? "輸入你的 API Key（僅存於 RAM，絕不上傳本公司伺服器）"
                      : "Paste your API key (RAM only—never saved)"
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
            <button type="button" className="pill-btn" onClick={copyPayload}>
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
            <LoadNotice lang={lang} state={focus.state} onRetry={focus.retry} />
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
            <div key={msg.id} className={`chat-msg ${msg.role}`}>
              {msg.sourceLabel ? <span className="chat-meta">{msg.sourceLabel}</span> : null}
              {msg.content}
            </div>
          ))}

          {loading && !unanswered ? (
            <div className="chat-msg assistant">
              {byok.mode === "offline"
                ? lang === "tc"
                  ? "載入中…"
                  : "Loading…"
                : lang === "tc"
                ? "正在安全連線運算回覆..."
                : "Contacting your configured AI directly..."}
            </div>
          ) : null}
          {unanswered ? (
            <LoadNotice
              lang={lang}
              state={loading ? "loading" : "failed"}
              onRetry={() => void answer(unanswered.topic, unanswered.history)}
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
                  disabled={loading}
                  onClick={() => void runTopicOrQuestion(topic, txt)}
                >
                  {txt}
                </button>
              );
            })}
          </div>

          <form
            style={{ display: "flex", gap: 7 }}
            onSubmit={(e) => {
              e.preventDefault();
              const q = inputText.trim();
              if (!q || loading) return;
              setInputText("");
              void runTopicOrQuestion("custom", q);
            }}
          >
            <input
              id="advisor-chat-input"
              className="input-box"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                lang === "tc"
                  ? "問問 AI 任何選科、VTC 或行業發展問題..."
                  : "Ask about electives, VTC pathways, or HK 2028..."
              }
            />
            <button
              type="submit"
              id="advisor-send-btn"
              className="btn-primary"
              disabled={loading || !inputText.trim()}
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
