import { defineHandler } from "nitro";
import { handleMedia } from "../../../utils/exhibi-admin";
import type { WorkerEnv } from "../../../utils/exhibi-admin";

export default defineHandler(async (event) => {
  const env = (event.req as typeof event.req & { runtime?: { cloudflare?: { env?: WorkerEnv } } }).runtime?.cloudflare?.env;
  return (await handleMedia(event.req, env)) ?? new Response("Not found", { status: 404 });
});
