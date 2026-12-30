import type { RiasecKey } from "../types/career.ts";

// The foreground is a 4:3 illustration. Lay out the pattern on the entire
// picture so long curves can span it and strokes never stop at a tile seam.
const across = 432;
const down = 324;

function copies(count: number, draw: (i: number) => string) {
  return Array.from({ length: count }, (_, i) => draw(i)).join("");
}

function place(id: string, x: number, y: number) {
  return `<use href="#${id}" x="${+x.toFixed(2)}" y="${+y.toFixed(2)}"/>`;
}

function repeat(dx: number, dy: number, x: number, y: number, motif: string, stagger = 0) {
  // Rasterise the overlapping marks once per repeat, including neighbours
  // which project into the tile. Offset rows repeat after two bands.
  const rows = stagger ? 2 : 1;
  const row = copies(3, i => place("unit", (i - 1) * dx, 0));
  const field = copies(rows + 2, i => place("row", ((i + 1) % 2) * stagger, (i - 1) * dy));
  return `<defs><g id="unit">${motif}</g><g id="row">${row}</g>
    <pattern id="repeat" patternUnits="userSpaceOnUse" width="${dx}" height="${rows * dy}"
      patternTransform="translate(${x} ${y})">${field}</pattern></defs>
    <rect width="${across}" height="${down}" fill="url(#repeat)"/>`;
}

// The two inks shade just the engraved marks. The paper beneath them keeps
// the first HKACMGM colour. The mask eases the contrast near the portrait.
function pattern(shade: string, light: string, opacity: number, draw: (pen: Pen) => string) {

  const marks = draw(new Pen(shade, light));
  // A broad highlight and a few engraved arcs instead of a uniform field.
  // All inks are translucent. The primary Holland colour remains underneath.
  const foils = copies(4,i=>`<ellipse cx="352" cy="205" rx="${301-i*3.4}" ry="${204-i*2.7}" transform="rotate(25 352 205)" stroke="${light}" fill="none" opacity="${i===0?.22:.11}" stroke-width="${i===0?1.3:.8}"/>`);
  const highlights = [[42,58,6],[53,47,2.7],[385,74,4.2],[395,85,2.4],[80,222,3.6],[331,33,2.9],[241,61,2.4],[20,160,3.5]].map(([x,y,r])=>
    `<path fill="${light}" opacity=".67" transform="translate(${x} ${y}) scale(${r/10})" d="M0-12Q.9-.8 9 0 .9 1 0 12-.9 1-9 0-.9-1 0-12Z"/>`
  ).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="720" viewBox="0 0 ${across} ${down}">
    <defs>
      <linearGradient id="lamp" x1="0" y1=".08" x2="1" y2=".86">
        <stop stop-color="${light}" stop-opacity=".28"/>
        <stop offset=".36" stop-color="${light}" stop-opacity="0"/>
        <stop offset=".65" stop-color="${shade}" stop-opacity="0"/>
        <stop offset="1" stop-color="${shade}" stop-opacity=".32"/>
      </linearGradient>
      <radialGradient id="glaze" cx=".43" cy=".28" r=".73">
        <stop stop-color="${light}" stop-opacity=".24"/>
        <stop offset=".55" stop-color="${light}" stop-opacity="0"/>
        <stop offset="1" stop-color="${shade}" stop-opacity=".19"/>
      </radialGradient>
      <radialGradient id="fade" cx=".5" cy=".49" r=".63">
        <stop stop-color="white" stop-opacity=".4"/>
        <stop offset=".59" stop-color="white" stop-opacity=".72"/>
        <stop offset="1" stop-color="white"/>
      </radialGradient>
      <mask id="field" maskUnits="userSpaceOnUse" x="0" y="0" width="432" height="324">
        <rect width="432" height="324" fill="url(#fade)"/>
      </mask>
    </defs>
    <rect width="432" height="324" fill="url(#glaze)"/>
    <g stroke-linejoin="round" stroke-linecap="round" opacity="${opacity * .78}" mask="url(#field)">${marks}</g>
    <rect width="432" height="324" fill="url(#lamp)"/>
    ${foils}${highlights}
  </svg>`;
  return "data:image/svg+xml," + encodeURIComponent(svg.replace(/>\s+</g, "><"));
}

class Pen {
  shade: string;
  light: string;

  constructor(shade: string, light: string) {
    this.shade = shade;
    this.light = light;
  }

  fill(d: string, strength: number, colour = this.shade) {
    return `<path d="${d}" fill="${colour}" fill-opacity="${strength}"/>`;
  }

  line(d: string, width: number, strength: number, colour = this.shade) {
    return `<path d="${d}" fill="none" stroke="${colour}" stroke-width="${width}" stroke-opacity="${strength}"/>`;
  }

  relief(d: string, width: number, shadow: number, highlight: number, x: number, y: number) {
    return `<g transform="translate(${x} ${y})">${this.line(d, width, highlight, this.light)}</g>` +
      this.line(d, width, shadow);
  }

  dot(radius: number, strength: number, colour = this.shade, x = 0, y = 0) {
    return `<circle cx="${x}" cy="${y}" r="${radius}" fill="${colour}" opacity="${strength}"/>`;
  }

  // Each facet runs from the darker to the lighter ink, or vice versa.
  facet(axis: string, stops: [offset: number, value: number][]) {
    return `<linearGradient id="facet" ${axis}>` + stops.map(([offset, value]) =>
      `<stop offset="${offset}" stop-color="${value < 0 ? this.shade : this.light}" stop-opacity="${Math.abs(value)}"/>`
    ).join("") + "</linearGradient>";
  }
}

function weave(p: Pen) {
  const reed = p.fill("M-20 12L12 -20L20 -12L-12 20Z", 1, "url(#facet)") +
    p.line("M-20 12L12 -20", 1.6, .22, p.light) +
    p.line("M-17 15L15 -17M-15 17L17 -15", 1, .16, p.light) +
    p.line("M-12 20L20 -12", 1.65, .28);
  const pin = p.fill("M0 -7L7 0L0 7L-7 0Z", .12) +
    p.fill("M-7 0H7L0 -7Z", .15, p.light) + p.line("M-7 0L0 7L7 0", 1.5, .2);
  return `<defs>${p.facet('x1="0" y1="1" x2="1" y2="0"', [
    [0, -.44], [.15, -.26], [.4, .14], [.62, .12], [.85, -.18], [1, -.47],
  ])}<g id="reed">${reed}</g><g id="pin">${pin}</g></defs>` +
    repeat(40, 40, 8, 10, `<use href="#reed"/><use href="#reed" transform="translate(20 20) scale(-1 1)"/>` +
      place("pin", 20, 0) + place("pin", 0, 20));
}

function honeycomb(p: Pen) {
  const core = "M0 -17L14.75 -8.5V8.5L0 17L-14.75 8.5V-8.5Z";
  const cell = p.fill(core, 1, "url(#facet)") + p.line(core, 1.32, .31, p.light) +
    p.line("M-14.75 8.5V-8.5L0 -17", 1.4, .18) +
    p.dot(5.2, .24) + p.dot(3.7, .62, p.light) + p.dot(2.1, .32);
  const prism = p.fill("M0 0V-24L-20.78 -12V12Z", .135, p.light) +
    p.fill("M0 0L20.78 12L0 24L-20.78 12Z", .105) +
    p.line("M0 0V-24M0 0L20.78 12M0 0L-20.78 12", 1.16, .21);
  // Three edges per hexagon, shared with its neighbours.
  const walls = p.relief("M-20.78 12V-12L0 -24L20.78 -12", 1.65, .36, .39, .64, 1.4);
  const node = p.dot(2.5, .45) + p.dot(1.3, .56, p.light, -.4, -.45);
  const accents = cell + place("prism", 41.56, 0) +
    place("node", 0, -24) + place("node", -20.78, 12) + place("node", 20.78, 12);
  return `<defs>${p.facet('x1=".12" y1="0" x2=".88" y2="1"', [[0, -.21], [.6, -.01], [1, .23]])}
    <g id="walls">${walls}</g><g id="prism">${prism}</g><g id="node">${node}</g>
    <g id="cells">${accents}</g></defs>` +
    repeat(124.68, 72, 18, 10, copies(3, i =>
      place("walls", 41.56 * i, 0) + place("walls", 20.78 + 41.56 * i, 36)) +
      place("cells", 0, 0) + place("cells", 62.34, 36));
}

function silk(p: Pen) {
  // Five lines like a musical stave. Alternate their sweep, keeping the two
  // cubic segments tangent at the join and every line clear of its neighbour.
  const ribbon = (lift: number) => copies(5, i => {
    const curve = `M-14 ${17 + 8 * i}C78 ${-64 + 14 * i + lift} 133 ${88 - 2 * i} 230 ${15 + 6 * i}S368 ${88 - 4 * i + lift} 451 ${2 + 9 * i}`;
    return p.relief(curve, i === 0 || i === 4 ? 2.14 : 1.54, .35, .43, 0, 1.7);
  });
  return `<defs><g id="high">${ribbon(-10)}</g><g id="low">${ribbon(10)}</g></defs>` +
    copies(4, i => place("high", 0, i * 126 - 56) + place("low", 0, i * 126 + 7));
}

function petals(p: Pen) {
  const lens = "M0 0A28 28 0 0 1 28 28A28 28 0 0 1 0 0Z";
  const petal = p.fill(lens, 1, "url(#facet)") + p.relief(lens, 1.65, .3, .31, .35, 1.55) +
    p.line("M6.5 6.5Q9.5 18.5 21.5 21.5", 1.2, .4, p.light) +
    p.fill("M6 6Q19 9 22 22Q9 19 6 6Z", .105, p.light);
  const bead = p.dot(3.66, .32) + p.dot(2.46, .67, p.light, -.3, -.55);
  const bud = p.fill("M0 -6Q2 -2 6 0Q2 2 0 6Q-2 2 -6 0Q-2 -2 0 -6", .32, p.light);
  return `<defs>${p.facet('x1="1" y1="0" x2="0" y2="1"', [[0, .46], [.45, .15], [1, -.24]])}
    <g id="leaf">${petal}</g><g id="bud">${bud}</g></defs>` +
    repeat(56, 56, 14, 12, copies(4, i => `<use href="#leaf" transform="rotate(${i * 90})"/>`) +
      bead + place("bud", 28, 0) + place("bud", 0, 28));
}

function spires(p: Pen) {
  const tower = p.fill("M0 -34L26 -10V9L0 33L-26 9V-10Z", 1, "url(#facet)") +
    p.fill("M0 -34L26 -10V9L0 33Z", .1, p.light) +
    p.relief("M-26 -10L0 -34L26 -10", 1.7, .26, .32, 0, 1.7) +
    p.line("M0 -34V24M-6.5 -28V-9M6.5 -28V-9M-13 -22V-3M13 -22V-3", 1.42, .255, p.light) +
    p.line("M-26 9L0 -15L26 9M-18 16.38L0 -.24L18 16.38", 1.75, .275, p.light);
  return `<defs>${p.facet('x1="0" y1="0" x2="0" y2="1"', [[0, .27], [.58, .03], [1, -.32]])}</defs>` +
    repeat(52, 43, 8, 20, tower, 26);
}

function lattice(p: Pen) {
  const rails = "M-26 13V-13M-13 -26H13M-26 13H-20V20H-13V26M13 26V20H20V13H26M26 -13H20V-20H13V-26M-13 -26V-20H-20V-13H-26";
  const inset = "M-20 8V-8H-15V-15H-8V-20H8V-15H15V-8H20V8H15V15H8V20H-8V15H-15V8Z";
  const joint = "M-6 -6H6V6H-6Z";
  const stud = p.fill(joint, 1, "url(#facet)") + p.line(joint, 1.4, .27, p.light) +
    p.fill("M-3 0L0 -3L3 0L0 3Z", .31, p.light);
  return `<defs>${p.facet('x1="0" y1="0" x2="1" y2="1"', [[0, .24], [.55, -.02], [1, -.23]])}
    <g id="joint">${stud}</g></defs>` +
    repeat(52, 52, 9, 10, p.relief(rails, 1.7, .46, .25, .98, 1.25) +
      p.line(inset, 1.32, .19, p.light) + place("joint", 26, 26) +
      p.line("M-5 0L0 -5L5 0L0 5Z", 1.2, .18, p.light));
}

export const colourTextures = {
  R: { en: "Diamond weave", tc: "菱形編織紋", src: pattern("#880922", "#ffdfb9", .79, weave) },
  I: { en: "Faceted honeycomb", tc: "立體蜂巢紋", src: pattern("#ad430c", "#fff6ba", .94, honeycomb) },
  A: { en: "Silk waves", tc: "絲帶波紋", src: pattern("#b86700", "#ffffe5", 1, silk) },
  S: { en: "Linked petals", tc: "連環花瓣紋", src: pattern("#27622d", "#faffbd", .79, petals) },
  E: { en: "Rising spires", tc: "摩天樓紋", src: pattern("#063070", "#c7f5ff", .9, spires) },
  C: { en: "Stepped lattice", tc: "回紋窗格", src: pattern("#26034c", "#ebc8ff", .95, lattice) },
} satisfies Record<RiasecKey, { en: string; tc: string; src: string }>;
