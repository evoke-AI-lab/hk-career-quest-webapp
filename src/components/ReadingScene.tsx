import type { Lang } from "../types/career.ts";
import type { Scene } from "../engine/concertScenes.ts";
import { readingArtSrc } from "../utils/readingArt.ts";
import "./readingScene.css";

export function ReadingScene({scene,lang,priority=false}:{scene:Scene;lang:Lang;priority?:boolean}) {
  return <img className="reading-art" key={scene.id} alt={scene[lang]} data-scene={scene.id} data-actor={scene.code}
    src={readingArtSrc(scene.id)} width={960} height={540} draggable={false}
    loading={priority?"eager":"lazy"} decoding="async" referrerPolicy="no-referrer"/>;
}
