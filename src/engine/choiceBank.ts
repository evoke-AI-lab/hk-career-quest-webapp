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

// The same anchors appear in the question and the report.
export const interestScale = [
  {tc:"完全不想", en:"Not at all"}, {tc:"不太想", en:"Not keen"},
  {tc:"一般", en:"Neutral"}, {tc:"有點想", en:"Keen"}, {tc:"很想", en:"Very keen"},
] as const;

// Six single activities anchor enjoyment. Their pictures never recur in the comparisons.
export const warmUps = [
  warm("crane", "R", "robotics_eng", "Assembling a robot arm", "組裝機械臂",
    "Would you like to put a robot arm together?", "你想把零件", "組裝成機械臂嗎？"),
  warm("club", "S", "school_counsellor", "Helping a newcomer choose a club", "協助新人挑選社團",
    "Would you like to help someone new choose a club?", "你想幫新成員", "挑選適合的社團嗎？"),
  warm("dragon", "A", "game_animator", "Sketching a dragon in flight", "畫出飛龍的姿態",
    "Would you like to sketch a dragon gliding over Victoria Harbour?", "你想畫出飛龍", "掠過維港的姿態嗎？"),
  warm("boats", "C", "maritime_logistics", "Making a delivery timetable", "編排送貨時間表",
    "Would you like to plan delivery times for several islands?", "你想為離島送貨服務", "編排時間表嗎？"),
  warm("birds", "I", "zoologists_wildlife_biologists", "Comparing bird sightings", "比較觀鳥紀錄",
    "Would you like to use bird sightings to find feeding spots?", "你想比較觀鳥紀錄，", "找出雀鳥在哪裏覓食嗎？"),
  warm("festival", "E", "event_producer", "Pitching a festival idea", "為嘉年華構思爭取支持",
    "Would you like to pitch your idea for a festival?", "你想向大家推介", "你的嘉年華構思嗎？"),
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
    ["R", "craft_artists", "Fit bamboo strips into a lantern frame", "用竹條紮成燈籠骨架"],
    ["A", "fashion_designer", "Sketch a costume for the dancers", "為舞蹈員畫服裝草圖"]),
  scene("pair-2", "Rooftop herb garden", "天台香草園",
    ["I", "soil_plant_scientists", "Test which soil helps mint grow", "測試哪種泥土適合種薄荷"],
    ["S", "park_naturalists", "Teach a neighbour to grow mint", "教街坊種薄荷"]),
  scene("pair-3", "Weekend night market", "週末夜市",
    ["E", "fundraisers", "Persuade a shop to sponsor a stall", "游說商店贊助攤位"],
    ["C", "order_clerks", "Check stock against the order list", "按訂貨清單核對存貨"]),
  scene("pair-4", "Harbourfront bike race", "海濱單車賽",
    ["I", "data_ml_scientist", "Use lap times to spot a slowdown", "比較每圈用時，找出何時減速"],
    ["R", "bicycle_repairers", "Adjust a bike’s brakes for the race", "賽前調校單車煞車系統"]),
  scene("pair-5", "Short film in Mong Kok", "旺角街頭短片",
    ["A", "film_director", "Sketch the shots for the last scene", "畫出最後一幕的分鏡"],
    ["C", "production_planning_expediting_clerk", "Schedule each scene’s filming time", "編排每一幕的拍攝時間"]),
  scene("pair-6", "Community badminton cup", "社區羽毛球賽",
    ["S", "coaches_scouts", "Coach a beginner on their serve", "指導初學者發球"],
    ["E", "public_relations_specialists", "Recruit local teams for the cup", "招募區內球隊參賽"]),
  scene("pair-7", "Pineapple bun stall", "菠蘿包攤位",
    ["R", "bakers", "Brush egg wash onto the buns", "在麵包上均勻掃上蛋漿"],
    ["C", "bookkeeping_accounting_auditing_cler", "Match receipts to the day’s sales", "按收據核對當日銷售額"]),
  scene("pair-8", "New minibus route", "小巴新路線",
    ["E", "project_management_specialists", "Win local support for a minibus stop", "爭取街坊支持增設小巴站"],
    ["I", "transportation_planners", "Find out why minibuses run late", "找出小巴誤點的原因"]),
  scene("pair-9", "Neighbourhood art day", "社區繪畫日",
    ["A", "fine_artists_including_painters", "Paint a mural of a local street", "以街景為題創作壁畫"],
    ["S", "self_enrichment_teachers", "Help a beginner paint a first picture", "指導初學者畫第一幅畫"]),
  scene("pair-10", "Harbourfront concert", "海濱音樂會",
    ["E", "agents_business_managers_artists", "Negotiate a fee with the band", "跟樂隊商議演出費"],
    ["R", "sound_engineering_technicians", "Connect the stage microphones", "接駁舞台咪高峰"]),
  scene("pair-11", "Neighbourhood memories", "街坊口述歷史",
    ["C", "archivists", "File old photos by street and year", "按街道和年份整理舊照片"],
    ["S", "psychologist", "Help a neighbour tell their story", "協助街坊講述自己的故事"]),
  scene("pair-12", "Stargazing in Sai Kung", "西貢觀星夜",
    ["I", "astronomers", "Use a star chart to identify a planet", "參照星圖辨認行星"],
    ["A", "poets_lyricists_creative_writers", "Write an adventure on a distant planet", "寫一個在遙遠星球探險的故事"]),
  scene("pair-13", "Dog adoption day", "小狗領養日",
    ["S", "animal_trainers", "Teach new owners to train their dog", "教新主人訓練小狗"],
    ["R", "carpenters", "Build a wooden shelter for a dog", "動手搭建木製狗屋"]),
  scene("pair-14", "Opening a juice bar", "果汁店開張",
    ["A", "graphic_designer", "Draw an original logo for the shop", "為果汁店設計原創標誌"],
    ["E", "brand_manager", "Promote a new juice to passers-by", "向路人推介新口味果汁"]),
  scene("pair-15", "Stream study in Tai Po", "大埔溪澗考察",
    ["C", "cartographers_photogrammetrists", "Mark sample numbers on a map", "在地圖標上樣本編號"],
    ["I", "environmental_science_protection_tec", "Find out why the stream turned cloudy", "調查溪水變混濁的原因"]),
];

// Reverse both roles in a different setting for each follow-up.
export const newScenes: Scene[] = [
  scene("extra-1", "Backstage at a musical", "音樂劇幕後",
    ["A", "set_exhibit_designers", "Plan the colours of a stage set", "為舞台佈景配色"],
    ["R", "lighting_technicians", "Mount lights on the stage rig", "把燈具裝在舞台燈架上"]),
  scene("extra-2", "Charity run", "慈善長跑",
    ["S", "physiotherapist", "Lead runners through a stretch", "帶領跑手做伸展運動"],
    ["I", "sports_scientist", "Compare heart rates after the run", "比較跑手在賽後的心跳率"]),
  scene("extra-3", "Youth festival", "青年嘉年華",
    ["C", "budget_analysts", "Check stall costs against the budget", "按預算核對各攤位的開支"],
    ["E", "first_line_supervisors_non", "Lead the team running a game stall", "帶領團隊經營遊戲攤位"]),
  scene("extra-4", "Kitchen experiment", "廚房小實驗",
    ["R", "food_preparation_workers", "Slice vegetables into even strips", "把蔬菜切成粗幼相同的條狀"],
    ["I", "food_scientists_technologists", "Test how heat changes the flavour", "測試火候如何影響味道"]),
  scene("extra-5", "Hong Kong street magazine", "香港街頭雜誌",
    ["C", "editors", "Check photo captions against a list", "按清單核對相片說明"],
    ["A", "photographers", "Frame a street photo for the cover", "為封面街景照構圖"]),
  scene("extra-6", "After-school workshop", "課後工作坊",
    ["E", "hr_talent_partner", "Choose volunteers to lead each group", "挑選義工帶領各組"],
    ["S", "secondary_teacher", "Explain a tricky idea to a learner", "向學員講解難懂的概念"]),
  scene("extra-7", "Community plant sale", "社區植物義賣",
    ["C", "shipping_receiving_inventory_clerks", "Update the stock list for each plant", "更新各種植物的存貨紀錄"],
    ["R", "farmworkers_laborers_crop_nursery", "Move seedlings into larger pots", "把幼苗移植到大花盆"]),
  scene("extra-8", "Launching a video channel", "開設影片頻道",
    ["I", "search_marketing_strategists", "Find where viewers stop watching", "找出觀眾在哪一段停止觀看"],
    ["E", "sales_managers", "Pitch the channel to a sponsor", "向贊助商推介頻道"]),
  scene("extra-9", "A song for the neighbourhood", "為社區寫首歌",
    ["S", "music_therapists", "Help a new singer practise the chorus", "陪初學者練唱副歌"],
    ["A", "writers_authors", "Write lyrics about a local street", "以區內街道為題寫歌詞"]),
  scene("extra-10", "Lunar New Year flower market", "年宵花市",
    ["R", "floral_designers", "Trim stems for a batch of bouquets", "為一批花束修剪花莖"],
    ["E", "advertising_sales_agents", "Negotiate stall rent with a florist", "跟花商商議攤位租金"]),
  scene("extra-11", "Theatre opening night", "劇場首演夜",
    ["S", "concierges", "Guide visitors to their seats", "引領觀眾到座位"],
    ["C", "ushers_lobby_attendants_ticket", "Check seat numbers against tickets", "按門票核對座位編號"]),
  scene("extra-12", "Hong Kong rock exhibition", "香港岩石展",
    ["A", "interior_designers", "Sketch a cave-themed exhibition space", "畫出岩洞主題展區的構想"],
    ["I", "geoscientists_hydrologists_geographe", "Study how the rock layers formed", "研究岩層如何形成"]),
  scene("extra-13", "Clockwork toy workshop", "發條玩具工作坊",
    ["R", "robotics_technicians", "Fit the gears in a wind-up toy", "把齒輪裝進發條玩具"],
    ["S", "elementary_school_teachers_special", "Teach a child how gears turn", "教小朋友認識齒輪怎樣轉動"]),
  scene("extra-14", "Late-night radio show", "深夜電台節目",
    ["E", "broadcast_announcers_radio_disc", "Invite a guest to join the show", "邀請嘉賓參與節目"],
    ["A", "music_sound_producer", "Compose a short opening tune", "創作一段簡短的開場音樂"]),
  scene("extra-15", "District survey", "各區意見調查",
    ["I", "survey_researchers", "Explore why opinions differ by district", "探究各區意見不同的原因"],
    ["C", "file_clerks", "File survey replies by district", "按地區整理問卷回覆"]),
];
