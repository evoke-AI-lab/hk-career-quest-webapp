import { NanoStage } from "./nano/NanoStage.tsx";
import { popOutEdges } from "../utils/popOutEdges.ts";
import { nanoPopOutEdges } from "../utils/nanoPopOutEdges.ts";
import { hasStudioStill, prepareStudio } from "./nano/studio.ts";
import { useEffect, useId, useRef, useState } from "react";
import { foregrounds } from "../utils/foregrounds.ts";
import { nanoForegrounds } from "../utils/nanoForegrounds.ts";
import { initialArtPack, usesStillArt, type ArtPack } from "../utils/layeredArt.ts";
import "./relief.css";
import "./framed.css";

export type Depth = 1 | 2 | 3 | "pop" | "framed";

function StillArt({ job, src, title }: { job: string; src: string; title: string }) {
  const [fallback, setFallback] = useState(false);
  const subject = useRef<HTMLCanvasElement>(null);
  const prop = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let active = true;
    prepareStudio(job, true).then(draw => {
      if (!active) return;
      draw(subject.current!.getContext("2d")!, 0, 0, 0, prop.current!.getContext("2d")!);
    }).catch(() => {
      // The complete illustration is independent of the separate portrait
      // and prop files. It also works if 2D canvas is unavailable.
      if (active) setFallback(true);
    });
    return () => { active = false; };
  }, [job]);

  if (fallback) {
    return <div className="relief-subject">
      <img className="relief-cutout" src={src} alt={title} width={800} height={600} draggable={false} />
    </div>;
  }
  return (
    <div className="relief-subject" role="img" aria-label={title}>
      <div className="relief-cutout">
        <canvas ref={subject} width={800} height={600} />
        <canvas className="relief-prop" ref={prop} width={800} height={600} />
      </div>
    </div>
  );
}

export function ReliefArt({
  artKey,
  src,
  title,
  depth,
  pack = initialArtPack,
  nanoPlay = false,
}: {
  artKey: string;
  src: string;
  title: string;
  depth: Depth;
  pack?: ArtPack;
  nanoPlay?: boolean;
}) {
  const mask = useId();
  if (usesStillArt) {
    if (hasStudioStill(artKey)) return <StillArt key={artKey} job={artKey} src={src} title={title} />;
    return (
      <div className="relief-subject">
        <img className="relief-cutout" src={src} alt={title} width={800} height={600} loading="lazy" draggable={false} />
      </div>
    );
  }
  if (depth === "framed") {
    return <NanoStage key={pack} cartoon={pack === "layered"} job={artKey} src={src} title={title} playing={nanoPlay} />;
  }
  const front = pack === "nano" ? nanoForegrounds[artKey] : foregrounds[artKey];
  const popEdge = pack === "nano" ? nanoPopOutEdges[artKey] : popOutEdges[artKey];

  const portrait = (
    <>
      <img src={src} alt={title} width={800} height={600} loading="lazy" draggable={false} />
      {depth !== 2 && depth !== 1 && front && (
        <div className="relief-prop" style={{ transformOrigin: front.origin }} aria-hidden="true">
          <svg width="0" height="0" focusable="false">
            <defs>
              <clipPath id={mask} clipPathUnits="objectBoundingBox">
                <path transform="scale(.0025 .00333333333)" d={front.path} />
              </clipPath>
            </defs>
          </svg>
          <img
            src={src}
            alt=""
            width={800}
            height={600}
            loading="lazy"
            draggable={false}
            style={{ clipPath: `url(#${mask})` }}
          />
        </div>
      )}
    </>
  );

  const subject = <div className="relief-subject">{portrait}</div>;

  if (depth !== "pop") return subject;
  return (
    <div className="pop-shadow">
      <svg width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <clipPath id={mask + "-edge"} clipPathUnits="objectBoundingBox">
            <rect transform="scale(.0025 .00333333333)" x="20" y="32" width="360" height="246" rx="7" />
            {popEdge ? <path transform="scale(.0025 .00333333333)" d={popEdge} /> : null}
          </clipPath>
        </defs>
      </svg>
      <div className="pop-edge" style={{ clipPath: `url(#${mask}-edge)` }}>
        {subject}
      </div>
    </div>
  );
}
