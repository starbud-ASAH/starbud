import { handle } from "@/lib/server/http";
import {
  getSettingsHandler,
  putSettingsHandler,
} from "@/lib/server/handlers/admin";

export const GET = handle((request) => getSettingsHandler(request));
export const PUT = handle((request) => putSettingsHandler(request));
