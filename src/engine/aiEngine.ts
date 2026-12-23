import type {
  AIAnalysisResult,
  CareerCard,
  CareerDataset,
  CloseRunnerUp,
  ConversationalSearchHit,
  ConversationalSearchResult,
  DetailedCard,
  DuelPairSpec,
  Lang,
  NlpLabel,
  OnetFitTier,
  ProfileValidity,
  QuizInput,
  QuizMode,
  RiasecKey,
  ScoredCareer,
  SearchableCard,
  TraitBreakdown,
} from "../types/career.ts";

export const RIASEC_KEYS: RiasecKey[] = ["R", "I", "A", "S", "E", "C"];

export interface QuizSpark {
  id: string;
  dim: RiasecKey;
  facet_en: string;
  facet_tc: string;
  en: string;
  tc: string;
}

export interface DuelScenario {
  artKey: string;
  title_en: string;
  title_tc: string;
  hook_en: string;
  hook_tc: string;
}

/**
 * 18 Modern Hong Kong Tri-Facet RIASEC Items (3 distinct basic-interest sub-facets
 * per Holland domain, aligned with CABIN-NET / SETPOINT Su et al. 2019, 2025):
 * - Eliminates wet-lab-only Investigative skew (covers Code/Math/AI + Science + Analysis)
 * - Eliminates Conventional<->Realistic software-install cross-loading (German O*NET CFA 2023)
 * - Arranged in 3 rotating R-I-A-S-E-C blocks (6 items/screen) for zero order bias.
 */
export const HK_TRIFACET_18_ITEMS: QuizSpark[] = [
  // Block 1 (Items 1-6)
  {
    id: "hk_r1",
    dim: "R",
    facet_en: "Tech & Hardware",
    facet_tc: "機械與硬件",
    en: "Build, wire, or troubleshoot drones, robotics, or smart gadgets",
    tc: "組裝、接線或調試無人機、機械人或智能硬件",
  },
  {
    id: "hk_i1",
    dim: "I",
    facet_en: "Code, Math & AI",
    facet_tc: "編程數理與 AI",
    en: "Crack logic puzzles, write code, or train AI models to spot patterns",
    tc: "破解邏輯謎題、寫程式或訓練 AI 模型找出數據規律",
  },
  {
    id: "hk_a1",
    dim: "A",
    facet_en: "Visual & UX Design",
    facet_tc: "視覺與介面設計",
    en: "Design sleek app interfaces, brand graphics, posters, or spaces",
    tc: "設計流暢的 App 介面、品牌視覺、海報或建築空間",
  },
  {
    id: "hk_s1",
    dim: "S",
    facet_en: "Empathy & Guidance",
    facet_tc: "同理輔導與陪伴",
    en: "Listen deeply and help friends or youth navigate stress and choices",
    tc: "細心聆聽並輔導朋友或青少年面對壓力與人生選擇",
  },
  {
    id: "hk_e1",
    dim: "E",
    facet_en: "Venture & Pitching",
    facet_tc: "創業與商業提案",
    en: "Launch a startup idea, pitch to judges, or turn trends into a business",
    tc: "構思初創點子、向評審簡報或把潮流變成真實生意",
  },
  {
    id: "hk_c1",
    dim: "C",
    facet_en: "Finance & Numbers",
    facet_tc: "財務與精密核算",
    en: "Track budgets, audit financial figures, or build clean spreadsheets",
    tc: "管理預算、核對財務數字或建立清晰無誤的數據報表",
  },

  // Block 2 (Items 7-12)
  {
    id: "hk_r2",
    dim: "R",
    facet_en: "Built World & Field",
    facet_tc: "工程與實地考察",
    en: "Inspect bridges, buildings, aircraft, or green energy sites outdoors",
    tc: "實地考察橋樑、大廈結構、飛機工程或再生能源設施",
  },
  {
    id: "hk_i2",
    dim: "I",
    facet_en: "Science & Lab",
    facet_tc: "科學與實驗探索",
    en: "Run medical, biotech, or environmental experiments to test ideas",
    tc: "進行醫療、生物科技或環保科學實驗以驗證假設",
  },
  {
    id: "hk_a2",
    dim: "A",
    facet_en: "Film, Music & 3D",
    facet_tc: "影視音樂與 3D",
    en: "Direct short films, produce beats/audio, or animate 3D game worlds",
    tc: "執導短片、創作音樂編曲或製作 3D 動畫與遊戲世界",
  },
  {
    id: "hk_s2",
    dim: "S",
    facet_en: "Teaching & Coaching",
    facet_tc: "教學啟發與指導",
    en: "Explain tricky concepts clearly, mentor peers, or lead workshops",
    tc: "把複雜概念講解得淺白易明、指導同學或帶領工作坊",
  },
  {
    id: "hk_e2",
    dim: "E",
    facet_en: "Leadership & Events",
    facet_tc: "團隊領航與盛事",
    en: "Rally a team, direct big school or city events, and make key calls",
    tc: "凝聚團隊、統籌大型校內或社區盛事並作出關鍵決策",
  },
  {
    id: "hk_c2",
    dim: "C",
    facet_en: "Rules & Risk Guard",
    facet_tc: "法規審查與品控",
    en: "Check legal or safety standards, catch tiny errors, and ensure compliance",
    tc: "審查法規與安全標準、找出細微錯漏並確保制度合規",
  },

  // Block 3 (Items 13-18)
  {
    id: "hk_r3",
    dim: "R",
    facet_en: "Hands-On Craft",
    facet_tc: "實作工藝與行動",
    en: "Craft physical prototypes, cook signature dishes, or do active rescue work",
    tc: "親手製作實體模型、烹調特色料理或參與前線體能救援",
  },
  {
    id: "hk_i3",
    dim: "I",
    facet_en: "Deep Analysis",
    facet_tc: "深度數據與調查",
    en: "Analyze economic data, policy evidence, or complex root-cause mysteries",
    tc: "深度分析經濟數據、政策證據或抽絲剝繭查清複雜真相",
  },
  {
    id: "hk_a3",
    dim: "A",
    facet_en: "Story & Style",
    facet_tc: "故事企劃與美學",
    en: "Write original stories, scripts, fashion concepts, or creative campaigns",
    tc: "撰寫原創故事、劇本、時裝概念或打動人心的創意企劃",
  },
  {
    id: "hk_s3",
    dim: "S",
    facet_en: "Care & Community",
    facet_tc: "康復關愛與社群",
    en: "Support patients' recovery, child growth, or meaningful community care",
    tc: "支援病者復康、兒童成長或推動有意義的社群關愛服務",
  },
  {
    id: "hk_e3",
    dim: "E",
    facet_en: "Persuasion & Deals",
    facet_tc: "談判說服與策略",
    en: "Negotiate deals, debate cases persuasively, or grow a brand's audience",
    tc: "商議合作協議、在辯論中說服對方或擴大品牌市場影響力",
  },
  {
    id: "hk_c3",
    dim: "C",
    facet_en: "Systems & Logistics",
    facet_tc: "系統排程與物流",
    en: "Organize complex schedules, aviation/logistics flows, or clean databases",
    tc: "統籌精密時間表、航空物流流程或有條理地管理資料庫",
  },
];

/**
 * Official 30-item O*NET Mini Interest Profiler (Mini-IP) work activities
 * (Rounds, Wee, Cao, Song & Lewis, 2016, USDOL/ETA, Appendix A; public domain)
 * preserved verbatim for School Counseling / Standard 30-item Mode ("minip30").
 */
export const MINI_IP_ITEMS: QuizSpark[] = [
  // Block 1 (Items 1-6)
  { id: "r1", dim: "R", facet_en: "Electronics", facet_tc: "電子組裝", en: "Assemble electronic parts", tc: "組裝電子零件及硬件" },
  { id: "i1", dim: "I", facet_en: "Medical R&D", facet_tc: "藥物研發", en: "Develop a new medicine", tc: "研發新型藥物與醫療方案" },
  { id: "a1", dim: "A", facet_en: "Movie VFX", facet_tc: "電影特效", en: "Create special effects for movies", tc: "為電影設計視覺特效與動畫" },
  { id: "s1", dim: "S", facet_en: "Counselling", facet_tc: "情緒輔導", en: "Help people with personal or emotional problems", tc: "輔導並協助他人解決個人或情緒困擾" },
  { id: "e1", dim: "E", facet_en: "Entrepreneurship", facet_tc: "創辦業務", en: "Start your own business", tc: "創辦並經營自己的業務或初創公司" },
  { id: "c1", dim: "C", facet_en: "Network Setup", facet_tc: "系統配置", en: "Install software across computers on a large network", tc: "在大型網絡系統上配置及安裝電腦軟件" },

  // Block 2 (Items 7-12)
  { id: "r2", dim: "R", facet_en: "Repair", facet_tc: "電器維修", en: "Repair household appliances", tc: "檢查及修理家用電器或裝置" },
  { id: "i2", dim: "I", facet_en: "Env Science", facet_tc: "環保研究", en: "Study ways to reduce water pollution", tc: "研究減少水質污染及環境保護的方法" },
  { id: "a2", dim: "A", facet_en: "Music", facet_tc: "音樂創作", en: "Compose or arrange music", tc: "作曲、編曲或創作原創音樂" },
  { id: "s2", dim: "S", facet_en: "Career Guidance", facet_tc: "生涯規劃", en: "Give career guidance to people", tc: "為學生或求職者提供生涯規劃及職涯建議" },
  { id: "e2", dim: "E", facet_en: "Management", facet_tc: "部門管理", en: "Manage a department within a large company", tc: "在大型機構內管理部門團隊與目標" },
  { id: "c2", dim: "C", facet_en: "Logistics Records", facet_tc: "物流帳目", en: "Keep shipping and receiving records", tc: "有系統地管理物流進出貨紀錄與帳目" },

  // Block 3 (Items 13-18)
  { id: "r3", dim: "R", facet_en: "Quality Testing", facet_tc: "零件檢測", en: "Test the quality of parts before shipment", tc: "在出貨前實地檢測零件或產品質素" },
  { id: "i3", dim: "I", facet_en: "Chemistry Lab", facet_tc: "化學實驗", en: "Conduct chemical experiments", tc: "在實驗室進行化學或科學實驗" },
  { id: "a3", dim: "A", facet_en: "Writing", facet_tc: "書籍劇本", en: "Write books or plays", tc: "撰寫書籍、原創故事或舞台劇本" },
  { id: "s3", dim: "S", facet_en: "Teaching", facet_tc: "中學教學", en: "Teach a high-school class", tc: "在中學課堂任教並啟發學生學習" },
  { id: "e3", dim: "E", facet_en: "Negotiation", facet_tc: "合約談判", en: "Negotiate business contracts", tc: "代表公司商議及談判商業合約" },
  { id: "c3", dim: "C", facet_en: "Inventory", facet_tc: "存貨點算", en: "Inventory supplies using a hand-held computer", tc: "使用數碼裝置精準點算及核對物資存貨" },

  // Block 4 (Items 19-24)
  { id: "r4", dim: "R", facet_en: "Carpentry", facet_tc: "木工製作", en: "Build kitchen cabinets", tc: "親手製作及安裝木工櫥櫃或結構裝置" },
  { id: "i4", dim: "I", facet_en: "Microscopy", facet_tc: "化驗顯微", en: "Examine blood samples using a microscope", tc: "使用顯微鏡分析血液或生物化驗樣本" },
  { id: "a4", dim: "A", facet_en: "Scriptwriting", facet_tc: "影視編劇", en: "Write scripts for movies or television shows", tc: "為電影、劇集或媒體節目編寫劇本" },
  { id: "s4", dim: "S", facet_en: "Rehab Therapy", facet_tc: "復康治療", en: "Perform rehabilitation therapy", tc: "為傷患或病者進行物理或復康治療" },
  { id: "e4", dim: "E", facet_en: "Marketing", facet_tc: "市場推廣", en: "Market a new line of clothing", tc: "為全新產品或時裝系列策劃市場推廣" },
  { id: "c4", dim: "C", facet_en: "Financial Calc", facet_tc: "財務核算", en: "Operate a calculator", tc: "運用計算工具精確核算財務或統計數據" },

  // Block 5 (Items 25-30)
  { id: "r5", dim: "R", facet_en: "Transport", facet_tc: "運輸駕駛", en: "Drive a truck to deliver packages to offices and homes", tc: "駕駛運輸車輛把貨物準時送達目的地" },
  { id: "i5", dim: "I", facet_en: "Weather Modeling", facet_tc: "氣象建模", en: "Develop a way to better predict the weather", tc: "建立模型以更準確預測天氣及自然變化" },
  { id: "a5", dim: "A", facet_en: "Set Painting", facet_tc: "舞台美術", en: "Paint sets for plays", tc: "繪製舞台佈景、場景美術或藝術裝置" },
  { id: "s5", dim: "S", facet_en: "Volunteering", facet_tc: "社群義務", en: "Do volunteer work at a non-profit organization", tc: "在非牟利機構參與義務服務並幫助社群" },
  { id: "e5", dim: "E", facet_en: "Retail Sales", facet_tc: "商品銷售", en: "Sell merchandise at a department store", tc: "向顧客推介及銷售百貨或品牌商品" },
  { id: "c5", dim: "C", facet_en: "Document Flow", facet_tc: "文件分發", en: "Stamp, sort, and distribute mail for an organization", tc: "按清晰流程分類、核對及分發機構文件" },
];

/**
 * Equally desirable, modern Hong Kong visual duel scenarios paired with real
 * 800x600 Full-HD card artworks for Stage 2 Adaptive Head-to-Head Duels & Stage 3 Code-Lock.
 */
export const DUEL_SCENARIOS: Record<RiasecKey, DuelScenario[]> = {
  R: [
    {
      artKey: "robotics_eng",
      title_en: "Build & Test a Smart Robot",
      title_tc: "親手組裝及測試智能機械人",
      hook_en: "Wire sensors, tune motors, and test hardware in a real workshop.",
      hook_tc: "接駁感應器、調校機械臂並在實地測試實體裝置。",
    },
    {
      artKey: "aircraft_eng",
      title_en: "Inspect Jet Engines on the Tarmac",
      title_tc: "在停機坪實地檢修飛機引擎",
      hook_en: "Solve hands-on mechanical puzzles on massive real-world machines.",
      hook_tc: "近距離操作大型工程裝備，解決真實物理機械故障。",
    },
    {
      artKey: "civil_eng",
      title_en: "Lead Field Testing on a Harbor Bridge",
      title_tc: "在海港大橋工地做實地結構測試",
      hook_en: "Work outdoors shaping bridges, tunnels, and green infrastructure.",
      hook_tc: "走出課室，實地參與橋樑、隧道或綠色基建工程。",
    },
  ],
  I: [
    {
      artKey: "ai_software_eng",
      title_en: "Train an AI Model to Crack a Puzzle",
      title_tc: "編程並訓練 AI 破解複雜難題",
      hook_en: "Dive deep into code, math, and algorithms to uncover hidden patterns.",
      hook_tc: "專注拆解邏輯與演算法，從海量數據找出關鍵規律。",
    },
    {
      artKey: "biotech_scientist",
      title_en: "Run a Breakthrough Lab Investigation",
      title_tc: "在實驗室解開科學與醫療謎題",
      hook_en: "Test bold hypotheses and discover how complex systems really work.",
      hook_tc: "設計實驗驗證假設，追根究底找出背後的科學原理。",
    },
    {
      artKey: "data_ml_scientist",
      title_en: "Decode Real-World Data & Trends",
      title_tc: "深度剖析經濟與社會數據模型",
      hook_en: "Use evidence, statistics, and research to predict what happens next.",
      hook_tc: "以統計證據和模型推演真相，作出冷靜精準的分析。",
    },
  ],
  A: [
    {
      artKey: "ux_ui_designer",
      title_en: "Design a Stunning App & Visual Brand",
      title_tc: "設計令人驚艷的 App 與品牌視覺",
      hook_en: "Turn a blank canvas into an interactive interface people love using.",
      hook_tc: "從空白畫布開始，把意念化成極具美感的互動體驗。",
    },
    {
      artKey: "film_director",
      title_en: "Direct a Short Film or Original Soundtrack",
      title_tc: "執導創意短片或製作原創音樂",
      hook_en: "Craft atmosphere, storytelling, lighting, and emotion from scratch.",
      hook_tc: "主導鏡頭敘事、光影美學與聲音節奏，說出動人故事。",
    },
    {
      artKey: "game_animator",
      title_en: "Sculpt a 3D World & Character Concept",
      title_tc: "創作 3D 遊戲世界與角色造型",
      hook_en: "Express original style across visual art, animation, or architecture.",
      hook_tc: "發揮個人美學與想像力，打造獨一無二的視覺作品。",
    },
  ],
  S: [
    {
      artKey: "psychologist",
      title_en: "Coach & Support Youth Through Tough Moments",
      title_tc: "陪伴並輔導年輕人走出情緒低谷",
      hook_en: "Listen with empathy and make a lasting difference in someone's life.",
      hook_tc: "用心聆聽與同理對話，為他人的心理與成長帶來力量。",
    },
    {
      artKey: "secondary_teacher",
      title_en: "Lead an Inspiring Interactive Workshop",
      title_tc: "帶領一場啟發人心的主題工作坊",
      hook_en: "Mentor others, spark lightbulb moments, and watch people grow.",
      hook_tc: "深入淺出分享知識、指導夥伴並見證他們建立自信。",
    },
    {
      artKey: "physiotherapist",
      title_en: "Guide Someone's Recovery & Community Care",
      title_tc: "協助病者復康或推動社區關愛計劃",
      hook_en: "Work face-to-face helping people regain health, hope, and confidence.",
      hook_tc: "站在助人前線，透過專業照顧與鼓勵改善他人生活。",
    },
  ],
  E: [
    {
      artKey: "strategy_consultant",
      title_en: "Pitch a Startup & Win Over Investors",
      title_tc: "向評審與投資者推銷你的創業方案",
      hook_en: "Spot bold market opportunities, persuade decision-makers, and lead.",
      hook_tc: "捕捉市場商機、展現說服力並帶領團隊把構想落地。",
    },
    {
      artKey: "event_producer",
      title_en: "Direct a Major City Festival or Launch",
      title_tc: "統籌一場大型城市盛事或品牌發佈",
      hook_en: "Rally sponsors, steer a crew under pressure, and make big things happen.",
      hook_tc: "協調各方資源、凝聚跨部門團隊，在舞台背後運籌帷幄。",
    },
    {
      artKey: "lawyer",
      title_en: "Negotiate a High-Stakes Deal or Debate",
      title_tc: "主導高規格談判或法庭雄辯攻防",
      hook_en: "Build sharp arguments, negotiate terms, and champion your side.",
      hook_tc: "憑藉邏輯口才與策略思維，在關鍵談判中爭取最佳結果。",
    },
  ],
  C: [
    {
      artKey: "cpa_accountant",
      title_en: "Audit Millions & Build a Bulletproof Budget",
      title_tc: "核數並建立滴水不漏的財務模型",
      hook_en: "Bring crystal-clear order to complex numbers, forecasts, and accounts.",
      hook_tc: "把繁複的帳目與資金流整理得井井有條、分毫不差。",
    },
    {
      artKey: "compliance_officer",
      title_en: "Spot Critical Risks & Guard Legal Standards",
      title_tc: "把關金融法規並揪出潛在風險漏洞",
      hook_en: "Protect trust by auditing rules, contracts, and quality with precision.",
      hook_tc: "憑藉細心與原則審查制度細節，守護機構與公眾信任。",
    },
    {
      artKey: "air_traffic_control",
      title_en: "Coordinate Precision Schedules & Live Systems",
      title_tc: "精密調度航班、物流與關鍵營運系統",
      hook_en: "Keep high-stakes operations running like clockwork with zero errors.",
      hook_tc: "按清晰流程統籌複雜排程與資訊，讓龐大系統穩定運作。",
    },
  ],
};

export const QUICK_18_ITEMS: QuizSpark[] = HK_TRIFACET_18_ITEMS;
export const QUIZ_SPARKS: QuizSpark[] = HK_TRIFACET_18_ITEMS;

export function getActiveQuizItems(mode: QuizMode = "adaptive18"): QuizSpark[] {
  return mode === "minip30" ? MINI_IP_ITEMS : HK_TRIFACET_18_ITEMS;
}

export interface StyleSliderDef {
  id: keyof QuizInput["sliders"];
  left_en: string;
  left_tc: string;
  right_en: string;
  right_tc: string;
}

export const STYLE_SLIDERS: StyleSliderDef[] = [
  {
    id: "handsDigital",
    left_en: "Hands-On",
    left_tc: "實物現場",
    right_en: "Digital / Screen",
    right_tc: "數碼軟件",
  },
  {
    id: "soloPeople",
    left_en: "Solo Focus",
    left_tc: "獨立專注",
    right_en: "With People",
    right_tc: "與人互動",
  },
  {
    id: "structCreative",
    left_en: "Clear Rules",
    left_tc: "清晰秩序",
    right_en: "Free Creative",
    right_tc: "自由創意",
  },
  {
    id: "fastAcademic",
    left_en: "Fast Practical",
    left_tc: "較快實務入行",
    right_en: "Deep Academic",
    right_tc: "深度學士進修",
  },
];

function buildPresetAnswers(dimScores: Record<RiasecKey, [number, number, number, number, number]>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const k of RIASEC_KEYS) {
    const arr = dimScores[k];
    const kl = k.toLowerCase();
    for (let i = 0; i < 5; i++) out[`${kl}${i + 1}`] = arr[i];
    for (let i = 0; i < 3; i++) out[`hk_${kl}${i + 1}`] = arr[i];
  }
  return out;
}

export const DEMO_PRESETS: Record<string, Omit<QuizInput, "step">> = {
  tech: {
    mode: "adaptive18",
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
    mode: "adaptive18",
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
    mode: "adaptive18",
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
    mode: "adaptive18",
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

export function createDefaultQuizInput(mode: QuizMode = "adaptive18"): QuizInput {
  return {
    step: 0,
    mode,
    form: "s45",
    track: "unsure",
    electives: [],
    riasecAnswers: {}, // Zero pre-filled neutral bias — every item starts cleanly unanswered!
    duelAnswers: {},
    strengthTraits: [],
    sliders: { handsDigital: 50, soloPeople: 50, structCreative: 50, fastAcademic: 50 },
    freeText: "",
  };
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

/**
 * Normalized Euclidean proximity in [0, 1] between min-max scaled student
 * profile and O*NET 1..7 OIP (McCloy et al., 1999 LinkingProfiles tie-breaker).
 */
function euclideanProx(vA: number[], vB: number[]): number {
  const lo = Math.min(...vA);
  const hi = Math.max(...vA);
  const rng = hi - lo;
  let d2 = 0;
  for (let i = 0; i < 6; i++) {
    const sa = rng > 1e-6 ? (vA[i] - lo) / rng : 0.5;
    const sb = Math.max(0, Math.min(1, (vB[i] - 1) / 6));
    const diff = sa - sb;
    d2 += diff * diff;
  }
  return Math.max(0, 1 - Math.sqrt(d2) / Math.sqrt(6));
}

/** Official O*NET Career Returns one-tailed cutoffs (df = 4; Lewis & Morris 2025 Table 2). */
export function classifyOnetFit(r: number, isFlat: boolean): OnetFitTier {
  if (isFlat) return "Explore";
  if (r >= 0.729) return "Best";
  if (r >= 0.608) return "Good";
  if (r >= 0.426) return "Okay";
  return "Explore";
}

function fitTierLabel(tier: OnetFitTier, lang: Lang): string {
  if (lang === "tc") {
    if (tier === "Best") return "O*NET 最佳契合";
    if (tier === "Good") return "O*NET 良好契合";
    if (tier === "Okay") return "O*NET 參考契合";
    return "探索範圍";
  }
  if (tier === "Best") return "O*NET Best Fit";
  if (tier === "Good") return "O*NET Good Fit";
  if (tier === "Okay") return "O*NET Okay Fit";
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
 * Dynamically selects 2 to 5 high-information head-to-head duels targeting ONLY
 * close contenders in the student's Top 4 after Stage 1 (cuts primary-code ties from 26.6% -> <1%).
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
  const gapThresh = Math.max(3, Math.round(maxRaw * 0.25)); // 3/12 in adaptive18, 5/20 in minip30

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
      out.push({ id, a: c.a, b: c.b, reason: c.reason, scenarioIdx: scenIdx });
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

export function analyzeStudent(data: CareerDataset<SearchableCard>, rawInput: Partial<QuizInput>): AIAnalysisResult {
  const cards = data.cards || [];
  const mode: QuizMode = rawInput.mode === "minip30" ? "minip30" : "adaptive18";
  const activeItems = getActiveQuizItems(mode);
  const itemsPerScale = activeItems.length / 6; // 3 for adaptive18, 5 for minip30
  const maxRawScale = itemsPerScale * 4; // 12 for adaptive18, 20 for minip30

  const form = rawInput.form || "s45";
  const track = rawInput.track || "unsure";
  const electives = Array.isArray(rawInput.electives) ? rawInput.electives : [];
  const answers = rawInput.riasecAnswers || {};
  const duelAnswers = rawInput.duelAnswers || {};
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
  let duelsCompleted = 0;

  for (const [key, winner] of Object.entries(duelAnswers)) {
    const m = /^(duel|verify)_([RIASEC])_([RIASEC])$/.exec(key);
    if (!m) continue;
    const prefix = m[1];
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
  const normDiff = pureSd / maxRawScale;
  const normElev = pureMean / maxRawScale;

  // Apply gentle free-text semantic nudges scaled to active test range
  const nudgeScale = maxRawScale / 12;
  const likertWithNudge = RIASEC_KEYS.map(
    (k) => rawDim[k] + (nlp.riasecNudges[k] || 0) * nudgeScale
  );
  const lnMean = likertWithNudge.reduce((a, b) => a + b, 0) / 6;
  const lnSd = Math.sqrt(
    likertWithNudge.reduce((acc, v) => acc + (v - lnMean) * (v - lnMean), 0) / 6
  );

  // Scale Likert centered vector to unit-SD psychometric space (elevation-invariant!)
  const zDiv = mode === "minip30" ? 4.0 : 2.6;
  const likertZ = likertWithNudge.map((v) => (v - lnMean) / zDiv);
  const likertPrec = mode === "minip30" ? 2.2 : 1.65;

  // MAP Bayesian Thurstonian fusion whenever >= 1 decisive duel was completed
  const posteriorVec =
    parsedDuels.length > 0
      ? mapThurstonianFusion(likertZ, likertPrec, parsedDuels, 0.22)
      : likertZ;

  const postMean = posteriorVec.reduce((a, b) => a + b, 0) / 6;
  const postSd = Math.sqrt(
    posteriorVec.reduce((acc, v) => acc + (v - postMean) * (v - postMean), 0) / 6
  );

  // Only flat if BOTH Likert and Duels show zero differentiation!
  const isFlatProfile = parsedDuels.length === 0 ? lnSd < 0.05 : postSd < 0.04;

  // Vector used for Official O*NET Pearson r matching (purely elevation-invariant!)
  const stuVec = parsedDuels.length > 0 ? posteriorVec : likertWithNudge;

  // Map fused vector into intuitive 0..100% trait display preserving strict posterior rank order
  const studentRiasecNorm = {} as Record<RiasecKey, number>;
  const rawRiasec = {} as Record<RiasecKey, number>;
  for (let i = 0; i < 6; i++) {
    const k = RIASEC_KEYS[i];
    rawRiasec[k] = Number(rawDim[k].toFixed(1));
    if (parsedDuels.length > 0) {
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

  // Rank traits strictly by fused posterior (with raw score tie-break)
  const rankedIdx = [0, 1, 2, 3, 4, 5].sort(
    (a, b) => posteriorVec[b] - posteriorVec[a] || likertWithNudge[b] - likertWithNudge[a]
  );
  const rankedKeys = rankedIdx.map((i) => RIASEC_KEYS[i]);

  // Build transparent TraitBreakdown (#1..#6) explaining WHY each letter landed where it did
  const traitBreakdown: TraitBreakdown[] = rankedIdx.map((dimIdx, rankPos) => {
    const k = RIASEC_KEYS[dimIdx];
    const nextPost = rankPos < 5 ? posteriorVec[rankedIdx[rankPos + 1]] : posteriorVec[dimIdx] - 1;
    const prevPost = rankPos > 0 ? posteriorVec[rankedIdx[rankPos - 1]] : posteriorVec[dimIdx] + 1;
    const minMargin = Math.min(Math.abs(posteriorVec[dimIdx] - nextPost), Math.abs(prevPost - posteriorVec[dimIdx]));
    const confidence: TraitBreakdown["confidence"] = isFlatProfile
      ? "close"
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
      duelWins: duelWinsCount[k],
      isStrength: strengthSet.has(k),
    };
  });

  // Holland Rule-of-8 Runner-Up Detection: surface 1-tap visual Code-Lock check if #1/#2 or #3/#4 is close!
  let closeRunnerUp: CloseRunnerUp | null = null;
  if (!isFlatProfile) {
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
  const electiveMap = new Map(data.electives.map((e) => [e.id, e]));

  let bestFitCount = 0;
  let goodFitCount = 0;
  let okayFitCount = 0;

  const scored: ScoredCareer[] = cards.map((card) => {
    const cardVec = RIASEC_KEYS.map((k) => Number(card.riasec[k]) || 1);
    const rVal = isFlatProfile ? 0 : pearsonCorr(stuVec, cardVec);
    const eucProx = isFlatProfile ? 0.5 : euclideanProx(stuVec, cardVec);
    const fitTier = classifyOnetFit(rVal, isFlatProfile);
    if (fitTier === "Best") bestFitCount++;
    else if (fitTier === "Good") goodFitCount++;
    else if (fitTier === "Okay") okayFitCount++;

    const riasecPct = isFlatProfile
      ? 50
      : Math.max(15, Math.min(99, Math.round(50 + rVal * 46 + (eucProx - 0.5) * 6)));

    const matchedElec = electives.filter((id) => card.dse.includes(id));
    const missingElec = card.dse.filter((id) => !electives.includes(id));
    let electivePct = 74;
    if (form === "s13" || electives.length === 0) {
      electivePct = 80;
    } else if (matchedElec.length > 0) {
      electivePct = Math.min(
        98,
        60 + Math.round((matchedElec.length / Math.max(1, Math.min(2, card.dse.length))) * 38)
      );
    } else {
      const strictScience = [
        "medical_doctor",
        "dentist",
        "pharmacist",
        "med_lab_tech",
        "biotech_scientist",
        "veterinarian",
        "actuary",
        "civil_eng",
        "electrical_eng",
      ].includes(card.slug);
      electivePct = strictScience ? 40 : 64;
    }

    const styleDiffAvg =
      card.style.reduce((acc, v, idx) => acc + Math.abs(v - stuStyle[idx]), 0) / 4;
    const styleFitPct = Math.round((1 - styleDiffAvg) * 100);

    let trackAdj = 0;
    if (track === "degree") {
      trackAdj = card.track === "degree" ? 4 : card.track === "both" ? 2 : -5;
    } else if (track === "applied") {
      trackAdj = card.track === "applied" ? 7 : card.track === "both" ? 4 : -5;
    }

    let nlpDelta = (nlp.boosts.get(card.slug) || 0) - (nlp.penalties.get(card.slug) || 0);
    if (freeText.trim()) {
      const cleanQ = freeText.toLowerCase();
      for (const t of card.tags) {
        if (t.length >= 2 && cleanQ.includes(t.toLowerCase())) {
          if ((nlp.penalties.get(card.slug) || 0) === 0) nlpDelta += 3;
          break;
        }
      }
    }

    // HK Competence x Interest signal (Leung & Hou, 2005, 2014)
    let competenceTag: ScoredCareer["competenceTag"] = null;
    let competenceBoost = 0;
    if (strengthSet.size > 0 && !isFlatProfile) {
      const cTop2 = card.riasec_top3.slice(0, 2).split("") as RiasecKey[];
      if (cTop2.some((k) => strengthSet.has(k))) {
        competenceTag = "sweet_spot";
        competenceBoost = 3;
      } else {
        competenceTag = "growth_path";
      }
    }

    const growthScore = Math.max(0, Math.min(46, (Number(card.lwb.annual_pct) || 0) * 4.5 + 14));
    const shortagePts = card.lwb.shortage ? 22 : 8;
    const aiPts = card.ai_tier === "High" ? 24 : card.ai_tier === "Hybrid" ? 17 : 10;
    const outlookPct = Math.max(38, Math.min(98, Math.round(growthScore + shortagePts + aiPts)));

    const nlpScaled =
      nlpDelta >= 0 ? Math.min(13, nlpDelta * 0.45) : Math.max(-28, nlpDelta * 0.85);
    const compositeRaw =
      riasecPct * 0.50 +
      styleFitPct * 0.18 +
      electivePct * 0.14 +
      outlookPct * 0.08 +
      trackAdj +
      competenceBoost +
      nlpScaled;
    const totalPct = isFlatProfile
      ? Math.max(30, Math.min(72, Math.round(compositeRaw)))
      : Math.max(18, Math.min(98, Math.round(compositeRaw)));

    const matchedLabelsEn = matchedElec.map((id) => electiveMap.get(id)?.en || id);
    const matchedLabelsTc = matchedElec.map((id) => electiveMap.get(id)?.tc || id);
    const missLabelsEn = missingElec.slice(0, 2).map((id) => electiveMap.get(id)?.en || id);
    const missLabelsTc = missingElec.slice(0, 2).map((id) => electiveMap.get(id)?.tc || id);

    const penaltyHit = (nlp.penalties.get(card.slug) || 0) > 0;
    const boostHit = (nlp.boosts.get(card.slug) || 0) > 0;
    const rStr = rVal.toFixed(2);

    const whyEn = penaltyHit
      ? "Lowered because you noted topics to avoid in your free-text note."
      : isFlatProfile
      ? "Uniform answers selected — rate activities or play quick duels for accurate O*NET correlation."
      : `${fitTierLabel(fitTier, "en")} (r=${rStr}) with your ${archetype.topCode} profile${boostHit ? " + typed interests" : ""}.`;
    const whyTc = penaltyHit
      ? "由於你在補充想法中明確表示想避開相關元素，系統已自動調低此配對。"
      : isFlatProfile
      ? "你的選項分佈完全平均，建議區分喜歡與不喜歡或完成二選一對決以啟用精準配對。"
      : `${fitTierLabel(fitTier, "tc")}（r=${rStr}），吻合你的 ${archetype.topCode} 特質${boostHit ? "並配合關鍵詞" : ""}。`;

    let watchEn = "";
    let watchTc = "";
    if (form === "s13") {
      watchEn = `S1–S3 Tip: Consider ${card.dse
        .slice(0, 2)
        .map((id) => electiveMap.get(id)?.en || id)
        .join(" & ")} for senior secondary.`;
      watchTc = `初中選科建議：升中四可考慮修讀「${card.dse
        .slice(0, 2)
        .map((id) => electiveMap.get(id)?.tc || id)
        .join("、")}」。`;
    } else if (matchedLabelsEn.length > 0) {
      watchEn = `Elective boost: Your ${matchedLabelsEn.join(" + ")} align cleanly.`;
      watchTc = `選修優勢：你已選修「${matchedLabelsTc.join("、")}」，與此路線十分銜接。`;
    } else if (missLabelsEn.length > 0) {
      watchEn = `Watch-out: ${missLabelsEn.join(" / ")} useful; check flexible / VTC entry.`;
      watchTc = `留意位：建議補充「${missLabelsTc.join("／")}」基礎或留意多元銜接途徑。`;
    }

    const nextEn = `${card.study_en[0]} · ${card.lwb.shortage ? "2028 HK Shortage Sector" : card.lwb.industry_en}`;
    const nextTc = `${card.study_tc[0]} · ${card.lwb.shortage ? "2028 人力短缺重點產業" : card.lwb.industry_tc}`;

    return {
      card,
      totalPct,
      pearsonR: Number(rVal.toFixed(3)),
      fitTier,
      penalized: penaltyHit,
      competenceTag,
      breakdown: {
        riasecPct,
        electivePct,
        styleNlpPct: Math.max(15, Math.min(100, styleFitPct + trackAdj)),
        outlookPct,
      },
      aiNotes: { whyEn, whyTc, watchEn, watchTc, nextEn, nextTc },
    };
  });

  scored.sort(
    (a, b) =>
      b.totalPct - a.totalPct ||
      b.pearsonR - a.pearsonR ||
      b.breakdown.riasecPct - a.breakdown.riasecPct
  );
  const topMatches = scored.slice(0, 6);
  const topSlugs = new Set(topMatches.map((m) => m.card.slug));

  const wildcardCandidates = scored.filter(
    (m) => !topSlugs.has(m.card.slug) && !m.penalized && m.card.lwb.shortage
  );
  wildcardCandidates.sort(
    (a, b) =>
      b.breakdown.riasecPct * 0.65 +
      (Number(b.card.lwb.annual_pct) || 0) * 5 -
      (a.breakdown.riasecPct * 0.65 + (Number(a.card.lwb.annual_pct) || 0) * 5)
  );
  const wildcard = wildcardCandidates[0] || scored[6] || scored[0];

  let validityStatus: ProfileValidity["status"] = "valid";
  const duelNoteEn = duelsCompleted > 0 ? ` + ${duelsCompleted} Adaptive Duels` : "";
  const duelNoteTc = duelsCompleted > 0 ? ` + ${duelsCompleted} 題二選一對決` : "";
  let validityEn =
    mode === "minip30"
      ? `Official 30-item O*NET Mini-IP${duelNoteEn} · ${bestFitCount} Best Fit (r≥0.73) & ${goodFitCount} Good Fit cards.`
      : `Adaptive 18 Tri-Facet${duelNoteEn} (MAP Thurstonian + O*NET r) · ${bestFitCount} Best Fit & ${goodFitCount} Good Fit cards.`;
  let validityTc =
    mode === "minip30"
      ? `官方 30 題 O*NET Mini-IP${duelNoteTc} · 找到 ${bestFitCount} 張最佳契合及 ${goodFitCount} 張良好契合卡牌。`
      : `精準 18 題三維適性測驗${duelNoteTc} · 找到 ${bestFitCount} 張最佳契合及 ${goodFitCount} 張良好契合卡牌。`;

  if (isFlatProfile) {
    validityStatus = "flat";
    validityEn =
      "Flat profile detected: all 6 traits received identical ratings with no decisive duels, so Pearson correlation cannot separate careers. Retake and rate what you enjoy vs dislike!";
    validityTc =
      "偵測到平均／無差異作答：六個維度分數完全相同且未完成二選一，O*NET 相關係數無法區分職業強弱。建議重新測驗並按直覺作答。";
  } else if (normDiff < 0.11 && duelsCompleted < 2) {
    validityStatus = "low_diff";
    validityEn =
      "Your 6 trait ratings are very close together. Complete the quick head-to-head duels or try the 30-item O*NET Standard mode for sharper separation.";
    validityTc =
      "你的六大興趣分數相當接近，建議完成二選一對決或切換「30 題 O*NET 標準模式」獲得更精準排序。";
  }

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
    `I am a Hong Kong secondary student (${form.toUpperCase()}, track preference: ${track}).`,
    `My HKDSE electives: ${selectedElecEn}.`,
    `My client-side ${mode === "minip30" ? "O*NET Mini-IP (30-item)" : "Adaptive HK Tri-Facet (18-item + Thurstonian duels)"} RIASEC scores (0-${maxRawScale}): ${RIASEC_KEYS.map((k) => `${k}:${rawRiasec[k]}/${maxRawScale}`).join(" ")} (Locked Code: ${archetype.topCode} - ${archetype.title_en}).`,
    strengthTraits.length ? `Self-rated strengths: ${strengthTraits.join(", ")}.` : "",
    freeText.trim() ? `My stated interests/constraints: "${freeText.trim()}"` : "",
    `Top matched HK careers (O*NET Pearson r): ${topMatches
      .slice(0, 4)
      .map((m) => `${m.card.title_en} (${m.totalPct}%, r=${m.pearsonR.toFixed(2)}, ${m.fitTier} Fit)`)
      .join(", ")}.`,
    `Help me plan realistic HK S4–S6 portfolio activities and degree/VTC backup steps without storing any personal details.`,
  ]
    .filter(Boolean)
    .join("\n");

  const bySlug: Record<string, ScoredCareer> = {};
  for (const item of scored) bySlug[item.card.slug] = item;

  return {
    quizMode: mode,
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
 * Conversational AI job search for the 64-card deck:
 * understands both natural interests AND negations ("without biology", "不想見血").
 */
export function conversationalSearch(
  data: CareerDataset<SearchableCard>,
  rawQuery: string
): ConversationalSearchResult {
  const q = rawQuery.trim().toLowerCase();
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
    const hay = [
      card.title_en,
      card.title_tc,
      card.onet_title,
      card.soc,
      card.hook_en,
      card.hook_tc,
      card.lwb.industry_en,
      card.lwb.industry_tc,
      ...card.tags,
      ...card.study_en,
      ...card.study_tc,
      ...card.skills.map((s) => s.name),
    ]
      .join(" ")
      .toLowerCase();

    let lexScore = 0;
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

  hits.sort((a, b) => b.score - a.score || b.card.csd.med_hkd - a.card.csd.med_hkd);
  return {
    hits,
    positives: nlp.labelsPos,
    negations: nlp.labelsNeg,
  };
}

export type OfflineAdvisorTopic = "compare" | "portfolio" | "backup" | "aiproof" | "custom";

/** The careers the offline coach talks about. Its reply needs their details. */
export function advisorTargets(opts: {
  aiResult: AIAnalysisResult | null;
  focusCard: CareerCard | null;
  compareCards: CareerCard[];
}): CareerCard[] {
  const { aiResult, focusCard, compareCards } = opts;
  if (compareCards.length > 0) return compareCards;
  if (focusCard) return [focusCard];
  return aiResult ? aiResult.topMatches.slice(0, 3).map((m) => m.card) : [];
}

export function generateLocalAdvisorReply(
  lang: Lang,
  topic: OfflineAdvisorTopic,
  targets: DetailedCard[],
  customQuestion?: string
): string {
  if (targets.length === 0) {
    return lang === "tc"
      ? "提示：請先完成上方「AI 快速測驗」配對，或點擊任何職業卡上的「詢問 AI」／加入「對比」，我便能即時根據香港最新統計處及 2028 人力推算數據為你分析！"
      : "Tip: Run the Quick AI Quiz above or tap 'Ask AI' / 'Compare' on any career card first so I can tailor Hong Kong 2028 & HKDSE advice directly to your deck!";
  }

  const names = targets.map((c) => (lang === "tc" ? c.title_tc : c.title_en));

  if (topic === "compare") {
    return lang === "tc"
      ? [
          `【離線即時對比分析】聚焦職業：${names.join(" vs ")}`,
          ...targets.map(
            (c) =>
              `• ${c.title_tc}（${c.riasec_top3} • HKQF ${c.hkqf}）：統計處組別月入中位數 HKD ${c.csd.med_hkd.toLocaleString()}，2028 產業年均增長 ${c.lwb.annual_pct && c.lwb.annual_pct >= 0 ? "+" : ""}${c.lwb.annual_pct ?? "—"}%（${c.lwb.bal_2028_tc}），AI 抗代性為「${c.ai_tier}」。`
          ),
          `下一步建議：若你在意長期增長與抗自動化能力，可優先留意標示「2028 人手短缺」且 AI 抗代為 High 的選項；同時點擊各卡的「HKDSE 選修」比較選科銜接度。`,
        ].join("\n\n")
      : [
          `[Offline Instant Comparison] Focus Cards: ${names.join(" vs ")}`,
          ...targets.map(
            (c) =>
              `• ${c.title_en} (${c.riasec_top3} · HKQF ${c.hkqf}): C&SD group median HKD ${c.csd.med_hkd.toLocaleString()}/mo, 2028 sector growth ${c.lwb.annual_pct && c.lwb.annual_pct >= 0 ? "+" : ""}${c.lwb.annual_pct ?? "—"}%/yr (${c.lwb.bal_2028_en}), AI Resilience: ${c.ai_tier}.`
          ),
          `Takeaway: Weigh short-term entry speed (Track / HKQF level) alongside 2028 Hong Kong sector shortages and verify how many HKDSE electives overlap cleanly.`,
        ].join("\n\n");
  }

  if (topic === "portfolio") {
    const primary = targets[0];
    const gear = primary.software.slice(0, 3).map((s) => s.name).join(", ") || primary.skills.slice(0, 3).map((s) => s.name).join(", ");
    return lang === "tc"
      ? [
          `【中四至中六實用作品集／SLP 行動藍圖 — ${primary.title_tc}】`,
          `1. 校內與比賽實踐：圍繞「${primary.quests_tc[0]}」設計一項可展示的小型專題，並紀錄你的解難過程。`,
          `2. 關鍵工具提前熱身：嘗試在課餘接觸業界常用工具（如 ${gear}），把成品或報告放進個人學習概覽（SLP）。`,
          `3. 真實職場視察：參考卡背的「一日工作微任務」，主動聯絡大學體驗日、VTC 開放日或業界講座印證自己是否真正享受其中細節。`,
        ].join("\n\n")
      : [
          `[S4–S6 Portfolio & SLP Action Plan — ${primary.title_en}]`,
          `1. Build 1 Concrete Mini-Project: Pick a real task inspired by "${primary.quests_en[0]}" so university interviews or JUPAS/VTC portfolios show genuine initiative.`,
          `2. Sample Real Industry Tools Early: Explore tools from this card's O*NET stack (${gear}) via free student tutorials before graduation.`,
          `3. Reality-Check Your Fit: Test the 3 Micro-Quests on the card back at HK school open days or volunteer workshops to confirm daily rhythm fits you.`,
        ].join("\n\n");
  }

  if (topic === "backup") {
    return lang === "tc"
      ? [
          `【多元升學及 VTC／應用銜接安全網】`,
          ...targets.map(
            (c) => `• ${c.title_tc}：大學領域方向為「${c.study_tc.join("／")}」；另設職專或彈性路徑——${c.alt_tc}`
          ),
          `溫馨提示：香港教育階梯多元，高級文憑（HKQF 4）或副學位累積實務經驗後同樣能銜接學士或專業牌照，減低單一公開試風險。`,
        ].join("\n\n")
      : [
          `[Multiple HK Pathways & VTC / Applied Safety Net]`,
          ...targets.map(
            (c) => `• ${c.title_en}: University study areas focus on ${c.study_en.join(" / ")}. Alternative/Applied track: ${c.alt_en}`
          ),
          `Remember: HKQF Level 4 Higher Diplomas (VTC / IVE / HKDI / university sub-degree) provide real applied career launches AND degree top-up bridges.`,
        ].join("\n\n");
  }

  if (topic === "aiproof") {
    return lang === "tc"
      ? [
          `【AI 時代核心抗代力裝備】`,
          ...targets.map(
            (c) => `• ${c.title_tc}（${c.ai_tier}）：${c.ai_note_tc}。重點強化 O*NET 核心能力：${c.skills.slice(0, 3).map((s) => s.name).join("、")}。`
          ),
        ].join("\n\n")
      : [
          `[AI-Era Resilience & Core Transferable Skills]`,
          ...targets.map(
            (c) => `• ${c.title_en} (${c.ai_tier} Resilience): ${c.ai_note_en} Double down on: ${c.skills.slice(0, 3).map((s) => s.name).join(", ")}.`
          ),
        ].join("\n\n");
  }

  // Custom question fallback in Offline Coach
  const top = targets[0];
  return lang === "tc"
    ? `針對你的提問「${(customQuestion || "").trim()}」，系統已從本機開放數據庫為「${top.title_tc}」整理核心參考：\n• 統計處中位月薪 HKD ${top.csd.med_hkd.toLocaleString()}｜2028 年增 ${top.lwb.annual_pct ?? "—"}%\n• DSE 提示：${top.dse_note_tc}\n• 出路途徑：${top.alt_tc}\n\n如需更開放的深度追問，可點擊上方切換至「自攜金鑰 BYOK 模式」（支援 Gemini / OpenAI 直連瀏覽器，絕不經任何第三方伺服器儲存）。`
    : `Based on local open HK data for "${top.title_en}" regarding your question ("${(customQuestion || "").trim()}"):\n• C&SD Group Median: HKD ${top.csd.med_hkd.toLocaleString()}/mo | 2028 Growth: ${top.lwb.annual_pct ?? "—"}%/yr\n• HKDSE Note: ${top.dse_note_en}\n• Applied/Alt Track: ${top.alt_en}\n\nFor free-form multi-turn Q&A, switch tabs above to 'Live BYOK AI' (connects directly from your browser using your own Gemini or OpenAI API key, stored in RAM only).`;
}
