import { createClient } from "@supabase/supabase-js";
import { appConfig } from "../config/validateEnv";

export const supabaseAdmin = createClient(
  appConfig.supabaseUrl,
  appConfig.supabaseServiceRoleKey,
  {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { "x-application-name": "starbud-api" } },
  },
);
