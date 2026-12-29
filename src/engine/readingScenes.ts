import type { Scene } from "./concertScenes.ts";
import { readingCovers } from "./readingCovers.ts";

// Pair each illustration with the stable source ID rather than its position in filtered results.
// These descriptions name what the characters do. The study findings stay in the bibliography.
export const libraryScene=readingCovers.library;

type ResearchScene=Scene & {intro:{tc:string;en:string}};

export const sourceScenes:Record<string,ResearchScene>={
  "01":{
    intro:{tc:"絲帶舞令你心動，還有哪些活動也想試？把多項活動的喜好放在一起，才看得出六類興趣中哪幾項排在前面。",
      en:"The ribbon dance catches your eye. What else would you pick? Your ratings across many activities build up the six interest scores."},
    id:"source-01",code:"AES",tc:"從多張活動圖卡中，AES 選了最喜歡的絲帶舞。",
    en:"AES chooses the ribbon dance from a spread of activity cards.",
  },
  "02":{
    intro:{tc:"到山上拍照和在工作室選相，可能同樣以藝術型為首。代碼只列出最突出的興趣，計算相似度時會比較全部六項。",
      en:"Shooting outdoors and editing in a studio might both put A first. The code shows the leading interests. The match compares all six."},
    id:"source-02",code:"CAI",tc:"CAI 對照外出攝影和在工作室選相的照片。",
    en:"CAI compares photos of field photography and studio picture editing.",
  },
  "03":{
    intro:{tc:"陶杯還是歪的，已經想再做一隻了嗎？想不想再試，跟現在做得多好，可以有兩個不同的答案。",
      en:"The cup leans to one side. Do you already want to make another? How much you enjoy it and how well you do it can have different answers."},
    id:"source-03",code:"RAC",tc:"RAC 笑着再拉一個陶杯，旁邊放着幾個歪了的試作品。",
    en:"RAC tries another cup on the pottery wheel beside some lopsided first attempts.",
  },
  "04":{
    intro:{tc:"喜歡修理單車，工作時有多少機會親手調校車輪？了解環境讓你做甚麼，有助看清興趣可以在哪裏發揮。",
      en:"If you love fixing bikes, how often would you actually get to adjust a wheel here? What a workplace lets you do matters too."},
    id:"source-04",code:"RES",tc:"同伴扶着車輪，RES 用扳手調校輪軸。",
    en:"A friend holds the wheel steady while RES adjusts the axle.",
  },
  "05":{
    intro:{tc:"合上書，試試向朋友說明小鳥怎樣長大。說到哪裏需要重新翻書？那一段值得再看一遍。",
      en:"Close the book and tell a friend how a bird grows. Where do you reach for the book again? That’s a useful place to revisit."},
    id:"source-05",code:"IAC",tc:"IAC 合上書，憑記憶向同學解釋小鳥怎樣長大。",
    en:"With the book closed, IAC explains how a bird grows from memory.",
  },
  "06":{
    intro:{tc:"看完第一隻紙鶴怎樣摺，拿一張新紙自己試。哪一步要回頭看？這次留意一下為甚麼要這樣摺。",
      en:"Watch the first crane take shape, then try a fresh sheet. Which fold makes you look back? This time, look for the reason behind it."},
    id:"source-06",code:"RAI",tc:"RAI 參照黃色紙鶴，自己動手摺一隻藍色的。",
    en:"RAI studies a yellow paper crane while folding a blue one.",
  },
  "07":{
    intro:{tc:"第一次在望遠鏡裏看見月亮，可能令人驚喜。過了幾晚，甚麼會讓你再上天台，翻開那本月相簿？",
      en:"The first sight of the moon through a telescope can be thrilling. A few nights later, what makes you return to the rooftop and open that notebook again?"},
    id:"source-07",code:"AIC",tc:"AIC 又來到天台觀星，旁邊的筆記簿已有幾幅月相圖。",
    en:"AIC returns to the rooftop telescope beside a notebook of moon sketches.",
  },
  "08":{
    intro:{tc:"由籃球轉打羽毛球，你還是最期待陪新手練習嗎？換了活動仍然想做的那一部分，可能就是一條興趣線索。",
      en:"If you switched from basketball to badminton, would coaching a beginner still be your favourite part? What stays appealing across activities is a useful clue."},
    id:"source-08",code:"SIR",tc:"SIR 在球場陪新手練習投籃，旁邊的球袋露出羽毛球拍。",
    en:"SIR helps a beginner shoot a basket. Badminton rackets peek out of the kitbag.",
  },
  "09":{
    intro:{tc:"拿着隊衫和初稿，試向朋友說明自己負責的部分。聽完後，對方能說出哪個決定是你做的嗎？",
      en:"Show a friend the jersey and the first sketch. After your practice pitch, can they tell which design decision was yours?"},
    id:"source-09",code:"ARE",tc:"ARE 展示隊衫和設計初稿，聽取同伴的意見。",
    en:"ARE shows a jersey and its early design to a friend for feedback.",
  },
  "10":{
    intro:{tc:"除了紙花成品，作品集還可以留下修改過程。選一處跟職位有關的改動，說說當時遇到甚麼，又怎樣取捨。",
      en:"Keep a revision beside the finished paper flower. Pick one change that matters to the role and talk through the decision behind it."},
    id:"source-10",code:"CAR",tc:"CAR 在面試時打開作品集，展示紙花的製作過程。",
    en:"CAR shows an interviewer how a paper flower took shape in a portfolio.",
  },
  "11":{
    intro:{tc:"和隊友畫出划艇路線。原本想在哪裏轉向？實際在哪裏轉了？先找出兩者的差距，再商量下次怎樣配合。",
      en:"Draw the route in the sand. Where had you planned to turn, and where did you turn? That gap gives the team something concrete to work on."},
    id:"source-11",code:"RSI",tc:"RSI 和隊友在沙上重畫划艇路線，一起檢討。",
    en:"RSI and a teammate trace their paddling route in the sand to review it.",
  },
  "12":{
    intro:{tc:"把「溝通良好」放回工作現場。旅客需要一條無梯級的路線，你會先問甚麼，再怎樣用地圖說清楚？",
      en:"What does ‘good communication’ look like here? A traveller needs a step-free route. What would you ask first, and how would you explain the route on a map?"},
    id:"source-12",code:"SCA",tc:"SCA 和使用輪椅的旅客一起看地圖，解釋無障礙路線。",
    en:"SCA explains a step-free route on a map to a traveller who uses a wheelchair.",
  },
  "13":{
    intro:{tc:"同一幅壁畫，有人最享受配色，有人想召集街坊，也有人喜歡陪新手畫第一筆。你會想加入哪一部分？",
      en:"One mural, several interests. Would you rather choose the colours, rally neighbours or help a first-time painter make their first mark?"},
    id:"source-13",code:"ESA",tc:"ESA 召集同伴，有人畫海浪，有人遞上畫筆。",
    en:"ESA brings a mural team together. One paints waves while another offers a brush.",
  },
  "14":{
    intro:{tc:"鏡頭前有人設計隊衫，鏡頭後有人決定怎樣拍。兩邊都有創作空間，哪一邊會令你忘了時間？",
      en:"One person designs a team jersey. Another decides how to film it. Both get to create. Which side of the camera would make you lose track of time?"},
    id:"source-14",code:"AER",tc:"AER 架起攝影機，拍攝同伴設計的隊衫。",
    en:"AER frames a shot while a teammate works on the jersey design.",
  },
  "15":{
    intro:{tc:"「想研究車輪為何卡住」和「想從事維修工作」，聽起來相近，回答可以不同。比較兩份結果時，先看看題目問的是甚麼。",
      en:"‘Would I enjoy finding out why this wheel sticks?’ and ‘Would I like a repair job?’ can get different answers. Compare the questions as well as the results."},
    id:"source-15",code:"RIC",tc:"RIC 拿起模型車的車輪，細看輪軸。",
    en:"RIC takes a close look at a model car’s wheel and axle.",
  },
  "16":{
    intro:{tc:"想帶領大家種植，說的是你喜歡的工作。聽到隊友有另一個選址建議時，你習慣怎樣回應？這才談到工作風格。",
      en:"Wanting to lead the planting tells you about an interest. How do you respond when a teammate suggests another spot? That gets closer to work style."},
    id:"source-16",code:"ERC",tc:"ERC 放下水壺，聽同伴提議把幼苗種在哪裏。",
    en:"ERC pauses to hear a teammate’s suggestion about where to put the seedlings.",
  },
  "17":{
    intro:{tc:"職位要求「準確量度」。試着挑一件常用零件，示範怎樣讀取卡尺和覆核結果，讓面試官看見這項能力。",
      en:"The role calls for accurate measurement. Demonstrating how you read the callipers and check a part gives the interviewer something they can observe."},
    id:"source-17",code:"CRI",tc:"CRI 在面試時示範用卡尺量度零件。",
    en:"CRI demonstrates how to measure a part with callipers during an interview.",
  },
  "18":{
    intro:{tc:"一道菜完成了，旁邊還有一疊碗。即使烹飪很合興趣，整個工作天還有哪些部分會影響你的滿足感？",
      en:"The dish is ready. There’s a stack of bowls waiting. Even if cooking is a great match, what else about the working day would affect how you feel?"},
    id:"source-18",code:"ERS",tc:"ERS 看看剛做好的菜，再望向一疊待洗的碗。",
    en:"ERS considers a finished dish and a pile of bowls still to wash.",
  },
  "19":{
    intro:{tc:"把三張照片分開看。你想拍甚麼？喜歡在哪種環境工作？下一年還想學會甚麼？三個答案未必指向同一份工作。",
      en:"Look at the photos one at a time. What do you want to film? Where would you like to work? What would you like to learn next year?"},
    id:"source-19",code:"AER",tc:"AER 用照片分別記下拍攝工作、工作環境和學習經歷。",
    en:"AER lays out pictures of filming, the workplace and learning on the job.",
  },
  "20":{
    intro:{tc:"想想最想再做的活動。霍蘭德代碼把得分最高的興趣放在首位，其餘兩項按分數排列。同分時可以保留多種次序。",
      en:"Think about what you’d do again. The highest interest score comes first in a Holland code, followed by the next two. Ties can leave more than one order open."},
    id:"source-20",code:"RCE",tc:"RCE 把代表不同活動的三張圖卡按喜好排好。",
    en:"RCE puts three activity cards in order of preference.",
  },
  "21":{
    intro:{tc:"摺紙時，你可能又愛動手，又愛設計造型。六角形幫你比較各類興趣的關係，相隔幾格並不能量出你有多喜歡。",
      en:"Folding paper can appeal to both the maker and the designer in you. The hexagon suggests how interests relate. Counting spaces won’t measure how much you enjoy either one."},
    id:"source-21",code:"IES",tc:"IES 和同伴坐在圓墊上，比較紙船和紙鶴，四周放了不同活動的用品。",
    en:"IES and a friend compare paper boats and a crane. Objects for different activities surround them on a round mat.",
  },
  "22":{
    intro:{tc:"喜歡試驗船帆角度，一星期的課堂有多少時間可以動手測試？興趣配合和持續就讀有輕微關聯，課程內容值得細看。",
      en:"Love experimenting with sail angles? Check how much testing happens in a typical week. Interest fit has a small association with staying on a course."},
    id:"source-22",code:"IRA",tc:"IRA 在水槽試驗船帆角度，觀察小船怎樣移動。",
    en:"IRA tries a sail angle in the water tank and watches the boat move.",
  },
  "23":{
    intro:{tc:"以前愛畫街角的郵筒，現在想用它說故事。再做測驗時，哪些活動仍然吸引你？哪些是最近才開始喜歡的？",
      en:"You used to draw the neighbourhood postbox. Now you want to tell its story. Which interests have stayed with you, and which have grown lately?"},
    id:"source-23",code:"ASI",tc:"ASI 翻看昔日的郵筒畫作，今天想讓它成為漫畫的主角。",
    en:"ASI revisits an old postbox sketch and imagines a new comic about it.",
  },
  "24":{
    intro:{tc:"指南針指示方向，岔路仍然有得選。相似度高的職業值得先了解，百分比不代表你日後入行的機會。",
      en:"The compass gives a direction. The fork still offers choices. A high match is a reason to explore a job. Your chances of entering it are a separate question."},
    id:"source-24",code:"REI",tc:"REI 手持指南針，在通往天文台和海港的岔路前停一停。",
    en:"REI pauses with a compass where paths lead to the observatory and the harbour.",
  },
  "25":{
    intro:{tc:"你喜歡為人盛一碗熱湯。連續做了一個上午，還想繼續嗎？選工作時，也可以想想這件事做多少才剛好。",
      en:"You enjoy serving someone a bowl of hot soup. After a full morning, would you want another round? Consider how much of an activity feels right."},
    id:"source-25",code:"SEC",tc:"SEC 在兩輪送湯之間歇一歇，旁邊還有一疊碗。",
    en:"SEC takes a break between rounds of serving soup beside a stack of bowls.",
  },
  "26":{
    intro:{tc:"看廚師的工作短片時，先留意備料、出菜和分工。哪一刻你想走進畫面試試？記下那個動作，再找有相同職責的工作。",
      en:"Watch the chef prepare, serve and coordinate with others. When do you want to step into the picture? Look for that task in other jobs too."},
    id:"source-26",code:"EIR",tc:"EIR 觀看廚師的工作短片，記下看到的工序。",
    en:"EIR takes notes while watching a video of a chef at work.",
  },
  "27":{
    intro:{tc:"拿起畫筆讓你投入，準時下班讓你可以陪家人。前者說明你喜歡做甚麼，後者說明甚麼工作條件對你重要。",
      en:"Painting holds your attention. Finishing on time lets you be with family. One tells you about an interest, the other about a condition you value."},
    id:"source-27",code:"ISE",tc:"ISE 用天秤比較畫筆與時鐘，想想喜歡的活動和重視的時間。",
    en:"ISE weighs a paintbrush against a clock, considering creative work and personal time.",
  },
  "28":{
    intro:{tc:"走進溫室，先想想自己喜歡怎樣照料植物，再看看園丁每天實際做甚麼。用同一套興趣名稱，兩邊就可以逐項比較。",
      en:"In the greenhouse, compare how you like caring for plants with what the gardener does each day. The same interest labels give you a way to compare the two."},
    id:"source-28",code:"SRI",tc:"SRI 帶着小盆栽走進社區溫室，園丁示範日常育苗工作。",
    en:"SRI brings a potted plant to a greenhouse and sees the work of raising seedlings.",
  },
  "29":{
    intro:{tc:"眼前的小路清楚，山後的去向還未看得見。研究對六類興趣和排列次序的支持較多，單靠它們預測個人去向就有限。",
      en:"You can see the near path more clearly than the distant one. Evidence is stronger for the six interests and their order than for predicting one person’s destination."},
    id:"source-29",code:"REI",tc:"REI 核對地圖和指南針。近處的路清楚，遠處的路仍藏在霧裏。",
    en:"REI checks a map and compass. The near path is clear, the distance misty.",
  },
  "30":{
    intro:{tc:"畫面具、演戲、教同伴，三樣都喜歡。把它們放在一起，你有沒有看見一個很想試的方向？分數接近也可以有清晰的想法。",
      en:"Making masks, performing and teaching a friend can all appeal. What would you like to do that brings them together? Close scores can go with a clear sense of direction."},
    id:"source-30",code:"SAR",tc:"SAR 喜歡繪畫和表演，也很享受教同伴用狐狸面具演戲。",
    en:"SAR shares a love of art and theatre by showing a friend how to perform with a fox mask.",
  },
};

export const articleScenes:Record<string,Scene>={
  "first-letter":{
    id:"blog-first-letter",code:"AES",tc:"AES 把畫下來的弧線變成舞台上的絲帶動作。",
    en:"AES turns a curve from a sketchbook into a ribbon dance on stage.",
  },
  "opposite-interests":{
    id:"blog-opposite-interests",code:"RSI",tc:"RSI 扶穩小艇，讓同伴自己試划。",
    en:"RSI steadies the kayak while a friend tries the paddle.",
  },
  "ordinary-week":{
    id:"blog-ordinary-week",code:"IAE",tc:"IAE 坐在校園錄音室，對照錄音和筆記。",
    en:"IAE compares recordings with notes in the campus studio.",
  },
  "changing-interests":{
    id:"blog-changing-interests",code:"ASI",tc:"ASI 帶着以前的畫作，在街上畫出新的故事。",
    en:"ASI brings an old drawing along and sketches a new street story.",
  },
  "highest-match":{
    id:"blog-highest-match",code:"IRC",tc:"IRC 一手拿着有星號的實驗室職業卡，一手拿着觀鳥的圖片。",
    en:"IRC holds a starred laboratory card in one hand and a birdwatching picture in the other.",
  },
  "how-much-helping":{
    id:"blog-how-much-helping",code:"SIA",tc:"SIA 戴着耳筒，在黃昏的海旁靜靜休息。",
    en:"SIA sits quietly with headphones by the harbour at dusk.",
  },
  "family-conversation":readingCovers.blog,
  "many-interests":{
    id:"blog-many-interests",code:"SAI",tc:"SAI 陪朋友用雲和陽光畫出心情。",
    en:"SAI helps a friend draw a feeling with clouds and sunshine.",
  },
};

export const guideScenes:Record<string,Scene>={
  "cover":readingCovers.guide,
  "fit":{
    id:"guide-fit",code:"SIA",tc:"SIA 陪人調校收音機，另一邊的 RCI 獨自測試零件。",
    en:"SIA helps someone tune a radio while RCI tests parts independently.",
  },
  "eas":{
    id:"guide-eas",code:"EAS",tc:"EAS 在台前領舞，帶領同伴一起綵排。",
    en:"EAS leads the group through the movements of a dance.",
  },
  "score":{
    id:"guide-score",code:"CIA",tc:"CIA 看着活動圖卡，撥動算盤上的珠子。",
    en:"CIA moves a bead on an abacus while reviewing activity cards.",
  },
  "choices":{
    id:"guide-choices",code:"RIA",tc:"RIA 帶着花燈，向導師了解扎作課程。",
    en:"RIA takes a lantern along to ask a tutor about a craft course.",
  },
};

export const chapterScenes:Record<string,Scene>={
  interests:guideScenes.fit, hexagon:sourceScenes["21"], code:sourceScenes["20"],
  score:guideScenes.score, jobs:sourceScenes["02"], choices:guideScenes.choices,
};
