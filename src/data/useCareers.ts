import { useEffect, useSyncExternalStore } from "react";
import files from "virtual:career-data";
import type { CareerCard, CareerDetails } from "../types/career.ts";
import { createCareers } from "./careers.ts";

export const careers = createCareers(files);

/** For a load nobody waits for: whether it failed is in the state of the part. */
export const quietly = (loading: Promise<unknown>) => void loading.catch(() => {});

// At once, not when React has drawn the first page: the download is under way by then.
quietly(careers.cards.load());

/** The catalogue only needs an update when its own request changes. */
export function useCareers() {
  useSyncExternalStore(careers.subscribe, () => careers.cards.state + careers.search.state);
  return careers;
}

/** Loads the details of these careers and gives them, or null until they are all there. */
export function useDetails<Card extends CareerCard>(cards: Card[], active = true) {
  // Keep a cached back visible through the return animation. Face-up cards
  // never initiate requests or rerender while unrelated batches arrive.
  useSyncExternalStore(careers.subscribe, () => active ? careers.detailsLoad(cards).state : "idle");
  const slugs = cards.map((card) => card.slug).join(" ");
  const retry = () => quietly(careers.loadDetails(cards));
  // oxlint-disable-next-line react/exhaustive-deps -- `cards` is a new list on every render; its slugs say if it changed.
  useEffect(() => { if (active && slugs) retry(); }, [slugs, active]);
  return {
    detailed: careers.withDetails(cards) as (Card & CareerDetails)[] | null,
    load: careers.detailsLoad(cards),
    retry,
  };
}
