import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { careerData } from "./scripts/vite-career-data.ts";
import { exportLicenses } from "./scripts/vite-export-licenses.ts";
import { buildId } from "./scripts/revision.ts";

export default defineConfig({
  base: "./",
  plugins: [react(), careerData({ inline: true }), exportLicenses],
  define: {
    "import.meta.env.HKCQ_BUILD": JSON.stringify(buildId),
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  build: {
    outDir: "dist-single",
    emptyOutDir: true,
    cssCodeSplit: false,
    lib: {
      entry: "src/main.singlefile.tsx",
      name: "HKCareerQuestWebApp",
      formats: ["iife"],
      fileName: () => "bundle.iife.js",
    },
  },
});
