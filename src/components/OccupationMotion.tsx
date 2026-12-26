import type { CSSProperties } from "react";
import "./occupationMotion.css";

type Point = [number, number];

function Signal({ at, colour = "#fff4b4", size = 12 }: {
  at: Point; colour?: string; size?: number;
}) {
  return (
    <g transform={`translate(${at.join(" ")})`} stroke={colour} fill="none">
      <circle className="echo" r={size} strokeWidth={2} />
      <circle className="echo" r={size} strokeWidth={1.4} style={{ animationDelay: "-.82s" }} />
      <circle r="3" className="glint" fill="white" />
    </g>
  );
}

function Trace({ d, colour = "#fff9d0", width = 3 }: { d: string; colour?: string; width?: number }) {
  return <path className="trace glint" d={d} stroke={colour} strokeWidth={width} fill="none" pathLength={100} />;
}

function Shine({ at, size = 1 }: { at: Point; size?: number }) {
  return (
    <g transform={`translate(${at.join(" ")}) scale(${size})`}>
      <path className="spark glint" fill="#fffbdf" d="M0 -15 Q1 -2 11 0 Q1 1 0 15 Q-1 2 -11 0 Q-1 -2 0 -15" />
    </g>
  );
}

function Action({ job, nano }: { job: string; nano: boolean }) {
  switch (job) {
    case "fire_rescue_officer":
      return (
        <g transform={nano ? "translate(301 163) rotate(-15)" : "translate(328 117) rotate(-27)"}>
          {[-15,-8,0,8,16].map((y,i) => (
            <path key={y} d={`M0 0 Q43 ${y} ${nano ? 114 : 86} ${y * 2}`} fill="none"
              stroke={i%2 ? "#dbfcff" : "#86e5ff"} strokeWidth={i%2 ? 3 : 2} pathLength="100"
              className="spray" style={{ animationDelay: `-${i * .19}s` }} />
          ))}
        </g>
      );
    case "biotech_scientist":
      return (
        <g transform={nano ? "translate(208 209)" : "translate(261 220)"}>
          <g className="drop">
            <path d="M0 0 Q-12 16 0 17 Q12 16 0 0" fill="#ffba18" stroke="#ffef96" />
            <ellipse cx="-2" cy="10" rx="1.2" ry="3" fill="#fff" />
          </g>
          <ellipse cy={nano ? 23 : 32} rx="14" ry="4" className="splash" stroke="#fff3a0" strokeWidth="2" fill="none" />
        </g>
      );
    case "executive_chef":
      return (
        <g transform={nano ? "translate(264 147)" : "translate(296 167)"}>
          {[0,1,2,3,4].map(i=><ellipse key={i} className="sizzle" cx={i*22-39} cy={-i*4} rx="2" ry="3.5"
            fill={i%2 ? "#85be3e" : "#ffdf7e"} style={{animationDelay:`-${i*.41}s`}} />)}
        </g>
      );
    case "music_sound_producer":
      return <g transform={nano ? "translate(215 254) rotate(-7)" : "translate(220 269)"} fill="#ffbd50">
        {[5,12,20,8,14,18,8,12].map((n,i)=><rect className="meter" key={i} x={i*5} y={-n} width={3.5} height={n}
          rx="1" style={{animationDelay:`-${i*.17}s`}} fill={i<5 ? "#76fff0" : "#ffad5c"} />)}
      </g>;
    case "psychologist":
      return nano
        ? <g stroke="#fff9eb" strokeWidth="3" fill="none" transform="translate(135 234)">
          <path className="steam" d="M0 0 C-25 -29 22 -21 -4 -60" />
          <path className="steam" d="M10 -5 Q0 -14 15 -36" style={{animationDelay:"-1s"}} /></g>
        : <Trace d="M209 275 q9 -9 12 -3 t8 -1 l13 -3 m-30 14 l32 -6" width={1.7} />;
    case "cybersecurity_analyst":
      return <><Signal at={nano ? [324,163] : [335,169]} colour="#ff6166" size={18} />
        <Trace d={nano ? "M267 245 L290 193 L325 163 L347 139" : "M267 280 L289 239 L335 169 L361 116 L399 87"} colour="#ff7a79" /></>;
    case "arbitrator_mediator":
      return nano ? <Shine at={[159,226]} /> : <Trace d="M138 267 q13 -10 17 -4 t8 3 l13 -6 -3 7 17 -5" width={1.6} colour="#36447d" />;
    case "data_ml_scientist":
      return <><Signal at={nano ? [146,208] : [103,188]} size={10} />
        <Trace d={nano ? "M76 212 L127 226 L148 207 L186 218 L208 204" : "M40 253 Q59 232 83 236 T123 209"} colour="#8af7ff" /></>;
    case "interpreter_translator":
      return <g transform={nano ? "translate(238 143) rotate(-13)" : "translate(247 190) rotate(-24)"} stroke="#fff4cb" strokeWidth="2" fill="none">
        {[1,2,3].map(i=><path key={i} className="voice" d={`M${-i*8} -8 q-6 8 0 16`} style={{animationDelay:`${i*.18}s`}} />)}
      </g>;
    case "actuary":
      return <Trace d={nano ? "M205 229 L233 192 L248 199 L277 183 L310 147" : "M237 175 Q290 138 353 131"} colour="#ffe694" />;
    case "ux_ui_designer":
      return <><Trace d={nano ? "M279 159 Q285 114 316 129 T333 92" : "M282 178 Q277 160 300 157 T310 135 L335 118"} colour="#a4fff4" />
        <Signal at={nano ? [333,92] : [335,118]} size={9} colour="#ff655b" /></>;
    case "game_animator":
      return <><Shine at={nano ? [97,119] : [154,158]} size={.68} />
        <Trace d={nano ? "M59 200 Q103 146 169 199 T81 236" : "M40 151 C-16 82 98 105 155 173 Q195 249 67 252"} colour="#ffe196" /></>;
    case "social_worker":
      return <Shine at={nano ? [225,195] : [219,157]} size={.78} />;
    case "architect":
      return <><Trace d={nano ? "M85 193 Q119 187 217 212 L240 214" : "M75 177 Q124 124 192 164 T292 191"} />
        <Shine at={nano ? [200,209] : [148,150]} size={.74} /></>;
    case "airline_pilot":
      return <><Trace d={nano ? "M228 233 L241 278 M296 232 L318 273" : "M256 244 L271 279 M333 244 L344 274"} width={2} />
        <Shine at={nano ? [296,234] : [341,224]} size={.75} /></>;
    case "fashion_designer":
      return <Trace d={nano ? "M249 100 C246 216 302 250 394 230" : "M292 134 Q280 213 203 282"} colour="#ffc9b5" width={4} />;
    case "robotics_eng":
      return <Signal at={nano ? [188,225] : [365,186]} size={12} colour="#77edff" />;
    case "secondary_teacher":
      return <Trace d={nano ? "M98 210 L143 258 L186 256" : "M119 82 L171 184 L239 223"} colour="#fff8ae" width={5} />;
    case "env_scientist":
      return <g transform={nano ? "translate(295 126) rotate(-12)" : "translate(275 96) rotate(8)"} fill="none" stroke="#c4faff" strokeWidth="1.5">
        {[-6,0,5].map((x,i)=><circle key={i} className="bubble" cx={x} cy={0} r={i+1.6} style={{animationDelay:`-${i*.67}s`}} />)}
      </g>;
    case "lawyer":
      return <Trace d={nano ? "M51 242 L96 248 L195 231" : "M115 253 L194 229 L316 264"} colour="#fff2c3" width={2} />;
  }
  return null;
}

export function OccupationMotion({ job, nano }: { job: string; nano: boolean }) {
  const style: CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  return (
    <svg viewBox="0 0 400 300" aria-hidden="true" className="occupation-motion" style={style}
      strokeLinecap="round" strokeLinejoin="round">
      <Action job={job} nano={nano} />
    </svg>
  );
}
