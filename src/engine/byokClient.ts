import type {
  AIAnalysisResult,
  ByokConfig,
  CareerCard,
  ChatMessage,
  DetailedCard,
  Lang,
  QuizInput,
} from "../types/career.ts";
import { RIASEC_KEYS } from "./aiEngine.ts";

/**
 * Constructs a strictly anonymized, PII-free Hong Kong career context block.
 * Displayed transparently to students before any optional BYOK request runs.
 */
export function buildAnonymizedContext(
  lang: Lang,
  quiz: QuizInput,
  aiResult: AIAnalysisResult | null,
  focusCard: DetailedCard | null,
  compareCards: CareerCard[]
): string {
  const lines: string[] = [
    "CONTEXT: Hong Kong Secondary Student Career & Life Planning (Anonymized, Zero PII).",
    `UI Language Preference: ${lang === "tc" ? "Traditional Chinese (繁體中文 - HK)" : "English"}`,
    `Student Stage: ${quiz.form.toUpperCase()} | Track Preference: ${quiz.track}`,
    `Selected HKDSE Electives (IDs): ${quiz.electives.length ? quiz.electives.join(", ") : "Undecided / None yet"}`,
  ];

  if (aiResult) {
    lines.push(
      `O*NET RIASEC Student Vector (0-100): ${RIASEC_KEYS.map((k) => `${k}:${aiResult.studentRiasec[k]}`).join(" ")}`,
      `Matched Archetype: ${aiResult.archetype.topCode} - ${aiResult.archetype.title_en}`,
      `Top 5 Career Matches: ${aiResult.topMatches
        .slice(0, 5)
        .map(
          (m) =>
            `${m.card.title_en} (${m.totalPct}%, C&SD HKD ${m.card.csd.med_hkd}/mo, 2028 ${m.card.lwb.annual_pct ?? 0}%/yr)`
        )
        .join("; ")}`
    );
    if (aiResult.detectedAvoidances.length > 0) {
      lines.push(
        `Topics Student Wants to Avoid: ${aiResult.detectedAvoidances.map((a) => a.en).join(", ")}`
      );
    }
  }

  if (focusCard) {
    lines.push(
      `Focused Card: ${focusCard.title_en} (${focusCard.title_tc}) | SOC ${focusCard.soc} | RIASEC ${focusCard.riasec_top3} | HKQF ${focusCard.hkqf} | 2028 Industry: ${focusCard.lwb.industry_en} (${focusCard.lwb.bal_2028_en}) | Alt Track: ${focusCard.alt_en}`
    );
  }

  if (compareCards.length > 0) {
    lines.push(
      `Comparing Cards: ${compareCards
        .map((c) => `${c.title_en} (QF${c.hkqf}, HKD ${c.csd.med_hkd}, ${c.ai_tier} AI resilience)`)
        .join(" vs ")}`
    );
  }

  return lines.join("\n");
}

export async function callByokAdvisor(
  config: ByokConfig,
  anonymizedContext: string,
  history: ChatMessage[],
  lang: Lang
): Promise<{ ok: true; reply: string } | { ok: false; error: string }> {
  const key = config.apiKey.trim();
  if (!key) {
    return {
      ok: false,
      error:
        lang === "tc"
          ? "請先輸入你的 API 金鑰（僅暫存於瀏覽器 RAM，重新整理或點擊清除即徹底刪除）。"
          : "Enter an API key first (kept in browser RAM only—never saved to disk or sent to our servers).",
    };
  }

  const systemPrompt = [
    "You are a warm, practical Hong Kong Secondary School Career & Life Planning Advisor.",
    "Ground advice strictly in the anonymized O*NET RIASEC, C&SD 2026, LWB 2028 manpower, and HKQF/HKDSE facts supplied below.",
    "Never invent fake JUPAS admission scores or specific JSxxxx programme codes; focus on realistic study areas, VTC/applied pathways, SLP portfolio projects, and actionable steps.",
    "Never ask the student for their name, school, phone number, HKID, or personal identifiers.",
    `Respond clearly and concisely in ${lang === "tc" ? "Traditional Chinese (繁體中文，香港用語)" : "English"}.`,
    "",
    anonymizedContext,
  ].join("\n");

  try {
    if (config.provider === "gemini") {
      const model = (config.model || "gemini-2.5-flash").trim();
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
      const contents = history.map((msg) => ({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }],
      }));

      const resp = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.65, maxOutputTokens: 900 },
        }),
      });

      const body = (await resp.json()) as {
        error?: { message?: string };
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };

      if (!resp.ok) {
        return {
          ok: false,
          error: body.error?.message || `Gemini API returned HTTP ${resp.status}`,
        };
      }
      const text =
        body.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || "")
          .join("")
          .trim() || "";
      if (!text) {
        return { ok: false, error: "Gemini API returned an empty response." };
      }
      return { ok: true, reply: text };
    }

    // OpenAI / OpenAI-Compatible endpoint
    const base = (config.openaiBaseUrl || "https://api.openai.com/v1").replace(/\/+$/, "");
    const model = (config.model || "gpt-4o-mini").trim();
    const resp = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.65,
        max_tokens: 900,
        messages: [
          { role: "system", content: systemPrompt },
          ...history.map((m) => ({ role: m.role, content: m.content })),
        ],
      }),
    });

    const body = (await resp.json()) as {
      error?: { message?: string };
      choices?: Array<{ message?: { content?: string } }>;
    };

    if (!resp.ok) {
      return {
        ok: false,
        error: body.error?.message || `API returned HTTP ${resp.status}`,
      };
    }
    const text = body.choices?.[0]?.message?.content?.trim() || "";
    if (!text) {
      return { ok: false, error: "API returned an empty response." };
    }
    return { ok: true, reply: text };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? `${err.message} (Check network/CORS or API endpoint settings)`
          : "Network request failed.",
    };
  }
}
