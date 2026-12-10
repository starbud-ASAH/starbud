import { handle } from "@/lib/server/http";
import {
  deleteGalleryHandler,
  patchGalleryHandler,
} from "@/lib/server/handlers/admin";

export const PATCH = handle<{ id: string }>(async (request, { params }) => {
  const { id } = await params;
  return patchGalleryHandler(request, id);
});

export const DELETE = handle<{ id: string }>(async (request, { params }) => {
  const { id } = await params;
  return deleteGalleryHandler(request, id);
});
