import { costume } from "../engine/characterDesign.ts";
import { characterInsights, characterCodeLabel, portraitQuote } from "../engine/characterInsights.ts";
import { playbooks } from "../engine/characterPlaybooks.copy.ts";
import { developmentCopy, ksao } from "../engine/development.ts";
import type { CardKind, Character } from "../components/Downloads.tsx";
import type { Lang } from "../types/career.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { portraitCanvas } from "../utils/characterCanvas.ts";
import { lines, prepareFont } from "./text.ts";

const navy="#112f4c", muted="#415f73", teal="#09685e", cream="#fffcf3";
export async function characterCard(item:Character,lang:Lang,kind:CardKind="standard",side:"front"|"back"="front") {
  const [portrait]=await Promise.all([portraitCanvas(item),prepareFont()]);
  const tc=lang==="tc";
  const card=document.createElement("canvas");
  card.width=1200;
  card.height=1600;
  const ctx=card.getContext("2d")!;
  const parts=costume(item.code);
  const info=characterInsights(item.code,lang);
  function box(x:number,y:number,w:number,h:number,ink:string,rad=0) {
    ctx.fillStyle=ink;
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,rad);
    ctx.fill();
  }
  function font(size:number,strong:boolean) {
    ctx.font=(strong?800:500)+" "+size+'px "Outfit", "Quest Print", sans-serif';
  }
  function label(value:string,x:number,y:number,size:number,ink:string,bold=false,align:CanvasTextAlign="left",max=1060) {
    font(size,bold);
    while (size>22 && ctx.measureText(value).width>max) font(--size,bold);
    ctx.fillStyle=ink;
    ctx.textAlign=align;
    ctx.fillText(value,x,y);
  }
  function paragraph(text:string,x:number,y:number,w:number,h:number,size:number,ink:string,bold=false) {
    for (;size>=26;size--) {
      font(size,bold);
      const measure=(t:string)=>ctx.measureText(t).width;
      let rows=lines(text,w,measure);
      const step=Math.round(size*1.3);
      if (rows.length*step>h) continue;
      // Use a natural phrase boundary when just a word or two would wrap.
      if(rows.length===2 && measure(rows[1])<w*.45) {
        const cuts=Array.from(text.matchAll(tc?/[，。、？]/g:/[ ,.?]/g),m=>m.index+1);
        const candidates=cuts.map(i=>[text.slice(0,i).trim(),text.slice(i).trim()])
          .filter(r=>r.every(s=>s && measure(s)<=w))
          .sort((a,b)=>Math.abs(measure(a[0])-measure(a[1]))-Math.abs(measure(b[0])-measure(b[1])));
        if(candidates[0] && measure(candidates[0][1])>measure(rows[1])) rows=candidates[0];
      }
      for (const [i,row] of rows.entries()) label(row,x,y+size+i*step,size,ink,bold,"left",w);
      return;
    }
    throw new Error("Card text overflow for "+item.code);
  }
  function colourBar(y:number) {
    let x=18;
    for (const {colour,percent} of parts) {
      const width=1164*percent/100;
      box(x,y,width+.5,26,colour);
      x+=width;
    }
  }
  const badge=kind==="provisional"?(tc?"暫定角色":"Provisional character"):
    kind==="chosen"?(tc?"同分自選":"Chosen from a tie"):
    kind==="chosen-provisional"?(tc?"暫定角色 · 同分自選":"Provisional · Chosen from a tie"):
    tc?"興趣角色卡":"Interest character";
  function back() {
    const {title,strength,caution,planning,practice}=playbooks[item.code][lang];
    const copy=developmentCopy(lang);
    box(40,37,207,210,parts[0].colour+"38",106);
    ctx.drawImage(portrait,64,16,160,240);
    label(characterCodeLabel[lang]+"   "+item.code+"    /    "+badge,280,81,31,teal,true,"left",850);
    label(item.title[lang],280,158,tc?61:56,navy,true,"left",850);
    label(title,280,220,tc?38:37,muted,true,"left",850);
    colourBar(269);
    [strength,caution,planning].forEach((point,i)=>{
      const y=323+i*165;
      box(69,y+4,11,133,["#198276","#ed9b36","#2967ae"][i],6);
      label(copy.topics[i],108,y+33,33,[teal,"#874809","#155393"][i],true);
      paragraph(point,108,y+44,1015,100,tc?37:34,navy);
    });
    box(55,830,1090,605,"#e9f3f4",28);
    label(copy.practice,92,893,43,navy,true);
    label(copy.next,92,942,tc?30:28,teal,false,"left",1010);
    ksao.forEach((k,i)=>{
      const y=974+i*113;
      if(i>0)box(93,y-10,1014,2,"#cbdde1");
      box(92,y+10,62,62,["#09685e","#1d5393","#90571b","#61408b"][i],31);
      label(k.letter,123,y+55,36,"#fff",true,"center");
      paragraph(k[lang],176,y+5,tc?160:208,80,tc?34:28,navy,true);
      const start=tc?340:400;
      paragraph(practice[i],start,y,1105-start,96,tc?34:31,navy);
    });
    paragraph(copy.context,70,1450,1060,80,tc?29:26,muted);
  }
  // A paper window with three overlapping hills and a crisp, unfaded portrait.
  function front() {
    ctx.save();
    ctx.beginPath();ctx.roundRect(18,18,1164,687,[46,46,0,0]);ctx.clip();
    box(18,18,1164,687,parts[0].colour+"25");
    for(const [i,part] of parts.entries()) {
      ctx.beginPath();
      ctx.ellipse([235,170,54][i],[380,783,767][i],[325,555,470][i],[325,267,203][i],-.15,0,Math.PI*2);
      ctx.fillStyle=i===0?"#ffffffab":part.colour+"62";
      ctx.fill();
    }
    ctx.fillStyle="#112f4c26";ctx.beginPath();ctx.ellipse(305,662,171,18,0,0,Math.PI*2);ctx.fill();
    ctx.shadowColor="#0e1e3e44";ctx.shadowOffsetY=13;ctx.shadowBlur=19;
    ctx.drawImage(portrait,56,-23,488,732);
    ctx.restore();
    label(badge,586,78,31,teal,true,"left",547);
    label(characterCodeLabel[lang],586,122,31,navy,true,"left",547);
    label(item.code,580,245,133,navy,true);
    paragraph(item.title[lang],586,263,540,158,tc?74:58,navy,true);
    paragraph(portraitQuote(item.code,lang),586,427,548,132,tc?38:34,teal,true);
    label(item.category.key+"  ·  "+item.category.name[lang],586,602,32,teal,true,"left",533);
    label(tc?"香港職涯探索卡":"HK Career Quest",586,662,30,muted,true);
    colourBar(705);
    label(tc?"角色配色":"Costume colours",69,796,30,muted,true);
    parts.forEach(({letter,colour,percent},i)=>{
      const left=67+i*362;
      box(left,821,68,68,colour,34);
      label(letter,left+34,869,38,letter==="C"?"#fff":"#0b1a2e",true,"center");
      label(interestLabels[letter][lang]+"  "+percent+"%",left+82,866,34,navy,true,"left",264);
    });
    label(tc?"配色只代表三項興趣的次序，與測驗分數無關。":"The colours follow the letter order. They do not show quiz scores.",69,941,27,muted);
    box(70,973,1060,2,"#d1dcda");
    label(tc?"興趣焦點":"Interests",70,1032,33,teal,true);
    paragraph(info.interest,70,1046,1060,143,tc?39:35,navy);
    label(tc?"每個字母代表甚麼":"What each letter adds",70,1224,33,teal,true);
    info.focus.forEach((point,i)=>label(point,70,1272+46*i,tc?36:32,navy,false,"left",1060));
    box(56,1402,1088,111,"#e0f3ec",22);
    paragraph(info.question,84,1410,1032,95,tc?38:35,teal,true);
  }
  box(0,0,1200,1600,navy);
  box(18,18,1164,1564,cream,46);
  if(side==="back") back();
  else front();
  label("Starling Mind Limited   ·   HK Career Quest",70,1560,25,muted,true);
  label("RIASEC   /   "+item.code,1130,1560,25,navy,true,"right");
  portrait.width=0;
  try {
    return await new Promise<Blob>((resolve,reject)=>card.toBlob(blob=>blob ? resolve(blob) : reject(new Error("PNG export failed")),"image/png"));
  } finally { card.width=0; }
}
