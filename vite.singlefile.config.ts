import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  define: {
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
