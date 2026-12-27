import type { RiasecKey } from "../types/career.ts";

// Design tokens only. Nothing in scoring imports this module.
export const colours: Readonly<Record<RiasecKey,string>> = {
  R:"#ed2124", I:"#fa9928", A:"#f8ef24", S:"#97c03c", E:"#1582ba", C:"#642e90",
};
export function costume(code: string) {
  return [50,30,20].map((percent,i)=>{
    const letter = code[i] as RiasecKey;
    return {letter, percent, colour:colours[letter]};
  });
}

// Classify the coloured paper only. Leave hair, face, gloves, outlines,
// highlights, background and transparent pixels in the original artwork.
function sheet(r: number, g: number, b: number) {
  const light = Math.max(r,g,b);
  const chroma = light - Math.min(r,g,b);
  if (light < 68 || chroma < light * .31) return -1;
  if (r >= g && g >= b && g > r*.53 && b > r*.32) return -1;
  // Treat the light and shadow on a single sheet as one colour family.
  if (r === light) return b > g + chroma*.35 ? 5 : g < b+chroma*.28 ? 0 : 1;
  if (g === light) return b < r+chroma*.35 ? 3 : 4;
  return r > g+chroma*.08 ? 5 : 4;
}

// Two linear passes with a small histogram. Keep pieces of the same original
// paper together. Where one piece dominates, cut diagonal panels through it.
// Allocate by visible pixel count, including exact ties at either boundary.
export function paintPaper(data: Uint8ClampedArray, width: number, code: string) {
  const parts = costume(code);
  const rgb = parts.map(({colour})=>[1,3,5].map(n=>parseInt(colour.slice(n,n+2),16)));
  const groups = new Uint32Array(6);
  const light = new Uint32Array(6);
  const stride = width + Math.ceil(data.length/(width*4));
  const counts = new Uint32Array(6*stride);
  const band = new Int32Array(data.length/4);
  const material = new Int8Array(band.length);
  for (let p=0; p<material.length; p++) {
    const i=p*4;
    material[p]=data[i+3] < 128 ? -1 : sheet(data[i],data[i+1],data[i+2]);
  }
  // Resolve WebP colour noise around folds before allocating any pixels.
  const votes = new Uint8Array(6);
  let total = 0;
  for (let p=0,i=0; i<data.length; i+=4,p++) {
    let k = material[p];
    if (k<0) continue;
    if (p>width && p<material.length-1-width && p%width && p%width!==width-1) {
      votes.fill(0);
      for (let dy=-width;dy<=width;dy+=width) for (let dx=-1;dx<=1;dx++) {
        const kind=material[p+dy+dx];
        if (kind>=0 && ++votes[kind]>votes[k]) k=kind;
      }
    }
    const y = Math.floor(p/width);
    const cut = y + Math.floor(.36*(p%width));
    band[p] = 1 + k*stride + cut;
    groups[k]++;
    light[k] += Math.max(data[i],data[i+1],data[i+2]);
    counts[band[p]-1]++;
    total++;
  }
  // The dominant sheet carries the main colour. Reserve the small pieces
  // for details. Keep the material's texture relative to each sheet's tone.
  const order = [0,1,2,3,4,5].sort((a,b)=>groups[b]-groups[a]);
  let offset = 0;
  const mean = order.map((_,k)=>light[k]/(groups[k] || 1));
  for (const k of order) {
    for (let i=k*stride; i<(k+1)*stride; i++) {
      const size = counts[i];
      counts[i] = offset;
      offset += size;
    }
  }
  const first=Math.round(total*parts[0].percent/100);
  const second=Math.round(total*(100-parts[2].percent)/100);
  for (let p=0; p<band.length; p++) {
    const key=band[p]-1;
    if (key<0) continue;
    const pos=counts[key]++;
    const ink=rgb[pos<first ? 0 : pos<second ? 1 : 2];
    const i=p*4;
    const shade=Math.max(data[i],data[i+1],data[i+2])/mean[Math.floor(key/stride)];
    for (let c=0;c<3;c++) data[i+c] = shade<=1 ? ink[c]*shade : ink[c]+(255-ink[c])*Math.min(.42,(shade-1)*.6);
  }
  return [first, second-first, total-second];
}
