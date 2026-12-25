import type { Brush } from "./stage.ts";
import { pulse, wave } from "./timing.ts";

function line(c: Brush, path: string, colour: string, width: number) {
  c.lineCap = "round";
  c.lineJoin = "round";
  c.lineWidth = width;
  c.strokeStyle = colour;
  c.stroke(new Path2D(path));
}
function dot(c: Brush, x: number, y: number, radius: number, colour: string) {
  c.beginPath();
  c.arc(x, y, radius, 0, 2 * Math.PI);
  c.fillStyle = colour;
  c.fill();
}

export function mixer(c: Brush, t: number) {
  for (let i = 0; i < 6; i++) {
    const level = (1 + wave(t * 8 + i * .19)) / 2;
    c.globalAlpha = .15 + .8 * level;
    dot(c, 158 + i * 13, 282 - i * 2.1, 2.3, i < 3 ? "#ffb043" : "#77e9ff");
  }
}
export function tea(c: Brush, t: number) {
  for (let i = 0; i < 2; i++) {
    const u = (t * 2 + i * .5) % 1;
    c.globalAlpha = .5 * Math.sin(u * Math.PI);
    const x = 132 + 6 * i + wave(u) * 3;
    const y = 216 - 30 * u;
    line(c,`M${x} ${y} q10 -7 0 -17 t-4 -16`, "#fff6e4", 3 - u);
  }
}
export function scan(c: Brush, t: number) {
  const a = pulse(t,.22,.37,.64);
  c.globalAlpha = a;
  c.strokeStyle = "#ffaa8b";
  c.lineWidth = 1.5;
  c.beginPath();
  c.arc(323,163,5 + Math.max(0,t-.25)*43,0,Math.PI*2);
  c.stroke();
  dot(c,323,163,3,"#fff1c1");
}
export function chart(c: Brush, t: number) {
  const u = pulse(t,.1,.47,.89);
  c.globalAlpha = u;
  c.setLineDash([Math.max(1, u*95),120]);
  line(c,"M133 211 L152 206 L170 215 L186 219 L196 235 L218 232", "#fffcc5", 1.45);
}
export function growth(c: Brush, t: number) {
  c.globalAlpha = pulse(t,.16,.55,.81);
  c.setLineDash([Math.max(1, (t-.16)*301),180]);
  line(c,"M234 239 Q245 219 266 216 T303 186 L322 162", "#ffe5a1", 1.8);
}
export function route(c: Brush, t: number) {
  const u = Math.max(0, Math.min(1, (t - .1) / .5));
  c.globalAlpha = Math.min(1,(1 - t) * 4);
  c.setLineDash([Math.max(.1,u*94),120]);
  line(c, "M279 143 Q290 123 304 121 Q328 120 331 97", "#ffb045", 2.6);
  dot(c,331,97,2 + 2.8*pulse(t,.47,.56,.73),"#ff6654");
}
export function dragonLight(c: Brush, t: number) {
  const a = pulse(t, .1, .43, .91);
  c.globalAlpha = .55 * a;
  const halo = c.createRadialGradient(117,216,5,117,216,66);
  halo.addColorStop(0,"#fffede");
  halo.addColorStop(1,"rgba(255,196,46,0)");
  c.fillStyle = halo;
  c.fillRect(48,150,140,100);
  for (let i=0;i<6;i++) {
    const u = (2*t + .41*i)%1;
    c.globalAlpha = (1-u) * a;
    dot(c,72 + i*18 + wave(u)*3,213 - u * 54,1.7-u,"#fffbb6");
  }
}

// Droplets follow short ballistic arcs from the nozzle. They share the
// hose joint's transform, even while it recoils.
export function spray(c: Brush, t: number) {
  for (let i=0;i<44;i++) {
    const u = (t * (7 + i%4) + .618*i) % 1;
    const x = 300 + 106*u;
    const v = -32 + wave(i*.38)*45;
    const y = 160 + wave(i*.77)*7 + v*u + 10*u*u;
    c.globalAlpha = .14 + .7 * Math.sin(u*Math.PI);
    line(c,`M${x} ${y} l${i%3===0 ? 10 : 4} ${v*.061}`, i%3 ? "#b5f3ff" : "#f4ffff", i%3 ? 1.3 : 2);
  }
}

export function drops(c: Brush, t: number) {
  const u = (t*2)%1;
  if (u >= .75) {
    c.globalAlpha = (1-u)*4;
    c.beginPath();
    c.ellipse(208,233,3+34*(u-.75),1+12*(u-.75),-.23,0,Math.PI*2);
    c.strokeStyle = "#ffef93";
    c.lineWidth=1.4;
    c.stroke();
  }
}

export function prism(c: Brush,t: number) {
  c.globalAlpha = .22 + .54*pulse(t,.06,.46,.88);
  const colors = ["#ff825e","#ffbf64","#fff679","#84ffbd","#92dafa","#cba2ff"];
  colors.forEach((color,i)=>{
    line(c,`M${106+i*2} 236 L${54+i*2} ${262+i*5}`,color,2.6);
  });
}
export function bubbles(c: Brush, t: number) {
  for(let i = 0; i < 5; i++) {
    const u = (t*2 + i*.23)%1;
    c.globalAlpha = Math.sin(u*Math.PI)*.62;
    c.strokeStyle="#d3ffff";
    c.lineWidth=.9;
    c.beginPath();
    c.arc(268 + i*13 + 2*wave(u),127 - u*64,1.4 + i%3*.6,0,Math.PI*2);
    c.stroke();
  }
}

// A low, bevelled work surface grounds objects that are not held in a hand.
function desk(c: Brush, x: number, y: number, width: number) {
  const wood = c.createLinearGradient(x,y,x,y+38);
  wood.addColorStop(0,"#4b281b");
  wood.addColorStop(.18,"#956342");
  wood.addColorStop(.72,"#bd8960");
  wood.addColorStop(.75,"#f3c795");
  wood.addColorStop(.81,"#744328");
  wood.addColorStop(1,"#301612");
  c.fillStyle=wood;
  c.fill(new Path2D(`M${x+21} ${y} h${width-42} l21 28 v5 q0 4 -4 4 h-${width-8} q-4 0 -4 -4 v-5 Z`));
}
function contact(c: Brush, x: number,y: number,w: number,h: number) {
  c.save();
  c.translate(x,y);
  c.scale(w,h);
  const shade = c.createRadialGradient(0,0,.1,0,0,1);
  shade.addColorStop(0,"#180a07bf");
  shade.addColorStop(1,"#180a0700");
  c.fillStyle=shade;
  c.fillRect(-1,-1,2,2);
  c.restore();
}
export function caseDesk(c: Brush) {
  desk(c,39,256,323);
  contact(c,157,281,55,12);
  contact(c,263,279,77,15);
  contact(c,102,267,53,7);
}
export function sideTable(c: Brush) {
  desk(c,61,261,139);
  contact(c,133,280,59,12);
}
