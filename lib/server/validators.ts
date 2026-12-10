import "server-only";
import { HttpError } from "./http";

export function assertRecord(
  value: unknown,
  label: string,
): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpError(400, `${label} harus berupa objek.`, "VALIDATION_ERROR");
  }
  return value as Record<string, unknown>;
}

export function assertArray(value: unknown, label: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new HttpError(400, `${label} harus berupa array.`, "VALIDATION_ERROR");
  }
  return value;
}

export function assertString(value: unknown, label: string): string {
  if (typeof value !== "string" || !value.trim()) {
    throw new HttpError(
      400,
      `${label} harus berupa teks yang tidak kosong.`,
      "VALIDATION_ERROR",
    );
  }
  return value.trim();
}

export function optionalString(
  value: unknown,
  label: string,
): string | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "string") {
    throw new HttpError(400, `${label} harus berupa teks.`, "VALIDATION_ERROR");
  }
  return value;
}

export function optionalBoolean(
  value: unknown,
  label: string,
): boolean | undefined {
  if (value === undefined || value === null) return undefined;
  if (typeof value !== "boolean") {
    throw new HttpError(
      400,
      `${label} harus berupa boolean.`,
      "VALIDATION_ERROR",
    );
  }
  return value;
}

export function parseId(value: string | string[] | undefined): number {
  const raw = Array.isArray(value) ? value[0] : value;
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, "ID tidak valid.", "VALIDATION_ERROR");
  }
  return id;
}

export function optionalVisitorId(value: unknown): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") {
    throw new HttpError(
      400,
      "visitorId harus berupa UUID.",
      "VALIDATION_ERROR",
    );
  }
  const normalized = value.trim();
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      normalized,
    )
  ) {
    throw new HttpError(
      400,
      "visitorId harus berupa UUID.",
      "VALIDATION_ERROR",
    );
  }
  return normalized;
}
