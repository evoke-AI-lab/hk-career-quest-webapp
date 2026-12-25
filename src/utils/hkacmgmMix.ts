// Estimate each hue's share across the visible 4:3 background at rest.
// Current uses the original HKACMGM CSS. For the trial, fit the two ellipse
// radii to the transparent pixels of each illustration, keeping their centres.
interface MixProfile {
  current: [number, number, number];
  second: string;
  third: string;
}

export const trialShares = [60, 25, 15] as const;
export const mixProfiles: Partial<Record<string, MixProfile>> = {
  arbitrator_mediator: { current: [77, 16, 7], second: "40.9% 60.2% at 16% -8%", third: "32.1% 36.4% at 80% -5%" },
  biotech_scientist: { current: [79, 14, 7], second: "56.5% 48% at 105% -10%", third: "58.2% 54.4% at -1% -4%" },
  data_ml_scientist: { current: [77, 14, 9], second: "36.6% 63.7% at -8% 5%", third: "28.4% 40.5% at 44% -5%" },
  cybersecurity_analyst: { current: [81, 12, 7], second: "46.1% 36.8% at 53% -6%", third: "58.3% 52.2% at 100% -5%" },
  ux_ui_designer: { current: [81, 14, 5], second: "68.3% 63.5% at 104% -16%", third: "47.1% 73.7% at -8% -7%" },
  airline_pilot: { current: [79, 15, 6], second: "51.3% 93% at 110% -9%", third: "64.2% 98.6% at -13% -2%" },
  architect: { current: [79, 14, 7], second: "43.5% 60% at -10% -9%", third: "89.1% 143.3% at 105% -4%" },
  psychologist: { current: [78, 15, 7], second: "66.6% 40.3% at 21% -5%", third: "60.7% 70.1% at 103% 1%" },
  actuary: { current: [81, 13, 6], second: "62.8% 39.4% at 105% -8%", third: "86.4% 105.4% at -10% -7%" },
  robotics_eng: { current: [80, 13, 7], second: "72.9% 55.9% at 106% -9%", third: "87.8% 146.3% at -7% -6%" },
  env_scientist: { current: [78, 14, 8], second: "58.5% 62.2% at 110% -11%", third: "47.3% 44.2% at -4% 96%" },
  social_worker: { current: [81, 13, 6], second: "74.9% 55.2% at 105% -12%", third: "46.8% 49.8% at 0% -8%" },
  lawyer: { current: [80, 14, 6], second: "88.2% 165.7% at -10% 2%", third: "48.3% 80.2% at 111% 102%" },
  interpreter_translator: { current: [80, 15, 5], second: "67% 81.7% at 106% -9%", third: "52.8% 67% at -7% -9%" },
  secondary_teacher: { current: [79, 14, 7], second: "43% 44.3% at 101% -5%", third: "37% 45.3% at -2% -6%" },
  fire_rescue_officer: { current: [78, 16, 6], second: "67.8% 84.5% at 110% 99%", third: "55.2% 62.9% at -4% -9%" },
  game_animator: { current: [77, 15, 8], second: "39.6% 45.4% at -8% -7%", third: "78.8% 112.6% at 101% 14%" },
  fashion_designer: { current: [79, 13, 8], second: "56.6% 45.4% at 104% -6%", third: "56.2% 59.5% at 1% -6%" },
  music_sound_producer: { current: [81, 13, 6], second: "58.5% 54.7% at -9% -9%", third: "52.4% 62.5% at 106% -10%" },
  executive_chef: { current: [77, 16, 7], second: "68% 64.5% at 107% -11%", third: "58.3% 64.6% at -6% -5%" },
};

export function mixZones(key: string) {
  const profile = mixProfiles[key];
  return profile && {
    "--hk-second-zone": profile.second,
    "--hk-third-zone": profile.third,
  };
}
