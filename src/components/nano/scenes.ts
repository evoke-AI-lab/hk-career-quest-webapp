import type { Scene } from "./stage.ts";
import { head, joint, pulse, wave } from "./timing.ts";
import * as fx from "./effects.ts";

// Front-to-back cut paths in the native 4:3 pose. Each held object moves
// in the hand's coordinate system. Unheld objects have their own timing.
export const scenes: Record<string, Scene> = {
  music_sound_producer: {
    seconds: 3.8,
    parts: [
      joint("mix hand",129,214,"M45 171 L87 182 Q112 191 128 201 L148 210 L191 209 L203 215 Q218 234 219 249 L212 250 L207 242 Q199 257 191 248 L179 251 L167 245 L154 241 L137 236 L106 238 L44 232Z",
        t=>[-2*pulse((t*4)%1,.02,.26,.77),1.1*wave(2*t),1.2*wave(4*t)]),
      joint("knob hand",250,203,"M227 181 L256 181 L314 179 L321 219 L310 224 L305 231 L298 228 L293 221 L288 230 L278 226 L262 218 L249 221 L233 214Z",
        t=>[3.5*wave(t),-1.5*wave(t),0]),
      joint("console",201,277,"M7 259 L135 246 L232 228 L279 224 L321 209 L402 224 L402 302 L7 302Z",
        t=>[0,0,.38*wave(8*t)],{paint:fx.mixer}),
      joint("headphones",178,111,"M102 0 L265 0 L260 131 L213 139 L191 129 L165 124 L150 104 L106 103Z",
        t=>[1.8*wave(2*t),0,2*pulse((4*t)%1,.03,.25,.86)]),
    ],
  },
  psychologist: {
    seconds: 5.9, surface: fx.sideTable,
    parts: [
      joint("cup",132,275,"M105 145 L167 145 L163 234 Q191 236 169 269 L177 273 Q174 289 122 287 L84 283 L86 262 L104 260 L101 238 L117 233 L121 209Z",
        t=>[0,0,.18*wave(t)],{paint:fx.tea}),
      joint("pencil and fingers",249,238,"M193 235 L214 224 L213 209 L226 209 L255 203 L259 211 L232 224 Q267 221 255 254 L222 254 L206 247 L207 234Z",
        t=>[3*wave(2*t),.8*wave(t),0],{parent:"clipboard"}),
      joint("clipboard",250,244,"M229 159 L305 157 L293 224 L264 216 L250 258 L263 266 L207 272 L215 227Z",
        t=>[-1.15*pulse(t,.1,.42,.82),0,-1.4*wave(t)]),
      joint("open hand",116,229,"M35 188 L94 198 L122 213 L115 238 L79 261 L31 254Z",
        t=>[4*pulse(t,.21,.53,.92),0,-1.8*pulse(t,.21,.53,.92)]),
      head(219,119,"M134 0 L290 0 L286 113 L251 124 L232 124 L204 128 L136 123Z",-2.1,.12),
    ],
  },
  cybersecurity_analyst: {
    seconds: 4.6,
    parts: [
      joint("pointing hand",190,210,"M173 200 L207 191 L248 173 L308 166 L309 176 L266 184 L287 202 L277 219 L257 229 L235 220 L207 224 L182 235Z",
        t=>[-3*pulse(t,.1,.28,.69),4*pulse(t,.05,.27,.61),1.1*wave(t)]),
      joint("security display",249,262,"M220 273 L279 104 L390 104 L319 299 L285 294Z",
        t=>[1.6*wave(t),0,-1.3*wave(2*t)],{paint:fx.scan,overlap:6}),
      head(165,147,"M0 0 L265 0 L252 164 L211 161 L190 165 L153 143 L134 126 L72 162 L54 193 L0 177Z",2.15,.04),
    ],
  },
  arbitrator_mediator: {
    seconds: 5.1, surface: fx.caseDesk,
    parts: [
      joint("gavel",175,233,"M53 262 L134 239 L124 215 L165 204 L179 257 Q156 270 141 267 L141 248 Q113 257 76 273 Q61 277 60 268Z",
        t=>[-.42*pulse(t,.02,.32,.67),0,-.3*pulse(t,.02,.32,.67)]),
      joint("sound block",158,279,"M114 270 L135 257 L179 256 L206 271 L204 293 L111 293Z",()=>[0]),
      joint("law books",266,266,"M209 247 L219 234 L266 226 L337 234 L337 294 L201 296Z",
        t=>[0,0,.3*wave(t)]),
      joint("left palm",105,207,"M28 142 L72 145 L90 179 Q114 202 93 221 Q76 232 57 213 L25 213Z",
        t=>[6*pulse(t,.03,.27,.57),-1,-2*pulse(t,.03,.27,.57)]),
      joint("right palm",294,207,"M314 158 L365 151 L391 218 L332 218 Q314 232 299 216 Q291 195 314 180Z",
        t=>[-5*pulse(t,.44,.71,.99),0,-2*pulse(t,.44,.71,.99)]),
      head(200,125,"M141 0 L265 0 L256 115 L222 124 L205 130 L178 120 L149 113Z",-2.5,.2),
    ],
  },
  data_ml_scientist: {
    seconds: 4.7,
    parts: [
      joint("stylus and fingers",148,179,"M108 105 L141 103 L151 159 L163 175 L159 196 L154 198 L156 220 L151 220 L143 199 L123 200 L110 188Z",
        t=>[3.2*wave(2*t),2*wave(t),-1.5*pulse(t,.61,.72,.93)],{parent:"work surface"}),
      joint("work surface",237,250,"M23 198 L134 182 L250 233 L277 235 L282 268 L243 281 L202 279 L31 218Z",
        t=>[.9*wave(t),0,-.7*wave(t)],{paint:fx.chart}),
      head(246,128,"M144 0 L335 0 L318 139 L268 134 L242 140 L202 143 L147 135Z",2.8,.09),
    ],
  },
  interpreter_translator: {
    seconds: 4.25,
    parts: [
      joint("microphone",363,292,"M236 132 L271 118 L389 212 L387 302 L347 302 L339 228 L266 177 L240 165Z",
        t=>[.42*wave(t)]),
      joint("gesture",120,268,"M111 247 L137 228 L158 194 L226 217 L207 266 L153 294 L122 296Z",
        t=>[-4*pulse(t,.05,.28,.65)-1.8*pulse(t,.62,.77,.96),1.5*wave(t),-2*wave(t)]),
      head(190,136,"M108 0 L284 0 L256 132 L227 169 L199 153 L161 125 L112 119Z",1.7,.16),
    ],
  },
  actuary: {
    seconds: 5.3,
    parts: [
      joint("pointer",136,209,"M127 157 L222 183 L220 193 L191 186 L194 204 L167 211 L138 231 L128 222Z",
        t=>[-4.3*pulse(t,.07,.46,.82),1.2*wave(t),-.5*wave(t)]),
      joint("forecast model",278,266,"M161 263 L171 252 L197 248 L224 139 L347 131 L370 249 L318 275 L240 297Z",
        t=>[.75*wave(t),0,-.95*wave(t)],{paint:fx.growth}),
      head(142,116,"M72 0 L232 0 L213 126 L177 121 L148 120 L117 119 L91 124Z",2.2,.02),
    ],
  },
  ux_ui_designer: {
    seconds: 4.9,
    parts: [
      joint("phone and grip",258,199,"M233 67 L270 15 L395 20 L396 195 L333 230 L261 220 L235 201 L241 151Z",
        t=>[-2.8*pulse(t,.06,.36,.74)+.7*wave(t),1.2*wave(t),-3*pulse(t,.06,.36,.74)],{paint:fx.route,overlap:6}),
      joint("pen hand",60,183,"M21 89 L92 98 L115 152 L78 183 L69 212 L40 206Z",
        t=>[4*wave(t),0,-2*wave(t)]),
      head(164,136,"M74 0 L239 0 L218 133 L189 128 L157 145 L129 146 L119 126 L78 100Z",-2.6,.17),
    ],
  },
  game_animator: {
    seconds: 4.8,
    parts: [
      joint("brush",174,172,"M132 167 L170 107 L200 107 L182 147 L183 174 L159 185 L146 176Z",
        t=>[5*wave(2*t),1.5*wave(t),1.6*wave(2*t)]),
      joint("dragon",118,208,"M46 86 L141 86 L141 157 L130 176 L156 180 L157 193 Q167 193 190 176 Q184 202 159 207 L165 211 L160 230 L149 228 L145 221 L133 225 L127 210 L110 210 L98 211 L86 204 L52 202Z",
        t=>[1.15*wave(2*t),.8*wave(t),-3.3*pulse(t,.07,.36,.74)-1.4*pulse(t,.72,.84,.96)],{parent:"tablet",overlap:7}),
      joint("tablet",257,265,"M18 200 L108 202 L174 216 L247 244 L280 235 L294 274 L235 286 L162 283 L23 223Z",
        t=>[-.7*wave(t),0,-1.2*wave(t)],{paint:fx.dragonLight}),
      head(265,136,"M192 0 L369 0 L327 122 L294 130 L251 147 L216 131Z",-2.9,.04),
    ],
  },
  social_worker: {
    seconds: 6.2,
    parts: [
      joint("groceries and supporting hands",224,249,"M125 239 L158 232 L163 210 L163 185 L192 160 L222 168 L250 165 L296 169 L282 211 L280 232 L300 248 L287 285 L278 289 L278 301 L166 301 L164 289 L130 279Z",
        t=>[.7*wave(t),2.6*pulse(t,.05,.45,.94),-3.4*pulse(t,.18,.53,.81)],{overlap:6}),
      head(144,110,"M84 0 L218 0 L221 90 L179 105 L153 121 L122 102 L92 98Z",2.4,.02),
      head(260,139,"M206 22 L333 18 L326 136 L282 147 L249 148 L218 138Z",-3.1,.57,"recipient"),
    ],
  },
  fire_rescue_officer: {
    seconds: 4.6,
    parts: [
      joint("water",298,160,"M310 146 L309 87 L350 46 L402 47 L402 233 L315 222 L316 185 L294 177 Q278 157 310 146Z",
        t=>[1.25*wave(4*t)+.45*wave(9*t)],{parent:"hose",paint:fx.spray}),
      joint("hose",90,239,"M29 301 L64 256 L80 221 L112 218 L154 197 L173 183 L217 166 L253 153 L275 126 L323 124 L329 200 L292 198 L284 198 L290 206 Q320 271 250 272 L225 260 L189 236 L146 231 L135 252 L105 253 L89 301Z",
        t=>[-1.4*wave(t)-.22*wave(4*t),-.75*wave(4*t),.9*wave(t)],{overlap:7}),
      head(166,137,"M71 0 L262 0 L253 108 L206 109 L198 133 L186 144 L140 143 L125 120 L90 128Z",-1.7,.44),
    ],
  },
  executive_chef: {
    seconds: 4.8,
    parts: [
      joint("prawn",272,92,"M209 34 L294 34 L293 91 L287 89 L289 96 Q284 111 268 108 L255 109 L249 112 L212 112Z",t=>{
        const u = (t*2)%1;
        const lift = u<.7 ? 4*u*(.7-u)/(.7*.7) : 0;
        return [14*lift,-10*lift,-26*lift];
      },{overlap:1}),
      joint("vegetables",324,141,"M279 26 L393 31 L392 139 L350 132 Q346 166 318 154 L303 145 L297 123 L266 116 L269 108 L282 104 L290 80Z",t=>{
        const u = (t*2+.93)%1;
        const lift = u<.65 ? 4*u*(.65-u)/(.65*.65) : 0;
        return [-8*lift,4*lift,-15*lift];
      },{overlap:1}),
      joint("pan and hand",219,181,"M156 206 L207 194 L202 177 L219 161 L245 156 L259 185 L267 139 L322 139 L391 137 L403 266 L251 301 L167 273Z",
        t=>{const u=(t*2)%1;return [-5.2*pulse(u,0,.13,.37)+2.1*pulse(u,.49,.69,.99),0,-4*pulse(u,.01,.13,.34)+1.7*pulse(u,.47,.7,.98)];},{overlap:7}),
      head(134,126,"M53 0 L182 0 L174 126 L134 141 L108 147 L68 122Z",-2.2,.12),
    ],
  },
  architect: {
    seconds: 5.2,
    parts: [
      joint("pencil hand",182,170,"M125 132 L166 109 L199 185 L196 190 L180 172 L157 183 L132 172Z",
        t=>[2.8*wave(3*t),-.6*wave(2*t),-2.3*pulse(t,.52,.67,.82)]),
      joint("steady hand",262,193,"M190 178 L244 155 L276 173 L268 208 L218 205 L214 191 L204 189Z",
        t=>[1.6*wave(t),-.95*wave(t),0]),
      joint("maquette",217,263,"M9 229 L70 226 L74 189 L103 174 L158 177 L193 177 L224 197 L253 213 L257 231 L324 243 L328 288 L211 301 L9 271Z",
        t=>[.32*wave(t),.5*wave(t),0]),
      head(248,122,"M164 0 L324 0 L303 106 L269 121 L239 137 L193 136Z",-2.8,.08),
    ],
  },
  airline_pilot: {
    seconds: 5.4,
    parts: [
      joint("throttle and grip",258,291,"M210 215 L256 189 L314 192 L329 213 L331 232 L355 236 L361 254 L339 270 L373 271 L372 302 L225 302 L237 246 L212 254Z",
        t=>[-4.1*pulse(t,.04,.42,.93),0,-.8*wave(t)],{overlap:7}),
      head(177,121,"M105 0 L267 0 L250 128 L211 139 L175 139 L135 120 L92 114Z",1.8,.47),
    ],
  },
  biotech_scientist: {
    seconds: 4.4,
    parts: [
      joint("droplet",208,211,"M207 211 Q199 226 208 225 Q215 226 209 211Z",
        t=>{const u=(t*2)%1;return [0,0,u<.53 ? 0 : 12*((u-.53)/.22)**2,pulse(u,.25,.51,.83)*(u<.75 ? 1 : 0)];}),
      joint("pipette and glove",97,142,"M58 34 L129 31 L129 81 L149 108 L167 132 L211 211 L205 211 L147 152 L130 130 L118 145 L113 157 Q90 160 79 141Z",
        t=>{const u=(t*2)%1;return [1.2*(1-pulse(u,.05,.35,.98)),0,-3.2*(1-pulse(u,.08,.42,.92))];}),
      joint("test plate",290,246,"M143 245 L196 212 L202 211 L211 208 L286 188 L321 188 L370 219 L348 262 L274 289 L198 294 L163 268Z",
        t=>[.4*wave(t),-1.3*wave(t),-.8*wave(t)],{paint:fx.drops}),
      head(200,129,"M112 0 L277 0 L262 129 L233 125 L213 139 L171 126 L155 91 L127 80Z",2.3,.11),
    ],
  },
  fashion_designer: {
    seconds: 5.7,
    parts: [
      joint("pin hand",158,191,"M134 197 L148 175 L168 172 L198 143 L218 138 L220 149 L210 155 L218 161 L212 174 L181 193 L173 207 L144 219Z",
        t=>[2.5*wave(2*t),2*pulse(t,.15,.43,.7),-1.3*wave(t)]),
      joint("satin",227,105,"M136 305 L190 187 L209 123 L225 100 L241 87 L249 87 Q227 152 282 196 Q319 209 349 198 L401 161 L401 302Z",
        t=>[ .89*wave(t)+.29*wave(2*t),0,-.65*wave(t)],{overlap:6}),
      joint("dress form",271,188,"M242 21 L294 22 L339 106 L328 217 L257 214 L234 144Z",t=>[.3*wave(t)]),
      head(119,105,"M31 0 L189 0 L183 112 L146 116 L113 119 L78 117 L42 105Z",2.6,.09),
    ],
  },
  robotics_eng: {
    seconds: 4.9,
    parts: [
      joint("paper crane",302,101,"M242 13 L392 9 L381 61 L346 78 L333 85 L320 85 L306 99 L288 114 L270 101Z",
        t=>[1.3*wave(2*t)],{parent:"gripper",overlap:3}),
      joint("gripper",223,205,"M206 187 L275 158 L298 144 L284 121 L304 86 L362 73 L397 121 L376 166 L336 193 L297 207 L218 228Z",
        t=>[-2.7*pulse(t,.02,.41,.89)+.25*wave(2*t),0,-.5*wave(t)],{overlap:6}),
      joint("tool",121,202,"M107 171 L141 154 L192 153 L217 148 L214 165 L183 170 L188 189 L159 205 L125 222Z",
        t=>[1.8*wave(3*t),1.1*wave(t),0]),
      head(165,128,"M86 0 L240 0 L226 128 L192 141 L156 141 L120 115 L105 94Z",2.5,.41),
    ],
  },
  secondary_teacher: {
    seconds: 6.1,
    parts: [
      joint("fingertips",68,183,"M21 143 L101 111 L135 134 L123 158 L108 150 L98 193 L76 210 L36 218Z",
        t=>[1.1*wave(t),0,-1.35*wave(t)],{parent:"prism"}),
      joint("prism",115,236,"M63 224 L114 146 L177 225 L101 245Z",
        t=>[1.45*wave(t),.65*wave(t),0],{paint:fx.prism}),
      head(191,115,"M117 0 L265 0 L247 108 L206 134 L171 120 L136 91Z",2.2,0),
      head(298,185,"M215 75 L356 77 L356 180 L317 187 L297 210 L247 195Z",-3.3,.62,"student"),
    ],
  },
  env_scientist: {
    seconds: 5.6,
    parts: [
      joint("specimen and grip",265,145,"M226 5 L321 -1 L367 72 L363 141 L299 177 L269 176 L250 142 L237 99Z",
        t=>[3.2*wave(t),1.3*wave(t),-3.1*pulse(t,.02,.3,.81)],{paint:fx.bubbles,overlap:7}),
      head(154,145,"M32 0 L242 0 L230 128 L207 137 L187 124 L145 154 L114 145 L90 118 L35 113Z",2.4,.06),
    ],
  },
  lawyer: {
    seconds: 5.8,
    parts: [
      joint("speaking hand",309,159,"M299 145 L317 99 L368 91 L370 144 L319 179 L301 163Z",
        t=>[-5*pulse(t,.03,.29,.68)+2.6*pulse(t,.66,.79,.95),0,-1.5*wave(t)]),
      joint("resting hand",123,203,"M85 206 L120 177 L158 194 L181 218 L175 224 L151 219 L161 231 L151 232 L136 220 L136 233 L126 233 L119 221 L111 236 L101 233 L102 224 L93 229 L87 227 L101 212Z",
        t=>[1.2*wave(2*t),.45*wave(t),0],{parent:"case files"}),
      joint("case files",120,277,"M39 228 L96 207 L211 206 L217 257 L170 302 L35 283Z",
        t=>[.36*wave(t),.4*wave(t),0]),
      head(193,96,"M130 0 L254 0 L255 100 L212 110 L181 93 L152 103 L137 98Z",2.3,.27),
    ],
  },
};
