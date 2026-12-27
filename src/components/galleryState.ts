import { entryParams } from "../utils/entry.ts";
import type { SortMode } from "../engine/listOrder.ts";
import type { RiasecKey } from "../types/career.ts";
import { FIRST_BATCH as BATCH_SIZE } from "../data/split.ts";

export type EvidenceFilter = "all" | "pay" | "survey" | "band" | "monthly" | "daily" | "ad" | "counts" | "rank" | "directory" | "standards" | "profile" | "workplace" | "guide" | "unmatched";
type ScopeFilter = "all" | "featured" | "selection";
const params = typeof window === "undefined" ? new URLSearchParams() : entryParams(new URL(window.location.href));
export const selection = new Set((params.get("cards") || "").split(",").map(Number).filter(id => Number.isSafeInteger(id) && id > 0));

export interface Filters {
  query: string;
  searchMode: "auto" | "text";
  include: string;
  exclude: string;
  scopeFilter: ScopeFilter;
  socGroupFilter: string;
  riasecFilter: RiasecKey | "ALL";
  electiveFilter: string;
  evidenceFilter: EvidenceFilter;
  sortMode: SortMode;
}
export const defaults: Filters = {
  query: "", searchMode:"auto", include:"", exclude:"", scopeFilter: "all", socGroupFilter: "ALL", riasecFilter: "ALL",
  electiveFilter: "ALL", evidenceFilter: "all", sortMode: "number",
};

export interface GallerySnapshot {
  filters: Filters;
  visibleCount: number;
  scroll: number;
}
export function codeGallery(query:string):GallerySnapshot {
  return {filters:{...defaults,query},visibleCount:BATCH_SIZE,scroll:0};
}
