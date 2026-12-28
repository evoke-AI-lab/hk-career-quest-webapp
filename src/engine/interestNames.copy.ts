import type { Lang } from "../types/career.ts";

// Original names for discussing preferences. These are editorial labels, not
// occupational titles or a new set of validated Holland scales.
type Copy = Record<Lang, string>;
type Series = { key: string; noun: Copy };
type Entry = { code: string; character: string; motif: Copy; adjective: Copy; summary: Copy; example: Copy };

// Shared surnames keep the original illustrations and titles recognisable.
export const series: Series[] = [
  { key: "AE", noun: { en: "Trailblazer", tc: "先行者" } },
  { key: "SI", noun: { en: "Listener", tc: "傾聽者" } },
  { key: "RI", noun: { en: "Explorer", tc: "探索家" } },
  { key: "SE", noun: { en: "Guide", tc: "領航者" } },
  { key: "AI", noun: { en: "Dreamer", tc: "夢想家" } },
  { key: "RE", noun: { en: "Pioneer", tc: "開拓者" } },
  { key: "IC", noun: { en: "Thinker", tc: "思考者" } },
  { key: "AS", noun: { en: "Champion", tc: "鼓舞者" } },
  { key: "RS", noun: { en: "Ally", tc: "同行者" } },
  { key: "IE", noun: { en: "Challenger", tc: "挑戰者" } },
  { key: "RA", noun: { en: "Inventor", tc: "發明家" } },
  { key: "SC", noun: { en: "Guardian", tc: "守護者" } },
  { key: "RC", noun: { en: "Strategist", tc: "策略家" } },
  { key: "AC", noun: { en: "Creator", tc: "創作者" } },
  { key: "EC", noun: { en: "Achiever", tc: "實幹家" } },
];

// The modifier describes the whole combination, including the order of
// the leading pair. Pair inversions sit together for side-by-side review.
// Stable artwork numbers follow the paper character sheet. The full ordered code selects the character.
export const combinations: Entry[] = [
  // Trailblazer · 先行者
  {
    code: "AER", character: "54", motif: { en: "One take", tc: "一鏡到底" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You picture a scene, bring a crew together to film it and get behind the camera yourself.", tc: "你喜歡先構思畫面，再號召伙伴拍攝，自己也動手操作器材。" },
    example: { en: "You plan a one-take video, lead the crew and push the camera trolley yourself.", tc: "你構思了一段一鏡到底的短片，帶領團隊拍攝，還親自推動攝影車。" },
  },
  {
    code: "EAR", character: "87", motif: { en: "Street paint roller", tc: "街頭髹油轆" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "You like winning backing for a show, leading the design and helping build the set yourself.", tc: "你喜歡先爭取支持，帶領伙伴設計演出，自己也參與製作佈景。" },
    example: { en: "You pitch a street performance, design the backdrop and help paint it before opening night.", tc: "你爭取大家支持街頭演出，設計佈景，趕在首演前跟大家一起髹上顏色。" },
  },
  {
    code: "AEI", character: "55", motif: { en: "Magic opening", tc: "魔術揭幕" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You enjoy inventing an opening act, directing a rehearsal and finding out what holds an audience.", tc: "你喜歡想出吸引人的開場，帶領大家綵排，再研究觀眾的反應。" },
    example: { en: "You devise two openings for a show, lead a rehearsal and find out which one catches attention.", tc: "你為表演設計兩個開場，帶領大家綵排，再看看觀眾對哪個較有興趣。" },
  },
  {
    code: "EAI", character: "09", motif: { en: "Clapperboard", tc: "拍板" }, adjective: { en: "Adaptable", tc: "靈活" },
    summary: { en: "You enjoy securing a screening, devising alternative cuts and investigating what audiences respond to.", tc: "你喜歡為團隊爭取試映機會，構思不同版本，再分析觀眾的反應。" },
    example: { en: "You win support for a short film, devise two trailers and test which one draws more interest.", tc: "你為拍攝短片爭取支持，構思兩款預告片，再比較哪款較能吸引觀眾。" },
  },
  {
    code: "AES", character: "56", motif: { en: "Ribbon dance", tc: "舞動絲帶" }, adjective: { en: "Warm-hearted", tc: "暖心" },
    summary: { en: "You like imagining a performance and leading rehearsals that give each person a part they enjoy.", tc: "你喜歡構思演出，帶領團隊排練，讓每個人都找到合適的角色。" },
    example: { en: "You imagine a dance finale, lead the group and help a shy performer find a part they enjoy.", tc: "你編排壓軸舞蹈，帶領大家排練，還幫一位怕羞的隊員選一段喜歡的舞步。" },
  },
  {
    code: "EAS", character: "88", motif: { en: "Costume switch", tc: "百變戲服" }, adjective: { en: "Versatile", tc: "多才" },
    summary: { en: "You enjoy putting a cast together and inventing roles that help first-time performers take part.", tc: "你喜歡召集團隊演出，設計新角色，幫首次上台的人找到發揮機會。" },
    example: { en: "You bring performers together for a show and create a welcoming role for each first-time actor.", tc: "你召集演員籌辦一場演出，特別為首次上台的演員度身設計角色。" },
  },
  {
    code: "AEC", character: "20", motif: { en: "Paper pinwheel", tc: "彩紙風車" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "You enjoy dreaming up a stage effect, rallying a crew and planning the timing of every cue.", tc: "你喜歡設計舞台上的驚喜，召集伙伴，再把燈光和節奏逐一編排好。" },
    example: { en: "You create a stage show, bring a team together and time each lighting cue.", tc: "你構思一場舞台演出，召集人手，仔細編排每次轉換燈光的時間。" },
  },
  {
    code: "EAC", character: "89", motif: { en: "Opening ribbon", tc: "開幕剪綵" }, adjective: { en: "Resourceful", tc: "機智" },
    summary: { en: "You like securing a venue, leading the creative direction and coordinating the opening programme.", tc: "你喜歡先爭取場地，帶領大家定下創作主題，再排好開幕流程。" },
    example: { en: "You secure a venue for a pop-up exhibition, shape its theme and organise the opening schedule.", tc: "你借到場地舉辦快閃展覽，構思展覽主題，再編排開幕當日的程序。" },
  },
  // Listener · 傾聽者
  {
    code: "SIR", character: "70", motif: { en: "Hoop helper", tc: "入球練習" }, adjective: { en: "Caring", tc: "貼心" },
    summary: { en: "You enjoy listening to a teammate, finding out which move feels awkward and practising it together.", tc: "你喜歡聆聽隊友的感受，找出不順手的動作，再陪對方練習。" },
    example: { en: "You ask a new player which part of a shot feels awkward, then practise that movement together.", tc: "你問新隊員投籃時哪個動作最不順手，再陪對方集中練習這個動作。" },
  },
  {
    code: "ISR", character: "37", motif: { en: "Little pulley", tc: "滑輪吊鈎" }, adjective: { en: "Insightful", tc: "睿智" },
    summary: { en: "You enjoy figuring out how a mechanism works and helping someone test it on a model.", tc: "你喜歡弄清楚機械原理，陪別人用簡單模型驗證答案。" },
    example: { en: "You investigate how a pulley works and use a model to show a friend why it helps.", tc: "你研究滑輪的原理，再用模型向朋友示範怎樣用較少的力提起重物。" },
  },
  {
    code: "SIA", character: "03", motif: { en: "Cat headphones", tc: "貓耳聽筒" }, adjective: { en: "Empathetic", tc: "知心" },
    summary: { en: "You like hearing a learner’s reasoning, finding the confusing step and drawing a way through it.", tc: "你喜歡聽同學解釋疑難，找出不明白的地方，再畫圖幫忙。" },
    example: { en: "You ask a classmate what makes fractions confusing and draw a comic to explain that part.", tc: "你問同學做分數題時哪一步最難明白，再畫一幅漫畫加以解釋。" },
  },
  {
    code: "ISA", character: "38", motif: { en: "Shadow moon", tc: "月影戲" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "You like investigating a familiar puzzle and helping others understand it through a story.", tc: "你喜歡追問日常現象的成因，再用小故事幫別人理解。" },
    example: { en: "You find out why the moon changes shape and explain it to children through a shadow play.", tc: "你研究月亮為何有圓有缺，再用皮影戲向小朋友解釋。" },
  },
  {
    code: "SIE", character: "71", motif: { en: "Open door", tc: "迎新大門" }, adjective: { en: "Encouraging", tc: "熱心" },
    summary: { en: "You enjoy hearing newcomers’ concerns, investigating barriers and speaking up for a change.", tc: "你喜歡聽新成員說出顧慮，查找參與障礙，再為大家爭取改善。" },
    example: { en: "You listen to new members, find out why they hesitate to join in and propose a welcome session.", tc: "你聽新會員說出顧慮，了解他們遲遲未參與活動的原因，再提議舉辦迎新日。" },
  },
  {
    code: "ISE", character: "39", motif: { en: "Balance of evidence", tc: "求證天秤" }, adjective: { en: "Inquisitive", tc: "好奇" },
    summary: { en: "You enjoy tracing a claim to its source, teaching others to check it and organising a workshop.", tc: "你喜歡追查消息來源，教人核實資料，再召集伙伴一起推廣。" },
    example: { en: "You investigate a rumour, explain the evidence and invite others to run a fact-checking session.", tc: "你查證一則傳聞，向大家解釋理據，再邀請朋友合辦工作坊，示範怎樣核實消息。" },
  },
  {
    code: "SIC", character: "72", motif: { en: "Focus timer", tc: "專注番茄鐘" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "You like helping a friend notice when they focus best and fitting a study plan around their day.", tc: "你喜歡陪朋友找出最能專心的時段，再按對方的生活節奏訂計劃。" },
    example: { en: "You help a friend trace where their study routine breaks down and make a weekly plan together.", tc: "你陪朋友找出溫習時最容易分心的時段，再一起編排一星期的溫習時間表。" },
  },
  {
    code: "ISC", character: "40", motif: { en: "Arrival time", tc: "到站時間" }, adjective: { en: "Thoughtful", tc: "周到" },
    summary: { en: "You like comparing routes and helping newcomers choose one with a timetable they can follow.", tc: "你喜歡比較不同方案，替初來的人找出合適選擇，整理成實用指引。" },
    example: { en: "You compare travel times and give new students a simple timetable for getting to campus.", tc: "你比較幾條上學路線的車程，替新生編製一份到校時間表。" },
  },
  // Explorer · 探索家
  {
    code: "RIA", character: "21", motif: { en: "Festival lantern", tc: "光影花燈" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You like moving a light to see how shadows change, then using that discovery to make art.", tc: "你喜歡親手調整光源，找出影子變化的規律，再用光影創作。" },
    example: { en: "You try three ways to light a paper lantern and turn the shadows into a moving skyline.", tc: "你試着從三個角度照亮紙燈籠，讓牆上的光影變成一幅會動的維港夜景。" },
  },
  {
    code: "IRA", character: "41", motif: { en: "Sail experiment", tc: "風帆實驗" }, adjective: { en: "Inventive", tc: "奇想" },
    summary: { en: "You enjoy working out what makes things move and building a sculpture that puts it to use.", tc: "你喜歡先弄清楚物件怎樣移動，再動手把原理變成一件會動的作品。" },
    example: { en: "You explore how a breeze moves a sail, then build a kinetic sculpture for a rooftop garden.", tc: "你研究風怎樣推動船帆，再為天台花園製作一件隨風轉動的雕塑。" },
  },
  {
    code: "RIS", character: "22", motif: { en: "Two-tone basketball", tc: "雙色籃球" }, adjective: { en: "Friendly", tc: "友善" },
    summary: { en: "You enjoy trying different equipment to find out what makes a beginner’s first attempt easier.", tc: "你喜歡試用不同器材，找出哪一款最適合身邊的初學者。" },
    example: { en: "You try two ball sizes with a new player and compare shots to see which feels easier to control.", tc: "你跟新隊員試用一大一小兩個籃球，看看投籃時哪個較易控制。" },
  },
  {
    code: "IRS", character: "42", motif: { en: "Easy-grip zip", tc: "拉鏈小幫手" }, adjective: { en: "Considerate", tc: "貼心" },
    summary: { en: "You like finding out why a task is hard and adapting a tool with the person who will use it.", tc: "你喜歡追查一個動作為何困難，動手改裝工具，再請用家試試。" },
    example: { en: "You find out why a friend struggles with a zip and make a pull they can grip more easily.", tc: "你先了解朋友拉拉鏈時有甚麼困難，再動手做一個方便手指勾住的拉環。" },
  },
  {
    code: "RIE", character: "08", motif: { en: "Summit flag", tc: "山峰旗" }, adjective: { en: "Daring", tc: "大膽" },
    summary: { en: "You like building two versions and using the results of a fair test to win your team over.", tc: "你喜歡試做兩種方案，用實測結果爭取隊友支持。" },
    example: { en: "You try out a faster way to set up a market stall, time it and persuade the team to give it a go.", tc: "你試用新方法搭建市集攤位，計時比較，再說服隊友採用較快的做法。" },
  },
  {
    code: "IRE", character: "43", motif: { en: "Water meter", tc: "一滴水" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "You enjoy investigating waste, making a measuring device and proposing a change to the group.", tc: "你喜歡追查資源浪費的原因，製作量度工具，爭取大家改善做法。" },
    example: { en: "You investigate wasted water, build a simple gauge and pitch it to a gardening club.", tc: "你研究淋花時浪費了多少水，自製簡單的水量計，再向園藝學會推介。" },
  },
  {
    code: "RIC", character: "23", motif: { en: "Model racer", tc: "直線小跑車" }, adjective: { en: "Methodical", tc: "細緻" },
    summary: { en: "You enjoy adjusting parts one at a time, tracing a fault and recording how to repeat the fix.", tc: "你喜歡逐件調校零件，找出偏差的原因，記下可重現的做法。" },
    example: { en: "You adjust a model car one part at a time and record which change keeps it running straight.", tc: "你逐一調校模型車的零件，記下怎樣調校才能令車子沿直線行駛。" },
  },
  {
    code: "IRC", character: "17", motif: { en: "Bubble flask", tc: "實驗瓶" }, adjective: { en: "Experimental", tc: "實驗" },
    summary: { en: "You like making a prediction, testing it with models and keeping a record of each trial.", tc: "你喜歡提出可以驗證的猜想，用模型測試，再逐次記錄結果。" },
    example: { en: "You test paper bridge designs and build each one to the same dimensions for a fair comparison.", tc: "你製作幾款大小相同的紙橋模型，比較哪一款能承受較大的重量。" },
  },
  // Guide · 領航者
  {
    code: "SER", character: "73", motif: { en: "Flying disc", tc: "接力飛碟" }, adjective: { en: "Energetic", tc: "活力" },
    summary: { en: "You notice who is left out, bring teammates together and practise a move that everyone can join.", tc: "你喜歡留意誰還未能參與，召集隊友一起練習，讓每個人都有機會。" },
    example: { en: "You notice who hasn’t had a turn, gather a few teammates and start a passing drill.", tc: "你留意到有隊員一直沒有機會接球，便找來幾位隊友，一起練習傳球。" },
  },
  {
    code: "ESR", character: "90", motif: { en: "Shore patrol", tc: "海灘清潔" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "You like bringing groups together, welcoming new members and working beside them on site.", tc: "你喜歡促成不同團體合作，照顧新成員，親身落場一起做。" },
    example: { en: "You get two clubs to join forces for a beach clean-up and collect rubbish alongside them.", tc: "你促成兩個學會合辦海灘清潔活動，當日也跟大家一起在沙灘撿垃圾。" },
  },
  {
    code: "SEI", character: "74", motif: { en: "Peas together", tc: "並肩小豆" }, adjective: { en: "Attentive", tc: "知心" },
    summary: { en: "You like reaching out to people who feel left out and leading a group inquiry into what held them back.", tc: "你喜歡先關心被冷落的組員，帶領大家找出難以投入活動的原因。" },
    example: { en: "You ask who feels left out, bring the group together and investigate what stops people joining in.", tc: "你主動問候感到被冷落的組員，再跟大家一起找出他們難以投入活動的原因。" },
  },
  {
    code: "ESI", character: "91", motif: { en: "Mentor match", tc: "師友紅線" }, adjective: { en: "Perceptive", tc: "敏銳" },
    summary: { en: "You enjoy connecting people, supporting each partner and finding out what makes the pairing work.", tc: "你喜歡為有共同目標的人牽線，聽取雙方的感受，再找出合作的關鍵。" },
    example: { en: "You bring a mentor and a learner together, then find out what makes the pairing work.", tc: "你為導師和學員牽線，再了解這對拍檔合作愉快的原因。" },
  },
  {
    code: "SEA", character: "16", motif: { en: "Star megaphone", tc: "星星喇叭" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "You enjoy welcoming newcomers and leading a team to invent a game that gets people talking.", tc: "你喜歡讓新人感到受歡迎，帶領大家構思有趣的相識遊戲。" },
    example: { en: "You welcome new members, rally the team and invent a game to help everyone learn each other’s names.", tc: "為了歡迎新隊員，你帶領大家設計一個遊戲，幫助大家記住彼此的名字。" },
  },
  {
    code: "ESA", character: "92", motif: { en: "Neighbourhood mural", tc: "鄰里壁畫" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You like rallying neighbours around a project and helping families share their stories through art.", tc: "你喜歡號召社區一起行動，協助每個家庭用圖畫分享自己的故事。" },
    example: { en: "You bring neighbours together for a festival and help each family add a scene to a mural.", tc: "你號召街坊合辦節慶活動，協助每戶人家在壁畫上添一幅生活小景。" },
  },
  {
    code: "SEC", character: "75", motif: { en: "Community soup", tc: "街坊湯煲" }, adjective: { en: "Considerate", tc: "細心" },
    summary: { en: "You like finding out who needs help, recruiting volunteers and planning shifts around their availability.", tc: "你喜歡了解服務對象的需要，招募義工，再按大家的時間安排當值。" },
    example: { en: "You find volunteers for a community kitchen and arrange shifts that fit their availability.", tc: "你為社區廚房招募義工，再按各人方便的時間編排當值表。" },
  },
  {
    code: "ESC", character: "93", motif: { en: "Reading pair", tc: "共讀小隊" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "You enjoy recruiting volunteers, matching them with learners and scheduling time for each pair.", tc: "你喜歡招募伙伴服務社群，了解雙方的需要，再安排固定的見面時間。" },
    example: { en: "You recruit reading partners for children and match their weekly schedules.", tc: "你招募義工陪小朋友閱讀，按雙方每星期方便的時間配對。" },
  },
  // Dreamer · 夢想家
  {
    code: "AIR", character: "57", motif: { en: "Undersea city", tc: "深海小城" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "You like imagining a new world, researching its light and building a model that captures it.", tc: "你喜歡想像另一個世界，查明光影原理，再動手把想像變成模型。" },
    example: { en: "You imagine a city under the sea, research how light travels in water and build a glowing model.", tc: "你構思一座海底城市，研究光在水中怎樣傳播，再製作一個會發光的模型。" },
  },
  {
    code: "IAR", character: "44", motif: { en: "Gecko grip", tc: "壁虎吸盤" }, adjective: { en: "Nature-loving", tc: "自然" },
    summary: { en: "You enjoy studying how nature solves a problem, sketching a fresh design and making a prototype.", tc: "你喜歡研究自然界的巧妙構造，從中找靈感，再動手造出原型。" },
    example: { en: "You study how geckos grip a wall and sketch a new shoe sole before making a model.", tc: "你研究壁虎怎樣爬牆，從中構思鞋底的新坑紋，再製作模型。" },
  },
  {
    code: "AIS", character: "14", motif: { en: "Moon rabbit", tc: "月兔" }, adjective: { en: "Playful", tc: "童心" },
    summary: { en: "You enjoy inventing a mystery, finding clues in nature and helping children solve it themselves.", tc: "你喜歡構思謎題，從真實生態找線索，陪小朋友自己找出答案。" },
    example: { en: "You invent a mystery about a lost animal, check its habits and lead children through the clues.", tc: "你構思一個小動物失蹤的故事，查清楚牠的習性，再帶小朋友循線索解謎。" },
  },
  {
    code: "IAS", character: "05", motif: { en: "Vintage camera", tc: "舊相機" }, adjective: { en: "Nostalgic", tc: "懷舊" },
    summary: { en: "You like uncovering local history and illustrating it to help newcomers get to know a neighbourhood.", tc: "你喜歡追尋地方故事的來龍去脈，用圖畫幫新街坊認識社區。" },
    example: { en: "You investigate why old street names changed and share an illustrated map with new neighbours.", tc: "你翻查資料，找出舊街改名的原因，再畫一幅地圖跟新街坊分享。" },
  },
  {
    code: "AIE", character: "58", motif: { en: "Tram adventure", tc: "電車遊戲" }, adjective: { en: "Bold", tc: "大膽" },
    summary: { en: "You like imagining a game world, researching its setting and pitching it to a production team.", tc: "你喜歡創作遊戲世界，從舊資料考證場景，再向製作團隊提案。" },
    example: { en: "You imagine a game set in old Hong Kong, research the streets and pitch the story to a studio.", tc: "你構思一款以昔日香港為背景的遊戲，翻查舊相片，考證當年的街道面貌，再向遊戲製作公司推介故事。" },
  },
  {
    code: "IAE", character: "45", motif: { en: "Midnight radio", tc: "夜話咪高峰" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You enjoy checking rival accounts of a story and pitching an imaginative way to tell it.", tc: "你喜歡查證故事的不同版本，構思精彩的開場，再向製作人提案。" },
    example: { en: "You investigate an urban legend, devise a podcast and pitch the first episode to a producer.", tc: "你查證一個都市傳說，構思網上電台節目，再向監製推介第一集的內容。" },
  },
  {
    code: "AIC", character: "59", motif: { en: "Time orbit", tc: "時光星環" }, adjective: { en: "Meticulous", tc: "縝密" },
    summary: { en: "You enjoy weaving a story across time, looking up historical clues and checking the plot against a timeline.", tc: "你喜歡編寫時空交錯的故事，查閱史料，用年表核對情節。" },
    example: { en: "You invent a time-travel story, research the period and build a timeline to keep the plot consistent.", tc: "你構思一個穿梭時空的故事，翻查史料，列出大事年表，令情節前後呼應。" },
  },
  {
    code: "IAC", character: "46", motif: { en: "Birdsong", tc: "鳥鳴記號" }, adjective: { en: "Observant", tc: "細膩" },
    summary: { en: "You like discovering patterns in sounds and inventing a notation that lets you compare them later.", tc: "你喜歡找出聲音中的規律，設計一套符號，方便日後比較。" },
    example: { en: "You look for patterns in birdsong and invent a set of symbols to catalogue each call.", tc: "你細聽雀鳥的叫聲，找出當中的規律，再設計一套符號，方便分類記錄。" },
  },
  // Pioneer · 開拓者
  {
    code: "REI", character: "24", motif: { en: "Trail compass", tc: "指南針" }, adjective: { en: "Practical", tc: "實戰" },
    summary: { en: "You like testing a route in person and making a case for it with evidence from the field.", tc: "你喜歡親身走訪現場，為團隊提出選擇，再用實測資料支持建議。" },
    example: { en: "You test two routes for a charity walk and persuade the organisers to try the smoother one.", tc: "你親身試走兩條慈善步行路線，再向主辦機構推薦較易走的一條。" },
  },
  {
    code: "ERI", character: "94", motif: { en: "Wheel test", tc: "車輪測試" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You like leading a build, trying different parts and finding out which design takes less effort to use.", tc: "你喜歡帶隊製作實物，試用不同零件，再找出哪種設計最省力。" },
    example: { en: "You lead a team building a cart and test which wheel size makes it easiest to push.", tc: "你帶領組員製作手推車，再試用不同大小的車輪，看看哪款推起來最省力。" },
  },
  {
    code: "REA", character: "15", motif: { en: "Whale parade", tc: "鯨魚花車" }, adjective: { en: "Inventive", tc: "百變" },
    summary: { en: "You enjoy building a working model and leading a team to give it a striking visual identity.", tc: "你喜歡動手搭建模型，帶領伙伴一起為它設計搶眼的造型。" },
    example: { en: "You assemble a festival float and lead the team in giving it the look of a giant sea creature.", tc: "你動手組裝巡遊花車，帶領隊員將花車裝飾成一條巨鯨。" },
  },
  {
    code: "ERA", character: "95", motif: { en: "Koi parade", tc: "飛躍錦鯉" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You enjoy organising a build and turning the parts your team makes into one striking design.", tc: "你喜歡召集伙伴一起動手搭建，再把各人製作的部件組成一個鮮明造型。" },
    example: { en: "You organise a team to build a parade float and give it the shape of a leaping carp.", tc: "你召集同伴製作巡遊花車，將車身設計成一條躍出水面的鯉魚。" },
  },
  {
    code: "RES", character: "25", motif: { en: "Bike repair", tc: "單車維修" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "You like fixing everyday problems and recruiting others to help people who need a hand.", tc: "你喜歡動手解決日常難題，再召集伙伴一起服務有需要的人。" },
    example: { en: "You set up a bicycle repair station and recruit volunteers to help first-time riders.", tc: "你設立單車維修站，招募義工協助剛學會踏單車的人。" },
  },
  {
    code: "ERS", character: "96", motif: { en: "First stir-fry", tc: "一鑊上菜" }, adjective: { en: "Upbeat", tc: "熱情" },
    summary: { en: "You like starting a hands-on group, demonstrating a technique and helping a newcomer master it.", tc: "你喜歡發起實作活動，親手示範，讓新成員也能獨立完成一個步驟。" },
    example: { en: "You start a cooking group, prepare the first meal and show new members a few basic techniques.", tc: "你發起成立烹飪小組，親手煮第一餐，向新組員示範幾項基本技巧。" },
  },
  {
    code: "REC", character: "26", motif: { en: "Market stall", tc: "市集小檔" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "You enjoy setting up a workspace, taking charge of the team and organising each shift.", tc: "你喜歡親手搭好工作空間，再分配人手，定下開工程序。" },
    example: { en: "You build a pop-up stall and put a team in charge of opening it on time each day.", tc: "你搭好市集攤位，再編排當值表，確保每天準時開檔。" },
  },
  {
    code: "ERC", character: "13", motif: { en: "Rooftop garden", tc: "天台花園" }, adjective: { en: "Steady", tc: "穩健" },
    summary: { en: "You enjoy taking charge of a project, building the first unit and scheduling its upkeep.", tc: "你喜歡主理一項計劃，親手試做第一件成品，再安排日常保養。" },
    example: { en: "You take charge of a rooftop garden, build the planters and draw up a watering rota.", tc: "你負責天台花園計劃，動手製作花槽，再編排輪流淋花的時間表。" },
  },
  // Thinker · 思考者
  {
    code: "ICR", character: "47", motif: { en: "Clockwork clue", tc: "齒輪追蹤" }, adjective: { en: "Experimental", tc: "實驗" },
    summary: { en: "You like investigating a fault through a sequence of records and testing the suspect part yourself.", tc: "你喜歡從紀錄找線索，循時間次序追查，再親手測試可疑的部件。" },
    example: { en: "You trace a strange noise through a maintenance log and test the suspected part on a model.", tc: "你翻查維修紀錄，推斷怪聲來自哪個零件，再用模型測試。" },
  },
  {
    code: "CIR", character: "104", motif: { en: "Growth ruler", tc: "量高度" }, adjective: { en: "Methodical", tc: "嚴謹" },
    summary: { en: "You like organising measurements, spotting an unusual result and repeating the measurement yourself.", tc: "你喜歡先整理量度紀錄，找出不尋常的數字，再親手量度核實。" },
    example: { en: "You sort a month of plant measurements, spot unusual growth and check the plants with a ruler.", tc: "你整理過去一個月的植物生長紀錄，發現其中一株長得特別快，便拿尺再量一次。" },
  },
  {
    code: "ICA", character: "48", motif: { en: "Time capsule", tc: "海旁舊照" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You like dating a discovery from visual clues, arranging the evidence and drawing what changed.", tc: "你喜歡考證細節，按年代整理證據，再用圖像呈現變化。" },
    example: { en: "You date a collection of old photographs and draw a timeline of the changing waterfront.", tc: "你考證一批舊相片的拍攝年份，再按年代繪出海旁的變遷。" },
  },
  {
    code: "CIA", character: "12", motif: { en: "Abacus", tc: "彩珠算盤" }, adjective: { en: "Visual", tc: "圖像" },
    summary: { en: "You enjoy organising results, investigating a turning point and capturing it in an image.", tc: "你喜歡先整理賽果，找出形勢逆轉的關鍵，再用圖像重現那一刻。" },
    example: { en: "You catalogue a season’s results, identify turning points and illustrate them in a match poster.", tc: "你整理整季賽果，找出扭轉形勢的幾場比賽，再把精彩一刻畫成海報。" },
  },
  {
    code: "ICS", character: "49", motif: { en: "Found violin", tc: "尋回小提琴" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "You enjoy tracing an object through records and using a small clue to reunite it with its owner.", tc: "你喜歡追查物件的來歷，核對紀錄裏的小線索，幫人尋回失物。" },
    example: { en: "You compare the lost-property records and help a passenger find a missing instrument.", tc: "你核對失物登記冊上的資料，幫乘客尋回遺失的樂器。" },
  },
  {
    code: "CIS", character: "105", motif: { en: "Friendly eraser", tc: "擦走錯處" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "You like sorting exercises by topic, finding recurring errors and helping a classmate work through them.", tc: "你喜歡按課題整理練習紀錄，找出常見錯處，再陪同學一起解題。" },
    example: { en: "You sort practice results by topic, identify a tricky step and help a friend work through it.", tc: "你按課題整理練習成績，找出朋友經常出錯的地方，再陪對方一起解題。" },
  },
  {
    code: "ICE", character: "50", motif: { en: "Paper trail", tc: "單據線索" }, adjective: { en: "Perceptive", tc: "敏銳" },
    summary: { en: "You like finding out why costs rose, checking the figures and negotiating a change to the order.", tc: "你喜歡追查費用變化的原因，核對每筆帳目，再提議更合適的安排。" },
    example: { en: "You trace a rise in printing costs through invoices and convince the group to change the order.", tc: "你逐張核對發票，找出印刷費上升的原因，再說服組員調整訂單。" },
  },
  {
    code: "CIE", character: "106", motif: { en: "Box office", tc: "票房時段" }, adjective: { en: "Strategic", tc: "策略" },
    summary: { en: "You enjoy organising records by time, identifying peaks in demand and proposing a staffing change.", tc: "你喜歡按時段整理紀錄，分析繁忙時段，再建議怎樣調配人手。" },
    example: { en: "You organise ticket sales by time, find the busiest hour and make a case for opening another counter.", tc: "你按時段整理售票紀錄，找出最繁忙的一小時，再建議在該時段加開售票櫃位。" },
  },
  // Champion · 鼓舞者
  {
    code: "ASR", character: "01", motif: { en: "Lion dance", tc: "醒獅" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "You like writing about someone’s feelings and working with performers to make props that convey them.", tc: "你喜歡把別人的心情寫進劇本，陪演員親手製作表達感受的道具。" },
    example: { en: "You write a short play about a newcomer’s first day and make the props with the cast.", tc: "你把新同學開學第一天的心情寫成短劇，再跟演員一起製作道具。" },
  },
  {
    code: "SAR", character: "76", motif: { en: "Friendly mask", tc: "小狐狸面具" }, adjective: { en: "Warm-hearted", tc: "暖心" },
    summary: { en: "You enjoy supporting a nervous performer by imagining a character and making a prop together.", tc: "你喜歡陪緊張的表演者想像角色，再一起動手做一件合用的道具。" },
    example: { en: "You help a nervous performer invent a character and make a mask together for the first rehearsal.", tc: "你陪一位緊張的演員構思角色，再一起製作首次綵排用的面具。" },
  },
  {
    code: "ASI", character: "60", motif: { en: "Comic memories", tc: "舊街漫畫" }, adjective: { en: "Nostalgic", tc: "懷舊" },
    summary: { en: "You enjoy illustrating family stories, listening to different memories and researching the details.", tc: "你喜歡用畫筆記下家人的故事，聆聽不同回憶，再查證當年的細節。" },
    example: { en: "You turn a grandparent’s memory into a comic and check old maps to redraw the street accurately.", tc: "你把祖父母的兒時回憶畫成漫畫，翻查舊地圖，畫出當年街道的面貌。" },
  },
  {
    code: "SAI", character: "77", motif: { en: "First crayon", tc: "第一支蠟筆" }, adjective: { en: "Empathetic", tc: "知心" },
    summary: { en: "You like helping children draw a feeling and asking what the details in their picture mean to them.", tc: "你喜歡陪小朋友用畫畫表達心情，再聽他們解釋畫中的線索。" },
    example: { en: "You help a child draw a story about starting school and explore which parts worry them most.", tc: "你陪小朋友畫出開學第一天的情景，從中了解他最擔心甚麼。" },
  },
  {
    code: "ASE", character: "61", motif: { en: "Singalong", tc: "合唱結他" }, adjective: { en: "Spirited", tc: "熱血" },
    summary: { en: "You like writing music for a friend and leading others in a chorus that shows their support.", tc: "你喜歡用音樂回應朋友的心情，再帶動一群人用歌聲表達支持。" },
    example: { en: "You write a song for a friend and draw a crowd into singing the chorus together.", tc: "你寫了一首歌送給朋友，演出時還帶動全場一起唱副歌。" },
  },
  {
    code: "SAE", character: "78", motif: { en: "Sunshine cheer", tc: "太陽打氣隊" }, adjective: { en: "Upbeat", tc: "陽光" },
    summary: { en: "You enjoy helping a quieter teammate create a chant and leading the group in trying it.", tc: "你喜歡鼓勵安靜的隊員創作，帶頭讓全隊聽見對方的想法。" },
    example: { en: "You encourage a quiet group to invent a team chant and lead everyone in their first try.", tc: "你鼓勵平日較少說話的隊員創作打氣口號，再帶頭喊出第一句。" },
  },
  {
    code: "ASC", character: "62", motif: { en: "Memory tape", tc: "街坊錄音帶" }, adjective: { en: "Expressive", tc: "細膩" },
    summary: { en: "You enjoy telling stories in sound and arranging each recording around how people want to be heard.", tc: "你喜歡用聲音說故事，尊重街坊的意願，細心編排每段錄音。" },
    example: { en: "You turn neighbours’ memories into an audio walk and arrange the clips in walking order.", tc: "你把街坊的回憶製作成語音導賞，按沿途景點的先後次序編排錄音片段。" },
  },
  {
    code: "SAC", character: "79", motif: { en: "Growth journal", tc: "成長日記" }, adjective: { en: "Gentle", tc: "溫柔" },
    summary: { en: "You like helping someone illustrate their progress and collecting small milestones in a journal.", tc: "你喜歡陪人用圖畫和色彩記下成長，逐頁整理值得回顧的小進步。" },
    example: { en: "You help a friend make a colourful progress journal and add a page for each small achievement.", tc: "你陪朋友設計一本色彩繽紛的成長日誌，每有一點進步就添上一頁。" },
  },
  // Ally · 同行者
  {
    code: "RSI", character: "27", motif: { en: "Paddle rhythm", tc: "划艇拍子" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You enjoy demonstrating a move, noticing where a learner hesitates and testing a different cue.", tc: "你喜歡示範動作，留意初學者卡在哪一步，再試出合適的提示。" },
    example: { en: "You paddle alongside a beginner and compare two strokes to see which helps them keep pace.", tc: "你陪初學者划艇，試試兩種划槳方法，看哪種較容易跟上節奏。" },
  },
  {
    code: "SRI", character: "80", motif: { en: "Balcony herbs", tc: "露台香草" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "You like helping someone care for plants and testing together where the seedlings grow best.", tc: "你喜歡陪人照料植物，親手試種，一起找出最適合生長的環境。" },
    example: { en: "You help a neighbour tend a balcony garden and try different spots to see where the herbs grow best.", tc: "你幫街坊打理露台的小花園，在不同位置試種香草，看看哪裏長得最好。" },
  },
  {
    code: "RSA", character: "28", motif: { en: "Dragon puppet", tc: "小龍手偶" }, adjective: { en: "Playful", tc: "童心" },
    summary: { en: "You like making props alongside someone and helping them bring a story of their own to life.", tc: "你喜歡跟人一起動手做小道具，讓對方的故事活現眼前。" },
    example: { en: "You build a simple puppet with a child and help them invent its walk.", tc: "你跟小朋友一起做手偶，再請小朋友想想它走起路來是甚麼模樣。" },
  },
  {
    code: "SRA", character: "10", motif: { en: "Patched pack", tc: "補丁背囊" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "You enjoy hearing what an object means to its owner and adding a personal touch as you mend it.", tc: "你喜歡先聽物主的心願，動手修補心愛的物件，再添上個人特色。" },
    example: { en: "You help a friend mend a torn backpack and turn the patch into a picture of their favourite animal.", tc: "你幫朋友修補背囊，在補過的地方繡上對方最喜歡的動物。" },
  },
  {
    code: "RSE", character: "19", motif: { en: "Rhythm drum", tc: "節拍鼓" }, adjective: { en: "Energetic", tc: "活力" },
    summary: { en: "You like showing a move, helping a teammate catch up and leading the whole group through it.", tc: "你喜歡親身示範，陪落後的隊員趕上進度，再帶動全組練習。" },
    example: { en: "You demonstrate a dance step, then get the whole group to join in.", tc: "你示範一個舞步，帶動全組跟着節拍一起跳。" },
  },
  {
    code: "SRE", character: "81", motif: { en: "Garden crew", tc: "花園小隊" }, adjective: { en: "Enthusiastic", tc: "熱心" },
    summary: { en: "You like helping neighbours improve a shared space by hand and inviting others to join in.", tc: "你喜歡了解街坊的需要，一起動手改善環境，再邀請更多人參與。" },
    example: { en: "You join a neighbour clearing a shared garden and invite others to help replant it.", tc: "你跟街坊一起清理屋苑花園，再邀請其他居民一同種花。" },
  },
  {
    code: "RSC", character: "29", motif: { en: "Bedroll", tc: "捲起睡袋" }, adjective: { en: "Dependable", tc: "可靠" },
    summary: { en: "You like showing a practical skill and helping a beginner make a checklist they can use alone.", tc: "你喜歡親手示範實用技巧，再陪新手把步驟整理成清單。" },
    example: { en: "You show a newcomer how to pack the camping gear and make a checklist for their next trip.", tc: "你示範怎樣收拾露營用品，再跟首次露營的朋友列出下次出發前要帶的物品。" },
  },
  {
    code: "SRC", character: "82", motif: { en: "Racket keeper", tc: "球拍收納" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "You like helping a newcomer put equipment away and labelling its place for the next session.", tc: "你喜歡陪新隊員收拾器材，親手示範，再用標籤幫對方記住位置。" },
    example: { en: "You help a new teammate pack the sports kit and mark where each piece belongs.", tc: "你幫新隊員收拾體育用品，逐一貼上標籤，註明存放位置。" },
  },
  // Challenger · 挑戰者
  {
    code: "IER", character: "51", motif: { en: "Queue switch", tc: "改道小高手" }, adjective: { en: "Practical", tc: "實幹" },
    summary: { en: "You enjoy finding the cause of a queue, winning support for a change and trying a new layout.", tc: "你喜歡觀察流程卡在哪裏，提出改善方案，親手試行新佈局。" },
    example: { en: "You study where queues form, win support for a new layout and move the stalls to test it.", tc: "你觀察哪裏最容易排長龍，說服大家更改攤位佈局，再搬動攤位試試效果。" },
  },
  {
    code: "EIR", character: "97", motif: { en: "Waste-free lunch", tc: "惜食餐盤" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "You like championing a change, measuring the problem and trying new equipment on site.", tc: "你喜歡推動改善，先量度問題有多大，再到現場試用新工具。" },
    example: { en: "You propose cutting waste at lunch, measure what gets thrown away and try a new serving tray.", tc: "你提議減少午膳廚餘，量度每天倒掉的食物有多重，再試用新款餐盤。" },
  },
  {
    code: "IEA", character: "11", motif: { en: "Lightning puzzle", tc: "閃電拼圖" }, adjective: { en: "Inventive", tc: "破格" },
    summary: { en: "You like spotting what visitors miss and persuading a team to present it in a surprising way.", tc: "你喜歡找出觀眾忽略的線索，說服團隊用意想不到的方式呈現。" },
    example: { en: "You find out what visitors overlook and pitch an exhibition that begins with a mystery.", tc: "你找出參觀者最容易忽略的細節，提議用它來設一道謎題，為展覽揭開序幕。" },
  },
  {
    code: "EIA", character: "98", motif: { en: "Twist ending", tc: "另一個結局" }, adjective: { en: "Bold", tc: "大膽" },
    summary: { en: "You enjoy making a case for a new approach, studying audience reactions and rewriting a scene.", tc: "你喜歡為新方案爭取機會，研究觀眾的反應，再改寫故事。" },
    example: { en: "You challenge a campaign idea, compare audience reactions and devise a different ending for the advert.", tc: "你對原來的宣傳構思有疑問，於是比較觀眾的反應，為廣告設計另一個結局。" },
  },
  {
    code: "IES", character: "52", motif: { en: "Buddy link", tc: "結伴同行" }, adjective: { en: "Caring", tc: "暖心" },
    summary: { en: "You like investigating why people leave and making a case for better support as they join.", tc: "你喜歡查找人們退出活動的原因，推動團隊為新成員提供支援。" },
    example: { en: "You study why beginners leave a club and persuade the committee to set up a buddy scheme.", tc: "你了解新會員退會的原因，說服幹事會推行新舊會員結伴計劃。" },
  },
  {
    code: "EIS", character: "99", motif: { en: "Late-night lamp", tc: "夜讀小燈" }, adjective: { en: "Passionate", tc: "熱血" },
    summary: { en: "You like advocating for a better service and testing your case by listening to the people who use it.", tc: "你喜歡代表大家爭取改善服務，用調查和訪談了解真正需要。" },
    example: { en: "You make the case for longer library hours, investigate demand and listen to students who study late.", tc: "為了爭取延長圖書館開放時間，你調查使用情況，訪問晚上留館溫習的同學。" },
  },
  {
    code: "IEC", character: "53", motif: { en: "Venue selector", tc: "場地選址" }, adjective: { en: "Analytical", tc: "理性" },
    summary: { en: "You enjoy weighing the evidence, recommending a choice and setting out the costs behind it.", tc: "你喜歡比較證據再作推薦，列清楚成本和限制，讓團隊有據可依。" },
    example: { en: "You compare three venues, recommend one and back your case with an itemised budget.", tc: "你比較三個場地，向組員推薦其中一個，再逐項列出預算，說明選擇的理由。" },
  },
  {
    code: "EIC", character: "100", motif: { en: "Fare check", tc: "精算車費" }, adjective: { en: "Resourceful", tc: "精明" },
    summary: { en: "You enjoy proposing a better deal, checking the conditions and organising the figures for comparison.", tc: "你喜歡推介更划算的選擇，逐一查明條件，再列出可比較的數字。" },
    example: { en: "You propose a cheaper travel plan and compare every fare in a spreadsheet to support your pitch.", tc: "你提議改走一條車費較低的路線，用電子試算表逐程比較車費，說明可以節省多少。" },
  },
  // Inventor · 發明家
  {
    code: "RAI", character: "04", motif: { en: "Paper crane", tc: "紙鶴" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You like shaping something by hand and testing which material holds the lines you imagined.", tc: "你喜歡動手造出新形態，再試驗哪種材料最能保留線條。" },
    example: { en: "You fold the same pattern in different papers to find out which holds its shape best.", tc: "你用幾種紙摺出同款紙鶴，看看用哪種紙最不易變形。" },
  },
  {
    code: "ARI", character: "63", motif: { en: "Folding stool", tc: "交叉摺櫈" }, adjective: { en: "Imaginative", tc: "巧思" },
    summary: { en: "You like sketching a new shape, building models and testing which design stays steady.", tc: "你喜歡從草圖開始，親手做出幾款模型，試出造型和穩定性的平衡。" },
    example: { en: "You sketch a folding stool and make two models to see which shape is more stable.", tc: "你畫好摺櫈的草圖，親手做兩個模型，比較哪款設計較穩固。" },
  },
  {
    code: "RAS", character: "30", motif: { en: "Cotton reel", tc: "針線魔法" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "You enjoy giving old materials a new look and showing a friend how to make their own version.", tc: "你喜歡把舊物改出新花樣，也樂於把手藝教給朋友。" },
    example: { en: "You turn a friend’s worn shirt into a bag and teach them your favourite stitch.", tc: "你把朋友的舊恤衫改成布袋，再教對方你最喜歡的針法。" },
  },
  {
    code: "ARS", character: "64", motif: { en: "Easy handle", tc: "彩虹手柄" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "You enjoy designing an object, making it by hand and adapting it to feel right for a friend.", tc: "你喜歡構思好看又好用的物件，親手製作，再按朋友的感受改良。" },
    example: { en: "You design a colourful handle and make it with someone who finds small grips hard to hold.", tc: "朋友覺得原來的手柄太幼，難以握穩。你設計了一款彩色手柄，跟朋友一起動手製作。" },
  },
  {
    code: "RAE", character: "31", motif: { en: "Handmade stamp", tc: "印花章" }, adjective: { en: "Adventurous", tc: "大膽" },
    summary: { en: "You like making a distinctive sample and putting it in someone’s hands to pitch your idea.", tc: "你喜歡親手做出有特色的樣辦，帶着作品向人推介構思。" },
    example: { en: "You make a set of patterned stamps and invite a local shop to try them on its packaging.", tc: "你親手刻了一套印章，邀請附近的小店試用，在包裝紙上印出圖案。" },
  },
  {
    code: "ARE", character: "65", motif: { en: "Team jersey", tc: "隊衫新款" }, adjective: { en: "Trendsetting", tc: "潮流" },
    summary: { en: "You like designing a team identity, printing a sample and winning people over with it.", tc: "你喜歡把隊伍的特色畫成圖案，試印在實物上，再向隊員推介。" },
    example: { en: "You design a team shirt, print the first sample and persuade the squad to wear it.", tc: "你設計隊衫，親手印製樣辦，拿給隊員試穿，爭取大家採用你的設計。" },
  },
  {
    code: "RAC", character: "32", motif: { en: "Stacked pottery", tc: "陶杯小塔" }, adjective: { en: "Precise", tc: "精準" },
    summary: { en: "You enjoy shaping objects with a signature look and checking that every piece fits the set.", tc: "你喜歡親手塑造器物，在保留設計特色之餘，逐件核對尺寸。" },
    example: { en: "You craft a set of ceramic cups, each with its own colour but the same carefully measured rim.", tc: "你做了一套不同顏色的陶杯，逐一量度杯口，確保大小一致。" },
  },
  {
    code: "ARC", character: "66", motif: { en: "Paper pattern", tc: "剪裁紙樣" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "You enjoy designing a distinctive outline, cutting it by hand and keeping a pattern for the next one.", tc: "你喜歡設計獨特的外形，親手剪裁，留下可再使用的紙樣。" },
    example: { en: "You sketch a bag, cut out the fabric and mark each piece so the pattern can be used again.", tc: "你設計布袋，按紙樣裁好布料，逐塊做記號，方便日後照樣再做。" },
  },
  // Guardian · 守護者
  {
    code: "SCR", character: "83", motif: { en: "Care bundle", tc: "愛心包袱" }, adjective: { en: "Practical", tc: "務實" },
    summary: { en: "You enjoy hearing what each family needs, checking the supplies and packing a parcel for them.", tc: "你喜歡了解每個家庭的需要，逐項核對物資，再親手包好合用的用品。" },
    example: { en: "You ask what each family needs, check the list and pack their supplies by hand.", tc: "你了解各個家庭的需要，按清單核對物資，再親手逐份包好。" },
  },
  {
    code: "CSR", character: "107", motif: { en: "Tripod setup", tc: "搭好腳架" }, adjective: { en: "Hands-on", tc: "主動" },
    summary: { en: "You like checking loan records, helping someone find the right equipment and setting it up together.", tc: "你喜歡核對借用紀錄，替會員備齊所需器材，再一起動手安裝。" },
    example: { en: "You organise a lending list, help members find their equipment and set it up with them.", tc: "你整理器材借用紀錄，協助會員找齊所需器材，再一起安裝。" },
  },
  {
    code: "SCI", character: "84", motif: { en: "Paperclip keeper", tc: "夾好表格" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "You like helping new students organise forms and finding out which step causes delays.", tc: "你喜歡陪新生理清申請程序，逐項核對，再找出容易耽誤的步驟。" },
    example: { en: "You help new students keep track of forms and investigate which steps often cause delays.", tc: "你協助新生整理入學表格，了解哪個申請步驟最容易引致延誤。" },
  },
  {
    code: "CSI", character: "108", motif: { en: "Book finder", tc: "預約書蟲" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You enjoy organising reservations, supporting people on the waiting list and investigating delays.", tc: "你喜歡整理預約資料，協助輪候的人，再追查哪個環節令他們久等。" },
    example: { en: "You keep track of reading requests, help readers find books and investigate the longest waits.", tc: "你整理圖書預約紀錄，協助讀者找書，再了解為甚麼有些書的輪候時間特別長。" },
  },
  {
    code: "SCA", character: "85", motif: { en: "Step-free path", tc: "無障礙路線" }, adjective: { en: "Thoughtful", tc: "體貼" },
    summary: { en: "You enjoy asking what visitors need, organising directions and drawing a map they can follow.", tc: "你喜歡從訪客的需要出發，整理沿途指示，畫成容易跟隨的路線圖。" },
    example: { en: "You help visitors find accessible routes and turn the directions into a simple picture guide.", tc: "你替訪客找出無障礙路線，再畫一張地圖，標明沿途的指示牌。" },
  },
  {
    code: "CSA", character: "18", motif: { en: "Pop-up guide", tc: "立體小書" }, adjective: { en: "Inventive", tc: "創意" },
    summary: { en: "You like organising arrival details, anticipating newcomers’ questions and drawing a clear route.", tc: "你喜歡先理清入學程序，照顧新生的疑問，用地圖標出容易走錯的路。" },
    example: { en: "You sort the welcome information for new students and draw a friendly map of their first day.", tc: "你整理新生入學資料，繪製校園地圖，標明開學當日的集合地點和路線。" },
  },
  {
    code: "SCE", character: "86", motif: { en: "Community minibus", tc: "接送小巴" }, adjective: { en: "Enthusiastic", tc: "熱心" },
    summary: { en: "You like helping people get to an event, listing the journeys and recruiting drivers to cover them.", tc: "你喜歡照顧參加者的出行需要，整理接送名單，再動員司機協助。" },
    example: { en: "You keep track of who needs a lift and recruit drivers to make sure everyone can attend.", tc: "你記下哪些參加者需要接送，再招募義務司機，讓大家都能出席。" },
  },
  {
    code: "CSE", character: "109", motif: { en: "Filling the gap", tc: "補位夥伴" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "You enjoy checking rosters, listening to volunteers’ needs and recruiting help for uncovered shifts.", tc: "你喜歡先檢查當值表，了解義工的難處，再招募伙伴補上空缺。" },
    example: { en: "You organise a volunteer roster, check who needs support and recruit people to fill the gaps.", tc: "你整理義工當值表，了解哪些時段人手不足，再招募義工補上空缺。" },
  },
  // Strategist · 策略家
  {
    code: "RCI", character: "33", motif: { en: "Pocket radio", tc: "收音機" }, adjective: { en: "Practical", tc: "現實" },
    summary: { en: "You like assembling equipment to a plan and checking each connection to track down a fault.", tc: "你喜歡按規格裝配器材，逐步檢查，追查故障從哪裏開始。" },
    example: { en: "You assemble a small radio in order, then trace a loose connection when the sound cuts out.", tc: "你按步驟裝好小型收音機。試機時聲音時斷時續，你逐一檢查接駁位，找出鬆脫的一處。" },
  },
  {
    code: "CRI", character: "110", motif: { en: "Calliper check", tc: "零件量度" }, adjective: { en: "Precise", tc: "精準" },
    summary: { en: "You like checking a plan, measuring each part and tracing a discrepancy to its source.", tc: "你喜歡先核對圖則，動手量度每個部件，找出誤差的來源。" },
    example: { en: "You check a model against its plans, measure the parts and trace the source of a mismatch.", tc: "你對照圖則檢查模型，逐件量度零件的尺寸，查出偏差來自哪裏。" },
  },
  {
    code: "RCA", character: "34", motif: { en: "Harbour mosaic", tc: "海港拼磚" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You enjoy fitting pieces to a measured grid and watching a picture emerge one tile at a time.", tc: "你喜歡動手拼砌，按圖逐格核對，讓細小部件組成獨特圖案。" },
    example: { en: "You lay tiles along a measured grid and fit a harbour scene into the pattern.", tc: "你量好尺寸，畫上方格，再用小塊瓷磚拼出維港兩岸的景色。" },
  },
  {
    code: "CRA", character: "111", motif: { en: "Perfect corners", tc: "對齊邊框" }, adjective: { en: "Artistic", tc: "美學" },
    summary: { en: "You enjoy checking dimensions, assembling the panels and tying a display together with a visual theme.", tc: "你喜歡先核實尺寸，按次序裝嵌，再用一致的線條串連整個展覽。" },
    example: { en: "You check the measurements for a display, fit the panels and add a border that ties them together.", tc: "你核對展板尺寸，逐塊裝好，再加上同款邊框，令整個展覽的風格更統一。" },
  },
  {
    code: "RCS", character: "35", motif: { en: "Tool caddy", tc: "工具好幫手" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "You like setting up tools in a clear order so a newcomer can find and return each one.", tc: "你喜歡親手安放工具，編好標記，讓新隊員也能輕鬆取用。" },
    example: { en: "You label a set of tools, put each one in place and show a new teammate where to find it.", tc: "你替工具貼上標籤，逐件放回原位，再帶新隊員熟習工具的擺放位置。" },
  },
  {
    code: "CRS", character: "112", motif: { en: "Pitching camp", tc: "小帳篷" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "You like checking the kit, assembling it in sequence and guiding a beginner through their first attempt.", tc: "你喜歡先清點裝備，按步驟搭建，再帶新手親自試一次。" },
    example: { en: "You check each piece of camping gear, put up a tent and show new campers how the parts fit.", tc: "你逐件檢查露營用品，動手搭營，向初學者示範怎樣接駁各支營柱。" },
  },
  {
    code: "RCE", character: "36", motif: { en: "Sound check", tc: "試音咪" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "You enjoy setting up equipment in sequence and giving the team the go-ahead after the final check.", tc: "你喜歡按次序架設器材，逐項確認後，帶領全隊正式開始。" },
    example: { en: "You set up the stage equipment in sequence and take charge of the final sound check.", tc: "你依次架設舞台器材，並負責帶領全隊做最後一次試音。" },
  },
  {
    code: "CRE", character: "06", motif: { en: "Owl watch", tc: "貓頭鷹" }, adjective: { en: "Cautious", tc: "謹慎" },
    summary: { en: "You enjoy checking an inventory, testing each tool and making a case for what to replace first.", tc: "你喜歡按清單核查工具，逐件試用，再爭取優先更換磨損的工具。" },
    example: { en: "You check the workshop inventory, test the tools and persuade the team to replace worn items.", tc: "你按清單點算工場裏的工具，逐件試用，再說服組員更換已磨損的工具。" },
  },
  // Creator · 創作者
  {
    code: "ACR", character: "67", motif: { en: "In the frame", tc: "相框構圖" }, adjective: { en: "Hands-on", tc: "巧手" },
    summary: { en: "You like composing a gallery wall, planning the order of the images and mounting each print yourself.", tc: "你喜歡構思展牆的整體畫面，排好相片的次序，再親手裝裱。" },
    example: { en: "You design a photo wall, plan the order of the prints and mount each one by hand.", tc: "你設計一幅相片牆，排好相片的次序，再親手逐張裝裱。" },
  },
  {
    code: "CAR", character: "113", motif: { en: "Album binding", tc: "相簿裝訂" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "You like putting pages in order, designing a cover and binding the first copy yourself.", tc: "你喜歡先排好圖文次序，構思封面，再親手把整本書裝訂起來。" },
    example: { en: "You arrange the pages of a photo book, refine the cover and bind a first copy by hand.", tc: "你排好相簿的頁次，修訂封面設計，再親手裝訂第一本樣書。" },
  },
  {
    code: "ACI", character: "07", motif: { en: "Vinyl record", tc: "黑膠唱片" }, adjective: { en: "Retro", tc: "復古" },
    summary: { en: "You enjoy curating a visual collection, sorting lettering by style and tracing its origins.", tc: "你喜歡策劃有特色的展覽，整理不同字款，再追查它們的來歷。" },
    example: { en: "You create a display of old signs, group them by lettering and trace the origins of each style.", tc: "你籌辦舊招牌展覽，按字體把招牌分類，再追查各款字體的來歷。" },
  },
  {
    code: "CAI", character: "114", motif: { en: "Archive clipping", tc: "舊報考證" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "You enjoy organising interview footage, shaping it into a story and checking the details against records.", tc: "你喜歡先整理訪問素材，剪輯出故事，再查證當中的細節。" },
    example: { en: "You organise interview clips, shape the story and check the details against old newspaper reports.", tc: "你整理訪問錄影，編排故事內容，再翻查舊報章，核實當中的細節。" },
  },
  {
    code: "ACS", character: "68", motif: { en: "Feather touch", tc: "觸感羽毛" }, adjective: { en: "Perceptive", tc: "細膩" },
    summary: { en: "You like creating a sensory experience, ordering the exhibits and guiding visitors through them.", tc: "你喜歡設計感官體驗，把展品排成一條路線，陪觀眾感受細微差異。" },
    example: { en: "You put together a tactile exhibition, arrange the pieces by texture and guide visitors around it.", tc: "你策劃觸感展覽，按質感編排展品，帶領參觀者親手感受當中的分別。" },
  },
  {
    code: "CAS", character: "115", motif: { en: "Picture recipe", tc: "圖解食譜" }, adjective: { en: "Friendly", tc: "親切" },
    summary: { en: "You like putting steps in order, illustrating the tricky parts and guiding a beginner through them.", tc: "你喜歡把繁複的步驟排好，畫成圖解，陪初學者逐步完成。" },
    example: { en: "You organise the steps in a recipe, draw the instructions and help a beginner follow them.", tc: "你整理食譜，把烹調步驟逐一畫出來，再陪初學者跟着做。" },
  },
  {
    code: "ACE", character: "69", motif: { en: "Festival fan", tc: "破格舞台" }, adjective: { en: "Bold", tc: "破格" },
    summary: { en: "You enjoy shaping a festival theme, arranging the programme and pitching it to a venue.", tc: "你喜歡定下演出的創作主題，編排節目，再說服場地負責人支持。" },
    example: { en: "You design a themed festival programme, arrange the line-up and pitch it to a venue.", tc: "你為藝術節構思主題，編排演出次序，再向場地負責人推介整套節目。" },
  },
  {
    code: "CAE", character: "116", motif: { en: "Cover concept", tc: "前衛封面" }, adjective: { en: "Adventurous", tc: "前衛" },
    summary: { en: "You enjoy sorting submissions, designing a fresh layout and pitching it to the editorial team.", tc: "你喜歡整理來稿，設計吸引讀者的版面，再向編輯組推介新構思。" },
    example: { en: "You sort submissions for a magazine, design the front page and persuade the team to try a new layout.", tc: "你整理雜誌來稿，設計封面，再說服編輯組試用新版面。" },
  },
  // Achiever · 實幹家
  {
    code: "ECR", character: "101", motif: { en: "Starting horn", tc: "起跑號角" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "You like directing an event, assigning each team a station and setting up the equipment yourself.", tc: "你喜歡統籌大型活動，分配人手，再親自到場擺放器材。" },
    example: { en: "You take charge of a sports day, assign each station and set out the equipment yourself.", tc: "你統籌陸運會，安排各個比賽場地的人手，再親自擺放器材。" },
  },
  {
    code: "CER", character: "117", motif: { en: "Delivery test", tc: "單車試路" }, adjective: { en: "Steady", tc: "穩健" },
    summary: { en: "You like planning delivery times, agreeing a route with your team and testing it on the road.", tc: "你喜歡排好送貨時段，與隊友協調路線，再親身試走確認時間。" },
    example: { en: "You map out delivery times, agree on the route with the team and try it by bicycle.", tc: "你編排送貨時間表，跟組員商定路線，再親自踏單車試走一趟。" },
  },
  {
    code: "ECI", character: "102", motif: { en: "Fundraising pig", tc: "小豬籌款箱" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You enjoy leading a campaign, keeping track of donations and investigating which approach worked.", tc: "你喜歡帶隊達成籌款目標，整理每筆紀錄，再追查甚麼方法最有效。" },
    example: { en: "You lead a fundraising drive, track donations and investigate why one approach works better.", tc: "你帶領大家籌款，記錄每筆捐款，再研究為甚麼某種籌款方法特別有效。" },
  },
  {
    code: "CEI", character: "118", motif: { en: "Budget keeper", tc: "預算錢罌" }, adjective: { en: "Savvy", tc: "精明" },
    summary: { en: "You enjoy drawing up a budget, winning support for a plan and investigating where savings are possible.", tc: "你喜歡先列明預算，爭取大家支持計劃，再查找可以節省的開支。" },
    example: { en: "You lay out the budget, win support for a new plan and investigate which costs could fall further.", tc: "你擬好預算，爭取大家支持新計劃，再研究哪些開支還可以節省。" },
  },
  {
    code: "ECA", character: "02", motif: { en: "Star timer", tc: "星砂漏" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You like coordinating a team, fixing the running order and designing a memorable highlight.", tc: "你喜歡統籌各方的工作進度，敲定流程，再為重要時刻設計亮點。" },
    example: { en: "You lead a festival launch, agree on a timetable and design a striking countdown display.", tc: "你統籌藝術節開幕禮，跟各方敲定時間表，再設計一個搶眼的倒數裝置。" },
  },
  {
    code: "CEA", character: "119", motif: { en: "Milestone posters", tc: "日程海報" }, adjective: { en: "Imaginative", tc: "巧思" },
    summary: { en: "You like scheduling a project, negotiating deadlines and designing a visual guide to its progress.", tc: "你喜歡排好項目日程，協調各方訂下限期，再用設計呈現進度。" },
    example: { en: "You organise a launch calendar, secure the team’s agreement and design a poster for each milestone.", tc: "你編排活動日程，跟組員商定各個重要日子，再為每個階段設計一張海報。" },
  },
  {
    code: "ECS", character: "103", motif: { en: "Trip planner", tc: "旅行小隊" }, adjective: { en: "Considerate", tc: "貼心" },
    summary: { en: "You enjoy leading a trip, organising bookings and making room for individual needs.", tc: "你喜歡負責團體行程，安排交通和預訂，也為有需要的人留出彈性。" },
    example: { en: "You run a day trip, organise the bookings and check in with participants who need extra help.", tc: "你籌辦一天遊，安排訂車訂位，再逐一聯絡需要協助的參加者。" },
  },
  {
    code: "CES", character: "120", motif: { en: "Welcome bell", tc: "預約小鈴" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "You enjoy organising sessions, negotiating times with hosts and helping first-time visitors choose a slot.", tc: "你喜歡整理場次，協調主辦機構，再幫新參加者選出合適的時段。" },
    example: { en: "You prepare a timetable, bring the organisers to an agreement and help newcomers choose a session.", tc: "你擬好時間表，跟各主辦機構商定場次，再協助首次參加的人選擇合適的時段。" },
  },
];
