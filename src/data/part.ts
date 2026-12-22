export type LoadState = "idle" | "loading" | "ready" | "failed";

/** Something that is loaded once, when it is first needed. After a failure, `load` tries again. */
export interface Part<T> {
  readonly state: LoadState;
  readonly value: T | null;
  load: () => Promise<T>;
}

/** Tells React that a part changed: `subscribe` and `version` are for `useSyncExternalStore`. */
export function createSignal() {
  const watchers = new Set<() => void>();
  let version = 0;
  return {
    changed: () => {
      version++;
      for (const watcher of watchers) watcher();
    },
    subscribe: (onChange: () => void) => {
      watchers.add(onChange);
      return () => void watchers.delete(onChange);
    },
    version: () => version,
  };
}

export function createPart<T>(read: () => Promise<T>, onChange: () => void): Part<T> {
  let state: LoadState = "idle";
  let value: T | null = null;
  let loading: Promise<T> | null = null;

  const become = (next: LoadState) => {
    state = next;
    onChange();
  };

  return {
    get state() {
      return state;
    },
    get value() {
      return value;
    },
    load() {
      if (!loading) {
        loading = read().then(
          (result) => {
            value = result;
            become("ready");
            return result;
          },
          (error: unknown) => {
            loading = null;
            become("failed");
            throw error;
          }
        );
        become("loading");
      }
      return loading;
    },
  };
}
