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

// Exercise panels have room for two lines. Avoid a word or a single
// character on the second line, without changing the amount of space used.
export function balancedLines(text:string,max:number,measure:(s:string)=>number) {
  const initial=lines(text,max,measure);
  if(initial.length!==2 || measure(initial[1])>max*.6) return initial;
  for(const fraction of [.55,.62,.7,.78,.86,.94]) {
    const trial=lines(text,max*fraction,measure);
    if(trial.length===2) return trial;
  }
  return initial;
}
