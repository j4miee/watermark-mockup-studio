import "./lib/error-capture";

import handler from "@tanstack/react-start/server-entry";
import { handleAdmin, handleMedia } from "../server/utils/exhibi-admin";
import type { WorkerEnv } from "../server/utils/exhibi-admin";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: WorkerEnv) {
    try {
      // Cloudflare Workers passes bindings as the second fetch argument.
      // Handle these endpoints here, before forwarding normal requests to TanStack Start.
      const adminResponse = await handleAdmin(request, env);
      if (adminResponse) return adminResponse;

      const mediaResponse = await handleMedia(request, env);
      if (mediaResponse) return mediaResponse;

      const response = await handler.fetch(request);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
