// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// `npm run build:app` sets MOBILE_BUILD=1: a static SPA (no server) for the iOS app (Capacitor).
// The normal `npm run build` (used by Lovable) is unchanged.
const mobile = process.env["MOBILE_BUILD"] === "1";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    ...(mobile ? { spa: { enabled: true, prerender: { outputPath: "/index.html" } } } : {}),
  },
  ...(mobile ? { nitro: false as const, vite: { preview: { host: "127.0.0.1" } } } : {}),
});
