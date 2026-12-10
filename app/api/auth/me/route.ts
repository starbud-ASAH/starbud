import { handle } from "@/lib/server/http";
import { meHandler } from "@/lib/server/handlers/auth";

export const GET = handle((request) => meHandler(request));
