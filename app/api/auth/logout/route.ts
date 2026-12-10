import { handle } from "@/lib/server/http";
import { logoutHandler } from "@/lib/server/handlers/auth";

export const POST = handle(async () => logoutHandler());
