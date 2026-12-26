import type { CSSProperties } from "react";
import type { RiasecKey } from "../types/career.ts";
import { ELEM_COLORS, getCardArtSrc } from "./format.ts";
import { artTones } from "./artTones.ts";

export type ArtPack = "layered" | "nano";

export function riasecPalette(codes: string) {
  const [first, second, third] = codes.slice(0, 3).split("").map(code => ELEM_COLORS[code as RiasecKey]);
  return {
    ...artTones(codes),
    "--card-texture": `var(--stock-${codes[0]}, none)`,
    "--art-first": first,
    "--art-second": second || first,
    "--art-third": third || second || first,
    backgroundColor: first,
  };
}

type ArtProps = {
  src: string;
  style?: CSSProperties;
  "data-riasec-art"?: string;
};

export const usesStillArt = true;
export const initialArtPack: ArtPack = "layered";

// The caller already knows the code. A question can request just the illustration,
// without exposing a code, an interest label or a colour clue.
export function getArtProps(key: string, codes?: string): ArtProps {
  const src = getCardArtSrc(key);
  if (!codes) return { src };
  const first = codes[0] as RiasecKey;
  const backgroundColor = `var(--preview-paper, var(--paper-${first.toLowerCase()}, ${ELEM_COLORS[first]}))`;
  return { src, style: { ...riasecPalette(codes), backgroundColor }, "data-riasec-art": key };
}
