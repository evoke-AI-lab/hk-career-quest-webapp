import type { Lang } from "../types/career.ts";
import type { ReferenceTopic } from "../engine/references.copy.ts";

export const subjects = {
  all:{tc:"全部",en:"All"},
  method:{tc:"興趣與配對",en:"RIASEC & fit"},
  study:{tc:"學習",en:"Study"},
  hobby:{tc:"興趣活動",en:"Hobbies"},
  search:{tc:"求職",en:"Job search"},
  work:{tc:"在職",en:"At work"},
};
export const situations = ["study","hobby","search","work"] as const;
export type Filter = "all" | ReferenceTopic;

export function libraryTopic(value:string | null):Filter {
  return (Object.keys(subjects) as Filter[]).find(key=>key===value) ?? "all";
}

// Create a fresh tab with only public filters. Never include a result or a free-text search.
export function libraryUrl(current:URL, language:Lang, topic:Filter="all") {
  const url = new URL(current);
  url.hash = "";
  url.search = new URLSearchParams({ view:"references", lang:language }).toString();
  if (topic!=="all") url.searchParams.set("topic",topic);
  return url;
}
