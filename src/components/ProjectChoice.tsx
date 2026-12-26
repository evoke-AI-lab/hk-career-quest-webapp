import type { Lang, RiasecKey } from "../types/career.ts";
import { DUEL_SCENARIOS } from "../engine/aiEngine.ts";
import { getArtProps } from "../utils/layeredArt.ts";
import { TcgCheckIcon } from "./TcgIcons.tsx";

// Use just the cutout. Occupation colours, badges and labels would cue the scoring key.
export function ProjectChoice({ pair, scene, lang, choice, onPick, short = false, prefix = "duel" }: {
  pair: [RiasecKey, RiasecKey];
  scene: number;
  lang: Lang;
  choice?: RiasecKey | "tie";
  onPick: (k: RiasecKey | "tie") => void;
  prefix?: string;
  short?: boolean;
}) {
  const tc = lang === "tc";
  return (
    <div className="duel-arena blind-projects" id={prefix + "-arena-stage"}>
      <div className="duel-grid">
        {pair.map((k, i) => {
          const project = DUEL_SCENARIOS[k][scene % DUEL_SCENARIOS[k].length];
          return (
            <button
              type="button"
              id={prefix + (i ? "-pick-b" : "-pick-a")}
              key={i}
              className={"duel-card" + (choice === k ? " selected" : "")}
              aria-pressed={choice === k}
              onClick={() => onPick(k)}
            >
              <span className="duel-art-frame">
                <img src={getArtProps(project.artKey).src} alt="" width={800} height={600} draggable={false} />
                {choice === k && <span className="duel-picked-badge"><TcgCheckIcon size={14} />{tc ? "已選" : "Picked"}</span>}
              </span>
              <span className="duel-card-body">
                <strong className="duel-card-title">{tc ? project.title_tc : project.title_en}</strong>
                {!short && <span className="duel-card-hook">{tc ? project.hook_tc : project.hook_en}</span>}
              </span>
            </button>
          );
        })}
        <span className="duel-vs-badge" aria-hidden="true">{tc ? "或" : "or"}</span>
      </div>
      <div className="duel-skip-row">
        <button
          type="button"
          id={prefix + "-tie-btn"}
          className={"duel-tie-btn" + (choice === "tie" ? " selected" : "")}
          aria-pressed={choice === "tie"}
          onClick={() => onPick("tie")}
        >
          {choice === "tie" && <TcgCheckIcon size={14} />}
          {tc ? "兩個都可以" : "No preference"}
        </button>
      </div>
    </div>
  );
}
