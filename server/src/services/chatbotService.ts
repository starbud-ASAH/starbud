import { appConfig } from "../config/validateEnv";
import type { ChatbotEngineResponse } from "../types/chatbot";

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
  const serviceUrl = appConfig.chatbot.serviceUrl;
  if (!serviceUrl) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), appConfig.chatbot.timeoutMs);

  try {
    const response = await fetch(`${serviceUrl}/api/v1/chat`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(appConfig.chatbot.serviceToken
          ? { "x-chatbot-token": appConfig.chatbot.serviceToken }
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

    return {
      reply: data,
      suggestions: cleanSuggestions(data.suggested_questions),
    };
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
