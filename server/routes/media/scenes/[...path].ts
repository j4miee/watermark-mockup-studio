import { defineEventHandler } from "h3";
import { handleMedia, type WorkerEnv } from "../../../../utils/exhibi-admin";

export default defineEventHandler(async (event) => {
  const request = event.req as Request & {
    runtime?: { cloudflare?: { env?: WorkerEnv } };
  };
  const env = request.runtime?.cloudflare?.env;
  return await handleMedia(request, env) ?? new Response("Not found", { status: 404 });
});
