import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const serviceDir = path.join(root, "ai-service");
const venvDir = path.join(serviceDir, ".venv");
const python = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");
const venvPython =
  process.platform === "win32"
    ? path.join(venvDir, "Scripts", "python.exe")
    : path.join(venvDir, "bin", "python");

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: serviceDir,
    stdio: "inherit",
    shell: false,
    ...options,
  });
  if (result.error) {
    console.error(`[ai:setup] gagal menjalankan ${command}: ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (!existsSync(serviceDir)) {
  console.error("[ai:setup] folder ai-service tidak ditemukan.");
  process.exit(1);
}

if (!existsSync(venvPython)) {
  console.log(`[ai:setup] membuat virtual environment dengan ${python}...`);
  run(python, ["-m", "venv", venvDir]);
}

run(venvPython, ["-m", "pip", "install", "--upgrade", "pip"]);
run(venvPython, ["-m", "pip", "install", "-r", "requirements.txt"]);

console.log("\n[ai:setup] selesai.");
console.log("[ai:setup] taruh artefak model di ai-service/models/ dan knowledge base di");
console.log("[ai:setup] ai-service/data/processed/, lalu jalankan: npm run ai:check");
