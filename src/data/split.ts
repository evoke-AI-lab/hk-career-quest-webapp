// Splits data/careers_oss.json into the files the browser loads, when the app is built (scripts/vite-career-data.ts).
// The JSON file stays the only source: nothing made here is kept in the repository.
import type { CareerDataset, SourceCareer } from "../types/career.ts";
import { pack, type Packed } from "./columns.ts";

type Field = keyof SourceCareer;

/** Which file each field goes to. A field of the source that is in none of these lists stops the build. */
const FIELDS = {
  /** The index used by the library, score engine and basic filters. */
  cards: ["id", "slug", "soc", "soc_group", "featured", "art_key", "title_en", "title_tc", "onet_title", "riasec_top3", "riasec", "dse", "style", "skills"],
  /** Bilingual copy and reference keys travel with each front. */
  texts: ["hook_en", "hook_tc", "tskills", "hk", "urls", "tags"],
  /** Loaded in small groups for the backs and full occupation details. */
  details: ["knowledge", "abilities", "quests_en", "quests_tc", "description", "tasks", "activities", "topicBasis", "rel_deck"],
  /** Source-only fields. No information about an individual is stored here. */
  unused: ["realm"],
} as const satisfies Record<string, readonly Field[]>;

/** Small compressed batches, and 12 requests at most for all careers. */
const CAREERS_IN_A_FILE = 77;
export const FIRST_BATCH = 24;

export interface CareerFiles<File> {
  /** Everything but the careers: part of the script itself. */
  core: Omit<CareerDataset, "cards">;
  /** Complete fronts for the initial gallery batch with their detail file numbers. */
  cards: File;
  /** The rest of the library, in the same format, loaded for scrolling, search and reports. */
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

  const fronts = careers.map(c => ({
    ...pick(c, FIELDS.cards), ...pick(c, FIELDS.texts), file: file.get(c.slug),
  }));
  return {
    core,
    cards: pack(fronts.slice(0, FIRST_BATCH)),
    texts: pack(fronts.slice(FIRST_BATCH)),
    details,
  };
}
