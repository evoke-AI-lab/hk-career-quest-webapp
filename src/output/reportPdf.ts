import { PDFDocument, PDFName, PDFString, rgb, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { fontBytes, lines } from "./text.ts";
import { balancedLines } from "./lines.ts";
import type { ReportProps } from "../components/CareerStory.tsx";
import { charactersFor, interestName } from "../engine/interestNames.ts";
import { colours, costume } from "../engine/characterDesign.ts";
import { reading, basis, characterCodeLabel, focusLine, portraitContrasts, portraitQuote } from "../engine/characterInsights.ts";
import { reflectOnInterests, researchLinks } from "../engine/interestReflection.ts";
import { lifeCases, openCases } from "../engine/lifeCases.copy.ts";
import { references } from "../engine/references.copy.ts";
import { subjects, situations } from "../utils/references.ts";
import { playbooks } from "../engine/characterPlaybooks.copy.ts";
import { developmentCopy, developmentSources, ksao } from "../engine/development.ts";
import { portraitCanvas } from "../utils/characterCanvas.ts";
import { onetCode } from "../data/onetCode.ts";
import { openProfileCopy, provisionalCopy } from "../utils/profileMessage.ts";
import { careerStep, skillAreas, stageLabel, verbs } from "../engine/pathways.ts";
import { RIASEC_KEYS } from "../engine/quizDefaults.ts";
import { interestLabels, skillLabel } from "../utils/cardCopy.ts";
import { rated } from "../engine/individualRatings.ts";
import { interestScale } from "../engine/choiceBank.ts";
import { visiblePair } from "../engine/choiceScoring.ts";
import type { CareerCard } from "../types/career.ts";
import { journeyFor } from "../engine/quizJourney.ts";

const navy="#163451", teal="#09685f", muted="#456078", pale="#eff5f9", mint="#e0f4ee", cream="#fff9ed", white="#ffffff";
const w=595.28,h=841.89,pad=35,inside=w-2*pad;
const colour=(hex:string)=>rgb(parseInt(hex.slice(1,3),16)/255,parseInt(hex.slice(3,5),16)/255,parseInt(hex.slice(5),16)/255);
const numberOf=(n:number)=>String(n).padStart(3,"0");

// Keep all text selectable. Only the portrait is a raster image.
export async function reportPdf(report:ReportProps) {
  const {lang,aiResult:result,quiz,comparisons,isSample}=report;
  const tc=lang==="tc";
  const copy=(zh:string,en:string)=>tc?zh:en;
  const doc=await PDFDocument.create();
  doc.setTitle(copy("我的興趣報告","My interest report")+" | HK Career Quest");
  doc.setLanguage(tc?"zh-Hant-HK":"en-HK");
  doc.setAuthor("Starling Mind Limited");
  doc.registerFontkit(fontkit);
  const font=await doc.embedFont(fontBytes,{subset:false});
  const glyphs=new Set(font.getCharacterSet());
  function width(s:string,size:number) {return font.widthOfTextAtSize(s,size);}
  let page!:PDFPage;
  function box(x:number,y:number,b:number,d:number,fill:string) {
    page.drawRectangle({x,y:h-y-d,width:b,height:d,color:colour(fill)});
  }
  function text(s:string,x:number,y:number,size:number,fill=navy,max=inside,align:"right"|"left"|"center"="left") {
    if (!s) return;
    const actual=width(s,size);
    const scale=Math.min(1,max/actual);
    for (const ch of s) if(!glyphs.has(ch.codePointAt(0)!)) throw new Error("Unsupported report glyph: U+"+ch.codePointAt(0)!.toString(16));
    const anchor=align==="left" ? 0 : align==="center" ? .5 : 1;
    page.drawText(s,{x:x-anchor*actual*scale,y:h-y,
      size:size*scale,color:colour(fill)});
  }
  function paragraph(s:string,x:number,y:number,b:number,d:number,size=11.8,fill=navy,wrap=lines) {
    // Use narrow quotes for English prose in the HK font. Preserve exact
    // typography in occupation titles, source names and other labels.
    if(!tc) s=s.replace(/[‘’]/g,"'").replace(/[“”]/g,'"');
    for (let v=size; v>=8; v-=.35) {
      const rows=wrap(s,b,str=>width(str,v));
      const step=v*1.46;
      if(rows.length*step>d) continue;
      rows.forEach((row,i)=>text(row,x,y+v+i*step,v,fill,b));
      return rows.length*step;
    }
    throw new Error("Report paragraph exceeds its box on page "+doc.getPageCount());
  }
  function sheet(section:string,heading:string) {
    page=doc.addPage([w,h]);
    // Reuse one font resource per page, including the 33-row appendix.
    page.setFont(font);
    box(0,0,w,6,navy);
    text("HK CAREER QUEST    /    "+copy("香港職涯探索卡","INTEREST EXPLORER"),pad,33,10,teal);
    text((isSample?copy("示範報告","SAMPLE")+"   /   ":"")+section,w-pad,33,10,muted,245,"right");
    box(pad,45,inside,1,"#d4e1e8");
    text(heading,pad,83,24.5,navy);
  }
  // Link only to curated public sources. Report details never become URL parameters.
  function sourceLink(url:string,x:number,y:number,b:number,d:number) {
    if(!url.startsWith("https://")) return;
    const annotation=doc.context.obj({
      Type:"Annot",Subtype:"Link",Rect:[x,h-y-d,x+b,h-y],Border:[0,0,0],
      A:{Type:"Action",S:PDFName.of("URI"),URI:PDFString.of(url)},
    });
    page.node.addAnnot(doc.context.register(annotation));
  }
  function panel(x:number,y:number,b:number,d:number,title:string,s:string,bg=pale) {
    box(x,y,b,d,bg);
    text(title,x+15,y+23,11,teal,b-30);
    paragraph(s,x+15,y+33,b-30,d-42,12.2);
  }
  const {archetype:profile,individual:direct,evidence:hybrid}=result;
  const unassigned=profile.options.length===0;
  const portraits=charactersFor(profile);
  const item=portraits.length===1 ? portraits[0] : undefined;
  const guidance=unassigned?openProfileCopy(result,lang):undefined;
  const provisional=profile.provisional?provisionalCopy(result,lang):undefined;
  const method=direct?copy("逐項評分","Individual ratings"):hybrid?copy("圖像配對","Picture pairs"):copy("活動評分","Activity ratings");
  const title=(c:CareerCard)=>tc?c.title_tc:c.title_en;
  const ranked=!!comparisons.all.length;
  const jobs=ranked?comparisons.all.map(m=>m.card):result.allScored.map(m=>m.card).sort((a,b)=>a.id-b.id);
  const status=guidance?.title ?? (!item?copy("同分，尚未選定角色","Tied interests · No character chosen"):
    [provisional?.label,profile.chosen?copy("同分自選","Chosen from a tie"):null].filter(Boolean).join(" · ")||copy("我的興趣角色","My interest character"));
  const areas=RIASEC_KEYS;
  const answered=direct??hybrid;
  const count=answered?copy("已答 "+answered.answered+" · 略過 "+answered.skipped,answered.answered+" answered · "+answered.skipped+" skipped"):"";

  const reflection=reflectOnInterests(quiz,result,lang);
  const {labels:promptsCopy,reading:insight,exercise}=reflection;
  sheet("01    /    "+method,copy("我的興趣報告","My interest report"));
  text(stageLabel(quiz,lang)+"    /    "+count,w-pad,82,10.5,muted,253,"right");
  box(pad,106,inside,234,cream);
  box(pad,106,168,234,mint);
  async function drawPortrait(picture:HTMLCanvasElement,x:number,y:number,b:number,d:number) {
    const png=await new Promise<Blob>((resolve,reject)=>picture.toBlob(blob=>blob?resolve(blob):reject(new Error("Portrait unavailable"))));
    const illustration=await doc.embedPng(await png.arrayBuffer());
    picture.width=0;
    const fit=illustration.scaleToFit(b,d);
    page.drawImage(illustration,{x:x+(b-fit.width)/2,y:h-y-(d+fit.height)/2,...fit});
  }
  if (item) await drawPortrait(await portraitCanvas(item),pad,109,168,228);
  else if (portraits.length) {
    const cols=portraits.length===3 ? 3 : 2;
    const rows=Math.ceil(portraits.length/cols);
    const b=168/cols, d=214/rows;
    for (const [i,p] of portraits.entries()) {
      const x=pad+i%cols*b, y=116+Math.floor(i/cols)*d;
      await drawPortrait(await portraitCanvas(p,260),x,y,b,d-13);
      text(p.code,x+b/2,y+d-5,9.5,navy,b,"center");
    }
  } else {
    const guide=new Image();
    guide.src=window.__PAPER_ART__?.guide ?? import.meta.env.BASE_URL+"scenes/guide.webp";
    await guide.decode();
    const picture=document.createElement("canvas");
    picture.width=guide.naturalWidth; picture.height=guide.naturalHeight;
    picture.getContext("2d")!.drawImage(guide,0,0);
    await drawPortrait(picture,pad,109,168,228);
  }
  const left=221;
  text(status,left,133,11,teal,319);
  if (item && insight) {
    text(item.title[lang],left,164,21,navy,320);
    text(characterCodeLabel[lang].replace("’","'")+"   "+item.code,left,190,15.4,teal,320);
    const voiceHeight=paragraph(portraitQuote(item.code,lang),left,198,319,32,11.6,teal,balancedLines);
    paragraph(item.summary[lang],left,202+voiceHeight,319,65-voiceHeight,11.2);
    let next=left;
    const parts=costume(item.code);
    text(copy("角色配色比例，與測驗分數無關","Costume colours only, independent of scores"),left,278,9.7,muted,314);
    for (const part of parts) {
      const length=part.percent*3.18;
      box(next,288,length,7,part.colour);
      text(part.letter+" "+part.percent+"%",next,312,10,navy);
      next+=length;
    }
    text(parts.map(p=>p.letter+" "+interestLabels[p.letter][lang]).join("    /    "),left,329,9.5,muted,316);
    text(copy("三項興趣的側重點","What each interest adds"),pad,366,13.8,teal);
    text(insight.headline,pad,387,11.5,navy);
    insight.parts.forEach(({key,meaning,action},i)=>{
      const y=398+46*i;
      box(pad,y,inside,42,pale);
      box(pad,y,5,42,colours[key]);
      text(key+"   "+interestLabels[key][lang],pad+14,y+17,11.4,navy,110);
      text(String(result.studentRiasec[key])+" / 100",pad+14,y+33,10.4,teal,95);
      text(meaning,pad+134,y+16,10.1,muted,inside-145);
      text(focusLine(action,result.studentRiasec[key],lang),pad+134,y+33,11.3,navy,inside-145);
    });
  } else {
    text(guidance?copy("探索嚮導","Your guide"):copy(profile.options.length+" 個可能角色",profile.options.length+" possible characters"),left,169,21);
    paragraph(guidance?.reason ?? copy("部分興趣同分，未能排出唯一的首三項。","A tie leaves more than one possible order for the top three interests."),left,185,319,60,12.5);
    paragraph(guidance?.explanation ?? copy("在完整報告選擇想先試的活動，即可選定角色。六項興趣分數和職業相似度維持不變。","Choose an activity in the full report to select a character. This leaves your six scores and career similarities unchanged."),left,254,318,78,11.5,muted);
    panel(pad,355,inside,79,copy("你可以先試","You could start here"),guidance?.tip ?? copy("比較下列組合，想想你最想先嘗試哪項活動。","Compare the combinations below. Which activity would you try first?"));
    panel(pad,444,inside,89,guidance?copy("探索方向","Explore the six areas"):copy("可能的霍蘭德代碼（同分）","Possible Holland codes (tie)"),
      guidance ? areas.map(k=>k+" · "+interestLabels[k][lang]).join("    ") :
      (profile.options.length>9 ? profile.options.join("   ") : profile.options.map(c=>c+" "+interestName(c)!.title[lang]).join("    ")),mint);
  }
  text(copy("六項興趣分布","Your six interests"),pad,565,16);
  text(copy("興趣指數  /  0–100","Interest score  /  0–100"),w-pad,565,10,muted,166,"right");
  result.traitBreakdown.forEach((t,i)=>{
    const y=584+25*i;
    const visible=direct?direct.areas[t.key].count>=4:!unassigned;
    box(pad,y,6,15,colours[t.key]);
    text(t.key+"   "+interestLabels[t.key][lang],pad+16,y+12,10.5,navy,126);
    if(visible){
      box(190,y+3.5,322,8,pale);
      box(190,y+3.5,3.22*t.pct,8,colours[t.key]);
    }
    text(visible?String(t.pct):"—",w-pad,y+12,11.5,navy,40,"right");
  });
  paragraph(guidance?copy("未能可靠比較的項目以橫線表示。請先回顧作答，再探索不同職業。","A dash marks an unavailable score. Review the choices before comparing careers."):
    provisional?provisional.reason+" "+provisional.tip:
      copy("分數反映今次作答時的興趣，不能預測能力或工作表現。","These scores reflect interests in this session. They cannot predict abilities or performance."),pad,746,inside,45,11,teal);

  // An undecided tie has no lead character. Skip the portrait without leaving
  // a blank page or pointing readers to the wrong sections of the appendix.
  const firstPage=(n:number)=>n+(item && insight ? 1 : 0);
  const section=(n:number)=>String(firstPage(n)).padStart(2,"0")+"    /    ";
  if (item && insight) {
    sheet("02    /    "+copy("角色心聲","Character portrait"),item.code+"    "+item.title[lang]);
    const {drive,fit,blindSpot,closing}=insight.portrait;
    let y=102;
    y+=paragraph(portraitQuote(item.code,lang),pad,y,inside,48,16,teal,balancedLines)+13;
    for (const body of [drive,fit,blindSpot]) {
      y+=paragraph(body,pad,y,inside,76,12.7,navy,balancedLines)+12;
    }
    box(pad,y,3,43,"#eda743");
    paragraph(closing,pad+14,y+2,inside-15,40,12.8,teal,balancedLines);
    y+=78;
    text(copy("哪一句最像你的心聲？","Which one sounds most like you?"),pad,y,15.3);
    y+=13;
    for(const [i,row] of portraitContrasts(item.code,lang).entries()){
      box(pad,y,inside,42,i===0?mint:pale);
      text(row.code+"    "+row.name,pad+12,y+17,11.3,teal,157);
      text(i===0?copy("這個角色","This character"):i===1?copy("對調首兩項","First two reversed"):
        copy("第三項換成 ","Third interest ")+row.code[2],pad+12,y+32,9.3,muted,155);
      paragraph(row.portrait.reward,pad+182,y+5,inside-195,33,11.2,navy,balancedLines);
      y+=45;
    }
    paragraph(copy("有些句子可能很熟悉，有些可能跟你的感受完全不同。哪一句你最想用自己的話再寫一次？",
      "Some lines might feel familiar. Others may feel a long way from you. Which one would you like to put in your own words?"),
      pad,y+11,inside,36,11.2,teal,balancedLines);
    for(let line=y+65;line<785;line+=28) box(pad,line,inside,.8,"#bdcedd");
  }

  // Use the same clues as the interactive report. The optional discussion
  // choices are local to the page and are deliberately absent from the file.
  sheet(section(2)+copy("自我探索","Self-discovery"),insight?(tc?"怎樣理解 "+reflection.code+"？":"What does "+reflection.code+" mean?"):exercise.title);
  paragraph(insight?insight.environment:reflection.context,pad,92,inside,insight?37:48,11.4,muted);
  if(insight) {
    const pair=reflection.code;
    text(promptsCopy.compare,pad,140,12.4);
    const prompts=[
      [pair+"   /   "+copy("按這次的次序","In this order"),insight.driver,teal],
      [insight.other+"   /   "+copy("假如首兩項對調","Reversing the first two"),insight.reverse,"#984409"],
      [copy("想想自己的取捨","A question to consider"),insight.follow,"#225997"],
    ];
    prompts.forEach(([label,body,ink],i)=>{
      const y=150+i*55;
      box(pad,y,4,46,ink);
      text(label,pad+14,y+10,11.5,ink);
      paragraph(body,pad+14,y+15,inside-17,34,11.5);
    });
    box(pad,312,inside,61,mint);
    text(reflection.code[2]+"   /   "+promptsCopy.question,pad+12,330,11,teal);
    paragraph(insight.question,pad+12,336,inside-24,34,11.3);
    text(promptsCopy.choices,pad,394,13.7,teal);
    text(direct?copy("每類舉出一項評分最高的活動","One top rating per area"):
      copy("次數按該類已答配對計算","Counts cover answered pairs for the whole area"),w-pad,394,9,muted,243,"right");
    text(direct ? copy("右方列出單題評分及整類平均分。個別活動可以有不同的吸引力。",
      "The right column shows one item and the average for its area. Appeal can vary by task.") :
      copy("下面列出每項活動可能吸引人的地方。哪些符合你的經驗？",
      "Two possible reasons for choosing each task are shown below it. Which fit your experience?"),pad,410,10,muted);
    reflection.evidence.forEach(({key,task,answer,angles,basis:scoreBasis},i)=>{
      const y=419+i*38;
      box(pad,y,4,29,colours[key]);
      text(key,pad+12,y+10,10.9);
      text(task,pad+30,y+10,10.9,navy,inside-166);
      text(answer,w-pad,y+10,10.4,teal,130,"right");
      text(angles,pad+30,y+24,10.1,muted,inside-(scoreBasis?225:30));
      if(scoreBasis) text(scoreBasis,w-pad,y+24,9.6,teal,189,"right");
    });
    const contrast=tc?reflection.contrast:reflection.contrast.replace(/[“”]/g,'"');
    paragraph(contrast,pad,532,inside,59,10.7,navy);
    box(pad,596,inside,67,cream);
    text(copy("興趣的次序","Reading the order"),pad+14,614,11,teal);
    paragraph(tc?reflection.context:reflection.context.replace(/[“”]/g,'"'),pad+14,620,inside-28,38,10.5,navy,balancedLines);
  } else {
    text(exercise.scene,pad,172,14,teal);
    const perColumn=Math.ceil(exercise.roles.length/2);
    exercise.roles.forEach(({key,task},i)=>{
      const x=pad+(i%2)*(inside+12)/2, y=188+Math.floor(i/2)*55;
      box(x,y,(inside-12)/2,47,pale);
      box(x,y,5,47,colours[key]);
      text(key+"   "+interestLabels[key][lang],x+15,y+18,10.3,teal,222);
      text(task,x+15,y+36,11.2,navy,222);
    });
    const top=193+perColumn*55;
    panel(pad,top,inside,86,copy("分開想一想","Interest and skill"),exercise.question,mint);
    paragraph(exercise.adjust,pad,top+101,inside,47,11.6);
    const prompts=[
      copy("我願意長期做的是","Something I could keep enjoying"),
      copy("我擅長的是","Something I do well"),
    ];
    prompts.forEach((prompt,i)=>{
      const space=(661-top-171)/2;
      const y=top+171+space*i;
      text(prompt,pad,y,11.2,teal);
      for(let line=27;line<=space-12;line+=27) box(pad,y+line,inside,1,"#bdcedd");
    });
  }
  text(copy("喜歡做和擅長做，哪裏有重疊？","Where do your interests and skills overlap?"),pad,684,13,teal);
  paragraph(reflection.trial,pad,695,inside,39,11.5,navy,balancedLines);
  paragraph(promptsCopy.boundary,pad,739,inside,27,10,teal);
  [researchLinks[0],researchLinks[2]].forEach((link,i)=>{
    text(link[lang],pad,770+i*15,9.2,muted,238);
    text(link.href,w-pad,770+i*15,9.2,muted,275,"right");
  });

  // Use the report's own comparison list, never the visible gallery page.
  const examples=ranked?comparisons.picks.map(m=>m.card):result.allScored.slice(0,6).map(m=>m.card);
  sheet(section(3)+copy("職業探索","Career exploration"),ranked ? copy("興趣相似度最高的六個職業","Six careers with similar interests"):copy("六個方向的職業例子","Six careers to explore"));
  paragraph(ranked ? (provisional ? provisional.tip : copy("同一百分比的職業排名相同。試選兩個職業，比較各自最常做的事。",
    "Equal percentages share a rank. Pick two roles and compare the activities each involves.")) :
    copy("每項興趣各有一個例子，次序不分先後。這次未有足夠資料計算相似度。","One example per interest. These are unranked because the answers do not support a similarity score."),pad,98,inside,44,11.6,muted);
  for(const [i,c] of examples.entries()){
    const score=comparisons.bySlug.get(c.slug);
    const y=150+58*i;
    const first=onetCode(c)[0] as keyof typeof colours;
    box(pad,y,inside,52,i%2 ? pale : cream);
    box(pad,y,5,52,colours[first]??teal);
    text(title(c),pad+15,y+22,13,navy,357);
    text("HKHC "+numberOf(c.id)+"   /   "+onetCode(c)+"   /   O*NET "+c.soc,pad+15,y+40,9.6,muted,329);
    text(score?score.percent+"%":interestLabels[c.riasec_top3[0] as keyof typeof colours][lang],w-pad-13,y+24,score?17:12,teal,125,"right");
    if(score) text(copy("排名 ","Rank ")+score.rank,w-pad-13,y+41,9.6,muted,80,"right");
  }
  const lead=examples[0];
  panel(pad,513,inside,92,ranked ? copy("探索活動  /  ","An experiment  /  ")+title(lead):copy("試一試","Try this"),
    ranked ? careerStep(lead,quiz.form,quiz.skillFocus??[],lang) :
      copy("從上面六個例子選一個你願意試的工作步驟，再想想吸引你的是工具、學習機會，還是跟人合作。",
      "Choose one task you would try from the six examples. Think about what appeals to you, such as the tools, a chance to learn or working with people."),mint);
  const related=report.discoveries.map(({match,sharedSkill})=>{
    const c=match.card;
    return title(c)+"   "+comparisons.bySlug.get(c.slug)!.percent+"%   /   "+
      (sharedSkill?skillLabel(sharedSkill,tc):interestLabels[lead.riasec_top3[0] as keyof typeof colours][lang]);
  });
  if (related.length) {
    text(copy("技能或興趣相近的其他職業","Other roles with a shared skill or interest"),pad,635,13.5);
    related.forEach((s,i)=>text(s,pad,658+18*i,10,muted));
  } else {
    panel(pad,619,inside,88,copy("比較兩種工作","Compare two roles"),
      copy("想像你要跟隨其中一位從業員工作半天。你想親手試哪個步驟？哪個步驟會令你猶豫？","Imagine spending half a day alongside someone doing each job. Which task would you try? Which might make you hesitate?"));
  }
  paragraph(copy("第 "+firstPage(6)+" 至 "+firstPage(8)+" 頁有 KSAO 發展方向、學習及工作建議和研究資料庫。第 "+firstPage(9)+" 頁起列出全部 "+jobs.length+" 個職業和各自的 O*NET 六項興趣評分。","See pages "+firstPage(6)+"–"+firstPage(8)+" for KSAO development, study and career guidance and sources. All "+jobs.length+" careers with six O*NET interest ratings start on page "+firstPage(9)+"."),pad,753,inside,36,10.5,teal);

  const {questions, pairs, styles} = journeyFor(quiz);
  sheet(section(4)+method,copy("我的活動紀錄","My activity record"));
  if(direct) {
    text(copy("1  很不喜歡     /     4  一般     /     7  很喜歡     /     —  略過","1  Dislike a lot    /    4  Neutral    /    7  Like a lot    /    —  Skipped"),pad,110,11,teal);
    questions.forEach((q,i)=>{
      const y=126+i*21.5;
      const v=quiz.riasecAnswers[q.id];
      if(i%2===0) box(pad,y,inside,21.5,pale);
      box(pad,y,4,21.5,colours[q.dim]);
      text(q.dim,pad+11,y+15,10);
      text(q[lang],pad+35,y+15,10.6,navy,426);
      text(rated(v)?(v+1)+" / 7":"—",w-pad-10,y+15,10.5,teal,42,"right");
    });
  } else if (hybrid) {
    text(copy("暖身活動  /  每個方向各一題","Warm-ups  /  One per interest"),pad,113,12.3,teal);
    for (const [i,q] of questions.entries()) {
      const y=124+23*i;
      const r=hybrid.areas[q.dim];
      box(pad,y,inside,21,i%2?pale:cream);
      box(pad,y,4,21,colours[q.dim]);
      text(q.dim+"    "+(tc?q.facet_tc:q.facet_en),pad+13,y+14.5,10.5,navy,310);
      text(r.rating==null?copy("略過","Skipped"):interestScale[r.rating][lang],w-pad-12,y+14.5,10.5,teal,136,"right");
    }
    text(copy("圖像配對  /  已選活動","Picture pairs  /  Activities chosen"),pad,287,12.3,teal);
    text(copy("兩項一樣 ","Equal ")+hybrid.equal+"    /    "+copy("略過 ","Skipped ")+hybrid.skipped,w-pad,287,10,muted,184,"right");
    pairs.forEach((scene,i)=>{
      const y=303+i*23.7;
      const answer=quiz.pairs?.[scene.id];
      const [a,b]=visiblePair(scene,quiz.mirror);
      const picked=typeof answer==="object" ? answer.pick===a.area?a:b : null;
      const decision=typeof answer==="object"?answer.strength===2?copy("明顯偏好","Strongly"):copy("稍為偏好","Slightly"):
        answer==="equal"?copy("兩項一樣","Equal"):copy("略過","Skipped");
      if(i%2===0) box(pad,y,inside,23.7,pale);
      text(String(i+1),pad+6,y+16,9.5,muted);
      text(picked ? picked.area+"   "+picked[lang] : a[lang]+" / "+b[lang],pad+33,y+16,10.2,navy,392);
      text(decision,w-pad-9,y+16,10,teal,82,"right");
    });
  } else {
    result.traitBreakdown.forEach((t,i)=>{
      panel(pad,112+110*i,inside,99,t.key+"   "+interestLabels[t.key][lang],
        (tc?t.driversTc:t.driversEn).join("  /  ")+"     "+t.rawScore+" / "+t.maxRaw+"   ·   "+copy("二選一 ","Choices ")+t.duelWins);
    });
  }

  sheet(section(5)+copy("解讀及來源","Method and sources"),copy("如何解讀這份報告","Reading your report"));
  const others=profile.chosen?profile.options.filter(c=>c!==profile.chosen):profile.alternatives;
  panel(pad,105,inside,111,copy("想一想","A question to take away"),
    [insight ? playbooks[reflection.code][lang].planning : guidance?.tip??copy("你會先選哪個同分方向？","Which of the tied activities would you choose first?"),
      others.length?(profile.chosen?copy("其他同分組合","Also tied"):copy("相近組合","Close alternatives"))+"   "+others.join("  "):""].filter(Boolean).join("  "),cream);
  const extras:string[]=[];
  function record(label:string,list:string[]) {
    if(list.length) extras.push(label+"  ·  "+list.join(tc?"、":", "));
  }
  record(copy("自評強項","Strengths"),quiz.strengthTraits.map(k=>verbs[k][lang]));
  record(copy("技能","Skills"),skillAreas.filter(o=>quiz.skillFocus?.includes(o.id)).map(o=>o[lang]));
  record(copy("選修科目","Electives"),report.data.electives.filter(o=>quiz.electives.includes(o.id)).map(o=>o[lang]));
  record(copy("想探索","Explore"),result.detectedInterests.map(d=>d[lang]));
  record(copy("想避開","Avoid"),result.detectedAvoidances.map(d=>d[lang]));
  const styleLabels={
    handsDigital:copy("電腦工作","Computer work"), soloPeople:copy("與人交流","People contact"),
    structCreative:copy("構思新方法","Inventing methods"), fastAcademic:copy("分析數據","Data analysis"),
  };
  styles.forEach(({id})=>{
    if(!quiz.answeredPreferences?.includes(id)) return;
    const v=quiz.sliders[id];
    record(styleLabels[id],[v<=33?copy("少量","A little"):v>=67?copy("大量","A lot"):copy("沒有偏好","No preference")]);
  });
  panel(pad,228,inside,100,copy("自選資料  /  不影響興趣相似度","Optional preferences  /  Excluded from similarity"),
    extras.length ? extras.join("     /     ") : copy("這份報告沒有額外偏好紀錄。你可以另行考慮喜歡的工作環境或想學的技能。","No additional preferences recorded. Consider which work setting you would enjoy or which skills you want to learn."));
  const how=direct ? copy("每項活動評分由 1 至 7。各方向按有效評分平均值減 1，除以 6，再乘 100。略過不計。每項興趣須有至少四個評分。最高平均分不高於 4，或最高與最低相差不足 0.75 級，暫不配對。",
    "Each rating runs from 1 to 7. Subtract 1 from each area’s mean, divide by 6 and multiply by 100. Skips are excluded. Matching needs four ratings per area, a mean above 4 somewhere and a spread of at least 0.75.") :
    hybrid ? copy("較喜歡的一方得 1 或 0.5，另一方取相反數。兩項一樣得 0，略過不計。重複配對先取平均。配對佔八成，暖身相對個人平均的差異佔兩成。50 是相對偏好的中點。資料不足時暫停配對。","Strong choices give +1 and −1, slight choices +0.5 and −0.5. Equal scores zero. Skips are excluded and repeats averaged. Pairs count for 80% and warm-ups relative to your mean for 20%. The midpoint is 50.") :
    copy("按活動評分和二選一紀錄整理出六個興趣方向。","Activity ratings and head-to-head choices describe six areas of interest.");
  panel(pad,341,inside,106,method+"   /   "+copy("如何計分","How scores work"),how,mint);
  text(copy("職業興趣相似度","Career interest similarity"),pad,475,13.5,teal);
  paragraph(copy("本程式比較你的六項分數和各職業的 O*NET 評分。r 是兩組分數的皮爾遜相關係數。相似度 = 100 × (1 − √((1 − r) / 2))，四捨五入至整數。同分並列。百分比並非 O*NET 發出的評級，不能預測能力或受聘機會。",
    "The app compares your six scores with each job’s six O*NET ratings. With Pearson correlation r, similarity = 100 × (1 − √((1 − r) / 2)), rounded to a whole percent. Ties share a rank. This app index is independent of O*NET and cannot predict hiring or ability."),pad,486,inside,71,10.4);
  paragraph(basis[lang],pad,554,inside,59,10.2,muted);
  text(copy("研究及資料來源","Research and data"),pad,632,13.5,teal);
  reading.forEach((r,i)=>{
    text(r[lang],pad,649+i*13,9.1,navy,212);
    text(r.href,pad+225,649+i*13,8.6,muted,300);
  });
  box(pad,710,inside,1,"#c6d7e3");
  paragraph("O*NET® 31.1 Database · U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). "+
    copy("Starling Mind Limited 為香港選編、翻譯和改編資料。O*NET® 是 USDOL/ETA 的商標。該署並無核准、認可或測試本改編。",
      "Selected, translated and adapted for Hong Kong by Starling Mind Limited. O*NET® is a USDOL/ETA trademark. USDOL/ETA has not approved, endorsed or tested these changes."),pad,719,inside,49,9.15,muted);
  text("https://www.onetcenter.org/database.html     /     CC BY 4.0     https://creativecommons.org/licenses/by/4.0/",pad,783,9.2,teal);

  const labelsForGrowth=developmentCopy(lang);
  const notes=item?playbooks[item.code][lang]:undefined;
  sheet(section(6)+labelsForGrowth.practice,item?item.code+"   "+item.title[lang]:copy("找出值得培養的能力","What would you like to develop?"));
  if(item) {
    let start=pad;
    for (const p of costume(item.code)) {
      const length=inside*p.percent/100;
      box(start,100,length,6,p.colour);
      start+=length;
    }
  } else box(pad,100,inside,6,teal);
  text(notes?.title??copy("找出一項你想再做的活動","Look for an activity you want to repeat"),pad,139,17,teal);
  paragraph(labelsForGrowth.context,pad,151,inside,38,10.8,muted);
  const focus=notes ? [notes.strength,notes.caution,notes.planning] : [
    copy("哪些事情既能讓你投入，又經常得到別人肯定？可以從這些地方找出值得繼續發展的優勢。",
      "Which activities hold your interest and regularly attract positive feedback? The overlap can point to strengths worth developing."),
    copy("有些工作初學時很難，熟習後才有樂趣。回想練習和支援如何影響你的感受。",
      "Some activities become enjoyable only after you gain experience. Consider how practice and support have affected your interest."),
    copy("這個職位最常用到哪些技能？新入職的同事通常怎樣學習和得到回饋？",
      "Which skills do you use most often in this role? How do new colleagues learn and receive feedback?"),
  ];
  const topics=labelsForGrowth.topics;
  focus.forEach((s,i)=>{
    const y=199+i*71;
    box(pad,y,4,56,["#198276","#ed9b36","#2967ae"][i]);
    text(topics[i],pad+14,y+12,12,teal);
    paragraph(s,pad+14,y+19,inside-18,36,11.7,navy,balancedLines);
  });
  box(pad,419,inside,266,pale);
  text(labelsForGrowth.practice+(item?"    /    "+item.code:""),pad+15,447,15.5,teal);
  paragraph(labelsForGrowth.next,pad+15,455,inside-30,31,10.2,muted);
  const practice=notes?.practice??ksao.map(k=>k.question[lang]);
  ksao.forEach((k,i)=>{
    const y=490+i*47;
    box(pad+14,y,inside-28,.65,"#c3d6df");
    text(k.letter+"  "+k[lang],pad+15,y+21,11,teal,139);
    paragraph(practice[i],pad+164,y+7,inside-180,35,11,navy,balancedLines);
  });
  text(copy("工作分析參考資料","Job analysis references"),pad,713,12.5,teal);
  developmentSources.forEach((r,i)=>{
    text(r[lang],pad,735+i*33,9.7,navy);
    text(r.href,pad,748+i*33,8.8,muted);
  });

  const guidanceByTopic=insight?lifeCases[reflection.code]:openCases;
  sheet(section(7)+copy("選擇與取捨","Making choices"),
    (insight?reflection.code+"    ":"")+copy("學習、興趣與工作選擇","Study, hobbies and working life"));
  text(insight && item ? item.title[lang]+"    /    "+insight.parts.map(({key})=>key+" "+interestLabels[key][lang]).join("    ·    ") :
    copy("不需要先選定角色，也可以了解自己的喜好。","You can explore your preferences without choosing a character."),pad,108,11.4,muted);
  text(copy("右上角的編號對應下頁的研究資料。","Source numbers refer to the research library on the next page."),pad,129,10.6,teal);
  const tones=["#154f85","#804609","#654193",teal];
  situations.forEach((topic,i)=>{
    const y=144+i*131;
    const [advice,reflectionPrompt]=guidanceByTopic[topic][lang];
    const ids=references.filter(r=>r.topic===topic).map(r=>r.id).join(" · ");
    box(pad,y,inside,122,["#eff5fc",cream,"#f5f1fb","#e9f7f0"][i]);
    box(pad,y,3.5,122,tones[i]);
    text(subjects[topic][lang],pad+15,y+21,12.4,tones[i]);
    text(copy("參考 ","Sources ")+ids,w-pad-13,y+21,10.2,tones[i],152,"right");
    if (typeof advice==="string") paragraph(advice,pad+15,y+31,inside-30,40,11.9,navy,balancedLines);
    else advice.forEach((point,j)=>{
      const key=insight!.parts[j].key;
      const top=y+29+j*16.5;
      box(pad+15,top,3,12.8,colours[key]);
      text(key+"  "+interestLabels[key][lang],pad+24,top+10.7,10.2,navy,92);
      text(point,pad+122,top+10.7,10.9,navy,inside-138);
    });
    paragraph(copy("想一想    ","Reflect    ")+reflectionPrompt,pad+15,y+82,inside-30,35,11.2,tones[i],balancedLines);
  });
  text(copy("訂出你的選擇準則","Your priorities"),pad,690,13.3,teal);
  paragraph(copy("甚麼條件是你一定要有的？哪一項即使暫時欠缺，也可以從其他興趣或學習機會中得到滿足？",
    "Which conditions are essential to you? Which needs could you meet through interests or learning outside work?"),pad,699,inside,39,12.1);
  for (const y of [754,784]) box(pad,y,inside,.8,"#becdd6");

  sheet(section(8)+copy("參考資料","References"),copy("研究資料庫","Research library"));
  paragraph(copy("按每項資料可開啟原文。研究有助理解職業興趣。本站編寫的角色和問題供反思，未經研究驗證，不能用來判斷性格、能力或求職成功率。",
    "Select a source to open it. Research informs the guidance. The 120 original profiles are prompts for reflection. They do not assess personality, ability or hiring prospects."),pad,96,inside,37,11.6,muted);
  references.forEach((r,i)=>{
    const step=650/references.length, y=140+i*step;
    if(i%2===0) box(pad,y,inside,step,pale);
    text(r.id,pad+8,y+15,11.3,teal);
    text(subjects[r.topic][lang],pad+8,y+30,9.2,muted,62);
    text(r.title,pad+80,y+10.2,9.9,navy,inside-87);
    text(r.venue,pad+80,y+20.3,8.5,muted,inside-87);
    text(r.url,pad+80,y+30.4,8.5,"#155599",inside-87);
    sourceLink(r.url,pad,y,inside,step);
  });

  const rows=33, rowHeight=18.85;
  const appendix=ranked?copy("職業興趣相似度","Career interest similarities"):copy("職業一覽 · 不分排名","Career index · Unranked");
  const cols=[49,83,122,146,365,395,423,451,479,507,535];
  const labels=[copy("排名","Rank"),copy("相似度","Match"),"HKHC",copy("職業","Occupation"),copy("代碼","Code"),...areas];
  for(let start=0; start<jobs.length; start+=rows) {
    const slice=jobs.slice(start,start+rows);
    sheet(section(9)+(start+1)+"–"+(start+slice.length)+"    /    "+jobs.length,appendix);
    const guide=ranked ? (provisional ? copy("暫定排名","Tentative ranks") : copy("同分並列","Ties share a rank")) :
      copy("按卡號排列，未有相似度","Card order, no similarity available");
    text(guide+"     /     "+copy("O*NET 主要興趣代碼及六項評分（1 至 7）","O*NET interest code and six ratings (1–7)"),pad,107,10.4,muted);
    box(pad,122,inside,23,navy);
    labels.forEach((s,i)=>text(s,cols[i],137,9.2,white,i===3?168:30,i===3?"left":"center"));
    for(const [i,c] of slice.entries()) {
      const s=comparisons.bySlug.get(c.slug);
      const y=145+rowHeight*i;
      if(i%2===0) box(pad,y,inside,rowHeight,pale);
      const values=[s?String(s.rank):"—",s?s.percent+"%":"—",numberOf(c.id),title(c),onetCode(c),
        ...areas.map(k=>c.riasec[k].toFixed(2))];
      values.forEach((value,j)=>text(value,cols[j],y+12.5,j===3?9.8:j<2?9.6:8.8,j===1?teal:j===2?muted:navy,j===3?198:27,j===3?"left":"center"));
    }
    text(copy("資料來源和計算方法見第 "+firstPage(5)+" 頁。","See page "+firstPage(5)+" for the method and sources."),pad,785,9,muted);
  }
  const pages=doc.getPages();
  pages.forEach((p,i)=>{
    page=p;
    box(pad,799,inside,.8,"#c8d8e1");
    text("Starling Mind Limited    /    HK Career Quest",pad,819,9.2,muted);
    text((i+1)+"   /   "+pages.length,w-pad,819,9.8,teal,80,"right");
  });
  return new Blob([new Uint8Array(await doc.save())],{type:"application/pdf"});
}
