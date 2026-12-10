import { handle } from "@/lib/server/http";
import { postUploadHandler } from "@/lib/server/handlers/admin";

export const POST = handle((request) => postUploadHandler(request));
