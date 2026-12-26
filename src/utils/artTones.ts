import type { RiasecKey } from "../types/career.ts";

// Fixed print colours keep each suit consistent in light and dark themes.
// The smaller accents need stronger contrast, especially slate against blue.
type Palette = {
  field: [shadow: string, shade: string, ink: string, light: string, tint: string];
  accent: [ink: string, light: string];
};

const tones: Record<RiasecKey, Palette> = {
  R: { field: ["#62212c", "#ad3e18", "#ee6527", "#ffa345", "#ffdfa2"], accent: ["#ef481e", "#ffa366"] },
  I: { field: ["#172768", "#2245ba", "#187ae6", "#49c7ff", "#baefff"], accent: ["#1367d5", "#5fc0ff"] },
  A: { field: ["#491553", "#a41f70", "#e73384", "#ff779a", "#ffd4cc"], accent: ["#d92066", "#ff90b4"] },
  S: { field: ["#093767", "#007574", "#0ab594", "#72e4b9", "#dcffc5"], accent: ["#038e62", "#62dfae"] },
  E: { field: ["#703313", "#c67714", "#ffa91c", "#ffd251", "#fff0ac"], accent: ["#ffb122", "#ffe575"] },
  C: { field: ["#1a2755", "#3f5085", "#6385b1", "#9ac6e5", "#e2f1ff"], accent: ["#344961", "#99adc2"] },
};

export function artTones(codes: string) {
  const first = tones[codes[0] as RiasecKey] ?? tones.C;
  const second = tones[codes[1] as RiasecKey] ?? first;
  const third = tones[codes[2] as RiasecKey] ?? second;
  return {
    "--main-shadow": first.field[0],
    "--main-shade": first.field[1],
    "--main-ink": first.field[2],
    "--main-light": first.field[3],
    "--main-tint": first.field[4],
    "--second-ink": second.accent[0],
    "--second-light": second.accent[1],
    "--third-ink": third.accent[0],
    "--third-light": third.accent[1],
  };
}
