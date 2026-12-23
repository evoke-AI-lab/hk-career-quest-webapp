// Splits data/careers_oss.json into the files the browser loads, when the app is built (scripts/vite-career-data.ts).
// The JSON file stays the only source: nothing made here is kept in the repository.
import type { CareerDataset, SourceCareer } from "../types/career.ts";
import { pack, type Packed } from "./columns.ts";

type Field = keyof SourceCareer;

/** Which file each field goes to. A field of the source that is in none of these lists stops the build. */
const FIELDS = {
  /** `CareerCard`: loaded with the first page. */
  cards: [
    "slug", "title_en", "title_tc", "onet_title", "art_key", "soc", "soc_group", "featured", "hkqf", "track",
    "riasec_top3", "riasec", "skills", "csd", "lwb", "ugc", "dse", "ai_tier", "style", "study_en", "study_tc",
  ],
  /** `CareerTexts`: loaded when the visitor leaves the first page. */
  texts: ["hook_en", "hook_tc", "tags"],
  /** `CareerDetails`: loaded for the careers that are used, `CAREERS_IN_A_FILE` at a time. */
  details: [
    "quests_en", "quests_tc", "knowledge", "abilities", "software", "dse_note_en", "dse_note_tc", "alt_en", "alt_tc",
    "reg_en", "reg_tc", "ai_note_en", "ai_note_tc", "rel_deck", "urls",
  ],
  /** Not shown by the app, so not sent. */
  unused: ["id", "realm", "job_zone", "tskills", "work_styles", "onet_edu", "rel_ext"],
} as const satisfies Record<string, readonly Field[]>;

/** About 15 KB compressed for one file, and 12 requests at most for all careers. */
const CAREERS_IN_A_FILE = 77;

export interface CareerFiles<File> {
  /** Everything but the careers: part of the script itself. */
  core: Omit<CareerDataset, "cards">;
  /** The `CareerCard` of every career, in the order of the source, with the number of its file in `details`. */
  cards: File;
  /** The `CareerTexts` of every career, in the same order. */
  texts: File;
  /** The `CareerDetails`, with the slug of each career. */
  details: File[];
}

const pick = (career: SourceCareer, fields: readonly Field[]) =>
  Object.fromEntries(fields.map((field) => [field, career[field]]));

export function splitCareers({ cards: careers, ...core }: CareerDataset<SourceCareer>): CareerFiles<Packed> {
  const known = Object.values(FIELDS).flat() as string[];
  for (const career of careers) {
    const fields = Object.keys(career);
    const problem = fields.find((f) => !known.includes(f)) ?? known.find((f) => !fields.includes(f));
    if (problem) throw new Error(`careers_oss.json: field "${problem}" of ${career.slug} is unknown or missing (src/data/split.ts)`);
  }
  if (new Set(careers.map((c) => c.slug)).size !== careers.length) throw new Error("careers_oss.json: a slug is there twice");
  // The first page says how many careers there are before it has loaded them.
  if (core.meta.card_count !== careers.length) throw new Error("careers_oss.json: meta.card_count is not the number of careers");

  // Careers of the same trade share a file: they have much in common, and one is often opened after the other.
  const byTrade = [...careers].sort((a, b) => (a.soc < b.soc ? -1 : 1));
  const file = new Map(byTrade.map((career, n) => [career.slug, Math.floor(n / CAREERS_IN_A_FILE)]));
  const details = Array.from({ length: Math.ceil(careers.length / CAREERS_IN_A_FILE) }, (_, n) =>
    pack(byTrade.filter((c) => file.get(c.slug) === n).map((c) => ({ slug: c.slug, ...pick(c, FIELDS.details) })))
  );

  return {
    core,
    cards: pack(careers.map((c) => ({ ...pick(c, FIELDS.cards), file: file.get(c.slug) }))),
    texts: pack(careers.map((c) => pick(c, FIELDS.texts))),
    details,
  };
}
