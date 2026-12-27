import fontData from "../assets/fonts/report-hk.ttf?inline";

// The export font ships only in a lazy chunk. Local data also works over file://.
export const fontBytes = Uint8Array.from(atob(fontData.split(",")[1]),ch=>ch.charCodeAt(0));
let drawingFace: Promise<FontFace> | undefined;
export async function prepareFont() {
  drawingFace ??= new FontFace("Quest Print",fontBytes.buffer,{weight:"500"}).load();
  document.fonts.add(await drawingFace);
  await document.fonts.load('700 36px "Outfit"');
}

// Preserve English words and keep Chinese closing punctuation with its base.
export function lines(text:string, max:number, measure:(s:string)=>number) {
  const result:string[]=[];
  let line="";
  for (const word of text.match(/(?:[a-zA-Z0-9®*-]+(?:[’'./][a-zA-Z0-9]+)*|[「（“]?[\s\S])[，。：、！？」）”.,!?%]*/gu) ?? []) {
    if (line && measure(line+word)>max) {
      result.push(line.trimEnd());
      line="";
    }
    line+=line?word:word.trimStart();
  }
  if (line) result.push(line.trimEnd());
  return result;
}
