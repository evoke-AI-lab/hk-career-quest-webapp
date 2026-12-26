import type { Brush } from "./stage.ts";
import { pulse, wave } from "./timing.ts";
import bench from "../../assets/relief/bench.webp";

const assets = import.meta.glob<string>("../../assets/studio/*.webp", {
  eager: true, query: "?url", import: "default",
});
const stills = import.meta.glob<string>("../../assets/stills/*.webp", {
  eager: true, query: "?url", import: "default",
});
type Sprites = Record<string, HTMLImageElement>;
type Frame = (c: Brush, a: Sprites, t: number, x: number, y: number, front: Brush) => void;
const sets: Record<string, [string[], Frame]> = {
  robotics_eng: [["engineer","robot","paper","fist","bench"], engineer],
  executive_chef: [["chef","wok","grip","food"], chef],
  biotech_scientist: [["scientist","glove","steady","tray","pipette"], scientist],
};

const proofs: Record<string, [string[], Frame]> = {
  robotics_eng: [["portrait","robot","paper","bench"], (c,a,_t,_x,_y,front) => {
    c.drawImage(a.portrait,-48,-13,278,278);
    workbench(front,a,.24,0,0,.25);
  }],
  executive_chef: [["portrait","food"], (c,a,_t,_x,_y,front) => {
    // Keep the handle and the entire gripping hand on one plane.
    c.save();
    c.translate(-44,-8);
    c.scale(1.15,1.15);
    drawIngredients(c,a.food,.63);
    c.restore();
    front.drawImage(a.portrait,-6,-8,414,310.5);
  }],
  biotech_scientist: [["portrait"], (c,a,_t,_x,_y,front) => {
    // Both gloves and their objects were drawn together. Keep their exact
    // registration while giving the tray a shallow shadow at its back edge.
    c.drawImage(a.portrait,0,0,400,300);
    front.clip(new Path2D("M0 300 L0 279 L46 258 L69 239 L96 236 L127 243 L400 243 L400 300Z"));
    front.drawImage(a.portrait,0,0,400,300);
  }],
};

export function hasStudioStill(job: string) {
  return Object.hasOwn(proofs, job);
}

export async function prepareStudio(job: string, still = false) {
  const [names, paint] = (still ? proofs : sets)[job];
  const images: Sprites = {};
  await Promise.all(names.map(async name => {
    const im = new Image();
    im.src = name === "portrait" ? stills["../../assets/stills/" + job + ".webp"]
      : name === "bench" ? bench : assets["../../assets/studio/" + name + ".webp"];
    await im.decode();
    images[name] = im;
  }));
  return (c: Brush, seconds: number, x = 0, y = 0, front = c) => {
    // The still view uses the original two transparent planes above RIASEC.
    const planes = front === c ? [c] : [c, front];
    for (const plane of planes) {
      plane.save();
      plane.setTransform(2,0,0,2,0,0);
      plane.clearRect(0,0,400,300);
      plane.imageSmoothingQuality = "high";
    }
    paint(c, images, seconds, x, y, front);
    for (const plane of planes) plane.restore();
  };
}

const rad = Math.PI/180;
function turn(c: Brush, x: number, y: number, angle: number) {
  c.translate(x,y);
  c.rotate(angle * rad);
  c.translate(-x,-y);
}
function shade(c: Brush, amount: number) {
  c.shadowColor = "#26091466";
  c.shadowBlur = 2.1 * amount;
  c.shadowOffsetX = 1.35 * amount;
  c.shadowOffsetY = 2 * amount;
}
// Sprite sheets have 1254 design units per side, independent of export scale.
function sprite(c: Brush, im: HTMLImageElement, sx: number, sy: number, w: number, h: number,
  x: number, y: number, size: number) {
  const ratio = im.width/1254;
  c.drawImage(im, sx*ratio,sy*ratio,w*ratio,h*ratio, x,y,size,size*h/w);
}

function engineer(c: Brush, a: Sprites, seconds: number, x: number, y: number, front: Brush) {
  const t = (seconds / 4.8) % 1;
  const cheer = pulse(t,.32,.44,.63);
  c.save();
  c.translate(-1.3*x, -y-2*cheer);
  turn(c,92,250,1.5*wave(t)-.7*cheer);
  c.drawImage(a.engineer,-26,-11,251,335);
  c.restore();
  c = front;

  c.save();
  c.translate(.8*x,0);
  turn(c,-10,251,1.2*wave(t)-6*cheer+1.1*pulse(t,.61,.69,.77));
  shade(c,3);
  c.drawImage(a.fist,-78,168,220,113);
  c.restore();

  workbench(c,a,t,x,y,1);
}

function workbench(c: Brush, a: Sprites, t: number, x: number, y: number, shadow: number) {
  const lift = pulse(t,.09,.37,.82);
  c.drawImage(a.bench,0,535,800,65,0,263,400,37);
  c.save();
  c.translate(6+x,.5*y);
  c.save();
  c.translate(259-9*lift,278);
  c.scale(1,.16);
  const shadeBelow = c.createRadialGradient(0,0,0,0,0,39+7*lift);
  shadeBelow.addColorStop(0,`rgba(76,13,26,${(.46-.23*lift)*shadow})`);
  shadeBelow.addColorStop(1,"rgba(76,13,26,0)");
  c.fillStyle = shadeBelow;
  c.fillRect(-48,-48,96,96);
  c.restore();
  // Stationary shoulder. Place the elbow at (356,78) and rotate a rigid
  // link around the centre of its hub. The claw stays upright under gravity.
  shade(c,2.4*shadow);
  // The three unconnected sprites share a sheet. Clip along empty space
  // so the upright and the pedestal cast a single continuous shadow.
  c.save();
  c.clip(new Path2D("M291 40 H389 V178 L416 221 V283 H291Z"));
  sprite(c,a.robot,0,52,610,1152,291.2,43.4,122);
  c.restore();
  const angle = (-26 + 18*lift - 1.3*pulse(t,.75,.84,.96))*rad;
  const wx = 356-106*Math.cos(angle);
  const wy = 78-106*Math.sin(angle);
  c.save();
  c.translate(wx,wy);
  c.rotate(.035*wave(t)*lift);
  // The top fold sits between the two tips. Swing the paper about that
  // contact point only, with a small damped follow-through on deceleration.
  c.save();
  c.translate(0,82);
  c.rotate(rad*(3.7*wave(2*t-.18)*lift + 1.6*wave(4*t)*pulse(t,.66,.82,1)));
  sprite(c,a.paper,258,65,800,532,-47,-34,100);
  c.restore();
  c.scale(.86,1);
  sprite(c,a.robot,700,565,390,566,-31.7,-4,64.5);
  c.restore();
  c.translate(356,78);
  c.rotate(angle);
  sprite(c,a.robot,492,146,744,363,-141,-50.5,171.7);
  c.restore();

  c.save();
  c.translate(3.3*x,1.3*y);
  shade(c,2.2*shadow);
  sprite(c,a.paper,645,827,601,317,-12,244,122);
  sprite(c,a.paper,30,700,640,427,334,244,74);
  c.restore();
}

// Each ingredient has its own launch, height, spin and landing in the bowl.
// Positions outside the ballistic phase are hidden below the near rim.
const ingredients = [
  // sprite, start, duration, start x, end x, rise, size, rotation, turn
  [2,.08,.92,332,222,150,77,20,-121],
  [1,.14,.93,316,254,173,61,61,-158],
  [3,.21,.81,324,276,119,84,28,114],
  [0,.24,.90,353,290,145,58,44,-133],
  [2,.33,.83,349,288,98,80,-24,-87],
  [1,.4,.79,351,291,97,49,15,172],
  [3,.34,.59,305,254,53,69,28,-90],
  [0,.29,.65,308,240,71,47,-110,122],
];

function drawIngredients(c: Brush, food: HTMLImageElement, s: number) {
  c.save();
  c.clip(new Path2D("M0 0 H400 V207 L202 255 H0Z"));
  for (const [id,start,duration,from,to,rise,size,initial,spin] of ingredients) {
    const u = (s-start)/duration;
    if (u<=0 || u>=1) continue;
    c.save();
    c.translate(from+(to-from)*u,244+12*u-4*u*(1-u)*(rise+22));
    c.rotate(rad*(initial+spin*u));
    sprite(c,food,id%2*627,Math.floor(id/2)*627,626,626,-size/2,-size/2,size);
    c.restore();
  }
  c.restore();
}

function chef(c: Brush, a: Sprites, seconds: number, x: number, y: number, front: Brush) {
  const s = (seconds+.63)%2.4;
  const anticipation = pulse((s+.22)%2.4,1.89,2.29,2.40);
  const flick = pulse((s+.22)%2.4,.10,.38,.78);
  const catchWok = pulse(s,.76,1.09,1.49);
  c.save();
  c.translate(-1.5*x,-y+1.6*catchWok);
  turn(c,86,260,1.6*wave(s/2.4+.3));
  c.drawImage(a.chef,-26,-17,280,373);
  c.restore();
  c = front;
  c.save();
  c.translate(1.7*x,y);
  drawIngredients(c,a.food,s);
  // The wrist carries the handle. Its small extra roll happens about the
  // same point inside the closed hand throughout the toss and the catch.
  c.translate(8*anticipation-7*flick,2*anticipation-3*flick);
  turn(c,-20,190,2.6*anticipation-3.2*flick+1.8*catchWok);
  c.save();
  turn(c,121,219,1.9*anticipation-2.1*flick+.9*catchWok);
  shade(c,2.6);
  c.drawImage(a.wok,84,149,337,168.5);
  c.restore();
  shade(c,1.8);
  c.drawImage(a.grip,-89,139,263,131.5);
  c.restore();
}

// The glove is a continuous illustration. Put the barrel behind the curled
// fingers and the exposed tip in front of the sleeve, in a single local frame.
const gloveEdge = new Path2D(`M161 302 Q151 238 221 190 Q259 158 352 203
 Q412 149 500 184 L670 266 Q722 298 705 394 Q699 412 717 438
 Q736 483 708 529 L670 749 Q688 762 695 800 Q741 807 751 851
 L775 878 Q803 880 821 915 L901 1046 Q976 1121 1024 1240
 L1024 1536 L529 1536 L497 1416 Q387 1300 396 1262 Q399 1196 462 1096
 Q422 1072 414 1010 Q385 984 368 946 Q292 908 276 811
 Q247 811 201 782 Q162 750 191 685 Q113 635 188 549
 Q111 503 201 406 Q168 385 191 337 Q164 322 161 302Z`);
const barrelEdge = new Path2D(`M325 277 Q324 164 482 203 L551 221 Q607 204 591 314
 Q551 411 595 494 L576 585 L590 647 Q563 703 573 855 L583 876 L582 960
 L561 979 L557 1046 L547 1056 L540 1194 L512 1495 L506 1495
 L478 1190 L471 1053 L461 1045 L457 976 L439 960 L439 876 L444 851 L432 441
 Q449 287 411 275 Q379 251 342 289 Z`);
function pipette(c: Brush, a: Sprites, press: number) {
  c.save();
  c.translate(286,12);
  c.rotate(6*rad);
  c.scale(.194,.141);
  c.translate(-512,0);
  c.save();
  c.translate(0,40*press);
  c.clip(new Path2D("M430 107 L429 73 C430 18 583 14 595 65 L593 107 Q574 131 548 131 L548 215 L478 215 L478 132 Q438 123 430 107Z"));
  c.drawImage(a.pipette,0,0,1024,1536);
  c.restore();
  c.clip(barrelEdge);
  c.drawImage(a.pipette,0,0,1024,1536);
  c.restore();
}

function droplet(c: Brush, r: number, tail: number) {
  if (r < .1) return;
  const amber = c.createRadialGradient(1,-r*.4,0,0,0,r);
  amber.addColorStop(0,"#fff685");
  amber.addColorStop(.62,"#ffb300");
  amber.addColorStop(.86,"#c06a00");
  amber.addColorStop(1,"#ffe878");
  c.fillStyle = amber;
  c.beginPath();
  c.moveTo(0,-tail);
  c.bezierCurveTo(.34*r,-tail*.44, r,-.6*r,r,0);
  c.arc(0,0,r,0,Math.PI);
  c.bezierCurveTo(-r,-.6*r,-.34*r,-tail*.44,0,-tail);
  c.fill();
  c.strokeStyle = "#b56a03";
  c.lineWidth = .6;
  c.stroke();
  c.fillStyle = "white";
  c.beginPath();
  c.arc(-.36*r,-.31*r,.21*r,0,2*Math.PI);
  c.fill();
}

function scientist(c: Brush, a: Sprites, seconds: number, x: number, y: number, front: Brush) {
  const cycle = (seconds+1.1)%7.2;
  const s = cycle%3.6;
  const advance = (u: number) => Math.max(0,Math.min(1,(u-2.12)/1.17));
  const u = advance(s);
  const slide = u*u*(3-2*u);
  const well = 31*(cycle < 3.6 ? slide : 1-slide);
  const lower = pulse(s,.04,1.18,2.94);
  const press = pulse(s,.53,1.28,2.04);
  c.save();
  c.translate(-x,-y+1.3*lower);
  turn(c,123,218,.85*wave(s/3.6)-.7*lower-.046*well);
  c.drawImage(a.scientist,-49,-17,404,303);
  c.restore();
  c = front;

  c.save();
  c.translate(well+1.1*x+3*(1-lower),.8*y-12+9*lower);
  shade(c,1.8);
  pipette(c,a,press);
  c.save();
  c.translate(233,8);
  c.scale(.191,.191);
  c.clip(gloveEdge);
  c.drawImage(a.glove,0,0,1024,1536);
  c.restore();
  c.restore();

  c.save();
  c.translate(1.25*x,.85*y);
  shade(c,2);
  c.drawImage(a.tray,92,217,377,161);
  c.drawImage(a.steady,-15,171,310,155);
  c.restore();
  c.save();
  c.translate(well,0);
  const release = 1.27;
  if (s < release) {
    c.save();
    const growth = Math.max(0,Math.min(1,(s-.4)/.86));
    const tail = 18*growth;
    c.translate(263.5+1.1*x+3*(1-lower),208+.8*y+9*lower+tail);
    droplet(c,6*Math.sqrt(growth),tail);
    c.restore();
  } else if (s < release+.16) {
    const u = (s-release)/.16;
    c.save();
    c.translate(263.6+1.1*x,235+.8*y+20*u*u);
    droplet(c,5.8,6+12*Math.pow(1-u,4));
    c.restore();
  } else if (s < release+.6) {
    const u = (s-release-.16)/.44;
    c.strokeStyle = `rgba(255,248,183,${1-u})`;
    c.lineWidth = 2-u;
    c.beginPath();
    c.ellipse(264+1.25*x,256+.85*y,2+12*u,1+5*u,0,0,2*Math.PI);
    c.stroke();
  }
  c.restore();
}
