import bench from "../../assets/relief/bench.webp";
import { joint, pulse, wave } from "./timing.ts";
import type { Scene } from "./stage.ts";

// All pivots measured on the cartoon plate. Counter-rotation at the wrist
// keeps the jaws nearly vertical while the load swings on the return stroke.
const lift = (t: number) => pulse(t, .04, .36, .87);
const reach = (t: number) => 3 * pulse(t, .21, .52, .89);
const elbow = (t: number) => 6.2 * lift(t);
export const robotics: Scene = {
  seconds: 5.5,
  background: bench,
  surface(c, plate) {
    if (!plate) return;
    c.clearRect(0, 268, 400, 32);
    c.drawImage(plate, 0, 535, 800, 65, 0, 268, 400, 32);
    // Contact at the rear lip and a soft reflection below the tool base.
    const shade = c.createLinearGradient(0, 268, 0, 287);
    shade.addColorStop(0, "rgba(48,14,25,.66)");
    shade.addColorStop(1, "rgba(70,24,26,0)");
    c.fillStyle = shade;
    c.fillRect(270, 269, 130, 18);
  },
  parts: [
    joint("paper stack", 40, 280,
      "M0 263 L27 256 L106 266 L92 270 L110 276 L104 278 L116 283 L111 285 L118 291 L27 300 L0 297Z",
      () => [0], { depth: 3, shadow: 2, overlap: 4 }),
    joint("gold crane", 366, 287,
      "M334 257 L348 251 L373 266 L386 244 L390 273 L400 267 L400 284 L366 289 L348 258Z",
      () => [0], { depth: 2, shadow: 2, overlap: 4 }),
    joint("crane", 237, 166,
      "M194 195 L213 173 L228 183 L237 161 L247 185 L258 172 L256 192 L294 184 L275 220 L221 226Z",
      t => [3.8 * wave(2*t) * lift(t) + 1.4 * wave(4*t) * reach(t), 0, 0],
      { parent: "grip", overlap: 0, paint(c, t) {
        c.fillStyle = `rgba(255,244,221,${.34 * lift(t)})`;
        c.fill(new Path2D("M237 204 L282 191 L251 209Z"));
      } }),
    joint("grip", 254, 142,
      "M217 203 L217 135 L241 132 L249 135 Q260 128 266 143 L289 140 L271 193 L240 200Z",
      t => [-elbow(t) - reach(t) + 1.3 * wave(2*t) * lift(t)], { parent: "forearm" }),
    joint("forearm", 374, 78,
      "M229 130 L248 93 L251 51 L327 18 L400 25 L400 90 L391 92 Q383 111 360 100 L343 111 L319 130 L295 148 L255 154Z",
      t => [elbow(t)], {parent: "arm", overlap: 6, paint(c,t) {
        // A narrow specular band sweeps the polished metal between the hubs.
        c.clip(new Path2D("M313 83 L354 65 L352 93 L321 108Z"));
        const x = 308 + 54*lift(t);
        const band = c.createLinearGradient(x-9,88,x+9,80);
        band.addColorStop(0, "#fff8e900");
        band.addColorStop(.5, "#fff8e975");
        band.addColorStop(1, "#fff8e900");
        c.fillStyle = band;
        c.fillRect(312,64,44,45);
      }}),
    joint("arm", 364, 182,
      "M286 99 L400 58 L400 203 L382 208 L323 208 L300 200 L294 160Z",
      t => [reach(t)], {parent: "pedestal", overlap: 6}),
    joint("pedestal", 335, 269,
      "M253 190 L400 180 L400 270 L268 270Z",
      () => [0], {depth: .8, paint(c,t) {
        // The suspended crane casts a wider and softer shadow as it rises.
        const h = lift(t);
        c.save();
        c.translate(239 - 7*h, 278);
        c.scale(1, .17);
        const shade = c.createRadialGradient(0,0,0,0,0,34 + 9*h);
        shade.addColorStop(0, `rgba(67,12,31,${.44 - .22*h})`);
        shade.addColorStop(1, "rgba(67,12,31,0)");
        c.fillStyle = shade;
        c.fillRect(-44,-44,88,88);
        c.restore();
        const light = .4 + .6 * lift(t);
        const glow = c.createRadialGradient(366,186,0,366,186,14);
        glow.addColorStop(0, "#ffffff");
        glow.addColorStop(.24, "#90efff");
        glow.addColorStop(.33, "#30dbff7f");
        glow.addColorStop(1, "#04bfff00");
        c.globalAlpha = light;
        c.fillStyle = glow;
        c.fillRect(352,172,28,28);
      } }),
    joint("engineer", 124, 165,
      "M38 0 L253 0 L254 85 L229 106 L198 143 L189 152 Q177 168 159 183 Q149 193 131 179 L108 154 L100 131 L78 122 L63 102 L36 87Z",
      t => [-1.85 * pulse(t,.08,.42,.84) + 1.1 * pulse(t,.74,.86,.97), .5 * wave(t), -1.35 * lift(t)],
      {overlap: 5, depth: -.7}),
    joint("fist", 39, 237,
      "M0 221 L55 215 L79 170 Q123 167 121 194 L118 221 L101 239 L67 254 L0 268Z",
      t => [-1.1 * lift(t), 0, -.65 * wave(t)], {depth: .7, overlap: 4}),
  ],
};
