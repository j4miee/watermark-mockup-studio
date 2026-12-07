import { defineHandler } from "nitro";
import { handleAdmin } from "../../../utils/exhibi-admin";
import type { WorkerEnv } from "../../../utils/exhibi-admin";

export default defineHandler(async (event) => {
  const env = (event.req as typeof event.req & { runtime?: { cloudflare?: { env?: WorkerEnv } } }).runtime?.cloudflare?.env;
  return (await handleAdmin(event.req, env)) ?? new Response("Not found", { status: 404 });
});
