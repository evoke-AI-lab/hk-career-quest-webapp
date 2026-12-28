import fontData from "../assets/fonts/report-hk.ttf?inline";

// The export font ships only in a lazy chunk. Local data also works over file://.
export const fontBytes = Uint8Array.from(atob(fontData.split(",")[1]),ch=>ch.charCodeAt(0));
let drawingFace: Promise<FontFace> | undefined;
export async function prepareFont() {
  drawingFace ??= new FontFace("Quest Print",fontBytes.buffer,{weight:"500"}).load();
  document.fonts.add(await drawingFace);
  await document.fonts.load('700 36px "Outfit"');
}

export { lines } from "./lines.ts";
