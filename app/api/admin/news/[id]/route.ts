import { handle } from "@/lib/server/http";
import {
  deleteNewsHandler,
  patchNewsHandler,
} from "@/lib/server/handlers/admin";

export const PATCH = handle<{ id: string }>(async (request, { params }) => {
  const { id } = await params;
  return patchNewsHandler(request, id);
});

export const DELETE = handle<{ id: string }>(async (request, { params }) => {
  const { id } = await params;
  return deleteNewsHandler(request, id);
});
