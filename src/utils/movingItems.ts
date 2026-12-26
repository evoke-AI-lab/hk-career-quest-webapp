import type { ArtPack } from "./layeredArt.ts";

interface Item { path: string; pivot: string; action: string }

// Cut these parts out of the stationary art AND the parallax copy before
// moving them. Pivots are fixed to the corresponding tool in 400 × 300 space.
export const movingItems: Record<ArtPack, Record<string, Item>> = {
  layered: {
    executive_chef: {
      path: "M214 5 H399 V157 L351 170 L319 179 L258 192 L235 177 Z",
      pivot: "76% 60%", action: "toss",
    },
    robotics_eng: {
      path: "M196 193 L214 174 L228 185 L237 157 L249 174 L252 194 L295 185 L286 223 L204 226 Z",
      pivot: "59% 56%", action: "swing",
    },
    interpreter_translator: {
      path: "M242 178 L277 165 L379 234 L389 302 H351 L317 252 L250 213 Z",
      pivot: "90% 100%", action: "mic",
    },
    fire_rescue_officer: {
      path: "M324 110 L401 36 V119 L332 133 Z",
      pivot: "82% 40%", action: "jet",
    },
  },
  nano: {
    executive_chef: {
      path: "M209 36 H386 L379 150 L353 166 L314 162 L278 151 L228 119 Z",
      pivot: "76% 52%", action: "toss",
    },
    fire_rescue_officer: {
      path: "M311 147 L328 62 H401 V220 L335 212 L314 181 Z",
      pivot: "76% 55%", action: "jet",
    },
    robotics_eng: {
      path: "M243 43 L364 10 L385 62 L334 85 L301 99 L289 111 L275 100 Z",
      pivot: "74% 34%", action: "swing",
    },
    interpreter_translator: {
      path: "M241 124 H296 L393 232 L385 301 H342 L341 238 L300 200 L242 159 Z",
      pivot: "91% 99%", action: "mic",
    },
  },
};
