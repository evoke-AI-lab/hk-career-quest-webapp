import type { Lang } from "../types/career.ts";

// Original names for discussing preferences. These are editorial labels, not
// occupational titles or a new set of validated Holland scales.
type Copy = Record<Lang, string>;
export type Family = { key: string; noun: Copy; tagline: Copy };
type Entry = { code: string; character: string; motif: Copy; adjective: Copy; summary: Copy; example: Copy };

export const families: Family[] = [
  { key: "AE", noun: { en: "Trailblazer", tc: "先行者" }, tagline: { en: "I’ve got an idea!", tc: "我有條橋！" } },
  { key: "SI", noun: { en: "Listener", tc: "傾聽者" }, tagline: { en: "Take your time. I’m listening.", tc: "慢慢講，我聽緊。" } },
  { key: "RI", noun: { en: "Explorer", tc: "探索家" }, tagline: { en: "Let’s try it and see.", tc: "試過先知！" } },
  { key: "SE", noun: { en: "Guide", tc: "領航者" }, tagline: { en: "There’s room for you too!", tc: "一齊嚟吖，預埋你！" } },
  { key: "AI", noun: { en: "Dreamer", tc: "夢想家" }, tagline: { en: "What if we flipped it?", tc: "如果調轉嚟諗呢？" } },
  { key: "RE", noun: { en: "Pioneer", tc: "開拓者" }, tagline: { en: "I’ll go first!", tc: "我打頭陣！" } },
  { key: "IC", noun: { en: "Thinker", tc: "思考者" }, tagline: { en: "Hang on, there’s a clue here.", tc: "咦，有古怪喎！" } },
  { key: "AS", noun: { en: "Champion", tc: "鼓舞者" }, tagline: { en: "Made you smile!", tc: "你笑咗喇！" } },
  { key: "RS", noun: { en: "Ally", tc: "同行者" }, tagline: { en: "We’ve got this together.", tc: "一齊拍住上！" } },
  { key: "IE", noun: { en: "Challenger", tc: "挑戰者" }, tagline: { en: "Why do it that way?", tc: "點解一定要咁做？" } },
  { key: "RA", noun: { en: "Inventor", tc: "發明家" }, tagline: { en: "Let’s make our own!", tc: "我哋自己整吖！" } },
  { key: "SC", noun: { en: "Guardian", tc: "守護者" }, tagline: { en: "I’ve got you covered.", tc: "我幫你諗埋喇！" } },
  { key: "RC", noun: { en: "Strategist", tc: "策略家" }, tagline: { en: "Let’s take a closer look.", tc: "等我睇真啲先。" } },
  { key: "AC", noun: { en: "Creator", tc: "創作者" }, tagline: { en: "I’ve got my own style.", tc: "我有我襯！" } },
  { key: "EC", noun: { en: "Achiever", tc: "實幹家" }, tagline: { en: "I’ll make it happen.", tc: "講到做到！" } },
];

// The modifier describes the whole combination, including the order of
// the leading pair. Pair inversions sit together for side-by-side review.
// Stable artwork numbers follow the paper character sheet. The full ordered code selects the character.
export const combinations: Entry[] = [
  // Trailblazer · 先行者
  {
    code: "AER", character: "54", motif: { en: "One take", tc: "一鏡到底" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You dream up a fresh idea and get everyone to try it with you.", tc: "你喜歡想出新點子，帶大家一起動手試。" },
    example: { en: "You plan a one-take video, lead the crew and push the camera trolley yourself.", tc: "你構思了一段一鏡到底的短片，帶領團隊拍攝，還親自推動攝影車。" },
  },
  {
    code: "EAR", character: "87", motif: { en: "Street paint roller", tc: "街頭髹油轆" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "You get a team together, sketch out an idea and help build it.", tc: "你喜歡先召集人手，再一起設計，親手把構思變成作品。" },
    example: { en: "You pitch a street performance, design the backdrop and help paint it before opening night.", tc: "你爭取大家支持街頭演出，設計佈景，趕在首演前跟大家一起髹上顏色。" },
  },
  {
    code: "AEI", character: "55", motif: { en: "Magic opening", tc: "魔術揭幕" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You come up with different ideas and lead a trial to see which one catches on.", tc: "你喜歡想出幾個點子，帶大家逐一嘗試，看看哪個最吸引人。" },
    example: { en: "You devise two openings for a show, lead a rehearsal and find out which one catches attention.", tc: "你為表演設計兩個開場，帶領大家綵排，再看看觀眾對哪個較有興趣。" },
  },
  {
    code: "EAI", character: "09", motif: { en: "Clapperboard", tc: "拍板" }, adjective: { en: "Adaptable", tc: "靈活" },
    summary: { en: "You win people over to an idea and refine it by watching how they respond.", tc: "你喜歡爭取大家支持，再用實際反應來改良構思。" },
    example: { en: "You win support for a short film, devise two trailers and test which one draws more interest.", tc: "你為拍攝短片爭取支持，構思兩款預告片，再比較哪款較能吸引觀眾。" },
  },
  {
    code: "AES", character: "56", motif: { en: "Ribbon dance", tc: "舞動絲帶" }, adjective: { en: "Warm-hearted", tc: "暖心" },
    summary: { en: "You invent ways for everyone to join in, including people who might hang back.", tc: "你喜歡想出新玩法，讓每個人都找到自己想參與的部分。" },
    example: { en: "You imagine a dance finale, lead the group and help a shy performer find a part they enjoy.", tc: "你編排壓軸舞蹈，帶領大家排練，還幫一位怕羞的隊員選一段喜歡的舞步。" },
  },
  {
    code: "EAS", character: "88", motif: { en: "Costume switch", tc: "百變戲服" }, adjective: { en: "Versatile", tc: "多才" },
    summary: { en: "You bring people together and dream up a part that suits each person.", tc: "你喜歡發掘各人的長處，為每個人度身設計發揮的機會。" },
    example: { en: "You bring performers together for a show and create a welcoming role for each first-time actor.", tc: "你召集演員籌辦一場演出，特別為首次上台的演員度身設計角色。" },
  },
  {
    code: "AEC", character: "20", motif: { en: "Paper pinwheel", tc: "彩紙風車" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "You imagine a big moment and work with others to time every little detail.", tc: "你喜歡構思令人驚喜的場面，也享受跟大家逐一敲定細節。" },
    example: { en: "You create a stage show, bring a team together and time each lighting cue.", tc: "你構思一場舞台演出，召集人手，仔細編排每次轉換燈光的時間。" },
  },
  {
    code: "EAC", character: "89", motif: { en: "Opening ribbon", tc: "開幕剪綵" }, adjective: { en: "Resourceful", tc: "機智" },
    summary: { en: "You find a way to make an event happen, give it a theme and plan the running order.", tc: "你喜歡爭取機會，為活動想出主題，再排好每個環節。" },
    example: { en: "You secure a venue for a pop-up exhibition, shape its theme and organise the opening schedule.", tc: "你借到場地舉辦快閃展覽，構思展覽主題，再編排開幕當日的程序。" },
  },
  // Listener · 傾聽者
  {
    code: "SIR", character: "70", motif: { en: "Hoop helper", tc: "入球練習" }, adjective: { en: "Caring", tc: "貼心" },
    summary: { en: "You listen for what feels difficult, work out why and practise alongside the person.", tc: "你喜歡先聽對方說出困難，找出原因，再陪對方練習。" },
    example: { en: "You ask a new player which part of a shot feels awkward, then practise that movement together.", tc: "你問新隊員投籃時哪個動作最不順手，再陪對方集中練習這個動作。" },
  },
  {
    code: "ISR", character: "37", motif: { en: "Little pulley", tc: "滑輪吊鈎" }, adjective: { en: "Insightful", tc: "睿智" },
    summary: { en: "You work out how something works so you can show someone who is stuck.", tc: "你喜歡先弄清楚原理，再親手示範，解開別人的疑問。" },
    example: { en: "You investigate how a pulley works and use a model to show a friend why it helps.", tc: "你研究滑輪的原理，再用模型向朋友示範怎樣用較少的力提起重物。" },
  },
  {
    code: "SIA", character: "03", motif: { en: "Cat headphones", tc: "貓耳聽筒" }, adjective: { en: "Empathetic", tc: "知心" },
    summary: { en: "You listen for the part that is unclear and turn it into a picture or story.", tc: "你喜歡聽對方說到哪裏不明白，再用圖畫或故事解釋。" },
    example: { en: "You ask a classmate what makes fractions confusing and draw a comic to explain that part.", tc: "你問同學做分數題時哪一步最難明白，再畫一幅漫畫加以解釋。" },
  },
  {
    code: "ISA", character: "38", motif: { en: "Shadow moon", tc: "月影戲" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "You explore a question, then find an imaginative way to share the answer.", tc: "你喜歡追尋問題的答案，再用有趣的方式跟別人分享。" },
    example: { en: "You find out why the moon changes shape and explain it to children through a shadow play.", tc: "你研究月亮為何有圓有缺，再用皮影戲向小朋友解釋。" },
  },
  {
    code: "SIE", character: "71", motif: { en: "Open door", tc: "迎新大門" }, adjective: { en: "Encouraging", tc: "熱心" },
    summary: { en: "You listen to people’s worries, find out what is behind them and rally support for a change.", tc: "你喜歡聆聽別人的顧慮，了解原因，再提議大家一起改善。" },
    example: { en: "You listen to new members, find out why they hesitate to join in and propose a welcome session.", tc: "你聽新會員說出顧慮，了解他們遲遲未參與活動的原因，再提議舉辦迎新日。" },
  },
  {
    code: "ISE", character: "39", motif: { en: "Balance of evidence", tc: "求證天秤" }, adjective: { en: "Inquisitive", tc: "好奇" },
    summary: { en: "You check a story carefully and get others involved in finding out what is true.", tc: "你喜歡查清事情的來龍去脈，再帶大家一起分辨真偽。" },
    example: { en: "You investigate a rumour, explain the evidence and invite others to run a fact-checking session.", tc: "你查證一則傳聞，向大家解釋理據，再邀請朋友合辦工作坊，示範怎樣核實消息。" },
  },
  {
    code: "SIC", character: "72", motif: { en: "Focus timer", tc: "專注番茄鐘" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "You listen to a friend, spot a pattern and help plan a routine that fits.", tc: "你喜歡聽朋友說說近況，再一起找出規律，訂下可行的安排。" },
    example: { en: "You help a friend trace where their study routine breaks down and make a weekly plan together.", tc: "你陪朋友找出溫習時最容易分心的時段，再一起編排一星期的溫習時間表。" },
  },
  {
    code: "ISC", character: "40", motif: { en: "Arrival time", tc: "到站時間" }, adjective: { en: "Thoughtful", tc: "周到" },
    summary: { en: "You compare options and turn what you learn into a guide someone can use.", tc: "你喜歡比較不同做法，再按別人的需要整理成清楚的指引。" },
    example: { en: "You compare travel times and give new students a simple timetable for getting to campus.", tc: "你比較幾條上學路線的車程，替新生編製一份到校時間表。" },
  },
  // Explorer · 探索家
  {
    code: "RIA", character: "21", motif: { en: "Festival lantern", tc: "光影花燈" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You try things out, notice what changes and turn the effect into an idea for a piece of art.", tc: "你喜歡親手試出不同效果，從中找出創作靈感。" },
    example: { en: "You try three ways to light a paper lantern and turn the shadows into a moving skyline.", tc: "你試着從三個角度照亮紙燈籠，讓牆上的光影變成一幅會動的維港夜景。" },
  },
  {
    code: "IRA", character: "41", motif: { en: "Sail experiment", tc: "風帆實驗" }, adjective: { en: "Inventive", tc: "奇想" },
    summary: { en: "You look into how something in nature works, then use it in something you make.", tc: "你喜歡弄清楚事物的原理，再動手把新發現變成作品。" },
    example: { en: "You explore how a breeze moves a sail, then build a kinetic sculpture for a rooftop garden.", tc: "你研究風怎樣推動船帆，再為天台花園製作一件隨風轉動的雕塑。" },
  },
  {
    code: "RIS", character: "22", motif: { en: "Two-tone basketball", tc: "雙色籃球" }, adjective: { en: "Friendly", tc: "友善" },
    summary: { en: "You try things alongside a beginner to find what feels easiest for them.", tc: "你喜歡跟新手一起試，找出最容易掌握的做法。" },
    example: { en: "You try two ball sizes with a new player and compare shots to see which feels easier to control.", tc: "你跟新隊員試用一大一小兩個籃球，看看投籃時哪個較易控制。" },
  },
  {
    code: "IRS", character: "42", motif: { en: "Easy-grip zip", tc: "拉鏈小幫手" }, adjective: { en: "Considerate", tc: "貼心" },
    summary: { en: "You find out what makes something hard to use and build a fix for the person using it.", tc: "你喜歡先找出別人使用物件時的困難，再動手改良。" },
    example: { en: "You find out why a friend struggles with a zip and make a pull they can grip more easily.", tc: "你先了解朋友拉拉鏈時有甚麼困難，再動手做一個方便手指勾住的拉環。" },
  },
  {
    code: "RIE", character: "08", motif: { en: "Summit flag", tc: "山峰旗" }, adjective: { en: "Daring", tc: "大膽" },
    summary: { en: "You put a faster method to the test and use the results to get others on board.", tc: "你喜歡試出更方便的做法，再用結果說服大家。" },
    example: { en: "You try out a faster way to set up a market stall, time it and persuade the team to give it a go.", tc: "你試用新方法搭建市集攤位，計時比較，再說服隊友採用較快的做法。" },
  },
  {
    code: "IRE", character: "43", motif: { en: "Water meter", tc: "一滴水" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "You investigate the scale of a problem, make a prototype and pitch it to others.", tc: "你喜歡先找出問題有多大，再製作樣辦，向大家推介。" },
    example: { en: "You investigate wasted water, build a simple gauge and pitch it to a gardening club.", tc: "你研究淋花時浪費了多少水，自製簡單的水量計，再向園藝學會推介。" },
  },
  {
    code: "RIC", character: "23", motif: { en: "Model racer", tc: "直線小跑車" }, adjective: { en: "Methodical", tc: "細緻" },
    summary: { en: "You adjust one part at a time and keep track of what changes.", tc: "你喜歡逐一調校零件，記下每次改動帶來的效果。" },
    example: { en: "You adjust a model car one part at a time and record which change keeps it running straight.", tc: "你逐一調校模型車的零件，記下怎樣調校才能令車子沿直線行駛。" },
  },
  {
    code: "IRC", character: "17", motif: { en: "Bubble flask", tc: "實驗瓶" }, adjective: { en: "Experimental", tc: "實驗" },
    summary: { en: "You plan a fair test, build a few models and compare the results.", tc: "你喜歡設計實驗，親手製作不同的模型，比較測試結果。" },
    example: { en: "You test paper bridge designs and build each one to the same dimensions for a fair comparison.", tc: "你製作幾款大小相同的紙橋模型，比較哪一款能承受較大的重量。" },
  },
  // Guide · 領航者
  {
    code: "SER", character: "73", motif: { en: "Flying disc", tc: "接力飛碟" }, adjective: { en: "Energetic", tc: "活力" },
    summary: { en: "You spot who has been left out and bring the group together to practise.", tc: "你會留意誰還未有機會參與，再帶大家一起練習。" },
    example: { en: "You notice who hasn’t had a turn, gather a few teammates and start a passing drill.", tc: "你留意到有隊員一直沒有機會接球，便找來幾位隊友，一起練習傳球。" },
  },
  {
    code: "ESR", character: "90", motif: { en: "Shore patrol", tc: "海灘清潔" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "You bring different groups together and pitch in alongside them.", tc: "你喜歡促成不同小組合作，自己也會帶頭出力。" },
    example: { en: "You get two clubs to join forces for a beach clean-up and collect rubbish alongside them.", tc: "你促成兩個學會合辦海灘清潔活動，當日也跟大家一起在沙灘撿垃圾。" },
  },
  {
    code: "SEI", character: "74", motif: { en: "Peas together", tc: "並肩小豆" }, adjective: { en: "Attentive", tc: "知心" },
    summary: { en: "You check in with people who hang back and help the group understand why.", tc: "你喜歡主動關心較少參與的人，跟大家找出原因。" },
    example: { en: "You ask who feels left out, bring the group together and investigate what stops people joining in.", tc: "你主動問候感到被冷落的組員，再跟大家一起找出他們難以投入活動的原因。" },
  },
  {
    code: "ESI", character: "91", motif: { en: "Mentor match", tc: "師友紅線" }, adjective: { en: "Perceptive", tc: "敏銳" },
    summary: { en: "You introduce people who might click and look into what makes a good pairing.", tc: "你喜歡介紹志趣相投的人認識，再了解他們合拍的原因。" },
    example: { en: "You bring a mentor and a learner together, then find out what makes the pairing work.", tc: "你為導師和學員牽線，再了解這對拍檔合作愉快的原因。" },
  },
  {
    code: "SEA", character: "16", motif: { en: "Star megaphone", tc: "星星喇叭" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "You welcome newcomers by getting everyone to invent a game that breaks the ice.", tc: "你喜歡照顧新來的朋友，帶大家想出有趣的相識方式。" },
    example: { en: "You welcome new members, rally the team and invent a game to help everyone learn each other’s names.", tc: "為了歡迎新隊員，你帶領大家設計一個遊戲，幫助大家記住彼此的名字。" },
  },
  {
    code: "ESA", character: "92", motif: { en: "Neighbourhood mural", tc: "鄰里壁畫" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You gather people around a creative project where everyone can tell a story.", tc: "你喜歡召集大家一起創作，讓每個人都能說出自己的故事。" },
    example: { en: "You bring neighbours together for a festival and help each family add a scene to a mural.", tc: "你號召街坊合辦節慶活動，協助每戶人家在壁畫上添一幅生活小景。" },
  },
  {
    code: "SEC", character: "75", motif: { en: "Community soup", tc: "街坊湯煲" }, adjective: { en: "Considerate", tc: "細心" },
    summary: { en: "You ask what people need and organise a schedule that lets more of them join in.", tc: "你會先關心大家的需要，再安排時間，讓更多人可以參與。" },
    example: { en: "You find volunteers for a community kitchen and arrange shifts that fit their availability.", tc: "你為社區廚房招募義工，再按各人方便的時間編排當值表。" },
  },
  {
    code: "ESC", character: "93", motif: { en: "Reading pair", tc: "共讀小隊" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "You recruit volunteers and match them with people whose needs and schedules fit.", tc: "你喜歡招募人手，再按各人的時間和需要配對。" },
    example: { en: "You recruit reading partners for children and match their weekly schedules.", tc: "你招募義工陪小朋友閱讀，按雙方每星期方便的時間配對。" },
  },
  // Dreamer · 夢想家
  {
    code: "AIR", character: "57", motif: { en: "Undersea city", tc: "深海小城" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "You imagine another world, research how it could work and build a model.", tc: "你喜歡想像一個新世界，再研究怎樣把它做成模型。" },
    example: { en: "You imagine a city under the sea, research how light travels in water and build a glowing model.", tc: "你構思一座海底城市，研究光在水中怎樣傳播，再製作一個會發光的模型。" },
  },
  {
    code: "IAR", character: "44", motif: { en: "Gecko grip", tc: "壁虎吸盤" }, adjective: { en: "Nature-loving", tc: "自然" },
    summary: { en: "You study nature for design ideas and make a prototype to try them out.", tc: "你喜歡觀察大自然，從中找出設計靈感，再製作樣辦。" },
    example: { en: "You study how geckos grip a wall and sketch a new shoe sole before making a model.", tc: "你研究壁虎怎樣爬牆，從中構思鞋底的新坑紋，再製作模型。" },
  },
  {
    code: "AIS", character: "14", motif: { en: "Moon rabbit", tc: "月兔" }, adjective: { en: "Playful", tc: "童心" },
    summary: { en: "You invent a mystery, check the facts behind it and help others solve it.", tc: "你喜歡構思有趣的故事，查清細節，再陪別人一起解謎。" },
    example: { en: "You invent a mystery about a lost animal, check its habits and lead children through the clues.", tc: "你構思一個小動物失蹤的故事，查清楚牠的習性，再帶小朋友循線索解謎。" },
  },
  {
    code: "IAS", character: "05", motif: { en: "Vintage camera", tc: "舊相機" }, adjective: { en: "Nostalgic", tc: "懷舊" },
    summary: { en: "You dig into local history and find a creative way to share it with others.", tc: "你喜歡查找身邊的歷史，再用創作跟別人分享發現。" },
    example: { en: "You investigate why old street names changed and share an illustrated map with new neighbours.", tc: "你翻查資料，找出舊街改名的原因，再畫一幅地圖跟新街坊分享。" },
  },
  {
    code: "AIE", character: "58", motif: { en: "Tram adventure", tc: "電車遊戲" }, adjective: { en: "Bold", tc: "大膽" },
    summary: { en: "You imagine a new story, research its setting and pitch it to others.", tc: "你喜歡構思新奇的故事，再搜集資料，爭取別人支持。" },
    example: { en: "You imagine a game set in old Hong Kong, research the streets and pitch the story to a studio.", tc: "你構思一款以昔日香港為背景的遊戲，翻查舊相片，考證當年的街道面貌，再向遊戲製作公司推介故事。" },
  },
  {
    code: "IAE", character: "45", motif: { en: "Midnight radio", tc: "夜話咪高峰" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You investigate a curious rumour and turn what you find into a pitch.", tc: "你喜歡追查有趣的傳聞，再把發現變成吸引人的提案。" },
    example: { en: "You investigate an urban legend, devise a podcast and pitch the first episode to a producer.", tc: "你查證一個都市傳說，構思網上電台節目，再向監製推介第一集的內容。" },
  },
  {
    code: "AIC", character: "59", motif: { en: "Time orbit", tc: "時光星環" }, adjective: { en: "Meticulous", tc: "縝密" },
    summary: { en: "You imagine a plot, check the facts and put every event in its place.", tc: "你喜歡構思環環相扣的情節，查證資料，理清先後次序。" },
    example: { en: "You invent a time-travel story, research the period and build a timeline to keep the plot consistent.", tc: "你構思一個穿梭時空的故事，翻查史料，列出大事年表，令情節前後呼應。" },
  },
  {
    code: "IAC", character: "46", motif: { en: "Birdsong", tc: "鳥鳴記號" }, adjective: { en: "Observant", tc: "細膩" },
    summary: { en: "You notice patterns in small details and invent a way to record them.", tc: "你喜歡從細節中找出規律，再設計一套方法記錄下來。" },
    example: { en: "You look for patterns in birdsong and invent a set of symbols to catalogue each call.", tc: "你細聽雀鳥的叫聲，找出當中的規律，再設計一套符號，方便分類記錄。" },
  },
  // Pioneer · 開拓者
  {
    code: "REI", character: "24", motif: { en: "Trail compass", tc: "指南針" }, adjective: { en: "Practical", tc: "實戰" },
    summary: { en: "You try different options for yourself before recommending one to the group.", tc: "你喜歡先親身試過不同做法，再向大家推薦最合適的一種。" },
    example: { en: "You test two routes for a charity walk and persuade the organisers to try the smoother one.", tc: "你親身試走兩條慈善步行路線，再向主辦機構推薦較易走的一條。" },
  },
  {
    code: "ERI", character: "94", motif: { en: "Wheel test", tc: "車輪測試" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You get a team building something and test how to make it easier to use.", tc: "你喜歡帶大家動手製作，再一起研究怎樣用起來更順手。" },
    example: { en: "You lead a team building a cart and test which wheel size makes it easiest to push.", tc: "你帶領組員製作手推車，再試用不同大小的車輪，看看哪款推起來最省力。" },
  },
  {
    code: "REA", character: "15", motif: { en: "Whale parade", tc: "鯨魚花車" }, adjective: { en: "Inventive", tc: "百變" },
    summary: { en: "You start with materials at hand and get others to help transform them.", tc: "你喜歡就地取材，帶大家把平凡的東西變出新花樣。" },
    example: { en: "You assemble a festival float and lead the team in giving it the look of a giant sea creature.", tc: "你動手組裝巡遊花車，帶領隊員將花車裝飾成一條巨鯨。" },
  },
  {
    code: "ERA", character: "95", motif: { en: "Koi parade", tc: "飛躍錦鯉" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You start a group project and work together to give it a distinctive look.", tc: "你喜歡發起製作計劃，再跟大家一起想出獨特的造型。" },
    example: { en: "You organise a team to build a parade float and give it the shape of a leaping carp.", tc: "你召集同伴製作巡遊花車，將車身設計成一條躍出水面的鯉魚。" },
  },
  {
    code: "RES", character: "25", motif: { en: "Bike repair", tc: "單車維修" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "You tackle a practical problem and bring others in to lend a hand.", tc: "你喜歡先動手解決眼前的問題，再找人一起幫忙。" },
    example: { en: "You set up a bicycle repair station and recruit volunteers to help first-time riders.", tc: "你設立單車維修站，招募義工協助剛學會踏單車的人。" },
  },
  {
    code: "ERS", character: "96", motif: { en: "First stir-fry", tc: "一鑊上菜" }, adjective: { en: "Upbeat", tc: "熱情" },
    summary: { en: "You start a group around a shared interest and show beginners how to get started.", tc: "你喜歡召集有共同興趣的人，親身示範，帶新手入門。" },
    example: { en: "You start a cooking group, prepare the first meal and show new members a few basic techniques.", tc: "你發起成立烹飪小組，親手煮第一餐，向新組員示範幾項基本技巧。" },
  },
  {
    code: "REC", character: "26", motif: { en: "Market stall", tc: "市集小檔" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "You get things up and running, then organise who will take each turn.", tc: "你喜歡先把事情辦妥，再分配工作，讓大家順利接手。" },
    example: { en: "You build a pop-up stall and put a team in charge of opening it on time each day.", tc: "你搭好市集攤位，再編排當值表，確保每天準時開檔。" },
  },
  {
    code: "ERC", character: "13", motif: { en: "Rooftop garden", tc: "天台花園" }, adjective: { en: "Steady", tc: "穩健" },
    summary: { en: "You launch a project, do the first bit of building and plan how to keep it going.", tc: "你喜歡帶頭開展計劃，親手做好第一步，再安排日後的工作。" },
    example: { en: "You take charge of a rooftop garden, build the planters and draw up a watering rota.", tc: "你負責天台花園計劃，動手製作花槽，再編排輪流淋花的時間表。" },
  },
  // Thinker · 思考者
  {
    code: "ICR", character: "47", motif: { en: "Clockwork clue", tc: "齒輪追蹤" }, adjective: { en: "Experimental", tc: "實驗" },
    summary: { en: "You look through records for clues and test your hunch with something you can handle.", tc: "你喜歡翻查紀錄找出線索，再動手驗證推斷。" },
    example: { en: "You trace a strange noise through a maintenance log and test the suspected part on a model.", tc: "你翻查維修紀錄，推斷怪聲來自哪個零件，再用模型測試。" },
  },
  {
    code: "CIR", character: "104", motif: { en: "Growth ruler", tc: "量高度" }, adjective: { en: "Methodical", tc: "嚴謹" },
    summary: { en: "You organise the records, spot an unusual result and measure it again yourself.", tc: "你喜歡整理紀錄，發現異常就親自再量度一次。" },
    example: { en: "You sort a month of plant measurements, spot unusual growth and check the plants with a ruler.", tc: "你整理過去一個月的植物生長紀錄，發現其中一株長得特別快，便拿尺再量一次。" },
  },
  {
    code: "ICA", character: "48", motif: { en: "Time capsule", tc: "海旁舊照" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You date old clues, put them in order and sketch how things have changed.", tc: "你喜歡考證舊資料，按時間整理線索，再畫出當中的變化。" },
    example: { en: "You date a collection of old photographs and draw a timeline of the changing waterfront.", tc: "你考證一批舊相片的拍攝年份，再按年代繪出海旁的變遷。" },
  },
  {
    code: "CIA", character: "12", motif: { en: "Abacus", tc: "彩珠算盤" }, adjective: { en: "Visual", tc: "圖像" },
    summary: { en: "You sort through results, find the turning point and show it in a picture.", tc: "你喜歡整理數據，找出關鍵時刻，再用圖像說明。" },
    example: { en: "You catalogue a season’s results, identify turning points and illustrate them in a match poster.", tc: "你整理整季賽果，找出扭轉形勢的幾場比賽，再把精彩一刻畫成海報。" },
  },
  {
    code: "ICS", character: "49", motif: { en: "Found violin", tc: "尋回小提琴" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "You follow a trail and check each clue to help someone solve a problem.", tc: "你喜歡追尋線索，逐項核對，替別人解決眼前的難題。" },
    example: { en: "You compare the lost-property records and help a passenger find a missing instrument.", tc: "你核對失物登記冊上的資料，幫乘客尋回遺失的樂器。" },
  },
  {
    code: "CIS", character: "105", motif: { en: "Friendly eraser", tc: "擦走錯處" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "You sort through someone’s practice results, find the sticking point and work through it together.", tc: "你喜歡整理別人的練習紀錄，找出難處，再一起解題。" },
    example: { en: "You sort practice results by topic, identify a tricky step and help a friend work through it.", tc: "你按課題整理練習成績，找出朋友經常出錯的地方，再陪對方一起解題。" },
  },
  {
    code: "ICE", character: "50", motif: { en: "Paper trail", tc: "單據線索" }, adjective: { en: "Perceptive", tc: "敏銳" },
    summary: { en: "You work out why the numbers have changed and use the evidence to make a case.", tc: "你喜歡查出數字背後的原因，再用證據說服大家改變做法。" },
    example: { en: "You trace a rise in printing costs through invoices and convince the group to change the order.", tc: "你逐張核對發票，找出印刷費上升的原因，再說服組員調整訂單。" },
  },
  {
    code: "CIE", character: "106", motif: { en: "Box office", tc: "票房時段" }, adjective: { en: "Strategic", tc: "策略" },
    summary: { en: "You organise the figures, spot where a change would help most and recommend a plan.", tc: "你喜歡先把數據分類，再找出最值得改善的地方，提出建議。" },
    example: { en: "You organise ticket sales by time, find the busiest hour and make a case for opening another counter.", tc: "你按時段整理售票紀錄，找出最繁忙的一小時，再建議在該時段加開售票櫃位。" },
  },
  // Champion · 鼓舞者
  {
    code: "ASR", character: "01", motif: { en: "Lion dance", tc: "醒獅" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "You turn someone’s experience into a story and make the props together.", tc: "你喜歡把別人的經歷寫成故事，再跟大家一起把故事演出來。" },
    example: { en: "You write a short play about a newcomer’s first day and make the props with the cast.", tc: "你把新同學開學第一天的心情寫成短劇，再跟演員一起製作道具。" },
  },
  {
    code: "SAR", character: "76", motif: { en: "Friendly mask", tc: "小狐狸面具" }, adjective: { en: "Warm-hearted", tc: "暖心" },
    summary: { en: "You help someone settle their nerves by dreaming up and making something together.", tc: "你喜歡陪人設計和製作小道具，讓對方放鬆心情，踏出第一步。" },
    example: { en: "You help a nervous performer invent a character and make a mask together for the first rehearsal.", tc: "你陪一位緊張的演員構思角色，再一起製作首次綵排用的面具。" },
  },
  {
    code: "ASI", character: "60", motif: { en: "Comic memories", tc: "舊街漫畫" }, adjective: { en: "Nostalgic", tc: "懷舊" },
    summary: { en: "You draw family stories and look up details that bring a memory back to life.", tc: "你喜歡把家人的故事畫下來，再查找昔日的生活細節。" },
    example: { en: "You turn a grandparent’s memory into a comic and check old maps to redraw the street accurately.", tc: "你把祖父母的兒時回憶畫成漫畫，翻查舊地圖，畫出當年街道的面貌。" },
  },
  {
    code: "SAI", character: "77", motif: { en: "First crayon", tc: "第一支蠟筆" }, adjective: { en: "Empathetic", tc: "知心" },
    summary: { en: "You create something with someone and look for clues to how they feel.", tc: "你喜歡陪人畫出日常生活的片段，從中了解對方的心情。" },
    example: { en: "You help a child draw a story about starting school and explore which parts worry them most.", tc: "你陪小朋友畫出開學第一天的情景，從中了解他最擔心甚麼。" },
  },
  {
    code: "ASE", character: "61", motif: { en: "Singalong", tc: "合唱結他" }, adjective: { en: "Spirited", tc: "熱血" },
    summary: { en: "You make something to cheer a friend on and get the whole crowd involved.", tc: "你喜歡用自己的創作替人打氣，還會帶動全場參與。" },
    example: { en: "You write a song for a friend and draw a crowd into singing the chorus together.", tc: "你寫了一首歌送給朋友，演出時還帶動全場一起唱副歌。" },
  },
  {
    code: "SAE", character: "78", motif: { en: "Sunshine cheer", tc: "太陽打氣隊" }, adjective: { en: "Upbeat", tc: "陽光" },
    summary: { en: "You help a quieter friend put an idea into words and get others to join in.", tc: "你喜歡鼓勵平日較少出聲的人表達心意，再帶大家響應。" },
    example: { en: "You encourage a quiet group to invent a team chant and lead everyone in their first try.", tc: "你鼓勵平日較少說話的隊員創作打氣口號，再帶頭喊出第一句。" },
  },
  {
    code: "ASC", character: "62", motif: { en: "Memory tape", tc: "街坊錄音帶" }, adjective: { en: "Expressive", tc: "細膩" },
    summary: { en: "You capture people’s stories in sound or pictures and arrange them into a sequence.", tc: "你喜歡用聲音或圖像記下別人的故事，再用心編排。" },
    example: { en: "You turn neighbours’ memories into an audio walk and arrange the clips in walking order.", tc: "你把街坊的回憶製作成語音導賞，按沿途景點的先後次序編排錄音片段。" },
  },
  {
    code: "SAC", character: "79", motif: { en: "Growth journal", tc: "成長日記" }, adjective: { en: "Gentle", tc: "溫柔" },
    summary: { en: "You help someone find a fun way to keep track of every small step forward.", tc: "你喜歡陪人設計有趣的記錄方法，一起見證每一點進步。" },
    example: { en: "You help a friend make a colourful progress journal and add a page for each small achievement.", tc: "你陪朋友設計一本色彩繽紛的成長日誌，每有一點進步就添上一頁。" },
  },
  // Ally · 同行者
  {
    code: "RSI", character: "27", motif: { en: "Paddle rhythm", tc: "划艇拍子" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You practise with someone and compare methods until you find one that feels right.", tc: "你喜歡陪別人試幾種做法，一起找出最順手的一種。" },
    example: { en: "You paddle alongside a beginner and compare two strokes to see which helps them keep pace.", tc: "你陪初學者划艇，試試兩種划槳方法，看哪種較容易跟上節奏。" },
  },
  {
    code: "SRI", character: "80", motif: { en: "Balcony herbs", tc: "露台香草" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "You lend a hand and keep trying small changes to see what works best.", tc: "你喜歡先幫人動手處理，再慢慢試出最合適的做法。" },
    example: { en: "You help a neighbour tend a balcony garden and try different spots to see where the herbs grow best.", tc: "你幫街坊打理露台的小花園，在不同位置試種香草，看看哪裏長得最好。" },
  },
  {
    code: "RSA", character: "28", motif: { en: "Dragon puppet", tc: "小龍手偶" }, adjective: { en: "Playful", tc: "童心" },
    summary: { en: "You make something together and dream up different ways to play with it.", tc: "你喜歡跟別人一起動手做小玩意，再想出不同玩法。" },
    example: { en: "You build a simple puppet with a child and help them invent its walk.", tc: "你跟小朋友一起做手偶，再請小朋友想想它走起路來是甚麼模樣。" },
  },
  {
    code: "SRA", character: "10", motif: { en: "Patched pack", tc: "補丁背囊" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "You mend something for a friend and add a personal touch you know they will love.", tc: "你喜歡替人修補物件，再添上對方喜歡的設計。" },
    example: { en: "You help a friend mend a torn backpack and turn the patch into a picture of their favourite animal.", tc: "你幫朋友修補背囊，在補過的地方繡上對方最喜歡的動物。" },
  },
  {
    code: "RSE", character: "19", motif: { en: "Rhythm drum", tc: "節拍鼓" }, adjective: { en: "Energetic", tc: "活力" },
    summary: { en: "You demonstrate a move, practise it with someone and get the whole group moving.", tc: "你喜歡親身示範，陪人練習，再帶動全組參與。" },
    example: { en: "You demonstrate a dance step, then get the whole group to join in.", tc: "你示範一個舞步，帶動全組跟着節拍一起跳。" },
  },
  {
    code: "SRE", character: "81", motif: { en: "Garden crew", tc: "花園小隊" }, adjective: { en: "Enthusiastic", tc: "熱心" },
    summary: { en: "You work alongside someone who needs a hand and invite others to pitch in.", tc: "你喜歡先跟人一起出力，再邀請身邊的人加入。" },
    example: { en: "You join a neighbour clearing a shared garden and invite others to help replant it.", tc: "你跟街坊一起清理屋苑花園，再邀請其他居民一同種花。" },
  },
  {
    code: "RSC", character: "29", motif: { en: "Bedroll", tc: "捲起睡袋" }, adjective: { en: "Dependable", tc: "可靠" },
    summary: { en: "You show someone how to do a task and make a checklist they can use next time.", tc: "你喜歡親手示範，再跟對方列好清單，方便下次自己做。" },
    example: { en: "You show a newcomer how to pack the camping gear and make a checklist for their next trip.", tc: "你示範怎樣收拾露營用品，再跟首次露營的朋友列出下次出發前要帶的物品。" },
  },
  {
    code: "SRC", character: "82", motif: { en: "Racket keeper", tc: "球拍收納" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "You help someone put things in order so they can find everything next time.", tc: "你喜歡幫人把物件收拾妥當，讓對方下次容易找到。" },
    example: { en: "You help a new teammate pack the sports kit and mark where each piece belongs.", tc: "你幫新隊員收拾體育用品，逐一貼上標籤，註明存放位置。" },
  },
  // Challenger · 挑戰者
  {
    code: "IER", character: "51", motif: { en: "Queue switch", tc: "改道小高手" }, adjective: { en: "Practical", tc: "實幹" },
    summary: { en: "You observe a problem, make the case for a change and test it in practice.", tc: "你喜歡觀察問題出在哪裏，說服大家轉換做法，再動手試驗。" },
    example: { en: "You study where queues form, win support for a new layout and move the stalls to test it.", tc: "你觀察哪裏最容易排長龍，說服大家更改攤位佈局，再搬動攤位試試效果。" },
  },
  {
    code: "EIR", character: "97", motif: { en: "Waste-free lunch", tc: "惜食餐盤" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "You set a goal for change, gather evidence and test a new approach yourself.", tc: "你喜歡提出改善目標，再收集數據，親自試驗新方法。" },
    example: { en: "You propose cutting waste at lunch, measure what gets thrown away and try a new serving tray.", tc: "你提議減少午膳廚餘，量度每天倒掉的食物有多重，再試用新款餐盤。" },
  },
  {
    code: "IEA", character: "11", motif: { en: "Lightning puzzle", tc: "閃電拼圖" }, adjective: { en: "Inventive", tc: "破格" },
    summary: { en: "You spot an overlooked detail and propose a surprising way to use it.", tc: "你喜歡找出大家忽略的地方，再提出出人意表的新玩法。" },
    example: { en: "You find out what visitors overlook and pitch an exhibition that begins with a mystery.", tc: "你找出參觀者最容易忽略的細節，提議用它來設一道謎題，為展覽揭開序幕。" },
  },
  {
    code: "EIA", character: "98", motif: { en: "Twist ending", tc: "另一個結局" }, adjective: { en: "Bold", tc: "大膽" },
    summary: { en: "You question the original idea, study people’s reactions and design an alternative.", tc: "你喜歡挑戰原來的構思，研究大家的反應，再設計另一個版本。" },
    example: { en: "You challenge a campaign idea, compare audience reactions and devise a different ending for the advert.", tc: "你對原來的宣傳構思有疑問，於是比較觀眾的反應，為廣告設計另一個結局。" },
  },
  {
    code: "IES", character: "52", motif: { en: "Buddy link", tc: "結伴同行" }, adjective: { en: "Caring", tc: "暖心" },
    summary: { en: "You investigate what is making things hard for others and win support for a way to help.", tc: "你喜歡追問別人遇到甚麼困難，再爭取大家支持，合力改善。" },
    example: { en: "You study why beginners leave a club and persuade the committee to set up a buddy scheme.", tc: "你了解新會員退會的原因，說服幹事會推行新舊會員結伴計劃。" },
  },
  {
    code: "EIS", character: "99", motif: { en: "Late-night lamp", tc: "夜讀小燈" }, adjective: { en: "Passionate", tc: "熱血" },
    summary: { en: "You speak up for a change and ask the people affected what they need.", tc: "你喜歡替大家爭取改變，走訪受影響的人，了解他們的需要。" },
    example: { en: "You make the case for longer library hours, investigate demand and listen to students who study late.", tc: "為了爭取延長圖書館開放時間，你調查使用情況，訪問晚上留館溫習的同學。" },
  },
  {
    code: "IEC", character: "53", motif: { en: "Venue selector", tc: "場地選址" }, adjective: { en: "Analytical", tc: "理性" },
    summary: { en: "You compare options, recommend one and show the figures behind your choice.", tc: "你喜歡比較不同方案，選出最合適的一個，再逐項解釋理據。" },
    example: { en: "You compare three venues, recommend one and back your case with an itemised budget.", tc: "你比較三個場地，向組員推薦其中一個，再逐項列出預算，說明選擇的理由。" },
  },
  {
    code: "EIC", character: "100", motif: { en: "Fare check", tc: "精算車費" }, adjective: { en: "Resourceful", tc: "精明" },
    summary: { en: "You suggest a better deal and check each figure to see how much it would save.", tc: "你喜歡提出更划算的方案，再逐項核實可以省下多少。" },
    example: { en: "You propose a cheaper travel plan and compare every fare in a spreadsheet to support your pitch.", tc: "你提議改走一條車費較低的路線，用電子試算表逐程比較車費，說明可以節省多少。" },
  },
  // Inventor · 發明家
  {
    code: "RAI", character: "04", motif: { en: "Paper crane", tc: "紙鶴" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You make the same design in different materials and compare the results.", tc: "你喜歡用不同材料製作同一件作品，比較出來的效果。" },
    example: { en: "You fold the same pattern in different papers to find out which holds its shape best.", tc: "你用幾種紙摺出同款紙鶴，看看用哪種紙最不易變形。" },
  },
  {
    code: "ARI", character: "63", motif: { en: "Folding stool", tc: "交叉摺櫈" }, adjective: { en: "Imaginative", tc: "巧思" },
    summary: { en: "You sketch an idea, make prototypes and test which one works better.", tc: "你喜歡先畫出設計，親手造出樣辦，再試試哪款較實用。" },
    example: { en: "You sketch a folding stool and make two models to see which shape is more stable.", tc: "你畫好摺櫈的草圖，親手做兩個模型，比較哪款設計較穩固。" },
  },
  {
    code: "RAS", character: "30", motif: { en: "Cotton reel", tc: "針線魔法" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "You give an old item a fresh design and enjoy showing others how you did it.", tc: "你喜歡把舊物改出新花款，也樂意把做法教給別人。" },
    example: { en: "You turn a friend’s worn shirt into a bag and teach them your favourite stitch.", tc: "你把朋友的舊恤衫改成布袋，再教對方你最喜歡的針法。" },
  },
  {
    code: "ARS", character: "64", motif: { en: "Easy handle", tc: "彩虹手柄" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "You design something around a friend’s needs and make it together.", tc: "你喜歡按朋友的需要設計物件，再跟對方一起製作。" },
    example: { en: "You design a colourful handle and make it with someone who finds small grips hard to hold.", tc: "朋友覺得原來的手柄太幼，難以握穩。你設計了一款彩色手柄，跟朋友一起動手製作。" },
  },
  {
    code: "RAE", character: "31", motif: { en: "Handmade stamp", tc: "印花章" }, adjective: { en: "Adventurous", tc: "大膽" },
    summary: { en: "You craft something distinctive and invite others to give it a try.", tc: "你喜歡親手做出有特色的小物，再向其他人推介。" },
    example: { en: "You make a set of patterned stamps and invite a local shop to try them on its packaging.", tc: "你親手刻了一套印章，邀請附近的小店試用，在包裝紙上印出圖案。" },
  },
  {
    code: "ARE", character: "65", motif: { en: "Team jersey", tc: "隊衫新款" }, adjective: { en: "Trendsetting", tc: "潮流" },
    summary: { en: "You dream up a new look, make a sample and get others to try it on.", tc: "你喜歡設計新款式，親手印製樣辦，邀請大家試用。" },
    example: { en: "You design a team shirt, print the first sample and persuade the squad to wear it.", tc: "你設計隊衫，親手印製樣辦，拿給隊員試穿，爭取大家採用你的設計。" },
  },
  {
    code: "RAC", character: "32", motif: { en: "Stacked pottery", tc: "陶杯小塔" }, adjective: { en: "Precise", tc: "精準" },
    summary: { en: "You make a matching set by hand and check the measurements as you go.", tc: "你喜歡親手製作一整套作品，仔細量度每件的大小。" },
    example: { en: "You craft a set of ceramic cups, each with its own colour but the same carefully measured rim.", tc: "你做了一套不同顏色的陶杯，逐一量度杯口，確保大小一致。" },
  },
  {
    code: "ARC", character: "66", motif: { en: "Paper pattern", tc: "剪裁紙樣" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "You design something and record each step so you can make it again.", tc: "你喜歡先設計款式，再逐步記下做法，方便下次照樣製作。" },
    example: { en: "You sketch a bag, cut out the fabric and mark each piece so the pattern can be used again.", tc: "你設計布袋，按紙樣裁好布料，逐塊做記號，方便日後照樣再做。" },
  },
  // Guardian · 守護者
  {
    code: "SCR", character: "83", motif: { en: "Care bundle", tc: "愛心包袱" }, adjective: { en: "Practical", tc: "務實" },
    summary: { en: "You ask what someone needs, check the list and put everything together yourself.", tc: "你喜歡先問清楚對方需要甚麼，再逐一核對，親手準備。" },
    example: { en: "You ask what each family needs, check the list and pack their supplies by hand.", tc: "你了解各個家庭的需要，按清單核對物資，再親手逐份包好。" },
  },
  {
    code: "CSR", character: "107", motif: { en: "Tripod setup", tc: "搭好腳架" }, adjective: { en: "Hands-on", tc: "主動" },
    summary: { en: "You put loan records in order, find the right equipment and help set it up.", tc: "你喜歡先整理好借用紀錄，再幫人找齊物件，一起安裝。" },
    example: { en: "You organise a lending list, help members find their equipment and set it up with them.", tc: "你整理器材借用紀錄，協助會員找齊所需器材，再一起安裝。" },
  },
  {
    code: "SCI", character: "84", motif: { en: "Paperclip keeper", tc: "夾好表格" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "You guide someone through the paperwork and find the step most likely to trip them up.", tc: "你喜歡陪人處理繁複的手續，找出哪一步最容易出錯。" },
    example: { en: "You help new students keep track of forms and investigate which steps often cause delays.", tc: "你協助新生整理入學表格，了解哪個申請步驟最容易引致延誤。" },
  },
  {
    code: "CSI", character: "108", motif: { en: "Book finder", tc: "預約書蟲" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You organise the records and investigate what is keeping someone waiting.", tc: "你喜歡先理順紀錄，再找出別人要等候的原因。" },
    example: { en: "You keep track of reading requests, help readers find books and investigate the longest waits.", tc: "你整理圖書預約紀錄，協助讀者找書，再了解為甚麼有些書的輪候時間特別長。" },
  },
  {
    code: "SCA", character: "85", motif: { en: "Step-free path", tc: "無障礙路線" }, adjective: { en: "Thoughtful", tc: "體貼" },
    summary: { en: "You find out what someone needs and turn tricky instructions into a clear picture.", tc: "你喜歡了解別人的需要，把繁複的指示畫成易明的圖。" },
    example: { en: "You help visitors find accessible routes and turn the directions into a simple picture guide.", tc: "你替訪客找出無障礙路線，再畫一張地圖，標明沿途的指示牌。" },
  },
  {
    code: "CSA", character: "18", motif: { en: "Pop-up guide", tc: "立體小書" }, adjective: { en: "Inventive", tc: "創意" },
    summary: { en: "You sort the essential information and design a guide that newcomers can follow.", tc: "你喜歡整理實用資料，再設計一份讓新手容易跟隨的指南。" },
    example: { en: "You sort the welcome information for new students and draw a friendly map of their first day.", tc: "你整理新生入學資料，繪製校園地圖，標明開學當日的集合地點和路線。" },
  },
  {
    code: "SCE", character: "86", motif: { en: "Community minibus", tc: "接送小巴" }, adjective: { en: "Enthusiastic", tc: "熱心" },
    summary: { en: "You check what each person needs and reach out to people who can help.", tc: "你喜歡逐一照顧大家的需要，主動聯絡可以幫忙的人。" },
    example: { en: "You keep track of who needs a lift and recruit drivers to make sure everyone can attend.", tc: "你記下哪些參加者需要接送，再招募義務司機，讓大家都能出席。" },
  },
  {
    code: "CSE", character: "109", motif: { en: "Filling the gap", tc: "補位夥伴" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "You check the schedule, spot gaps in the team and invite people to help.", tc: "你喜歡仔細查看安排，找出缺少人手的地方，再邀請別人幫忙。" },
    example: { en: "You organise a volunteer roster, check who needs support and recruit people to fill the gaps.", tc: "你整理義工當值表，了解哪些時段人手不足，再招募義工補上空缺。" },
  },
  // Strategist · 策略家
  {
    code: "RCI", character: "33", motif: { en: "Pocket radio", tc: "收音機" }, adjective: { en: "Practical", tc: "現實" },
    summary: { en: "You assemble the parts and check each connection to find the fault.", tc: "你喜歡動手組裝，逐一檢查，找出問題所在。" },
    example: { en: "You assemble a small radio in order, then trace a loose connection when the sound cuts out.", tc: "你按步驟裝好小型收音機。試機時聲音時斷時續，你逐一檢查接駁位，找出鬆脫的一處。" },
  },
  {
    code: "CRI", character: "110", motif: { en: "Calliper check", tc: "零件量度" }, adjective: { en: "Precise", tc: "精準" },
    summary: { en: "You check the plan, measure the parts and trace a small mismatch to its source.", tc: "你喜歡對照圖則，親手量度，查出細微偏差的來源。" },
    example: { en: "You check a model against its plans, measure the parts and trace the source of a mismatch.", tc: "你對照圖則檢查模型，逐件量度零件的尺寸，查出偏差來自哪裏。" },
  },
  {
    code: "RCA", character: "34", motif: { en: "Harbour mosaic", tc: "海港拼磚" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You measure as you go and fit small pieces together to make a picture.", tc: "你喜歡仔細量度，再親手把零散的材料拼成作品。" },
    example: { en: "You lay tiles along a measured grid and fit a harbour scene into the pattern.", tc: "你量好尺寸，畫上方格，再用小塊瓷磚拼出維港兩岸的景色。" },
  },
  {
    code: "CRA", character: "111", motif: { en: "Perfect corners", tc: "對齊邊框" }, adjective: { en: "Artistic", tc: "美學" },
    summary: { en: "You check the measurements and adjust the finishing touches for a consistent look.", tc: "你喜歡先核對尺寸，再動手調整設計，令整體風格更統一。" },
    example: { en: "You check the measurements for a display, fit the panels and add a border that ties them together.", tc: "你核對展板尺寸，逐塊裝好，再加上同款邊框，令整個展覽的風格更統一。" },
  },
  {
    code: "RCS", character: "35", motif: { en: "Tool caddy", tc: "工具好幫手" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "You label each tool and put it away so a newcomer can find it too.", tc: "你喜歡把工具逐件放好，讓新手也能輕易找到。" },
    example: { en: "You label a set of tools, put each one in place and show a new teammate where to find it.", tc: "你替工具貼上標籤，逐件放回原位，再帶新隊員熟習工具的擺放位置。" },
  },
  {
    code: "CRS", character: "112", motif: { en: "Pitching camp", tc: "小帳篷" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "You check that everything is there and walk a beginner through each step.", tc: "你喜歡先點齊用品，再逐步示範，陪新手一起完成。" },
    example: { en: "You check each piece of camping gear, put up a tent and show new campers how the parts fit.", tc: "你逐件檢查露營用品，動手搭營，向初學者示範怎樣接駁各支營柱。" },
  },
  {
    code: "RCE", character: "36", motif: { en: "Sound check", tc: "試音咪" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "You set up equipment in sequence and lead the team through a final check.", tc: "你喜歡親手依次裝好器材，再帶大家做最後檢查。" },
    example: { en: "You set up the stage equipment in sequence and take charge of the final sound check.", tc: "你依次架設舞台器材，並負責帶領全隊做最後一次試音。" },
  },
  {
    code: "CRE", character: "06", motif: { en: "Owl watch", tc: "貓頭鷹" }, adjective: { en: "Cautious", tc: "謹慎" },
    summary: { en: "You work down a checklist, test each item and make the case for replacing worn parts.", tc: "你喜歡按清單逐件試用，再提醒大家哪些物件需要更換。" },
    example: { en: "You check the workshop inventory, test the tools and persuade the team to replace worn items.", tc: "你按清單點算工場裏的工具，逐件試用，再說服組員更換已磨損的工具。" },
  },
  // Creator · 創作者
  {
    code: "ACR", character: "67", motif: { en: "In the frame", tc: "相框構圖" }, adjective: { en: "Hands-on", tc: "巧手" },
    summary: { en: "You picture the finished look, arrange the pieces and put each one in place by hand.", tc: "你喜歡先構思整體效果，排好次序，再逐件動手完成。" },
    example: { en: "You design a photo wall, plan the order of the prints and mount each one by hand.", tc: "你設計一幅相片牆，排好相片的次序，再親手逐張裝裱。" },
  },
  {
    code: "CAR", character: "113", motif: { en: "Album binding", tc: "相簿裝訂" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "You organise the contents, design the outside and put the first copy together.", tc: "你喜歡先整理好內容，再設計外觀，親手完成第一件作品。" },
    example: { en: "You arrange the pages of a photo book, refine the cover and bind a first copy by hand.", tc: "你排好相簿的頁次，修訂封面設計，再親手裝訂第一本樣書。" },
  },
  {
    code: "ACI", character: "07", motif: { en: "Vinyl record", tc: "黑膠唱片" }, adjective: { en: "Retro", tc: "復古" },
    summary: { en: "You take inspiration from old designs, group them by style and uncover their stories.", tc: "你喜歡從舊設計找靈感，按風格分類，再追查背後的故事。" },
    example: { en: "You create a display of old signs, group them by lettering and trace the origins of each style.", tc: "你籌辦舊招牌展覽，按字體把招牌分類，再追查各款字體的來歷。" },
  },
  {
    code: "CAI", character: "114", motif: { en: "Archive clipping", tc: "舊報考證" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "You organise the material, shape it into a story and check the details.", tc: "你喜歡先整理素材，再編排故事，逐一核實細節。" },
    example: { en: "You organise interview clips, shape the story and check the details against old newspaper reports.", tc: "你整理訪問錄影，編排故事內容，再翻查舊報章，核實當中的細節。" },
  },
  {
    code: "ACS", character: "68", motif: { en: "Feather touch", tc: "觸感羽毛" }, adjective: { en: "Perceptive", tc: "細膩" },
    summary: { en: "You design an experience around the senses and guide people through the differences.", tc: "你喜歡設計不同的感官體驗，再引導別人細味當中的分別。" },
    example: { en: "You put together a tactile exhibition, arrange the pieces by texture and guide visitors around it.", tc: "你策劃觸感展覽，按質感編排展品，帶領參觀者親手感受當中的分別。" },
  },
  {
    code: "CAS", character: "115", motif: { en: "Picture recipe", tc: "圖解食譜" }, adjective: { en: "Friendly", tc: "親切" },
    summary: { en: "You put the steps in order, illustrate them and try them with a beginner.", tc: "你喜歡先理清步驟，再畫出圖解，陪初學者一起試。" },
    example: { en: "You organise the steps in a recipe, draw the instructions and help a beginner follow them.", tc: "你整理食譜，把烹調步驟逐一畫出來，再陪初學者跟着做。" },
  },
  {
    code: "ACE", character: "69", motif: { en: "Festival fan", tc: "破格舞台" }, adjective: { en: "Bold", tc: "破格" },
    summary: { en: "You give an event a distinctive style, arrange the programme and pitch it to others.", tc: "你喜歡為活動定下鮮明的風格，再編排節目，向人推介。" },
    example: { en: "You design a themed festival programme, arrange the line-up and pitch it to a venue.", tc: "你為藝術節構思主題，編排演出次序，再向場地負責人推介整套節目。" },
  },
  {
    code: "CAE", character: "116", motif: { en: "Cover concept", tc: "前衛封面" }, adjective: { en: "Adventurous", tc: "前衛" },
    summary: { en: "You organise the material, design a new look and persuade the group to try it.", tc: "你喜歡先整理內容，再設計新面貌，說服大家試用。" },
    example: { en: "You sort submissions for a magazine, design the front page and persuade the team to try a new layout.", tc: "你整理雜誌來稿，設計封面，再說服編輯組試用新版面。" },
  },
  // Achiever · 實幹家
  {
    code: "ECR", character: "101", motif: { en: "Starting horn", tc: "起跑號角" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "You take charge of an event, organise the team and help set up the venue.", tc: "你喜歡統籌大型活動，分好工作後，也會親自佈置場地。" },
    example: { en: "You take charge of a sports day, assign each station and set out the equipment yourself.", tc: "你統籌陸運會，安排各個比賽場地的人手，再親自擺放器材。" },
  },
  {
    code: "CER", character: "117", motif: { en: "Delivery test", tc: "單車試路" }, adjective: { en: "Steady", tc: "穩健" },
    summary: { en: "You draw up a plan, get the team on board and test it yourself.", tc: "你喜歡先擬好計劃，跟大家商量，再親身試一次。" },
    example: { en: "You map out delivery times, agree on the route with the team and try it by bicycle.", tc: "你編排送貨時間表，跟組員商定路線，再親自踏單車試走一趟。" },
  },
  {
    code: "ECI", character: "102", motif: { en: "Fundraising pig", tc: "小豬籌款箱" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You lead a team towards a goal and look through the records to find what worked best.", tc: "你喜歡帶隊達成目標，也會整理紀錄，研究哪些方法最有效。" },
    example: { en: "You lead a fundraising drive, track donations and investigate why one approach works better.", tc: "你帶領大家籌款，記錄每筆捐款，再研究為甚麼某種籌款方法特別有效。" },
  },
  {
    code: "CEI", character: "118", motif: { en: "Budget keeper", tc: "預算錢罌" }, adjective: { en: "Savvy", tc: "精明" },
    summary: { en: "You prepare a budget, win support and work out where the money will go furthest.", tc: "你喜歡先擬好預算，爭取支持，再找出最值得花錢的地方。" },
    example: { en: "You lay out the budget, win support for a new plan and investigate which costs could fall further.", tc: "你擬好預算，爭取大家支持新計劃，再研究哪些開支還可以節省。" },
  },
  {
    code: "ECA", character: "02", motif: { en: "Star timer", tc: "星砂漏" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You get everyone to agree on the timing, then design a memorable moment.", tc: "你喜歡帶領大家把時間表敲定，再設計一個令人難忘的環節。" },
    example: { en: "You lead a festival launch, agree on a timetable and design a striking countdown display.", tc: "你統籌藝術節開幕禮，跟各方敲定時間表，再設計一個搶眼的倒數裝置。" },
  },
  {
    code: "CEA", character: "119", motif: { en: "Milestone posters", tc: "日程海報" }, adjective: { en: "Imaginative", tc: "巧思" },
    summary: { en: "You set out the schedule, agree on dates and give each stage a visual identity.", tc: "你喜歡先排好進度，跟各人協調，再用圖像呈現每個階段。" },
    example: { en: "You organise a launch calendar, secure the team’s agreement and design a poster for each milestone.", tc: "你編排活動日程，跟組員商定各個重要日子，再為每個階段設計一張海報。" },
  },
  {
    code: "ECS", character: "103", motif: { en: "Trip planner", tc: "旅行小隊" }, adjective: { en: "Considerate", tc: "貼心" },
    summary: { en: "You organise an outing, settle the details and check in with anyone who needs help.", tc: "你喜歡統籌活動，安排好細節，再親自關心需要協助的人。" },
    example: { en: "You run a day trip, organise the bookings and check in with participants who need extra help.", tc: "你籌辦一天遊，安排訂車訂位，再逐一聯絡需要協助的參加者。" },
  },
  {
    code: "CES", character: "120", motif: { en: "Welcome bell", tc: "預約小鈴" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "You coordinate the timetable and help newcomers choose a session that suits them.", tc: "你喜歡先協調各方的時間，再幫新參加者選擇合適的場次。" },
    example: { en: "You prepare a timetable, bring the organisers to an agreement and help newcomers choose a session.", tc: "你擬好時間表，跟各主辦機構商定場次，再協助首次參加的人選擇合適的時段。" },
  },
];
