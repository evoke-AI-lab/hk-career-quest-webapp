import type { RiasecKey } from "../types/career";

// The six dies share the same octagonal brass surround. Each has a different
// silhouette so readers can also tell the suits apart without using colour.
const dies = {
  R: <path d="M-14-8l7-7 4 1 3 4-4 4-3-1-4 4zm16 6 9 9c4 4-1 9-5 5l-8-10zm12-9a8 8 0 0 1-9 10L-7 12c-4 4-9-1-5-5L0-5a8 8 0 0 1 10-9l-6 6 4 4z" />,
  I: <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
    <circle cx="-3" cy="-3" r="10" />
    <path d="m5 5 8 8" strokeWidth="5"/>
    <path fill="currentColor" stroke="none" d="M-3-10Q-2-4 4-3-2-2-3 4-4-2-10-3-4-4-3-10M11-15l1.4 3.6L16-10l-3.6 1.4L11-5 9.6-8.6 6-10l3.6-1.4Z"/>
  </g>,
  A: <g>
    <path d="m-14 12 4-15 12-6 7 7-6 12-15 4 9-9a3.5 3.5 0 1 0-2-2zM4-11l4-4 7 7-4 4z"/>
    <path d="M-10-15q1 5 6 6-5 1-6 6-1-5-6-6 5-1 6-6M11 5q.5 3.5 4 4-3.5.5-4 4-.5-3.5-4-4 3.5-.5 4-4"/>
  </g>,
  S: <path d="M0-10c-6-9-16 0 0 10 16-10 6-19 0-10Zm-14 1q3-1 4 8l4 4-2-4q1-3 5 2l2 4v8h-4l-9-10zm28 0q-3-1-4 8L6 3l2-4q-1-3-5 2L1 5v8h4l9-10z"/>,
  E: <path fillRule="evenodd" d="M-16-2 15-14 6 15l-8-9-7 6 1-10zM-6 1l-1 6L9-9z"/>,
  C: <path d="M-16-7 0-15 16-7 0 1Zm0 7 4-2L0 4l12-6 4 2L0 8Zm0 7 4-2L0 11l12-6 4 2L0 15Z"/>,
};

export function Insignia({ code }: {code: RiasecKey}) {
  return (
    <svg viewBox="0 0 64 64" className="quest-insignia" aria-hidden="true" focusable="false">
      <g transform="translate(32 32)">
        <path fill="#14172a" stroke="#ffdf8b" strokeWidth="1.3" d="m0-30 20 7 9 18-3 18-15 14L0 31l-11-4-15-14-3-18 9-18Z"/>
        <path fill="#ffda78" d="M0-28 18-21 26-5 23 12 9 25 0 28-9 25-23 12-26-5-18-21Z"/>
        <path fill="#fff4ce" d="M0-28 18-21 0-16-23 12-26-5-18-21Z"/>
        <path fill="#bc7736" d="M0 28 9 25 23 12 26-5 14 12Z"/>
        <circle fill="#111525" r="21.5"/>
        <circle r="18.8" fill="var(--frame-outer)" stroke="#fff" strokeOpacity=".58" strokeWidth="1"/>
        <path d="M-18 3Q-3-7 16-9A18.4 18.4 0 0 0-18 3" fill="white" opacity=".27" />
        <g fill="currentColor">{dies[code]}</g>
        <path fill="#fff8d4" d="M19-29l1.8 8.4L29-19l-8.2 1.8L19-9l-1.8-8.2L9-19l8.2-1.6Z"/>
        <path fill="#fff" d="m-19 10 1.2 5.8L-12 17l-5.8 1.2L-19 24l-1.2-5.8L-26 17l5.8-1.2Z"/>
      </g>
    </svg>
  );
}

// A single engraved skyline. Paths are self-contained for offline and PDF
// exports, where a card can be detached from the rest of the page.
export function Harbour() {
  return (
    <svg className="quest-harbour" aria-hidden="true" focusable="false" viewBox="0 0 320 54" fill="none">
      <g stroke="currentColor" strokeLinejoin="round" strokeWidth="1.45">
        <path opacity=".6" d="M0 47 27 40l9 1 23-11 31 8 17-7 19 3 31-13 17 5 10-1 36 12 13-2 32-17 14 2 41-12"/>
        <path fill="var(--night)" d="M6 48h35v-4h8v-9h6v8h7V30h11v17h9V28l3-6h8l3 6v19h11V36h5V26h10v8h6v12h8V31h12v12h5V20l5-1V13h8v8l5 2v21h6V30h7v16h6V26h5V16h4V9h7v8h5v14h5v16h6V34h10v9h5V12l10 11v24h5V35h7V16l4-7h8l4 7v30h6V31h7v8h6V20h7v-7h8v13h11v22Z"/>
        <path d="M202 0v10m-5 7h13m-15 5h16m-21 10h26m21-25v8m6-7v10m-6-5 10 10-10 12 10 11m-10-23h10m-10 12h10m18-22v32m4-32v32m-6-27h9m-9 3h9M87 22v-7m4 7v-7m68 12h7m-7 5h7m-7 5h7M22 51h264m7 0h23"/>
        <circle cx="110" cy="34" r="11" fill="var(--night)"/>
        <path d="m110 23v22m11-11H99m3-8 16 16m-16 0 16-16m-14 22 6-14 6 14M60 16h14m-7-7v14m69-9h6m-3-3v6m145-11h9m-4-4v9" />
      </g>
    </svg>
  );
}

export function Flourish() {
  return <svg className="quest-glint" viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
    <path d="M10 1C11 9 13 11 21 12 13 13 11 15 10 23 9 15 7 13 0 12 7 11 9 9 10 1Zm9-1q.5 4.4 5 5-4.5.6-5 5-.6-4.4-5-5 4.4-.6 5-5Z"/>
  </svg>;
}
