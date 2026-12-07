// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Netlify sets NETLIFY=true during its builds. There the Netlify adapter replaces the
// Cloudflare Nitro target; Lovable preview and publishing keep their default setup.
const isNetlify = process.env["NETLIFY"] === "true" || process.env["DEPLOY_TARGET"] === "netlify";
// Loaded only for Netlify builds: importing it touches globals that break the Lovable dev server.
const netlifyPlugins = isNetlify
  ? [(await import("@netlify/vite-plugin-tanstack-start")).default()]
  : [];

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    server: { entry: "server" },
  },
  // Nitro generates the Wrangler config in the build output. Worker Previews require
  // this block to exist, even when no preview-specific bindings or variables are needed.
  nitro: {
    // Explicitly enable Nitro filesystem route scanning for server/routes and server/api.
    serverDir: "server",
    cloudflare: {
      wrangler: {
        name: "watermark-mockup-studio",
        previews: {},
        r2_buckets: [
          {
            binding: "EXHIBI_ASSETS",
            bucket_name: "exhibi-assets",
          },
        ],
      },
    },
  },
  ...(isNetlify ? { nitro: false as const, plugins: netlifyPlugins } : {}),
});
