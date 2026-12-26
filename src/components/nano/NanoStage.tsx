import { StudioContext } from "./studioContext.ts";
import { prepareStudio } from "./studio.ts";
import { useContext, useEffect, useRef } from "react";
import { prepareScene } from "./stage.ts";
import { scenes } from "./scenes.ts";
import { cartoonScenes } from "./cartoonScenes.ts";
import "./stage.css";

export function NanoStage({job, src, title, playing, cartoon}: {
  job: string; src: string; title: string; playing: boolean; cartoon: boolean;
}) {
  const independent = useContext(StudioContext);
  const canvas = useRef<HTMLCanvasElement>(null);
  const image = useRef<HTMLImageElement>(null);
  const run = useRef<() => void>(() => {});
  const play = useRef(playing);
  useEffect(() => {
    play.current = playing;
    run.current();
  }, [playing]);

  useEffect(() => {
    const node = canvas.current!;
    const ctx = node.getContext("2d")!;
    const art = image.current!;
    const scene = (cartoon ? cartoonScenes : scenes)[job];
    const plate = !independent && scene?.background ? new Image() : undefined;
    const card = node.closest<HTMLElement>(".tcg-card");
    let x = 0, y = 0;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let frame = 0;
    let time = 0;
    let last = 0;
    let disposed = false;
    let draw: ReturnType<typeof prepareScene> | undefined;
    let pending = false;
    function tick(now: number) {
      if (!last || now - last >= 1000 / 30 - 1) {
        if (last) time += Math.min(now - last, 85) / 1000;
        last = now;
        if (cartoon && card) {
          x += (Number(card.style.getPropertyValue("--look-x")) - x) * .25;
          y += (Number(card.style.getPropertyValue("--look-y")) - y) * .25;
        }
        draw?.(ctx, time, x, y);
      }
      frame = requestAnimationFrame(tick);
    }
    function update() {
      cancelAnimationFrame(frame);
      last = 0;
      if (disposed || !visible || document.hidden || !scene || !art.naturalWidth) return;
      if (!draw && independent && !pending) {
        pending = true;
        prepareStudio(job).then(render => {
          if (disposed) return;
          draw = render;
          draw(ctx, time);
          node.dataset.ready = "true";
          update();
        }).catch(() => {
          // Keep the accessible static illustration if a layer cannot load.
          if (!disposed) delete node.dataset.ready;
        });
        return;
      }
      if (!draw && independent) return;
      if (!draw) {
        if (plate && !plate.complete) return;
        draw = prepareScene(art, scene, plate?.naturalWidth ? plate : undefined);
        draw(ctx, time);
        node.dataset.ready = "true";
      }
      if (play.current && !media.matches) frame = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
      if (!visible && !independent) draw = undefined;
    });
    if (plate) {
      plate.onload = plate.onerror = update;
      plate.src = scene.background!;
    }
    observer.observe(node);
    run.current = update;
    art.addEventListener("load", update);
    media.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      disposed = true;
      observer.disconnect();
      if (plate) plate.onload = plate.onerror = null;
      cancelAnimationFrame(frame);
      delete node.dataset.ready;
      art.removeEventListener("load", update);
      media.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [job, src, cartoon, independent]);
  return (
    <div className="pop-shadow nano-stage">
      <canvas ref={canvas} width={800} height={600} aria-hidden="true" />
      <img ref={image} src={src} width={800} height={600} loading="lazy" draggable={false} alt={title} />
    </div>
  );
}
