import { useRef, useState } from "react";
import { Check, Columns2, Plus, Search, X } from "lucide-react";
import { ui } from "../../lib/i18n.ts";
import type { CareerCard, Lang } from "../types/career.ts";
import "./coachCards.css";

interface Props {
  lang: Lang;
  cards: CareerCard[];
  selected: CareerCard[];
  compareCards: CareerCard[];
  disabled: boolean;
  onChange: (cards: CareerCard[]) => void;
}

export function CoachCards({ lang, cards, selected, compareCards, disabled, onChange }: Props) {
  const l = ui(lang);
  const panel = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const [editing,setEditing] = useState(false);
  const [query,setQuery] = useState("");
  const [limit,setLimit] = useState(12);
  const [draft,setDraft] = useState<CareerCard[]>([]);
  const title = (card: CareerCard) => lang === "tc" ? card.title_tc : card.title_en;
  const open = () => {
    setDraft(selected);
    setQuery("");
    setLimit(12);
    setEditing(true);
    panel.current?.showModal();
    search.current?.focus();
  };
  const term = query.toLowerCase().trim().replace(/^hkhc[.· #–-]*/, "").replace(/^#/, "");
  const results = editing ? cards.filter(c => !term || (/^\d+$/.test(term) ? c.id === Number(term)
    : (c.title_tc + " " + c.title_en).toLowerCase().includes(term))) : [];
  const toggle = (item: CareerCard) => {
    setDraft(old => old.includes(item) ? old.filter(c => c !== item) : [...old, item].slice(0, 3));
  };
  function chips(items: CareerCard[], remove: (item: CareerCard) => void) {
    return items.length > 0 && <div className="coach-selections">
      {items.map(c => <button type="button" disabled={disabled} key={c.id}
        aria-label={l("removeReference",{title:title(c)})} onClick={() => remove(c)}>
        {title(c)}<X size={15} aria-hidden="true" />
      </button>)}
    </div>;
  }
  return <div className="coach-refs">
    <button type="button" className="coach-add" aria-haspopup="dialog" disabled={disabled}
      id="advisor-cards" onClick={open}><Plus size={16}/>{l(selected.length ? "editReferences" : "selectReference")}
      <span>{selected.length}/3</span>
    </button>
    {chips(selected, item => onChange(selected.filter(c => c !== item)))}
    <dialog ref={panel} className="coach-editor" aria-labelledby="coach-editor-title"
      onKeyDown={e => {if (e.key === "Escape") e.stopPropagation()}}
      onCancel={e => e.stopPropagation()} onClose={e => {e.stopPropagation();setEditing(false)}}>
      <header>
        <h3 id="coach-editor-title">{l("selectReference")}</h3>
        <button type="button" className="icon-pill-btn" aria-label={l("panelCancel")} onClick={() => panel.current?.close()}><X size={20}/></button>
      </header>
      <label className="coach-search"><Search size={18} />
        <input type="search" id="advisor-card-search" ref={search} placeholder={l("searchReference")}
          autoComplete="off" aria-label={l("searchReference")} value={query}
          onChange={e => {setQuery(e.target.value);setLimit(12);}}/>
      </label>
      <div className="coach-pick-tools">
        {compareCards.length > 0 && <button type="button" id="advisor-import-compare" onClick={() => setDraft(compareCards.slice(0,3))}>
          <Columns2 size={16}/>{l("useCompare")}</button>}
        {draft.length > 0 && <button type="button" onClick={() => setDraft([])}>{l("clearRefs")}</button>}
      </div>
      {chips(draft, toggle)}
      <p aria-live="polite">{l(draft.length === 3 ? "maxRefs" : "referenceHelp")}</p>
      <div className="coach-results" key={query}>
        {results.slice(0,limit).map(c => <button type="button" key={c.slug} data-choice-id={c.id}
          disabled={draft.length >= 3 && !draft.includes(c)} aria-pressed={draft.includes(c)} onClick={() => toggle(c)}>
          <small>HKHC {String(c.id).padStart(3,"0")}</small><span>{title(c)}</span>
          {draft.includes(c) ? <Check size={18}/> : <Plus size={17}/>}
        </button>)}
        {results.length > limit && <button type="button" onClick={() => setLimit(limit+24)}>{l("loadMore",{n:String(Math.min(24,results.length-limit))})}</button>}
        {results.length === 0 && <p>{l("noCards")}</p>}
      </div>
      <footer><strong>{l("coachSelected",{n:String(draft.length)})}</strong>
        <button id="advisor-cards-done" type="button" className="btn-primary"
          onClick={() => { onChange(draft);panel.current?.close(); }}>{l("done")}</button>
      </footer>
    </dialog>
  </div>;
}
