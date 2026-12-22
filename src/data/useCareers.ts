import { useEffect, useSyncExternalStore } from "react";
import files from "virtual:career-data";
import type { CareerCard, CareerDetails } from "../types/career.ts";
import { createCareers } from "./careers.ts";
import type { LoadState } from "./part.ts";

export const careers = createCareers(files);

/** For a load nobody waits for: whether it failed is in the state of the part. */
export const quietly = (loading: Promise<unknown>) => void loading.catch(() => {});

// At once, not when React has drawn the first page: the download is under way by then.
quietly(careers.cards.load());

/** The careers. The component is drawn again whenever a part of them has loaded or failed. */
export function useCareers() {
  useSyncExternalStore(careers.subscribe, careers.version);
  return careers;
}

/** Loads the details of these careers and gives them, or null until they are all there. */
export function useDetails<Card extends CareerCard>(cards: Card[]) {
  useCareers();
  const slugs = cards.map((card) => card.slug).join(" ");
  const load = () => quietly(careers.loadDetails(cards));
  // oxlint-disable-next-line react/exhaustive-deps -- `cards` is a new list on every render; its slugs say if it changed.
  useEffect(load, [slugs]);
  return {
    detailed: careers.withDetails(cards) as (Card & CareerDetails)[] | null,
    state: careers.detailsState(cards) as LoadState,
    retry: load,
  };
}
