import type { Request, Response } from "express";
import { assertTrustedRequest, jsonError } from "../lib/server/http.js";
import { AppRequest } from "../lib/server/web-http.js";

export type BridgeHandler = (
  request: AppRequest,
  rawReq: Request,
) => Promise<globalThis.Response> | globalThis.Response;

function toAppRequest(req: Request): AppRequest {
  const protocol = req.protocol || "http";
  const host = req.get("host") || "127.0.0.1";
  const url = `${protocol}://${host}${req.originalUrl}`;

  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) {
      for (const item of value) headers.append(key, item);
    } else {
      headers.set(key, value);
    }
  }

  const hasBody = !["GET", "HEAD"].includes(req.method.toUpperCase());
  const body =
    hasBody && Buffer.isBuffer(req.body) && req.body.length > 0
      ? new Uint8Array(req.body)
      : undefined;

  return new AppRequest(url, {
    method: req.method,
    headers,
    body,
  });
}

async function sendWebResponse(
  webRes: globalThis.Response,
  res: Response,
): Promise<void> {
  res.status(webRes.status);

  const getSetCookie = (
    webRes.headers as Headers & { getSetCookie?: () => string[] }
  ).getSetCookie;
  const setCookies =
    typeof getSetCookie === "function" ? getSetCookie.call(webRes.headers) : [];
  if (setCookies.length > 0) {
    res.setHeader("Set-Cookie", setCookies);
  }

  webRes.headers.forEach((value, key) => {
    if (key.toLowerCase() === "set-cookie") return;
    res.setHeader(key, value);
  });

  if (webRes.status === 204 || !webRes.body) {
    res.end();
    return;
  }

  const buffer = Buffer.from(await webRes.arrayBuffer());
  res.send(buffer);
}

export function bridge(handler: BridgeHandler) {
  return async (req: Request, res: Response) => {
    try {
      const appReq = toAppRequest(req);
      assertTrustedRequest(appReq);
      const response = await handler(appReq, req);
      await sendWebResponse(response, res);
    } catch (error) {
      await sendWebResponse(jsonError(error), res);
    }
  };
}
