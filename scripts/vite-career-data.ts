// The careers for the browser: `import files from "virtual:career-data"` gives the core data and the addresses of the
// other files (src/data/split.ts), which are made here from src/data/careers_oss.json whenever the app is built.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import type { Packed } from "../src/data/columns.ts";
import { splitCareers, type CareerFiles } from "../src/data/split.ts";

const SOURCE = fileURLToPath(new URL("../src/data/careers_oss.json", import.meta.url));
const ID = "virtual:career-data";

/** With `inline`, everything is in the script, for the build that is one file. */
export function careerData({ inline = false } = {}): Plugin {
  let base = "/";
  let isBuild = false;
  let firstFile = "";
  const served = new Map<string, string>(); // for the development server

  return {
    name: "career-data",
    configResolved(config) {
      base = config.base;
      isBuild = config.command === "build";
    },
    resolveId: (id) => (id === ID ? `\0${ID}` : null),
    load(id) {
      if (id !== `\0${ID}`) return null;
      this.addWatchFile(SOURCE);
      const files = splitCareers(JSON.parse(readFileSync(SOURCE, "utf8")));
      if (inline) return `export default JSON.parse(${JSON.stringify(JSON.stringify(files))})`;

      const address = (name: string, content: Packed) => {
        const json = JSON.stringify(content);
        // The name carries a hash of the content, as for every file in assets/, so it can be cached for good.
        const hash = createHash("sha256").update(json).digest("base64url").slice(0, 8);
        const fileName = `assets/${name}-${hash}.json`;
        if (isBuild) this.emitFile({ type: "asset", fileName, source: json });
        else served.set(base + fileName, json);
        return base + fileName;
      };
      const addresses: CareerFiles<string> = {
        core: files.core,
        cards: address("careers", files.cards),
        texts: address("career-texts", files.texts),
        details: files.details.map((details, n) => address(`career-details-${n + 1}`, details)),
      };
      firstFile = addresses.cards;
      return `export default ${JSON.stringify(addresses)}`;
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const json = served.get(req.url ?? "");
        if (json === undefined) return next();
        res.setHeader("content-type", "application/json; charset=utf-8");
        res.end(json);
      });
    },
    transformIndexHtml: {
      order: "post",
      // WebKit can transfer a <link rel=preload as=fetch> response twice.
      // Start one request alongside the app and hand its promise to the loader.
      // A host that disallows inline scripts uses the normal fetch in careers.ts.
      handler: () =>
        isBuild && firstFile
          ? [{
              tag: "script",
              attrs: { id: "first-careers", "data-file": firstFile },
              children: `{
  const tag = document.currentScript;
  const controller = new AbortController();
  tag.earlyRead = {
    controller,
    response: fetch(tag.dataset.file, { signal: controller.signal }).catch(() => null)
  };
}`,
              injectTo: "head-prepend" as const,
            }]
          : [],
    },
  };
}
