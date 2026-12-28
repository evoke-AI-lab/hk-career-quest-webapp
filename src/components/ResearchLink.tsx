import { LibraryBig, ArrowUpRight } from "lucide-react";
import { libraryUrl, subjects, type Filter } from "../utils/references.ts";
import type { Lang } from "../types/career.ts";

export function ResearchLink({lang,topic="all",header=false}:{lang:Lang;topic?:Filter;header?:boolean}) {
  const tc=lang==="tc";
  const label = topic==="all" ? (tc?"研究資料庫":"Research library")
    : subjects[topic][lang]+(tc?"研究資料":" sources");
  const title = label+(tc?"（在新分頁開啟）":" (opens in a new tab)");
  return <a className={header?"research-link top-research":"research-link"}
    id={header?"open-references":undefined} aria-label={title} title={title}
    href={libraryUrl(new URL(location.href),lang,topic).href} target="_blank" rel="noopener noreferrer">
    <LibraryBig size={18} aria-hidden="true"/><span>{label}</span>
    {header && <span className="research-mini">{tc?"資料庫":"Library"}</span>}
    {!header&&<ArrowUpRight size={16} aria-hidden="true"/>}
  </a>;
}
