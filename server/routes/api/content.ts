import { defineEventHandler } from "h3";
import { handlePublicContent, type WorkerEnv } from "../../utils/exhibi-admin";

export default defineEventHandler((event) => {
  const request = event.req as Request & {
    runtime?: { cloudflare?: { env?: WorkerEnv } };
  };
  return handlePublicContent(request.runtime?.cloudflare?.env);
});
