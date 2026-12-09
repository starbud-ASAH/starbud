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

export interface ChatbotReply {
  jawaban: string;
  suggestions: string[];
  source: "ai" | "local";
  meta?: {
    route?: string;
    intent?: string;
    kategori?: string | null;
    score?: number;
    generationMode?: string;
    latencyMs?: number;
  };
}
