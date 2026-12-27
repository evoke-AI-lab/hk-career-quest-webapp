import highPoints from "./onetHighPoints.json" with { type: "json" };
import type { CareerCard } from "../types/career.ts";

// Official O*NET 31.1 IH positions. A zero means there is no further letter.
// Do not pad with the study deck's highest remaining OI ratings.
const codes: Readonly<Record<string, string>> = highPoints;
export const onetCode = (card: Pick<CareerCard, "soc">) => codes[card.soc] ?? "";

// O*NET's linear 0–100 display scale for a 1–7 Occupational Interest rating.
// https://www.onetonline.org/help/online/scales
export const interestScale = (rating: number) => (rating - 1) / 6 * 100;
