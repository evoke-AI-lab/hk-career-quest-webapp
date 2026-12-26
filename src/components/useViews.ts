import { careers, quietly, useCareers } from "../data/useCareers.ts";
import { together } from "../data/part.ts";
import { useEffect, useSyncExternalStore } from "react";
import { createPart, createSignal } from "../data/part.ts";

/** The file name of the script made from views.ts. The build fills it in (vite.config.ts). */
const FILE = "__VIEWS_FILE__";

const signal = createSignal();

/** The components of views.ts, loaded when the visitor leaves the first page. */
export const views = createPart(
  // While a download hangs, importing the same address again only waits for that download. With another address it is a
  // new one.
  (_signal, failures): Promise<typeof import("./views.ts")> =>
    failures > 0 && import.meta.env.PROD
      ? import(/* @vite-ignore */ `./${FILE}?attempt=${failures + 1}`)
      : import("./views.ts"),
  signal.changed
);

export function useViews(active = false) {
  useEffect(() => { if (active) quietly(views.load()); }, [active]);
  useSyncExternalStore(signal.subscribe, signal.version);
  return views;
}

/** Only load the full index when it is needed. An unsuccessful request
 * leaves the existing gallery, filters, answers and saved cards intact. */
export function useFullLibrary(active: boolean) {
  const later = useViews(active);
  const { search } = useCareers();
  useEffect(() => { if (active) quietly(search.load()); }, [active, search]);
  return {
    extra: search.value ? later.value : null,
    load: together([later, search]),
    retry: () => quietly(Promise.all([later.load(), careers.search.load()])),
  };
}
