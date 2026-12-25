import type { Part, Pose } from "./stage.ts";

export const wave = (t: number) => Math.sin(2 * Math.PI * t);
export const pulse = (t: number, start: number, peak: number, end: number) => {
  if (t < start || t > end) return 0;
  const u = t <= peak ? (t - start) / (peak - start) : (end - t) / (end - peak);
  return u * u * (3 - 2 * u);
};
export function joint(name: string, x: number, y: number, cut: string, pose: (t: number) => Pose,
  options: Partial<Part> = {}): Part {
  return { name, cut, pose, pivot: [x, y], ...options };
}

export function head(x: number, y: number, cut: string, angle: number, phase = 0, name = "head") {
  return joint(name, x, y, cut, t => {
    const u = (t + phase) % 1;
    const nod = pulse(u,.13,.36,.59) + .46 * pulse(u,.61,.71,.85);
    return [angle * nod + .46 * wave(u), 0, 1.6 * nod - .75 * wave(2*u)];
  });
}
