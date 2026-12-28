import { portraitCanvas } from "../utils/characterCanvas.ts";
import { prepareFont } from "./text.ts";
import { balancedLines } from "./lines.ts";
import { duration, formats, type SocialFormat, type ShareContent } from "./social.ts";

type Context=CanvasRenderingContext2D;
const ink="#102e4a", cream="#fffaf0", gold="#ffdb83", teal="#075e5a";
const layouts={
  square:{sky:540,flag:61,head:615,medal:732,quote:914,foot:1020},
  post:  {sky:701,flag:84,head:797,medal:941,quote:1147,foot:1269},
  story: {sky:970,flag:248,head:1086,medal:1246,quote:1484,foot:1640},
};

export function artCanvas(width:number,height:number) {
  const c=document.createElement("canvas");
  c.width=width;
  c.height=height;
  return c;
}
function type(ctx:Context,px:number,weight=750) {
  ctx.font=weight+" "+px+'px "Outfit", "Quest Print", sans-serif';
  ctx.textAlign="center";
  ctx.textBaseline="middle";
}
function label(ctx:Context,text:string,x:number,y:number,px:number,colour:string,max=930,weight=750) {
  type(ctx,px,weight);
  while(ctx.measureText(text).width>max && px>23) type(ctx,--px,weight);
  ctx.fillStyle=colour;
  ctx.fillText(text,x,y);
}
function disc(ctx:Context,x:number,y:number,r:number,fill:string) {
  ctx.beginPath();
  ctx.arc(x,y,r,0,2*Math.PI);
  ctx.fillStyle=fill;
  ctx.fill();
}
function spark(ctx:Context,x:number,y:number,r:number,shade:string) {
  ctx.beginPath();
  ctx.moveTo(x,y-r);
  for (const [a,b] of [[1,0],[0,1],[-1,0],[0,-1]]) {
    ctx.quadraticCurveTo(x+a*r*.12+b*r*.12,y+b*r*.12-a*r*.12,x+a*r,y+b*r);
  }
  ctx.fillStyle=shade;
  ctx.fill();
}

// Print static type once. The preview, PNG and every video frame use this same composition.
function paper(ctx:Context,photo:HTMLImageElement,content:ShareContent,format:SocialFormat) {
  const {width:w,height:h}=formats[format];
  const {sky,flag,head,quote,foot}=layouts[format];
  const square=format==="square", story=format==="story";
  const tc=content.lang==="tc";
  ctx.fillStyle=cream;
  ctx.fillRect(0,0,w,h);
  ctx.drawImage(photo,0,0,photo.naturalWidth,photo.naturalHeight,0,0,w,Math.max(720,sky*1.18));
  // A folded paper edge, with a thin shadow over the harbour.
  for(const [offset,colour] of [[-16,"#f3d8a4"],[0,cream]] as const) {
    ctx.fillStyle=colour;
    ctx.beginPath();
    ctx.moveTo(0,sky+offset-20);
    ctx.bezierCurveTo(300,sky+offset+65,750,sky+offset-90,w,sky+offset-10);
    ctx.lineTo(w,h); ctx.lineTo(0,h); ctx.fill();
  }
  const radius=(sky-flag-42)*.46, centre=(flag+sky)/2+17;
  disc(ctx,540,centre,radius+10,"#fff2bb66");
  disc(ctx,540,centre,radius,"#fff3ce");
  const arc=ctx.createRadialGradient(540,centre,8,540,centre,radius);
  arc.addColorStop(0,"#fffdf7"); arc.addColorStop(1,content.letters[0].colour+"36");
  ctx.fillStyle=arc; ctx.fill();
  ctx.save();
  ctx.strokeStyle="#ffe8b2be"; ctx.lineWidth=3; ctx.setLineDash([3,14]);ctx.lineCap="round";
  ctx.beginPath();ctx.arc(540,centre,radius+28,0,Math.PI*2);ctx.stroke();ctx.restore();
  const badge=content.badge+"  ·  "+content.code;
  type(ctx,34);
  const bw=Math.min(700,Math.ceil(ctx.measureText(badge).width)+82);
  ctx.fillStyle="#10274c"; ctx.strokeStyle="#ffe3a8";ctx.lineWidth=2.5;
  ctx.beginPath();ctx.roundRect(540-bw/2,flag-34,bw,68,34);ctx.fill();ctx.stroke();
  label(ctx,badge,540,flag+(tc?2:1),34,cream,bw-55);
  label(ctx,content.title,540,head,tc?(square?70:82):(square?65:76),ink,930,800);
  const measure=(s:string)=>ctx.measureText(s).width;
  const maxRows=tc?2:3;
  let size=tc?(square?40:46):(square?37:42);
  type(ctx,size,600);
  let rows=balancedLines(content.quote,936,measure);
  while((rows.length>maxRows || rows.length*size*1.25>(square?139:173)) && size>29) {
    type(ctx,--size,600);
    rows=balancedLines(content.quote,936,measure);
  }
  rows.forEach((row,i)=>label(ctx,row,540,quote+(i-(rows.length-1)/2)*size*1.24,size,teal,936,600));
  label(ctx,"HK Career Quest   ·   RIASEC",540,foot,story?34:30,"#455b6a",720,700);
  for(const x of [282,798]) spark(ctx,x,foot,12,"#b98528");
  if(story) {
    ctx.fillStyle="#f8e7c8";
    ctx.beginPath();ctx.moveTo(0,h-185);ctx.quadraticCurveTo(490,h+20,w,h-150);
    ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
    ctx.fillStyle=ink;
    ctx.beginPath();ctx.moveTo(0,h-85);ctx.quadraticCurveTo(680,h-20,w,h-190);
    ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();
  }
  let x=0;
  for(const {percent,colour} of content.letters) {
    const length=w*percent/100;
    ctx.fillStyle=colour;ctx.fillRect(x,h-20,length,20);x+=length;
  }
}

// Make the character fill the paper window consistently despite transparent padding in the art.
function crop(sprite:HTMLCanvasElement) {
  const {width,height}=sprite;
  const pixels=sprite.getContext("2d")!.getImageData(0,0,width,height).data;
  let x0=width,y0=height,x1=0,y1=0;
  for(let i=3;i<pixels.length;i+=4) if(pixels[i]>14) {
    const p=i>>2, x=p%width, y=Math.floor(p/width);
    x0=Math.min(x,x0);y0=Math.min(y,y0);x1=Math.max(x,x1);y1=Math.max(y,y1);
  }
  if(x1<=x0||y1<=y0) throw Error("No portrait");
  return {x:x0,y:y0,w:x1-x0+1,h:y1-y0+1};
}
const stars=[[.13,.38,30],[.78,.41,22],[.23,.27,12],[.89,.32,14],[.19,.53,16],[.81,.59,34],[.74,.23,13],[.32,.47,11]];
const progress=(v:number)=>Math.min(1,Math.max(0,v));
const ease=(v:number)=>1-(1-progress(v))**3;

export async function socialArt(content:ShareContent,format:SocialFormat) {
  const photo=new Image();
  photo.referrerPolicy="no-referrer";
  photo.src=window.__PAPER_ART__?.night ?? import.meta.env.BASE_URL+"scenes/night.webp";
  const [sprite]=await Promise.all([portraitCanvas(content),photo.decode(),prepareFont()]);
  const bounds=crop(sprite);
  const {width,height}=formats[format];
  const {flag,sky,medal}=layouts[format];
  const base=artCanvas(width,height);
  paper(base.getContext("2d",{alpha:false})!,photo,content,format);
  // Leave clearance below the code even at the top of the animated movement.
  const size=Math.min((sky-flag-64)/bounds.h,626/bounds.w);
  const r=format==="square"?55:65;
  function draw(ctx:Context,t=duration) {
    ctx.save();
    ctx.scale(ctx.canvas.width/width,ctx.canvas.height/height);
    ctx.drawImage(base,0,0);
    const moving=t<duration, p=ease(t/.72);
    const bob=moving?Math.sin(Math.PI*4*t/duration):0;
    for(const [i,[x,y,s]] of stars.entries()){
      const pulse=moving?Math.cos(4*Math.PI*t/duration+i*2.2):0;
      spark(ctx,1080*x,sky*y+pulse*7,s*(1+pulse*.34),i%2?gold:"#fff");
    }
    ctx.save();
    ctx.translate(540,(flag+sky)/2+25+38*(1-p)-10*bob);
    ctx.rotate((p-1)*.08);
    const scale=size*(.8+.2*p);
    const dw=bounds.w*scale,dh=bounds.h*scale;
    ctx.shadowColor="#1c173549";ctx.shadowBlur=14;ctx.shadowOffsetY=13;
    ctx.drawImage(sprite,bounds.x,bounds.y,bounds.w,bounds.h,-dw/2,-dh/2,dw,dh);
    ctx.restore();
    for(const [i,part] of content.letters.entries()) {
      const u=progress((t-.18-i*.44)/.55);
      const reveal=ease(u);
      const zoom=.78+.22*reveal+.07*Math.sin(Math.PI*u);
      ctx.save();
      ctx.translate(540+(i-1)*320,medal+25*(1-reveal));
      ctx.globalAlpha=.12+.88*reveal;
      ctx.scale(zoom,zoom);
      disc(ctx,0,5,r+3,"#d3c5aa");
      disc(ctx,0,0,r+3,ink);
      disc(ctx,0,0,r,part.colour);
      label(ctx,part.letter,0,2,r*1.32,part.letter==="C"?"#fff":"#081b2f",r*1.7,800);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha=reveal;
      label(ctx,part.name,540+(i-1)*320,medal+r+34,format==="square"?32:36,ink,302);
      ctx.restore();
    }
    ctx.restore();
  }
  return {draw,width,height,dispose(){base.width=0;sprite.width=0;}};
}
export type SocialArt=Awaited<ReturnType<typeof socialArt>>;

export async function socialPng(art:SocialArt) {
  const canvas=artCanvas(art.width,art.height);
  try {
    art.draw(canvas.getContext("2d",{alpha:false})!);
    return await new Promise<Blob>((resolve,reject)=>canvas.toBlob(
      data=>data?resolve(data):reject(Error("No PNG")),"image/png"));
  } finally {canvas.width=0;}
}
