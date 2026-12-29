import { useMemo, useRef } from "react";
import type { CodeRules } from "../engine/hollandSearch.ts";

// One bookmark per analysis. Never put the contents or the search in history.
export type ReportSession = {
  choice?:number;
  list?:{query:string; rules:CodeRules; textOnly:boolean; limit:number; view:"all"|"paged"|"six"};
  page?:{key:string;index:number};
  leave?:()=>void;
  returnTo?:string;
};
export function useReportSession() {
  const memory=useRef<ReportSession>({});
  return useMemo(()=>({
    read:()=>memory.current,
    remember:(patch:Partial<ReportSession>)=>{memory.current={...memory.current,...patch};},
    reset:()=>{memory.current={};},
  }),[]);
}
export type ReportMemory=ReturnType<typeof useReportSession>;

export function currentPart() {
  if (window.scrollY < 48) return "report-cover-title";
  // Prefer a stable job anchor to a pixel offset. The number of columns
  // may change when a phone is rotated while looking at a comparison.
  const y=Math.min(230,innerHeight*.42);
  for(const x of [innerWidth/2,innerWidth/2-35]) {
    const card=document.elementFromPoint(x,y)?.closest(".ranked-entry");
    if (card?.id) return card.id;
  }
  const sections=["report-support","ranked-heading","plan-heading","interest-heading","reflection-heading","tie-title"];
  return sections.find(id=>{
    const target=document.getElementById(id);
    return target && target.getBoundingClientRect().top<=y;
  }) ?? "report-cover-title";
}

export function visitReportPart(id:string) {
  const target=document.getElementById(id);
  if (!target) return;
  target.focus({preventScroll:true});
  (target.closest(".ranked-entry,section,header.report-intro") ?? target).scrollIntoView({block:"start",behavior:"instant"});
}
