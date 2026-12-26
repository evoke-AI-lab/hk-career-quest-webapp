// The careers in the browser. They come in parts, each loaded when it is first needed (src/data/split.ts makes them):
// - cards: the first 24 complete fronts, enough to use the gallery.
// - search: all fronts, including these same 24. No duplicate downloads.
// - details: the rest, in a few files of many careers each. Loaded for the careers that are used.
import type { CatalogueCard, CareerDataset, CareerDetails, CareerCard } from "../types/career.ts";
import { unpack, type Packed } from "./columns.ts";
import { createPart, createSignal, together, type Load, type Part } from "./part.ts";
import type { CareerFiles } from "./split.ts";

/** A file's address, or in the single-file build what is in it. */
export type CareerFile = string | Packed;

interface FirstRequest extends HTMLScriptElement {
  earlyRead?: { controller: AbortController; response: Promise<Response | null> };
}

// Only the initial attempt may use the request started by index.html. Remove
// the reference immediately so a retry always gets a fresh response.
function fetchFile(file: string, signal: AbortSignal) {
  const tag = typeof document === "undefined" ? null : document.getElementById("first-careers") as FirstRequest | null;
  if (!tag?.earlyRead || tag.dataset.file !== file) return fetch(file, { signal });
  const { controller, response } = tag.earlyRead;
  delete tag.earlyRead;
  signal.addEventListener("abort", () => controller.abort(), { once: true });
  return response;
}

async function read(file: CareerFile, signal: AbortSignal): Promise<unknown[]> {
  if (typeof file !== "string") return unpack(file);
  const res = await fetchFile(file, signal);
  if (!res) throw new Error("The initial catalogue request failed");
  if (!res.ok) throw new Error(`${file}: HTTP ${res.status}`);
  return unpack((await res.json()) as Packed);
}

export interface Careers {
  /** What is known before any career is loaded: `cards` is empty. */
  empty: CareerDataset<CatalogueCard>;
  cards: Part<CareerDataset<CareerCard>>;
  search: Part<CareerDataset<CareerCard>>;
  /** The careers with their details, or null while a file is missing. */
  withDetails: <Card extends CatalogueCard>(cards: readonly Card[]) => (Card & CareerDetails)[] | null;
  detailsLoad: (cards: readonly CatalogueCard[]) => Load;
  loadDetails: <Card extends CatalogueCard>(cards: readonly Card[]) => Promise<(Card & CareerDetails)[]>;
  /** For React: `version` changes whenever a part does. */
  subscribe: (onChange: () => void) => () => void;
  version: () => number;
}

export function createCareers(files: CareerFiles<CareerFile>): Careers {
  const { changed, subscribe, version } = createSignal();
  const empty: CareerDataset<CatalogueCard> = { ...files.core, cards: [] };
  const fileOf = new Map<string, number>();

  const readFronts = async (file: CareerFile, signal: AbortSignal) => {
    const list = (await read(file, signal)) as (CareerCard & { file: number })[];
    return list.map(({ file: index, ...card }) => {
      fileOf.set(card.slug, index);
      return card;
    });
  };

  const cards = createPart(async signal => ({
    ...files.core,
    cards: await readFronts(files.cards, signal),
  }), changed);

  const search = createPart(async signal => {
    const [first, more] = await Promise.all([cards.load(), readFronts(files.texts, signal)]);
    return { ...first, cards: first.cards.concat(more) };
  }, changed);

  const details = files.details.map((file) =>
    createPart(async (signal) => {
      const list = (await read(file, signal)) as (CareerDetails & { slug: string })[];
      return new Map(list.map((career) => [career.slug, career]));
    }, changed)
  );
  const partsFor = (used: readonly CatalogueCard[]) => [...new Set(used.map((card) => details[fileOf.get(card.slug)!]))];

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
