import { readFileSync } from "node:fs";
import type { Plugin } from "vite";

// Ship the upstream notices verbatim with all builds, including the downloadable folder.
export const exportLicenses:Plugin={
  name:"export-licenses",
  apply:"build",
  generateBundle(){
    for(const name of ["LICENSE.md","THIRD_PARTY_LICENSES.md"]) {
      const source=readFileSync(new URL("../node_modules/h264-mp4-encoder/"+name,import.meta.url));
      this.emitFile({type:"asset",fileName:"licenses/h264-mp4-encoder/"+name,source});
    }
  },
};
