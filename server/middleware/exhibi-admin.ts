import { defineEventHandler } from "h3";
import { handleAdmin, handleMedia, type WorkerEnv } from "../utils/exhibi-admin";

export default defineEventHandler(async (event) => {
  // Nitro 3 exposes Cloudflare bindings on the incoming request runtime.
  const request = event.req as Request & {
    runtime?: { cloudflare?: { env?: WorkerEnv } };
  };
  const env = request.runtime?.cloudflare?.env;

  const adminResponse = await handleAdmin(request, env);
  if (adminResponse) return adminResponse;

  const mediaResponse = await handleMedia(request, env);
  if (mediaResponse) return mediaResponse;
});
