import { createApp } from "./app";
import { appConfig } from "./config/validateEnv";

const app = createApp();
const server = app.listen(appConfig.port, () => {
  console.log(`[api] Starbud API berjalan di http://localhost:${appConfig.port}`);
});

function shutdown(signal: string) {
  console.log(`[api] menerima ${signal}, menutup server...`);
  server.close(() => process.exit(0));
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
