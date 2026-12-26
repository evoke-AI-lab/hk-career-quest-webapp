// Coordinates are in a 400 x 300 plane. Each texture is cut once at 2x.
// Parts are specified front-to-back, then drawn back-to-front about their joints.
export type Pose = [degrees: number, x?: number, y?: number, opacity?: number];
export type Brush = CanvasRenderingContext2D;
export type Part = {
  name: string;
  cut: string;
  pivot: [number, number];
  pose: (t: number) => Pose;
  overlap?: number;
  paint?: (ctx: Brush, t: number) => void;
  parent?: string;
  // Distance from the back plane, expressed as travel at maximum tilt.
  depth?: number;
  shadow?: number;
  // Replacement layer contains the hidden side, e.g. ingredients behind the wok.
  replacement?: [x: number, y: number, width: number, height: number];
};
export type Scene = {
  seconds: number;
  parts: Part[];
  background?: string;
  surface?: (ctx: Brush, background?: HTMLImageElement) => void;
};

function surface(width = 800, height = 600) {
  const element = document.createElement("canvas");
  element.width = width;
  element.height = height;
  const ctx = element.getContext("2d")!;
  ctx.scale(2, 2);
  return ctx;
}

function bounds(path: string) {
  const p = (path.match(/-?[\d.]+/g) || []).map(Number);
  const xs = p.filter((_,i) => i % 2 === 0);
  const ys = p.filter((_,i) => i % 2 === 1);
  const x = Math.max(0, Math.floor(Math.min(...xs)) - 1);
  const y = Math.max(0, Math.floor(Math.min(...ys)) - 1);
  return { x, y, w: Math.min(400, Math.ceil(Math.max(...xs)) + 1) - x,
    h: Math.min(300, Math.ceil(Math.max(...ys)) + 1) - y };
}

function articulate(ctx: Brush, part: Part, t: number) {
  const [a, dx = 0, dy = 0, opacity = 1] = part.pose(t);
  const [px, py] = part.pivot;
  ctx.translate(px + dx, py + dy);
  ctx.rotate(a * Math.PI / 180);
  ctx.translate(-px, -py);
  ctx.globalAlpha *= opacity;
}

export function prepareScene(source: HTMLImageElement, scene: Scene, background?: HTMLImageElement) {
  const base = surface();
  base.drawImage(source, 0, 0, 400, 300);
  const layers = scene.parts.map(part => {
    const cut = new Path2D(part.cut);
    const {x, y, w, h} = bounds(part.cut);
    const piece = surface(w * 2, h * 2);
    piece.translate(-x, -y);
    if (part.replacement && background) {
      piece.drawImage(background, ...part.replacement);
    } else {
      piece.clip(cut);
      piece.drawImage(base.canvas, 0, 0, 400, 300);
    }
    base.save();
    base.globalCompositeOperation = "destination-out";
    base.fill(cut);
    base.restore();
    // Grow only the hidden side of a joint before lifting the next part.
    // This keeps two moving pieces joined, e.g. a finger above a moving pen.
    const radius = part.overlap ?? 4;
    if (radius) {
      const seam = surface(w * 2, h * 2);
      seam.translate(-x, -y);
      seam.globalCompositeOperation = "destination-over";
      for (let r = 1; r <= radius; r++) {
        for (let k = 0; k < 8; k++) {
          const angle = k * Math.PI / 4;
          seam.drawImage(base.canvas, r * Math.cos(angle), r * Math.sin(angle), 400, 300);
        }
      }
      seam.globalCompositeOperation = "destination-in";
      seam.drawImage(piece.canvas, x, y, w, h);
      base.save();
      base.globalCompositeOperation = "destination-over";
      base.drawImage(seam.canvas, x, y, w, h);
      base.restore();
    }
    // Resolve the mechanical chain once, starting with the fixed end.
    const chain = [part];
    while (chain[0].parent) {
      const parent = scene.parts.find(p => p.name === chain[0].parent);
      if (!parent || chain.includes(parent)) throw new Error("Invalid joint " + chain[0].name);
      chain.unshift(parent);
    }
    const depth = part.depth ?? chain[0].depth ?? 0;
    return { part, x, y, w, h, texture: piece.canvas, chain, depth };
  }).reverse();

  scene.surface?.(base, background);
  return (ctx: Brush, seconds: number, lookX = 0, lookY = 0) => {
    const t = (seconds / scene.seconds) % 1;
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 400, 300);
    ctx.drawImage(base.canvas, 0, 0, 400, 300);
    for (const layer of layers) {
      const {part, texture, x, y, w, h} = layer;
      ctx.save();
      ctx.translate(layer.depth * lookX, layer.depth * lookY * .7);
      for (const link of layer.chain) articulate(ctx, link, t);
      if (part.shadow) {
        ctx.shadowColor = "rgba(42, 12, 21, .44)";
        ctx.shadowBlur = part.shadow * 2;
        ctx.shadowOffsetX = part.shadow * (.65 - lookX);
        ctx.shadowOffsetY = part.shadow * (1.55 - lookY * .5);
      }
      ctx.drawImage(texture, x, y, w, h);
      ctx.shadowColor = "transparent";
      part.paint?.(ctx, t);
      ctx.restore();
    }
  };
}
