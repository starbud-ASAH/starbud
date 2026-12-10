import { handle } from "@/lib/server/http";
import { getBootstrapHandler } from "@/lib/server/handlers/admin";

export const GET = handle((request) => getBootstrapHandler(request));
