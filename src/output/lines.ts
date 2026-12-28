// Preserve English words and keep Chinese closing punctuation with its base.
export function lines(text:string, max:number, measure:(s:string)=>number) {
  const result:string[]=[];
  let line="";
  const tokens=text.match(/\s+|[「（“("]?(?:[a-zA-Z0-9®*-]+(?:[’'./][a-zA-Z0-9]+)*|[^\s])[，。：、！？」）”).,!?%"]*/gu);
  for (const word of tokens ?? []) {
    if (line && measure(line+word)>max) {
      result.push(line.trimEnd());
      line="";
    }
    line+=line?word:word.trimStart();
  }
  if (line) result.push(line.trimEnd());
  return result;
}
