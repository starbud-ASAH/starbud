import "server-only";
import { serverEnv } from "./env";

export interface ChatbotEngineResponse {
  status?: string;
  route?: string;
  intent?: string;
  kategori?: string | null;
  skor_kemiripan?: number;
  jawaban?: string;
  suggested_questions?: string[];
  generation_mode?: string;
  latency_ms?: number;
  sentiment?: unknown;
}

function cleanSuggestions(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 5);
}

export async function requestChatbotReply(
  question: string,
): Promise<{ reply: ChatbotEngineResponse; suggestions: string[] } | null> {
  const serviceUrl = serverEnv.chatbot.serviceUrl;
  if (!serviceUrl) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), serverEnv.chatbot.timeoutMs);

  try {
    const response = await fetch(`${serviceUrl}/api/v1/chat`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(serverEnv.chatbot.serviceToken
          ? { "x-chatbot-token": serverEnv.chatbot.serviceToken }
          : {}),
      },
      body: JSON.stringify({ pertanyaan: question }),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.warn(`[chatbot] layanan AI membalas status ${response.status}.`);
      return null;
    }

    const data = (await response.json()) as ChatbotEngineResponse;
    if (!data || typeof data.jawaban !== "string" || !data.jawaban.trim()) {
      console.warn("[chatbot] respons layanan AI tidak memiliki jawaban.");
      return null;
    }

    return { reply: data, suggestions: cleanSuggestions(data.suggested_questions) };
  } catch (error) {
    const reason =
      error instanceof Error && error.name === "AbortError"
        ? "timeout"
        : "tidak dapat dihubungi";
    console.warn(`[chatbot] layanan AI ${reason}; memakai fallback lokal.`);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}
