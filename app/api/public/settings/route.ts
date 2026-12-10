import { handle } from "@/lib/server/http";
import { getSettingsHandler } from "@/lib/server/handlers/public";

export const GET = handle(() => getSettingsHandler());
