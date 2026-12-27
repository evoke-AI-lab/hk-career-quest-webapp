import type { ReactNode } from "react";
import type { Lang } from "../types/career.ts";
import "./paperScene.css";

type Sky = "harbour" | "sunset" | "night";
export type GuideProp = "map" | "balloon" | "telescope";
const base = location.protocol === "file:" ? "./" : import.meta.env.BASE_URL;

// A guide can accompany an open result or many ties without assigning a code.
export function ExplorationGuide({ lang, prop }: { lang: Lang; prop: GuideProp }) {
  return <figure className="exploration-guide" data-prop={prop}>
    <div className="guide-scene">
      <img className="guide-prop" alt="" src={base + "scenes/" + prop + ".webp"} draggable={false}/>
      <img className="guide-figure" src={base + "scenes/guide.webp"} draggable={false} fetchPriority="high"
        alt={lang === "tc" ? "戴著黃帽、背著背包的嚮導" : "A guide in a yellow hat with a backpack"}/>
    </div>
    <figcaption>{lang === "tc" ? "探索嚮導" : "Your guide"}</figcaption>
  </figure>;
}

export function PaperScene({ sky, children }: { sky: Sky; children?: ReactNode }) {
  return <div className="paper-scene" data-sky={sky}>
    <img className="paper-sky" alt="" src={base+"scenes/"+sky+".webp"} fetchPriority="high"
      width="1536" height="1024" draggable={false}/>
    {children}
  </div>;
}
