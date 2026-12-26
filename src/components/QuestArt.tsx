import type { CSSProperties } from "react";
import type { CareerCard, CareerDataset, Lang } from "../types/career.ts";
import { getArtProps } from "../utils/layeredArt.ts";
import type { RiasecKey } from "../types/career.ts";
import { Insignia } from "./CardInsignia.tsx";

// Left and right landmarks stay at the waterline as the space in between
// grows. Short phone screens crop sky and water before the illustrations.
export function HarbourScene() {
  return <div className="journey-harbour" aria-hidden="true">
    <svg viewBox="0 0 1440 344" preserveAspectRatio="xMidYMax slice" fill="none" focusable="false">
      <g fill="var(--mist)">
        <path d="M0 119 54 94l32 5 71-34 82 29 52 31 38-6 73 30 40-3 30 19 103-24 28-12 49 15 51 30 79-65 44-4 37-23 22 2 53-31 52 20 48-9 41 22 94 41 128-61 44-4 39-34 36 11 60-19v209H0Z"/>
        <path d="M0 51h86l8-4H67a22 22 0 0 0-39-13A27 27 0 0 0 0 15zm348 32h131l-14-5h-16a27 27 0 0 0-46-15 15 15 0 0 0-21 14h-14zM1180 40h182l-18-6h-13a16 16 0 0 0-23-13 29 29 0 0 0-55 4 20 20 0 0 0-25 9z" fill="var(--cloud)"/>
      </g>
      <path fill="var(--far)" d="M0 115h43v16h18v-25h23v24h42V97h23v32h28v25h43v-44h33v54h12v-24h22v-21h26v44h44v-27h24v52h31v-35h20v23h35v-18h23v14h21v-31h27v44h37v-22h24v16h85v-24h18v39h42v-31h41v28h31v-56h29v14h16v24h29v-44h47v-18h29v57h21v-38h23v-27h27v29h12v34h75v-17h21v-30h32v48h27v-14h56V85h22v33h31v54h44V91h34v-14h24v58h56v66H0z"/>
      <g fill="var(--city)" stroke="var(--city)" strokeLinejoin="round" strokeWidth="2">
        <path d="M0 207v-67h35v33h17V96l15-8 16 9v110zm93 0v-82h25v24h11v-39h20v97zM162 207V67l6-14V35l5-8h20l4 8v18l7 14v140zm60 0v-76h27v43h33v33zM288 207V75l38 37v95zM293 72V44m12 38V51m33 156v-44h35v-41h21v85zm78 0v-60h22v32h17v28zm45 0v-26h38v26zm47 0v-40l21-7 21 7v40zm52 0v-23h69v23zM1000 208v-47h30v-28h17v75zm58 0V98h39v110zm51 0v-79h23v68h14v11zm112 0v-42h14v-54h37v96zm67 0V78l15-17h14l12 17v130zm51 0v-91h25v35h39v-46h41v102z"/>
        <path d="M768 208v-19l22-12 51 7 69-17 45 13 43-11v39z"/>
        <path d="M-10 204H1450v7H-10" />
        <g stroke="var(--window)" fill="none">
          <path d="M173 38v157m9-150v150m10-157v157M292 90l30 29-30 31 30 32m-30-64 30 32-30 32m-226-77v90m8-91v91m51-38h11M229 141h13m-13 7h13m-13 7h13m-13 7h13m137-20h10m-10-7h10M1065 106h25m-25 8h25m-25 7h25M1296 83h25m-25 7h25m-25 7h25m-25 7h25M1303 69v126m11-127v127m-71-70h20m-20 7h20m-20 7h20m-20 7h20"/>
          <path d="m770 194 22-9 50 7 67-18 46 13 43-11"/>
        </g>
        <g transform="translate(1182 163)" fill="none">
          <circle r="39" strokeWidth="4"/><circle r="31" strokeWidth="1"/>
          <path d="M0-38v76M-38 0h76M-27-27l54 54m0-54-54 54M-15-35l30 70m20-50-70 30m0-30 70 30M15-35l-30 70" strokeWidth="1.3"/>
          <path d="M-19 43 0 0l19 43" strokeWidth="5"/>
          {Array.from({length:16},(_,i)=><rect key={i} x="-3" y="-44" width="6" height="5" rx="2" transform={`rotate(${22.5*i})`} fill="var(--city)"/>)}
        </g>
      </g>
      <path d="M0 211h1440v133H0z" fill="var(--water)"/>
      <g stroke="var(--foam)" strokeLinecap="round">
        <path strokeWidth="3" d="M0 220h92m18 0h106m28 0h216m17 0h49m210 0h250m46 0h72m24 0h239m18 0h55M29 236h188m35 0h58m145 0h104m151 0h154m211 0h160m19 0h80M107 253h163m386 0h145m126 0h279m79 0h154M17 273h127m178 0h68m33 0h232m393 0h162m98 0h93M140 307h212m58 0h103m240 0h270m97 0h63"/>
        <path strokeWidth="5" d="M0 289h111m154 0h25m428 1h216m225-1h120M114 325h80m70 0h126m692 0h73m48 0h220"/>
      </g>
      <g transform="translate(79 168)" strokeLinecap="round" strokeLinejoin="round">
        <path d="M52-103V85M13-57V83M96-43V86" stroke="var(--mast)" strokeWidth="3"/>
        <g fill="var(--sail)">
          <path d="M49-98Q-9-66 31 64l35-14Q49-24 49-98Z"/>
          <path d="M8-55Q-28-33-15 48l32 13Q5 1 8-55Z"/>
          <path d="M92-38Q63-23 80 52l38 6Q96 16 92-38Z"/>
        </g>
        <path d="m28-71 21-9M20-39l31-13M18-9l36-14M21 19 57 6M26 44l35-14M-9-31l17-7m-25 31L9-14m-26 34 28-6m67-17 18-10m-20 34 27-9m-23 26 30-5" stroke="var(--mast)" strokeWidth="2.5" opacity=".6"/>
        <path fill="var(--mast)" d="M-26 67Q43 89 135 63L110 93H-8Z"/>
        <path fill="var(--ivory)" d="M-4 79Q45 89 117 75l-4 6Q42 92-4 84Z"/>
        <path d="M-35 95H24m17 0h86M2 103h86" stroke="var(--cloud)" strokeWidth="4"/>
      </g>
      <path d="M98 17q12-1 17 6 2-9 13-12M241 68q8-1 11 5 2-7 10-9m715 23q12-1 17 6 2-9 13-12m2-11q6-1 10 4 2-6 9-8m352-53q9-1 12 5 2-7 9-9" stroke="var(--city)" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  </div>;
}

export function Twinkles() {
  return <svg className="journey-sparks" viewBox="0 0 420 300" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeLinecap="round" strokeWidth="3">
      <path d="m37 46-9-17m1 32L8 54m47-18-1-20M382 237l17 10m-26 7 5 19"/>
      <path d="M15 228q10-10 5-19t-14 0q-5 13 13 14t25-14" opacity=".5"/>
      <path d="M365 12q2 22 21 23-20 3-21 24-3-22-22-24 20-2 22-23ZM18 164q1 14 13 16-12 2-13 15-2-13-14-15 13-2 14-16Z" fill="#ffd766" strokeLinejoin="round"/>
      <path d="M413 93v17m-8-9h16M41 256v12m-6-6h12" strokeWidth="4"/>
    </g>
  </svg>;
}

function Ticket({card,lang}:{card:CareerCard; lang:Lang}) {
  const [first, second, third] = card.riasec_top3.split("") as RiasecKey[];
  const ink = (code: RiasecKey) => `var(--hk-${code.toLowerCase()})`;
  const style = { "--a": ink(first), "--b": ink(second), "--c": ink(third), "--card-texture": `var(--stock-${first}, none)` } as CSSProperties;
  return <div className="start-ticket" style={style}>
    <div className="ticket-portrait">
      <img src={getArtProps(card.art_key || card.slug).src} alt="" width="800" height="600" />
    </div>
    <div className="ticket-name"><Insignia code={first} />{lang==="tc" ? card.title_tc : card.title_en}</div>
    <div className="ticket-tail"><span>HKHC {String(card.id).padStart(3,"0")}</span><span>✦</span></div>
  </div>;
}

export function FirstHand({data, lang}:{data:CareerDataset;lang:Lang}) {
  return <div className="start-art" aria-hidden="true">
    <Twinkles />
    {["airline_pilot","zoologists_wildlife_biologists","game_animator"].map(key=>{
      const card = data.cards.find(c => c.art_key === key);
      return card && <Ticket key={key} card={card} lang={lang} />;
    })}
  </div>;
}

export function ActivityScene({picture}:{picture: string}) {
  return <div className="activity-scene" aria-hidden="true">
    <div className="activity-mat">
      <div className="activity-window"><img src={getArtProps(picture).src} alt="" width={800} height={600} draggable="false" /></div>
    </div>
    <Twinkles />
  </div>;
}
