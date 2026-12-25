import type { RiasecKey as Area } from "../types/career.ts";
import type { QuizSpark } from "./aiEngine.ts";

type Copy = { en: string; tc: string };
type Task = Copy & { area: Area; art: string };
export interface Scene extends Copy {
  id: string;
  a: Task;
  b: Task;
  revisit: boolean;
}

function warm(id: string, dim: Area, art: string, facet_en: string, facet_tc: string,
  en: string, first: string, last: string): QuizSpark & { art: string } {
  return { id, dim, art, facet_en, facet_tc, en, tc: first + last, phrases_tc: [first, last] };
}

// Six single activities anchor enjoyment. Their pictures never recur in the comparisons.
export const warmUps = [
  warm("crane", "R", "robotics_eng", "Assembling a robot arm", "組裝機械臂",
    "Would you enjoy building a robot arm to lift a paper crane?", "你想組裝機械臂，", "讓它夾起紙鶴嗎？"),
  warm("club", "S", "school_counsellor", "Helping someone choose a club", "陪人挑選興趣班",
    "Would you enjoy helping a newcomer find a club they’d like?", "你想陪剛加入的朋友，", "挑選適合的興趣班嗎？"),
  warm("dragon", "A", "game_animator", "Animating a dragon", "創作飛龍動畫",
    "Would you enjoy animating a dragon flying over Hong Kong?", "你想製作動畫，", "讓飛龍飛越香港嗎？"),
  warm("boats", "C", "maritime_logistics", "Scheduling deliveries", "編排送貨時間",
    "Would you enjoy scheduling deliveries to different islands?", "你想為幾個離島，", "編排送貨時間嗎？"),
  warm("birds", "I", "zoologists_wildlife_biologists", "Studying where birds feed", "觀察候鳥覓食",
    "Would you enjoy finding out where migrating birds feed?", "你想觀察候鳥，", "找出牠們在哪裏覓食嗎？"),
  warm("festival", "E", "event_producer", "Winning support for a festival", "爭取支持舉辦嘉年華",
    "Would you enjoy pitching a festival idea to a team?", "你想向團隊推介", "你的嘉年華構思嗎？"),
];

function scene(id: string, en: string, tc: string,
  a: [Area, string, string, string], b: [Area, string, string, string]): Scene {
  const task = ([area, art, en, tc]: typeof a) => ({ area, art, en, tc });
  return { id, en, tc, a: task(a), b: task(b), revisit: id.startsWith("extra-") };
}

// One turn for each unordered pair. Each three-turn block covers all six
// areas once. The two roles share a setting and a comparable commitment.
export const roundRobin: Scene[] = [
  scene("pair-1", "Mid-Autumn lantern parade", "中秋花燈巡遊",
    ["R", "craft_artists", "Build the frame of a fish lantern", "紮金魚燈籠的骨架"],
    ["A", "fashion_designer", "Design the dancers’ costumes", "設計舞蹈員的服裝"]),
  scene("pair-2", "Rooftop garden", "天台小農圃",
    ["I", "soil_plant_scientists", "Test which soil helps herbs grow", "測試哪種泥土最適合種香草"],
    ["S", "park_naturalists", "Show neighbours how to grow herbs", "教街坊種香草"]),
  scene("pair-3", "A pop-up night market", "週末夜市",
    ["E", "fundraisers", "Persuade shops to sponsor a stall", "游說商戶贊助攤位"],
    ["C", "order_clerks", "Check the orders against the stock", "按訂單核對存貨"]),
  scene("pair-4", "A race by the harbour", "海濱單車賽",
    ["I", "data_ml_scientist", "Find where riders lose speed", "分析車手在哪段路減速"],
    ["R", "bicycle_repairers", "Tune up the bikes before the race", "賽前調校單車"]),
  scene("pair-5", "A short film in Mong Kok", "旺角街頭拍短片",
    ["A", "film_director", "Direct the final scene", "執導最後一幕"],
    ["C", "production_planning_expediting_clerk", "Plan the shooting schedule", "編排拍攝時間表"]),
  scene("pair-6", "A badminton tournament", "社區羽毛球賽",
    ["S", "coaches_scouts", "Teach a beginner how to serve", "教初學者發球"],
    ["E", "public_relations_specialists", "Get local teams to sign up", "招募區內球隊參賽"]),
  scene("pair-7", "A pineapple bun stall", "菠蘿包小店",
    ["R", "bakers", "Brush the buns with egg before baking", "在菠蘿包表面掃上蛋漿"],
    ["C", "bookkeeping_accounting_auditing_cler", "Balance the day’s sales and costs", "核對當天的收入和開支"]),
  scene("pair-8", "A new minibus route", "增設小巴路線",
    ["E", "project_management_specialists", "Pitch a new route to the district", "向街坊推介新路線"],
    ["I", "transportation_planners", "Find out why buses get stuck", "找出小巴經常塞車的原因"]),
  scene("pair-9", "A neighbourhood art day", "社區繪畫日",
    ["A", "fine_artists_including_painters", "Paint a mural for the neighbourhood", "為社區畫一幅壁畫"],
    ["S", "self_enrichment_teachers", "Guide someone through a first painting", "教人畫第一幅水彩畫"]),
  scene("pair-10", "A waterfront concert", "海濱音樂會",
    ["E", "agents_business_managers_artists", "Talk a band into joining the show", "邀請樂隊參與演出"],
    ["R", "sound_engineering_technicians", "Set up the sound equipment", "接駁舞台音響設備"]),
  scene("pair-11", "A district memory project", "街坊口述歷史計劃",
    ["C", "archivists", "Sort old photos by street and year", "按街道和年份整理舊照片"],
    ["S", "psychologist", "Help a neighbour share a memory", "陪街坊細說往事"]),
  scene("pair-12", "A night under the stars", "西貢觀星夜",
    ["I", "astronomers", "Identify a planet through a telescope", "用望遠鏡辨認行星"],
    ["A", "poets_lyricists_creative_writers", "Write a story set on a distant planet", "寫一個外星探險故事"]),
  scene("pair-13", "A dog adoption day", "狗狗領養日",
    ["S", "animal_trainers", "Show new owners how to train a dog", "教新主人訓練小狗"],
    ["R", "carpenters", "Build a wooden dog house", "動手搭建木狗屋"]),
  scene("pair-14", "A new juice bar", "果汁店開張",
    ["A", "graphic_designer", "Create a logo for the shop", "設計果汁店標誌"],
    ["E", "brand_manager", "Convince passers-by to try the juice", "吸引路人試飲新果汁"]),
  scene("pair-15", "A stream in Tai Po", "大埔溪澗考察",
    ["C", "cartographers_photogrammetrists", "Mark sample sites on a map", "在地圖標示採樣地點"],
    ["I", "environmental_science_protection_tec", "Investigate why the water turned cloudy", "調查溪水變混濁的原因"]),
];

// Reverse both roles in a different setting for each follow-up.
export const newScenes: Scene[] = [
  scene("extra-1", "Backstage at a musical", "音樂劇開場前",
    ["A", "set_exhibit_designers", "Design a miniature stage set", "設計舞台佈景模型"],
    ["R", "lighting_technicians", "Set up the stage lights", "安裝舞台燈具"]),
  scene("extra-2", "A charity run", "慈善長跑",
    ["S", "physiotherapist", "Guide runners through a stretch", "指導跑手做伸展運動"],
    ["I", "sports_scientist", "Study how heart rate changes after a run", "分析跑步後的心跳變化"]),
  scene("extra-3", "A youth festival", "青年節籌備會",
    ["C", "budget_analysts", "Check each team’s budget", "核對各隊的預算"],
    ["E", "first_line_supervisors_non", "Win support for a new activity", "說服夥伴支持新活動"]),
  scene("extra-4", "A kitchen experiment", "廚房實驗室",
    ["R", "food_preparation_workers", "Chop and stir-fry the ingredients", "切好食材再下鑊炒"],
    ["I", "food_scientists_technologists", "Test how heat changes the flavour", "測試火候怎樣影響味道"]),
  scene("extra-5", "A magazine about Hong Kong", "香港街角雜誌",
    ["C", "editors", "Check captions and page numbers", "核對圖說和頁碼"],
    ["A", "photographers", "Shoot the cover photo", "拍攝封面照片"]),
  scene("extra-6", "An after-school club", "課後興趣班",
    ["E", "hr_talent_partner", "Recruit volunteers to run sessions", "招募義工帶領活動"],
    ["S", "secondary_teacher", "Explain a tricky science idea", "幫學員弄懂科學原理"]),
  scene("extra-7", "A community plant sale", "社區植物義賣",
    ["C", "shipping_receiving_inventory_clerks", "Count the pots and update the list", "點算盆栽並更新清單"],
    ["R", "farmworkers_laborers_crop_nursery", "Pot the young plants", "把幼苗移植到花盆"]),
  scene("extra-8", "A new video channel", "新影片頻道",
    ["I", "search_marketing_strategists", "Find out when viewers stop watching", "分析觀眾在哪一段離開"],
    ["E", "sales_managers", "Pitch the channel to a sponsor", "向贊助商推介頻道"]),
  scene("extra-9", "A song for the district", "為社區寫一首歌",
    ["S", "music_therapists", "Help a shy singer practise the chorus", "陪害羞的歌手練唱副歌"],
    ["A", "writers_authors", "Write lyrics about a local street", "為街道寫一段歌詞"]),
  scene("extra-10", "A flower market", "年宵花市",
    ["R", "floral_designers", "Trim and tie bouquets for sale", "修剪枝葉並紮成花束"],
    ["E", "advertising_sales_agents", "Persuade vendors to share a stall", "游說花商合租攤位"]),
  scene("extra-11", "Opening night at the theatre", "劇場首演夜",
    ["S", "concierges", "Help visitors find accessible seats", "協助觀眾找到無障礙座位"],
    ["C", "ushers_lobby_attendants_ticket", "Check ticket numbers against the seat plan", "按座位表核對門票編號"]),
  scene("extra-12", "A Hong Kong geology show", "香港岩石展",
    ["A", "interior_designers", "Imagine a cave-themed exhibition space", "構思岩洞主題展區"],
    ["I", "geoscientists_hydrologists_geographe", "Examine clues to how a rock formed", "找出岩石形成的線索"]),
  scene("extra-13", "A toy workshop", "玩具工作坊",
    ["R", "robotics_technicians", "Fit the gears into a toy robot", "替玩具機械人裝上齒輪"],
    ["S", "elementary_school_teachers_special", "Teach a child how gears turn", "教小朋友齒輪怎樣轉動"]),
  scene("extra-14", "A late-night radio show", "深夜電台節目",
    ["E", "broadcast_announcers_radio_disc", "Persuade a guest to come on air", "說服嘉賓接受訪問"],
    ["A", "music_sound_producer", "Compose the opening tune", "創作節目主題音樂"]),
  scene("extra-15", "A neighbourhood survey", "社區意見調查",
    ["I", "survey_researchers", "Find out why residents disagree", "探究街坊意見不同的原因"],
    ["C", "file_clerks", "File responses by district", "按地區整理問卷"]),
];
