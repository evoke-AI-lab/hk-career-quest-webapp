import type { CareerCard, CareerDataset, RiasecKey } from "../types/career.ts";
import { onetCode } from "../data/onetCode.ts";
import { RIASEC_KEYS } from "./quizDefaults.ts";
import { conversationalSearch } from "./aiEngine.ts";

export type CodeRules = {include:string; exclude:string};
export const noRules:CodeRules={include:"",exclude:""};
const letters=/^[RIASEC]{1,3}$/;

// Interpret an entire short code, never a word inside a job title.
// A separated minus or "without" requests a strict exclusion.
export function parseHolland(input:string) {
  const raw=input.normalize("NFKC").toUpperCase().trim();
  if (!raw) return null;
  const parts=raw.replace(/(?:\s+|^)(?:WITHOUT|EXCLUDE|NOT|排除|不含|不包括|[-−])\s*/g,"!").split("!");
  const code=parts.shift()!.replace(/[\s·,/-]/g,"");
  const exclude=parts.join("").replace(/[\s,·]/g,"");
  if ((code && (!letters.test(code) || new Set(code).size!==code.length)) ||
      (parts.length && !/^[RIASEC]{1,6}$/.test(exclude)) || (!code && !exclude)) return null;
  return {code,exclude};
}

function passes(card:CareerCard, must:string, omit:string) {
  const code=onetCode(card);
  return [...must].every(k=>code.includes(k)) && ![...omit].some(k=>code.includes(k));
}

// No student data, fabricated scores or costume weights. Match the published
// high-point code first. Keep the lead, then the second interest wherever
// possible. Within a tier, count pairwise agreements with the
// requested order. Every requested letter precedes all unrequested letters.
// A tied pair contributes half an agreement. Use doubled units to avoid floats.
function inOrder(cards:CareerCard[], code:string) {
  const keys=[...code] as RiasecKey[];
  const pairs=keys.flatMap((k,i)=>RIASEC_KEYS.filter(other=>!code.slice(0,i+1).includes(other)).map(other=>[k,other]));
  return cards.flatMap(card=>{
    const published=onetCode(card);
    const shared=keys.filter(k=>published.includes(k)).join("");
    if (!shared) return [];
    const exact=published.startsWith(code);
    // A shorter published code stays short, even if the six ratings tie.
    const tier = exact ? 4
      : published.startsWith(code.slice(0,2)) ? 3
      : published[0]===code[0] ? (published.includes(code[1]) ? 2 : 1) : 0;
    const order=pairs.reduce((n,[a,b])=>n+1+Math.sign(card.riasec[a]-card.riasec[b]),0);
    return [{card,exact,shared,tier,order}];
  }).sort((a,b)=>{
    const diff=b.tier-a.tier || b.order-a.order || b.shared.length-a.shared.length;
    if (diff) return diff;
    for (const k of keys) {
      const value=b.card.riasec[k]-a.card.riasec[k];
      if (value) return value;
    }
    return a.card.id-b.card.id;
  });
}

export function relatedCareers(cards:CareerCard[], code:string) {
  return inOrder(cards,code).slice(0,10);
}

export function findCareers(data:CareerDataset, raw:string, rules=noRules, byTitle=false) {
  const parsed=byTitle ? null : parseHolland(raw);
  const keep=(card:CareerCard)=>passes(card,rules.include,rules.exclude+(parsed?.exclude ?? ""));
  if (parsed?.code) {
    const matches=inOrder(data.cards.filter(keep),parsed.code);
    const hits=matches.map(({card,exact},i)=>({
      card, exact, score:matches.length-i, matchedLabels:[], excludedByNegation:false,
    }));
    return {hits,parsed};
  }
  const lookup=conversationalSearch(data,parsed ? "" : raw);
  return {hits:lookup.hits.filter(h=>keep(h.card)).map(h=>({...h,exact:false})),parsed};
}
