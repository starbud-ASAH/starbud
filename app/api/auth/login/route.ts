import { handle } from "@/lib/server/http";
import { loginHandler } from "@/lib/server/handlers/auth";

export const POST = handle((request) => loginHandler(request));
