import { colourTextures } from "./interestPatterns.ts";

export { colourTextures };

// The optional paper, linen and halftone finishes use a square repeating tile.
function paperTile(strength: number, fibre: number, pattern = "") {
  const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="216" height="216" viewBox="0 0 216 216">
    <filter id="grain" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".38 .425" numOctaves="3" seed="21" stitchTiles="stitch" result="tooth"/>
      <feTurbulence type="fractalNoise" baseFrequency=".082 .31" numOctaves="3" seed="7" stitchTiles="stitch" result="pulp"/>
      <feComposite in="tooth" in2="pulp" operator="arithmetic" k2="${1 - fibre}" k3="${fibre}"/>
      <feColorMatrix values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  1 0 0 0 0"/>
      <feComponentTransfer>
        <feFuncR type="discrete" tableValues="0 1"/>
        <feFuncG type="discrete" tableValues="0 1"/>
        <feFuncB type="discrete" tableValues="0 1"/>
        <feFuncA type="table" tableValues="${strength} 0 ${strength}"/>
      </feComponentTransfer>
    </filter>
    <rect width="100%" height="100%" filter="url(#grain)"/>
    ${pattern}
  </svg>`;
  return "data:image/svg+xml," + encodeURIComponent(tile.replace(/>\s+</g, "><"));
}

const linen = `<pattern id="threads" width="12" height="12" patternUnits="userSpaceOnUse">
  <path stroke="#fff" stroke-opacity=".068" d="M0 1H12 M0 7H12 M1 0V6 M7 6V12" stroke-width="1.8"/>
  <path stroke="#180709" stroke-opacity=".068" d="M0 4H12 M0 10H12 M4 0V6 M10 6V12" stroke-width="1.6"/>
</pattern><rect width="100%" height="100%" fill="url(#threads)"/>`;

const dots = `<pattern id="dots" width="8" height="8" patternUnits="userSpaceOnUse" fill="#160b0c">
  <circle cx="2" cy="2" r="1.32" opacity=".15"/>
  <circle cx="6" cy="6" r="1.32" opacity=".15"/>
</pattern><rect width="100%" height="100%" fill="url(#dots)"/>`;

// Also consumed by the self-contained viewer and A4 exporter.
export const cardTextures = [
  { id: "auto", en: "By colour", tc: "按顏色", src: null },
  { id: "plain", en: "Solid", tc: "純色", src: "" },
  { id: "paper", en: "Paper", tc: "紙紋", src: paperTile(0.29, 0.23) },
  { id: "linen", en: "Linen", tc: "布紋", src: paperTile(0.23, 0.18, linen) },
  { id: "dots", en: "Halftone", tc: "網點", src: paperTile(0.135, 0.08, dots) },
] as const;

export const defaultTexture = "auto";
export function textureFor(id: string | null) {
  return cardTextures.find((entry) => entry.id === id) ?? cardTextures.find((entry) => entry.id === defaultTexture)!;
}

// A null source selects the six designs. An empty source deliberately
// suppresses the texture, as requested by the Solid override.
export function textureSources(choice: ReturnType<typeof textureFor>) {
  return Object.fromEntries(
    Object.entries(colourTextures).map(([letter, design]) => [letter, choice.src ?? design.src]),
  );
}
