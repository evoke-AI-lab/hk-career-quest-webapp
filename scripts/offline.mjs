// Use the same document and app as the hosted build, with local links for file://.
import { readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs"
const template = readFileSync(new URL("../index.html", import.meta.url), "utf8")
const dir = new URL("../dist-single/", import.meta.url)
const js = "bundle.iife.js"
const css = "hk-career-quest-webapp.css"
const characters = Array.from({ length: 120 }, (_, i) => "characters/" + String(i + 1).padStart(2, "0") + ".webp")
const scenes = ["harbour", "sunset", "night", "guide", "map", "balloon", "telescope"].map(id => "scenes/" + id + ".webp")
const activities = ["practice", ...["pair","extra","rating","warm"].flatMap(type =>
  Array.from({length:type==="warm"?3:15}, (_,i) => type+"-"+(i+1)))].map(id=>"activities/"+id+".webp")
for (const file of [js, css, "cards/medical_doctor.webp", "education/hybrid.html", ...characters, ...scenes, ...activities]) {
  if (!existsSync(new URL(file, dir))) throw Error("Offline asset missing " + file)
}
// Local file URLs taint canvases on some browsers. Keep the original WebPs
// as same-document data for the offline colour renderer and downloads.
const portraits = Object.fromEntries(characters.map(file=>[file.split("/")[1].split(".")[0],
  "data:image/webp;base64,"+readFileSync(new URL(file,dir)).toString("base64")]))
for(const scene of ["guide","night"]) {
  portraits[scene]="data:image/webp;base64,"+readFileSync(new URL("scenes/"+scene+".webp",dir)).toString("base64")
}
for(const file of readdirSync(new URL("reading/",dir)).filter(name=>name.endsWith(".webp"))) {
  portraits[file.slice(0,-5)]="data:image/webp;base64,"+readFileSync(new URL("reading/"+file,dir)).toString("base64")
}
writeFileSync(new URL("paper-art.js",dir),"window.__PAPER_ART__="+JSON.stringify(portraits)+";")
const html = template.replaceAll('href="/', 'href="./')
  .replace("</head>",'  <script src="./paper-art.js"></script>\n  </head>')
  .replace('<script type="module" src="/src/main.tsx"></script>', `<script src="./${js}"></script>`)
  .replace("</head>", `  <link rel="stylesheet" href="./${css}" />\n  </head>`)
if (!html.includes(js) || html.includes("/src/main.")) throw Error("Check the application entry point in index.html")
writeFileSync(new URL("index.html", dir), html)
console.log("Open dist-single/index.html locally after extracting the entire folder.")
