import { PDFDocument, PDFName, PDFString, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { fontBytes } from "./text.ts";
import { balancedLines } from "./lines.ts";
import { handbook } from "../engine/handbook.ts";
import { areas } from "../engine/interestAreas.ts";
import { articles } from "../engine/practiceArticles.ts";
import { sourceList } from "../engine/practiceSources.ts";
import { RIASEC_KEYS } from "../engine/quizDefaults.ts";
import { combinations } from "../engine/interestNames.copy.ts";
import { colours } from "../engine/characterDesign.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { portraitCanvas } from "../utils/characterCanvas.ts";
import { welcomeCast } from "../utils/entrance.ts";
import type { Lang } from "../types/career.ts";

const W=595.28,H=841.89,left=39,wide=W-2*left;
const blue="#123353",teal="#006860",grey="#405e77",line="#cadde5",ice="#eef5fb",mint="#e5f6ef",cream="#fff4d8";
const tint={R:"#ffdfd4",I:"#ffeaca",A:"#fff4ab",S:"#e4f1c9",E:"#d3effc",C:"#ece2ff"};
const colour=(s:string)=>rgb(parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5),16)/255);
const num=(n:number)=>String(n).padStart(2,"0");
const chapterPages=[2,3,6,7,8,9];
const firstArticle=11;
const firstSource=firstArticle+articles.length;

// Always build the public, unfiltered reading edition. The only input is the language.
export async function guidePdf(lang:Lang) {
  const tc=lang==="tc";
  const t=(zh:string,en:string)=>tc?zh:en;
  const {title,intro,chapters}=handbook(lang);
  const doc=await PDFDocument.create();
  doc.setTitle(title+" | HK Career Quest");
  doc.setLanguage(tc?"zh-Hant-HK":"en-HK");
  doc.setAuthor("Starling Mind Limited");
  doc.registerFontkit(fontkit);
  const font=await doc.embedFont(fontBytes,{subset:false});
  const glyphs=new Set(font.getCharacterSet());
  const pages=Array.from({length:firstSource-1+Math.ceil(sourceList.length/3)},()=>doc.addPage([W,H]));
  let page=pages[0];
  const width=(s:string,pt:number)=>font.widthOfTextAtSize(s,pt);
  function rect(x:number,y:number,w:number,h:number,fill:string) {
    page.drawRectangle({x,y:H-y-h,width:w,height:h,color:colour(fill)});
  }
  function dot(x:number,y:number,r:number,fill:string) {
    page.drawCircle({x,y:H-y,size:r,color:colour(fill)});
  }
  function print(s:string,x:number,y:number,pt:number,fill=blue,limit=wide,centre=false) {
    if(!s)return;
    for(const c of s)if(!glyphs.has(c.codePointAt(0)!))throw Error("Missing reading edition glyph "+c);
    const size=Math.min(pt,pt*limit/width(s,pt));
    if(size<8)throw Error("Guide label too long on "+(pages.indexOf(page)+1));
    page.drawText(s,{x:centre?x-width(s,size)/2:x,y:H-y-size,size,color:colour(fill)});
  }
  const wrap=(s:string,pt:number,w:number)=>balancedLines(tc?s:s.replace(/[‘’]/g,"'").replace(/[“”]/g,'"'),w,row=>width(row,pt));
  function paragraph(s:string,x:number,y:number,w:number,h:number,pt=12,fill=blue) {
    for(let size=pt;size>=8.4;size-=.25){
      const rows=wrap(s,size,w);
      const step=size*1.42;
      if(rows.length*step>h)continue;
      rows.forEach((row,i)=>print(row,x,y+step*i,size,fill,w));
      return rows.length*step;
    }
    throw Error("Guide text exceeds its area on "+(pages.indexOf(page)+1));
  }
  function link(to:number|string,x:number,y:number,w:number,h:number) {
    const target=typeof to==="string"
      ? {A:{Type:"Action",S:PDFName.of("URI"),URI:PDFString.of(to)}}
      : {Dest:[pages[to-1].ref,PDFName.of("Fit")]};
    page.node.addAnnot(doc.context.register(doc.context.obj({
      Type:"Annot",Subtype:"Link",Rect:[x,H-y-h,x+w,H-y],Border:[0,0,0],...target,
    })));
  }
  function open(n:number,tag:string,heading:string) {
    page=pages[n-1];
    print(tag,left,26,10,teal);
    print(t("返回目錄","Contents")+"   /   01",W-left-44,26,10,grey,88,true);
    link(1,W-left-94,20,94,28);
    rect(left,51,wide,.8,line);
    print(heading,left,66,25,blue);
  }
  async function portrait(code:string,x:number,y:number,w:number) {
    const item=combinations.find(c=>c.code===code)!;
    const canvas=await portraitCanvas(item,360);
    try{
      const image=await doc.embedPng(canvas.toDataURL("image/png"));
      const scale=w/Math.max(image.width,image.height);
      const iw=image.width*scale,ih=image.height*scale;
      page.drawImage(image,{x:x+(w-iw)/2,y:H-y-(w+ih)/2,width:iw,height:ih});
    } finally {canvas.width=0;}
  }
  function notes(ids:string[]) {
    if(!ids.length)return;
    print(t("查閱來源","Source notes"),left,758,10,grey);
    ids.forEach((id,i)=>{
      const index=sourceList.findIndex(s=>s.id===id);
      const x=left+90+44*i;
      rect(x,753,36,25,ice);
      print(id,x+18,758,10.5,teal,32,true);
      link(firstSource+Math.floor(index/3),x,753,36,25);
    });
  }

  // Each PDF page remains a usable destination in print and on screen.
  pages.forEach((p,i)=>{
    page=p;
    p.setFont(font);
    RIASEC_KEYS.forEach((k,j)=>rect(W*j/6,0,W/6+.1,6,colours[k]));
    rect(left,796,wide,.8,line);
    print("HK Career Quest    /    Starling Mind Limited",left,807,9,grey);
    print(num(i+1)+"   /   "+pages.length,W-left-22,806,10,teal,66,true);
  });
  page=pages[0];
  rect(0,6,W,365,blue);
  print(t("香港職涯探索卡    /    理論與實踐","HK CAREER QUEST    /    THEORY INTO PRACTICE"),left,34,11,"#8edaca");
  print(title,left,68,34,"#ffffff");
  paragraph(intro,left,129,wide,70,13.5,"#ecf7ff");
  for(const [i,item] of welcomeCast.entries()) {
    const x=W/2+(i-1)*164;
    dot(x,281,68,i===1?cream:mint);
    await portrait(item.code,x-79,200,158);
    rect(x-32,334,64,24,"#ffffff");
    print(item.code,x,338,12.5,blue,62,true);
  }
  print(t("從一個問題開始","Start with a question"),left,396,20);
  print(t("點選章節前往該頁，頁首可返回目錄。","Choose a section below. Tap Contents on any page to come back."),left,434,11,grey);
  const entries=chapters.map((ch,i)=>({heading:ch.title,n:chapterPages[i]}));
  entries.push({heading:t("我的生涯練習頁","My exploration worksheet"),n:10},
    {heading:t("研究資料與原文連結","Research notes and sources"),n:firstSource});
  const column=wide/2-6;
  [entries,articles.map((a,i)=>({heading:a[lang].category,n:firstArticle+i}))].forEach((items,index)=>{
    const x=left+index*(column+12);
    print(index?t("生涯網誌","Career articles"):t("完整指南與練習","Guide and worksheet"),x,473,13,teal);
    items.forEach(({heading,n},i)=>{
      const y=505+i*34;
      rect(x,y,35,26,index?cream:mint);
      print(num(n),x+17.5,y+4,11,teal,32,true);
      print(heading,x+46,y+3,12.5,blue,column-50);
      link(n,x,y,column,28);
    });
  });

  function hexagon(y:number) {
    const points=RIASEC_KEYS.map((key,i)=>{
      const angle=(i-2)*Math.PI/3;
      return {key,x:W/2+106*Math.cos(angle),y:y+125+106*Math.sin(angle)};
    });
    for(const [i,p] of points.entries()){
      const end=points[(i+1)%6];
      page.drawLine({start:{x:p.x,y:H-p.y},end:{x:end.x,y:H-end.y},thickness:2,color:colour("#90a9bf")});
    }
    const [r,,,s]=points;
    page.drawLine({start:{x:r.x,y:H-r.y},end:{x:s.x,y:H-s.y},thickness:1.4,dashArray:[4,4],color:colour(grey)});
    for(const p of points){
      dot(p.x,p.y,20,colours[p.key]);
      print(p.key,p.x,p.y-12,18,p.key==="C"?"#ffffff":"#071d33",35,true);
      const side=p.x<W/2?-1:1;
      print(interestLabels[p.key][lang],p.x+side*81,p.y-8,12,blue,111,true);
    }
  }

  // Set the whole page at one body size. A long translation can need a different size.
  type Row={s:string;kind?:"heading"|"question"|"note"|"math"|"diagram"|"example"};
  function flow(rows:Row[],top:number,end:number,base:number) {
    for(let size=base;size>=9;size-=.25){
      const layout=rows.map(({s,kind})=>{
        const pad=kind==="question"||kind==="note"||kind==="math"||kind==="example"?12:0;
        const pt=kind==="heading"?size+2:kind==="note"?size-.3:size;
        const strings=s.split("\n").flatMap(part=>wrap(part,pt,wide-2*pad));
        const step=pt*1.45;
        const h=kind==="diagram"?250:strings.length*step+2*pad;
        return {kind,strings,pt,pad,step,h};
      });
      const remaining=end-top-layout.reduce((v,r)=>v+r.h,0);
      const gap=Math.min(18,remaining/(rows.length-1));
      if(gap<7)continue;
      let y=top;
      for(const {kind,strings,pt,pad,step,h} of layout){
        if(kind==="diagram")hexagon(y);
        else {
          if(pad){
            rect(left,y,wide,h,kind==="example"?cream:kind==="question"?mint:ice);
            rect(left,y,3,h,kind==="example"?"#edae42":kind==="question"?teal:"#6594c6");
          }
          strings.forEach((row,i)=>print(row,left+pad,y+pad+i*step,pt,kind==="heading"||kind==="question"?teal:blue,wide-2*pad));
        }
        y+=h+gap;
      }
      return;
    }
    throw Error("Guide page too long on "+(pages.indexOf(page)+1));
  }
  for(const [i,ch] of chapters.entries()){
    open(chapterPages[i],num(i+1)+"     /     RIASEC",ch.title);
    const rows:Row[]=[];
    for(const b of ch.blocks){
      switch(b.kind){
        case "diagram":rows.push({s:"",kind:"diagram"});break;
        case "examples":rows.push({s:"AES    "+b.first,kind:"example"},{s:"EAS    "+b.second,kind:"note"});break;
        case "formula":rows.push({s:[b.caption,b.note,b.formula,b.result].join("\n"),kind:"math"});break;
        case "details":
          rows.push({s:b.summary,kind:"heading"},...b.texts.map(s=>({s})));
          if(b.formula)rows.push({s:b.formula+"\n"+b.result,kind:"math"});
          break;
        default:rows.push({s:b.text,kind:b.kind==="text"?undefined:b.kind==="prompt"?"question":"heading"});
      }
    }
    const extra=i===0?178:0;
    const below=738-ch.related.length*26;
    flow(rows,119,below-extra-(i===1?40:16),13.5);
    if(i===0){
      RIASEC_KEYS.forEach((key,j)=>{
        const x=left+(wide+9)/3*(j%3),y=below-extra+Math.floor(j/3)*79;
        const w=(wide-18)/3;
        rect(x,y,w,69,tint[key]);
        print(key+"    "+interestLabels[key][lang],x+12,y+8,12,blue,w-24);
        print(areas[key][lang].verb+"    /    "+num(j<3?4:5),x+12,y+36,11,blue,w-24);
        link(j<3?4:5,x,y,w,69);
      });
    }
    if(i===1){
      print(t("六項興趣的提問與比較，見第 4 至 5 頁。","Explore each interest on pages 4 and 5."),left,below-24,10.5,teal);
      link(4,left,below-26,wide,20);
    }
    ch.related.forEach((slug,j)=>{
      const index=articles.findIndex(a=>a.slug===slug);
      const y=below+j*26;
      print(num(firstArticle+index)+"    /    "+articles[index][lang].title,left,y,11.5,teal);
      link(firstArticle+index,left,y,wide,22);
    });
    notes(ch.sources);
  }

  for(let i=0;i<2;i++){
    open(4+i,"02     /     RIASEC",t("哪一部分令你期待下一次？","What brings you back for another turn?"));
    RIASEC_KEYS.slice(i*3,i*3+3).forEach((k,j)=>{
      const y=115+221*j;
      const a=areas[k][lang];
      rect(left,y,wide,44,tint[k]);
      dot(left+23,y+22,15,colours[k]);
      print(k,left+23,y+12,15,k==="C"?"#ffffff":"#061832",28,true);
      print(interestLabels[k][lang]+"   ·   "+(tc?interestLabels[k].en:a.verb),left+50,y+11,14);
      let py=y+55;
      for(const [n,s] of [a.question,a.detail,a.compare,a.tryIt].entries()){
        const size=n===0?12.1:11.3;
        py+=paragraph(s,left+4,py,wide-8,y+216-py,size,n===0||n===3?teal:blue)+6;
      }
    });
  }
  open(10,t("生涯練習頁","WORKSHEET"),t("下一步，我想知道甚麼？","What would I like to learn next?"));
  paragraph(t("想一件最近做過、仍然記得的事。可以是課業、消遣或工作。從你願意再做的一小部分寫起。",
    "Think of an activity from study, leisure or work that stayed with you. Start with one part you would do again."),left,114,wide,70,13,grey);
  const prompts=[
    t("我最期待哪一刻？當時我在做甚麼？","Which moment did I look forward to? What was I doing?"),
    t("哪幾個字母能說明這份滿足感？哪一點跟角色的描述不同？","Which letters fit that feeling? What did the character miss about me?"),
    t("哪項職責想經常做？哪項即使做得好，也希望少做一點？","What task would I like to do often? Which would I prefer less of, even if I do it well?"),
    t("我要怎樣知道一個課程或職位能給我這種機會？可以問誰？","How could I tell if a course or job offers that opportunity? Who could I ask?"),
    t("下一次我想試甚麼？甚麼時候回來看看想法有沒有變？","What will I try next? When will I come back to see what has changed?"),
  ];
  prompts.forEach((q,i)=>{
    const y=185+118*i;
    rect(left,y,29,29,mint);
    print(num(i+1),left+14.5,y+6,11.5,teal,25,true);
    paragraph(q,left+42,y,wide-42,40,12.5);
    for(const d of [59,94])rect(left+42,y+d,wide-42,.7,line);
  });
  print(t("這一頁留給自己。你可以自行決定分享哪一部分。","Keep this page for yourself. You choose which parts to share."),left,767,10,grey);

  for(const [i,a] of articles.entries()){
    const n=i+firstArticle;
    const story=a[lang];
    open(n,t("生涯網誌","CAREER BLOG")+"    /    "+story.category,"");
    rect(left,64,wide,113,i%2?ice:cream);
    await portrait(a.code,W-left-111,64,110);
    print(a.code,left+17,75,11,teal);
    paragraph(story.title,left+17,98,wide-137,74,21);
    flow([
      {s:story.lead,kind:"heading"},
      ...story.sections.flatMap(([s,body]):Row[]=>[{s,kind:"heading"},{s:body}]),
      {s:story.question+"  "+story.practice,kind:"question"},
      {s:t("研究與限制    /    ","Evidence and limits    /    ")+story.evidence,kind:"note"},
    ],195,736,12.3);
    notes(a.sources);
  }
  for(let i=0;i<sourceList.length;i+=3){
    open(firstSource+i/3,t("研究資料庫","RESEARCH LIBRARY"),t("研究資料與應用","Research and practice")+"    /    "+num(i+1)+" – "+num(Math.min(i+3,sourceList.length)));
    print(t("點選每一項的篇名或書名可開啟來源，需連接網絡。部分連結只提供書目或摘要。","Tap a source title to open it online. Some links provide a catalogue entry or abstract."),left,105,10.6,grey);
    for(const [j,s] of sourceList.slice(i,i+3).entries()){
      const y=139+214*j;
      rect(left,y,wide,33,ice);
      rect(left,y,35,33,teal);
      print(s.id,left+17.5,y+8,11.5,"#ffffff",31,true);
      print(s.question[lang],left+47,y+7,12.2,blue,wide-55);
      const ht=paragraph(s.title,left,y+41,wide,31,10.4,"#135792");
      print(s.venue,left,y+43+ht,9.2,grey,wide);
      link(s.url,left,y+36,wide,ht+25);
      const desc=[
        [t("重點","Finding"),s.finding[lang]],
        [t("應用","Use"),s.use[lang]],
        [t("限制","Limit"),s.limit[lang]],
      ];
      let py=y+62+ht;
      for(const [key,body] of desc){
        print(key,left,py,10.4,teal,43);
        py+=paragraph(body,left+49,py,wide-49,y+207-py,10.5)+5;
      }
    }
  }
  return new Blob([new Uint8Array(await doc.save())],{type:"application/pdf"});
}
