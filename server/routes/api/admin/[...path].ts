import { defineEventHandler } from "h3";
import { handleAdmin, type WorkerEnv } from "../../../../utils/exhibi-admin";

export default defineEventHandler(async (event) => {
  const request = event.req as Request & {
    runtime?: { cloudflare?: { env?: WorkerEnv } };
  };
  const env = request.runtime?.cloudflare?.env;
  return await handleAdmin(request, env) ?? new Response("Not found", { status: 404 });
});
