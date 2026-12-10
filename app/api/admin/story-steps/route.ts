import { handle } from "@/lib/server/http";
import {
  getStoryStepsHandler,
  putStoryStepsHandler,
} from "@/lib/server/handlers/admin";

export const GET = handle((request) => getStoryStepsHandler(request));
export const PUT = handle((request) => putStoryStepsHandler(request));
