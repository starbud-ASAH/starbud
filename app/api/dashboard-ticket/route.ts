import { handle } from "@/lib/server/http";
import { getDashboardTicketHandler } from "@/lib/server/handlers/admin";

export const GET = handle((request) => getDashboardTicketHandler(request));
