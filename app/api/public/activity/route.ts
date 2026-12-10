import { handle } from "@/lib/server/http";
import { getActivityHandler } from "@/lib/server/handlers/public";

export const GET = handle(() => getActivityHandler());
