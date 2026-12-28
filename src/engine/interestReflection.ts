import type { AIAnalysisResult, Lang, QuizInput, RiasecKey } from "../types/career.ts";
import { RIASEC_KEYS } from "./quizDefaults.ts";
import { interestLabels } from "../utils/cardCopy.ts";
import { individualItems, NEUTRAL_RATING, rated, ratingScale } from "./individualRatings.ts";
import { interestScale, newScenes, roundRobin } from "./choiceBank.ts";
import { followUps } from "./choiceScoring.ts";
import { answeredActivities } from "./storySteps.ts";
import { characterReading } from "./characterInsights.ts";
export { characterReading };
import { activityAngles } from "./activityAngles.copy.ts";

export const researchLinks = [
  {tc:"O*NET · 興趣、能力與工作風格",en:"O*NET · Interests, abilities and work styles",href:"https://www.onetcenter.org/content.html"},
  {tc:"O*NET · 六類職業興趣",en:"O*NET · Six career interest types",href:"https://www.onetonline.org/find/descriptor/browse/1.B.1"},
  {tc:"職業興趣、環境配合與表現的綜合研究",en:"Research review · Interests, fit and performance",href:"https://pubmed.ncbi.nlm.nih.gov/26168474/"},
  {tc:"O*NET · 從六類興趣細看活動差異",en:"O*NET · Specific interests within RIASEC",href:"https://www.onetcenter.org/dl_files/Voc_Interests.pdf"},
  {tc:"香港教育局 · 個人興趣發展",en:"Hong Kong Education Bureau · Developing interests",href:"https://elesson.lifeplanning.edb.gov.hk/zh-hk/topic1.html"},
];
export const researchNote = {
  tc:"O*NET 將興趣、能力和工作風格分開描述。同一類興趣之下，人們喜歡的具體活動也會有分別。一項涵蓋 60 項研究的分析發現，興趣與環境的配合程度，比單看興趣分數更能反映群體中的表現差異。這不能斷定你擅長甚麼。30 種解讀、120 條角色問題和各活動的提示均由本團隊設計，請用親身經驗核對。",
  en:"O*NET describes interests, abilities and work styles separately. Two people who share an interest can still enjoy different tasks. In a review of 60 studies, how well interests fitted the setting was more closely linked to performance than interest scores alone. That finding cannot tell us what you personally do well. Our team wrote the 30 interpretations, 120 character questions and activity prompts for you to check against your own experience.",
};

export const reflectionLabels=(lang:Lang)=>lang==="tc"?{
  strength:"可能發揮的優勢", friction:"容易卡住的地方", adjust:"換個做法", question:"想一想",
  choices:"回看你的答案", context:"同一類興趣，不同的活動", compare:"你想從哪裏開始？",
  boundary:"興趣反映你想做甚麼。至於做得怎樣，要靠實際嘗試和回饋來了解。",
}:{
  strength:"Possible strength",friction:"Watch for",adjust:"Try this",question:"Does that fit?",
  choices:"Your answers",context:"How the activity matters",compare:"Where would you start?",
  boundary:"Interests tell you what draws you in. Practice and feedback show what you can do.",
};

const copy=(tc:string,en:string)=>({tc,en});
const fieldDay:Record<RiasecKey,Record<Lang,string>>={
  R:copy("動手架設展示桌","Set up a display table"),
  I:copy("找出人流集中在哪裏","Investigate where crowds gather"),
  A:copy("設計活動的主題圖案","Design a motif for the event"),
  S:copy("陪第一次參加的人熟習場地","Show a newcomer around"),
  E:copy("召集伙伴一起辦活動","Recruit a team to run the event"),
  C:copy("核對報名名單和時間表","Check bookings and schedules"),
};

// In an unresolved tie, invite the reader to compare the actual competing
// letters, including every one of them. Do not pick a first candidate.
function exploration(options:string[],lang:Lang){
  const tc=lang==="tc";
  const tied=options.length>1;
  const keys=RIASEC_KEYS.filter(k=>!tied || new Set(options.map(o=>o.indexOf(k))).size>1);
  const roles=keys.map(k=>({key:k,task:fieldDay[k][lang]}));
  return {
    roles,
    title:tied ? (tc?"同分時，想先試甚麼？":"What would you try first?") : (tc?"哪一步令你想再試？":"What would you do again?"),
    scene:tc?"想像你正籌備一次社區開放日。":"Imagine helping with a neighbourhood open day.",
    context:tied?(tc?"幾項興趣同分。試想像同一個活動中的不同分工，再決定想不想選定角色。":"Some interests are tied. Picture different roles in the same event before deciding whether to choose a character.")
      :(tc?"這次未有足夠線索配對角色。下面是可以試的活動，次序不分先後。":"There is no clear match yet. These activities are ideas to try in any order."),
    question:tc?"哪一項即使做得不熟練，你也願意再試？哪一項即使做得好，你也想交給別人？":"Which task would you repeat even as a beginner? Which would you gladly pass on even if you did it well?",
    adjust:tc?"試兩種分工。把「還想再做」和「做得順利」分開記下來，看看兩者是否相同。":"Try two roles. Record what you wanted to repeat separately from what went smoothly. Did they overlap?",
  };
}

function nextTrial(form:QuizInput["form"],lang:Lang) {
  if(form==="adult") return lang==="tc"?"下次工作或做義工時，跟同伴交換一項任務。請對方說出你哪一步幫得上忙，再想想自己最想重複哪一步。"
    :"At work or while volunteering, swap tasks with a colleague. Ask which step helped them most. Which step would you choose to repeat?";
  if(form==="university") return lang==="tc"?"在下一次小組專題或實習中，主動試一項新分工。請同伴說出你哪個動作對團隊有幫助。"
    :"Try a different role in your next group project or internship. Ask a teammate to name one specific thing you did that helped.";
  return lang==="tc"?"在下次小組活動中跟同學輪流試兩種分工。互相指出哪一步幫了大家，再各自說出想再做哪一步。"
    :"Swap roles during a group activity. Tell each other which action helped the group, then name the step you would choose again.";
}

// Show the largest within-area difference among the three displayed
// interests. A skipped question is never the lower end of a comparison.
function ratingContrast(quiz:QuizInput,keys:RiasecKey[],lang:Lang) {
  const value=(q:typeof individualItems[number])=>quiz.riasecAnswers[q.id];
  const candidates=keys.flatMap(k=>{
    const list=individualItems.filter(q=>q.dim===k && rated(value(q))).sort((a,b)=>value(b)-value(a));
    if(list.length<2) return [];
    const high=list[0], low=list[list.length-1];
    return [{k,high,low,difference:value(high)-value(low)}];
  }).sort((a,b)=>b.difference-a.difference);
  const example=candidates[0];
  if(!example?.difference) return lang==="tc"
    ?"在首三項興趣中，你給同一類活動的評分都相同。想一想，如果要連續做幾次，哪個步驟仍然吸引你？"
    :"Within each of these three interests, you gave the same rating to the activities you rated. Which would still appeal after several tries?";
  const {k,high,low}=example;
  const a=high[lang]+" ("+(value(high)+1)+"/7)", b=low[lang]+" ("+(value(low)+1)+"/7)";
  return lang==="tc"?"同屬"+interestLabels[k].tc+"，你對兩項活動的評分有別。「"+a+"」和「"+b+"」相比，令你感受不同的是題材、做法，還是跟誰一起做？"
    :"Two "+interestLabels[k].en+" activities drew different ratings. Compare “"+a+"” with “"+b+"”. Was it the topic, the task or who you would work with?";
}

// Link the same two interests across scenarios, using the tasks shown on each pass.
// Pair selections are relative. Unselected items are never called dislikes.
function pairContrast(quiz:QuizInput,keys:RiasecKey[],lang:Lang) {
  const tc=lang==="tc";
  const trials=followUps(quiz);
  for(const repeat of trials) {
    const first=roundRobin[newScenes.indexOf(repeat)];
    const a=quiz.pairs?.[first.id], b=quiz.pairs?.[repeat.id];
    if(!a || !b || typeof a!=="object" || typeof b!=="object" || a.pick===b.pick ||
        !(keys.includes(a.pick)||keys.includes(b.pick))) continue;
    const original=first.a.area===a.pick?first.a:first.b;
    const next=repeat.a.area===b.pick?repeat.a:repeat.b;
    return tc?"同樣比較 "+a.pick+" 和 "+b.pick+"，你在一個情境選了「"+original.tc+"」，換個情境就選了「"+next.tc+"」。兩次吸引你的地方有甚麼不同？"
      :"With "+a.pick+" and "+b.pick+" as the same two interests, you picked “"+original.en+"” in one situation and “"+next.en+"” in another. What appealed each time?";
  }
  for(const scene of [...roundRobin,...trials]) {
    const choice=quiz.pairs?.[scene.id];
    if(!choice || typeof choice!=="object" || choice.pick!==keys[0]) continue;
    const [yes,other]=scene.a.area===choice.pick?[scene.a,scene.b]:[scene.b,scene.a];
    return tc?"在同一個情境中，你較想「"+yes.tc+"」。如果可以兩項都試，你對「"+other.tc+"」又有多少興趣？"
      :"In one situation you preferred “"+yes.en+"”. If you could try both, how much would “"+other.en+"” appeal on its own?";
  }
  return tc?"圖像配對記錄同一情境下的相對選擇。回想兩項你曾比較的活動，如果可以分開試，你會怎樣選？"
    :"Picture pairs compare preferences in one situation. Think of two activities you saw together. How would you feel about trying each separately?";
}

// The same average can represent very different sets of answers. Use the
// learner’s own scale labels. Only individual ratings have a neutral point
// for each activity. A picture pair does not tell us whether either is liked.
function ratingPattern(quiz:QuizInput,key:RiasecKey,lang:Lang) {
  const values=individualItems.filter(item=>item.dim===key).map(item=>quiz.riasecAnswers[item.id]).filter(rated);
  if(!values.length) return "";
  const tc=lang==="tc", high=Math.max(...values), count=values.length;
  const label=ratingScale[high][lang];
  const above=values.filter(value=>value>NEUTRAL_RATING).length;
  if(!above) return tc ? "這類活動的最高評分是「"+label+"」。" : "Your highest "+key+" rating was “"+label+"”.";
  if(values.every(value=>value===high)) return tc
    ? count+" 項活動都選了「"+label+"」。"
    : "You rated all "+count+" "+key+" activities “"+label+"”.";
  return tc ? count+" 項活動中有 "+above+" 項高於「一般」。"
    : "You rated "+above+" of "+count+" "+key+" activities above neutral.";
}

type Clue={
  key:RiasecKey;score:number;task:string;answer:string;art:string;angles:string;
  count?:number;mean?:number;basis?:string;
};
export function reflectOnInterests(quiz:QuizInput,result:AIAnalysisResult,lang:Lang) {
  const p=result.archetype,tc=lang==="tc";
  const code=p.chosen ?? (p.options.length===1?p.options[0]:undefined);
  const trial=nextTrial(quiz.form,lang);
  const labels=reflectionLabels(lang);
  const evidence:Clue[]=[];
  if(!code) {
    const exercise=exploration(p.options,lang);
    return {code,kind:p.options.length?"tied":"open",labels,evidence,context:exercise.context,trial,exercise};
  }
  const keys=[...code] as RiasecKey[];
  const answers=answeredActivities(quiz,result);
  const context:string[]=[];
  if(p.provisional) context.push(tc?"這個角色屬暫定，試用另一個情境核對自己的喜好。":"This match is tentative. Check it against a different situation.");
  if(p.chosen) context.push(tc?"同分項目的次序由你選擇，分數維持不變。":"You chose the order of the tied interests. Your scores are unchanged.");
  const [first,second,third]=keys;
  const score=result.studentRiasec[third];
  if(result.individual && !p.chosen && !p.provisional) {
    const pattern=ratingPattern(quiz,first,lang);
    context.push(tc?first+" 排第一，"+pattern:first+" ranks first. "+pattern);
  }
  if(score<=50) {
    const why = p.chosen?(tc?" 在這個組合排第三":" comes third in this choice"):(tc?" 排第三":" ranks third");
    const detail=result.individual?ratingPattern(quiz,third,lang):"";
    context.push(tc
      ? third+why+"，得 "+score+" 分，"+(score===50?"剛好在中點 50。":"低於中點 50。")+(detail || "可以先看看當中有沒有想試的活動。")
      : third+why+" at "+score+" out of 100, "+(score===50?"right at the midpoint.":"below the midpoint of 50.")+" "+(detail || "See which activities, if any, appeal."));
  } else if(result.individual && !p.chosen && !p.provisional) {
    context.push(tc ? "其次是 "+second+" 和 "+third+"。" : second+" and "+third+" come next.");
  }
  if(!context.length) context.push(tc
    ? first+" 得分最高，其次是 "+second+" 和 "+third+"。字母次序反映今次的興趣排名，做事時可以從任何一步開始。"
    : first+" scored highest, followed by "+second+" and "+third+". The order reflects your interests. You can do the activities in any order.");
  for(const key of keys) {
    const event=answers.find(t=>t.key===key);
    if(!event) continue;
    const a=result.evidence?.areas[key];
    const answer=rated(event.rating) ? (event.rating+1)+"/7 · "+ratingScale[event.rating][lang] :
      event.warmup!==undefined ? (tc?"暖身 · ":"Warm-up · ")+interestScale[event.warmup][lang] :
      a ? (tc?"較偏好此類 ":"Preferred in ")+a.selected+" / "+a.compared+(tc?" 次":" pairs") : "";
    // Stored ratings use 0–6. Present the same 1–7 scale that the learner saw.
    // Use only answered items here, exactly as the scorer does.
    const area=result.individual?.areas[key];
    const count=area?.count;
    const mean=area?.count ? (area.sum+area.count)/area.count : undefined;
    const basis=mean!==undefined
      ? tc ? count+" 題平均 "+mean+" / 7，換算為 "+result.studentRiasec[key]+" / 100"
           : count+" ratings · Average "+mean+" / 7 · "+result.studentRiasec[key]+" / 100"
      : undefined;
    evidence.push({key,count,mean,basis,score:result.studentRiasec[key],task:event[lang],art:event.art,answer,angles:activityAngles[event.art][lang]});
  }
  const contrast=result.individual?ratingContrast(quiz,keys,lang):result.evidence?pairContrast(quiz,keys,lang):trial;
  return {code,kind:p.provisional?"provisional":p.chosen?"chosen":"matched",labels,trial,evidence,
    context:context.join(tc?"":" "),contrast,reading:characterReading(code,lang)};
}
export type Reflection=ReturnType<typeof reflectOnInterests>;
