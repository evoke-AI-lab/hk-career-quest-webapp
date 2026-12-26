import { createContext, useLayoutEffect } from "react";
import { defaultTexture, textureFor, textureSources } from "./cardTexture.ts";

// One stable colour-to-pattern mapping across the library, report and deck.
export const CardMotion = createContext(true);

export function useArtBackground() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.artBg = "frame";
    root.dataset.texture = defaultTexture;
    const sources = textureSources(textureFor(defaultTexture));
    for (const [letter, src] of Object.entries(sources)) {
      root.style.setProperty("--stock-" + letter, 'url("' + src + '")');
    }
    return () => {
      delete root.dataset.artBg;
      delete root.dataset.texture;
      for (const letter of Object.keys(sources)) root.style.removeProperty("--stock-" + letter);
    };
  }, []);
}
