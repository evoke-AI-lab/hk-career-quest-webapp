import { useSyncExternalStore } from "react";
import { createPart, createSignal } from "../data/part.ts";

const signal = createSignal();

/** The components of views.ts, loaded when the visitor leaves the first page. */
export const views = createPart(() => import("./views.ts"), signal.changed);

export function useViews() {
  useSyncExternalStore(signal.subscribe, signal.version);
  return views;
}
