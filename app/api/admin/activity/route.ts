import { handle } from "@/lib/server/http";
import {
  getActivityHandler,
  postActivityHandler,
} from "@/lib/server/handlers/admin";

export const GET = handle((request) => getActivityHandler(request));
export const POST = handle((request) => postActivityHandler(request));
