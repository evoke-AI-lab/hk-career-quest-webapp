export type LoadState = "idle" | "loading" | "ready" | "failed";

export interface Load {
  readonly state: LoadState;
  /** How often it failed in a row. Still counted while it is tried again. */
  readonly failures: number;
}

/** Something that is loaded once, when it is first needed. After a failure, `load` tries again. */
export interface Part<T> extends Load {
  readonly value: T | null;
  load: () => Promise<T>;
}

/** A download that has not finished after this time counts as failed, so that the visitor can try again. */
export const TIMEOUT_MS = 60_000;

/** Several parts seen as one: failed when one of them is, ready when all are. */
export function together(parts: readonly Load[]): Load {
  const states = parts.map((part) => part.state);
  return {
    state: (["failed", "loading", "idle"] as const).find((state) => states.includes(state)) ?? "ready",
    failures: Math.max(0, ...parts.map((part) => part.failures)),
  };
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

/**
 * `read` gets a signal that stops it when the time is up. What does not listen to it, such as an import(), goes on, but is
 * no longer waited for. It also gets the number of failures before this attempt.
 */
export function createPart<T>(read: (signal: AbortSignal, failures: number) => Promise<T>, onChange: () => void): Part<T> {
  let state: LoadState = "idle";
  let failures = 0;
  let value: T | null = null;
  let loading: Promise<T> | null = null;

  const become = (next: LoadState) => {
    state = next;
    onChange();
  };

  const readInTime = () =>
    new Promise<T>((resolve, reject) => {
      const limit = new AbortController();
      const timer = setTimeout(() => {
        limit.abort();
        reject(new Error(`No answer after ${TIMEOUT_MS} ms`));
      }, TIMEOUT_MS);
      read(limit.signal, failures)
        .then(resolve, reject)
        .finally(() => clearTimeout(timer));
    });

  return {
    get state() {
      return state;
    },
    get failures() {
      return failures;
    },
    get value() {
      return value;
    },
    load() {
      if (!loading) {
        loading = readInTime().then(
          (result) => {
            value = result;
            failures = 0;
            become("ready");
            return result;
          },
          (error: unknown) => {
            loading = null;
            failures++;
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
