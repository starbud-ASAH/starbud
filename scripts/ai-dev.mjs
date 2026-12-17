import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const serviceDir = path.join(root, "ai-service");
const venvPython =
  process.platform === "win32"
    ? path.join(serviceDir, ".venv", "Scripts", "python.exe")
    : path.join(serviceDir, ".venv", "bin", "python");

if (!existsSync(venvPython)) {
  console.error("[ai:dev] virtual environment belum ada.");
  console.error("[ai:dev] jalankan dulu: npm run ai:setup");
  process.exit(1);
}

const port = process.env.AI_PORT || "8000";
const args = [
  "-m",
  "uvicorn",
  "api_chatbot:app",
  "--host",
  "127.0.0.1",
  "--port",
  port,
  "--reload",
];

console.log(`[ai:dev] menjalankan Starbud AI di http://127.0.0.1:${port}`);

const child = spawn(venvPython, args, {
  cwd: serviceDir,
  stdio: "inherit",
  env: process.env,
});

child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 1);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal));
}
