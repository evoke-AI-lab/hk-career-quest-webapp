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
    summary: { en: "You may enjoy winning support for an original idea and staying involved in making it so the details feel right.", tc: "你可能最享受提出原創構思，爭取別人支持後，仍然希望親身參與製作，保留在意的細節。" },
    third: { en: "Taking a hands-on part in making the finished work", tc: "親手把創作意念變成成品" },
  },
  {
    code: "EAR", character: "87", motif: { en: "Street paint roller", tc: "街頭髹油轆" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "You may like setting a goal, shaping the creative direction and joining in the work of making it happen.", tc: "你可能最享受帶領大家朝一個目標前進。能決定創意方向，又能親手參與製作，會讓帶隊更有意思。" },
    third: { en: "Being hands-on as a creative idea takes shape", tc: "參與製作，掌握創意如何實現" },
  },
  {
    code: "AEI", character: "55", motif: { en: "Magic opening", tc: "魔術揭幕" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You may enjoy creating ideas that win people over and exploring why the same idea draws very different responses.", tc: "你可能享受用新意念吸引別人，也好奇同一個想法為何引起不同反應，想從中發展自己的創作方向。" },
    third: { en: "Exploring why the same idea gets different reactions", tc: "探究同一個構思引起不同反應的原因" },
  },
  {
    code: "EAI", character: "09", motif: { en: "Clapperboard", tc: "拍板" }, adjective: { en: "Adaptable", tc: "靈活" },
    summary: { en: "You may enjoy setting direction, devising fresh ways to win support and learning what drives people’s choices.", tc: "你可能喜歡主導方向、構思吸引人的做法，也希望有足夠資料了解人們真正願意支持甚麼。" },
    third: { en: "Analysing what influences people’s decisions", tc: "分析人們作出選擇的原因" },
  },
  {
    code: "AES", character: "56", motif: { en: "Ribbon dance", tc: "舞動絲帶" }, adjective: { en: "Warm-hearted", tc: "暖心" },
    summary: { en: "You may enjoy winning support for original work, especially if it inspires others to express themselves too.", tc: "你可能喜歡原創，也希望構思得到支持。看見別人受你啟發，開始表達自己，或會讓你格外滿足。" },
    third: { en: "Helping others find the confidence to contribute", tc: "幫助別人找到參與和表達的信心" },
  },
  {
    code: "EAS", character: "88", motif: { en: "Costume switch", tc: "百變戲服" }, adjective: { en: "Versatile", tc: "多才" },
    summary: { en: "You may enjoy rallying people around a goal, winning them over creatively and giving them room to grow.", tc: "你可能喜歡召集大家推動共同目標，用新鮮的方式引起興趣，也關心參與的人有沒有成長空間。" },
    third: { en: "Helping members develop their own strengths", tc: "支持成員逐步發展自己的長處" },
  },
  {
    code: "AEC", character: "20", motif: { en: "Paper pinwheel", tc: "彩紙風車" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "You may enjoy shaping an original idea, building support and organising the time and resources to keep it alive.", tc: "想出有特色的構思可能最令你投入。除了爭取認同，你或許也重視有清楚安排，讓創作能持續下去。" },
    third: { en: "Organising resources to sustain creative work", tc: "安排資源和進度，讓創作可以延續" },
  },
  {
    code: "EAC", character: "89", motif: { en: "Opening ribbon", tc: "開幕剪綵" }, adjective: { en: "Resourceful", tc: "機智" },
    summary: { en: "You may enjoy setting a direction, building enthusiasm through creative ideas and agreeing who will deliver what.", tc: "你可能重視決定方向和帶動別人，喜歡用創意爭取認同，也希望承諾有清楚的分工和進度配合。" },
    third: { en: "Clarifying responsibilities and deadlines", tc: "釐清團隊分工和交付次序" },
  },
  // Listener · 傾聽者
  {
    code: "SIR", character: "70", motif: { en: "Hoop helper", tc: "入球練習" }, adjective: { en: "Caring", tc: "貼心" },
    summary: { en: "You may want to understand someone’s difficulty and find support they can actually use in everyday life.", tc: "你可能想先聽懂別人的困難，找出影響他的因素，尤其希望建議能在日常生活中真正派上用場。" },
    third: { en: "Turning understanding into practical support", tc: "把分析轉化為當事人能實行的方法" },
  },
  {
    code: "ISR", character: "37", motif: { en: "Little pulley", tc: "滑輪吊鈎" }, adjective: { en: "Insightful", tc: "睿智" },
    summary: { en: "You may like exploring the reasons for a difficulty and seeing first-hand whether support makes life easier.", tc: "你可能想深入了解別人的困難，並親身看看哪種支援真的令生活方便了。" },
    third: { en: "Checking first-hand how well the support works", tc: "親身驗證支援方法是否實用" },
  },
  {
    code: "SIA", character: "03", motif: { en: "Cat headphones", tc: "貓耳聽筒" }, adjective: { en: "Empathetic", tc: "知心" },
    summary: { en: "You may enjoy listening closely, exploring the reasons for a concern and helping someone see it in a new light.", tc: "你可能喜歡聽別人說出心裏的困惑，理解背後的原因，再找一個能令他重新看待自己的角度。" },
    third: { en: "Finding fresh language for a difficult experience", tc: "用新的說法打開另一種理解" },
  },
  {
    code: "ISA", character: "38", motif: { en: "Shadow moon", tc: "月影戲" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "You may be curious about why people respond as they do and enjoy helping them see an experience in a new light.", tc: "你可能對人的經歷和行為成因感到好奇，也享受用貼切的語言，幫人從另一角度理解自己。" },
    third: { en: "Finding expressive ways to describe an experience", tc: "為複雜經歷找到貼切的表達方式" },
  },
  {
    code: "SIE", character: "71", motif: { en: "Open door", tc: "迎新大門" }, adjective: { en: "Encouraging", tc: "熱心" },
    summary: { en: "You may want to understand gaps in support and bring recurring problems to people who can change the service.", tc: "你可能關心一個人為何得不到合適的幫助，也願意把反覆聽到的困難帶到有權改變安排的人面前。" },
    third: { en: "Persuading decision makers to respond to unmet needs", tc: "推動有權作決定的人回應需要" },
  },
  {
    code: "ISE", character: "39", motif: { en: "Balance of evidence", tc: "求證天秤" }, adjective: { en: "Inquisitive", tc: "好奇" },
    summary: { en: "You may enjoy uncovering shared difficulties and using what you learn to argue for better support.", tc: "你可能想找出人們面對的共同困難。當研究能幫人爭取更合適的支援，這份工作或會更有意義。" },
    third: { en: "Advocating for resources that meet people’s needs", tc: "為有需要的人爭取資源和支持" },
  },
  {
    code: "SIC", character: "72", motif: { en: "Focus timer", tc: "專注番茄鐘" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "You may like understanding people in depth and organising what you learn so that support survives a handover.", tc: "你可能喜歡深入了解每個人的需要，也重視把複雜的資料理清，讓支援不會隨人事轉變而中斷。" },
    third: { en: "Keeping track of changing needs and agreed support", tc: "整理不同時期的需要和跟進安排" },
  },
  {
    code: "ISC", character: "40", motif: { en: "Arrival time", tc: "到站時間" }, adjective: { en: "Thoughtful", tc: "周到" },
    summary: { en: "You may be curious about what helps people progress and enjoy tracking whether a change lasts.", tc: "你可能想知道甚麼因素令一個人有所進展，也願意透過有系統的跟進，辨別短暫改變和長期趨勢。" },
    third: { en: "Following changes in people’s needs systematically", tc: "有系統地追蹤需要和進度的變化" },
  },
  // Explorer · 探索家
  {
    code: "RIA", character: "21", motif: { en: "Festival lantern", tc: "光影花燈" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You may enjoy making something work better, finding out why it works and giving it a style of your own.", tc: "你可能喜歡親手改良事物，弄懂甚麼令它更好用，還希望在實用之餘保留自己的風格。" },
    third: { en: "Giving useful work a distinctive style", tc: "讓實用的成果帶有自己的風格" },
  },
  {
    code: "IRA", character: "41", motif: { en: "Sail experiment", tc: "風帆實驗" }, adjective: { en: "Inventive", tc: "奇想" },
    summary: { en: "You may enjoy answering questions through experiments, especially when you can invent a new way to test an idea.", tc: "你可能享受用實驗解開疑問，也喜歡構思前人未試過的驗證方法，看看能否發現另一種解釋。" },
    third: { en: "Devising original ways to observe or test", tc: "構思新穎的實驗和觀察方法" },
  },
  {
    code: "RIS", character: "22", motif: { en: "Two-tone basketball", tc: "雙色籃球" }, adjective: { en: "Friendly", tc: "友善" },
    summary: { en: "You may enjoy fixing a problem, finding its cause and leaving someone confident enough to handle it next time.", tc: "你可能喜歡親手解決問題，追查成因，尤其在意對方以後能否自己應付。" },
    third: { en: "Helping people solve problems independently", tc: "讓使用者更有信心自行處理問題" },
  },
  {
    code: "IRS", character: "42", motif: { en: "Easy-grip zip", tc: "拉鏈小幫手" }, adjective: { en: "Considerate", tc: "貼心" },
    summary: { en: "You may enjoy testing explanations first-hand and helping others understand what the findings mean for them.", tc: "你可能想親自驗證事情的成因，也關心找到的答案能否幫別人理解自己的處境。" },
    third: { en: "Helping people make sense of the findings", tc: "幫別人理解研究結果對他們的意義" },
  },
  {
    code: "RIE", character: "08", motif: { en: "Summit flag", tc: "山峰旗" }, adjective: { en: "Daring", tc: "大膽" },
    summary: { en: "You may enjoy improving how things work, finding out why and winning support for a change that proves useful.", tc: "親手改善成效可能令你投入，找出原因後，你或許也想說服有決定權的人採用新做法。" },
    third: { en: "Winning backing for a practical improvement", tc: "為有效的改良爭取支持" },
  },
  {
    code: "IRE", character: "43", motif: { en: "Water meter", tc: "一滴水" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "You may enjoy gathering first-hand evidence, especially when it could change where a team invests its resources.", tc: "你可能最享受親自找出證據，尤其當研究發現有機會改變團隊投放資源的方向。" },
    third: { en: "Influencing decisions through investigation", tc: "讓調查結果影響重要決策" },
  },
  {
    code: "RIC", character: "23", motif: { en: "Model racer", tc: "直線小跑車" }, adjective: { en: "Methodical", tc: "細緻" },
    summary: { en: "You may enjoy hands-on improvements and finding out how to get a reliable result time after time.", tc: "你可能既想親手改善結果，也想找出成功的條件，讓品質不再靠運氣。" },
    third: { en: "Setting reliable standards for repeatable results", tc: "確立可以重複達到的品質標準" },
  },
  {
    code: "IRC", character: "17", motif: { en: "Bubble flask", tc: "實驗瓶" }, adjective: { en: "Experimental", tc: "實驗" },
    summary: { en: "You may enjoy testing ideas directly and keeping a trail of evidence that lets others check your conclusions.", tc: "你可能喜歡透過親手驗證找答案，也重視保留完整紀錄，讓別人有辦法檢視你的結論。" },
    third: { en: "Maintaining records that others can verify", tc: "保留可供覆核的證據和紀錄" },
  },
  // Guide · 領航者
  {
    code: "SER", character: "73", motif: { en: "Flying disc", tc: "接力飛碟" }, adjective: { en: "Energetic", tc: "活力" },
    summary: { en: "You may want people to get help when it matters and enjoy rallying a team while staying involved on the ground.", tc: "你可能在意別人能否得到及時幫助，也享受把合適的人召集起來，自己留在前線一起做。" },
    third: { en: "Working alongside the people providing direct help", tc: "親身參與前線支援" },
  },
  {
    code: "ESR", character: "90", motif: { en: "Shore patrol", tc: "海灘清潔" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "You may enjoy bringing a team together, developing people and sharing enough practical work to know when to help.", tc: "你可能喜歡凝聚人心，也享受培養同事。跟大家一起接觸實際工作，讓你知道何時最需要支援。" },
    third: { en: "Working alongside the team on front-line problems", tc: "跟團隊一起處理前線的實際難題" },
  },
  {
    code: "SEI", character: "74", motif: { en: "Peas together", tc: "並肩小豆" }, adjective: { en: "Attentive", tc: "知心" },
    summary: { en: "You may want to improve people’s lives and build support for the approaches that show the most promise.", tc: "你可能希望別人的處境得到改善，也想弄清哪些安排真正有效，才決定把人力和支持投放在哪裏。" },
    third: { en: "Investigating which kinds of support merit expansion", tc: "根據成效判斷哪種支援值得擴展" },
  },
  {
    code: "ESI", character: "91", motif: { en: "Mentor match", tc: "師友紅線" }, adjective: { en: "Perceptive", tc: "敏銳" },
    summary: { en: "You may enjoy leading people and exploring why the same person can thrive in one role and struggle in another.", tc: "你可能享受帶領別人進步，也很好奇同一個人在不同團隊或崗位上為何表現不同。" },
    third: { en: "Exploring how working conditions affect engagement", tc: "研究工作條件怎樣影響成員的投入" },
  },
  {
    code: "SEA", character: "16", motif: { en: "Star megaphone", tc: "星星喇叭" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "You may enjoy bringing people together and finding imaginative ways to help newcomers feel welcome.", tc: "你可能喜歡幫更多人找到參與的機會，享受召集伙伴，也願意想出讓不同人都感到受歡迎的做法。" },
    third: { en: "Inventing more inviting ways for people to take part", tc: "構思更有吸引力的參與方式" },
  },
  {
    code: "ESA", character: "92", motif: { en: "Neighbourhood mural", tc: "鄰里壁畫" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You may enjoy leading towards a goal and finding creative ways for different people to play to their strengths.", tc: "你可能喜歡帶領一群人達成目標，也樂於用有創意的方式發掘成員的長處，讓更多人主動參與。" },
    third: { en: "Designing more ways for team members to contribute", tc: "設計多元的方式讓成員參與" },
  },
  {
    code: "SEC", character: "75", motif: { en: "Community soup", tc: "街坊湯煲" }, adjective: { en: "Considerate", tc: "細心" },
    summary: { en: "You may enjoy securing help for others and coordinating responsibilities so that people receive what was promised.", tc: "你可能想替別人爭取實質支援，也願意協調不同單位，弄清每個承諾最後由誰跟進。" },
    third: { en: "Organising responsibilities so support arrives on time", tc: "理清責任，讓支援如期到位" },
  },
  {
    code: "ESC", character: "93", motif: { en: "Reading pair", tc: "共讀小隊" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "You may like leading people towards a shared goal and making sure each person knows what they own and who can help.", tc: "你可能享受帶領大家承擔共同目標，也關心每個人是否得到支援，知道自己能作甚麼決定。" },
    third: { en: "Clarifying responsibilities and support within a team", tc: "釐清責任和彼此的支援安排" },
  },
  // Dreamer · 夢想家
  {
    code: "AIR", character: "57", motif: { en: "Undersea city", tc: "深海小城" }, adjective: { en: "Hands-on", tc: "實幹" },
    summary: { en: "You may enjoy imagining new forms, exploring the principles behind them and testing what is possible.", tc: "你可能喜歡構想未見過的形式，研究背後的原理，再親身試驗想法在現實中能走多遠。" },
    third: { en: "Trying out creative ideas under real constraints", tc: "親自測試創意在現實中的可行性" },
  },
  {
    code: "IAR", character: "44", motif: { en: "Gecko grip", tc: "壁虎吸盤" }, adjective: { en: "Nature-loving", tc: "自然" },
    summary: { en: "You may enjoy rethinking a puzzle from a fresh angle and testing whether your explanation holds up in practice.", tc: "你可能被難以解釋的現象吸引，喜歡換個角度理解，再用看得見、試得到的形式驗證自己的想法。" },
    third: { en: "Testing an imagined relationship in a physical form", tc: "用實物檢驗想像中的關係" },
  },
  {
    code: "AIS", character: "14", motif: { en: "Moon rabbit", tc: "月兔" }, adjective: { en: "Playful", tc: "童心" },
    summary: { en: "You may enjoy exploring why people feel as they do and creating work that helps them understand themselves.", tc: "你可能喜歡透過創作探索人的內心。當別人從作品中找到說法去理解自己，創作又多了一層意義。" },
    third: { en: "Helping people recognise and express their feelings", tc: "讓人找到理解和表達感受的方法" },
  },
  {
    code: "IAS", character: "05", motif: { en: "Vintage camera", tc: "舊相機" }, adjective: { en: "Nostalgic", tc: "懷舊" },
    summary: { en: "You may enjoy seeing a complex pattern and finding an original way to make it clear to people new to the subject.", tc: "你可能最享受看懂複雜的關係，也喜歡找出新穎的講法，讓不同背景的人都能理解。" },
    third: { en: "Adapting explanations to how others learn", tc: "因應別人的理解方式分享發現" },
  },
  {
    code: "AIE", character: "58", motif: { en: "Tram adventure", tc: "電車遊戲" }, adjective: { en: "Bold", tc: "大膽" },
    summary: { en: "You may enjoy finding your own angle through research and creating work that shifts how people see an issue.", tc: "你可能喜歡從深入研究中找到自己的表達角度，也希望作品能引起討論，改變人們看事情的方式。" },
    third: { en: "Encouraging an audience to rethink its position", tc: "推動受眾重新思考原有立場" },
  },
  {
    code: "IAE", character: "45", motif: { en: "Midnight radio", tc: "夜話咪高峰" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You may enjoy finding an unexpected interpretation of the evidence and persuading others to take it seriously.", tc: "你可能喜歡挑戰慣常的解釋，從資料看出另一種可能，再爭取別人認真考慮這個觀點。" },
    third: { en: "Persuading others to reconsider an assumption", tc: "說服別人重新考慮原有觀點" },
  },
  {
    code: "AIC", character: "59", motif: { en: "Time orbit", tc: "時光星環" }, adjective: { en: "Meticulous", tc: "縝密" },
    summary: { en: "You may enjoy drawing on research to create work with a clear structure and a distinctive point of view.", tc: "你可能喜歡從深入研究中發展創作意念，把零散的資料編排成有脈絡、有個人觀點的作品。" },
    third: { en: "Organising source material into a coherent whole", tc: "把研究材料組織成清楚的脈絡" },
  },
  {
    code: "IAC", character: "46", motif: { en: "Birdsong", tc: "鳥鳴記號" }, adjective: { en: "Observant", tc: "細膩" },
    summary: { en: "You may enjoy finding relationships in scattered evidence and inventing a clear structure that reveals them.", tc: "你可能喜歡發掘資料背後的關係，用自己的方式重新整理，令本來分散的線索連得起來。" },
    third: { en: "Keeping categories and sources easy to trace", tc: "讓資料的分類和來源清晰可查" },
  },
  // Pioneer · 開拓者
  {
    code: "REI", character: "24", motif: { en: "Trail compass", tc: "指南針" }, adjective: { en: "Practical", tc: "實戰" },
    summary: { en: "You may want a hand in improving a result and a say in which methods earn support, based on evidence.", tc: "你可能想親手把事情做得更好，也想有份決定採用哪種做法。成效能否經得起查證，會影響你的信心。" },
    third: { en: "Checking what actually caused an improvement", tc: "查證改善成效來自甚麼因素" },
  },
  {
    code: "ERI", character: "94", motif: { en: "Wheel test", tc: "車輪測試" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You may enjoy leading practical work and using direct observation and analysis to decide what needs to change.", tc: "你可能喜歡主導實際工作的方向，既想了解前線怎樣運作，又重視有足夠證據判斷甚麼值得改變。" },
    third: { en: "Investigating why results differ", tc: "查明成效有差異的原因" },
  },
  {
    code: "REA", character: "15", motif: { en: "Whale parade", tc: "鯨魚花車" }, adjective: { en: "Inventive", tc: "百變" },
    summary: { en: "You may enjoy making an idea work, winning people over and retaining a say in the design.", tc: "你可能喜歡把構想親手做出來，爭取別人採用，亦希望保留決定外觀和風格的空間。" },
    third: { en: "Giving the finished result a style of its own", tc: "讓成品呈現獨特的設計風格" },
  },
  {
    code: "ERA", character: "95", motif: { en: "Koi parade", tc: "飛躍錦鯉" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You may like directing practical work and bringing your own sense of design to what the team produces.", tc: "你可能享受掌握實際工作的方向，也想把自己的設計眼光帶進團隊的成果。" },
    third: { en: "Giving a practical result a distinctive look or feel", tc: "為實際成果加入獨特的風格" },
  },
  {
    code: "RES", character: "25", motif: { en: "Bike repair", tc: "單車維修" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "You may enjoy sharing the work you lead and watching less experienced colleagues gain independence.", tc: "直接參與實務、帶領大家交出成果，可能都令你投入。看見新手逐漸能夠獨當一面，亦有另一份滿足。" },
    third: { en: "Helping newer team members take responsibility", tc: "幫助新成員逐步獨立承擔工作" },
  },
  {
    code: "ERS", character: "96", motif: { en: "First stir-fry", tc: "一鑊上菜" }, adjective: { en: "Upbeat", tc: "熱情" },
    summary: { en: "You may enjoy directing practical work, staying close to its challenges and helping colleagues become more capable.", tc: "你可能想帶領一支實幹的團隊，親身了解困難，也在意同事能否從工作中學到本領。" },
    third: { en: "Developing people who can take on practical work", tc: "培養能獨立承擔實務工作的同事" },
  },
  {
    code: "REC", character: "26", motif: { en: "Market stall", tc: "市集小檔" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "You may enjoy doing practical work and directing people and resources so the team can deliver what it promised.", tc: "你可能既喜歡親手完成工作，也希望能調配人手和時間，讓承諾的成果如期交付。" },
    third: { en: "Keeping track of time, materials and commitments", tc: "讓進度、用料和交付要求有據可查" },
  },
  {
    code: "ERC", character: "13", motif: { en: "Rooftop garden", tc: "天台花園" }, adjective: { en: "Steady", tc: "穩健" },
    summary: { en: "You may like directing operations and setting clear standards so the results hold up when team members change.", tc: "你可能喜歡掌握實務工作的方向，並透過清楚分工和標準，讓成效不會隨人手變動而起伏。" },
    third: { en: "Establishing dependable routines for delivery", tc: "建立穩定的交付和協調機制" },
  },
  // Thinker · 思考者
  {
    code: "ICR", character: "47", motif: { en: "Clockwork clue", tc: "齒輪追蹤" }, adjective: { en: "Experimental", tc: "實驗" },
    summary: { en: "You may enjoy finding patterns in organised data and checking them first-hand when the figures leave a puzzle.", tc: "你可能喜歡在有系統的資料裏找出規律。當數字解釋不了現象，親身查證會讓你更投入。" },
    third: { en: "Checking records against actual conditions", tc: "對照紀錄和現場的實際情況" },
  },
  {
    code: "CIR", character: "104", motif: { en: "Growth ruler", tc: "量高度" }, adjective: { en: "Methodical", tc: "嚴謹" },
    summary: { en: "You may value accurate records, enjoy resolving discrepancies and want to verify details first-hand.", tc: "你可能喜歡掌握準確資料、查明前後矛盾之處，也希望有機會實地核對，確保紀錄反映真實情況。" },
    third: { en: "Verifying information against what happens on site", tc: "到現場驗證資料是否準確" },
  },
  {
    code: "ICA", character: "48", motif: { en: "Time capsule", tc: "海旁舊照" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You may enjoy sifting through organised information and finding an original way to reveal a pattern to others.", tc: "你可能享受梳理繁複資料，從中找出值得解釋的規律，也喜歡用有創意的方式讓別人一眼看懂。" },
    third: { en: "Showing relationships in data in a fresh way", tc: "用有創意的方式表達資料之間的關係" },
  },
  {
    code: "CIA", character: "12", motif: { en: "Abacus", tc: "彩珠算盤" }, adjective: { en: "Visual", tc: "圖像" },
    summary: { en: "You may enjoy checking and organising complex information and finding clear ways to show what sets items apart.", tc: "你可能享受整理和核對複雜資料，也喜歡設計新的編排方式，令相同和相異之處更容易辨認。" },
    third: { en: "Designing a clearer way to show relationships in data", tc: "用清晰的形式呈現資料的異同" },
  },
  {
    code: "ICS", character: "49", motif: { en: "Found violin", tc: "尋回小提琴" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "You may enjoy studying patterns in records, especially when they reveal whose needs remain unmet.", tc: "你可能想從有系統的紀錄理解人的需要，尤其關心整體趨勢以外，有哪些人仍然得不到合適的支援。" },
    third: { en: "Helping people whose needs differ from the average", tc: "協助有不同需要的人得到合適支援" },
  },
  {
    code: "CIS", character: "105", motif: { en: "Friendly eraser", tc: "擦走錯處" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "You may enjoy checking facts, clearing up uncertainty and helping people understand what their options are.", tc: "你可能喜歡整理可靠的資料、釐清疑點，也願意幫助不熟悉規則的人看懂自己有哪些選擇。" },
    third: { en: "Helping others see what information means for them", tc: "協助別人理解資料對自己的影響" },
  },
  {
    code: "ICE", character: "50", motif: { en: "Paper trail", tc: "單據線索" }, adjective: { en: "Perceptive", tc: "敏銳" },
    summary: { en: "Careful analysis may be most satisfying when reliable information influences priorities and resources.", tc: "有條理地查明事實或許最令你投入。當分析可以影響優先次序和資源分配，這份工作也多了一層意義。" },
    third: { en: "Influencing how resources are allocated", tc: "運用分析結果影響資源分配" },
  },
  {
    code: "CIE", character: "106", motif: { en: "Box office", tc: "票房時段" }, adjective: { en: "Strategic", tc: "策略" },
    summary: { en: "You may like keeping records reliable, investigating discrepancies and persuading others to act on findings.", tc: "你可能希望資料經得起查證，也享受從矛盾和偏差中找出問題，推動有權決定的人採取行動。" },
    third: { en: "Winning support for improvements backed by records", tc: "爭取管理層採納有根據的改善建議" },
  },
  // Champion · 鼓舞者
  {
    code: "ASR", character: "01", motif: { en: "Lion dance", tc: "醒獅" }, adjective: { en: "Playful", tc: "風趣" },
    summary: { en: "Sharing the act of making something may appeal when it gives another person a way to express a feeling.", tc: "你可能重視創作帶來的共鳴，喜歡陪人尋找自己的表達方式，尤其享受一起親手完成作品的過程。" },
    third: { en: "Making something alongside another person", tc: "和別人一起動手實現創意" },
  },
  {
    code: "SAR", character: "76", motif: { en: "Friendly mask", tc: "小狐狸面具" }, adjective: { en: "Warm-hearted", tc: "暖心" },
    summary: { en: "You may enjoy helping people express themselves by making something together at a pace that feels comfortable.", tc: "看見別人敢於表達自己，可能比完成一件出色的作品更吸引你。你也可能享受跟他一起動手探索。" },
    third: { en: "Exploring hands-on ways to express an idea together", tc: "陪對方親身體驗不同的創作方式" },
  },
  {
    code: "ASI", character: "60", motif: { en: "Comic memories", tc: "舊街漫畫" }, adjective: { en: "Nostalgic", tc: "懷舊" },
    summary: { en: "You may like connecting through creative expression and exploring why the same work feels different to each person.", tc: "你可能喜歡透過表達和創作與人建立連繫，也對人們為何從同一作品得到不同感受深感好奇。" },
    third: { en: "Understanding how experience shapes a response", tc: "理解不同背景怎樣影響人的感受" },
  },
  {
    code: "SAI", character: "77", motif: { en: "First crayon", tc: "第一支蠟筆" }, adjective: { en: "Empathetic", tc: "知心" },
    summary: { en: "You may enjoy helping people express difficult thoughts and exploring what makes it easier for them to take part.", tc: "你可能享受幫助別人說出難以表達的想法，也好奇不同的表達方式為何能改變一個人參與的意願。" },
    third: { en: "Exploring what encourages someone to speak up", tc: "探討甚麼因素令人願意開口" },
  },
  {
    code: "ASE", character: "61", motif: { en: "Singalong", tc: "合唱結他" }, adjective: { en: "Spirited", tc: "熱血" },
    summary: { en: "You may enjoy expressing shared experiences creatively and opening a platform for people who rarely get heard.", tc: "你可能想用創作表達人與人之間的經驗，也願意爭取空間，讓平日少有機會發言的人被聽見。" },
    third: { en: "Advocating for wider participation in creative work", tc: "為較少被聽見的人爭取表達機會" },
  },
  {
    code: "SAE", character: "78", motif: { en: "Sunshine cheer", tc: "太陽打氣隊" }, adjective: { en: "Upbeat", tc: "陽光" },
    summary: { en: "You may enjoy helping people find their own words and securing a place for them in decisions that affect them.", tc: "你可能喜歡幫助別人找到自己的說法，也願意爭取讓他們參與討論、影響決定的機會。" },
    third: { en: "Opening opportunities for people to influence decisions", tc: "推動更多人參與討論和決策" },
  },
  {
    code: "ASC", character: "62", motif: { en: "Memory tape", tc: "街坊錄音帶" }, adjective: { en: "Expressive", tc: "細膩" },
    summary: { en: "You may value a creative connection with others and a clear structure that lets people open up at their own pace.", tc: "你可能希望用創作與人交流，也重視清楚的安排，讓不同步伐的人都能安心表達自己。" },
    third: { en: "Organising dependable ways for people to join in", tc: "安排清晰而穩定的參與方式" },
  },
  {
    code: "SAC", character: "79", motif: { en: "Growth journal", tc: "成長日記" }, adjective: { en: "Gentle", tc: "溫柔" },
    summary: { en: "You may like helping people learn creatively while offering enough continuity for confidence to grow.", tc: "你可能喜歡用靈活的方式陪人學習或創作，也看重穩定的安排，讓慢熱的人有時間建立信心。" },
    third: { en: "Providing regular opportunities to learn and share", tc: "提供有規律的學習和交流機會" },
  },
  // Ally · 同行者
  {
    code: "RSI", character: "27", motif: { en: "Paddle rhythm", tc: "划艇拍子" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "Practical help may be most rewarding when it also reveals why someone keeps running into the same difficulty.", tc: "你可能最享受替人解決實際困難。比起每次提供相同協助，你也想弄清困難為何反覆出現。" },
    third: { en: "Investigating what keeps holding people back", tc: "尋找反覆遇到困難的原因" },
  },
  {
    code: "SRI", character: "80", motif: { en: "Balcony herbs", tc: "露台香草" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "You may value someone’s growing independence and enjoy finding out together which practical support helps most.", tc: "看見別人更能照顧自己或許最令你滿足。你可能喜歡陪對方親身嘗試，了解哪種支援最有效。" },
    third: { en: "Understanding why different people need different help", tc: "了解不同人需要不同支援的原因" },
  },
  {
    code: "RSA", character: "28", motif: { en: "Dragon puppet", tc: "小龍手偶" }, adjective: { en: "Playful", tc: "童心" },
    summary: { en: "You may enjoy showing someone a practical skill and finding a fresh way to explain it when it fails to click.", tc: "你可能喜歡親手示範和協助別人，尤其享受按每個人的理解方式，變通原有的做法。" },
    third: { en: "Finding imaginative ways to explain a skill", tc: "為不同的人構思更易理解的表達方式" },
  },
  {
    code: "SRA", character: "10", motif: { en: "Patched pack", tc: "補丁背囊" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "You may enjoy helping someone gain a practical skill and inventing ways to teach it that suit the learner.", tc: "你可能享受陪別人掌握實用技巧，尤其喜歡因應對方的喜好和困難，想出有創意的教法。" },
    third: { en: "Designing different ways for people to learn", tc: "靈活設計不同的學習方式" },
  },
  {
    code: "RSE", character: "19", motif: { en: "Rhythm drum", tc: "節拍鼓" }, adjective: { en: "Energetic", tc: "活力" },
    summary: { en: "You may enjoy guiding people through practical work and winning support to make it accessible to more learners.", tc: "你可能喜歡親身帶人掌握實用技巧，也願意主動爭取支持，讓更多人有機會參與。" },
    third: { en: "Getting more people involved in practical learning", tc: "帶動更多人參與實作學習" },
  },
  {
    code: "SRE", character: "81", motif: { en: "Garden crew", tc: "花園小隊" }, adjective: { en: "Enthusiastic", tc: "熱心" },
    summary: { en: "You may enjoy helping people directly and bringing others with practical experience together to reach more people.", tc: "你可能想親身陪人處理生活上的困難，也願意組織有經驗的人，讓更多人得到實際幫助。" },
    third: { en: "Bringing skilled people together to provide support", tc: "召集有實務經驗的人一起提供支援" },
  },
  {
    code: "RSC", character: "29", motif: { en: "Bedroll", tc: "捲起睡袋" }, adjective: { en: "Dependable", tc: "可靠" },
    summary: { en: "You may enjoy giving practical help and making sure the support continues even when someone else takes over.", tc: "你可能享受親自幫人處理實際困難。即使事情要交給別人跟進，你也希望對方繼續得到可靠的支援。" },
    third: { en: "Keeping track of support and follow-up", tc: "有條理地跟進每項支援需要" },
  },
  {
    code: "SRC", character: "82", motif: { en: "Racket keeper", tc: "球拍收納" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "You may enjoy guiding people through practical skills and following their progress towards greater independence.", tc: "你可能在意對方有沒有真正掌握生活技能。親身陪伴和清楚的跟進，能讓你看見他的長期進步。" },
    third: { en: "Recording and following individual progress", tc: "記錄和跟進每個人的實際進展" },
  },
  // Challenger · 挑戰者
  {
    code: "IER", character: "51", motif: { en: "Queue switch", tc: "改道小高手" }, adjective: { en: "Practical", tc: "實幹" },
    summary: { en: "You may enjoy finding the best evidence, persuading others to use it and testing a proposal first-hand.", tc: "你可能喜歡找出最有根據的方案，說服團隊採用，尤其重視能否親自驗證方案是否可行。" },
    third: { en: "Testing the feasibility of recommendations on site", tc: "親身評估建議在現場能否實行" },
  },
  {
    code: "EIR", character: "97", motif: { en: "Waste-free lunch", tc: "惜食餐盤" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "You may enjoy choosing a direction, comparing risks and finding out first-hand whether a plan can work.", tc: "你可能喜歡在不同選擇之間作決定，分析風險之餘，也想親身了解前線能否執行。" },
    third: { en: "Checking the practical feasibility of a decision", tc: "親自判斷決策在現實中的可行性" },
  },
  {
    code: "IEA", character: "11", motif: { en: "Lightning puzzle", tc: "閃電拼圖" }, adjective: { en: "Inventive", tc: "破格" },
    summary: { en: "You may enjoy drawing conclusions from complex evidence and finding a compelling way to change someone’s mind.", tc: "你可能喜歡把複雜的資料轉化為清楚的判斷，亦享受尋找有感染力的表達方式，令別人重新考慮選擇。" },
    third: { en: "Finding an original way to present a case", tc: "以獨到的表達方式呈現理據" },
  },
  {
    code: "EIA", character: "98", motif: { en: "Twist ending", tc: "另一個結局" }, adjective: { en: "Bold", tc: "大膽" },
    summary: { en: "You may enjoy shaping strategy, comparing evidence and finding an imaginative way to win people over.", tc: "你可能希望影響方向，喜歡從證據比較各種選擇，也享受想出令人耳目一新的說法爭取認同。" },
    third: { en: "Giving a strategy a fresh, persuasive expression", tc: "用創新的表達方式爭取策略支持" },
  },
  {
    code: "IES", character: "52", motif: { en: "Buddy link", tc: "結伴同行" }, adjective: { en: "Caring", tc: "暖心" },
    summary: { en: "You may enjoy analysing choices and shaping decisions while helping those affected understand what is at stake.", tc: "你可能享受分析利弊、影響決定，也希望受影響的人聽得懂理由，有機會說出自己的需要。" },
    third: { en: "Helping affected people take part in a decision", tc: "協助受影響的人理解和參與決定" },
  },
  {
    code: "EIS", character: "99", motif: { en: "Late-night lamp", tc: "夜讀小燈" }, adjective: { en: "Passionate", tc: "熱血" },
    summary: { en: "You may enjoy weighing consequences, making decisions and helping people understand and adapt to change.", tc: "你可能喜歡承擔重要決定，既想分析後果，也在意受影響的人是否明白選擇並得到足夠支援。" },
    third: { en: "Supporting people as they adjust to a change", tc: "幫助受影響的人理解和適應改變" },
  },
  {
    code: "IEC", character: "53", motif: { en: "Venue selector", tc: "場地選址" }, adjective: { en: "Analytical", tc: "理性" },
    summary: { en: "Weighing evidence and shaping a decision may feel most worthwhile when you can revisit the reasoning later.", tc: "你可能喜歡權衡證據和推動決定，並希望事後能查清當初的依據，判斷甚麼時候需要改變。" },
    third: { en: "Tracking what was decided and how it turned out", tc: "保留決策依據，跟進結果和原來的差距" },
  },
  {
    code: "EIC", character: "100", motif: { en: "Fare check", tc: "精算車費" }, adjective: { en: "Resourceful", tc: "精明" },
    summary: { en: "You may like weighing risks, setting priorities and making it clear when a team should reconsider a decision.", tc: "你可能喜歡權衡風險、決定優先次序，也重視有可靠的紀錄，讓團隊知道何時需要重新判斷。" },
    third: { en: "Agreeing on criteria for decisions and review", tc: "訂立清晰的決策和覆核準則" },
  },
  // Inventor · 發明家
  {
    code: "RAI", character: "04", motif: { en: "Paper crane", tc: "紙鶴" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "There can be pleasure in making something by hand and discovering what gives it a distinctive feel.", tc: "把心裏的美感親手做出來，可能比單看成品更吸引你。找出不同做法背後的原理，能讓創作更自由。" },
    third: { en: "Exploring why different methods change the result", tc: "探究不同做法為何帶來不同效果" },
  },
  {
    code: "ARI", character: "63", motif: { en: "Folding stool", tc: "交叉摺櫈" }, adjective: { en: "Imaginative", tc: "巧思" },
    summary: { en: "You may relish giving an idea a physical form and discovering new ways to express it through experimentation.", tc: "讓腦海中的形象成為作品，可能是最大的樂趣。親手試驗不同做法，還能讓你發現新的表達方式。" },
    third: { en: "Exploring how technique changes the feeling of a piece", tc: "探究技法如何改變作品帶來的感受" },
  },
  {
    code: "RAS", character: "30", motif: { en: "Cotton reel", tc: "針線魔法" }, adjective: { en: "Helpful", tc: "熱心" },
    summary: { en: "Making something distinctive can feel more worthwhile when someone else feels comfortable using it.", tc: "你可能享受親手製作有風格的東西。看見別人用起來更自在，會讓這份心思更有意義。" },
    third: { en: "Taking different users’ needs into account", tc: "照顧不同使用者的感受和需要" },
  },
  {
    code: "ARS", character: "64", motif: { en: "Easy handle", tc: "彩虹手柄" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "You may enjoy expressing a feeling through what you make and helping others recognise something of themselves.", tc: "你可能喜歡透過親手製作表達感受，也希望作品能讓別人認出自己的經歷，感到有人理解。" },
    third: { en: "Helping people feel understood through creative work", tc: "讓別人透過作品感到被理解" },
  },
  {
    code: "RAE", character: "31", motif: { en: "Handmade stamp", tc: "印花章" }, adjective: { en: "Adventurous", tc: "大膽" },
    summary: { en: "You may enjoy expressing a personal style through craft and helping people see the value of what you make.", tc: "你可能喜歡運用手藝展現個人風格，也享受讓別人欣賞作品價值的過程。" },
    third: { en: "Persuading customers that the craft is worth the cost", tc: "爭取客戶認同創作的價值" },
  },
  {
    code: "ARE", character: "65", motif: { en: "Team jersey", tc: "隊衫新款" }, adjective: { en: "Trendsetting", tc: "潮流" },
    summary: { en: "You may enjoy shaping a personal style, making the work yourself and winning over people who value it.", tc: "你可能希望創作風格由自己掌握，也享受親手完成作品，再向欣賞這種風格的人說明它的價值。" },
    third: { en: "Finding customers who will support your creative work", tc: "為自己的創作尋找願意支持的客戶" },
  },
  {
    code: "RAC", character: "32", motif: { en: "Stacked pottery", tc: "陶杯小塔" }, adjective: { en: "Precise", tc: "精準" },
    summary: { en: "You may enjoy making things by hand and keeping a recognisable style and quality across a whole body of work.", tc: "你可能喜歡親手塑造作品的細節，在反覆製作中保持水準，同時保留個人風格。" },
    third: { en: "Maintaining a consistent standard of craftsmanship", tc: "為手作成果訂立一致的品質要求" },
  },
  {
    code: "ARC", character: "66", motif: { en: "Paper pattern", tc: "剪裁紙樣" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "You may enjoy giving a personal style tangible form and refining it through an orderly creative process.", tc: "你可能喜歡親手把個人風格表達出來，也欣賞有秩序的製作過程，讓作品經得起反覆推敲。" },
    third: { en: "Keeping the details of a body of work consistent", tc: "有系統地維持作品細節的一致性" },
  },
  // Guardian · 守護者
  {
    code: "SCR", character: "83", motif: { en: "Care bundle", tc: "愛心包袱" }, adjective: { en: "Practical", tc: "務實" },
    summary: { en: "You may enjoy giving people peace of mind through dependable arrangements and practical help with everyday needs.", tc: "你可能喜歡讓人安心，靠有條理的跟進和親身協助，減少別人日常遇到的不便。" },
    third: { en: "Helping directly with everyday practical difficulties", tc: "親手處理生活中遇到的實際困難" },
  },
  {
    code: "CSR", character: "107", motif: { en: "Tripod setup", tc: "搭好腳架" }, adjective: { en: "Hands-on", tc: "主動" },
    summary: { en: "You may enjoy keeping a service dependable and helping people directly when the arrangements fall short.", tc: "你可能喜歡把服務安排得清楚可靠。看到別人仍有不便時，你也願意親身介入，協助他順利使用。" },
    third: { en: "Helping people with practical barriers to access", tc: "親自協助別人解決使用上的困難" },
  },
  {
    code: "SCI", character: "84", motif: { en: "Paperclip keeper", tc: "夾好表格" }, adjective: { en: "Attentive", tc: "細心" },
    summary: { en: "You may enjoy steady support work and looking for small changes in records that suggest a new approach.", tc: "你可能喜歡持續陪伴和照顧別人，也想從有系統的紀錄中看出細微變化，及早調整支援。" },
    third: { en: "Recognising changing needs in long-term records", tc: "從長期紀錄辨認需要改變的跡象" },
  },
  {
    code: "CSI", character: "108", motif: { en: "Book finder", tc: "預約書蟲" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You may like keeping track of requests for help and investigating why some people face the same difficulty again.", tc: "你可能享受整理服務需要和跟進資料，也會好奇為甚麼有些人一再遇到相同的困難。" },
    third: { en: "Identifying recurring gaps in support", tc: "辨認服務安排中反覆出現的問題" },
  },
  {
    code: "SCA", character: "85", motif: { en: "Step-free path", tc: "無障礙路線" }, adjective: { en: "Thoughtful", tc: "體貼" },
    summary: { en: "You may like helping people navigate a service and finding warmer, clearer ways to explain formal arrangements.", tc: "你可能享受讓人安心地得到支援，也喜歡改變溝通和呈現方式，令正式的安排更容易親近。" },
    third: { en: "Making service information inviting and clear", tc: "讓服務資訊更親切易明" },
  },
  {
    code: "CSA", character: "18", motif: { en: "Pop-up guide", tc: "立體小書" }, adjective: { en: "Inventive", tc: "創意" },
    summary: { en: "You may enjoy organising services, answering questions and shaping guidance that feels clear and welcoming.", tc: "你可能想把服務安排得有條理，喜歡幫人看懂規則，也樂於用更親切的表達方式減少摸索。" },
    third: { en: "Designing accessible guidance for service users", tc: "設計讓人容易理解的服務指引" },
  },
  {
    code: "SCE", character: "86", motif: { en: "Community minibus", tc: "接送小巴" }, adjective: { en: "Enthusiastic", tc: "熱心" },
    summary: { en: "You may value continuity of care and enjoy coordinating people who can resolve delays in a service.", tc: "你可能希望有需要的人得到連貫支援，也享受把安排理順，主動協調各方處理遲遲未解決的問題。" },
    third: { en: "Negotiating across teams to clear obstacles to care", tc: "協調不同單位解決支援上的阻滯" },
  },
  {
    code: "CSE", character: "109", motif: { en: "Filling the gap", tc: "補位夥伴" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "You may value well-organised support and enjoy bringing people together to resolve requests that have stalled.", tc: "你可能關心支援是否有清楚的安排，也願意主動聯絡各方，為未得到回應的人爭取處理。" },
    third: { en: "Securing agreement on who takes responsibility", tc: "爭取各方承擔清楚的服務責任" },
  },
  // Strategist · 策略家
  {
    code: "RCI", character: "33", motif: { en: "Pocket radio", tc: "收音機" }, adjective: { en: "Practical", tc: "現實" },
    summary: { en: "You may enjoy precision work with clear standards and wonder why a result can pass every check yet vary in use.", tc: "你可能喜歡按清晰標準完成實務工作，對那些看似合格、結果卻不穩定的情況特別好奇。" },
    third: { en: "Tracing the cause of faults that pass inspection", tc: "追查符合規格仍然出錯的原因" },
  },
  {
    code: "CRI", character: "110", motif: { en: "Calliper check", tc: "零件量度" }, adjective: { en: "Precise", tc: "精準" },
    summary: { en: "You may like keeping operations reliable, checking conditions first-hand and tracing differences in the records.", tc: "你可能喜歡讓工作流程準確可靠，也願意親身核實每個環節，弄清紀錄與實況為何有出入。" },
    third: { en: "Tracing the reasons for gaps between records and reality", tc: "查明流程和實況不一致的原因" },
  },
  {
    code: "RCA", character: "34", motif: { en: "Harbour mosaic", tc: "海港拼磚" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You may enjoy precise work with clear requirements and still care deeply about how the result looks and feels.", tc: "有明確要求的製作工作可能令你安心。即使功能一樣，你也可能很享受琢磨成品的質感和外觀。" },
    third: { en: "Refining appearance within set specifications", tc: "在規格內保留細節的美感" },
  },
  {
    code: "CRA", character: "111", motif: { en: "Perfect corners", tc: "對齊邊框" }, adjective: { en: "Artistic", tc: "美學" },
    summary: { en: "You may like keeping materials and routines in order and shaping a workspace that makes sense at a glance.", tc: "你可能享受把空間、物料和程序安排妥當，並透過親手調整和設計，令工作環境更清晰易用。" },
    third: { en: "Improving layout and visual cues in a physical space", tc: "改善空間的佈局和視覺提示" },
  },
  {
    code: "RCS", character: "35", motif: { en: "Tool caddy", tc: "工具好幫手" }, adjective: { en: "Thoughtful", tc: "貼心" },
    summary: { en: "You may take pride in accurate practical work and find extra satisfaction in helping others meet the same standard.", tc: "把實務工作做得準確穩妥，可能是你最重視的部分。讓別人也掌握這套方法，則是另一種成就感。" },
    third: { en: "Helping others understand why standards matter", tc: "幫助別人理解標準背後的理由" },
  },
  {
    code: "CRS", character: "112", motif: { en: "Pitching camp", tc: "小帳篷" }, adjective: { en: "Patient", tc: "耐心" },
    summary: { en: "You may enjoy organising practical resources and helping people use them with less confusion and delay.", tc: "你可能喜歡把實際工作安排得井井有條，也願意親身支援別人，讓他們少一點混亂和等候。" },
    third: { en: "Helping others use available facilities and resources", tc: "協助別人順利使用現有設施和資源" },
  },
  {
    code: "RCE", character: "36", motif: { en: "Sound check", tc: "試音咪" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "You may value dependable practical work and welcome a say in the time and resources needed to meet standards.", tc: "你可能想把實際工作做得準確可靠，也願意爭取足夠時間和資源，讓團隊有條件達標。" },
    third: { en: "Advocating for quality in budget and deadline decisions", tc: "在成本和期限的討論中為品質發聲" },
  },
  {
    code: "CRE", character: "06", motif: { en: "Owl watch", tc: "貓頭鷹" }, adjective: { en: "Cautious", tc: "謹慎" },
    summary: { en: "You may enjoy keeping track of practical work and negotiating the time, people and resources to keep it moving.", tc: "你可能希望每項實務工作都有人跟進，也樂於協調人手、時間和物資，讓原定安排順利推行。" },
    third: { en: "Negotiating priorities for staffing and equipment", tc: "協調前線人手和資源的優先次序" },
  },
  // Creator · 創作者
  {
    code: "ACR", character: "67", motif: { en: "In the frame", tc: "相框構圖" }, adjective: { en: "Hands-on", tc: "巧手" },
    summary: { en: "You may like giving a creative idea a clear structure and making sure the details survive production.", tc: "你可能喜歡把創作意念整理成完整的設計，並親手確認細節在實際製作時仍能保留。" },
    third: { en: "Taking part in the physical production of a design", tc: "親身掌握設計轉化為成品的過程" },
  },
  {
    code: "CAR", character: "113", motif: { en: "Album binding", tc: "相簿裝訂" }, adjective: { en: "Meticulous", tc: "細緻" },
    summary: { en: "You may enjoy making complex material easy to navigate and refining how people find things in a physical space.", tc: "你可能喜歡把複雜內容整理得清楚易用，也想親手改良它的呈現形式，讓人更快找到需要的部分。" },
    third: { en: "Improving physical layouts, materials and signs", tc: "親身改善標示、空間和物料的安排" },
  },
  {
    code: "ACI", character: "07", motif: { en: "Vinyl record", tc: "黑膠唱片" }, adjective: { en: "Retro", tc: "復古" },
    summary: { en: "You may enjoy creating a sense of order and exploring why certain arrangements help people understand more.", tc: "你可能喜歡用有秩序的形式表達創意，也想了解為何某些安排會令人更容易看懂和記住。" },
    third: { en: "Investigating how structure affects understanding", tc: "研究編排方式如何影響理解" },
  },
  {
    code: "CAI", character: "114", motif: { en: "Archive clipping", tc: "舊報考證" }, adjective: { en: "Inquisitive", tc: "求真" },
    summary: { en: "You may enjoy arranging information for readers and investigating which structures help them make sense of it.", tc: "你可能享受把零散內容整理得容易閱讀，也想探究甚麼樣的結構，能令人真正理解其中的關係。" },
    third: { en: "Studying how readers find and understand information", tc: "研究讀者怎樣搜尋和理解內容" },
  },
  {
    code: "ACS", character: "68", motif: { en: "Feather touch", tc: "觸感羽毛" }, adjective: { en: "Perceptive", tc: "細膩" },
    summary: { en: "You may like arranging content with care and style so that a newcomer can find a way into the subject.", tc: "你可能喜歡用清晰而有美感的方式組織內容，也關心初次接觸的人能不能輕鬆理解。" },
    third: { en: "Helping newcomers follow unfamiliar material", tc: "讓初學者也能跟上內容" },
  },
  {
    code: "CAS", character: "115", motif: { en: "Picture recipe", tc: "圖解食譜" }, adjective: { en: "Friendly", tc: "親切" },
    summary: { en: "You may enjoy arranging information with care so people can find their way through unfamiliar rules.", tc: "你可能希望資料有條理又易讀，尤其享受用清晰的設計減少別人面對陌生程序時的困惑。" },
    third: { en: "Supporting people who are new to the information", tc: "照顧初次接觸資料的人的需要" },
  },
  {
    code: "ACE", character: "69", motif: { en: "Festival fan", tc: "破格舞台" }, adjective: { en: "Bold", tc: "破格" },
    summary: { en: "You may enjoy giving ideas a consistent style and presenting a clear case for others to adopt it.", tc: "你可能喜歡發展有一致風格的構思，也希望靠清楚的編排和有力的表達，爭取團隊認同。" },
    third: { en: "Winning agreement on a shared creative direction", tc: "爭取團隊採納清楚的創作方向" },
  },
  {
    code: "CAE", character: "116", motif: { en: "Cover concept", tc: "前衛封面" }, adjective: { en: "Adventurous", tc: "前衛" },
    summary: { en: "You may enjoy organising complex options into a clear design and using it to help a group reach agreement.", tc: "你可能享受令複雜資訊變得有條理，用清晰的設計呈現選擇，也希望自己的整理有助大家作決定。" },
    third: { en: "Influencing group decisions through clear presentation", tc: "透過清晰的呈現協助團隊達成共識" },
  },
  // Achiever · 實幹家
  {
    code: "ECR", character: "101", motif: { en: "Starting horn", tc: "起跑號角" }, adjective: { en: "Decisive", tc: "果斷" },
    summary: { en: "You may like allocating people and time while staying close enough to the work to see what a team can deliver.", tc: "你可能喜歡決定人手和時間怎樣分配，並親自了解現場限制，讓團隊有條件完成最重要的工作。" },
    third: { en: "Accounting for the actual capacity of front-line staff", tc: "考慮前線實際能夠承擔的工作量" },
  },
  {
    code: "CER", character: "117", motif: { en: "Delivery test", tc: "單車試路" }, adjective: { en: "Steady", tc: "穩健" },
    summary: { en: "You may like coordinating commitments, keeping resources in order and seeing for yourself what the work requires.", tc: "你可能喜歡理清人手、物資和期限，再協調大家的承諾，也希望能親身掌握現場情況。" },
    third: { en: "Adapting resources to conditions on the ground", tc: "按現場實況調整資源安排" },
  },
  {
    code: "ECI", character: "102", motif: { en: "Fundraising pig", tc: "小豬籌款箱" }, adjective: { en: "Curious", tc: "好奇" },
    summary: { en: "You may enjoy setting targets, tracking progress and finding out which decisions explain the results.", tc: "你可能享受定出目標、掌握進度，也想弄清數字背後的原因，知道哪項決定最值得改變。" },
    third: { en: "Investigating why results depart from the plan", tc: "追查進度和預算偏離預期的成因" },
  },
  {
    code: "CEI", character: "118", motif: { en: "Budget keeper", tc: "預算錢罌" }, adjective: { en: "Savvy", tc: "精明" },
    summary: { en: "You may enjoy coordinating complex commitments and exploring which assumptions could put a plan at risk.", tc: "你可能喜歡整理複雜的資源和承諾，協調各方方向，也想分析哪些假設最容易令計劃失準。" },
    third: { en: "Assessing uncertainty behind plans and estimates", tc: "評估計劃背後的不確定因素" },
  },
  {
    code: "ECA", character: "02", motif: { en: "Star timer", tc: "星砂漏" }, adjective: { en: "Creative", tc: "創意" },
    summary: { en: "You may enjoy setting priorities, organising resources and inventing better ways for people to work together.", tc: "你可能喜歡定方向和分配資源，也享受重新設計大家合作的方式，讓複雜計劃更容易推行。" },
    third: { en: "Designing clearer ways to communicate and collaborate", tc: "為合作和溝通設計更清晰的形式" },
  },
  {
    code: "CEA", character: "119", motif: { en: "Milestone posters", tc: "日程海報" }, adjective: { en: "Imaginative", tc: "巧思" },
    summary: { en: "You may like organising resources, negotiating commitments and finding fresh ways to show how each part fits.", tc: "你可能重視清晰的分工和資源安排，喜歡協調不同意見，也享受用有創意的方式讓大家看懂全局。" },
    third: { en: "Inventing ways to make plans clear across teams", tc: "構思讓不同團隊看懂計劃的新方式" },
  },
  {
    code: "ECS", character: "103", motif: { en: "Trip planner", tc: "旅行小隊" }, adjective: { en: "Considerate", tc: "貼心" },
    summary: { en: "You may like directing resources and giving people the time and support to grow into new responsibilities.", tc: "你可能享受掌握大局，安排各人負責的工作，也希望同事有足夠支援和學習機會，能夠承擔責任。" },
    third: { en: "Helping colleagues grow into new responsibilities", tc: "讓同事有機會學會承擔新職責" },
  },
  {
    code: "CES", character: "120", motif: { en: "Welcome bell", tc: "預約小鈴" }, adjective: { en: "Organised", tc: "周到" },
    summary: { en: "You may enjoy coordinating time and responsibilities while considering the support each person needs to deliver.", tc: "你可能喜歡把各方的時間和責任安排妥當，協調資源時，也在意每個人能否承擔分配到的工作。" },
    third: { en: "Helping people meet commitments with the right support", tc: "讓成員有能力和支援履行承諾" },
  },
];
