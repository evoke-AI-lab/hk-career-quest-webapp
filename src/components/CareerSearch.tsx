import { useEffect, useRef, useState } from "react";

type Props = {
  id: string;
  label: string;
  query: string;
  onSearch: (value: string) => void;
};

// Keep the native input responsive without rendering the card grid for each
// keystroke. Wait for the committed text when using a Chinese input method.
export function CareerSearch({ id, label, query, onSearch }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const composing = useRef(false);
  const cancel = () => window.clearTimeout(timer.current);
  useEffect(() => cancel, []);

  function commit(value: string) {
    cancel();
    setDraft(null);
    if (value !== query) onSearch(value);
  }
  function edit(value: string) {
    cancel();
    if (!value && !composing.current) return commit("");
    setDraft(value);
    if (!composing.current) timer.current = window.setTimeout(() => commit(value), 150);
  }
  return <input id={id} type="search" autoComplete="off" enterKeyHint="search"
    aria-label={label} placeholder={label} value={draft ?? query} aria-busy={draft !== null}
    onCompositionStart={() => { composing.current = true; cancel(); }}
    onCompositionEnd={e => { composing.current = false; edit(e.currentTarget.value); }}
    onChange={e => edit(e.currentTarget.value)}
    onBlur={e => { composing.current = false; commit(e.currentTarget.value); }}
    onKeyDown={e => {
      if (e.key === "Enter" && !e.nativeEvent.isComposing && !composing.current) commit(e.currentTarget.value);
    }}/>
}
