// Resolve binary floating-point noise before comparing cutoffs, sorting or
// rounding a displayed half point. Equal evidence must give the same decision.
export const precise = (v: number) => Math.round(v * 1e12) / 1e12;
