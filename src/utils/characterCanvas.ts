import { paintPaper } from "../engine/characterDesign.ts";
import { getCharacterArtSrc } from "./format.ts";

export function renderPortrait(canvas: HTMLCanvasElement, source: HTMLImageElement, code: string, width=640) {
  // Choose each piece of coloured paper on the original image. Resampling
  // before classification would move colour boundaries on small portraits.
  const original=width===source.naturalWidth ? canvas : document.createElement("canvas");
  original.width=source.naturalWidth;
  original.height=source.naturalHeight;
  try {
    const ctx=original.getContext("2d",{willReadFrequently:true});
    if (!ctx) throw new Error("Portrait canvas unavailable");
    ctx.drawImage(source,0,0);
    const layer=ctx.getImageData(0,0,original.width,original.height);
    const counts=paintPaper(layer.data,original.width,code);
    if (!counts[2]) throw new Error("Missing coloured paper");
    ctx.putImageData(layer,0,0);
    if (canvas!==original) {
      canvas.width=width;
      canvas.height=Math.round(width*original.height/original.width);
      const thumbnail=canvas.getContext("2d");
      if (!thumbnail) throw new Error("Thumbnail canvas unavailable");
      thumbnail.imageSmoothingQuality="high";
      thumbnail.drawImage(original,0,0,canvas.width,canvas.height);
    }
    canvas.dataset.panels=counts.join(",");
  } finally {
    if (canvas!==original) original.width=0;
  }
}

export async function portraitCanvas(item: {code:string; character:string},width=640) {
  const img = new Image();
  img.referrerPolicy = "no-referrer";
  img.src = getCharacterArtSrc(item.character);
  await img.decode();
  const canvas=document.createElement("canvas");
  renderPortrait(canvas,img,item.code,width);
  return canvas;
}
