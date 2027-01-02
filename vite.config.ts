import { existsSync, readFileSync } from "node:fs";
import { filesOnMain, guideMistakes } from "./lib/guide.ts";
import { basename } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { careerData } from "./scripts/vite-career-data.ts";
import { exportLicenses } from "./scripts/vite-export-licenses.ts";
import { buildId } from "./scripts/revision.ts";

// Where the app is served from: "/" by default; "/hk-career-quest-webapp/" under the portal (npm run build:365).
// In a standalone build the PWA manifest's start_url and scope and the service worker's scope all follow it.
const base = process.env.VITE_BASE_PATH || "/";
if (!/^\/([A-Za-z0-9._~-]+\/)*$/.test(base)) {
  throw new Error(`VITE_BASE_PATH must start and end with "/", got ${JSON.stringify(base)}`);
}

// A build for the portal (BUILT_FOR_PORTAL=1) records that in dist/365-build.json, so server.mjs refuses to run it
// without PORTAL_URL instead of serving it open.
const builtForPortal = process.env.BUILT_FOR_PORTAL === "1";
if (builtForPortal) {
  const { slug, guide, repoUrl } = JSON.parse(readFileSync(new URL("./365.json", import.meta.url), "utf8"));
  if (base !== `/${slug}/`) throw new Error("The portal build path must match the registered slug in 365.json");
  const errors = guideMistakes(guide, repoUrl);
  for (const file of filesOnMain(guide)) {
    if (!existsSync(new URL(file, import.meta.url))) errors.push("Missing teaching material " + file);
  }
  if (errors.length) throw new Error(errors.join("\n"));
}
const portalBuildMarker: Plugin = {
  name: "365-build-marker",
  apply: "build",
  generateBundle(_options, bundle) {
    // docs/365.md promises it: under the portal there is one way to an AI, and nobody is asked for a key.
    const ownKey = Object.values(bundle).find((file) => file.type === "chunk" && /generativelanguage\.googleapis\.com|byok-key-input/.test(file.code));
    if (ownKey) this.error(`${ownKey.fileName} of a portal build has the coach for a visitor's own key in it`);
    this.emitFile({
      type: "asset",
      fileName: "365-build.json",
      source: `${JSON.stringify({ builtForPortal: true, basePath: base })}\n`,
    });
  },
};

// Tells src/components/useViews.ts the name of the second script, which is known only when everything is built.
const viewsFile: Plugin = {
  name: "views-file",
  apply: "build",
  generateBundle(_options, bundle) {
    const chunks = Object.values(bundle).filter((file) => file.type === "chunk");
    const views = chunks.find((chunk) => chunk.name === "views");
    const user = chunks.find((chunk) => chunk.code.includes("__VIEWS_FILE__"));
    if (!views || !user) this.error("The script made from src/components/views.ts, or the place for its name, is missing");
    user.code = user.code.replace("__VIEWS_FILE__", basename(views.fileName));
  },
};

export default defineConfig({
  base,
  // For src/components/PortalBar.tsx.
  define: {
    "import.meta.env.BUILT_FOR_PORTAL": JSON.stringify(builtForPortal),
    "import.meta.env.HKCQ_BUILD": JSON.stringify(buildId),
  },
  build: {
    rolldownOptions: {
      output: {
        // This reference publication is independent of UI changes. Cache it separately.
        codeSplitting: { groups: [{ name: "hk-references", test: /[\\/]data[\\/]hk\.json$/ }] },
      },
    },
  },
  plugins: [
    react(),
    careerData(),
    exportLicenses,
    viewsFile,
    ...(builtForPortal ? [portalBuildMarker] : []),
    VitePWA({
      // The portal refuses every app's service worker, because all apps share its address. So a build for it has none, and
      // no manifest either: the app cannot be installed or used offline there.
      // Restricted previews serve fresh assets and do not install an offline cache.
      disable: builtForPortal || process.env.RESTRICTED_PREVIEW === "1",
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "icons/*.png"],
      manifest: {
        name: "HK Career Quest — 香港職涯探索卡",
        short_name: "HK Career Quest",
        description:
          "Explore 923 careers through illustrated cards and a private interest questionnaire in English and Traditional Chinese.",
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
        // Keep the full classroom downloads optional, including the large demo galleries.
        globIgnores: ["education/Five-Cards.html", "education/Six-Colours.html", "education/downloads.json"],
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
