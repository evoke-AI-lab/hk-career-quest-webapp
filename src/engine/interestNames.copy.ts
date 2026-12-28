import type { Lang } from "../types/career.ts";

// Original names for discussing preferences. These are editorial labels, not
// occupational titles or a new set of validated Holland scales.
type Copy = Record<Lang, string>;
type Series = { key: string; noun: Copy };
type Entry = { code: string; character: string; motif: Copy; adjective: Copy; summary: Copy; third: Copy };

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
    summary: { en: "Design something original, win support for it and help build it by hand.", tc: "從設計一件作品，到說服大家一起把它親手做出來。" },
    third: { en: "Set up the screen on its stand", tc: "親手搭好銀幕支架" },
  },
  {
    code: "EAR", character: "87", motif: { en: "Street paint roller", tc: "街頭髹油轆" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "Get a team behind a project, shape the look of the space and help put it together.", tc: "召集伙伴推動一個計劃，一起構思場地設計，再親手佈置。" },
    third: { en: "Build the entrance display at the venue", tc: "動手佈置放映場地的入口" },
  },
  {
    code: "AEI", character: "55", motif: { en: "Magic opening", tc: "魔術揭幕" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "Create a theme, pitch it to others and explore what makes people respond to it.", tc: "創作一個吸引人的主題，向大家推介，再找出觀眾喜歡它的原因。" },
    third: { en: "Find out who responded to each of two posters", tc: "比較兩款海報吸引了哪些觀眾" },
  },
  {
    code: "EAI", character: "09", motif: { en: "Clapperboard", tc: "拍板" }, adjective: { en: "Adaptable", tc: "靈活" },
    summary: { en: "Lead a creative campaign and use audience feedback to work out which ideas to keep.", tc: "帶領大家構思宣傳方法，再用觀眾的反應判斷哪個做法值得繼續。" },
    third: { en: "Investigate how people heard about the screening", tc: "分析報名者從哪裏得知放映消息" },
  },
  {
    code: "AES", character: "56", motif: { en: "Ribbon dance", tc: "舞動絲帶" }, adjective: { en: "Warm-hearted", tc: "暖心" },
    summary: { en: "Turn a creative idea into an event people want to join and help newcomers take part.", tc: "把一個創作構思變成大家願意參與的活動，也讓新手找到可以幫忙的地方。" },
    third: { en: "Help a new volunteer practise welcoming guests", tc: "陪新義工練習接待觀眾" },
  },
  {
    code: "EAS", character: "88", motif: { en: "Costume switch", tc: "百變戲服" }, adjective: { en: "Versatile", tc: "多才" },
    summary: { en: "Bring a team together, shape a fresh idea and help first-time organisers find a role.", tc: "凝聚一班人合辦活動，想出新玩法，也協助初次參與的人融入團隊。" },
    third: { en: "Coach a first-time host for the discussion after the film", tc: "陪第一次主持映後談的伙伴綵排" },
  },
  {
    code: "AEC", character: "20", motif: { en: "Paper pinwheel", tc: "彩紙風車" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "Design a theme people can get behind and turn the idea into a workable schedule.", tc: "設計活動的主題，爭取大家支持，再把每個細節排進日程。" },
    third: { en: "Check running times and schedule each film", tc: "核對片長，排好每套電影的開場時間" },
  },
  {
    code: "EAC", character: "89", motif: { en: "Opening ribbon", tc: "開幕剪綵" }, adjective: { en: "Resourceful", tc: "機智" },
    summary: { en: "Lead a creative team and keep track of who is doing what and when each part is due.", tc: "帶領團隊選定創作方向，把構思、分工和期限整理成一份計劃。" },
    third: { en: "Track each publicity item, its owner and its due date", tc: "列出宣傳物品、負責人和交稿日期" },
  },
  // Listener · 傾聽者
  {
    code: "SIR", character: "70", motif: { en: "Hoop helper", tc: "入球練習" }, adjective: { en: "Caring", tc: "貼心" },
    summary: { en: "Help someone put a question into words, investigate it and check it together in person.", tc: "先聽清楚對方的疑問，查出原因，陪對方在現場試一次。" },
    third: { en: "Help a resident locate the right digits on the meter", tc: "陪住戶在水錶上找出要抄的數字" },
  },
  {
    code: "ISR", character: "37", motif: { en: "Little pulley", tc: "滑輪吊鈎" }, adjective: { en: "Insightful", tc: "睿智" },
    summary: { en: "Investigate a change in the numbers, explain it to someone and check the evidence on site.", tc: "找出數字變化的原因，幫人理解，再到現場核實推測。" },
    third: { en: "Read the meter to check the figures on the chart", tc: "到水錶前讀數，核對圖表上的用量" },
  },
  {
    code: "SIA", character: "03", motif: { en: "Cat headphones", tc: "貓耳聽筒" }, adjective: { en: "Empathetic", tc: "知心" },
    summary: { en: "Help someone untangle a question, investigate the cause and design a clearer explanation.", tc: "從別人不明白的地方入手，弄清原因，再設計一種更易懂的講法。" },
    third: { en: "Redesign the confusing scale with a colour key", tc: "把難懂的刻度改畫成有顏色的圖例" },
  },
  {
    code: "ISA", character: "38", motif: { en: "Shadow moon", tc: "月影戲" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "Find an explanation in the data, help someone understand it and illustrate the idea visually.", tc: "弄清數據背後的原因，教人理解，再試用圖像講得更清楚。" },
    third: { en: "Draw rows of buckets to represent monthly use", tc: "用一排水桶圖案畫出每月用水量" },
  },
  {
    code: "SIE", character: "71", motif: { en: "Open door", tc: "迎新大門" }, adjective: { en: "Encouraging", tc: "熱心" },
    summary: { en: "Support someone with a concern, investigate it and make a case for change on their behalf.", tc: "回應別人的疑問，找證據查清楚問題，再代表大家爭取改善。" },
    third: { en: "Persuade management to display monthly water use in the lobby", tc: "向管理處建議在大堂展示每月用水變化" },
  },
  {
    code: "ISE", character: "39", motif: { en: "Balance of evidence", tc: "求證天秤" }, adjective: { en: "Inquisitive", tc: "好奇" },
    summary: { en: "Investigate a problem, explain it to the people affected and build support for action.", tc: "追查問題，讓受影響的人看懂結果，推動大家採取行動。" },
    third: { en: "Bring residents together for a week-long water-saving trial", tc: "爭取住戶一起試行一星期的節水計劃" },
  },
  {
    code: "SIC", character: "72", motif: { en: "Focus timer", tc: "專注番茄鐘" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "Help someone understand difficult information, trace the cause and document the checks.", tc: "協助別人理解複雜的資料，核實原因，再把查核步驟整理好。" },
    third: { en: "Make a checklist for reading the next water bill", tc: "把核對水費單的步驟寫成清單" },
  },
  {
    code: "ISC", character: "40", motif: { en: "Arrival time", tc: "到站時間" }, adjective: { en: "Thoughtful", tc: "周到" },
    summary: { en: "Analyse a pattern, teach someone how to read it and keep clear records for future checks.", tc: "分析數據，逐步教人看懂，並整理一套方便日後跟進的紀錄。" },
    third: { en: "Set up a month-by-month water-use log", tc: "整理一張每月用水對照表" },
  },
  // Explorer · 探索家
  {
    code: "RIA", character: "21", motif: { en: "Festival lantern", tc: "光影花燈" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "Fix something, discover how it works and give it a look of your own.", tc: "動手修好一件東西，弄清它怎樣運作，也試試改變它的外形。" },
    third: { en: "Design a pattern for the body of the car", tc: "為車身設計一款拉花圖案" },
  },
  {
    code: "IRA", character: "41", motif: { en: "Sail experiment", tc: "風帆實驗" }, adjective: { en: "Inventive", tc: "奇想" },
    summary: { en: "Explain a puzzle, test the idea with a model and illustrate what you found.", tc: "先弄清一個現象的原理，再動手做個模型，用圖像表達發現。" },
    third: { en: "Illustrate the turn from a bird’s-eye view", tc: "畫一張俯視圖，呈現車輪轉向的過程" },
  },
  {
    code: "RIS", character: "22", motif: { en: "Two-tone basketball", tc: "雙色籃球" }, adjective: { en: "Friendly", tc: "友善" },
    summary: { en: "Find a fault by trying a repair and help someone else learn to diagnose it.", tc: "親手試出問題所在，再把找出原因的方法教給別人。" },
    third: { en: "Show a teammate how to spot a sticking wheel", tc: "教伙伴分辨哪個車輪卡住了" },
  },
  {
    code: "IRS", character: "42", motif: { en: "Easy-grip zip", tc: "拉鏈小幫手" }, adjective: { en: "Considerate", tc: "貼心" },
    summary: { en: "Investigate a problem, test it with real objects and guide someone else to the answer.", tc: "找出問題的原因，用實物驗證，再引導別人自己找出答案。" },
    third: { en: "Help a classmate rule out possible causes one at a time", tc: "帶同學逐步排除車子偏左的原因" },
  },
  {
    code: "RIE", character: "08", motif: { en: "Summit flag", tc: "山峰旗" }, adjective: { en: "Daring", tc: "大膽" },
    summary: { en: "Test a repair, identify the cause and persuade the team to use the fix that worked.", tc: "一邊動手測試，一邊找出故障原因，再說服團隊採用有效的改法。" },
    third: { en: "Demonstrate the fix to win the team’s support", tc: "向組員示範改裝效果，爭取採用" },
  },
  {
    code: "IRE", character: "43", motif: { en: "Water meter", tc: "一滴水" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "Compare explanations, test them hands-on and lead a team decision about what to change.", tc: "從幾個可能原因中找出證據，動手驗證，再帶領團隊決定怎樣改。" },
    third: { en: "Lead the choice of a part to change on the next car", tc: "帶領小組決定下一輛車要改哪個零件" },
  },
  {
    code: "RIC", character: "23", motif: { en: "Model racer", tc: "直線小跑車" }, adjective: { en: "Methodical", tc: "細緻" },
    summary: { en: "Adjust the parts, work out what went wrong and keep a record for the next repair.", tc: "親手調校零件，找出故障原因，保留紀錄方便下次檢查。" },
    third: { en: "Log how far the car veers after each adjustment", tc: "記下每次調校後車子偏離了多少" },
  },
  {
    code: "IRC", character: "17", motif: { en: "Bubble flask", tc: "實驗瓶" }, adjective: { en: "Experimental", tc: "實驗" },
    summary: { en: "Investigate a cause, run a hands-on test and organise the results for comparison.", tc: "推敲原因，動手做對照測試，按同一套格式整理結果。" },
    third: { en: "Sort the test results by axle angle", tc: "按車軸角度整理每次試車的結果" },
  },
  // Guide · 領航者
  {
    code: "SER", character: "73", motif: { en: "Flying disc", tc: "接力飛碟" }, adjective: { en: "Energetic", tc: "活力" },
    summary: { en: "Identify what learners need, bring helpers together and make teaching materials by hand.", tc: "先了解別人想學甚麼，召集人手一起教，也動手做教具。" },
    third: { en: "Cut out fraction strips for learners to fit together", tc: "剪出一套分數紙條給學生拼砌" },
  },
  {
    code: "ESR", character: "90", motif: { en: "Shore patrol", tc: "海灘清潔" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "Launch a service with a team, help people learn and prepare the materials by hand.", tc: "召集人手開展服務，陪人學習，親手預備需要的物料。" },
    third: { en: "Build a clock face for children to practise telling time", tc: "動手組裝一個讓學生練習看時間的鐘面" },
  },
  {
    code: "SEI", character: "74", motif: { en: "Peas together", tc: "並肩小豆" }, adjective: { en: "Attentive", tc: "知心" },
    summary: { en: "Support learners, lead a group of tutors and investigate which approach helps most.", tc: "回應學生的困難，帶領伙伴一起教，再查找哪種方法有效。" },
    third: { en: "Compare the mistakes students make with two methods", tc: "比較學生用兩種方法解題時常犯的錯誤" },
  },
  {
    code: "ESI", character: "91", motif: { en: "Mentor match", tc: "師友紅線" }, adjective: { en: "Perceptive", tc: "敏銳" },
    summary: { en: "Lead a support team and investigate which learners still need a different kind of help.", tc: "帶領團隊提供支援，追查哪些人仍未得到合適的幫助。" },
    third: { en: "Analyse which question types repeatedly cause trouble", tc: "分析哪些題型令多位學生反覆出錯" },
  },
  {
    code: "SEA", character: "16", motif: { en: "Star megaphone", tc: "星星喇叭" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "Start with a learner’s needs and lead a team in inventing an engaging way to practise.", tc: "由學生的需要出發，帶領伙伴設計有趣的學習活動。" },
    third: { en: "Turn a vocabulary exercise into a guessing game", tc: "把生字練習改編成猜謎遊戲" },
  },
  {
    code: "ESA", character: "92", motif: { en: "Neighbourhood mural", tc: "鄰里壁畫" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "Lead a project that helps people and create activities that draw learners in.", tc: "帶領一個助人的計劃，透過創作令參加者更容易投入。" },
    third: { en: "Design a role-play for a tutor’s first meeting with a learner", tc: "為第一次見面的師生設計角色扮演活動" },
  },
  {
    code: "SEC", character: "75", motif: { en: "Community soup", tc: "街坊湯煲" }, adjective: { en: "Considerate", tc: "細心" },
    summary: { en: "Help learners, coordinate tutors and keep track of each student’s plan.", tc: "幫助學生，協調義工，再跟進每個人的學習安排。" },
    third: { en: "Log which problems each student should revisit", tc: "記錄每名學生下次要溫習的題目" },
  },
  {
    code: "ESC", character: "93", motif: { en: "Reading pair", tc: "共讀小隊" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "Lead a service, support the people taking part and organise staffing and appointments.", tc: "推動一項服務，支援參加者，跟進當值和配對安排。" },
    third: { en: "Prepare a weekly rota with tutor and student pairings", tc: "編排每週義工更表和學生配對名單" },
  },
  // Dreamer · 夢想家
  {
    code: "AIR", character: "57", motif: { en: "Undersea city", tc: "深海小城" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "Imagine a scene in sound, research the details and operate the recording equipment yourself.", tc: "構思一段有畫面感的聲音作品，考證細節，再親手操作器材錄製。" },
    third: { en: "Adjust the microphone to record a market opening up", tc: "調校咪高峰，錄下街市開檔的聲音" },
  },
  {
    code: "IAR", character: "44", motif: { en: "Gecko grip", tc: "壁虎吸盤" }, adjective: { en: "Nature-loving", tc: "自然" },
    summary: { en: "Investigate how a place has changed, tell its story and collect material on location.", tc: "追查一個地方的變化，用故事呈現發現，親身到現場收集素材。" },
    third: { en: "Record the sounds of the street corner on location", tc: "帶錄音機到街角收錄今天的聲音" },
  },
  {
    code: "AIS", character: "14", motif: { en: "Moon rabbit", tc: "月兔" }, adjective: { en: "Playful", tc: "童心" },
    summary: { en: "Tell a story about the past, check the facts and help listeners make sense of unfamiliar details.", tc: "用創作帶人認識一段歷史，查證故事細節，再幫聽眾解開疑問。" },
    third: { en: "Explain an old trade from the recording to children", tc: "為小朋友講解錄音裏已消失的行業" },
  },
  {
    code: "IAS", character: "05", motif: { en: "Vintage camera", tc: "舊相機" }, adjective: { en: "Nostalgic", tc: "懷舊" },
    summary: { en: "Turn carefully checked findings into a story that helps newcomers understand a topic.", tc: "把查證過的發現寫成故事，幫助第一次接觸這個題目的人理解。" },
    third: { en: "Guide a first-time visitor through the old and new street views", tc: "陪第一次來的聽眾對照新舊街景" },
  },
  {
    code: "AIE", character: "58", motif: { en: "Tram adventure", tc: "電車遊戲" }, adjective: { en: "Bold", tc: "大膽" },
    summary: { en: "Dream up a story, investigate the subject and pitch the idea for a new production.", tc: "創作有根據的故事，發掘值得深挖的題材，再提案爭取製作機會。" },
    third: { en: "Pitch a full series using a one-minute audio sample", tc: "用一分鐘聲音片段爭取製作整個系列" },
  },
  {
    code: "IAE", character: "45", motif: { en: "Midnight radio", tc: "夜話咪高峰" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "Uncover a little-known story, find a compelling way to tell it and pitch it to an audience.", tc: "找出鮮為人知的事，構思吸引人的講法，再爭取機會公開分享。" },
    third: { en: "Pitch the audio walk to a community centre", tc: "向社區中心提議把聲音導賞加入活動" },
  },
  {
    code: "AIC", character: "59", motif: { en: "Time orbit", tc: "時光星環" }, adjective: { en: "Meticulous", tc: "縝密" },
    summary: { en: "Combine imagination with research and keep track of the material behind each version.", tc: "把想像和考證結合成作品，整理好每段素材和不同版本。" },
    third: { en: "File the audio clips by location and year", tc: "按地點和年代整理錄音檔案" },
  },
  {
    code: "IAC", character: "46", motif: { en: "Birdsong", tc: "鳥鳴記號" }, adjective: { en: "Observant", tc: "細膩" },
    summary: { en: "Research a subject, shape it into a story and keep the evidence for each detail easy to find.", tc: "考證資料，寫成引人入勝的故事，讓每個細節都能追溯到來源。" },
    third: { en: "Log the image and date behind each section of narration", tc: "逐段記下旁白所引用的照片和日期" },
  },
  // Pioneer · 開拓者
  {
    code: "REI", character: "24", motif: { en: "Trail compass", tc: "指南針" }, adjective: { en: "Practical", tc: "實戰" },
    summary: { en: "Build a prototype, get a team to try it and investigate which method saves the most effort.", tc: "把構思做成樣辦，說服大家試用，再找出哪種做法最省力。" },
    third: { en: "Compare how long two folding frames take to put up", tc: "比較兩種摺架的搭建時間" },
  },
  {
    code: "ERI", character: "94", motif: { en: "Wheel test", tc: "車輪測試" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "Lead a practical project, try it yourself and investigate how to improve the result.", tc: "統籌一項實作計劃，親身試用，再研究哪裏可以改善。" },
    third: { en: "Study why a crowd forms in front of the stall", tc: "觀察人流，找出攤位前擠塞的原因" },
  },
  {
    code: "REA", character: "15", motif: { en: "Whale parade", tc: "鯨魚花車" }, adjective: { en: "Inventive", tc: "百變" },
    summary: { en: "Build a working model, win the team’s backing and give the finished structure a distinctive look.", tc: "做出一個可用的模型，爭取團隊支持，再設計有特色的外觀。" },
    third: { en: "Design a sign that visitors can spot from a distance", tc: "為攤位設計一個遠處也認得的招牌" },
  },
  {
    code: "ERA", character: "95", motif: { en: "Koi parade", tc: "飛躍錦鯉" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "Lead a build, work alongside the crew and shape how the space looks.", tc: "帶領團隊把計劃落實，親自參與搭建，也為場地設計風格。" },
    third: { en: "Choose a colour scheme for the row of stalls", tc: "為一排攤位設計統一的配色" },
  },
  {
    code: "RES", character: "25", motif: { en: "Bike repair", tc: "單車維修" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "Build something practical, rally a team to finish it and teach the next users how to operate it.", tc: "動手搭建一件實物，帶人合力完成，並教會接手的人怎樣使用。" },
    third: { en: "Help the next stallholder practise folding the frame away", tc: "陪下一位檔主練習收起攤架" },
  },
  {
    code: "ERS", character: "96", motif: { en: "First stir-fry", tc: "一鑊上菜" }, adjective: { en: "Upbeat", tc: "熱情" },
    summary: { en: "Lead a hands-on team and help a newcomer learn to take charge of one task.", tc: "帶領大家一起動手，讓經驗較少的伙伴也能獨立完成一部分。" },
    third: { en: "Coach a new team member through fitting the counter", tc: "陪新組員練習安裝攤位的枱面" },
  },
  {
    code: "REC", character: "26", motif: { en: "Market stall", tc: "市集小檔" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "Build a structure, organise the crew and keep track of the parts for reuse.", tc: "動手搭建，也統籌人手和物資，確保下次能再次使用。" },
    third: { en: "Check the dismantled poles and connectors against a list", tc: "逐件點算拆下來的支架和接駁件" },
  },
  {
    code: "ERC", character: "13", motif: { en: "Rooftop garden", tc: "天台花園" }, adjective: { en: "Steady", tc: "穩健" },
    summary: { en: "Organise a crew, help with the build and track each stall’s progress against a checklist.", tc: "調動人手一起完成搭建，按清單跟進每個攤位的進度。" },
    third: { en: "Log assembly and sign-off times for every stall", tc: "逐個攤位登記搭建和驗收時間" },
  },
  // Thinker · 思考者
  {
    code: "ICR", character: "47", motif: { en: "Clockwork clue", tc: "齒輪追蹤" }, adjective: { en: "Experimental", tc: "實驗" },
    summary: { en: "Spot a puzzle in the records, organise the data and check the evidence out in the field.", tc: "從紀錄發掘疑點，把資料整理清楚，再到現場親身觀察。" },
    third: { en: "Take binoculars to the survey site and count the birds", tc: "帶望遠鏡回到原來的觀鳥地點實地點算" },
  },
  {
    code: "CIR", character: "104", motif: { en: "Growth ruler", tc: "量高度" }, adjective: { en: "Methodical", tc: "嚴謹" },
    summary: { en: "Keep long-term records in order, investigate anomalies and collect observations outdoors.", tc: "整理長期紀錄，查清楚異常之處，也參與戶外採集資料。" },
    third: { en: "Use a hand counter to record birds on the trail", tc: "在觀鳥徑用點算器記下鳥的數目" },
  },
  {
    code: "ICA", character: "48", motif: { en: "Time capsule", tc: "海旁舊照" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "Study a pattern, organise the evidence and create a visual account of your findings.", tc: "研究資料中的規律，整理證據，再設計圖像呈現發現。" },
    third: { en: "Illustrate when each bird species was seen across the year", tc: "畫一幅圖呈現不同月份的鳥蹤" },
  },
  {
    code: "CIA", character: "12", motif: { en: "Abacus", tc: "彩珠算盤" }, adjective: { en: "Visual", tc: "圖像" },
    summary: { en: "Organise scattered records, investigate differences and design a chart people can read easily.", tc: "把分散的資料編排好，分析差異，再設計方便閱讀的圖表。" },
    third: { en: "Design a symbol for each species on the survey calendar", tc: "為觀鳥月曆設計每種鳥的圖案" },
  },
  {
    code: "ICS", character: "49", motif: { en: "Found violin", tc: "尋回小提琴" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "Investigate a gap in the data, put the records in order and teach others to interpret them.", tc: "細查資料裏的疑點，整理出可靠的紀錄，再教別人怎樣判讀。" },
    third: { en: "Teach beginners to tell a missed visit from a zero count", tc: "教新手分辨「沒有觀察」和「沒有發現」" },
  },
  {
    code: "CIS", character: "105", motif: { en: "Friendly eraser", tc: "擦走錯處" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "Maintain clear records, trace the source of errors and help newcomers record data accurately.", tc: "維持清晰的資料紀錄，查出錯漏原因，協助新手學會準確記錄。" },
    third: { en: "Guide a new member through their first bird record", tc: "陪新組員填妥第一張觀鳥紀錄表" },
  },
  {
    code: "ICE", character: "50", motif: { en: "Paper trail", tc: "單據線索" }, adjective: { en: "Perceptive", tc: "敏銳" },
    summary: { en: "Investigate a data gap, list what needs checking and recruit people for a follow-up survey.", tc: "從紀錄找出資料缺口，整理跟進清單，爭取人手補做調查。" },
    third: { en: "Recruit birdwatchers to cover the missing months next season", tc: "召集觀鳥小組補查欠缺紀錄的月份" },
  },
  {
    code: "CIE", character: "106", motif: { en: "Box office", tc: "票房時段" }, adjective: { en: "Strategic", tc: "策略" },
    summary: { en: "Organise the records, investigate errors and persuade teams to adopt a shared method.", tc: "把紀錄整理好，查出問題，再推動各組採用一致的做法。" },
    third: { en: "Persuade field teams to use a shared survey form", tc: "向各隊提議採用同一款觀鳥紀錄表" },
  },
  // Champion · 鼓舞者
  {
    code: "ASR", character: "01", motif: { en: "Lion dance", tc: "醒獅" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "Create something that helps people feel welcome and put it together by hand.", tc: "用創作讓新來的人感到受歡迎，再親手把設計佈置出來。" },
    third: { en: "Print the comic and mount it on a welcome board", tc: "把漫畫印出來，動手佈置迎新展板" },
  },
  {
    code: "SAR", character: "76", motif: { en: "Friendly mask", tc: "小狐狸面具" }, adjective: { en: "Warm-hearted", tc: "暖心" },
    summary: { en: "Support newcomers, create a way for them to express themselves and make the result by hand.", tc: "先了解新人需要甚麼，一起想出表達方式，再親手把作品做出來。" },
    third: { en: "Cut and assemble a neighbourhood map with new members", tc: "跟新成員一起剪貼一幅社區地圖" },
  },
  {
    code: "ASI", character: "60", motif: { en: "Comic memories", tc: "舊街漫畫" }, adjective: { en: "Nostalgic", tc: "懷舊" },
    summary: { en: "Create stories to help people settle in and investigate which scenes answer their questions best.", tc: "用故事幫人適應新環境，了解哪些情節最能回應他們的疑問。" },
    third: { en: "Compare newcomers’ questions before and after reading the comic", tc: "比較新成員讀漫畫前後提出的問題" },
  },
  {
    code: "SAI", character: "77", motif: { en: "First crayon", tc: "第一支蠟筆" }, adjective: { en: "Empathetic", tc: "知心" },
    summary: { en: "Help people express their needs through art and look for patterns in what they share.", tc: "陪人用創作表達需要，再從作品中找出大家共同關心的事。" },
    third: { en: "Compare the drawings to discover common needs", tc: "比較大家畫的地方，找出最常見的需要" },
  },
  {
    code: "ASE", character: "61", motif: { en: "Singalong", tc: "合唱結他" }, adjective: { en: "Spirited", tc: "熱血" },
    summary: { en: "Create something that helps people connect and rally others to join in.", tc: "以創作拉近人與人的距離，邀請其他人一起參與。" },
    third: { en: "Recruit contributors for a welcome comic", tc: "邀請幾位成員一起創作迎新漫畫" },
  },
  {
    code: "SAE", character: "78", motif: { en: "Sunshine cheer", tc: "太陽打氣隊" }, adjective: { en: "Upbeat", tc: "陽光" },
    summary: { en: "Welcome new members through a creative activity and lead a group in taking part.", tc: "幫助新成員融入，用創意活動打開話題，再帶領一班人參與。" },
    third: { en: "Host a session where new members share their drawings", tc: "主持一場讓新成員介紹作品的分享會" },
  },
  {
    code: "ASC", character: "62", motif: { en: "Memory tape", tc: "街坊錄音帶" }, adjective: { en: "Expressive", tc: "細膩" },
    summary: { en: "Design something helpful for newcomers and organise the information so it is easy to look up.", tc: "設計能夠幫上忙的作品，把新手需要的資料整理得容易查閱。" },
    third: { en: "Index the comic strips by common questions", tc: "把漫畫按新成員常問的問題分類" },
  },
  {
    code: "SAC", character: "79", motif: { en: "Growth journal", tc: "成長日記" }, adjective: { en: "Gentle", tc: "溫柔" },
    summary: { en: "Guide newcomers with illustrations and organise the material into a practical reference.", tc: "回應新手的需要，用圖像作解說，整理成方便日後查閱的指引。" },
    third: { en: "File the newcomers’ illustrated maps by location", tc: "按地點整理大家畫的迎新小地圖" },
  },
  // Ally · 同行者
  {
    code: "RSI", character: "27", motif: { en: "Paddle rhythm", tc: "划艇拍子" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "Demonstrate a practical task and investigate why a learner gets stuck at a particular step.", tc: "親手示範怎樣完成一件事，留意新手哪一步出錯，再找出原因。" },
    third: { en: "Compare two boxes to find out why one base sits unevenly", tc: "比較兩個紙盒，找出盒底不平的原因" },
  },
  {
    code: "SRI", character: "80", motif: { en: "Balcony herbs", tc: "露台香草" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "Help a beginner by trying the task together and investigating what makes one step difficult.", tc: "了解初學者的困難，跟他一起動手試，找出最難掌握的原因。" },
    third: { en: "Try two folds to identify why the corner comes loose", tc: "試兩種摺法，找出盒角鬆開的原因" },
  },
  {
    code: "RSA", character: "28", motif: { en: "Dragon puppet", tc: "小龍手偶" }, adjective: { en: "Playful", tc: "童心" },
    summary: { en: "Demonstrate a hands-on skill and create illustrations that make it easier to learn.", tc: "用實物示範一門手藝，再想出讓新手容易看懂的圖解。" },
    third: { en: "Draw where each corner should fold", tc: "畫一幅圖，標出紙角要摺到哪裏" },
  },
  {
    code: "SRA", character: "10", motif: { en: "Patched pack", tc: "補丁背囊" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "Help someone master a hands-on activity and explore a design of their own.", tc: "陪人學會動手做一件事，鼓勵對方試出自己的設計。" },
    third: { en: "Design a pattern for the lid with the learner", tc: "跟新手一起設計盒蓋的花紋" },
  },
  {
    code: "RSE", character: "19", motif: { en: "Rhythm drum", tc: "節拍鼓" }, adjective: { en: "Energetic", tc: "活力" },
    summary: { en: "Show someone a practical skill and bring a group together to practise it.", tc: "用動手示範幫人學習，再召集更多人一起練習。" },
    third: { en: "Recruit classmates to run a paper-folding workshop", tc: "邀請幾位同學合辦摺紙工作坊" },
  },
  {
    code: "SRE", character: "81", motif: { en: "Garden crew", tc: "花園小隊" }, adjective: { en: "Enthusiastic", tc: "熱心" },
    summary: { en: "Guide a beginner through a practical task and lead a group of helpers to reach more learners.", tc: "陪新手動手練習，也帶領一班伙伴一起教更多人。" },
    third: { en: "Lead a team of helpers teaching small groups", tc: "帶領幾位助手分組教摺紙盒" },
  },
  {
    code: "RSC", character: "29", motif: { en: "Bedroll", tc: "捲起睡袋" }, adjective: { en: "Dependable", tc: "可靠" },
    summary: { en: "Show how a task is done, help a beginner practise and make a checklist of easy-to-miss steps.", tc: "親手示範，陪新手練習，再把容易遺漏的步驟整理好。" },
    third: { en: "List three folds to check in order as you make the box", tc: "按次序列出摺盒時要檢查的三個摺位" },
  },
  {
    code: "SRC", character: "82", motif: { en: "Racket keeper", tc: "球拍收納" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "Guide hands-on practice at a learner’s pace and track which steps need another try.", tc: "配合初學者的進度示範，記下對方學會了甚麼、下一次要練甚麼。" },
    third: { en: "Mark which folds the learner can now do unaided", tc: "在步驟表上標出已能獨自完成的摺法" },
  },
  // Challenger · 挑戰者
  {
    code: "IER", character: "51", motif: { en: "Queue switch", tc: "改道小高手" }, adjective: { en: "Practical", tc: "實幹" },
    summary: { en: "Study a bottleneck, get a team behind a trial and make the physical changes yourself.", tc: "先用觀察找出問題，再爭取團隊試行改善方案，親手改動現場佈置。" },
    third: { en: "Move the barriers to try a different queue layout", tc: "移動欄杆，試出另一條排隊路線" },
  },
  {
    code: "EIR", character: "97", motif: { en: "Waste-free lunch", tc: "惜食餐盤" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "Lead a trial, investigate its effect and set up the equipment to make the change work.", tc: "提出改善方案，帶人驗證成效，也動手把新安排設置好。" },
    third: { en: "Lay down floor tape to mark the two routes", tc: "動手在地上貼出分流線" },
  },
  {
    code: "IEA", character: "11", motif: { en: "Lightning puzzle", tc: "閃電拼圖" }, adjective: { en: "Inventive", tc: "破格" },
    summary: { en: "Investigate a problem, persuade others to try a solution and design a visual guide to the change.", tc: "找出問題的成因，說服大家試新方法，再用圖像傳達改變。" },
    third: { en: "Design signs for the payment and collection queues", tc: "為取餐和付款兩條隊伍設計指示牌" },
  },
  {
    code: "EIA", character: "98", motif: { en: "Twist ending", tc: "另一個結局" }, adjective: { en: "Bold", tc: "大膽" },
    summary: { en: "Lead a pilot, analyse its effects and design a clear way to present what changed.", tc: "帶領團隊試新方案，分析成效，設計讓人容易明白的表達方式。" },
    third: { en: "Illustrate the old and new routes side by side", tc: "設計一幅新舊排隊路線對照圖" },
  },
  {
    code: "IES", character: "52", motif: { en: "Buddy link", tc: "結伴同行" }, adjective: { en: "Caring", tc: "暖心" },
    summary: { en: "Investigate a difficulty, rally support for a change and help people adapt to it.", tc: "找出人們遇到的困難，推動改善，也親自協助受影響的人。" },
    third: { en: "Guide a first-time diner through the new system", tc: "陪第一次來用餐的人走一次新路線" },
  },
  {
    code: "EIS", character: "99", motif: { en: "Late-night lamp", tc: "夜讀小燈" }, adjective: { en: "Passionate", tc: "熱血" },
    summary: { en: "Get people to test a proposal, examine the results and support anyone finding the change hard.", tc: "召集大家測試一項建議，找出哪裏有效，再幫助有困難的人適應。" },
    third: { en: "Coach the lunch crew in explaining the new queues", tc: "教午市助手怎樣向顧客解釋新安排" },
  },
  {
    code: "IEC", character: "53", motif: { en: "Venue selector", tc: "場地選址" }, adjective: { en: "Analytical", tc: "理性" },
    summary: { en: "Spot an opportunity in the data, secure a trial and track the results over time.", tc: "從數據找出改善機會，推動試行，再持續記錄成效。" },
    third: { en: "Log waiting times by day and lunch period", tc: "按日期和時段記下每輪等候時間" },
  },
  {
    code: "EIC", character: "100", motif: { en: "Fare check", tc: "精算車費" }, adjective: { en: "Resourceful", tc: "精明" },
    summary: { en: "Lead a decision, check whether it works and organise a repeatable way to follow up.", tc: "推動團隊作決定，檢驗方案是否有效，再建立一致的跟進程序。" },
    third: { en: "Set up a daily timetable and form for measuring waits", tc: "訂好每天量度輪候時間的時段和表格" },
  },
  // Inventor · 發明家
  {
    code: "RAI", character: "04", motif: { en: "Paper crane", tc: "紙鶴" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "Make a design by hand and investigate how the choice of material changes the result.", tc: "動手做出心目中的設計，再比較不同材料怎樣影響成品。" },
    third: { en: "Compare which of two fabrics holds its shape better", tc: "比較兩種布料哪款較能保持袋形" },
  },
  {
    code: "ARI", character: "63", motif: { en: "Folding stool", tc: "交叉摺櫈" }, adjective: { en: "Imaginative", tc: "巧思" },
    summary: { en: "Imagine a new shape, make a prototype and investigate how the details affect its use.", tc: "構思作品的外形，親手試做，研究哪些細節影響使用感受。" },
    third: { en: "Test how handle length affects access to the bag", tc: "試出哪種手挽長度較方便取物" },
  },
  {
    code: "RAS", character: "30", motif: { en: "Cotton reel", tc: "針線魔法" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "Make something in your own style and help a beginner make their own version.", tc: "親手做出有個人風格的物件，陪初學者試做自己的版本。" },
    third: { en: "Guide a beginner through stitching the opening", tc: "帶初學者試縫一個袋口" },
  },
  {
    code: "ARS", character: "64", motif: { en: "Easy handle", tc: "彩虹手柄" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "Bring a design to life by hand and use it to teach someone a craft.", tc: "把自己的設計做成實物，再用這件作品教人掌握一種手藝。" },
    third: { en: "Teach a friend to stitch their design onto the bag", tc: "教朋友把自己的圖案縫到袋上" },
  },
  {
    code: "RAE", character: "31", motif: { en: "Handmade stamp", tc: "印花章" }, adjective: { en: "Adventurous", tc: "大膽" },
    summary: { en: "Make several versions by hand and pitch your favourite design to a buyer.", tc: "試做不同款式的成品，再向人推介自己最滿意的設計。" },
    third: { en: "Pitch the bag to a market organiser", tc: "向市集負責人推介這款布袋" },
  },
  {
    code: "ARE", character: "65", motif: { en: "Team jersey", tc: "隊衫新款" }, adjective: { en: "Trendsetting", tc: "潮流" },
    summary: { en: "Invent a distinctive design, make a sample and persuade others to give it a place on display.", tc: "先構思有特色的款式，做出樣辦，再爭取讓作品面世的機會。" },
    third: { en: "Use the sample to persuade a shop to display it", tc: "用樣辦說服店主展示新款布袋" },
  },
  {
    code: "RAC", character: "32", motif: { en: "Stacked pottery", tc: "陶杯小塔" }, adjective: { en: "Precise", tc: "精準" },
    summary: { en: "Make an original design and record the measurements so you can reproduce it.", tc: "把設計親手做出來，記下尺寸和工序，方便重做相同款式。" },
    third: { en: "Record the measurements of each piece on the pattern", tc: "把布袋每塊裁片的尺寸記在紙樣上" },
  },
  {
    code: "ARC", character: "66", motif: { en: "Paper pattern", tc: "剪裁紙樣" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "Design and make an object, then organise its details into a reusable specification.", tc: "設計物件的外觀，動手製作，再整理成日後可以沿用的規格。" },
    third: { en: "Catalogue each design with its matching fabric swatch", tc: "為每款圖案編號，配上布料色辦" },
  },
  // Guardian · 守護者
  {
    code: "SCR", character: "83", motif: { en: "Care bundle", tc: "愛心包袱" }, adjective: { en: "Practical", tc: "務實" },
    summary: { en: "Listen to what someone needs, check the arrangements and prepare the space by hand.", tc: "了解別人的實際需要，核對安排，也親手預備合適的場地。" },
    third: { en: "Set out tables and chairs for the booked group", tc: "按參加人數擺放活動室的枱椅" },
  },
  {
    code: "CSR", character: "107", motif: { en: "Tripod setup", tc: "搭好腳架" }, adjective: { en: "Hands-on", tc: "主動" },
    summary: { en: "Verify a booking, assist the visitor and handle the physical setup they need.", tc: "先核實預約資料，協助參加者，再動手處理場地需要。" },
    third: { en: "Adjust the projector to match the booking request", tc: "按預約單上的要求調校投影設備" },
  },
  {
    code: "SCI", character: "84", motif: { en: "Paperclip keeper", tc: "夾好表格" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "Help people complete a process, keep track of difficulties and investigate why they recur.", tc: "協助別人完成手續，整理遇到的問題，找出反覆出錯的原因。" },
    third: { en: "Check where people most often abandon the booking process", tc: "比較未完成的預約，找出最多人停下的一步" },
  },
  {
    code: "CSI", character: "108", motif: { en: "Book finder", tc: "預約書蟲" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "Organise service records, assist visitors and investigate where problems arise.", tc: "整理服務紀錄，協助有需要的人，再分析問題通常在哪裏出現。" },
    third: { en: "Look for time slots with unusually frequent cancellations", tc: "查核紀錄，找出哪些時段最常有人取消" },
  },
  {
    code: "SCA", character: "85", motif: { en: "Step-free path", tc: "無障礙路線" }, adjective: { en: "Thoughtful", tc: "體貼" },
    summary: { en: "Help people navigate a process and turn the steps into an illustrated guide.", tc: "幫助別人掌握繁複的程序，將步驟整理成容易明白的圖解。" },
    third: { en: "Illustrate the steps from choosing a slot to getting confirmation", tc: "畫出由揀選時段到確認預約的流程" },
  },
  {
    code: "CSA", character: "18", motif: { en: "Pop-up guide", tc: "立體小書" }, adjective: { en: "Inventive", tc: "創意" },
    summary: { en: "Put the process in order, guide people through it and design visual reminders.", tc: "整理好程序，逐步帶人完成，再用圖像令步驟更易記。" },
    third: { en: "Design date and location icons for the confirmation message", tc: "為預約確認信設計日期和地點圖示" },
  },
  {
    code: "SCE", character: "86", motif: { en: "Community minibus", tc: "接送小巴" }, adjective: { en: "Enthusiastic", tc: "熱心" },
    summary: { en: "Help someone find an opening, organise the options and negotiate a workable arrangement.", tc: "了解服務對象的需要，整理空缺，再協商一個可行的安排。" },
    third: { en: "Ask the centre to open another session for people on the waiting list", tc: "代表輪候者向中心爭取加開一節" },
  },
  {
    code: "CSE", character: "109", motif: { en: "Filling the gap", tc: "補位夥伴" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "Organise bookings, help individual visitors and persuade the team to improve the system.", tc: "把預約和輪候資料理清，照顧個別需要，再推動團隊改善安排。" },
    third: { en: "Pitch a waiting-list alert system to colleagues", tc: "向同事提議設立候補通知安排" },
  },
  // Strategist · 策略家
  {
    code: "RCI", character: "33", motif: { en: "Pocket radio", tc: "收音機" }, adjective: { en: "Practical", tc: "現實" },
    summary: { en: "Test equipment systematically, log faults and investigate why a problem keeps coming back.", tc: "親手逐項測試，記錄異常，再追查反覆出現的問題。" },
    third: { en: "Test different cables to find out why the sound cuts out", tc: "換用不同接線，找出喇叭斷聲的原因" },
  },
  {
    code: "CRI", character: "110", motif: { en: "Calliper check", tc: "零件量度" }, adjective: { en: "Precise", tc: "精準" },
    summary: { en: "Check an inventory, test the items and look for a pattern in the faults you recorded.", tc: "先核對清單，動手逐件試用，再根據紀錄找出故障規律。" },
    third: { en: "Check repair records to see which batch of cables fails most often", tc: "比較維修紀錄，找出哪批電線最常損壞" },
  },
  {
    code: "RCA", character: "34", motif: { en: "Harbour mosaic", tc: "海港拼磚" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "Test equipment, put it in order and design visual cues that make each item easy to find.", tc: "親手檢查器材，按次序整理好，再設計讓人容易分辨的標記。" },
    third: { en: "Design matching icons for plugs and sockets", tc: "設計一套插頭和插座的配對圖示" },
  },
  {
    code: "CRA", character: "111", motif: { en: "Perfect corners", tc: "對齊邊框" }, adjective: { en: "Artistic", tc: "美學" },
    summary: { en: "Sort items into groups, set them out and design a layout that makes the kit easy to recognise.", tc: "先把物品分門別類，動手安放，再設計一目了然的陳列方式。" },
    third: { en: "Draw outlines showing where the tools fit in the case", tc: "畫出器材箱內每件工具的輪廓" },
  },
  {
    code: "RCS", character: "35", motif: { en: "Tool caddy", tc: "工具好幫手" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "Check equipment by hand, verify every part is there and help a new user get started.", tc: "動手把器材檢查妥當，逐項確認齊備，再協助使用者熟習操作。" },
    third: { en: "Help a first-time borrower connect the projector", tc: "帶初次借用的人試接投影機" },
  },
  {
    code: "CRS", character: "112", motif: { en: "Pitching camp", tc: "小帳篷" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "Organise and set up the kit, then show a borrower how to use it independently.", tc: "按清單執齊和安裝器材，再教借用者按步驟自行操作。" },
    third: { en: "Walk a borrower through setting levels and recording sound", tc: "跟借用者逐步試一次收音和錄音" },
  },
  {
    code: "RCE", character: "36", motif: { en: "Sound check", tc: "試音咪" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "Test equipment, organise the loan records and negotiate how teams will share it.", tc: "實際測試器材，整理借用紀錄，再協調多隊人怎樣共用。" },
    third: { en: "Negotiate time slots for two teams sharing the projector", tc: "跟兩隊人商議共用投影機的時段" },
  },
  {
    code: "CRE", character: "06", motif: { en: "Owl watch", tc: "貓頭鷹" }, adjective: { en: "Cautious", tc: "謹慎" },
    summary: { en: "Organise the parts, try the setup yourself and lead the team through the plan.", tc: "理清物資和程序，親自試做一次，再帶領團隊按計劃完成。" },
    third: { en: "Assign teams to install, test and return the equipment", tc: "安排各組分別負責安裝、測試和歸還" },
  },
  // Creator · 創作者
  {
    code: "ACR", character: "67", motif: { en: "In the frame", tc: "相框構圖" }, adjective: { en: "Hands-on", tc: "巧手" },
    summary: { en: "Tell a story through images, plan the sequence and put up the display by hand.", tc: "用影像編排故事，整理每件作品的位置，再親手佈置展覽。" },
    third: { en: "Frame the prints and try them on the gallery wall", tc: "裝裱照片，試掛在展牆上" },
  },
  {
    code: "CAR", character: "113", motif: { en: "Album binding", tc: "相簿裝訂" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "Organise a collection, design how to present it and install the display yourself.", tc: "整理一批物件，設計展示方式，再動手安裝和調整。" },
    third: { en: "Measure the wall and install the frames", tc: "量度展牆，逐一安裝相架" },
  },
  {
    code: "ACI", character: "07", motif: { en: "Vinyl record", tc: "黑膠唱片" }, adjective: { en: "Retro", tc: "復古" },
    summary: { en: "Shape a story, keep the details in order and investigate the history behind them.", tc: "把作品編排成故事，整理好資料，再追查細節背後的真相。" },
    third: { en: "Use an old map to identify a street in a photograph", tc: "用舊地圖查證照片中街道的位置" },
  },
  {
    code: "CAI", character: "114", motif: { en: "Archive clipping", tc: "舊報考證" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "Sort a collection, design the layout and research any details still in doubt.", tc: "把資料分門別類，設計清楚的版面，追查尚未確定的細節。" },
    third: { en: "Check newspaper archives to date an unlabelled photo", tc: "對照舊報紙，查證未有年份的照片" },
  },
  {
    code: "ACS", character: "68", motif: { en: "Feather touch", tc: "觸感羽毛" }, adjective: { en: "Perceptive", tc: "細膩" },
    summary: { en: "Design an exhibition, organise the material and guide visitors through the story.", tc: "設計有層次的作品，整理內容，也陪觀眾讀懂當中的故事。" },
    third: { en: "Help young visitors identify familiar objects from the past", tc: "陪年輕觀眾在照片裏找出以前的生活用品" },
  },
  {
    code: "CAS", character: "115", motif: { en: "Picture recipe", tc: "圖解食譜" }, adjective: { en: "Friendly", tc: "親切" },
    summary: { en: "Organise and present a collection creatively and help people find what matters to them.", tc: "整理一套有條理的資料，以創意方式展示，幫人找到需要的內容。" },
    third: { en: "Help a visitor find a photograph of their former home", tc: "陪街坊在展覽中尋找昔日住所的照片" },
  },
  {
    code: "ACE", character: "69", motif: { en: "Festival fan", tc: "破格舞台" }, adjective: { en: "Bold", tc: "破格" },
    summary: { en: "Create a theme, plan the sequence of the work and persuade a venue to host it.", tc: "為作品構思主題和次序，整理展出計劃，再向場地爭取展覽機會。" },
    third: { en: "Pitch the photo exhibition to a library", tc: "向圖書館推介這個舊照片展覽" },
  },
  {
    code: "CAE", character: "116", motif: { en: "Cover concept", tc: "前衛封面" }, adjective: { en: "Adventurous", tc: "前衛" },
    summary: { en: "Catalogue the work, design the display and lead a team in putting the exhibition together.", tc: "有系統地整理作品，設計展覽形式，再帶領團隊分工完成。" },
    third: { en: "Organise volunteers into display and publicity teams", tc: "召集義工分組負責佈展和宣傳" },
  },
  // Achiever · 實幹家
  {
    code: "ECR", character: "101", motif: { en: "Starting horn", tc: "起跑號角" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "Set priorities for a team, manage the budget and help build part of the exhibit.", tc: "帶領團隊定下優先次序，管理開支，親手完成部分製作。" },
    third: { en: "Assemble a display stand from spare boards", tc: "親手用現有木板組裝展架" },
  },
  {
    code: "CER", character: "117", motif: { en: "Delivery test", tc: "單車試路" }, adjective: { en: "Steady", tc: "穩健" },
    summary: { en: "Organise costs and deadlines, get a team to agree on a plan and help with the installation.", tc: "先整理成本和期限，協調團隊作決定，再親手把計劃落實。" },
    third: { en: "Install the display panels using the materials list", tc: "按物資清單動手安裝展板" },
  },
  {
    code: "ECI", character: "102", motif: { en: "Fundraising pig", tc: "小豬籌款箱" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "Lead a spending decision, check the figures and investigate which expense has the most benefit.", tc: "帶領大家分配資源，核對預算，再分析哪筆花費最值得。" },
    third: { en: "Compare the cost per visitor for two publicity options", tc: "比較兩種宣傳方式每帶來一位訪客的成本" },
  },
  {
    code: "CEI", character: "118", motif: { en: "Budget keeper", tc: "預算錢罌" }, adjective: { en: "Savvy", tc: "精明" },
    summary: { en: "Organise the budget, get agreement on a plan and investigate differences in actual spending.", tc: "整理預算，推動大家選出可行方案，再查證實際開支為何有差距。" },
    third: { en: "Investigate why the printing bill differs from the quote", tc: "追查印刷費與原先報價不符的原因" },
  },
  {
    code: "ECA", character: "02", motif: { en: "Star timer", tc: "星砂漏" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "Lead a team within a budget and contribute to the creative design of the exhibition.", tc: "帶領團隊在預算內達成目標，同時參與創作和設計。" },
    third: { en: "Design a theme for the entrance using materials already available", tc: "用現有物料構思入口的視覺主題" },
  },
  {
    code: "CEA", character: "119", motif: { en: "Milestone posters", tc: "日程海報" }, adjective: { en: "Imaginative", tc: "巧思" },
    summary: { en: "Plan the costs, bring people to a decision and invent a different design within the limits.", tc: "從資源和期限入手，協調大家的選擇，再提出有創意的替代設計。" },
    third: { en: "Sketch an exhibition layout that uses fewer prints", tc: "構思一款少用印刷品的展場佈置" },
  },
  {
    code: "ECS", character: "103", motif: { en: "Trip planner", tc: "旅行小隊" }, adjective: { en: "Considerate", tc: "貼心" },
    summary: { en: "Direct a project, manage its finances and help teammates learn how to handle their part.", tc: "統籌項目和經費，協助伙伴掌握程序，一起完成計劃。" },
    third: { en: "Coach a new volunteer through checking receipts", tc: "陪第一次做財務的義工練習核對收據" },
  },
  {
    code: "CES", character: "120", motif: { en: "Welcome bell", tc: "預約小鈴" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "Organise resources, coordinate a team and help new members get comfortable with their tasks.", tc: "先整理資源和分工，協調團隊，也幫助新成員適應工作。" },
    third: { en: "Guide a new member through a first materials request", tc: "帶新組員試填第一份物資申請表" },
  },
];
