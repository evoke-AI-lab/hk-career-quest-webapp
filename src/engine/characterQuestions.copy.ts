import type { Lang } from "../types/career.ts";

// Invite a reader to test the third interest in the character's own scene.
// An answer is optional. It never assigns a role or changes a ranking.
export const characterQuestions:Readonly<Record<string, Record<Lang,string>>> = {
  ACE: {
    tc:"準備好展覽方案後，親自向場地負責人推介也吸引你嗎？",
    en:"After preparing the plan, would you look forward to pitching it to the venue?",
  },
  ACI: {
    tc:"照片已經能帶出故事，你還想查出拍攝的確實地點嗎？",
    en:"If the photo already told the story, would you still want to find the exact location?",
  },
  ACR: {
    tc:"照片次序已定，你也想接手裝裱和掛畫嗎？",
    en:"Once the order is set, would you like to frame and hang the prints yourself?",
  },
  ACS: {
    tc:"佈展完成後，你也想親自帶年輕觀眾看照片嗎？",
    en:"After arranging the exhibition, would you like to guide young visitors through the photographs?",
  },
  AEC: {
    tc:"構思獲採納後，編排放映時間也是你想接手的部分嗎？",
    en:"Once the idea is approved, would you enjoy putting together the screening schedule?",
  },
  AEI: {
    tc:"哪款海報多人喜歡已經知道了，你還想查清楚原因嗎？",
    en:"Once you know which poster was more popular, would you want to find out why?",
  },
  AER: {
    tc:"有人可以代勞，你還想親手把銀幕架起來嗎？",
    en:"If someone else offered to set up the screen, would you still want a hand in building it?",
  },
  AES: {
    tc:"如果活動已經籌備好，你還想花時間帶新義工熟習工作嗎？",
    en:"Once the event is ready, would you enjoy showing a new volunteer what to do?",
  },
  AIC: {
    tc:"剪輯完成後，為街聲分門別類也會帶來滿足感嗎？",
    en:"Once the edit is done, would you find it satisfying to catalogue the street sounds?",
  },
  AIE: {
    tc:"如果要向人推介這段錄音才能繼續製作，你會期待這一步嗎？",
    en:"Would pitching the sample to secure a series be a part you would look forward to?",
  },
  AIR: {
    tc:"除了構思聲音效果，調校咪高峰和現場收音也吸引你嗎？",
    en:"Besides imagining the sound, would you enjoy setting up the microphone and recording on site?",
  },
  AIS: {
    tc:"你更想繼續寫故事，還是留時間回答小朋友聽完後的問題？",
    en:"Would you rather write another scene or spend time answering the children’s questions about it?",
  },
  ARC: {
    tc:"畫好圖案後，把不同配色整理成一套色辦也有趣嗎？",
    en:"After drawing the patterns, would you enjoy arranging the colours into a swatch book?",
  },
  ARE: {
    tc:"做出樣辦後，你會想親自向店主提案嗎？",
    en:"After making the sample, would you like to pitch it to the shop yourself?",
  },
  ARI: {
    tc:"除了袋的外形，你也想研究手挽長短會帶來甚麼分別嗎？",
    en:"Besides the look of the bag, would you want to investigate the effect of handle length?",
  },
  ARS: {
    tc:"如果朋友喜歡另一款圖案，你還會想陪他試縫嗎？",
    en:"Would you enjoy helping a friend sew a pattern even if they chose a different design?",
  },
  ASC: {
    tc:"完成漫畫後，你還想按常見問題逐篇分類嗎？",
    en:"After drawing the comic, would you like to organise the strips by the questions they answer?",
  },
  ASE: {
    tc:"除了親自畫漫畫，你也想說服其他人一起投稿嗎？",
    en:"Alongside drawing the comic, would you enjoy persuading others to contribute?",
  },
  ASI: {
    tc:"新成員喜歡這篇漫畫，你還想知道它解答了甚麼問題嗎？",
    en:"If newcomers liked the comic, would you still want to investigate which questions it answered?",
  },
  ASR: {
    tc:"漫畫畫好後，你會期待親手把展板佈置好嗎？",
    en:"When the comic is drawn, would you look forward to putting the welcome board together?",
  },
  CAE: {
    tc:"展品和標籤都齊備了，你會想接手統籌佈展義工嗎？",
    en:"Once the prints and labels are ready, would you want to coordinate the volunteers?",
  },
  CAI: {
    tc:"如果年份不詳也可以展出，你還想翻查舊報紙嗎？",
    en:"If the photo could go on display undated, would you still want to search the archives?",
  },
  CAR: {
    tc:"相片編好號碼後，你會想親手把每個相架掛到合適的位置嗎？",
    en:"Once the photos are numbered, would you enjoy mounting every frame in its place?",
  },
  CAS: {
    tc:"展覽已有索引，你還會享受陪街坊逐張找舊照片嗎？",
    en:"Even with an index available, would you enjoy looking through photos with a visitor?",
  },
  CEA: {
    tc:"控制印刷費用時，你會想親自構思另一種佈展方法嗎？",
    en:"To keep printing costs down, would you enjoy sketching a different exhibition layout?",
  },
  CEI: {
    tc:"即使總開支仍在預算內，你還想查清印刷費相差在哪裏嗎？",
    en:"Even if the total were within budget, would you want to investigate the printing difference?",
  },
  CER: {
    tc:"完成報價和採購後，你還想在現場跟大家一起裝展板嗎？",
    en:"After pricing and ordering the materials, would you enjoy installing the panels with the team?",
  },
  CES: {
    tc:"表格和分工安排好後，你想留下來帶新組員做一次嗎？",
    en:"When the forms and roles are ready, would you enjoy walking a new team member through the process?",
  },
  CIA: {
    tc:"資料已核對好，你會想自己設計月曆上的鳥類圖案嗎？",
    en:"When the records are checked, would you like to design the bird symbols on the calendar?",
  },
  CIE: {
    tc:"找出記錄方式的差異後，你會想召集各隊商議統一格式嗎？",
    en:"After identifying inconsistencies, would you want to get all the teams to agree on one form?",
  },
  CIR: {
    tc:"整理紀錄和親身到步道點算，你想把多少時間放在戶外？",
    en:"How much of the survey would you want to spend counting birds outdoors?",
  },
  CIS: {
    tc:"除了核對紀錄，你也想陪新組員練習填表嗎？",
    en:"In addition to checking the records, would you like to help a new observer fill one in?",
  },
  CRA: {
    tc:"除了列清單，你也會想把工具的位置畫出來嗎？",
    en:"As well as making a list, would you enjoy drawing a visual layout for the case?",
  },
  CRE: {
    tc:"流程定好後，你還想負責分派工作和跟進各組嗎？",
    en:"After planning the setup, would you enjoy assigning jobs and following up with the teams?",
  },
  CRI: {
    tc:"清單核對好後，你會想從以往紀錄找出最常出事的批次嗎？",
    en:"After checking the inventory, would you want to investigate which batch fails most often?",
  },
  CRS: {
    tc:"看着對方學會自己錄音，會令整理器材這件事更有意思嗎？",
    en:"Would helping the borrower record independently make preparing the kit more rewarding?",
  },
  CSA: {
    tc:"資料核對無誤後，你也想設計一封更易看懂的確認信嗎？",
    en:"After checking the details, would you enjoy redesigning the confirmation message?",
  },
  CSE: {
    tc:"除了處理當天預約，你會期待向同事提議新的候補辦法嗎？",
    en:"Beyond handling the day’s bookings, would you look forward to proposing a new system?",
  },
  CSI: {
    tc:"把空缺補上後，你還想研究哪些時段最容易有人取消嗎？",
    en:"After filling the open places, would you like to investigate the pattern of cancellations?",
  },
  CSR: {
    tc:"確認預約和解答問題後，你還想接手調校設備嗎？",
    en:"After confirming the booking and answering questions, would you enjoy adjusting the equipment?",
  },
  EAC: {
    tc:"大家定好宣傳方向後，逐一跟進交稿日期對你有吸引力嗎？",
    en:"Once everyone agrees on the campaign, would you enjoy keeping track of deadlines?",
  },
  EAI: {
    tc:"如果入場人數達標，你還想知道哪種宣傳最有效嗎？",
    en:"If all the seats were filled, would you still want to know which campaign worked best?",
  },
  EAR: {
    tc:"分好工作後，你會想留在入口一起動手佈置嗎？",
    en:"After assigning roles, would you join the crew building the entrance display?",
  },
  EAS: {
    tc:"你會享受一對一陪新主持練習，還是較想統籌整晚活動？",
    en:"Would you enjoy coaching a new host one to one as much as leading the whole evening?",
  },
  ECA: {
    tc:"落實經費後，你會想參與入口設計，還是交給設計組發揮？",
    en:"Once funds are agreed, would you enjoy designing the entrance or leave it to the design team?",
  },
  ECI: {
    tc:"展覽沒有超支，你還會想研究哪種宣傳最划算嗎？",
    en:"If the exhibition stayed in budget, would you still want to investigate which campaign worked best?",
  },
  ECR: {
    tc:"如果預算足夠請人搭架，你還想自己動手做嗎？",
    en:"If the budget covered hiring a builder, would you still want to assemble the stand yourself?",
  },
  ECS: {
    tc:"除了分配經費，你也有興趣陪第一次管數的義工練習嗎？",
    en:"Besides allocating funds, would you enjoy showing a new volunteer how to check receipts?",
  },
  EIA: {
    tc:"匯報試行結果時，構思一幅路線圖會令你更期待嗎？",
    en:"When reporting the trial, would you look forward to illustrating how the route changed?",
  },
  EIC: {
    tc:"比起提出分流建議，你有多想負責往後的記錄安排？",
    en:"How much would you enjoy setting up the daily record system compared with proposing the change?",
  },
  EIR: {
    tc:"團隊同意分流後，你會想和他們一起在地上貼出路線嗎？",
    en:"When the team agrees on two queues, would you enjoy marking the routes on the floor?",
  },
  EIS: {
    tc:"試行順利後，你還想逐一教新助手怎樣帶人排隊嗎？",
    en:"Once the trial runs smoothly, would you enjoy coaching new helpers one at a time?",
  },
  ERA: {
    tc:"分配好人手後，你想決定整排攤位看起來是怎樣的嗎？",
    en:"After organising the crew, would you also like to decide how the stalls should look together?",
  },
  ERC: {
    tc:"帶隊搭建和逐一記錄進度，哪一部分你更願意長期負責？",
    en:"Which would you enjoy taking responsibility for regularly, leading the build or keeping the progress log?",
  },
  ERI: {
    tc:"開市後，你想繼續指揮現場，還是停下來研究人流？",
    en:"Once the market opens, would you enjoy stepping aside to investigate the queue?",
  },
  ERS: {
    tc:"進度順利時，你還會想留時間讓新組員多練一次嗎？",
    en:"If the build were on schedule, would you set aside time to coach a new member through another try?",
  },
  ESA: {
    tc:"比起主持第一節，你有多想自己構思角色扮演的內容？",
    en:"How much would you enjoy writing the role-play compared with leading the first session?",
  },
  ESC: {
    tc:"開班後，定期更新義工更表是你願意留下來做的事嗎？",
    en:"Once the club opens, would you like to keep the weekly rota up to date?",
  },
  ESI: {
    tc:"統籌輔導組之外，你也想翻看練習找出大家共同的難處嗎？",
    en:"As well as running the club, would you enjoy analysing the learners’ work for recurring problems?",
  },
  ESR: {
    tc:"義工已經到齊，你還想留時間親手做教具嗎？",
    en:"With the tutors in place, would you like to spend time building a teaching aid?",
  },
  IAC: {
    tc:"完成導賞後，你還想為每段旁白整理出處嗎？",
    en:"After finishing the walk, would you enjoy cataloguing the source for each part of the narration?",
  },
  IAE: {
    tc:"故事錄好了，爭取讓社區中心採用也會令你興奮嗎？",
    en:"When the recording is ready, would you enjoy persuading a centre to feature the walk?",
  },
  IAR: {
    tc:"如果已有現成錄音，你還想拿着器材到舊街親自錄一遍嗎？",
    en:"If recordings were already available, would you still want to take the equipment out on the street?",
  },
  IAS: {
    tc:"完成導賞錄音後，你還想陪一位聽眾邊走邊解答問題嗎？",
    en:"Once the audio is ready, would you like to walk with a listener and answer their questions?",
  },
  ICA: {
    tc:"找出季節規律後，你還想設計一幅圖把鳥蹤畫出來嗎？",
    en:"After finding a seasonal pattern, would you enjoy illustrating it for others?",
  },
  ICE: {
    tc:"整理好缺漏後，你想接手召集下一季的調查隊嗎？",
    en:"Once the gaps are clear, would you want to recruit a survey team for next season?",
  },
  ICR: {
    tc:"如果有足夠的觀鳥紀錄可供分析，你還會想親自到現場點算嗎？",
    en:"With enough survey data to analyse, would you still want to go out and count the birds?",
  },
  ICS: {
    tc:"除了自己查核，你也想教新手分辨紀錄中的空白和零嗎？",
    en:"As well as checking the data, would you enjoy explaining the difference between a blank and a zero?",
  },
  IEA: {
    tc:"分流方案已經通過，你想親自設計指示牌嗎？",
    en:"Once the extra queue is agreed, would you like to design the signs for it?",
  },
  IEC: {
    tc:"第一天的輪候時間縮短了，你願意之後每天都記錄嗎？",
    en:"If the queue moved faster on day one, would you enjoy keeping daily records for the rest of the trial?",
  },
  IER: {
    tc:"方案獲同意後，親手重新佈置排隊路線也吸引你嗎？",
    en:"Once the trial is approved, would you want to rearrange the barriers yourself?",
  },
  IES: {
    tc:"除了觀察輪候時間，你想跟第一次來的人走一次新路線嗎？",
    en:"Besides measuring wait times, would you like to guide a newcomer through the new queue?",
  },
  IRA: {
    tc:"原因弄清楚了，你會想設計一幅讓人一眼看懂的圖嗎？",
    en:"Once the cause is clear, would you enjoy illustrating how the car turns?",
  },
  IRC: {
    tc:"在幾次試車之間，用同一套方法整理結果會令你更投入嗎？",
    en:"Would you enjoy recording each run in the same format so you can compare them?",
  },
  IRE: {
    tc:"驗證原因後，你想把結果交給組員，還是主持下一步的決定？",
    en:"After the test, would you prefer to share the findings or lead the decision on the next part?",
  },
  IRS: {
    tc:"知道答案後，你也享受陪同學慢慢推理的過程嗎？",
    en:"Once you know the answer, would you enjoy helping a classmate reason it through?",
  },
  ISA: {
    tc:"解釋過數字後，你會想設計另一種圖讓人容易看出差異嗎？",
    en:"After explaining the figures, would you enjoy designing another way to show the difference?",
  },
  ISC: {
    tc:"除了教人看懂水費單，你想每月更新同一張紀錄表嗎？",
    en:"Alongside explaining the bill, would you enjoy updating the same log each month?",
  },
  ISE: {
    tc:"弄清楚用水量增加的原因後，你也想動員街坊試一個改善方案嗎？",
    en:"Once the rise is explained, would you enjoy persuading neighbours to try a change together?",
  },
  ISR: {
    tc:"聽完解釋，對方已明白圖表，你自己還想去讀一次水錶嗎？",
    en:"When the chart makes sense to the reader, would you still want to take a meter reading yourself?",
  },
  RAC: {
    tc:"如果只做一個袋就夠，你還會享受整理紙樣的過程嗎？",
    en:"If one bag were enough, would you still enjoy keeping an accurate pattern?",
  },
  RAE: {
    tc:"成品做好後，向別人介紹賣點也令你期待嗎？",
    en:"Once the bag is finished, would you look forward to making the case for selling it?",
  },
  RAI: {
    tc:"做出喜歡的袋形後，你還想找出哪種布料最能保持原形嗎？",
    en:"Once you like the shape, would you want to test which fabric holds it best?",
  },
  RAS: {
    tc:"親手縫一個袋和陪別人學縫，哪一部分你更想再做？",
    en:"Which would you repeat, sewing your own bag or helping someone learn to sew theirs?",
  },
  RCA: {
    tc:"器材已經分類好，你還想為每件設計圖示嗎？",
    en:"With the equipment sorted, would you want to design a set of icons for it?",
  },
  RCE: {
    tc:"兩隊同時想借機，你會想親自跟他們商量安排嗎？",
    en:"If two teams wanted the projector at once, would you want to negotiate an arrangement?",
  },
  RCI: {
    tc:"找到一條能用的接線後，你還想查清楚之前為何斷聲嗎？",
    en:"After finding a working cable, would you still want to know why the sound cut out?",
  },
  RCS: {
    tc:"檢查完器材，留下來陪借用者試接一次也吸引你嗎？",
    en:"After checking the kit, would you like to stay and help the borrower connect it?",
  },
  REA: {
    tc:"攤位已經穩固實用，你會想再花時間設計招牌嗎？",
    en:"With a sturdy stall in place, would you want to spend time designing its sign?",
  },
  REC: {
    tc:"市集結束後，你願意負責把零件點算清楚嗎？",
    en:"Would you enjoy checking every part back in when the market closes?",
  },
  REI: {
    tc:"如果兩款支架都能用，你還會想量度哪款搭得快一點嗎？",
    en:"If both frames worked, would you want to time which one goes up faster?",
  },
  RES: {
    tc:"除了搭好攤架，你也會享受教下一位檔主收架嗎？",
    en:"Besides building the stall, would you enjoy teaching the next person to fold it away?",
  },
  RIA: {
    tc:"車子走直後，你會想花時間設計車身圖案嗎？",
    en:"When the car runs straight again, would you enjoy designing the graphics on it?",
  },
  RIC: {
    tc:"如果下次要再修車，你會樂意保留每次調校的數據嗎？",
    en:"Would keeping a log of each adjustment make this repair more satisfying for you?",
  },
  RIE: {
    tc:"修好一架車已經足夠，還是你也想爭取全隊採用這個做法？",
    en:"Would fixing one car be enough, or would you also want to pitch the fix to the team?",
  },
  RIS: {
    tc:"如果伙伴也想學，你會想讓他動手，自己在旁指導嗎？",
    en:"Would you enjoy guiding a teammate through the repair while they handle the tools?",
  },
  RSA: {
    tc:"示範過一次後，你會想再畫一張讓新手帶走的圖解嗎？",
    en:"After the demonstration, would you like to draw a guide the learner can take home?",
  },
  RSC: {
    tc:"新手已經學會了，你還想留下一份下次可以照着做的清單嗎？",
    en:"Once the learner can make the box, would you enjoy leaving a checklist for next time?",
  },
  RSE: {
    tc:"一對一示範後，你還想把這次練習辦成小組活動嗎？",
    en:"After a one-to-one demonstration, would you enjoy turning it into a group workshop?",
  },
  RSI: {
    tc:"如果新手已經摺到另一個紙盒，你還想檢查上一個為何歪了嗎？",
    en:"If the learner made a second box successfully, would you still want to find out why the first tilted?",
  },
  SAC: {
    tc:"大家熟悉了環境，你還想整理這些小地圖給下一批新人嗎？",
    en:"Once the group knows its way around, would you like to sort the maps for the next newcomers?",
  },
  SAE: {
    tc:"你會較享受陪一個人畫畫，還是主持全組的作品分享？",
    en:"Would you prefer helping one person draw or leading the whole group in sharing their work?",
  },
  SAI: {
    tc:"聽過每個人的介紹後，你還想看看這些圖有甚麼共通點嗎？",
    en:"After hearing each person’s story, would you enjoy looking for patterns across the drawings?",
  },
  SAR: {
    tc:"大家畫好喜歡的地方後，你會想一起剪貼成一幅地圖嗎？",
    en:"Once the group has drawn their favourite places, would you enjoy making a map from the drawings?",
  },
  SCA: {
    tc:"除了口頭講解，你會想設計一張讓人帶走的流程圖嗎？",
    en:"Alongside explaining the booking, would you like to design a guide people can take home?",
  },
  SCE: {
    tc:"當現有時段都不合適，你想代表參加者爭取加開一節嗎？",
    en:"If no slot worked, would you enjoy making the case for an extra session?",
  },
  SCI: {
    tc:"替這位參加者解決問題後，你還想知道其他人有沒有同樣困難嗎？",
    en:"Once this person has a booking, would you still want to investigate where others get stuck?",
  },
  SCR: {
    tc:"替人預約好活動室後，你也想親自把場地佈置妥當嗎？",
    en:"After helping someone book the room, would you like to set it up yourself?",
  },
  SEA: {
    tc:"義工和學生已經配對好，你會期待親自設計一個遊戲嗎？",
    en:"Once tutors and learners are paired, would you look forward to inventing a game?",
  },
  SEC: {
    tc:"除了跟學生溫習，你也會享受整理每個人的進度表嗎？",
    en:"Besides tutoring, would you enjoy maintaining an individual record for each learner?",
  },
  SEI: {
    tc:"輔導班運作順利後，你還會想比較不同教法的效果嗎？",
    en:"Once the club is running, would you enjoy investigating which teaching method works better?",
  },
  SER: {
    tc:"有人可以提供現成教具，你還會想親手剪一套分數紙條嗎？",
    en:"If teaching aids were available, would you still want to make your own fraction strips?",
  },
  SIA: {
    tc:"對方明白刻度後，你還想重新設計圖例，方便下一位讀者嗎？",
    en:"Once this reader understands the scale, would you want to redesign the key for the next reader?",
  },
  SIC: {
    tc:"解答今次疑問後，你想為對方整理一份下次可用的清單嗎？",
    en:"After answering today’s question, would you like to make a checklist for the next bill?",
  },
  SIE: {
    tc:"除了逐一解答問題，你想代表住戶向管理處提出建議嗎？",
    en:"As well as answering questions, would you enjoy making a proposal on the residents’ behalf?",
  },
  SIR: {
    tc:"如果可以用相片講解，你還會想陪住戶到水錶前實習嗎？",
    en:"If a photo were available, would you still enjoy practising at the meter with the resident?",
  },
  SRA: {
    tc:"對方掌握基本摺法後，你還想跟他一起設計盒蓋嗎？",
    en:"Once the learner knows the folds, would you want to design a lid together?",
  },
  SRC: {
    tc:"陪人練習之外，記下每次學習進度也會讓你覺得有滿足感嗎？",
    en:"Would you find it satisfying to keep a record of the learner’s progress between sessions?",
  },
  SRE: {
    tc:"如果參加者增加，你會想帶領助手，還是繼續專心教一位新手？",
    en:"If more learners joined, would you want to lead the helpers or keep teaching one person?",
  },
  SRI: {
    tc:"除了幫忙摺好盒角，你還想試出它為何會鬆開嗎？",
    en:"After helping with the corner, would you want to test why it came loose?",
  },
};
