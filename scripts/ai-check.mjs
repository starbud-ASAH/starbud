import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const serviceDir = path.join(root, "ai-service");

const artifacts = [
  "models/intent_pipeline.pkl",
  "models/sentiment_pipeline.pkl",
  "models/rag_tfidf.pkl",
  "models/faiss_index.bin",
  "models/rag_chunks.json",
  "data/processed/knowledge_base.json",
];

let missing = 0;

for (const relative of artifacts) {
  const file = path.join(serviceDir, relative);
  if (!existsSync(file)) {
    console.log(`[missing] ${relative}`);
    missing += 1;
    continue;
  }
  const size = statSync(file).size;
  console.log(`[ok]      ${relative} (${(size / 1024).toFixed(1)} KB)`);
}

if (missing > 0) {
  console.error(`\n[ai:check] ${missing} artefak belum tersedia.`);
  console.error("[ai:check] lihat ai-service/README.md untuk daftar file export.");
  process.exit(1);
}

console.log("\n[ai:check] semua artefak wajib tersedia.");
