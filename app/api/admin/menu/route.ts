import { handle } from "@/lib/server/http";
import {
  getMenuHandler,
  putMenuHandler,
} from "@/lib/server/handlers/admin";

export const GET = handle((request) => getMenuHandler(request));
export const PUT = handle((request) => putMenuHandler(request));
