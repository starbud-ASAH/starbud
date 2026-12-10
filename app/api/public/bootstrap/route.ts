import { handle } from "@/lib/server/http";
import { getBootstrapHandler } from "@/lib/server/handlers/public";

export const GET = handle((request) => getBootstrapHandler(request));
