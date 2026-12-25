import type { ByokConfig, ChatMessage, Lang } from "../types/career.ts";

export async function callByokAdvisor(
  config: ByokConfig,
  anonymizedContext: string,
  history: ChatMessage[],
  lang: Lang,
  signal?: AbortSignal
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

  const tc = lang === "tc";
  const failed = (status: number) => ({
    ok: false as const,
    error: tc
      ? `AI 服務未能處理請求（HTTP ${status}）。請檢查金鑰、模型及用量限制。`
      : `The AI service could not process the request (HTTP ${status}). Check the key, model and usage limits.`,
  });
  const empty = {
    ok: false as const,
    error: tc ? "AI 服務未有回覆，請稍後再試。" : "The AI service gave no answer. Please try again later.",
  };
  const options: RequestInit = {
    method: "POST", signal, credentials: "omit", referrerPolicy: "no-referrer",
    redirect: "error", cache: "no-store",
  };

  const systemPrompt = [
    "You are a practical Hong Kong career adviser. Tailor your advice to the given life stage.",
    "Use only the supplied information for factual claims. Distinguish group statistics from individual salaries.",
    "Report only the supplied figures with period, unit, population and source. Never equate government advertisements, pay groups or US ratings with local occupation salaries, demand or AI risk. If unknown, say so.",
    "Suggest a feasible next step. Do not invent admissions scores, employer openings or qualifications.",
    "Do not assign ranks or fit percentages. Never ask for identifiers such as a name, school, employer, phone number or HKID.",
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
        ...options,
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

      if (!resp.ok) return failed(resp.status);
      const body = (await resp.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };

      const text =
        body.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || "")
          .join("")
          .trim() || "";
      if (!text) return empty;
      return { ok: true, reply: text };
    }

    // OpenAI / OpenAI-Compatible endpoint
    const endpoint = new URL(config.openaiBaseUrl || "https://api.openai.com/v1");
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname);
    if ((endpoint.protocol !== "https:" && !(local && endpoint.protocol === "http:"))
      || endpoint.username || endpoint.password || endpoint.search || endpoint.hash) {
      return { ok: false, error: tc
        ? "請使用可信的 HTTPS 服務網址，並在金鑰欄輸入金鑰。"
        : "Use a trusted HTTPS service URL and enter the key in the key field." };
    }
    const base = endpoint.href.replace(/\/+$/, "");
    const model = (config.model || "gpt-4o-mini").trim();
    const resp = await fetch(`${base}/chat/completions`, {
      ...options,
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

    if (!resp.ok) return failed(resp.status);
    const body = (await resp.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const text = body.choices?.[0]?.message?.content?.trim() || "";
    if (!text) return empty;
    return { ok: true, reply: text };
  } catch {
    // Provider errors may include the request itself. Keep the transcript safe to share.
    return { ok: false, error: tc
      ? "無法連接 AI 服務，請檢查網絡及服務網址。"
      : "Could not reach the AI service. Check your connection and service URL." };
  }
}
