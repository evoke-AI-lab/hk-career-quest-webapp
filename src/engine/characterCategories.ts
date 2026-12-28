import { orderedInterests } from "./orderedInterests.copy.ts";

// Ordered interests describe preferences, not the sequence of steps in a task.
function category(key:string, tc:string, en:string, taglineTc:string, taglineEn:string) {
  const item=orderedInterests[key];
  return {key, name:{tc,en}, focus:{tc:item.tc.driver,en:item.en.driver}, tagline:{tc:taglineTc,en:taglineEn}};
}

export const categories = [
  category("RI", "實作探究者", "Workshop Investigator",
    "好用，也想知道原因。", "It works. I wonder why."),
  category("RA", "巧手設計者", "Craft Designer",
    "讓材料說故事。", "Let the material speak."),
  category("RS", "實作教練", "Hands-on Coach",
    "我示範，你來試。", "Watch once, then try."),
  category("RE", "實作開拓者", "Prototype Builder",
    "讓成果說服大家。", "Let the results persuade."),
  category("RC", "精準製作者", "Precision Maker",
    "每個部件都要合適。", "Every piece should fit."),

  category("IR", "實驗求證者", "Experimental Investigator",
    "用實物驗證猜想。", "Let’s test that hunch."),
  category("IA", "探索創作者", "Research Storyteller",
    "讓發現變成故事。", "Turn a clue into a story."),
  category("IS", "知識引路人", "Learning Investigator",
    "了解原因，找到支援。", "What explains the need?"),
  category("IE", "循證倡議者", "Evidence Advocate",
    "讓證據帶動改變。", "Make the case with evidence."),
  category("IC", "規律探索者", "Pattern Analyst",
    "紀錄裏藏着甚麼規律？", "What pattern is hiding here?"),

  category("AR", "創作造型師", "Studio Maker",
    "把想像做出來。", "Give an idea a shape."),
  category("AI", "靈感探索者", "Curious Artist",
    "找個細節，豐富想像。", "Which detail brings it alive?"),
  category("AS", "共鳴創作者", "Expressive Artist",
    "用創作說出感受。", "Give a feeling a voice."),
  category("AE", "創意推動者", "Creative Catalyst",
    "我有新構思，一起試吧！", "I have an idea. Join me!"),
  category("AC", "創意編排者", "Creative Arranger",
    "讓細節互相呼應。", "Make the details rhyme."),

  category("SR", "貼心實踐者", "Practical Helper",
    "你需要哪方面的幫忙？", "What can we fix together?"),
  category("SI", "解難陪伴者", "Supportive Inquirer",
    "哪一步最難？", "Where does it get tricky?"),
  category("SA", "表達引導者", "Creative Facilitator",
    "你想怎樣表達自己？", "How would you tell it?"),
  category("SE", "助人動員者", "Community Organiser",
    "還有誰需要我們？", "Who else needs a hand?"),
  category("SC", "支援協調者", "Support Coordinator",
    "讓關心有始有終。", "Care that carries through."),

  category("ER", "行動領隊", "Project Leader",
    "召集隊員，一起動手。", "Team ready? Let’s build."),
  category("EI", "策略倡議者", "Strategic Advocate",
    "哪項證據能說服大家？", "What would win support?"),
  category("EA", "創意領軍者", "Creative Leader",
    "召集伙伴，開創新做法。", "Let’s lead a creative team."),
  category("ES", "團隊領航者", "Team Builder",
    "一起找出每個人的位置。", "Give everyone a part."),
  category("EC", "營運策劃者", "Operations Leader",
    "讓人手和資源各就其位。", "Line up people and resources."),

  category("CR", "流程實踐者", "Process Technician",
    "讓流程經得起實踐。", "A plan that works in practice."),
  category("CI", "資料查證者", "Records Analyst",
    "這筆資料可信嗎？", "Can we trust these records?"),
  category("CA", "資料編排者", "Visual Organiser",
    "讓資訊有條理又易懂。", "Clarity by design."),
  category("CS", "服務統籌者", "Service Planner",
    "讓大家知道下一步。", "Make the next step clear."),
  category("CE", "資源統籌者", "Resource Planner",
    "理清條件，協調決定。", "Show the options clearly."),
];

export type CharacterCategory = (typeof categories)[number];
const byPair = new Map(categories.map(group=>[group.key,group]));
export const categoryFor = (code:string) => byPair.get(code.slice(0,2));
