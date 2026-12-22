import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { careerData } from "./scripts/vite-career-data.ts";

// Where the app is served from: "/" by default; "/hk-career-quest-webapp/" under the portal (npm run build:365).
// In a standalone build the PWA manifest's start_url and scope and the service worker's scope all follow it.
const base = process.env.VITE_BASE_PATH || "/";
if (!/^\/([A-Za-z0-9._~-]+\/)*$/.test(base)) {
  throw new Error(`VITE_BASE_PATH must start and end with "/", got ${JSON.stringify(base)}`);
}

// A build for the portal (BUILT_FOR_PORTAL=1) records that in dist/365-build.json, so server.mjs refuses to run it
// without PORTAL_URL instead of serving it open.
const builtForPortal = process.env.BUILT_FOR_PORTAL === "1";
if (builtForPortal && base === "/") {
  throw new Error("BUILT_FOR_PORTAL=1 needs VITE_BASE_PATH set to the app's path under the portal");
}
const portalBuildMarker: Plugin = {
  name: "365-build-marker",
  apply: "build",
  generateBundle() {
    this.emitFile({
      type: "asset",
      fileName: "365-build.json",
      source: `${JSON.stringify({ builtForPortal: true, basePath: base })}\n`,
    });
  },
};

export default defineConfig({
  base,
  plugins: [
    react(),
    careerData(),
    ...(builtForPortal ? [portalBuildMarker] : []),
    VitePWA({
      // The portal refuses every app's service worker, because all apps share its address. So a build for it has none, and
      // no manifest either: the app cannot be installed or used offline there.
      disable: builtForPortal,
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "cards/*.webp", "icons/*.png"],
      manifest: {
        name: "HK Career Quest — 香港職涯探索卡",
        short_name: "HK Career Quest",
        description:
          "100% open-source, commercial-safe Hong Kong career collectible cards and privacy-first hybrid client-side AI compass.",
        theme_color: "#14539a",
        background_color: "#f6f2eb",
        display: "standalone",
        start_url: base,
        icons: [
          {
            src: "icons/icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any maskable",
          },
          {
            src: "icons/icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        // json: the careers (scripts/vite-career-data.ts), all of them, so that every card also opens offline.
        globPatterns: ["**/*.{js,css,html,json,svg,png,webp,woff2}"],
      },
    }),
  ],
  server: {
    host: true,
    port: 3005,
    strictPort: true,
  },
});
