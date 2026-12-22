// The careers in the browser. They come in parts, each loaded when it is first needed (src/data/split.ts makes them):
// - cards:   what the lists, the filters and the test need, for all careers. Loaded with the first page.
// - search:  the same careers with their texts and search words. Loaded when the visitor leaves the first page.
// - details: the rest, in a few files of many careers each. Loaded for the careers that are used.
import type { CareerCard, CareerDataset, CareerDetails, CareerTexts, DetailedCard, SearchableCard } from "../types/career.ts";
import { unpack, type Packed } from "./columns.ts";
import { createPart, createSignal, together, type Load, type Part } from "./part.ts";
import type { CareerFiles } from "./split.ts";

/** A file's address, or in the single-file build what is in it. */
export type CareerFile = string | Packed;

async function read(file: CareerFile, signal: AbortSignal): Promise<unknown[]> {
  if (typeof file !== "string") return unpack(file);
  const res = await fetch(file, { signal });
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  return unpack((await res.json()) as Packed);
}

export interface Careers {
  /** What is known before any career is loaded: `cards` is empty. */
  empty: CareerDataset;
  cards: Part<CareerDataset>;
  search: Part<CareerDataset<SearchableCard>>;
  /** The careers with their details, or null while a file is missing. */
  withDetails: <Card extends CareerCard>(cards: readonly Card[]) => (Card & CareerDetails)[] | null;
  detailsLoad: (cards: readonly CareerCard[]) => Load;
  loadDetails: (cards: readonly CareerCard[]) => Promise<DetailedCard[]>;
  /** For React: `version` changes whenever a part does. */
  subscribe: (onChange: () => void) => () => void;
  version: () => number;
}

export function createCareers(files: CareerFiles<CareerFile>): Careers {
  const { changed, subscribe, version } = createSignal();
  const empty: CareerDataset = { ...files.core, cards: [] };
  const fileOf = new Map<string, number>();

  const cards = createPart(async (signal) => {
    const list = (await read(files.cards, signal)) as (CareerCard & { file: number })[];
    return {
      ...files.core,
      cards: list.map(({ file, ...card }): CareerCard => {
        fileOf.set(card.slug, file);
        return card;
      }),
    };
  }, changed);

  const search = createPart(async (signal) => {
    const [data, texts] = await Promise.all([cards.load(), read(files.texts, signal) as Promise<CareerTexts[]>]);
    return { ...data, cards: data.cards.map((card, n) => ({ ...card, ...texts[n] })) };
  }, changed);

  const details = files.details.map((file) =>
    createPart(async (signal) => {
      const list = (await read(file, signal)) as (CareerDetails & { slug: string })[];
      return new Map(list.map((career) => [career.slug, career]));
    }, changed)
  );
  const partsFor = (used: readonly CareerCard[]) => [...new Set(used.map((card) => details[fileOf.get(card.slug)!]))];

  const withDetails: Careers["withDetails"] = (used) => {
    const found = used.flatMap((card) => {
      const more = details[fileOf.get(card.slug)!].value?.get(card.slug);
      return more ? [{ ...card, ...more }] : [];
    });
    return found.length === used.length ? found : null;
  };

  return {
    empty,
    cards,
    search,
    withDetails,
    detailsLoad: (used) => together(partsFor(used)),
    loadDetails: async (used) => {
      await Promise.all(partsFor(used).map((part) => part.load()));
      return withDetails(used)!;
    },
    subscribe,
    version,
  };
}
