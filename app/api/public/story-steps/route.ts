import { handle } from "@/lib/server/http";
import { getStoryStepsHandler } from "@/lib/server/handlers/public";

export const GET = handle(() => getStoryStepsHandler());
