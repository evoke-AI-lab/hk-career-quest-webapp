import ingredients from "../../assets/relief/ingredients.webp";
import { robotics } from "./robotics.ts";
import { head, joint, pulse, wave } from "./timing.ts";
import type { Brush, Scene } from "./stage.ts";

// The cartoon set has its own poses and lens crop. Coordinates are relative
// to the artwork, never the outer frame or the browser viewport.
function light(c: Brush, x: number, y: number, r: number, color: string, alpha: number) {
  c.save();
  c.globalAlpha *= alpha;
  const spot = c.createRadialGradient(x,y,0,x,y,r);
  spot.addColorStop(0, "#fffde7");
  spot.addColorStop(.24, color);
  spot.addColorStop(1, color+"00");
  c.fillStyle = spot;
  c.fillRect(x-r,y-r,r*2,r*2);
  c.restore();
}
function trace(c: Brush, path: string, color: string, alpha: number, width = 1.5) {
  c.save();
  c.globalAlpha *= alpha;
  c.lineWidth = width;
  c.strokeStyle = color;
  c.lineCap = "round";
  c.stroke(new Path2D(path));
  c.restore();
}

const beat = (t: number) => pulse((4*t)%1, .04, .22, .55);
const dose = (t: number) => pulse(t,.09,.43,.76);
const toss = (t: number) => pulse(t,.11,.27,.62);
const flight = (t: number) => {
  const u = Math.max(0,Math.min(1,(t-.18)/.55));
  return 4*u*(1-u);
};

export const cartoonScenes: Record<string, Scene> = {
  robotics_eng: robotics,
  biotech_scientist: {
    seconds: 4.1,
    surface(c) {
      // Reconstruct the sleeve visible between the tip and the well after release.
      const coat = c.createLinearGradient(242,231,274,245);
      coat.addColorStop(0,"#d7cce4");
      coat.addColorStop(.66,"#d4c9e4");
      coat.addColorStop(1,"#b4aace");
      c.fillStyle = coat;
      c.fill(new Path2D("M246 245 Q254 229 266 212 L277 217 L254 245Z"));
      c.fillStyle = "#e0d6ee";
      c.fill(new Path2D("M254 245 L277 217 L278 243Z"));
      trace(c,"M254 245 L277 217","#fefaff",.86,1.2);
    },
    parts: [
      joint("sample",262,219,"M261 219 L263 219 Q264 225 268 232 Q272 244 262 244.5 Q252 245 255 233Z",
        t => [0,0, 18*Math.pow(pulse(t,.39,.58,.67),2), 1-pulse(t,.48,.57,.81)],
        {overlap: 0, parent:"pipette"}),
      joint("pipette",340,177,
        "M261 4 L385 6 L369 135 Q354 212 309 182 L288 153 L269 194 L263 220 L260 220 L256 204 L243 152 L252 92Z",
        t => [.66*dose(t),0,-1.4*dose(t)], {depth:.65,overlap:5}),
      joint("rack",175,270,"M0 300 L24 269 L44 242 L104 225 Q128 228 156 250 L332 237 L400 249 L400 300Z",
        () => [0], {depth:1.4,shadow:1.5,paint(c,t) {
          light(c,261,257,17,"#ffbd0c",pulse(t,.51,.61,.84));
        }}),
      head(105,205,"M0 0 L252 0 L250 110 L201 174 L139 220 Q121 232 102 214 L63 162 L0 100Z",.85,.03),
    ],
  },
  executive_chef: {
    seconds: 3.95, background: ingredients,
    parts: [
      joint("wok and hand",42,207,
        "M46 170 Q125 171 155 211 L153 221 L178 234 Q228 189 343 172 L400 170 L400 300 L205 300 Q175 284 162 255 L142 250 Q114 269 68 250 L37 229Z",
        t => [-1.15*toss(t) + .58*pulse(t,.52,.65,.8),0,-1.1*toss(t)],
        {depth:1.15,overlap:6,shadow:2}),
      joint("shrimp and greens",320,130,
        "M214 0 L400 0 L400 221 L315 215 L245 214 L247 135 L265 110 L256 98 L215 100Z",
        t => [5.5*flight(t),-8*flight(t),-21*flight(t)+2*pulse(t,.62,.73,.88)],
        {overlap:0,depth:1.15,replacement:[217,28,169,190]}),
      head(127,116,"M60 0 L227 0 L202 121 L175 129 Q121 122 92 109 L61 70Z",-1.5,.02),
    ],
  },
  fire_rescue_officer: {
    seconds: 4.7,
    parts: [
      joint("stream",327,120,"M322 109 L400 28 L400 122 L336 135 Q326 132 322 109Z",
        t => [.58*wave(t*4),0,0], {parent:"nozzle",overlap:3,paint(c,t){
          for(let i=0;i<8;i++){
            const u = (5*t + i*.37)%1;
            const x = 334 + u*62, y = 119 + (i-3.5)*2 - u*(65-7*i);
            trace(c,`M${x} ${y} l14 ${-14+i*1.48}`,"#f3ffff",.84*Math.sin(Math.PI*u),1.8);
          }
        }}),
      joint("nozzle",213,229,
        "M65 300 L154 248 L178 237 L164 189 L207 151 L243 126 L258 133 L315 77 L366 78 L379 164 L297 194 L316 243 Q301 281 259 264 L232 251 L171 300Z",
        t => [-1.25*wave(t) + .13*wave(6*t),.32*wave(6*t)], {depth:1,overlap:5,shadow:2}),
      head(154,141,"M45 0 L260 0 L223 139 L195 159 L94 139 L53 122Z",1.1,.08),
    ],
  },
  music_sound_producer: {
    seconds: 3.25,
    parts: [
      joint("trigger",90,204,"M53 174 L143 150 L173 151 L214 229 L209 247 L187 247 L171 228 L144 243 L88 244 L57 236Z",
        t => [1.35*beat(t)-.45,0,beat(t)-.7], {depth:.8,shadow:1.5,paint(c,t){
          light(c,201,253,20,"#ff1c74",beat(t)*.88);
        }}),
      joint("mixing console",193,268,"M0 235 L38 235 L66 240 L400 238 L400 300 L0 300Z",()=>[0],
        {depth:1.1,paint(c,t){
          for(const [i,x] of [55,121,286,361].entries())
            light(c,x,255,14,"#ff3364",beat(t+i*.0625)*.51);
        }}),
      joint("headphones",230,141,"M130 0 L368 0 L352 99 L359 166 L323 186 L296 145 L249 172 L224 165 L176 113Z",
        t=>[1.25*wave(2*t),0,2.1*beat(t)-.6],{overlap:5}),
    ],
  },
  psychologist: {
    seconds: 5.8,
    parts: [
      joint("visitor",34,266,"M0 0 L107 0 L67 151 L62 212 L107 189 L110 221 L165 196 L164 249 L98 290 L104 300 L0 300Z",
        t=>[.82*wave(t),0,-1.1*pulse(t,.02,.24,.42)],{depth:1.8,shadow:2}),
      joint("pen",184,242,"M155 252 L185 185 L201 174 L238 151 L247 194 L219 221 L205 238 L187 269Z",
        t=>[1.3*wave(2*t),0,-.85*wave(t)], {depth:.65}),
      head(245,160,"M139 0 L400 0 L395 144 L315 171 L273 154 L233 174 L206 155 L144 137Z",1.9,.74),
    ],
  },
  cybersecurity_analyst: {
    seconds: 4.25,
    parts: [
      joint("pointing hand",192,259,
        "M104 300 L193 244 L218 219 L249 183 L323 165 L320 179 L280 191 L296 207 L278 234 L249 237 L214 272 L218 300Z",
        t=>[1.1*pulse(t,.12,.31,.55),1.45*pulse(t,.12,.31,.55)], {depth:1,shadow:2}),
      joint("monitor",303,242,"M218 300 L309 61 L400 12 L400 300Z",()=>[0],{paint(c,t){
        const u=pulse(t,.25,.45,.79);
        light(c,335,169,22,"#ff221c",u*.88);
        if(u) {
          c.globalAlpha=.78*u;
          c.strokeStyle="#ff9481";
          c.beginPath(); c.arc(335,169,10+44*(t-.25),0,2*Math.PI); c.stroke();
        }
      }}),
      head(125,161,"M0 0 L298 0 L242 160 L221 189 L174 202 L110 159 L61 129 L0 153Z",1.3,.06),
    ],
  },
  arbitrator_mediator: {
    seconds: 6.4,
    parts: [
      joint("speaker",338,244,"M281 141 L329 151 L350 169 L374 155 L383 219 L340 239 L300 205Z",
        t=>[2.1*wave(t),0,-1.5*pulse(t,.09,.23,.38)], {depth:1.1,shadow:2}),
      joint("open palm",137,220,"M126 231 L137 130 L154 140 L178 174 L183 186 L224 184 L224 201 L189 212 L149 214Z",
        t=>[-2.1*pulse(t,.37,.58,.77),0,-1.2*wave(2*t)], {depth:1,shadow:1.65}),
      head(207,122,"M125 0 L258 0 L258 91 L239 110 L209 129 L162 101 L130 82Z",1.75,.14),
    ],
  },
  data_ml_scientist: {
    seconds: 4.6,
    parts: [
      joint("marker",140,227,"M73 158 L117 117 L159 110 L166 180 L148 213 L154 232 L145 238 L99 188Z",
        t=>[2.2*wave(t*2),.68*wave(t),.92*wave(2*t)],{depth:.85,shadow:1.6}),
      joint("tablet",90,239,"M0 159 L105 180 L183 295 L183 300 L48 300 L0 171Z",()=>[0],
        {depth:.85,paint(c,t){
          for(const [i,x,y] of [[0,68,217],[1,77,210],[2,84,202],[3,93,201]])
            light(c,x,y,6,"#ffc900",pulse(t,.08+i*.12,.21+i*.12,.43+i*.12));
        }}),
      head(276,184,"M140 0 L400 0 L400 140 L342 172 L285 188 L240 201 L200 151 L149 92Z",1.15,.23),
    ],
  },
  interpreter_translator: {
    seconds: 4.9,
    parts: [
      joint("microphone",362,300,"M250 180 L289 173 L383 237 L388 300 L353 300 L333 246 L308 222 L254 212Z",
        ()=>[0],{depth:2.2,shadow:1.4}),
      joint("earpiece and hand",128,153,"M0 300 L35 259 L72 197 L77 141 L102 101 L132 83 L158 101 L129 154 L126 198 L74 300Z",
        t=>[.8*wave(2*t),.65*wave(t)], {parent:"interpreter",shadow:1.5}),
      joint("interpreter",161,201,"M80 0 L349 0 L308 124 L269 175 L227 215 L186 196 L149 221 L65 149Z",
        t=>[1.25*wave(t),.75*wave(2*t),1.1*pulse(t,.46,.55,.72)], {depth:.45}),
    ],
  },
  actuary: {
    seconds: 5.4,
    parts: [
      joint("forecast",129,245,"M42 300 L62 265 L131 223 L165 169 L205 158 L245 171 L242 180 L208 177 L189 217 L157 224 L90 300Z",
        t=>[1.15*wave(t),1.2*wave(t)], {depth:1.35,shadow:1.6}),
      joint("projection",260,222,"M140 277 L200 126 L375 64 L346 193 L195 258Z",()=>[0],
        {depth:.45,paint(c,t) {
          const u=pulse(t,.06,.54,.91);
          c.setLineDash([Math.max(1,130*u),150]);
          trace(c,"M242 175 Q300 133 352 131","#fff8c0",u,2);
          light(c,242+u*110,175-84*u+40*u*u,9,"#ffc13e",u);
        }}),
      head(104,151,"M0 0 L231 0 L202 117 L171 164 L121 155 L64 139 L0 134Z",1.28,.4),
    ],
  },
  ux_ui_designer: {
    seconds: 4.95,
    parts: [
      joint("phone",344,281,"M229 230 L251 152 L274 63 L382 60 L400 300 L277 300 L241 271Z",
        t=>[1.26*wave(t),0,-1.2*wave(t)],{depth:2.3,shadow:3,paint(c,t){
          const u=pulse(t,.2,.6,.82);
          c.setLineDash([Math.max(1,u*103),140]);
          trace(c,"M280 182 Q274 160 296 154 Q294 138 318 138 Q329 140 334 129","#bffff8",u,2.6);
          light(c,335,118,11,"#ff796a",pulse(t,.55,.66,.81));
        }}),
      joint("pencil",109,275,"M52 300 L91 243 L96 207 L116 204 L162 258 L154 272 L126 300Z",
        t=>[1.3*wave(3*t),1.1*wave(3*t),1.3*wave(t)], {depth:.62}),
      head(142,159,"M48 0 L280 0 L249 137 L179 185 L130 153 L86 121Z",1.5,.56),
    ],
  },
  game_animator: {
    seconds: 4.5,
    parts: [
      joint("stylus",151,99,"M71 125 L85 38 L163 49 L156 120 L125 128 L103 111Z",
        t=>[2.2*wave(t*2),1.2*wave(t),-1.25*wave(t)], {depth:1,shadow:1.5}),
      joint("drawing tablet",94,270,"M0 66 L182 151 L226 241 L177 264 L258 288 L275 300 L0 300Z",()=>[0],
        {depth:1,paint(c,t){
          const a=pulse(t,.06,.38,.63);
          c.setLineDash([Math.max(1,180*a),210]);
          trace(c,"M78 119 Q-22 117 15 203 Q33 241 146 246","#fff7a1",a,1.8);
          light(c,164,156,9,"#ffd043",pulse(t,.58,.72,.81));
        }}),
      head(262,162,"M156 0 L400 0 L400 87 L335 135 L250 186 L213 162 L160 123Z",1.6,.09),
    ],
  },
  social_worker: {
    seconds: 6.7,
    parts: [
      joint("groceries and hands",216,246,
        "M126 225 L141 224 L158 150 L147 114 L268 108 L272 201 L267 220 L282 246 L264 280 L216 282 L132 274Z",
        t=>[.53*wave(t),.9*wave(t),-1.95*pulse(t,.18,.49,.8)], {depth:.85,shadow:1.6}),
      head(129,121,"M64 0 L228 0 L197 105 L168 135 L121 104 L84 72Z",1.65,.18,"volunteer"),
      head(317,154,"M253 31 L400 32 L400 151 L346 175 L302 160 L262 156 L255 113Z",-2,.75,"recipient"),
    ],
  },
  architect: {
    seconds: 5.45,
    parts: [
      joint("roof and hand",64,121,"M24 150 L91 63 L151 64 L159 140 Q201 153 230 175 L301 191 L271 204 Q177 169 76 177 L54 198 L21 182Z",
        t=>[-.5*pulse(t,.11,.41,.76),0,-.78*pulse(t,.1,.4,.78)], {depth:.65,shadow:1.6}),
      joint("plans",30,272,"M0 247 L64 256 Q92 261 74 300 L0 300Z",()=>[0],{depth:2,shadow:2}),
      head(248,160,"M142 0 L400 0 L399 119 L309 143 L254 179 L222 161 L162 110Z",1.28,.23),
    ],
  },
  airline_pilot: {
    seconds: 5.8,
    parts: [
      joint("throttle and grip",295,299,
        "M178 255 L207 226 L257 170 L346 164 L370 261 L400 300 L219 300 L242 277 L269 272 L245 261 L190 292Z",
        t=>[1.86*pulse(t,.14,.43,.82),0,-.7*pulse(t,.14,.43,.82)], {depth:1,overlap:5,shadow:2}),
      head(133,135,"M27 0 L240 0 L208 155 L161 149 L80 130 L34 86Z",-.95,.53),
    ],
  },
  fashion_designer: {
    seconds: 5.35,
    parts: [
      joint("draping hand",149,266,"M113 271 L175 226 L188 181 L228 164 L255 178 L243 204 L218 206 L199 240 L137 291Z",
        t=>[1.12*wave(t),0,-1.05*wave(t)],{depth:1,shadow:2}),
      joint("pinch",247,149,"M217 147 L256 76 L302 72 L329 89 L299 136 L270 131 L251 164Z",
        t=>[.72*wave(t),0,-.8*wave(t)],{depth:.6}),
      joint("silk",293,136,"M0 273 L146 258 L195 242 L295 131 L373 105 L323 175 L330 300 L0 300Z",
        t=>[.4*wave(t-.04)],{depth:.55,paint(c,t){
          trace(c,"M294 139 Q311 199 260 253","#ffc9b9",.18+.16*wave(t),2);
        }}),
      head(117,151,"M26 0 L251 0 L218 127 L157 169 L114 155 L75 126Z",1.45,.31),
    ],
  },
  secondary_teacher: {
    seconds: 6.1,
    parts: [
      joint("student",346,259,"M272 300 L329 262 L283 195 L302 167 L274 88 L400 66 L400 300Z",
        t=>[-1.05*pulse(t,.54,.72,.88),0,.7*wave(t)], {depth:1.6,shadow:2}),
      joint("prism",55,97,"M7 131 L28 31 L125 20 L141 103 L102 117 L66 116 L29 170Z",
        t=>[.41*wave(t),0,.55*wave(t)],{depth:.5,paint(c,t){
          light(c,117,86,11,"#fff1aa",.49+.42*wave(2*t));
        }}),
      joint("spectrum",178,190,"M113 85 L121 87 L188 168 L215 194 L254 219 L225 239 L159 196Z",
        ()=>[0],{paint(c,t){
          trace(c,"M118 89 L179 192 L232 222","#fffdce",.15+.14*wave(2*t),3);
        }}),
      head(213,138,"M124 0 L317 0 L277 108 L198 165 L175 152 L135 97Z",1.46,.1),
    ],
  },
  env_scientist: {
    seconds: 5.6,
    parts: [
      joint("water sample",349,123,"M244 109 L258 13 L371 8 L387 124 L337 137 L305 127Z",
        t=>[2.58*wave(t),0,-.96*wave(t)],{depth:1.25,overlap:6,paint(c,t){
          for(let i=0;i<3;i++) {
            const u=(2*t+i*.36)%1;
            light(c,266+i*6+u*5,98-37*u,2,"#cbfaff",Math.sin(Math.PI*u));
          }
        }}),
      head(151,184,"M0 0 L258 0 L244 112 L266 172 L232 196 L145 189 L97 216 L0 218Z",-1.17,.48),
    ],
  },
  lawyer: {
    seconds: 5.7,
    parts: [
      joint("brief",187,264,"M46 300 L97 253 L133 209 L167 221 L172 232 L218 224 L337 267 L355 300Z",
        t=>[.42*wave(t),0,.85*wave(t)],{depth:1.7,shadow:2}),
      joint("gesture",286,169,"M271 150 L319 62 L400 54 L400 142 L313 157 L293 187Z",
        t=>[-3.3*pulse(t,.06,.34,.64)+1.1*wave(2*t),0,-1.4*wave(t)],{depth:1.4,overlap:6}),
      head(145,134,"M32 0 L269 0 L221 123 L191 143 L120 133 L78 111 L31 129Z",-1.58,.52),
    ],
  },
};
