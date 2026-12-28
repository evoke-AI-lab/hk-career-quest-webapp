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
    summary: { en: "For a single take, which draws you in first, framing the shot, directing the cast or moving the camera?", tc: "拍一鏡到底的短片時，會想先畫鏡頭、調動演員，還是親手推攝影車？" },
    example: { en: "You plan a one-take video, lead the crew and push the camera trolley yourself.", tc: "你構思了一段一鏡到底的短片，帶領團隊拍攝，還親自推動攝影車。" },
  },
  {
    code: "EAR", character: "87", motif: { en: "Street paint roller", tc: "街頭髹油轆" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "After securing a wall for a campaign, would you pitch the idea, direct the design or test the paint?", tc: "爭取到一面牆做宣傳，最想說服店主、帶隊畫圖，還是拿起油轆試色？" },
    example: { en: "You pitch a street performance, design the backdrop and help paint it before opening night.", tc: "你爭取大家支持街頭演出，設計佈景，趕在首演前跟大家一起髹上顏色。" },
  },
  {
    code: "AEI", character: "55", motif: { en: "Magic opening", tc: "魔術揭幕" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "Would you open a magic act with the reveal or a mystery? How would you test it with a cast?", tc: "魔術開場先揭謎底還是留點懸念，會怎樣跟同伴試出觀眾的反應？" },
    example: { en: "You devise two openings for a show, lead a rehearsal and find out which one catches attention.", tc: "你為表演設計兩個開場，帶領大家綵排，再看看觀眾對哪個較有興趣。" },
  },
  {
    code: "EAI", character: "09", motif: { en: "Clapperboard", tc: "拍板" }, adjective: { en: "Adaptable", tc: "靈活" },
    summary: { en: "To win a test screening, which two trailers would you use to find out what makes people want a ticket?", tc: "要爭取一場試映，會用哪兩個預告片版本，找出觀眾想買票的原因？" },
    example: { en: "You win support for a short film, devise two trailers and test which one draws more interest.", tc: "你為拍攝短片爭取支持，構思兩款預告片，再比較哪款較能吸引觀眾。" },
  },
  {
    code: "AES", character: "56", motif: { en: "Ribbon dance", tc: "舞動絲帶" }, adjective: { en: "Warm-hearted", tc: "暖心" },
    summary: { en: "In a ribbon dance, would you rather shape the finale, lead the rehearsal or cue a newcomer in?", tc: "排一段絲帶舞時，最想設計隊形、帶大家合拍，還是幫新人找到入場的一拍？" },
    example: { en: "You imagine a dance finale, lead the group and help a shy performer find a part they enjoy.", tc: "你編排壓軸舞蹈，帶領大家排練，還幫一位怕羞的隊員選一段喜歡的舞步。" },
  },
  {
    code: "EAS", character: "88", motif: { en: "Costume switch", tc: "百變戲服" }, adjective: { en: "Versatile", tc: "多才" },
    summary: { en: "When casting first-time performers, how would you make room for someone who warms up slowly?", tc: "要召集一班首次上台的朋友，會怎樣分配角色，讓慢熱的人也有機會試演？" },
    example: { en: "You bring performers together for a show and create a welcoming role for each first-time actor.", tc: "你召集演員籌辦一場演出，特別為首次上台的演員度身設計角色。" },
  },
  {
    code: "AEC", character: "20", motif: { en: "Paper pinwheel", tc: "彩紙風車" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "Once you picture the pinwheels lighting up, how would you get the crew to hit the same beat?", tc: "想好風車亮起的一刻後，會怎樣帶全組把音樂和燈光對準同一拍？" },
    example: { en: "You create a stage show, bring a team together and time each lighting cue.", tc: "你構思一場舞台演出，召集人手，仔細編排每次轉換燈光的時間。" },
  },
  {
    code: "EAC", character: "89", motif: { en: "Opening ribbon", tc: "開幕剪綵" }, adjective: { en: "Resourceful", tc: "機智" },
    summary: { en: "With a venue for one hour, how would you lead a memorable opening and still hand it back on time?", tc: "場地只借到一小時，會怎樣帶隊保留開幕亮點，又準時交還場地？" },
    example: { en: "You secure a venue for a pop-up exhibition, shape its theme and organise the opening schedule.", tc: "你借到場地舉辦快閃展覽，構思展覽主題，再編排開幕當日的程序。" },
  },
  // Listener · 傾聽者
  {
    code: "SIR", character: "70", motif: { en: "Hoop helper", tc: "入球練習" }, adjective: { en: "Caring", tc: "貼心" },
    summary: { en: "A teammate says a shot feels awkward. Which moment would you ask them to pinpoint before practising together?", tc: "隊友說投球「不順」，會先請他指出哪一刻，再陪他試甚麼？" },
    example: { en: "You ask a new player which part of a shot feels awkward, then practise that movement together.", tc: "你問新隊員投籃時哪個動作最不順手，再陪對方集中練習這個動作。" },
  },
  {
    code: "ISR", character: "37", motif: { en: "Little pulley", tc: "滑輪吊鈎" }, adjective: { en: "Insightful", tc: "睿智" },
    summary: { en: "A classmate asks why a pulley reverses motion. Which part of a model could they move to find out?", tc: "同學看完滑輪圖仍問「為何方向變了」，會讓他移動哪一件模型去驗證？" },
    example: { en: "You investigate how a pulley works and use a model to show a friend why it helps.", tc: "你研究滑輪的原理，再用模型向朋友示範怎樣用較少的力提起重物。" },
  },
  {
    code: "SIA", character: "03", motif: { en: "Cat headphones", tc: "貓耳聽筒" }, adjective: { en: "Empathetic", tc: "知心" },
    summary: { en: "A classmate loses one line of a foreign-language dialogue. What sketch might help recover its meaning?", tc: "同學聽外語對白總漏掉一句，哪幅小圖能幫他找回意思？" },
    example: { en: "You ask a classmate what makes fractions confusing and draw a comic to explain that part.", tc: "你問同學做分數題時哪一步最難明白，再畫一幅漫畫加以解釋。" },
  },
  {
    code: "ISA", character: "38", motif: { en: "Shadow moon", tc: "月影戲" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "A child thinks a cloud takes a bite out of the Moon. Which story would help them test that idea?", tc: "小朋友說月缺是雲遮住，怎樣用一個故事讓他自己找出解釋？" },
    example: { en: "You find out why the moon changes shape and explain it to children through a shadow play.", tc: "你研究月亮為何有圓有缺，再用皮影戲向小朋友解釋。" },
  },
  {
    code: "SIE", character: "71", motif: { en: "Open door", tc: "迎新大門" }, adjective: { en: "Encouraging", tc: "熱心" },
    summary: { en: "A newcomer sits by the door and leaves early. What would you ask before making a case for change?", tc: "新組員總是坐近門口，很快便離開，怎樣先了解原因再爭取改安排？" },
    example: { en: "You listen to new members, find out why they hesitate to join in and propose a welcome session.", tc: "你聽新會員說出顧慮，了解他們遲遲未參與活動的原因，再提議舉辦迎新日。" },
  },
  {
    code: "ISE", character: "39", motif: { en: "Balance of evidence", tc: "求證天秤" }, adjective: { en: "Inquisitive", tc: "好奇" },
    summary: { en: "A striking poll figure is circulating. How could you trace it and lead others through the check?", tc: "同學轉發一個很驚人的調查數字，怎樣找回原表再帶大家一起核實？" },
    example: { en: "You investigate a rumour, explain the evidence and invite others to run a fact-checking session.", tc: "你查證一則傳聞，向大家解釋理據，再邀請朋友合辦工作坊，示範怎樣核實消息。" },
  },
  {
    code: "SIC", character: "72", motif: { en: "Focus timer", tc: "專注番茄鐘" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "A friend says no time feels right for reading. How could you find a workable stretch together?", tc: "朋友說沒有一段時間能專心，怎樣陪他找出適合閱讀的短時段？" },
    example: { en: "You help a friend trace where their study routine breaks down and make a weekly plan together.", tc: "你陪朋友找出溫習時最容易分心的時段，再一起編排一星期的溫習時間表。" },
  },
  {
    code: "ISC", character: "40", motif: { en: "Arrival time", tc: "到站時間" }, adjective: { en: "Thoughtful", tc: "周到" },
    summary: { en: "Two routes average the same journey time. How could a first-time visitor choose the more reliable one?", tc: "兩條路平均同樣快，怎樣幫初次到訪的人選較少遲到的一條？" },
    example: { en: "You compare travel times and give new students a simple timetable for getting to campus.", tc: "你比較幾條上學路線的車程，替新生編製一份到校時間表。" },
  },
  // Explorer · 探索家
  {
    code: "RIA", character: "21", motif: { en: "Festival lantern", tc: "光影花燈" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "As you move a lantern, do you want to test its position, explain the shadow or compose a pattern?", tc: "調校花燈時，會想先試燈位、追查影子變化，還是設計牆上的圖案？" },
    example: { en: "You try three ways to light a paper lantern and turn the shadows into a moving skyline.", tc: "你試着從三個角度照亮紙燈籠，讓牆上的光影變成一幅會動的維港夜景。" },
  },
  {
    code: "IRA", character: "41", motif: { en: "Sail experiment", tc: "風帆實驗" }, adjective: { en: "Inventive", tc: "奇想" },
    summary: { en: "Why does a model yacht veer to one side, and which sail angle would you show in an animation?", tc: "帆船模型為何總偏向一邊，試過哪個角度才值得畫進動畫？" },
    example: { en: "You explore how a breeze moves a sail, then build a kinetic sculpture for a rooftop garden.", tc: "你研究風怎樣推動船帆，再為天台花園製作一件隨風轉動的雕塑。" },
  },
  {
    code: "RIS", character: "22", motif: { en: "Two-tone basketball", tc: "雙色籃球" }, adjective: { en: "Friendly", tc: "友善" },
    summary: { en: "How would you test two basketballs and leave the choice of grip to a beginner?", tc: "試用兩個籃球時，想怎樣比較手感，再讓初學者自己選擇？" },
    example: { en: "You try two ball sizes with a new player and compare shots to see which feels easier to control.", tc: "你跟新隊員試用一大一小兩個籃球，看看投籃時哪個較易控制。" },
  },
  {
    code: "IRS", character: "42", motif: { en: "Easy-grip zip", tc: "拉鏈小幫手" }, adjective: { en: "Considerate", tc: "貼心" },
    summary: { en: "If a bigger zip pull still sticks, how would you find the exact movement that gives trouble?", tc: "拉鏈扣加大了還是拉不開，會怎樣觀察用家在哪一個動作卡住？" },
    example: { en: "You find out why a friend struggles with a zip and make a pull they can grip more easily.", tc: "你先了解朋友拉拉鏈時有甚麼困難，再動手做一個方便手指勾住的拉環。" },
  },
  {
    code: "RIE", character: "08", motif: { en: "Summit flag", tc: "山峰旗" }, adjective: { en: "Daring", tc: "大膽" },
    summary: { en: "Both model stands hold a flag. Which test would help you make a case for one design?", tc: "兩個模型支架都托得起小旗，會怎樣試出差別，爭取隊友採用其中一款？" },
    example: { en: "You try out a faster way to set up a market stall, time it and persuade the team to give it a go.", tc: "你試用新方法搭建市集攤位，計時比較，再說服隊友採用較快的做法。" },
  },
  {
    code: "IRE", character: "43", motif: { en: "Water meter", tc: "一滴水" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "A water reading jumps. What would you measure before asking the whole school to change its routine?", tc: "水錶讀數忽然升高，先量度甚麼，才值得提議全校改變用水習慣？" },
    example: { en: "You investigate wasted water, build a simple gauge and pitch it to a gardening club.", tc: "你研究淋花時浪費了多少水，自製簡單的水量計，再向園藝學會推介。" },
  },
  {
    code: "RIC", character: "23", motif: { en: "Model racer", tc: "直線小跑車" }, adjective: { en: "Methodical", tc: "細緻" },
    summary: { en: "A model car drifts left. What would you adjust first and record so someone else could repeat the run?", tc: "模型車向左偏，會先調哪一件零件，又會留下甚麼紀錄讓別人重試？" },
    example: { en: "You adjust a model car one part at a time and record which change keeps it running straight.", tc: "你逐一調校模型車的零件，記下怎樣調校才能令車子沿直線行駛。" },
  },
  {
    code: "IRC", character: "17", motif: { en: "Bubble flask", tc: "實驗瓶" }, adjective: { en: "Experimental", tc: "實驗" },
    summary: { en: "Bubbles last longer on one surface. What would make a second trial a fair comparison?", tc: "泡泡在兩款表面上停留的時間不同，怎樣做第二次才算公平比較？" },
    example: { en: "You test paper bridge designs and build each one to the same dimensions for a fair comparison.", tc: "你製作幾款大小相同的紙橋模型，比較哪一款能承受較大的重量。" },
  },
  // Guide · 領航者
  {
    code: "SER", character: "73", motif: { en: "Flying disc", tc: "接力飛碟" }, adjective: { en: "Energetic", tc: "活力" },
    summary: { en: "One player never gets the disc. How would you organise the next round to create more chances to receive it?", tc: "一場飛碟賽有人整節沒有接到碟，怎樣改下一輪練習才有更多接手機會？" },
    example: { en: "You notice who hasn’t had a turn, gather a few teammates and start a passing drill.", tc: "你留意到有隊員一直沒有機會接球，便找來幾位隊友，一起練習傳球。" },
  },
  {
    code: "ESR", character: "90", motif: { en: "Shore patrol", tc: "海灘清潔" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "When two groups host a shore cleanup, how could a first-time volunteer find a task to share?", tc: "兩個團體合辦海岸清潔，怎樣讓第一次來的義工找到可以一起做的工作？" },
    example: { en: "You get two clubs to join forces for a beach clean-up and collect rubbish alongside them.", tc: "你促成兩個學會合辦海灘清潔活動，當日也跟大家一起在沙灘撿垃圾。" },
  },
  {
    code: "SEI", character: "74", motif: { en: "Peas together", tc: "並肩小豆" }, adjective: { en: "Attentive", tc: "知心" },
    summary: { en: "A member stays but never joins in. How could you invite their view and explore the reason together?", tc: "小組有人坐足全程卻沒有參與，會怎樣邀請他說出困難，再帶全組找原因？" },
    example: { en: "You ask who feels left out, bring the group together and investigate what stops people joining in.", tc: "你主動問候感到被冷落的組員，再跟大家一起找出他們難以投入活動的原因。" },
  },
  {
    code: "ESI", character: "91", motif: { en: "Mentor match", tc: "師友紅線" }, adjective: { en: "Perceptive", tc: "敏銳" },
    summary: { en: "A mentor and learner both want progress. Do they mean demonstrations, feedback or conversation?", tc: "師友配對雙方都說想進步，怎樣知道他們期待的是示範、回饋還是交流？" },
    example: { en: "You bring a mentor and a learner together, then find out what makes the pairing work.", tc: "你為導師和學員牽線，再了解這對拍檔合作愉快的原因。" },
  },
  {
    code: "SEA", character: "16", motif: { en: "Star megaphone", tc: "星星喇叭" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "Some visitors would rather skip introductions. How could you get a group talking through street details?", tc: "迎新團有人不想逐一自我介紹，怎樣帶大家用街景打開話題？" },
    example: { en: "You welcome new members, rally the team and invent a game to help everyone learn each other’s names.", tc: "為了歡迎新隊員，你帶領大家設計一個遊戲，幫助大家記住彼此的名字。" },
  },
  {
    code: "ESA", character: "92", motif: { en: "Neighbourhood mural", tc: "鄰里壁畫" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "With just one wall, how could families find space for distinct neighbourhood stories?", tc: "社區壁畫只剩一幅牆，怎樣讓不同家庭都找到可以畫進去的故事？" },
    example: { en: "You bring neighbours together for a festival and help each family add a scene to a mural.", tc: "你號召街坊合辦節慶活動，協助每戶人家在壁畫上添一幅生活小景。" },
  },
  {
    code: "SEC", character: "75", motif: { en: "Community soup", tc: "街坊湯煲" }, adjective: { en: "Considerate", tc: "細心" },
    summary: { en: "How could guests’ arrival needs shape the first volunteer rota at a community meal?", tc: "社區飯堂來客時間各有不同，怎樣聽清需要再排出第一張義工更表？" },
    example: { en: "You find volunteers for a community kitchen and arrange shifts that fit their availability.", tc: "你為社區廚房招募義工，再按各人方便的時間編排當值表。" },
  },
  {
    code: "ESC", character: "93", motif: { en: "Reading pair", tc: "共讀小隊" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "How could a reading scheme for students and older neighbours make a second meeting possible?", tc: "為長者和學生招募共讀伙伴，哪個安排能令第二次見面也成事？" },
    example: { en: "You recruit reading partners for children and match their weekly schedules.", tc: "你招募義工陪小朋友閱讀，按雙方每星期方便的時間配對。" },
  },
  // Dreamer · 夢想家
  {
    code: "AIR", character: "57", motif: { en: "Undersea city", tc: "深海小城" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "How could light lead a player into an underwater city with no signs?", tc: "海底城市沒有路牌，哪種光影可以讓玩家自己找到入口？" },
    example: { en: "You imagine a city under the sea, research how light travels in water and build a glowing model.", tc: "你構思一座海底城市，研究光在水中怎樣傳播，再製作一個會發光的模型。" },
  },
  {
    code: "IAR", character: "44", motif: { en: "Gecko grip", tc: "壁虎吸盤" }, adjective: { en: "Nature-loving", tc: "自然" },
    summary: { en: "Which feature of a gecko’s foot could inspire a grip for a draggable control?", tc: "壁虎腳掌的紋理有甚麼作用，哪部分值得借來設計一個可拖動的按鈕？" },
    example: { en: "You study how geckos grip a wall and sketch a new shoe sole before making a model.", tc: "你研究壁虎怎樣爬牆，從中構思鞋底的新坑紋，再製作模型。" },
  },
  {
    code: "AIS", character: "14", motif: { en: "Moon rabbit", tc: "月兔" }, adjective: { en: "Playful", tc: "童心" },
    summary: { en: "Which real animal clue could a young reader uncover inside a moon-rabbit mystery?", tc: "月兔故事要藏一條真實的動物線索，怎樣讓小讀者自己發現？" },
    example: { en: "You invent a mystery about a lost animal, check its habits and lead children through the clues.", tc: "你構思一個小動物失蹤的故事，查清楚牠的習性，再帶小朋友循線索解謎。" },
  },
  {
    code: "IAS", character: "05", motif: { en: "Vintage camera", tc: "舊相機" }, adjective: { en: "Nostalgic", tc: "懷舊" },
    summary: { en: "When an old pier photo and a resident’s memory disagree, how would you map the walk for a newcomer?", tc: "一張舊碼頭照片和街坊的記憶不一致，怎樣畫出一條讓新街坊看得懂的路線？" },
    example: { en: "You investigate why old street names changed and share an illustrated map with new neighbours.", tc: "你翻查資料，找出舊街改名的原因，再畫一幅地圖跟新街坊分享。" },
  },
  {
    code: "AIE", character: "58", motif: { en: "Tram adventure", tc: "電車遊戲" }, adjective: { en: "Bold", tc: "大膽" },
    summary: { en: "Which historical street detail could change a player’s choice in a time-travelling tram pitch?", tc: "時空電車冒險要向製作人推介，哪項舊街景考證會改變玩家的選擇？" },
    example: { en: "You imagine a game set in old Hong Kong, research the streets and pitch the story to a studio.", tc: "你構思一款以昔日香港為背景的遊戲，翻查舊相片，考證當年的街道面貌，再向遊戲製作公司推介故事。" },
  },
  {
    code: "IAE", character: "45", motif: { en: "Midnight radio", tc: "夜話咪高峰" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "Two callers tell different stories about a market move. How would you check them and pitch an opening?", tc: "深夜電台收到兩個版本的街市搬遷故事，怎樣查證再爭取播出？" },
    example: { en: "You investigate an urban legend, devise a podcast and pitch the first episode to a producer.", tc: "你查證一個都市傳說，構思網上電台節目，再向監製推介第一集的內容。" },
  },
  {
    code: "AIC", character: "59", motif: { en: "Time orbit", tc: "時光星環" }, adjective: { en: "Meticulous", tc: "縝密" },
    summary: { en: "A letter arrives from the future. What can the hero know in each chapter?", tc: "主角收到一封來自未來的信，怎樣確保每一章只透露他當時知道的事？" },
    example: { en: "You invent a time-travel story, research the period and build a timeline to keep the plot consistent.", tc: "你構思一個穿梭時空的故事，翻查史料，列出大事年表，令情節前後呼應。" },
  },
  {
    code: "IAC", character: "46", motif: { en: "Birdsong", tc: "鳥鳴記號" }, adjective: { en: "Observant", tc: "細膩" },
    summary: { en: "How would you turn similar bird calls into marks someone else could read and compare?", tc: "公園的鳥鳴聽起來很相似，怎樣把節奏畫成別人也看得懂的記號？" },
    example: { en: "You look for patterns in birdsong and invent a set of symbols to catalogue each call.", tc: "你細聽雀鳥的叫聲，找出當中的規律，再設計一套符號，方便分類記錄。" },
  },
  // Pioneer · 開拓者
  {
    code: "REI", character: "24", motif: { en: "Trail compass", tc: "指南針" }, adjective: { en: "Practical", tc: "實戰" },
    summary: { en: "Both sites look sunny. What field notes could persuade a team to trial one of them?", tc: "兩個場地都說日照充足，會帶甚麼現場紀錄去說服團隊選其中一個？" },
    example: { en: "You test two routes for a charity walk and persuade the organisers to try the smoother one.", tc: "你親身試走兩條慈善步行路線，再向主辦機構推薦較易走的一條。" },
  },
  {
    code: "ERI", character: "94", motif: { en: "Wheel test", tc: "車輪測試" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "How would you organise a wheel trial to persuade a team to build an easier-running model cart?", tc: "要說服組員試造一架更易推的模型車，會怎樣分工比較車輪？" },
    example: { en: "You lead a team building a cart and test which wheel size makes it easiest to push.", tc: "你帶領組員製作手推車，再試用不同大小的車輪，看看哪款推起來最省力。" },
  },
  {
    code: "REA", character: "15", motif: { en: "Whale parade", tc: "鯨魚花車" }, adjective: { en: "Inventive", tc: "百變" },
    summary: { en: "Which cardboard details would help a crew turn a whale model into a parade centrepiece?", tc: "巡遊的鯨魚模型如何由幾塊紙板變成一件全隊都想展示的作品？" },
    example: { en: "You assemble a festival float and lead the team in giving it the look of a giant sea creature.", tc: "你動手組裝巡遊花車，帶領隊員將花車裝飾成一條巨鯨。" },
  },
  {
    code: "ERA", character: "95", motif: { en: "Koi parade", tc: "飛躍錦鯉" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "How could ten makers turn separate paper scales into one koi while leaving room for individual flourishes?", tc: "巡遊要把十個人的紙鱗拼成一尾錦鯉，哪些地方要一起定，哪些可以自由發揮？" },
    example: { en: "You organise a team to build a parade float and give it the shape of a leaping carp.", tc: "你召集同伴製作巡遊花車，將車身設計成一條躍出水面的鯉魚。" },
  },
  {
    code: "RES", character: "25", motif: { en: "Bike repair", tc: "單車維修" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "A queue forms at the cycle stall. What small task could you demonstrate so the next rider can help?", tc: "單車義修站前排了長龍，先示範哪一件小事，能讓下一位也幫得上忙？" },
    example: { en: "You set up a bicycle repair station and recruit volunteers to help first-time riders.", tc: "你設立單車維修站，招募義工協助剛學會踏單車的人。" },
  },
  {
    code: "ERS", character: "96", motif: { en: "First stir-fry", tc: "一鑊上菜" }, adjective: { en: "Upbeat", tc: "熱情" },
    summary: { en: "In a first cooking workshop, which step could a newcomer take over after just one demonstration?", tc: "辦第一堂小炒體驗，怎樣示範一次後，把下一個步驟真的交給新手？" },
    example: { en: "You start a cooking group, prepare the first meal and show new members a few basic techniques.", tc: "你發起成立烹飪小組，親手煮第一餐，向新組員示範幾項基本技巧。" },
  },
  {
    code: "REC", character: "26", motif: { en: "Market stall", tc: "市集小檔" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "How would you lay out one folding table so orders, payments and collections do not get in each other’s way?", tc: "開市前只有一張摺枱，貨品、收款和交收怎樣排才不會互相阻擋？" },
    example: { en: "You build a pop-up stall and put a team in charge of opening it on time each day.", tc: "你搭好市集攤位，再編排當值表，確保每天準時開檔。" },
  },
  {
    code: "ERC", character: "13", motif: { en: "Rooftop garden", tc: "天台花園" }, adjective: { en: "Steady", tc: "穩健" },
    summary: { en: "Once the roof garden’s first planter is ready, how could you keep care going through the holidays?", tc: "天台花園第一個種植箱做好後，怎樣安排假期仍有人接手照料？" },
    example: { en: "You take charge of a rooftop garden, build the planters and draw up a watering rota.", tc: "你負責天台花園計劃，動手製作花槽，再編排輪流淋花的時間表。" },
  },
  // Thinker · 思考者
  {
    code: "ICR", character: "47", motif: { en: "Clockwork clue", tc: "齒輪追蹤" }, adjective: { en: "Experimental", tc: "實驗" },
    summary: { en: "A timer occasionally skips a second. Which log entry would you start from to reproduce it?", tc: "計時器偶爾跳過一秒，從哪一條紀錄開始，才可以親手重現那一刻？" },
    example: { en: "You trace a strange noise through a maintenance log and test the suspected part on a model.", tc: "你翻查維修紀錄，推斷怪聲來自哪個零件，再用模型測試。" },
  },
  {
    code: "CIR", character: "104", motif: { en: "Growth ruler", tc: "量高度" }, adjective: { en: "Methodical", tc: "嚴謹" },
    summary: { en: "A measurement jumps off the chart. Which record would prompt you to take a second reading yourself?", tc: "量度表突然多了一個特別高的數字，翻查哪一欄後會想親手再量？" },
    example: { en: "You sort a month of plant measurements, spot unusual growth and check the plants with a ruler.", tc: "你整理過去一個月的植物生長紀錄，發現其中一株長得特別快，便拿尺再量一次。" },
  },
  {
    code: "ICA", character: "48", motif: { en: "Time capsule", tc: "海旁舊照" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "A ticket in a time capsule has no year. Which two details would help you place it on a visual timeline?", tc: "時間囊裏的車票沒有年份，靠哪兩個細節可以把它放進一幅年代圖？" },
    example: { en: "You date a collection of old photographs and draw a timeline of the changing waterfront.", tc: "你考證一批舊相片的拍攝年份，再按年代繪出海旁的變遷。" },
  },
  {
    code: "CIA", character: "12", motif: { en: "Abacus", tc: "彩珠算盤" }, adjective: { en: "Visual", tc: "圖像" },
    summary: { en: "Once the scoring log is in order, which minute of a comeback deserves a graphic?", tc: "把一場反勝比賽的得分逐項排好，哪一分鐘最值得畫成一幅圖？" },
    example: { en: "You catalogue a season’s results, identify turning points and illustrate them in a match poster.", tc: "你整理整季賽果，找出扭轉形勢的幾場比賽，再把精彩一刻畫成海報。" },
  },
  {
    code: "ICS", character: "49", motif: { en: "Found violin", tc: "尋回小提琴" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "Two people describe the same lost violin case. How could a record help identify it discreetly?", tc: "兩個人都說遺下了同款琴盒，哪項紀錄能幫失主認領，又不用公開私人物品？" },
    example: { en: "You compare the lost-property records and help a passenger find a missing instrument.", tc: "你核對失物登記冊上的資料，幫乘客尋回遺失的樂器。" },
  },
  {
    code: "CIS", character: "105", motif: { en: "Friendly eraser", tc: "擦走錯處" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "Ten exercises have the same error mark. Do they come from the same misunderstanding?", tc: "錯題簿有十個相同的錯號，它們背後是同一個疑問嗎？" },
    example: { en: "You sort practice results by topic, identify a tricky step and help a friend work through it.", tc: "你按課題整理練習成績，找出朋友經常出錯的地方，再陪對方一起解題。" },
  },
  {
    code: "ICE", character: "50", motif: { en: "Paper trail", tc: "單據線索" }, adjective: { en: "Perceptive", tc: "敏銳" },
    summary: { en: "A delivery bill rises. Which records would you trace before proposing a different dispatch plan?", tc: "運費總額突然上升，會追查哪幾張單據，再向小組提出另一個送貨安排？" },
    example: { en: "You trace a rise in printing costs through invoices and convince the group to change the order.", tc: "你逐張核對發票，找出印刷費上升的原因，再說服組員調整訂單。" },
  },
  {
    code: "CIE", character: "106", motif: { en: "Box office", tc: "票房時段" }, adjective: { en: "Strategic", tc: "策略" },
    summary: { en: "Which part of the box office log would justify opening another window during the busiest hour?", tc: "售票處最忙的一小時，哪段紀錄能支持增開一個櫃位？" },
    example: { en: "You organise ticket sales by time, find the busiest hour and make a case for opening another counter.", tc: "你按時段整理售票紀錄，找出最繁忙的一小時，再建議在該時段加開售票櫃位。" },
  },
  // Champion · 鼓舞者
  {
    code: "ASR", character: "01", motif: { en: "Lion dance", tc: "醒獅" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "To make a lion look curious, which prop detail would you rework with the performer?", tc: "醒獅探頭那一刻想表達好奇，會跟舞者一起改哪件道具？" },
    example: { en: "You write a short play about a newcomer’s first day and make the props with the cast.", tc: "你把新同學開學第一天的心情寫成短劇，再跟演員一起製作道具。" },
  },
  {
    code: "SAR", character: "76", motif: { en: "Friendly mask", tc: "小狐狸面具" }, adjective: { en: "Warm-hearted", tc: "暖心" },
    summary: { en: "A friend wants to act without showing their face. Which mask or shadow puppet could you make together?", tc: "同伴想演故事卻不想露面，會一起做哪款面具或影偶讓他選？" },
    example: { en: "You help a nervous performer invent a character and make a mask together for the first rehearsal.", tc: "你陪一位緊張的演員構思角色，再一起製作首次綵排用的面具。" },
  },
  {
    code: "ASI", character: "60", motif: { en: "Comic memories", tc: "舊街漫畫" }, adjective: { en: "Nostalgic", tc: "懷舊" },
    summary: { en: "When two relatives remember different endings, which comic panel would you ask about again?", tc: "把家人的回憶畫成漫畫，兩個人記得不同結局時，哪個畫面值得再問？" },
    example: { en: "You turn a grandparent’s memory into a comic and check old maps to redraw the street accurately.", tc: "你把祖父母的兒時回憶畫成漫畫，翻查舊地圖，畫出當年街道的面貌。" },
  },
  {
    code: "SAI", character: "77", motif: { en: "First crayon", tc: "第一支蠟筆" }, adjective: { en: "Empathetic", tc: "知心" },
    summary: { en: "A child colours the sky black. What opening question would leave room for their own story?", tc: "小朋友把天空塗黑，怎樣開口才可以聽見他自己的故事？" },
    example: { en: "You help a child draw a story about starting school and explore which parts worry them most.", tc: "你陪小朋友畫出開學第一天的情景，從中了解他最擔心甚麼。" },
  },
  {
    code: "ASE", character: "61", motif: { en: "Singalong", tc: "合唱結他" }, adjective: { en: "Spirited", tc: "熱血" },
    summary: { en: "A friend wants company singing but no solo. How could the chorus invite the room to join?", tc: "朋友想有人陪唱但不想獨唱，怎樣改副歌令全場一起接上？" },
    example: { en: "You write a song for a friend and draw a crowd into singing the chorus together.", tc: "你寫了一首歌送給朋友，演出時還帶動全場一起唱副歌。" },
  },
  {
    code: "SAE", character: "78", motif: { en: "Sunshine cheer", tc: "太陽打氣隊" }, adjective: { en: "Upbeat", tc: "陽光" },
    summary: { en: "A quiet member offers a sun sketch. How could the group hear the idea in the artist’s chosen way?", tc: "安靜的組員交來一幅太陽草圖，怎樣讓全組聽見他的想法，又由他決定怎樣介紹？" },
    example: { en: "You encourage a quiet group to invent a team chant and lead everyone in their first try.", tc: "你鼓勵平日較少說話的隊員創作打氣口號，再帶頭喊出第一句。" },
  },
  {
    code: "ASC", character: "62", motif: { en: "Memory tape", tc: "街坊錄音帶" }, adjective: { en: "Expressive", tc: "細膩" },
    summary: { en: "A neighbour wants the story shared but not their voice. How could the edit respect both wishes?", tc: "街坊錄下了一段珍貴回憶卻不想公開聲音，故事可以怎樣流傳？" },
    example: { en: "You turn neighbours’ memories into an audio walk and arrange the clips in walking order.", tc: "你把街坊的回憶製作成語音導賞，按沿途景點的先後次序編排錄音片段。" },
  },
  {
    code: "SAC", character: "79", motif: { en: "Growth journal", tc: "成長日記" }, adjective: { en: "Gentle", tc: "溫柔" },
    summary: { en: "Which two unfinished pieces would let a classmate see a change in their own sketchbook?", tc: "要替同學做一本成長畫冊，哪兩張未完成的作品最能讓他自己看出進步？" },
    example: { en: "You help a friend make a colourful progress journal and add a page for each small achievement.", tc: "你陪朋友設計一本色彩繽紛的成長日誌，每有一點進步就添上一頁。" },
  },
  // Ally · 同行者
  {
    code: "RSI", character: "27", motif: { en: "Paddle rhythm", tc: "划艇拍子" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "After three paddle demos a beginner is still half a beat late. Would you change the cue or where you stand?", tc: "划槳示範做了三次，新人仍慢半拍，會先換口令還是換示範位置？" },
    example: { en: "You paddle alongside a beginner and compare two strokes to see which helps them keep pace.", tc: "你陪初學者划艇，試試兩種划槳方法，看哪種較容易跟上節奏。" },
  },
  {
    code: "SRI", character: "80", motif: { en: "Balcony herbs", tc: "露台香草" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "A friend’s herbs lean to one side. What would you look at together before moving a pot?", tc: "朋友種的香草總是向一邊長，先陪他觀察甚麼，再一起試哪個位置？" },
    example: { en: "You help a neighbour tend a balcony garden and try different spots to see where the herbs grow best.", tc: "你幫街坊打理露台的小花園，在不同位置試種香草，看看哪裏長得最好。" },
  },
  {
    code: "RSA", character: "28", motif: { en: "Dragon puppet", tc: "小龍手偶" }, adjective: { en: "Playful", tc: "童心" },
    summary: { en: "When children take over a dragon puppet, which move could let them change the story?", tc: "舞龍道具交給小朋友試玩，哪個動作可以讓他們改寫故事？" },
    example: { en: "You build a simple puppet with a child and help them invent its walk.", tc: "你跟小朋友一起做手偶，再請小朋友想想它走起路來是甚麼模樣。" },
  },
  {
    code: "SRA", character: "10", motif: { en: "Patched pack", tc: "補丁背囊" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "Which memory would the owner keep visible on a worn backpack, and how could a patch frame it?", tc: "物主最想留住舊背囊哪個回憶，補丁可以怎樣繞開它？" },
    example: { en: "You help a friend mend a torn backpack and turn the patch into a picture of their favourite animal.", tc: "你幫朋友修補背囊，在補過的地方繡上對方最喜歡的動物。" },
  },
  {
    code: "RSE", character: "19", motif: { en: "Rhythm drum", tc: "節拍鼓" }, adjective: { en: "Energetic", tc: "活力" },
    summary: { en: "How could a new drummer take the lead for one bar without losing the group?", tc: "敲鼓帶隊時，怎樣讓剛加入的人也有機會帶大家起拍？" },
    example: { en: "You demonstrate a dance step, then get the whole group to join in.", tc: "你示範一個舞步，帶動全組跟着節拍一起跳。" },
  },
  {
    code: "SRE", character: "81", motif: { en: "Garden crew", tc: "花園小隊" }, adjective: { en: "Enthusiastic", tc: "熱心" },
    summary: { en: "A neighbour worries a garden session is too long. Which part could you try together before inviting helpers?", tc: "街坊想參加花園活動卻擔心做不完，會先跟他試哪一小段，再招募誰一起做？" },
    example: { en: "You join a neighbour clearing a shared garden and invite others to help replant it.", tc: "你跟街坊一起清理屋苑花園，再邀請其他居民一同種花。" },
  },
  {
    code: "RSC", character: "29", motif: { en: "Bedroll", tc: "捲起睡袋" }, adjective: { en: "Dependable", tc: "可靠" },
    summary: { en: "A camper is packing a bedroll for the first time. Which step needs a demo and which could a small card cover?", tc: "營友第一次收睡袋，哪個步驟值得示範，哪個可以靠一張小卡自己完成？" },
    example: { en: "You show a newcomer how to pack the camping gear and make a checklist for their next trip.", tc: "你示範怎樣收拾露營用品，再跟首次露營的朋友列出下次出發前要帶的物品。" },
  },
  {
    code: "SRC", character: "82", motif: { en: "Racket keeper", tc: "球拍收納" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "A new player cannot return a racket to its spot. What cue would let them do it alone next time?", tc: "新隊員還拍時找不到位置，哪個標記可以讓他下次自己完成？" },
    example: { en: "You help a new teammate pack the sports kit and mark where each piece belongs.", tc: "你幫新隊員收拾體育用品，逐一貼上標籤，註明存放位置。" },
  },
  // Challenger · 挑戰者
  {
    code: "IER", character: "51", motif: { en: "Queue switch", tc: "改道小高手" }, adjective: { en: "Practical", tc: "實幹" },
    summary: { en: "A market entrance is clogged. Which pause would you investigate before pitching a different layout?", tc: "街市入口排長龍，先找出哪一個停頓，才值得提議搬動攤位？" },
    example: { en: "You study where queues form, win support for a new layout and move the stalls to test it.", tc: "你觀察哪裏最容易排長龍，說服大家更改攤位佈局，再搬動攤位試試效果。" },
  },
  {
    code: "EIR", character: "97", motif: { en: "Waste-free lunch", tc: "惜食餐盤" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "Which part of lunch waste would you measure before asking the canteen to trial a different serving tool?", tc: "想推動午餐減廢，先量度哪個環節，才值得換一款盛載工具試試？" },
    example: { en: "You propose cutting waste at lunch, measure what gets thrown away and try a new serving tray.", tc: "你提議減少午膳廚餘，量度每天倒掉的食物有多重，再試用新款餐盤。" },
  },
  {
    code: "IEA", character: "11", motif: { en: "Lightning puzzle", tc: "閃電拼圖" }, adjective: { en: "Inventive", tc: "破格" },
    summary: { en: "Which line on a storm chart is easiest to misread, and how would you persuade the team to open differently?", tc: "一幅雷暴圖最容易令人誤讀哪條線，怎樣說服團隊換一個開場？" },
    example: { en: "You find out what visitors overlook and pitch an exhibition that begins with a mystery.", tc: "你找出參觀者最容易忽略的細節，提議用它來設一道謎題，為展覽揭開序幕。" },
  },
  {
    code: "EIA", character: "98", motif: { en: "Twist ending", tc: "另一個結局" }, adjective: { en: "Bold", tc: "大膽" },
    summary: { en: "Which audience reaction could win a chance to shoot a different ending?", tc: "想爭取拍攝另一個結局，哪種觀眾反應最值得化成改稿理由？" },
    example: { en: "You challenge a campaign idea, compare audience reactions and devise a different ending for the advert.", tc: "你對原來的宣傳構思有疑問，於是比較觀眾的反應，為廣告設計另一個結局。" },
  },
  {
    code: "IES", character: "52", motif: { en: "Buddy link", tc: "結伴同行" }, adjective: { en: "Caring", tc: "暖心" },
    summary: { en: "When newcomers miss the second meeting, what would tell you whether a buddy would help?", tc: "新會員第二次便沒有出現，先問甚麼，才能判斷配對同伴有沒有幫助？" },
    example: { en: "You study why beginners leave a club and persuade the committee to set up a buddy scheme.", tc: "你了解新會員退會的原因，說服幹事會推行新舊會員結伴計劃。" },
  },
  {
    code: "EIS", character: "99", motif: { en: "Late-night lamp", tc: "夜讀小燈" }, adjective: { en: "Passionate", tc: "熱血" },
    summary: { en: "When asking for night-shift training, how could you tell whether people need longer hours or live help?", tc: "想替夜班同事爭取培訓，怎樣知道他們需要延長開放時間還是有人答疑？" },
    example: { en: "You make the case for longer library hours, investigate demand and listen to students who study late.", tc: "為了爭取延長圖書館開放時間，你調查使用情況，訪問晚上留館溫習的同學。" },
  },
  {
    code: "IEC", character: "53", motif: { en: "Venue selector", tc: "場地選址" }, adjective: { en: "Analytical", tc: "理性" },
    summary: { en: "Two venues charge the same rent. Which hidden cost could change the group’s recommendation?", tc: "兩個場地租金相同，哪一筆隱藏成本足以改變整組的選擇？" },
    example: { en: "You compare three venues, recommend one and back your case with an itemised budget.", tc: "你比較三個場地，向組員推薦其中一個，再逐項列出預算，說明選擇的理由。" },
  },
  {
    code: "EIC", character: "100", motif: { en: "Fare check", tc: "精算車費" }, adjective: { en: "Resourceful", tc: "精明" },
    summary: { en: "Which condition could change your recommendation for a travel pass even if its headline fare looks cheapest?", tc: "要向同學推介交通月票，哪一條使用限制會令原本最便宜的方案落選？" },
    example: { en: "You propose a cheaper travel plan and compare every fare in a spreadsheet to support your pitch.", tc: "你提議改走一條車費較低的路線，用電子試算表逐程比較車費，說明可以節省多少。" },
  },
  // Inventor · 發明家
  {
    code: "RAI", character: "04", motif: { en: "Paper crane", tc: "紙鶴" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "Turning a paper crane into a pendant, which fold would you test to keep the curve of its wing?", tc: "紙鶴改用金屬片，會先試哪一道摺線，怎樣保留翅尖的弧度？" },
    example: { en: "You fold the same pattern in different papers to find out which holds its shape best.", tc: "你用幾種紙摺出同款紙鶴，看看用哪種紙最不易變形。" },
  },
  {
    code: "ARI", character: "63", motif: { en: "Folding stool", tc: "交叉摺櫈" }, adjective: { en: "Imaginative", tc: "巧思" },
    summary: { en: "Which crease in an origami-style stool would you explore with two scale models?", tc: "一張像摺紙的凳子，哪道摺痕最值得用兩個小模型比較？" },
    example: { en: "You sketch a folding stool and make two models to see which shape is more stable.", tc: "你畫好摺櫈的草圖，親手做兩個模型，比較哪款設計較穩固。" },
  },
  {
    code: "RAS", character: "30", motif: { en: "Cotton reel", tc: "針線魔法" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "Which detail of a shirt-turned-tote would you leave for a first-time stitcher to make?", tc: "把舊恤衫改成袋，哪個細節適合留給第一次縫紉的朋友親手做？" },
    example: { en: "You turn a friend’s worn shirt into a bag and teach them your favourite stitch.", tc: "你把朋友的舊恤衫改成布袋，再教對方你最喜歡的針法。" },
  },
  {
    code: "ARS", character: "64", motif: { en: "Easy handle", tc: "彩虹手柄" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "How might a sculpted handle keep its outline and still feel comfortable in a friend’s hand?", tc: "一隻造型特別的杯耳，怎樣改才讓朋友拿得舒服又保留原來的輪廓？" },
    example: { en: "You design a colourful handle and make it with someone who finds small grips hard to hold.", tc: "朋友覺得原來的手柄太幼，難以握穩。你設計了一款彩色手柄，跟朋友一起動手製作。" },
  },
  {
    code: "RAE", character: "31", motif: { en: "Handmade stamp", tc: "印花章" }, adjective: { en: "Adventurous", tc: "大膽" },
    summary: { en: "How would you turn a hand-stamped wrapper into a bouquet sample a shop might trial?", tc: "手印花紋變成花束包裝，怎樣用一個實物樣辦爭取花店試賣？" },
    example: { en: "You make a set of patterned stamps and invite a local shop to try them on its packaging.", tc: "你親手刻了一套印章，邀請附近的小店試用，在包裝紙上印出圖案。" },
  },
  {
    code: "ARE", character: "65", motif: { en: "Team jersey", tc: "隊衫新款" }, adjective: { en: "Trendsetting", tc: "潮流" },
    summary: { en: "Once a jersey is moving, which part of the artwork still tells the crowd whose team it is?", tc: "球衣圖案在紙上很突出，穿上跑動時，哪一筆仍能代表球隊？" },
    example: { en: "You design a team shirt, print the first sample and persuade the squad to wear it.", tc: "你設計隊衫，親手印製樣辦，拿給隊員試穿，爭取大家採用你的設計。" },
  },
  {
    code: "RAC", character: "32", motif: { en: "Stacked pottery", tc: "陶杯小塔" }, adjective: { en: "Precise", tc: "精準" },
    summary: { en: "How could a stack of hand-painted cups have different waves but one continuous horizon?", tc: "一套手繪杯疊起來，怎樣讓每隻的浪花不同，海平線卻連得上？" },
    example: { en: "You craft a set of ceramic cups, each with its own colour but the same carefully measured rim.", tc: "你做了一套不同顏色的陶杯，逐一量度杯口，確保大小一致。" },
  },
  {
    code: "ARC", character: "66", motif: { en: "Paper pattern", tc: "剪裁紙樣" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "Which marks would let you cut the same asymmetric pocket curve twice?", tc: "一個不對稱的袋口，紙樣要留下哪些記號，下次才剪得出同一條弧線？" },
    example: { en: "You sketch a bag, cut out the fabric and mark each piece so the pattern can be used again.", tc: "你設計布袋，按紙樣裁好布料，逐塊做記號，方便日後照樣再做。" },
  },
  // Guardian · 守護者
  {
    code: "SCR", character: "83", motif: { en: "Care bundle", tc: "愛心包袱" }, adjective: { en: "Practical", tc: "務實" },
    summary: { en: "What belongs in a residence welcome kit if it must answer what newcomers need on their first night?", tc: "宿舍迎新包要裝哪些東西，才回應到新生第一晚真正用得上的需要？" },
    example: { en: "You ask what each family needs, check the list and pack their supplies by hand.", tc: "你了解各個家庭的需要，按清單核對物資，再親手逐份包好。" },
  },
  {
    code: "CSR", character: "107", motif: { en: "Tripod setup", tc: "搭好腳架" }, adjective: { en: "Hands-on", tc: "主動" },
    summary: { en: "After an inventory check, how could a first-time tripod borrower test the setup before leaving?", tc: "三腳架借出前除了點算配件，怎樣讓第一次借用的人親手確認懂得安裝？" },
    example: { en: "You organise a lending list, help members find their equipment and set it up with them.", tc: "你整理器材借用紀錄，協助會員找齊所需器材，再一起安裝。" },
  },
  {
    code: "SCI", character: "84", motif: { en: "Paperclip keeper", tc: "夾好表格" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "A classmate says an application is in. Which confirmation could you check together to find where it stalled?", tc: "同學說已經遞交申請，哪一個確認步驟可以一起核對，看看卡在何處？" },
    example: { en: "You help new students keep track of forms and investigate which steps often cause delays.", tc: "你協助新生整理入學表格，了解哪個申請步驟最容易引致延誤。" },
  },
  {
    code: "CSI", character: "108", motif: { en: "Book finder", tc: "預約書蟲" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "A reserved book has yet to reach its reader. Which timestamp could reveal where it stopped?", tc: "讀者等候預約的書，先查哪個時間紀錄，才知道書在哪一步停下來？" },
    example: { en: "You keep track of reading requests, help readers find books and investigate the longest waits.", tc: "你整理圖書預約紀錄，協助讀者找書，再了解為甚麼有些書的輪候時間特別長。" },
  },
  {
    code: "SCA", character: "85", motif: { en: "Step-free path", tc: "無障礙路線" }, adjective: { en: "Thoughtful", tc: "體貼" },
    summary: { en: "A visitor wants to avoid stairs. How could a campus map make the lift route easy to follow?", tc: "訪客想避開樓梯，怎樣把升降機的位置畫成一張易跟的校園路線圖？" },
    example: { en: "You help visitors find accessible routes and turn the directions into a simple picture guide.", tc: "你替訪客找出無障礙路線，再畫一張地圖，標明沿途的指示牌。" },
  },
  {
    code: "CSA", character: "18", motif: { en: "Pop-up guide", tc: "立體小書" }, adjective: { en: "Inventive", tc: "創意" },
    summary: { en: "A newcomer needs three desks to check in. Which turn most needs a small picture?", tc: "新生報到要走三個櫃位，哪一個轉角最值得加一幅小圖？" },
    example: { en: "You sort the welcome information for new students and draw a friendly map of their first day.", tc: "你整理新生入學資料，繪製校園地圖，標明開學當日的集合地點和路線。" },
  },
  {
    code: "SCE", character: "86", motif: { en: "Community minibus", tc: "接送小巴" }, adjective: { en: "Enthusiastic", tc: "熱心" },
    summary: { en: "With one community minibus, how would you turn passengers’ needs into a workable pickup request?", tc: "接送小巴只有一班，怎樣按街坊需要整理名單，再向司機爭取合適的上車點？" },
    example: { en: "You keep track of who needs a lift and recruit drivers to make sure everyone can attend.", tc: "你記下哪些參加者需要接送，再招募義務司機，讓大家都能出席。" },
  },
  {
    code: "CSE", character: "109", motif: { en: "Filling the gap", tc: "補位夥伴" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "A slot opens on the rota. How could you understand the volunteer’s constraint and arrange workable cover?", tc: "當值表突然空了一格，怎樣了解義工的難處，再找到一個可行的替更安排？" },
    example: { en: "You organise a volunteer roster, check who needs support and recruit people to fill the gaps.", tc: "你整理義工當值表，了解哪些時段人手不足，再招募義工補上空缺。" },
  },
  // Strategist · 策略家
  {
    code: "RCI", character: "33", motif: { en: "Pocket radio", tc: "收音機" }, adjective: { en: "Practical", tc: "現實" },
    summary: { en: "A pocket radio cuts out. How would you order the checks so a second person could reproduce it?", tc: "袋裝收音機間歇失聲，會怎樣安排檢查次序，讓下一位重現問題？" },
    example: { en: "You assemble a small radio in order, then trace a loose connection when the sound cuts out.", tc: "你按步驟裝好小型收音機。試機時聲音時斷時續，你逐一檢查接駁位，找出鬆脫的一處。" },
  },
  {
    code: "CRI", character: "110", motif: { en: "Calliper check", tc: "零件量度" }, adjective: { en: "Precise", tc: "精準" },
    summary: { en: "A drawing and a measurement disagree. How would you measure the same edge twice to locate the difference?", tc: "圖則和量度讀數差了一小段，怎樣把同一條邊量兩次，找出差異在哪裏？" },
    example: { en: "You check a model against its plans, measure the parts and trace the source of a mismatch.", tc: "你對照圖則檢查模型，逐件量度零件的尺寸，查出偏差來自哪裏。" },
  },
  {
    code: "RCA", character: "34", motif: { en: "Harbour mosaic", tc: "海港拼磚" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "Every tile is accounted for. Where did the harbour reflection slip out of line?", tc: "海港拼貼畫的格數都對，倒影為何仍然斷開了一格？" },
    example: { en: "You lay tiles along a measured grid and fit a harbour scene into the pattern.", tc: "你量好尺寸，畫上方格，再用小塊瓷磚拼出維港兩岸的景色。" },
  },
  {
    code: "CRA", character: "111", motif: { en: "Perfect corners", tc: "對齊邊框" }, adjective: { en: "Artistic", tc: "美學" },
    summary: { en: "After checking every corner, how would you keep a row of panels aligned once mounted?", tc: "同一排展板的四角都量準了，怎樣在裝好後仍然連成一條乾淨的線？" },
    example: { en: "You check the measurements for a display, fit the panels and add a border that ties them together.", tc: "你核對展板尺寸，逐塊裝好，再加上同款邊框，令整個展覽的風格更統一。" },
  },
  {
    code: "RCS", character: "35", motif: { en: "Tool caddy", tc: "工具好幫手" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "A kit looks tidy. Could a first-time helper borrow and return every item without asking where it goes?", tc: "把工具排得整齊後，新來的幫手能否在沒有提示下借出再放回原位？" },
    example: { en: "You label a set of tools, put each one in place and show a new teammate where to find it.", tc: "你替工具貼上標籤，逐件放回原位，再帶新隊員熟習工具的擺放位置。" },
  },
  {
    code: "CRS", character: "112", motif: { en: "Pitching camp", tc: "小帳篷" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "Once the camping gear is counted, which check could a first-time borrower perform independently?", tc: "營具點齊了，新手第一次領取時，哪個步驟可以讓他自己核對？" },
    example: { en: "You check each piece of camping gear, put up a tent and show new campers how the parts fit.", tc: "你逐件檢查露營用品，動手搭營，向初學者示範怎樣接駁各支營柱。" },
  },
  {
    code: "RCE", character: "36", motif: { en: "Sound check", tc: "試音咪" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "Once the stage is set, what checks would tell the crew they can start together?", tc: "演出前器材已就位，怎樣逐項驗收，讓全組知道何時可以正式開始？" },
    example: { en: "You set up the stage equipment in sequence and take charge of the final sound check.", tc: "你依次架設舞台器材，並負責帶領全隊做最後一次試音。" },
  },
  {
    code: "CRE", character: "06", motif: { en: "Owl watch", tc: "貓頭鷹" }, adjective: { en: "Cautious", tc: "謹慎" },
    summary: { en: "A night-watch kit shows wear. How could a checklist support replacing the item that matters most?", tc: "夜間觀察前發現幾件工具磨損，怎樣用清單爭取先換最影響活動的一件？" },
    example: { en: "You check the workshop inventory, test the tools and persuade the team to replace worn items.", tc: "你按清單點算工場裏的工具，逐件試用，再說服組員更換已磨損的工具。" },
  },
  // Creator · 創作者
  {
    code: "ACR", character: "67", motif: { en: "In the frame", tc: "相框構圖" }, adjective: { en: "Hands-on", tc: "巧手" },
    summary: { en: "What should catch the eye first in a photo exhibition, and which gap would you change once it is on the wall?", tc: "相展第一幅想先讓人看到甚麼，親手掛上牆後會改哪個間距？" },
    example: { en: "You design a photo wall, plan the order of the prints and mount each one by hand.", tc: "你設計一幅相片牆，排好相片的次序，再親手逐張裝裱。" },
  },
  {
    code: "CAR", character: "113", motif: { en: "Album binding", tc: "相簿裝訂" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "Which photos should face each other, and how could you check the pairing before binding?", tc: "相簿攤開時，哪兩頁應該一起出現，裝訂前怎樣確定它們會相對？" },
    example: { en: "You arrange the pages of a photo book, refine the cover and bind a first copy by hand.", tc: "你排好相簿的頁次，修訂封面設計，再親手裝訂第一本樣書。" },
  },
  {
    code: "ACI", character: "07", motif: { en: "Vinyl record", tc: "黑膠唱片" }, adjective: { en: "Retro", tc: "復古" },
    summary: { en: "Would you tell the first story on a record-sleeve wall through lettering, dates or printing clues?", tc: "一排黑膠唱片封套，會按字形、年代還是印刷線索排出第一個故事？" },
    example: { en: "You create a display of old signs, group them by lettering and trace the origins of each style.", tc: "你籌辦舊招牌展覽，按字體把招牌分類，再追查各款字體的來歷。" },
  },
  {
    code: "CAI", character: "114", motif: { en: "Archive clipping", tc: "舊報考證" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "After cutting an interview down, which sentence would send you back to the original audio?", tc: "訪問剪成短稿後，哪一句要翻回原錄音，才知道有沒有改變原意？" },
    example: { en: "You organise interview clips, shape the story and check the details against old newspaper reports.", tc: "你整理訪問錄影，編排故事內容，再翻查舊報章，核實當中的細節。" },
  },
  {
    code: "ACS", character: "68", motif: { en: "Feather touch", tc: "觸感羽毛" }, adjective: { en: "Perceptive", tc: "細膩" },
    summary: { en: "How would you sequence a feather display so visitors can pause and notice a change in weight?", tc: "要讓觀眾感到羽毛由輕到重，會怎樣安排展品和停下來體驗的位置？" },
    example: { en: "You put together a tactile exhibition, arrange the pieces by texture and guide visitors around it.", tc: "你策劃觸感展覽，按質感編排展品，帶領參觀者親手感受當中的分別。" },
  },
  {
    code: "CAS", character: "115", motif: { en: "Picture recipe", tc: "圖解食譜" }, adjective: { en: "Friendly", tc: "親切" },
    summary: { en: "A family recipe repeatedly says “to taste”. How could a picture guide make the steps clearer for a beginner?", tc: "一道家傳食譜有幾個「適量」，怎樣畫成初學者跟得上的圖解？" },
    example: { en: "You organise the steps in a recipe, draw the instructions and help a beginner follow them.", tc: "你整理食譜，把烹調步驟逐一畫出來，再陪初學者跟着做。" },
  },
  {
    code: "ACE", character: "69", motif: { en: "Festival fan", tc: "破格舞台" }, adjective: { en: "Bold", tc: "破格" },
    summary: { en: "How would a folding fan become a festival opening a venue team can picture from one running order?", tc: "以一把摺扇做節慶主題，怎樣排出一套能讓場地方一眼明白的開幕流程？" },
    example: { en: "You design a themed festival programme, arrange the line-up and pitch it to a venue.", tc: "你為藝術節構思主題，編排演出次序，再向場地負責人推介整套節目。" },
  },
  {
    code: "CAE", character: "116", motif: { en: "Cover concept", tc: "前衛封面" }, adjective: { en: "Adventurous", tc: "前衛" },
    summary: { en: "Too many features compete for a cover. Which two layouts would help editors see what each choice costs?", tc: "校刊來稿放不下封面，怎樣排出兩個版本，令編輯看見取捨？" },
    example: { en: "You sort submissions for a magazine, design the front page and persuade the team to try a new layout.", tc: "你整理雜誌來稿，設計封面，再說服編輯組試用新版面。" },
  },
  // Achiever · 實幹家
  {
    code: "ECR", character: "101", motif: { en: "Starting horn", tc: "起跑號角" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "Before the starting horn, which handoff would you rehearse on site with the event crew?", tc: "運動會鳴笛前，哪一個交接位值得負責人親身排一次？" },
    example: { en: "You take charge of a sports day, assign each station and set out the equipment yourself.", tc: "你統籌陸運會，安排各個比賽場地的人手，再親自擺放器材。" },
  },
  {
    code: "CER", character: "117", motif: { en: "Delivery test", tc: "單車試路" }, adjective: { en: "Steady", tc: "穩健" },
    summary: { en: "Three delivery slots are booked. Which leg would you walk with a colleague to check the plan?", tc: "三個送貨時段都排好了，哪一段路最需要和同事一起走一次？" },
    example: { en: "You map out delivery times, agree on the route with the team and try it by bicycle.", tc: "你編排送貨時間表，跟組員商定路線，再親自踏單車試走一趟。" },
  },
  {
    code: "ECI", character: "102", motif: { en: "Fundraising pig", tc: "小豬籌款箱" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "A donation box feels heavier. Which records could tell you what outreach deserves another trial?", tc: "籌款箱比上次重了，怎樣從紀錄找出哪個推廣方法真正值得再試？" },
    example: { en: "You lead a fundraising drive, track donations and investigate why one approach works better.", tc: "你帶領大家籌款，記錄每筆捐款，再研究為甚麼某種籌款方法特別有效。" },
  },
  {
    code: "CEI", character: "118", motif: { en: "Budget keeper", tc: "預算錢罌" }, adjective: { en: "Savvy", tc: "精明" },
    summary: { en: "A small budget gap remains. How could you find one saving the team can accept without losing the main experience?", tc: "活動預算差一小筆，怎樣帶大家找出可以減省又不影響主要體驗的一項？" },
    example: { en: "You lay out the budget, win support for a new plan and investigate which costs could fall further.", tc: "你擬好預算，爭取大家支持新計劃，再研究哪些開支還可以節省。" },
  },
  {
    code: "ECA", character: "02", motif: { en: "Star timer", tc: "星砂漏" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "Which second deserves a surprise reveal in an awards show that has to finish on time?", tc: "頒獎禮要準時完場，倒數到哪一秒最值得留給驚喜亮相？" },
    example: { en: "You lead a festival launch, agree on a timetable and design a striking countdown display.", tc: "你統籌藝術節開幕禮，跟各方敲定時間表，再設計一個搶眼的倒數裝置。" },
  },
  {
    code: "CEA", character: "119", motif: { en: "Milestone posters", tc: "日程海報" }, adjective: { en: "Imaginative", tc: "巧思" },
    summary: { en: "A collection has a launch date. How could one visual schedule keep photography, design and dispatch aligned?", tc: "新系列上架日已定，怎樣用一張進度圖讓攝影、設計和出貨同時跟上？" },
    example: { en: "You organise a launch calendar, secure the team’s agreement and design a poster for each milestone.", tc: "你編排活動日程，跟組員商定各個重要日子，再為每個階段設計一張海報。" },
  },
  {
    code: "ECS", character: "103", motif: { en: "Trip planner", tc: "旅行小隊" }, adjective: { en: "Considerate", tc: "貼心" },
    summary: { en: "Which connection in a group trip needs more time for someone who prefers a slower pace?", tc: "為一班朋友訂好行程後，哪個轉車位最需要留給走得慢的人多一點時間？" },
    example: { en: "You run a day trip, organise the bookings and check in with participants who need extra help.", tc: "你籌辦一天遊，安排訂車訂位，再逐一聯絡需要協助的參加者。" },
  },
  {
    code: "CES", character: "120", motif: { en: "Welcome bell", tc: "預約小鈴" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "Induction slots are full. What could you negotiate with organisers so shift workers still have a choice?", tc: "迎新時段都已排滿，怎樣跟主辦方協調，讓輪班新人也有選擇？" },
    example: { en: "You prepare a timetable, bring the organisers to an agreement and help newcomers choose a session.", tc: "你擬好時間表，跟各主辦機構商定場次，再協助首次參加的人選擇合適的時段。" },
  },
];
