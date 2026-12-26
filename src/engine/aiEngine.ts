import { ui } from "../../lib/i18n.ts";
import { warmUps } from "./choiceBank.ts";
import { precise } from "./scoreMath.ts";
import { choiceProfile, closeInterests, demoChoices } from "./choiceScoring.ts";
import { hkFacts, marketNote } from "../utils/hongKong.ts";
import { careerStep, pastSchool, skillAreas, skillFit, skillNames, stages } from "./pathways.ts";
import { MINI_IP_ITEMS } from "./miniIp.ts";
import { hollandCode } from "../utils/education.ts";
import { skillLabel } from "../utils/cardCopy.ts";
import type {
  AIAnalysisResult,
  CareerCard,
  CareerDataset,
  CloseRunnerUp,
  ConversationalSearchHit,
  ConversationalSearchResult,
  DuelPairSpec,
  Lang,
  NlpLabel,
  OnetFitTier,
  ProfileValidity,
  QuizInput,
  QuizMode,
  RiasecKey,
  ScoredCareer,
  TraitBreakdown,
} from "../types/career.ts";

export { MINI_IP_ITEMS };
export const hasMiniIp = MINI_IP_ITEMS.length === 30;

import { RIASEC_KEYS, createDefaultQuizInput } from "./quizDefaults.ts";
export { RIASEC_KEYS, createDefaultQuizInput };

export interface QuizSpark {
  id: string;
  dim: RiasecKey;
  facet_en: string;
  facet_tc: string;
  en: string;
  tc: string;
  phrases_tc?: [string, string];
}

export interface DuelScenario {
  artKey: string;
  title_en: string;
  title_tc: string;
  hook_en: string;
  hook_tc: string;
}

// Retained for the separate optional 30-activity route and story artwork.
export const DUEL_SCENARIOS: Record<RiasecKey, DuelScenario[]> = {
  R: [
    {
      artKey: "robotics_eng",
      title_en: "Build a robot arm",
      title_tc: "組裝機械臂",
      hook_en: "Adjust the gripper until it can lift a paper crane.",
      hook_tc: "調校夾爪，讓機械臂拿起一隻紙鶴。",
    },
    {
      artKey: "aircraft_eng",
      title_en: "Check an aircraft engine",
      title_tc: "檢查飛機引擎",
      hook_en: "Look for signs of wear before the next flight.",
      hook_tc: "在下一班航機起飛前，找出磨損的零件。",
    },
    {
      artKey: "civil_eng",
      title_en: "Test a bridge",
      title_tc: "測試橋樑",
      hook_en: "Take measurements on site and see how the bridge moves.",
      hook_tc: "到現場量度橋身在不同負荷下的變化。",
    },
  ],
  I: [
    {
      artKey: "ai_software_eng",
      title_en: "Teach a computer to spot patterns",
      title_tc: "教電腦找規律",
      hook_en: "Try different examples and see where the program goes wrong.",
      hook_tc: "換幾組例子，看看程式在哪一步出錯。",
    },
    {
      artKey: "biotech_scientist",
      title_en: "Investigate a lab result",
      title_tc: "追查實驗結果",
      hook_en: "Compare two samples and explain why the results differ.",
      hook_tc: "比較兩個樣本，找出結果不同的原因。",
    },
    {
      artKey: "data_ml_scientist",
      title_en: "Look for a trend",
      title_tc: "從數據找線索",
      hook_en: "Study travel patterns to predict the busiest hour.",
      hook_tc: "分析乘車紀錄，推算哪個時段最多人出行。",
    },
  ],
  A: [
    {
      artKey: "ux_ui_designer",
      title_en: "Design a travel app",
      title_tc: "設計出行應用程式",
      hook_en: "Sketch a map that helps a visitor find the right bus.",
      hook_tc: "畫出路線圖，讓初到香港的旅客找到合適的巴士。",
    },
    {
      artKey: "film_director",
      title_en: "Direct a short film",
      title_tc: "執導一部短片",
      hook_en: "Tell a story using just sound, light and a single location.",
      hook_tc: "選一個場景，利用光線和聲音說一個故事。",
    },
    {
      artKey: "game_animator",
      title_en: "Create a game character",
      title_tc: "設計遊戲角色",
      hook_en: "Give a new character a look and a distinctive way of moving.",
      hook_tc: "為新角色設計造型，想像它會怎樣走路。",
    },
  ],
  S: [
    {
      artKey: "psychologist",
      title_en: "Listen to someone under pressure",
      title_tc: "聆聽別人的煩惱",
      hook_en: "Help them work out what would make tomorrow easier.",
      hook_tc: "一起想想，明天可以怎樣過得輕鬆一點。",
    },
    {
      artKey: "secondary_teacher",
      title_en: "Run a workshop",
      title_tc: "主持工作坊",
      hook_en: "Show a beginner how to do something you enjoy.",
      hook_tc: "把自己喜歡做的事，一步一步教給初學者。",
    },
    {
      artKey: "physiotherapist",
      title_en: "Support someone through recovery",
      title_tc: "陪伴別人復康",
      hook_en: "Encourage someone as they practise a movement again.",
      hook_tc: "陪對方重新練習一個動作，為每次進步打氣。",
    },
  ],
  E: [
    {
      artKey: "strategy_consultant",
      title_en: "Pitch a new service",
      title_tc: "推介一項新服務",
      hook_en: "Persuade a partner to give your idea a trial run.",
      hook_tc: "向合作夥伴介紹構思，爭取試行機會。",
    },
    {
      artKey: "event_producer",
      title_en: "Bring a festival to life",
      title_tc: "籌辦社區節慶",
      hook_en: "Bring sponsors, performers and a crew together for opening night.",
      hook_tc: "聯絡贊助商、表演者和工作人員，籌備開幕夜。",
    },
    {
      artKey: "lawyer",
      title_en: "Negotiate an agreement",
      title_tc: "商議合作條款",
      hook_en: "Present your case and find terms both sides can accept.",
      hook_tc: "說明自己的立場，找出雙方都能接受的條款。",
    },
  ],
  C: [
    {
      artKey: "cpa_accountant",
      title_en: "Balance a project budget",
      title_tc: "核對項目預算",
      hook_en: "Find the missing expense that keeps the figures from adding up.",
      hook_tc: "找出漏記的開支，讓帳目吻合。",
    },
    {
      artKey: "compliance_officer",
      title_en: "Review a contract",
      title_tc: "核對合約",
      hook_en: "Check each clause against a list of requirements.",
      hook_tc: "根據要求清單，逐條核對合約內容。",
    },
    {
      artKey: "air_traffic_control",
      title_en: "Organise a flight schedule",
      title_tc: "編排航班時間",
      hook_en: "Rearrange departures after a delay without creating clashes.",
      hook_tc: "航班延誤後，重新編排起飛時間，避免衝突。",
    },
  ],
};

export function getActiveQuizItems(mode: QuizMode = "hybrid"): QuizSpark[] {
  return hasMiniIp && mode === "minip30" ? MINI_IP_ITEMS : warmUps;
}

export interface StyleSliderDef {
  id: keyof QuizInput["sliders"];
  left_en: string;
  left_tc: string;
  right_en: string;
  right_tc: string;
}

export const STYLE_SLIDERS: StyleSliderDef[] = [
  { id: "handsDigital", left_en: "Less computer work", left_tc: "少用電腦", right_en: "More computer work", right_tc: "多用電腦" },
  { id: "soloPeople", left_en: "Less people contact", left_tc: "少與人接觸", right_en: "More people contact", right_tc: "常與人接觸" },
  { id: "structCreative", left_en: "Less time inventing methods", left_tc: "少花時間構思新方法", right_en: "Creative thinking", right_tc: "構思新方法" },
  { id: "fastAcademic", left_en: "Less data analysis", left_tc: "較少分析資料", right_en: "More data analysis", right_tc: "經常分析資料" },
];

function buildPresetAnswers(dimScores: Record<RiasecKey, [number, number, number, number, number]>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const k of RIASEC_KEYS) {
    const arr = dimScores[k];
    const kl = k.toLowerCase();
    for (let i = 0; i < 5; i++) out[`${kl}${i + 1}`] = arr[i];
    out[warmUps.find(q => q.dim === k)!.id] = Math.round(arr.reduce((a,b) => a+b,0)/arr.length);
  }
  return out;
}

export const DEMO_PRESETS: Record<string, Omit<QuizInput, "step">> = {
  tech: {
    mode: "hybrid",
    form: "s45",
    track: "degree",
    electives: ["ict", "m1m2", "phys"],
    riasecAnswers: buildPresetAnswers({
      R: [4, 3, 3, 3, 2],
      I: [4, 4, 4, 3, 4],
      A: [3, 2, 1, 2, 1],
      S: [1, 1, 1, 0, 1],
      E: [2, 2, 1, 1, 0],
      C: [4, 3, 3, 3, 2],
    }),
    duelAnswers: { duel_C_I: "I", duel_C_R: "R", duel_I_R: "I" },
    strengthTraits: ["I", "C"],
    sliders: { handsDigital: 82, soloPeople: 38, structCreative: 58, fastAcademic: 55 },
    freeText: "Love Python coding, robotics, building apps and smart hardware!",
  },
  healthNoBlood: {
    mode: "hybrid",
    form: "s45",
    track: "degree",
    electives: ["hmsc", "econ"],
    riasecAnswers: buildPresetAnswers({
      R: [0, 0, 1, 0, 0],
      I: [3, 4, 3, 2, 4],
      A: [2, 2, 3, 2, 2],
      S: [4, 4, 4, 3, 4],
      E: [3, 3, 2, 2, 1],
      C: [2, 2, 2, 2, 1],
    }),
    duelAnswers: { duel_I_S: "S", duel_E_I: "I", duel_E_S: "S" },
    strengthTraits: ["S", "I"],
    sliders: { handsDigital: 62, soloPeople: 82, structCreative: 58, fastAcademic: 68 },
    freeText: "Love science and helping people, but hate blood and biology / 討厭生物和血",
  },
  creative: {
    mode: "hybrid",
    form: "s45",
    track: "unsure",
    electives: ["va", "ict"],
    riasecAnswers: buildPresetAnswers({
      R: [2, 1, 1, 2, 0],
      I: [2, 2, 1, 1, 2],
      A: [4, 4, 4, 4, 4],
      S: [2, 2, 2, 1, 2],
      E: [3, 2, 2, 4, 2],
      C: [1, 0, 1, 0, 0],
    }),
    duelAnswers: { duel_A_E: "A", duel_E_S: "E", duel_A_S: "A" },
    strengthTraits: ["A"],
    sliders: { handsDigital: 80, soloPeople: 55, structCreative: 92, fastAcademic: 35 },
    freeText: "喜歡畫畫、3D動畫同設計 App 介面！",
  },
  applied: {
    mode: "hybrid",
    form: "s6",
    track: "applied",
    electives: ["phys", "dat"],
    riasecAnswers: buildPresetAnswers({
      R: [4, 4, 4, 4, 3],
      I: [2, 2, 2, 1, 2],
      A: [0, 0, 0, 0, 1],
      S: [1, 1, 1, 1, 1],
      E: [1, 1, 1, 1, 0],
      C: [3, 3, 3, 2, 2],
    }),
    duelAnswers: { duel_C_R: "R", duel_C_I: "C", duel_I_R: "R" },
    strengthTraits: ["R", "C"],
    sliders: { handsDigital: 12, soloPeople: 36, structCreative: 26, fastAcademic: 18 },
    freeText: "Hands-on fixing aircraft and machines, prefer practical VTC / IVE track",
  },
};

for (const example of Object.values(DEMO_PRESETS)) {
  example.pairs = demoChoices(example.riasecAnswers);
}

const ARCHETYPES: Record<
  RiasecKey,
  { en: string; tc: string; desc_en: string; desc_tc: string }
> = {
  R: {
    en: "Hands-On Maker & Field Builder",
    tc: "實戰造物與現場建造者",
    desc_en: "You thrive when touching, building, flying, testing or moving inside real physical environments.",
    desc_tc: "你透過親手實作、精密操控、實地測試與身體力行發揮最強潛能。",
  },
  I: {
    en: "Deep Investigator & Systems Decoder",
    tc: "深度探究與系統解密者",
    desc_en: "You light up when asking why, modelling evidence and cracking intricate scientific or code puzzles.",
    desc_tc: "遇到複雜的科學、程式或數據謎題時，你最享受抽絲剝繭尋根究底的快感。",
  },
  A: {
    en: "Expressive Creator & World Builder",
    tc: "原創美學與體驗雕塑師",
    desc_en: "You transform blank canvases, interfaces, soundwaves or spaces into stories people feel.",
    desc_tc: "你擅長把想法化成視覺設計、故事、聲音或立體空間，賦予作品靈魂與風格。",
  },
  S: {
    en: "Human Catalyst & Care Champion",
    tc: "人本同行與生命賦能者",
    desc_en: "Your superpower is noticing what people need—healing, teaching, advocating or coaching confidence.",
    desc_tc: "你的天賦在於察覺他人所需，無論醫療復康、教育或心理陪伴皆能帶來實質改變。",
  },
  E: {
    en: "Strategic Catalyst & Venture Builder",
    tc: "策略領航與行動推動者",
    desc_en: "You connect people, spot market momentum, persuade stakeholders and steer ambitious projects to launch.",
    desc_tc: "你善於捕捉趨勢、凝聚團隊與談判破局，讓想法真正落地並創造影響力。",
  },
  C: {
    en: "Precision Architect & Guardian of Trust",
    tc: "精密秩序與制度守護者",
    desc_en: "When stakes are high—finance, law, compliance or aviation—teams depend on your accuracy and calm.",
    desc_tc: "面對金融、法規或高標準工程任務，你的精確計算、邏輯紀律與穩健把關不可或缺。",
  },
};

const PAIR_TITLES: Record<string, { en: string; tc: string }> = {
  IR: { en: "Applied Technologist & Systems Engineer", tc: "應用科技與工程解難家" },
  RI: { en: "Precision Field Engineer & Builder", tc: "精密實作與系統工程師" },
  IA: { en: "Creative Technologist & Digital Architect", tc: "創意科技與數碼設計師" },
  AI: { en: "Interactive Media & Computational Designer", tc: "互動美學與計算創作者" },
  IS: { en: "Clinical Scientist & Evidence-Led Helper", tc: "科學實證醫療與人本專才" },
  SI: { en: "Diagnostic Care & Research Practitioner", tc: "理智關懷與臨床研究實踐者" },
  IE: { en: "Quantitative Strategist & Tech Founder", tc: "量化策略與創科開拓者" },
  EI: { en: "Analytical Leader & Venture Strategist", tc: "數據思維領袖與商業顧問" },
  IC: { en: "Data Auditor, Actuary & Risk Modeller", tc: "數據精算與風險模型師" },
  CI: { en: "Quantitative Analyst & Compliance Architect", tc: "精密合規與系統分析專家" },
  SA: { en: "Empathy Storyteller, Educator & Therapist", tc: "同理創意思維與育人專家" },
  AS: { en: "Human-Centred Designer & Cultural Mentor", tc: "以人為本設計師與文化導師" },
  SE: { en: "People Leader, Event Builder & Advocate", tc: "人才領航與社區盛事策劃者" },
  ES: { en: "Experience Director & Diplomatic Strategist", tc: "體驗總監與協作策略領袖" },
  EA: { en: "Brand Visionary, Producer & Creative Director", tc: "品牌創意領袖與內容監製" },
  AE: { en: "Design Entrepreneur & Cultural Producer", tc: "設計創業家與跨界文化策展人" },
  EC: { en: "Deal Architect, Finance & Governance Lead", tc: "金融商管與合規管治主導者" },
  CE: { en: "Corporate Controller, CPA & Legal Exec", tc: "企業核數管治與法律營運核心" },
  SR: { en: "Hands-On Clinician, Rehab & Rescue Specialist", tc: "前線臨床復康與救護實幹家" },
  RS: { en: "Physical Therapist, Trainer & Field Guardian", tc: "體能復康訓練與前線守護者" },
  RA: { en: "Spatial Craftsperson, Chef & Physical Designer", tc: "立體工藝設計師與感官主廚" },
  AR: { en: "Architect, 3D Maker & Sustainable Fashionist", tc: "建築工藝師與實體創作設計師" },
  RC: { en: "Aviation, Grid & Certified Technical Pro", tc: "航空電力與持牌精密技師" },
  CR: { en: "Air Traffic, Lab QA & Infrastructure Controller", tc: "精密調度控制與質量把關官" },
  SC: { en: "Health Protocol Guardian & Student Counsellor", tc: "醫療制度守護與生涯輔導師" },
  CS: { en: "Regulated Healthcare & Public Service Specialist", tc: "規範醫療行政與公共服務專才" },
  AC: { en: "Typography Systems & Structured Media Pro", tc: "精密排印設計與多媒體編製師" },
  CA: { en: "Legal, Translation & Publication Craft Specialist", tc: "法律雙語出版與精密文字專家" },
};

interface SemanticConcept {
  id: string;
  label_en: string;
  label_tc: string;
  terms: string[];
  riasecNudge: Partial<Record<RiasecKey, number>>;
  slugs: string[];
  socPrefixes: string[];
  titleRe?: RegExp;
}

const SEMANTIC_CONCEPTS: SemanticConcept[] = [
  {
    id: "code_ai",
    label_en: "Coding, Apps & AI",
    label_tc: "編程、軟件與 AI",
    terms: ["code", "coding", "program", "python", "javascript", "java", "software", "developer", "ai", "artificial intelligence", "machine learning", "algorithm", "app", "apps", "cloud", "cyber", "ctf", "data", "tech", "寫code", "寫程式", "編程", "人工智能", "電腦", "軟件", "雲端", "數據", "機器學習", "創科"],
    riasecNudge: { I: 0.45, C: 0.15 },
    slugs: ["ai_software_eng", "data_ml_scientist", "cybersecurity_analyst", "cloud_architect", "robotics_eng", "ux_ui_designer", "edtech_designer", "quant_fintech"],
    socPrefixes: ["15-1", "15-2"],
    titleRe: /software|computer|data|cyber|network|web|database|blockchain|information security/i,
  },
  {
    id: "blood_clinical",
    label_en: "Blood / Clinical Body Care",
    label_tc: "醫療見血 / 臨床診症",
    terms: ["blood", "surgery", "hospital", "anatomy", "clinical", "patient", "patients", "doctor", "nurse", "dentist", "血", "見血", "流血", "醫院", "手術", "醫生", "西醫", "牙醫", "護士", "針灸"],
    riasecNudge: { I: 0.25, S: 0.25 },
    slugs: ["medical_doctor", "registered_nurse", "dentist", "chinese_medicine", "med_lab_tech", "physiotherapist", "radiographer", "veterinarian", "occupational_therapist"],
    socPrefixes: ["29-102", "29-113", "29-114", "29-115", "29-116", "29-117", "29-12", "29-201", "29-204", "29-205", "31-"],
    titleRe: /physician|surgeon|nurse|dentist|dental|medical|clinical|phlebotom|paramedic|midwi|podiatr|anesthes|veterinar/i,
  },
  {
    id: "biology_life",
    label_en: "Biology & Life Sciences",
    label_tc: "生物及生命科學",
    terms: ["biology", "bio", "genetics", "dna", "microbe", "lab", "biotech", "chemistry", "pharma", "藥物", "生物", "基因", "生命科學", "化驗", "藥劑", "生物科技", "營養"],
    riasecNudge: { I: 0.35 },
    slugs: ["biotech_scientist", "pharmacist", "med_lab_tech", "medical_doctor", "dietitian", "env_scientist", "veterinarian", "chinese_medicine", "physiotherapist", "optometrist"],
    socPrefixes: ["19-1", "29-105", "29-113", "29-12", "29-201"],
    titleRe: /biolog|biochem|biophys|microbiolog|genetic|biomed|pharmac|dietit|nutrit|zoolog|botan|epidemiolog|veterinar|patholog/i,
  },
  {
    id: "animals_green",
    label_en: "Animals & Sustainability",
    label_tc: "動物與環保生態",
    terms: ["animal", "animals", "pet", "pets", "dog", "cat", "vet", "nature", "ecology", "wildlife", "climate", "green", "solar", "esg", "sustainability", "動物", "寵物", "獸醫", "生態", "環保", "保育", "可持續發展", "氣候", "綠色"],
    riasecNudge: { I: 0.25, R: 0.2 },
    slugs: ["veterinarian", "env_scientist", "esg_specialist", "green_energy_eng", "urban_planner"],
    socPrefixes: ["45-", "19-103"],
    titleRe: /veterinar|animal|zoolog|wildlife|ecolog|environ|conserv|sustainab|climate|solar|wind|geothermal|forest|horticult/i,
  },
  {
    id: "robotics_hardware",
    label_en: "Robotics & Physical Engineering",
    label_tc: "機械人與實體工程",
    terms: ["robot", "robotics", "hardware", "arduino", "circuit", "electronics", "mechanical", "machine", "machines", "fix", "fixing", "repair", "civil", "bridge", "building", "construction", "energy", "engineering", "iot", "soldering", "機械人", "機械", "機器", "硬件", "電路", "電子", "工程", "橋", "建築工程", "物理", "修理", "砌機"],
    riasecNudge: { R: 0.45, I: 0.2 },
    slugs: ["robotics_eng", "electrical_eng", "mechanical_bse_eng", "iot_electronics_tech", "civil_eng", "green_energy_eng", "aircraft_eng"],
    socPrefixes: ["17-2", "17-3", "47-", "49-", "51-"],
    titleRe: /engineer|robot|mechatron|mechanic|electrician|machinist|technician|carpenter|welder|construction|repair/i,
  },
  {
    id: "aviation_sea",
    label_en: "Aviation & Maritime",
    label_tc: "航空飛行與海運",
    terms: ["pilot", "plane", "airplane", "aircraft", "aviation", "fly", "flying", "airport", "ship", "maritime", "logistics", "radar", "飛機", "機師", "航空", "機場", "空管", "船", "海運", "物流"],
    riasecNudge: { R: 0.35, C: 0.2 },
    slugs: ["airline_pilot", "air_traffic_control", "aircraft_eng", "maritime_logistics"],
    socPrefixes: ["53-2", "53-5"],
    titleRe: /pilot|aircraft|air traffic|aviation|flight|aerospace|ship|marine|sailor|captain|rail|locomotive|logistic/i,
  },
  {
    id: "design_art",
    label_en: "Visual Art, UX, 3D & Fashion",
    label_tc: "視藝設計 / 遊戲動畫 / 時裝",
    terms: ["art", "draw", "drawing", "sketch", "design", "ux", "ui", "figma", "3d", "animation", "game", "games", "creative", "fashion", "graphic", "architecture", "畫畫", "繪畫", "設計", "美感", "介面", "遊戲", "打機", "動畫", "時裝", "建築", "創作"],
    riasecNudge: { A: 0.5 },
    slugs: ["ux_ui_designer", "game_animator", "graphic_designer", "fashion_designer", "architect", "film_director"],
    socPrefixes: ["27-1", "17-101"],
    titleRe: /design|artist|animat|architect|fashion|illustr|sculpt|craft|painter|creative|game/i,
  },
  {
    id: "media_music",
    label_en: "Music, Film, News & Languages",
    label_tc: "音樂影視、傳媒與語文翻譯",
    terms: ["music", "piano", "guitar", "sing", "sound", "audio", "film", "cinema", "video", "youtube", "journalism", "news", "write", "writing", "translate", "language", "english", "音樂", "編曲", "樂器", "電影", "拍片", "影片", "新聞", "記者", "寫作", "翻譯", "英文", "語言"],
    riasecNudge: { A: 0.45 },
    slugs: ["music_sound_producer", "film_director", "journalist", "interpreter_translator"],
    socPrefixes: ["27-2", "27-3", "27-4"],
    titleRe: /music|singer|composer|sound|audio|film|video|camera|photo|actor|dancer|journal|news|writer|editor|author|interpret|translat/i,
  },
  {
    id: "helping_psych",
    label_en: "Counselling, Psychology & Youth",
    label_tc: "輔導心理與社福助人",
    terms: ["help", "helping", "mental health", "psychology", "listen", "counselling", "therapy", "social work", "community", "kids", "children", "teach", "teaching", "mentor", "幫人", "助人", "心理", "情緒", "輔導", "社工", "聆聽", "小朋友", "兒童", "教學", "老師", "教育"],
    riasecNudge: { S: 0.5 },
    slugs: ["psychologist", "social_worker", "school_counsellor", "secondary_teacher", "early_childhood_ed", "speech_therapist", "occupational_therapist", "edtech_designer"],
    socPrefixes: ["21-", "25-"],
    titleRe: /psycholog|counsel|social work|teacher|professor|educat|instruct|child|therap|speech|librar/i,
  },
  {
    id: "sports_fitness",
    label_en: "Sports & Active Rescue",
    label_tc: "運動科學與體能救援",
    terms: ["sport", "sports", "gym", "fitness", "run", "running", "athlete", "coach", "firefighter", "rescue", "pe", "運動", "體育", "體能", "健身", "訓練", "消防", "救援"],
    riasecNudge: { R: 0.35, S: 0.25 },
    slugs: ["sports_scientist", "physiotherapist", "fire_rescue_officer"],
    socPrefixes: ["33-2", "27-202"],
    titleRe: /coach|athlete|fitness|exercise|sport|firefight|rescue|paramedic|umpire|recreation|police/i,
  },
  {
    id: "finance_math",
    label_en: "Finance, Math & Accounting",
    label_tc: "金融投資、精算與會計",
    terms: ["finance", "fintech", "stock", "stocks", "invest", "money", "bank", "banking", "accounting", "audit", "tax", "actuary", "math", "maths", "mathematics", "statistics", "economics", "金融", "投資", "銀行", "股票", "會計", "精算", "核數", "數學", "統計", "經濟"],
    riasecNudge: { C: 0.35, E: 0.25, I: 0.2 },
    slugs: ["quant_fintech", "actuary", "cpa_accountant", "wealth_advisor", "compliance_officer", "surveyor", "data_ml_scientist"],
    socPrefixes: ["13-2", "15-2"],
    titleRe: /financ|account|audit|tax|actuar|invest|bank|securit|econom|statist|mathemat|credit|loan|budget|treasur/i,
  },
  {
    id: "law_policy",
    label_en: "Law, Debate & Governance",
    label_tc: "法律仲裁與公共管治",
    terms: ["law", "lawyer", "barrister", "court", "legal", "justice", "debate", "mediation", "policy", "compliance", "urban", "法律", "律師", "法庭", "仲裁", "調解", "辯論", "合規", "政策"],
    riasecNudge: { E: 0.3, C: 0.25 },
    slugs: ["lawyer", "arbitrator_mediator", "paralegal", "compliance_officer", "urban_planner"],
    socPrefixes: ["23-"],
    titleRe: /lawyer|legal|judge|judicial|arbitrat|mediat|paralegal|compliance|regulat|politic|legislat|urban/i,
  },
  {
    id: "biz_events_food",
    label_en: "Marketing, Events, Hotel & Culinary",
    label_tc: "商業品牌、盛事策劃與餐飲款待",
    terms: ["business", "marketing", "brand", "startup", "consulting", "management", "event", "concert", "hotel", "hospitality", "tourism", "chef", "cook", "cooking", "bake", "food", "商業", "市場", "品牌", "創業", "管理", "顧問", "活動", "盛事", "演唱會", "酒店", "旅遊", "廚師", "煮嘢食", "烹飪", "甜品"],
    riasecNudge: { E: 0.45 },
    slugs: ["strategy_consultant", "growth_analyst", "brand_manager", "hr_talent_partner", "hotel_ops_manager", "executive_chef", "event_producer"],
    socPrefixes: ["11-", "35-", "39-", "41-"],
    titleRe: /market|brand|sales|manager|event|hotel|lodging|chef|cook|baker|barista|bartend|real estate|retail|buyer|tour/i,
  },
  {
    id: "vtc_applied",
    label_en: "Practical VTC / Fast Applied Entry",
    label_tc: "實用職專 / VTC / 較快入行",
    terms: ["vtc", "ive", "hkdi", "hands-on", "applied", "apprentice", "diploma", "practical", "職專", "高級文憑", "動手", "學徒", "實務"],
    riasecNudge: { R: 0.25 },
    slugs: ["iot_electronics_tech", "aircraft_eng", "game_animator", "graphic_designer", "paralegal", "executive_chef", "music_sound_producer", "fire_rescue_officer", "early_childhood_ed"],
    socPrefixes: ["47-", "49-", "51-", "35-"],
    titleRe: /technician|mechanic|apprentice|installer|repairer|operator|carpenter|chef|baker|assistant/i,
  },
];

const NEG_REGEX =
  /\b(no|not|without|hate|dislike|avoid|never|bad at|weak at|don't like|do not like|scared of|afraid of|fear)\b|(?:不想|唔想|討厭|憎|唔鍾意|不喜歡|不要|沒有|免|非|怕見|害怕|避開|不擅長|麻麻地)/gi;
const POS_RESET_REGEX =
  /\b(love|like|enjoy|prefer|passionate|interested in|want)\b|(?:喜歡|鍾意|想做|熱愛|感興趣|想讀|偏好)/gi;

export interface ParsedFreeText {
  boosts: Map<string, number>;
  penalties: Map<string, number>;
  slugConceptsPos: Map<string, NlpLabel[]>;
  posConcepts: SemanticConcept[];
  negConcepts: SemanticConcept[];
  labelsPos: NlpLabel[];
  labelsNeg: NlpLabel[];
  riasecNudges: Record<RiasecKey, number>;
}

function cardMatchesConcept(card: CareerCard, concept: SemanticConcept): boolean {
  if (concept.slugs.includes(card.slug)) return true;
  if (concept.socPrefixes.some((p) => card.soc.startsWith(p))) return true;
  if (concept.titleRe && concept.titleRe.test(card.title_en)) return true;
  return false;
}

export function parseFreeText(rawText: string, cards?: CareerCard[]): ParsedFreeText {
  const text = (rawText || "").toLowerCase();
  const empty: ParsedFreeText = {
    boosts: new Map(),
    penalties: new Map(),
    slugConceptsPos: new Map(),
    posConcepts: [],
    negConcepts: [],
    labelsPos: [],
    labelsNeg: [],
    riasecNudges: { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 },
  };
  if (!text.trim()) return empty;

  const clauses = text
    .replace(/\b(but|however|except|though|although|without)\b/gi, "||$1 ")
    .replace(/(但是|不過|可是|除了|但|不用|不想)/g, "||$1")
    .split(/[,.;!\n\r/|。；！，、]+|\|\|/)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const clause of clauses) {
    const negPositions: number[] = [];
    const posPositions: number[] = [];
    let m: RegExpExecArray | null;
    NEG_REGEX.lastIndex = 0;
    while ((m = NEG_REGEX.exec(clause)) !== null) negPositions.push(m.index);
    POS_RESET_REGEX.lastIndex = 0;
    while ((m = POS_RESET_REGEX.exec(clause)) !== null) posPositions.push(m.index);

    for (const concept of SEMANTIC_CONCEPTS) {
      let hitIndex = -1;
      for (const term of concept.terms) {
        const isAscii = /^[a-z0-9\s-]+$/.test(term);
        if (isAscii && term.length <= 4) {
          const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
          const rm = re.exec(clause);
          if (rm) {
            hitIndex = rm.index;
            break;
          }
        } else {
          const idx = clause.indexOf(term);
          if (idx !== -1) {
            hitIndex = idx;
            break;
          }
        }
      }
      if (hitIndex === -1) continue;

      const prevNeg = negPositions.filter((p) => p <= hitIndex).pop();
      const prevPos = posPositions.filter((p) => p <= hitIndex).pop();
      const isNegated = prevNeg !== undefined && (prevPos === undefined || prevNeg > prevPos);
      const lbl: NlpLabel = { id: concept.id, en: concept.label_en, tc: concept.label_tc };

      if (isNegated) {
        if (!empty.labelsNeg.some((x) => x.id === concept.id)) {
          empty.labelsNeg.push(lbl);
          empty.negConcepts.push(concept);
        }
        for (const slug of concept.slugs) {
          empty.penalties.set(slug, Math.min(34, (empty.penalties.get(slug) || 0) + 22));
        }
      } else {
        if (!empty.labelsPos.some((x) => x.id === concept.id)) {
          empty.labelsPos.push(lbl);
          empty.posConcepts.push(concept);
        }
        for (const slug of concept.slugs) {
          empty.boosts.set(slug, Math.min(28, (empty.boosts.get(slug) || 0) + 15));
          const cur = empty.slugConceptsPos.get(slug) || [];
          if (!cur.some((x) => x.id === lbl.id)) empty.slugConceptsPos.set(slug, [...cur, lbl]);
        }
        for (const k of RIASEC_KEYS) {
          empty.riasecNudges[k] = Math.min(1.1, empty.riasecNudges[k] + (concept.riasecNudge[k] || 0));
        }
      }
    }
  }

  // Expand concept boosts & negations dynamically across all 923 O*NET occupations
  if (cards && (empty.posConcepts.length > 0 || empty.negConcepts.length > 0)) {
    for (const card of cards) {
      for (const concept of empty.negConcepts) {
        if (!concept.slugs.includes(card.slug) && cardMatchesConcept(card, concept)) {
          empty.penalties.set(card.slug, Math.min(34, (empty.penalties.get(card.slug) || 0) + 22));
        }
      }
      for (const concept of empty.posConcepts) {
        if (!concept.slugs.includes(card.slug) && cardMatchesConcept(card, concept)) {
          const lbl: NlpLabel = { id: concept.id, en: concept.label_en, tc: concept.label_tc };
          empty.boosts.set(card.slug, Math.min(24, (empty.boosts.get(card.slug) || 0) + 12));
          const cur = empty.slugConceptsPos.get(card.slug) || [];
          if (!cur.some((x) => x.id === lbl.id)) empty.slugConceptsPos.set(card.slug, [...cur, lbl]);
        }
      }
    }
  }

  return empty;
}

/**
 * Official O*NET Career Returns Profile Correlation (Lewis & Morris, Oct 2025,
 * IP_Career_Returns.pdf): Pearson product-moment correlation r across all 6
 * RIASEC dimensions, invariant to student acquiescence / elevation bias.
 */
function pearsonCorr(vA: number[], vB: number[]): number {
  let meanA = 0;
  let meanB = 0;
  for (let i = 0; i < 6; i++) {
    meanA += vA[i];
    meanB += vB[i];
  }
  meanA /= 6;
  meanB /= 6;
  let num = 0;
  let denA = 0;
  let denB = 0;
  for (let i = 0; i < 6; i++) {
    const da = vA[i] - meanA;
    const db = vB[i] - meanB;
    num += da * db;
    denA += da * da;
    denB += db * db;
  }
  const denom = Math.sqrt(denA * denB);
  if (denom < 1e-6) return 0;
  return Math.max(-1, Math.min(1, num / denom));
}

// The distance between two centred unit profiles is sqrt(2 - 2r).
// Divide by the maximum distance (2) before converting to similarity.
// A smaller response signal reduces the score, including a near-perfect
// pattern match based on very weak preferences. There is no cohort curve.
export function profileSimilarity(correlation: number, signal: number) {
  const r = Math.max(-1, Math.min(1, correlation));
  return Math.round(100 * Math.min(1, Math.max(0, signal)) * (1 - Math.sqrt((1 - r) / 2)));
}

// Display bands for this app only. They do not validate a match or confer eligibility.
export function classifyOnetFit(r: number, isFlat: boolean): OnetFitTier {
  if (isFlat) return "Explore";
  if (r >= 0.729) return "Best";
  if (r >= 0.608) return "Good";
  if (r >= 0.426) return "Okay";
  return "Explore";
}

function fitTierLabel(tier: OnetFitTier, lang: Lang): string {
  if (lang === "tc") {
    if (tier === "Best") return "高度相符";
    if (tier === "Good") return "頗為相符";
    if (tier === "Okay") return "可作參考";
    return "探索範圍";
  }
  if (tier === "Best") return "Strong interest overlap";
  if (tier === "Good") return "Similar interests";
  if (tier === "Okay") return "Possible overlap";
  return "Explore";
}

function erfApprox(x: number): number {
  const s = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t) *
      Math.exp(-ax * ax);
  return s * y;
}

const INV_SQRT2 = 1 / Math.SQRT2;
const INV_SQRT2PI = 1 / Math.sqrt(2 * Math.PI);

function phiCdf(x: number): number {
  return 0.5 * (1 + erfApprox(x * INV_SQRT2));
}

function phiPdf(x: number): number {
  return Math.exp(-0.5 * x * x) * INV_SQRT2PI;
}

export function getDuelPairId(a: RiasecKey, b: RiasecKey, prefix = "duel"): string {
  return a < b ? `${prefix}_${a}_${b}` : `${prefix}_${b}_${a}`;
}

/**
 * MAP Bayesian Thurstonian Fusion (Likert Gaussian likelihood + Probit Pairwise likelihood).
 * Mathematically invariant to constant elevation shifts on Likert ratings because
 * likertCentered is mean-centered before optimization and pairwise comparisons depend only
 * on differences (theta_a - theta_b). Runs in < 0.1ms client-side.
 */
export function mapThurstonianFusion(
  likertCentered: number[],
  likertPrec: number,
  duels: Array<[number, number, 1 | 0, number]>,
  priorPrec = 0.22
): number[] {
  const th = likertCentered.slice();
  const lr = 0.14;
  for (let it = 0; it < 35; it++) {
    const g = [0, 0, 0, 0, 0, 0];
    for (let d = 0; d < 6; d++) {
      g[d] -= priorPrec * th[d] + likertPrec * (th[d] - likertCentered[d]);
    }
    for (let k = 0; k < duels.length; k++) {
      const [a, b, winA, slope] = duels[k];
      const sgn = winA === 1 ? 1 : -1;
      const eta = sgn * slope * (th[a] - th[b]);
      const p = Math.max(1e-7, phiCdf(eta));
      const step = sgn * slope * (phiPdf(eta) / p);
      g[a] += step;
      g[b] -= step;
    }
    let mean = 0;
    for (let d = 0; d < 6; d++) {
      th[d] += lr * g[d];
      mean += th[d];
    }
    mean /= 6;
    for (let d = 0; d < 6; d++) th[d] -= mean;
  }
  return th;
}

/**
 * Start with two pairs from the leading activities, then add up to three
 * more where the activity ratings are close.
 */
export function computeAdaptiveDuels(
  mode: QuizMode,
  riasecAnswers: Record<string, number>
): DuelPairSpec[] {
  const activeItems = getActiveQuizItems(mode);
  const maxRaw = (activeItems.length / 6) * 4;
  const rawDim: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  for (const sp of activeItems) {
    const raw = riasecAnswers[sp.id];
    const clean = typeof raw === "number" && Number.isFinite(raw) ? Math.max(0, Math.min(4, raw)) : 2;
    rawDim[sp.dim] += clean;
  }
  const order = RIASEC_KEYS.slice().sort((a, b) => rawDim[b] - rawDim[a]);
  const gapThresh = Math.max(3, Math.round(maxRaw * 0.25)); // Only used for an installed 30-question adaptation.

  const candidates: Array<{ a: RiasecKey; b: RiasecKey; reason: DuelPairSpec["reason"] }> = [
    { a: order[0], b: order[1], reason: "top12" },
    { a: order[1], b: order[2], reason: "top23" },
    { a: order[2], b: order[3], reason: "top34" },
    { a: order[0], b: order[2], reason: "cross" },
    { a: order[1], b: order[3], reason: "cross" },
  ];

  const out: DuelPairSpec[] = [];
  const usedTraitCount: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const seenIds = new Set<string>();

  for (const c of candidates) {
    if (out.length >= 5) break;
    const id = getDuelPairId(c.a, c.b, "duel");
    if (seenIds.has(id)) continue;
    const gap = Math.abs(rawDim[c.a] - rawDim[c.b]);
    // Always include at least 2 top confirmation duels unless > gapThresh AND already have 2
    if (gap <= gapThresh || out.length < 2) {
      seenIds.add(id);
      const scenIdx = Math.max(usedTraitCount[c.a], usedTraitCount[c.b]) % 3;
      usedTraitCount[c.a]++;
      usedTraitCount[c.b]++;
      // Alternate the side of the higher-rated activity. Store the choice by
      // dimension, so revisiting a round never changes its meaning.
      const [a, b] = out.length % 2 === 0 ? [c.a, c.b] : [c.b, c.a];
      out.push({ id, a, b, reason: c.reason, scenarioIdx: scenIdx });
    }
  }
  return out;
}

function pickArchetypeFromOrder(rankedKeys: RiasecKey[]) {
  const first = rankedKeys[0];
  const second = rankedKeys[1];
  const code2 = first + second;
  const pair = PAIR_TITLES[code2];
  const base1 = ARCHETYPES[first];
  const base2 = ARCHETYPES[second];
  return {
    topCode: rankedKeys.slice(0, 3).join(""),
    primary: first,
    secondary: second,
    title_en: pair ? pair.en : base1.en,
    title_tc: pair ? pair.tc : base1.tc,
    summary_en: `${base1.desc_en} Balanced with ${second} strengths: ${base2.en}.`,
    summary_tc: `${base1.desc_tc} 同時具備 ${second} 型特質（${base2.tc}）。`,
  };
}

export function analyzeStudent(data: CareerDataset, rawInput: Partial<QuizInput>): AIAnalysisResult {
  const cards = data.cards || [];
  const mode: QuizMode = hasMiniIp && rawInput.mode === "minip30" ? "minip30" : "hybrid";
  const activeItems = getActiveQuizItems(mode);
  const hybrid = mode === "hybrid" ? choiceProfile(rawInput) : undefined;
  const itemsPerScale = activeItems.length / 6;
  const maxRawScale = itemsPerScale * 4;

  const form = rawInput.form || "s45";
  const postSchool = pastSchool(form);
  const track = postSchool ? "unsure" : rawInput.track || "unsure";
  const electives = !postSchool && Array.isArray(rawInput.electives) ? rawInput.electives : [];
  const areas = postSchool ? skillAreas.filter(a => rawInput.skillFocus?.includes(a.id)) : [];
  const selectedSkills = areas.map(area => area.id);
  const answers = rawInput.riasecAnswers || {};
  const duelAnswers = hybrid ? {} : rawInput.duelAnswers || {};
  const activeDuels = new Set(hybrid ? [] : computeAdaptiveDuels(mode, answers).map(d => d.id));
  const strengthTraits: RiasecKey[] = Array.isArray(rawInput.strengthTraits)
    ? rawInput.strengthTraits.filter((k): k is RiasecKey => RIASEC_KEYS.includes(k))
    : [];
  const strengthSet = new Set<RiasecKey>(strengthTraits);
  const slidersRaw = rawInput.sliders || {
    handsDigital: 50,
    soloPeople: 50,
    structCreative: 50,
    fastAcademic: 50,
  };
  const freeText = rawInput.freeText || "";

  const nlp = parseFreeText(freeText, cards);
  const rawDim: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const driversEnMap: Record<RiasecKey, string[]> = { R: [], I: [], A: [], S: [], E: [], C: [] };
  const driversTcMap: Record<RiasecKey, string[]> = { R: [], I: [], A: [], S: [], E: [], C: [] };

  for (const sp of activeItems) {
    const rawVal = answers[sp.id];
    const cleanVal =
      typeof rawVal === "number" && Number.isFinite(rawVal)
        ? Math.max(0, Math.min(4, rawVal))
        : 2;
    rawDim[sp.dim] += cleanVal;
    if (cleanVal >= 3) {
      driversEnMap[sp.dim].push(sp.facet_en);
      driversTcMap[sp.dim].push(sp.facet_tc);
    }
  }

  // Parse pairwise duel outcomes (Stage 2 adaptive duels + Stage 3 Code-Lock verification duels)
  const duelWinsCount: Record<RiasecKey, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
  const parsedDuels: Array<[number, number, 1 | 0, number]> = [];
  const verifiedPairIds = new Set<string>();
  let duelsCompleted = hybrid?.evidence.directional ?? 0;

  for (const [key, winner] of Object.entries(duelAnswers)) {
    const m = /^(duel|verify)_([RIASEC])_([RIASEC])$/.exec(key);
    if (!m) continue;
    const prefix = m[1];
    if (prefix === "duel" && !activeDuels.has(key)) continue;
    const kA = m[2] as RiasecKey;
    const kB = m[3] as RiasecKey;
    if (prefix === "verify") verifiedPairIds.add(getDuelPairId(kA, kB, "verify"));
    if (winner === kA || winner === kB) {
      duelsCompleted++;
      duelWinsCount[winner]++;
      const idxA = RIASEC_KEYS.indexOf(kA);
      const idxB = RIASEC_KEYS.indexOf(kB);
      const slope = prefix === "verify" ? 1.45 : 1.35;
      parsedDuels.push([idxA, idxB, winner === kA ? 1 : 0, slope]);
    }
  }

  // Pure Likert profile differentiation & elevation (Rules 7 & 8 of IP_Career_Returns.pdf)
  const pureVals = RIASEC_KEYS.map((k) => rawDim[k]);
  const pureMean = pureVals.reduce((a, b) => a + b, 0) / 6;
  const pureSd = Math.sqrt(
    pureVals.reduce((acc, v) => acc + (v - pureMean) * (v - pureMean), 0) / 6
  );
  const normDiff = hybrid?.spread ?? pureSd / maxRawScale;
  const normElev = pureMean / maxRawScale;

  // Apply gentle free-text semantic nudges scaled to active test range
  const nudgeScale = hybrid ? 0 : maxRawScale / 12;
  const likertWithNudge = RIASEC_KEYS.map(
    (k) => rawDim[k] + (nlp.riasecNudges[k] || 0) * nudgeScale
  );
  const lnMean = likertWithNudge.reduce((a, b) => a + b, 0) / 6;
  const lnSd = Math.sqrt(
    likertWithNudge.reduce((acc, v) => acc + (v - lnMean) * (v - lnMean), 0) / 6
  );

  // The legacy 30-item adaptation has its own scoring path. The original
  // HK activity uses an uncalibrated, auditable preference index.
  const likertZ = likertWithNudge.map(v => (v - lnMean) / 4);
  const posteriorVec = hybrid?.vector ?? (parsedDuels.length
    ? mapThurstonianFusion(likertZ, 2.2, parsedDuels, 0.22)
    : likertZ);

  const postMean = posteriorVec.reduce((a, b) => a + b, 0) / 6;
  const postSd = Math.sqrt(
    posteriorVec.reduce((acc, v) => acc + (v - postMean) * (v - postMean), 0) / 6
  );

  const isFlatProfile = hybrid ? !!hybrid.evidence.reason :
    (parsedDuels.length === 0 ? lnSd < 0.05 : postSd < 0.04);
  const stuVec = hybrid?.matchVector ?? (parsedDuels.length > 0 ? posteriorVec : likertWithNudge);

  const studentRiasecNorm = {} as Record<RiasecKey, number>;
  const rawRiasec = {} as Record<RiasecKey, number>;
  for (let i = 0; i < 6; i++) {
    const k = RIASEC_KEYS[i];
    rawRiasec[k] = Number(rawDim[k].toFixed(1));
    if (hybrid) {
      studentRiasecNorm[k] = isFlatProfile ? 50 : Math.round(precise(50 + 50 * hybrid.scores[k]));
    } else if (parsedDuels.length > 0) {
      // Anchor around student's actual Likert elevation while reflecting Bayesian posterior spacing
      const basePct = (pureMean / maxRawScale) * 100;
      const adjusted = basePct + posteriorVec[i] * 24;
      studentRiasecNorm[k] = Math.round(Math.min(99, Math.max(8, adjusted)));
    } else {
      studentRiasecNorm[k] = Math.round(
        Math.min(100, Math.max(0, (likertWithNudge[i] / maxRawScale) * 100))
      );
    }
  }

  // Stable order for layout. Near ties are described explicitly in the report.
  const rankedIdx = isFlatProfile ? [0,1,2,3,4,5] : [0, 1, 2, 3, 4, 5].sort(
    (a, b) => posteriorVec[b] - posteriorVec[a] || likertWithNudge[b] - likertWithNudge[a]
  );
  const rankedKeys = rankedIdx.map((i) => RIASEC_KEYS[i]);

  // Build transparent TraitBreakdown (#1..#6) explaining WHY each letter landed where it did
  const traitBreakdown: TraitBreakdown[] = rankedIdx.map((dimIdx, rankPos) => {
    const k = RIASEC_KEYS[dimIdx];
    const nextPost = rankPos < 5 ? posteriorVec[rankedIdx[rankPos + 1]] : posteriorVec[dimIdx] - 1;
    const prevPost = rankPos > 0 ? posteriorVec[rankedIdx[rankPos - 1]] : posteriorVec[dimIdx] + 1;
    const minMargin = Math.min(Math.abs(posteriorVec[dimIdx] - nextPost), Math.abs(prevPost - posteriorVec[dimIdx]));
    const confidence: TraitBreakdown["confidence"] = isFlatProfile || (hybrid && closeInterests(minMargin,0))
      ? "close"
      : hybrid ? "strong"
      : minMargin >= 0.45
      ? "locked"
      : minMargin >= 0.22
      ? "strong"
      : "close";
    return {
      key: k,
      rank: rankPos + 1,
      rawScore: rawRiasec[k],
      maxRaw: maxRawScale,
      pct: studentRiasecNorm[k],
      posterior: Number(posteriorVec[dimIdx].toFixed(3)),
      confidence,
      driversEn: driversEnMap[k],
      driversTc: driversTcMap[k],
      duelWins: hybrid?.evidence.areas[k].selected ?? duelWinsCount[k],
      isStrength: strengthSet.has(k),
    };
  });

  // Holland Rule-of-8 Runner-Up Detection: surface 1-tap visual Code-Lock check if #1/#2 or #3/#4 is close!
  let closeRunnerUp: CloseRunnerUp | null = null;
  if (!hybrid && !isFlatProfile) {
    const checkPairs: Array<[number, number, number]> = [
      [0, 1, 0.45],
      [2, 3, 0.40],
      [1, 2, 0.35],
    ];
    for (const [rA, rB, thresh] of checkPairs) {
      const kA = rankedKeys[rA];
      const kB = rankedKeys[rB];
      const vId = getDuelPairId(kA, kB, "verify");
      if (verifiedPairIds.has(vId)) continue;
      const margin = Math.abs(posteriorVec[rankedIdx[rA]] - posteriorVec[rankedIdx[rB]]);
      if (margin < thresh) {
        closeRunnerUp = {
          id: vId,
          letterA: kA,
          letterB: kB,
          rankA: rA + 1,
          rankB: rB + 1,
          margin: Number(margin.toFixed(3)),
        };
        break;
      }
    }
  }

  const stuStyle = [
    (slidersRaw.handsDigital ?? 50) / 100,
    (slidersRaw.soloPeople ?? 50) / 100,
    (slidersRaw.structCreative ?? 50) / 100,
    (slidersRaw.fastAcademic ?? 50) / 100,
  ];

  const archetype = pickArchetypeFromOrder(rankedKeys);
  if (hybrid && !isFlatProfile) {
    // Keep near-ties at the boundary visible as a group of interests. No
    // alphabetical tie-break should turn into an apparent third preference.
    const cutoff = Math.max(51, traitBreakdown[2].pct - 2);
    archetype.topCode = traitBreakdown.filter(t => t.pct >= cutoff).map(t => t.key).join("") || rankedKeys[0];
  }
  if (isFlatProfile) {
    archetype.topCode = "";
    archetype.title_en = "Open to exploration";
    archetype.title_tc = "自由探索";
    archetype.summary_en = "There is no clear order yet.";
    archetype.summary_tc = "興趣方向尚未分明。";
  }
  const electiveMap = new Map(data.electives.map((e) => [e.id, e]));

  let bestFitCount = 0;
  let goodFitCount = 0;
  let okayFitCount = 0;

  const scored: ScoredCareer[] = cards.map((card) => {
    const cardVec = RIASEC_KEYS.map((k) => Number(card.riasec[k]) || 1);
    const rVal = isFlatProfile ? 0 : pearsonCorr(stuVec, cardVec);
    const overlap = rVal * (hybrid?.signal ?? 1);
    const fitTier = classifyOnetFit(overlap, isFlatProfile);
    if (fitTier === "Best") bestFitCount++;
    else if (fitTier === "Good") goodFitCount++;
    else if (fitTier === "Okay") okayFitCount++;

    // The six interest scores are the only component present on every card.
    const riasecPct = isFlatProfile ? 0 : profileSimilarity(rVal, hybrid?.signal ?? 1);
    const matchedElec = electives.filter(id => card.dse.includes(id));
    const electivePct = postSchool || form === "s13" || !electives.length || !card.dse.length
      ? null : Math.round(100 * matchedElec.length / Math.min(electives.length, card.dse.length));
    const skillPct = postSchool ? skillFit(card, selectedSkills).pct : null;
    // Unset / centre position means no preference. O*NET activity importance and
    // contact frequency have a 1–5 scale. No education level is inferred.
    const distances = card.style.flatMap((v, idx) => v === null || stuStyle[idx] === .5
      ? [] : [Math.abs((v - 1) / 4 - stuStyle[idx])]);
    const styleFitPct = distances.length
      ? Math.round(precise(100 * (1 - distances.reduce((a,b) => a+b, 0) / distances.length))) : null;

    let nlpDelta = (nlp.boosts.get(card.slug) || 0) - (nlp.penalties.get(card.slug) || 0);
    if (!hybrid && freeText.trim()) {
      const cleanQ = freeText.toLowerCase();
      for (const t of card.tags) {
        if (t.length >= 2 && cleanQ.includes(t.toLowerCase())) {
          if ((nlp.penalties.get(card.slug) || 0) === 0) nlpDelta += 3;
          break;
        }
      }
    }

    // A small editorial adjustment for self-identified strengths.
    let competenceTag: ScoredCareer["competenceTag"] = null;
    let competenceBoost = 0;
    if (!hybrid && strengthSet.size > 0 && !isFlatProfile) {
      const cTop2 = card.riasec_top3.slice(0, 2).split("") as RiasecKey[];
      if (cTop2.some((k) => strengthSet.has(k))) {
        competenceTag = "sweet_spot";
        competenceBoost = 3;
      } else {
        competenceTag = "growth_path";
      }
    }

    // Redistribute missing components. No sector forecast, pay, grade, credential,
    // HK comparison or AI label may affect someone's preference score.
    const contextPct = skillPct ?? electivePct;
    const weights = 70 + (styleFitPct == null ? 0 : 15) + (contextPct == null ? 0 : 15);
    const base = Math.round((riasecPct * 70 + (styleFitPct ?? 0) * 15 + (contextPct ?? 0) * 15) / weights);
    const notePoints = hybrid ? 0 : Math.round(nlpDelta >= 0 ? Math.min(13, nlpDelta * 0.45) : Math.max(-28, nlpDelta * 0.85));
    const totalPct = isFlatProfile ? 0 : Math.max(0, Math.min(100, base + competenceBoost + notePoints));
    const adjustment = isFlatProfile ? 0 : totalPct - base;

    const penaltyHit = !hybrid && (nlp.penalties.get(card.slug) || 0) > 0;
    const boostHit = !hybrid && (nlp.boosts.get(card.slug) || 0) > 0;
    const rStr = rVal.toFixed(2);

    const whyEn = penaltyHit
      ? "Lowered because you noted topics to avoid in your free-text note."
      : isFlatProfile
      ? "There is no reliable ranking yet. Treat this as an idea to try."
      : `${fitTierLabel(fitTier, "en")} (r=${rStr}) with your ${archetype.topCode} profile${boostHit ? " + typed interests" : ""}.`;
    const whyTc = penaltyHit
      ? "由於你在補充想法中明確表示想避開相關元素，系統已自動調低此配對。"
      : isFlatProfile
      ? "你的興趣尚未分明，這個職業可作探索起點。"
      : `${fitTierLabel(fitTier, "tc")}（r=${rStr}），吻合你的 ${archetype.topCode} 特質${boostHit ? "並配合關鍵詞" : ""}。`;

    const watchEn = card.hk.family
      ? "Use the Hong Kong references in Details to check the tasks, pay basis and entry route."
      : "No local comparison was assigned. Check whether there is a similar role in Hong Kong.";
    const watchTc = card.hk.family
      ? "請參閱詳情內的香港資料，核對職責、支薪方式及入職途徑。"
      : "本卡未配對香港職業組別。可查閱本地是否有類似職位。";
    const nextEn = careerStep(card, form, selectedSkills, "en");
    const nextTc = careerStep(card, form, selectedSkills, "tc");

    return {
      card,
      rank: 0,
      totalPct,
      pearsonR: hybrid ? precise(rVal) : Number(rVal.toFixed(3)),
      fitTier,
      penalized: penaltyHit,
      competenceTag,
      breakdown: {
        riasecPct,
        electivePct,
        skillPct,
        styleNlpPct: styleFitPct,
        adjustment,
      },
      aiNotes: { whyEn, whyTc, watchEn, watchTc, nextEn, nextTc },
    };
  });

  if (isFlatProfile) {
    // Interleave the six families for browsing. The array position is only a
    // virtualisation key, never a rank on any unscored display.
    // Pick the first example in each group from a different sector. Leaving
    // these in data-file order would start with three healthcare occupations.
    const examples = ["bakers","zoologists_wildlife_biologists","game_animator","physiotherapist","event_producer","archivists"];
    const groups = RIASEC_KEYS.map((k,i) => {
      const group = scored.filter(m => m.card.riasec_top3.startsWith(k));
      const starter = group.findIndex(m => m.card.slug === examples[i]);
      if (starter>0) group.unshift(...group.splice(starter,1));
      return group;
    });
    const browse: ScoredCareer[] = [];
    for (let i = 0; i < Math.max(...groups.map(g => g.length)); i++) {
      for (const group of groups) if (group[i]) browse.push(group[i]);
    }
    scored.splice(0, scored.length, ...browse);
  } else {
    scored.sort((a, b) => b.totalPct - a.totalPct ||
      b.pearsonR - a.pearsonR || b.breakdown.riasecPct - a.breakdown.riasecPct);
  }
  scored.forEach((match, index) => { match.rank = index + 1; });
  const topMatches = scored.slice(0, 6);
  const topSlugs = new Set(topMatches.map((m) => m.card.slug));

  const primaryGroup = scored[0]?.card.soc_group;
  const wildcard = scored.find(m => !topSlugs.has(m.card.slug) && !m.penalized &&
    m.card.soc_group !== primaryGroup) || scored[6] || scored[0];

  const close = hybrid?.close ?? (normDiff < 0.11 && duelsCompleted < 2);
  const validityStatus = isFlatProfile ? "flat" : close ? "low_diff" : "valid";
  const validityEn = isFlatProfile ? "Explore a mix of careers without a ranking." :
    close ? "Your leading interests are close. Compare the activities behind them." :
    "These suggestions reflect your preferences in this activity.";
  const validityTc = isFlatProfile ? "先探索不同的職業，這次不作排名。" :
    close ? "你最感興趣的幾個方向相近，可以比較一下相關活動。" : "建議根據你在這次活動的選擇得出。";

  const validity: ProfileValidity = {
    status: validityStatus,
    differentiation: Number(normDiff.toFixed(3)),
    elevation: Number(normElev.toFixed(3)),
    bestFitCount,
    goodFitCount,
    okayFitCount,
    note_en: validityEn,
    note_tc: validityTc,
  };

  const selectedElecEn =
    electives.map((id) => electiveMap.get(id)?.en || id).join(", ") || "Not decided yet";
  const externalPrompt = [
    postSchool
      ? form === "university" ? "I am a university student in Hong Kong." : "I am an adult exploring career options in Hong Kong."
      : `I am a Hong Kong secondary student (${stages[form].en}). My preferred route is ${track}.`,
    postSchool
      ? areas.length ? `Skills I want to use include ${areas.map(area => area.en).join(", ")}.` : ""
      : `My HKDSE electives are ${selectedElecEn}.`,
    isFlatProfile ? "I have no clear ranking yet. Suggest a mix of careers and activities to try." :
      `My leading interests in the ${hollandCode.en} framework are ${archetype.topCode.split("").join(", ")}. My relative interest scores are ${RIASEC_KEYS.map(k => k + " " + studentRiasecNorm[k] + "/100").join(", ")}.`,
    strengthTraits.length ? `Self-rated strengths: ${strengthTraits.join(", ")}.` : "",
    nlp.labelsPos.length ? `Topics I like include ${nlp.labelsPos.map(x => x.en).join(", ")}.` : "",
    nlp.labelsNeg.length ? `I prefer to avoid ${nlp.labelsNeg.map(x => x.en).join(", ")}.` : "",
    `Career ideas from this app include ${topMatches
      .slice(0, 4)
      .map((m) => isFlatProfile ? m.card.title_en : `${m.card.title_en} (${m.totalPct}% exploration score)`)
      .join(", ")}.`,
    "Treat matches as discussion prompts. Do not infer Hong Kong pay, demand, admissions, legal requirements, credentials or suitability from these results. State when evidence is missing.",
    form === "university" ? "Suggest internships and one course project to test these interests in Hong Kong."
      : form === "adult" ? "Help me identify transferable skills and plan a low-risk career experiment in Hong Kong."
      : "Suggest realistic Hong Kong school projects and study pathways for my year group.",
  ]
    .filter(Boolean)
    .join("\n");

  const bySlug: Record<string, ScoredCareer> = {};
  for (const item of scored) bySlug[item.card.slug] = item;

  return {
    quizMode: mode,
    evidence: hybrid?.evidence,
    showMatches: !isFlatProfile,
    itemCount: activeItems.length,
    duelsCompleted,
    studentRiasec: studentRiasecNorm,
    rawRiasec,
    maxRawScale,
    traitBreakdown,
    closeRunnerUp,
    strengthTraits,
    validity,
    archetype,
    detectedInterests: nlp.labelsPos,
    detectedAvoidances: nlp.labelsNeg,
    topMatches,
    wildcard,
    allScored: scored,
    bySlug,
    externalPrompt,
  };
}

/**
 * Job search across the full deck
 * understands both natural interests AND negations ("without biology", "不想見血").
 */
export function conversationalSearch(
  data: CareerDataset,
  rawQuery: string
): ConversationalSearchResult {
  const q = rawQuery.trim().toLowerCase();
  // Printed card numbers and occupation identifiers are exact lookups.
  const id = q.match(/^(?:hkhc[.·\s#-]*|#)?(\d{1,3})(?:\s*\/\s*923)?$/i)?.[1];
  if (id || /^\d{2}-\d{4}(?:\.\d\d)?$/.test(q)) {
    const cards = data.cards.filter(c => id ? c.id === Number(id) : c.soc.startsWith(q));
    return {
      hits: cards.map(card => ({ card, score: 100, matchedLabels: [], excludedByNegation: false })),
      positives: [], negations: [],
    };
  }
  if (!q) {
    return {
      hits: data.cards.map((card) => ({
        card,
        score: 0,
        matchedLabels: [],
        excludedByNegation: false,
      })),
      positives: [],
      negations: [],
    };
  }

  const nlp = parseFreeText(rawQuery, data.cards);
  const posTerms = nlp.labelsPos.length > 0 || nlp.labelsNeg.length > 0;
  // Extract remaining non-negated raw tokens for direct title/skill matching
  const rawWords = q
    .replace(/(no|not|without|hate|avoid|不想|唔想|討厭|不要|沒有|避開)\s*[\w\u4e00-\u9fff]+/gi, " ")
    .split(/[\s,.;/|，。、]+/)
    .filter((w) => w.length >= 2);

  const hits: ConversationalSearchHit[] = [];
  for (const card of data.cards) {
    const penalty = nlp.penalties.get(card.slug) || 0;
    const boost = nlp.boosts.get(card.slug) || 0;
    const { family, group, monthly, daily, job, post, count, workplace, survey, guides, rank, profile, dictionary } = hkFacts(card);
    const hay = [
      card.title_en,
      card.title_tc,
      card.onet_title,
      card.soc,
      card.hook_en,
      card.hook_tc,
      family?.en, family?.tc, group?.en, group?.tc,
      monthly?.en, monthly?.tc, daily?.en, daily?.tc,
      job?.en, job?.tc, post?.en, post?.tc, post?.deptEn, post?.deptTc,
      workplace?.en, workplace?.tc, survey?.en, survey?.tc, count?.en, count?.tc,
      ...(guides ?? []).flatMap(g => [g.en, g.tc]),
      rank?.en, rank?.tc, profile?.en, profile?.tc, dictionary?.en, dictionary?.tc,
      card.hk.family,
      card.hk.post,
      ...card.tags,
      ...[...card.skills, ...card.tskills].flatMap((s) => [s.name, skillLabel(s.name, true)]),
    ]
      .join(" ")
      .toLowerCase();

    const titles = [card.title_en, card.title_tc, card.onet_title].map(t => t.toLowerCase());
    let lexScore = titles.includes(q) ? 150 : titles.some(t => t.includes(q)) ? 44 : 0;
    if (hay.includes(q)) lexScore += 32;
    for (const w of rawWords) {
      if (hay.includes(w)) lexScore += 12;
    }

    const total = boost * 1.5 + lexScore - penalty * 2.2;
    const excluded = penalty > 0;

    // Keep card if query matches directly, matches semantic boost, OR if user typed pure negation constraint
    if (excluded) continue;
    if (total > 0 || (!posTerms && hay.includes(q)) || (nlp.labelsPos.length === 0 && nlp.labelsNeg.length > 0)) {
      hits.push({
        card,
        score: total,
        matchedLabels: nlp.slugConceptsPos.get(card.slug) || [],
        excludedByNegation: false,
      });
    }
  }

  hits.sort((a, b) => b.score - a.score || a.card.id - b.card.id);
  return {
    hits,
    positives: nlp.labelsPos,
    negations: nlp.labelsNeg,
  };
}

export type OfflineAdvisorTopic = "compare" | "portfolio" | "backup" | "aiproof" | "custom";

// Only explicit IDs and complete titles count as references. Isolated numbers in
// a sentence can be ages, grades or pay figures. Prefer the longer matching title.
function careersInQuestion(query: string, cards: CareerCard[]) {
  const found: {start:number;end:number;card:CareerCard}[] = [];
  for (const m of query.matchAll(/(?:hkhc[ .·#–-]*|卡號\s*|#|^\s*)(\d{1,3})(?!\d)/ig)) {
    if (/^\d/.test(m[0]) && query !== m[0]) continue;
    const card = cards.find(c => c.id === Number(m[1]));
    if (card) found.push({start:m.index, end:m.index + m[0].length, card});
  }
  for (const card of cards) {
    for (const title of [card.title_tc, card.title_en.toLowerCase()]) {
      const start = query.indexOf(title);
      if (start < 0 || title.length < 2) continue;
      const end = start + title.length;
      if (/[a-z]/.test(title[0]) && /[a-z]/.test(query[start - 1] ?? "")) continue;
      if (/[a-z]/.test(title.at(-1) ?? "") && /[a-z]/.test(query[end] ?? "")) continue;
      found.push({start, end, card});
    }
  }
  found.sort((a,b)=> a.start-b.start || b.end-a.end);
  const refs: CareerCard[] = [];
  let last = -1;
  for (const item of found) {
    if (item.start < last || refs.includes(item.card)) continue;
    refs.push(item.card);
    if (refs.length === 3) break;
    last = item.end;
  }
  return refs;
}

export function generateLocalAdvisorReply(
  lang: Lang,
  topic: OfflineAdvisorTopic,
  opts: {
    quiz?: QuizInput;
    aiResult: AIAnalysisResult | null;
    focusCard: CareerCard | null;
    compareCards: CareerCard[];
    cards?: CareerCard[];
    customQuestion?: string;
  }
): string {
  const { focusCard, compareCards, customQuestion } = opts;
  const tc = lang === "tc";
  const form = opts.quiz?.form ?? "s45";
  const q = customQuestion?.toLowerCase().trim() || "";
  const targets = focusCard ? [focusCard] : compareCards.length > 0 ? compareCards :
    topic === "custom" ? careersInQuestion(q, opts.cards ?? []) : [];
  const showMarket = topic === "custom" && /salary|\bpay\b|income|wage|\bearn|酬|薪|收入|工資|月入/.test(q);
  if (!targets.length) {
    const say = ui(lang);
    if (topic === "aiproof" || /\bai\b|人工智能|取代/.test(q)) return say("generalTools");
    if (topic === "custom") {
      if (showMarket) return say("generalPay");
      if (/design|draw|illustrat|paint|sketch|畫|插圖|設計|美術/.test(q)) return say("generalCreative");
      if (/code|coding|tech|data|math|program|number|電腦|數學|數據|編程|程式|科技/.test(q)) return say("generalData");
      if (/help|teach|volunteer|caring|照顧|助人|幫人|教學|幫助|義工/.test(q)) return say("generalHelping");
      if (/craft|repair|engineer|hands.on|build|維修|動手|製作|工程/.test(q)) return say("generalMaking");
      if (/career change|change career|轉行|轉職|轉工/.test(q)) return say("generalAdult");
    }
    if (form === "adult") return say("generalAdult");
    if (form === "university") return say("generalUni");
    return say(topic === "portfolio" ? "generalTry" : topic === "backup" ? "generalStudy" : "generalStart");
  }
  const chosen = opts.quiz?.skillFocus ?? [];
  const comparing = targets.length > 1 && (topic === "compare" || topic === "custom");
  const replies = targets.map(card => {
    const title = tc ? card.title_tc : card.title_en;
    const task = tc ? card.hook_tc : card.hook_en;
    const skills = skillNames(card, chosen, tc).slice(0, 2);
    const step = careerStep(card, form, chosen, lang);
    const line = skills.length
      ? (tc ? "美國 O*NET 技能參考 · " : "US O*NET skills · ") + skills.join(tc ? "、" : ", ")
      : (tc ? "未有可用的技能評分。" : "Skill ratings unavailable.");
    if (showMarket) {
      return [title, task, marketNote(card, lang), line,
        tc ? "請在詳情查閱原表及統計範圍。" : "Open Details for the source tables and coverage."].join("\n");
    }
    if (comparing) return [title, task, skills.length ? ui(lang)("shortSkills") + " · " + skills.join(tc ? "、" : ", ") : line].join("\n");
    if (topic === "aiproof") return [title, task, tc
      ? "目前沒有這個職位的香港 AI 取代風險評分。想想哪個步驟適合用工具輔助，哪些決定要由人負責？"
      : "No Hong Kong AI replacement rating is available here. Which step could a tool help with, and which decisions should a person check?"].join("\n");
    if (topic === "backup") return [title, line, pastSchool(form)
      ? tc ? "找兩則本地招聘廣告，核對經驗要求和可轉移技能。" : "Compare two local job ads for experience requirements and skills you can bring."
      : tc ? "查閱院校的最新課程及收生資料，分別找出一條學術及一條實務路線。" : "Check current course pages for an academic and a practical route. Compare their entry requirements."].join("\n");
    return [title, task, line, step].join("\n");
  });
  if (comparing && !showMarket) replies.push(ui(lang)("compareReflection"));
  return replies.join("\n\n");
}
