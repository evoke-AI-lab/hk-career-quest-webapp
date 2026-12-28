import type { Lang } from "../types/career.ts";

// Invite a reader to test the third interest in the character's own scene.
// An answer is optional. It never assigns a role or changes a ranking.
export const characterQuestions:Readonly<Record<string, Record<Lang,string>>> = {
  RAC: {
    tc:"杯子的外形已經滿意，你還想逐隻量度，確保每隻都能疊好嗎？",
    en:"Once you like the shape of a cup, would you still want to measure a whole set for stacking?",
  },
  RAE: {
    tc:"紙袋印好了，向店主推介兩款設計，會令你更期待這份工作嗎？",
    en:"After printing the bags, would pitching both designs to the shopkeeper add to the fun?",
  },
  RAI: {
    tc:"紙鶴的翅膀垂下了，你想換張紙再摺，還是弄清楚為甚麼會下垂？",
    en:"If the crane’s wings sag, would you want to fold another or find out why they drooped?",
  },
  RAS: {
    tc:"把針線交給朋友，讓他配搭自己的顏色，跟親手縫好有甚麼不同？",
    en:"How would handing over the stitching and letting a friend choose the colours feel different from sewing it yourself?",
  },
  RCA: {
    tc:"拼磚已經排得整齊，你還會想移動幾塊，讓海岸線看起來更有動感嗎？",
    en:"Once the tiles line up, would you want to move a few to give the coastline more movement?",
  },
  RCE: {
    tc:"咪高峰全都試好了，你想親自決定何時開始綵排嗎？",
    en:"Once the sound checks are done, would you want to make the call to start rehearsal?",
  },
  RCI: {
    tc:"收音機已經恢復正常，你還會想翻查紀錄，找出故障原因嗎？",
    en:"Once the radio works, would you go back through the log to find out why it failed?",
  },
  RCS: {
    tc:"工具已經排好，你會想留下來，看看新手能否自己找到下一件工具嗎？",
    en:"After organising the tools, would you stay to see if a newcomer can find the next one?",
  },
  REA: {
    tc:"花車上的鯨尾已經會動，你想為它設計怎樣的擺動才像一頭真鯨？",
    en:"The float’s tail moves. Would you enjoy giving it a motion that feels like a real whale?",
  },
  REC: {
    tc:"攤檔已經開好，你會想把準備工序寫成下次可用的時間表嗎？",
    en:"Once the stall is open, would you enjoy turning the setup into a timetable for next time?",
  },
  REI: {
    tc:"大家已經選好路線，你還想實地比較坡度和休息點嗎？",
    en:"After everyone agrees on a route, would you still compare the slopes and rest stops in person?",
  },
  RES: {
    tc:"單車檢查完了，哪一項檢查值得花時間教下一位義工？",
    en:"With the bike checked, which part would you make time to teach the next volunteer?",
  },
  RIA: {
    tc:"明白影子為何變長後，你還會想用燈光營造一個神秘的場面嗎？",
    en:"Once you know why the shadow grows, would you use the light to make a scene feel mysterious?",
  },
  RIC: {
    tc:"模型已能走直線，你會想留下甚麼量度紀錄，讓別人重做測試？",
    en:"Once the model runs straight, what measurements would you keep so someone could repeat the test?",
  },
  RIE: {
    tc:"兩種支架試完後，你還會期待向團隊示範，爭取採用其中一種嗎？",
    en:"After testing both supports, would you look forward to making a case for one to the team?",
  },
  RIS: {
    tc:"量度結果和用家握球的感覺不同，你想怎樣跟他一起再試？",
    en:"If the measurements and the player’s grip feel disagree, how would you test the ball together?",
  },
  RSA: {
    tc:"小朋友突然換了對白，你會享受即時改變手偶的動作嗎？",
    en:"If a child invents a new line, would you enjoy improvising a puppet movement on the spot?",
  },
  RSC: {
    tc:"新手已懂得收拾睡袋，你還會想畫一張圖，讓下一位新手自己試嗎？",
    en:"Once a camper can pack a sleeping bag, would you want to draw a guide for the next beginner?",
  },
  RSE: {
    tc:"全組都跟得上節拍了，你會想安排其他人輪流帶領嗎？",
    en:"Once everyone can keep the beat, would you want to organise a rotation of group leaders?",
  },
  RSI: {
    tc:"同伴終於跟得上了，你還想知道換了哪一句口令才有效嗎？",
    en:"Once your partner can keep up, would you want to isolate which change of wording helped?",
  },
  IAC: {
    tc:"聽到音長的差別後，你會想設計一套日後看得懂的記號嗎？",
    en:"After hearing differences in note length, would you enjoy devising a notation you could read later?",
  },
  IAE: {
    tc:"傳說有兩個版本，你會想向大家推介哪個開場，吸引他們追查下去？",
    en:"With two versions of a legend, which opening would you pitch to get people investigating?",
  },
  IAR: {
    tc:"看懂壁虎怎樣攀爬後，你想親手做兩款鞋底，摸摸紋理有何不同嗎？",
    en:"After studying how geckos climb, would you make two soles to feel the difference in texture?",
  },
  IAS: {
    tc:"舊街景的故事已經寫好，陪新街坊按圖走一次會令你更投入嗎？",
    en:"Once the street story is written, would walking the route with a new neighbour add to the appeal?",
  },
  ICA: {
    tc:"舊碼頭的年份查清楚了，你會想把變化畫成一幅可追溯的海岸圖嗎？",
    en:"Once you date the old pier, would you enjoy illustrating how the shoreline changed?",
  },
  ICE: {
    tc:"找出印刷報價的差別後，你想拿着數據跟供應商商議嗎？",
    en:"Once you find the difference in printing quotes, would you like to negotiate with the printer?",
  },
  ICR: {
    tc:"查出怪聲最常在何時出現後，你想親手調整模型，聽聽有何不同嗎？",
    en:"Once you know when the odd noise occurs, would you adjust the model and listen for a change?",
  },
  ICS: {
    tc:"核對失物紀錄時，哪一步最能讓焦急的失主感到有人在協助他？",
    en:"While checking a lost-property record, what would help a worried owner feel supported?",
  },
  IEA: {
    tc:"知道觀眾在哪裏停步後，你想把被忽略的展品變成怎樣的謎題？",
    en:"Knowing where visitors pause, what mystery would you build around an overlooked exhibit?",
  },
  IEC: {
    tc:"場地已獲大家接納，你仍想把各項限制整理成可重用的比較表嗎？",
    en:"Once the venue is agreed, would you still make a reusable checklist of the restrictions?",
  },
  IER: {
    tc:"找出人龍停下來的位置後，你想親自移動指示牌，再觀察效果嗎？",
    en:"After spotting where the queue stalls, would you move the sign yourself and watch what changes?",
  },
  IES: {
    tc:"小組接納改善建議後，你想再聽聽離開的會員怎樣看新安排嗎？",
    en:"After the group accepts your proposal, would you seek out former members to hear their reactions?",
  },
  IRA: {
    tc:"風帆測試完成後，你想怎樣用形狀表現風力的變化？",
    en:"After testing the sails, how would you use shapes to show the changes in wind?",
  },
  IRC: {
    tc:"紙橋倒下了，你會想保留哪些紀錄，方便下次重試？",
    en:"When the paper bridge collapses, which records would you want for the next trial?",
  },
  IRE: {
    tc:"花盆漏水的原因找到了，你還會想用實驗結果說服別人改用新設計嗎？",
    en:"After finding the leak, would you want to convince others to try the new planter design?",
  },
  IRS: {
    tc:"兩種拉鏈繩圈都能用，你想花時間陪用家找出較就手的一款嗎？",
    en:"If both zip loops work, would you spend time helping the user choose the more comfortable one?",
  },
  ISA: {
    tc:"孩子明白月相後，你仍想用燈和球把這段解釋編成短劇嗎？",
    en:"Once a child understands the moon’s phases, would you turn the lamp and ball demonstration into a play?",
  },
  ISC: {
    tc:"新生已明白轉車方法，你還想整理一份給其他人用的路線指引嗎？",
    en:"After one newcomer understands the transfer, would you want to make a route guide for others?",
  },
  ISE: {
    tc:"找到消息原文後，你想帶領一班朋友一起試一次查證嗎？",
    en:"Once you trace a claim to its source, would you like to lead friends through the process?",
  },
  ISR: {
    tc:"同伴聽懂原理後，你想親手做一個能讓他試拉的模型嗎？",
    en:"Once a partner follows the explanation, would you build a model they could pull to test it?",
  },
  ACE: {
    tc:"節目次序排好後，你會想向表演者解釋編排，爭取大家支持嗎？",
    en:"Once the running order is ready, would you enjoy winning the performers over to it?",
  },
  ACI: {
    tc:"選好封套字款後，你想追查這種筆畫在甚麼年代開始出現嗎？",
    en:"After choosing the lettering, would you want to trace when those strokes first appeared?",
  },
  ACR: {
    tc:"相框位置排好了，親手把它們掛起來會為你帶來甚麼滿足感？",
    en:"Once the frame layout is ready, what would you enjoy about hanging the pictures yourself?",
  },
  ACS: {
    tc:"把不同質感的物料排好後，你想聽參觀者怎樣形容它們嗎？",
    en:"After arranging the materials by texture, would you stay to hear visitors describe them?",
  },
  AEC: {
    tc:"大家認同了風車燈光的構思，你還想把每次轉換寫成提示表嗎？",
    en:"Once everyone likes the windmill lighting idea, would you want to write every change into a cue sheet?",
  },
  AEI: {
    tc:"觀眾很喜歡這個驚喜，你還想比較兩種鋪排，找出哪一步最關鍵嗎？",
    en:"The audience loved the surprise. Would you still compare two versions to find which detail made it work?",
  },
  AER: {
    tc:"整隊人都明白你的分鏡了，你還會想親手推動攝影車試拍嗎？",
    en:"Once the crew understands your storyboard, would you want to push the camera dolly for a test shot?",
  },
  AES: {
    tc:"舞步已經排好，你想陪一位怕羞的隊員找出哪個位置最自在嗎？",
    en:"With the dance ready, would you enjoy helping a shy dancer find a comfortable place in the group?",
  },
  AIC: {
    tc:"故事中的同一天重複了幾次，你會享受逐段核對時間線和伏筆嗎？",
    en:"If a story repeats the same day, would you enjoy checking each clue against a timeline?",
  },
  AIE: {
    tc:"舊街景的遊戲玩法想好了，你會期待向製作團隊推介嗎？",
    en:"Once you imagine a game set in the old streets, would pitching it to the production team appeal to you?",
  },
  AIR: {
    tc:"水底街景已經畫好了，親手做透明模型測試光影還吸引你嗎？",
    en:"Once you draw the underwater street, would you want to build a transparent model to test the light?",
  },
  AIS: {
    tc:"把兔子的習性寫進故事後，你想怎樣陪孩子從線索推想結局？",
    en:"Once the rabbit’s habits are in the story, how would you help a child use the clues to predict the ending?",
  },
  ARC: {
    tc:"布袋縫好了，你會想把每個尺寸記下來，方便日後重做嗎？",
    en:"After sewing the bag, would you make a record of the measurements so it could be made again?",
  },
  ARE: {
    tc:"隊衫樣辦做好後，你會享受向隊員展示和爭取採用的過程嗎？",
    en:"Once the sample shirt is ready, would you enjoy presenting it and winning the team’s support?",
  },
  ARI: {
    tc:"摺櫈的外形已經合意，你還想比較櫈腳角度如何影響穩定性嗎？",
    en:"Once you like the folding chair’s shape, would you investigate how the leg angle affects stability?",
  },
  ARS: {
    tc:"握柄的模型做好了，聽用家說哪裏不舒服會令你更想再改一次嗎？",
    en:"Once the handle is built, would hearing where a user feels pressure make you eager to revise it?",
  },
  ASC: {
    tc:"聲音導賞剪好了，你想用甚麼方法記下每位分享者同意公開的片段？",
    en:"With the audio walk edited, how would you keep track of which clips each speaker agreed to share?",
  },
  ASE: {
    tc:"故事引起共鳴後，你還想帶領全場一起參與演出嗎？",
    en:"Once the story connects with the audience, would you want to lead them in a performance?",
  },
  ASI: {
    tc:"長輩認出漫畫裏的街道後，你還會想查證哪個舊街景細節？",
    en:"When someone recognises the street in your comic, which detail would you want to investigate?",
  },
  ASR: {
    tc:"知道新成員想表達甚麼後，你想親自戴上獅頭試出那個動作嗎？",
    en:"After hearing what a newcomer wants to express, would you try the lion dance movement yourself?",
  },
  SAC: {
    tc:"朋友認同你畫的進步記號後，你想跟他定期整理一路以來的變化嗎？",
    en:"Once a friend likes the symbols for their progress, would you enjoy keeping a record of changes together?",
  },
  SAE: {
    tc:"大家開始用手勢表達心意，你會期待主動帶領下一輪嗎？",
    en:"Once people are using gestures to express themselves, would you look forward to leading the next round?",
  },
  SAI: {
    tc:"孩子畫了一個人，你最想問甚麼，才可以了解他希望有人陪伴的時刻？",
    en:"What would you ask about a child’s drawing to understand when they would like company?",
  },
  SAR: {
    tc:"聽過演員對小狐狸的想法後，你會享受親手裁剪面具的過程嗎？",
    en:"After hearing an actor’s ideas for a fox, would you enjoy cutting out the mask yourself?",
  },
  SCA: {
    tc:"訪客已經知道怎樣到達，你還想把斜道和升降機畫成易讀的路線圖嗎？",
    en:"Once a visitor knows the way, would you want to illustrate the ramps and lifts on a clearer map?",
  },
  SCE: {
    tc:"整理好接送需要後，你會期待召集司機，協調各人的班次嗎？",
    en:"After listing the transport needs, would you want to bring the drivers together to agree on shifts?",
  },
  SCI: {
    tc:"幫一位新生完成登記後，你還想查出為何很多人都在同一頁停下來嗎？",
    en:"After helping a newcomer register, would you want to find out why so many people stop on the same page?",
  },
  SCR: {
    tc:"清楚一戶人的需要後，親手把物資按取用次序裝箱會令你滿足嗎？",
    en:"Once you know what a household needs, would you enjoy packing the box in the order they will use it?",
  },
  SEA: {
    tc:"大家已經互相認識，你還想為每位新隊員創作一個專屬的出場動作嗎？",
    en:"Once the team knows each other, would you still want to invent a signature gesture for each newcomer?",
  },
  SEC: {
    tc:"義工已經齊集，你願意花時間安排每一班人怎樣交接嗎？",
    en:"Once enough volunteers have joined, would you enjoy arranging the handover between shifts?",
  },
  SEI: {
    tc:"有更多人參與之後，你還想查清楚是哪一個改動起了作用嗎？",
    en:"Once more people join, would you want to work out which change made the difference?",
  },
  SER: {
    tc:"召集到新隊員後，你想落場試不同的站位，讓每個人都能接到球嗎？",
    en:"After recruiting players, would you try different positions on the court so everyone can catch the ball?",
  },
  SIA: {
    tc:"同學聽懂了分數題，你還想把最難解釋的一步畫成漫畫嗎？",
    en:"Once a classmate understands the fractions, would you still draw the hardest step as a comic?",
  },
  SIC: {
    tc:"找到朋友最能專心的時段後，哪一件事值得放進下星期的溫習表？",
    en:"After finding when your friend can focus, what would you build into next week’s study timetable?",
  },
  SIE: {
    tc:"了解新會員的困難後，你會想親自向幹事提議改變入會安排嗎？",
    en:"Once you understand a new member’s difficulty, would you pitch a change to the committee yourself?",
  },
  SIR: {
    tc:"聽完隊友形容投球的困難，你會想跟他落場試幾個距離嗎？",
    en:"After hearing what makes a throw difficult, would you go onto the court and try different distances together?",
  },
  SRA: {
    tc:"背囊補好了，跟物主設計一個動物圖案會令你更想參與嗎？",
    en:"With the bag repaired, would designing an animal patch with its owner make the task more appealing?",
  },
  SRC: {
    tc:"陪新隊員收好球拍後，你還會想編一套下次容易跟隨的編號嗎？",
    en:"After putting the rackets away together, would you devise a numbering system for the next team?",
  },
  SRE: {
    tc:"和街坊整理好小花園後，你還會想召集大家定期輪流照料嗎？",
    en:"After tidying the garden together, would you want to bring neighbours together for regular care?",
  },
  SRI: {
    tc:"街坊喜歡種香草，你會好奇哪個位置最容易長出新葉嗎？",
    en:"When neighbours enjoy growing herbs, would you want to investigate which spot produces new leaves fastest?",
  },
  EAC: {
    tc:"快閃展的伙伴已經到齊，你還想按撤場時間倒排每個步驟嗎？",
    en:"With a team for the pop-up show, would you enjoy planning backwards from closing time?",
  },
  EAI: {
    tc:"團隊拍了兩個開場，你想怎樣查證觀眾記得哪一個？",
    en:"With two opening scenes filmed, how would you find out which one viewers remember?",
  },
  EAR: {
    tc:"大家都支持街景佈置了，你還會想捲起衣袖，親手髹好其中一幅嗎？",
    en:"Once the team backs the street scene, would you still want to roll up your sleeves and paint a panel?",
  },
  EAS: {
    tc:"演出主題定下來了，你希望怎樣幫助新演員建立上台的信心？",
    en:"With the theme settled, how would you help a new actor feel ready for the stage?",
  },
  ECA: {
    tc:"演出流程和時間都定好了，你還想設計一個有戲劇效果的倒數嗎？",
    en:"With the show schedule fixed, would you enjoy designing a dramatic countdown?",
  },
  ECI: {
    tc:"活動已經順利完成，你還想深入比較不同場地對參與人數的影響嗎？",
    en:"After a successful event, would you want to investigate how venue choice affects turnout?",
  },
  ECR: {
    tc:"分工表已經發出，你會想親身到場，試試每個工作站的擺位嗎？",
    en:"After sharing the duty roster, would you want to set up and test each station on site?",
  },
  ECS: {
    tc:"車次和餐廳都安排好了，你想逐一了解團員還有甚麼需要嗎？",
    en:"Once transport and meals are booked, would you want to check in with each traveller about their needs?",
  },
  EIA: {
    tc:"團隊同意再試一個結局，你會想親自寫出最後一句對白嗎？",
    en:"If the team agrees to try a new ending, would you want to write the final line yourself?",
  },
  EIC: {
    tc:"證實新路線更快之後，你還想逐站整理車費和轉車條件嗎？",
    en:"After confirming the faster route, would you still enjoy listing fares and transfer conditions stop by stop?",
  },
  EIR: {
    tc:"減少剩食的建議獲批後，你想親自擺放餐盤，實地試試新安排嗎？",
    en:"Once the food waste trial is approved, would you enjoy rearranging the trays to test it yourself?",
  },
  EIS: {
    tc:"座位數據支持延長開放時間，你還想聽聽讀者傍晚找座位的經歷嗎？",
    en:"If seat counts support longer opening hours, would you still want to hear readers’ evening experiences?",
  },
  ERA: {
    tc:"團隊搭好紙鯉的支架後，你想怎樣設計魚躍起的一刻？",
    en:"Once the team builds the frame, how would you design the moment the paper carp leaps?",
  },
  ERC: {
    tc:"大家已經種下幼苗，你會想按實際照料時間安排輪值嗎？",
    en:"After the seedlings go in, would you enjoy designing a rota around actual care time?",
  },
  ERI: {
    tc:"手推車可以用了，你還想比較不同車輪在斜路上的表現嗎？",
    en:"Once the trolley works, would you still want to compare how different wheels handle a slope?",
  },
  ERS: {
    tc:"街坊都分好工了，你還想陪第一次參加的人完成一道工序嗎？",
    en:"When everyone has a kitchen task, would you enjoy helping a first-time cook through one step?",
  },
  ESA: {
    tc:"住戶已經分享生活片段，你想親自將它們畫進同一幅壁畫嗎？",
    en:"After residents share their memories, would you want to weave them into a mural yourself?",
  },
  ESC: {
    tc:"閱讀伙伴已經配對，你願意花時間為他們編排往後的見面時間嗎？",
    en:"Once reading partners are matched, would you enjoy organising their future meetings?",
  },
  ESI: {
    tc:"導師和學員已經見面，你想用甚麼問題了解這次配對是否合適？",
    en:"Once a mentor and learner have met, what would you ask to learn how well the match works?",
  },
  ESR: {
    tc:"兩個學會都答應參與淨灘，你還想落手示範如何分類嗎？",
    en:"Once both clubs agree to a beach clean-up, would you want to demonstrate sorting yourself?",
  },
  CAE: {
    tc:"兩款封面排好了，你會期待向編輯推介自己較喜歡的一款嗎？",
    en:"With two covers laid out, would you look forward to pitching your choice to the editor?",
  },
  CAI: {
    tc:"訪問片段剪接好了，你還想翻查當年的紀錄，核實受訪者的回憶嗎？",
    en:"After editing the interview, would you check the speaker’s memories against records from the time?",
  },
  CAR: {
    tc:"頁序和封面都已經確認，你會想親手釘裝樣書，試試翻頁的感覺嗎？",
    en:"Once the page order and cover are fixed, would you enjoy binding a sample to test how the pages turn?",
  },
  CAS: {
    tc:"圖解食譜排版完成後，你想陪初學者試煮，看看哪幅圖最有幫助嗎？",
    en:"With the illustrated recipe laid out, would you cook with a beginner to see which picture helps most?",
  },
  CEA: {
    tc:"各組交件日期都定好了，你想設計一套怎樣的圖示來呈現進度？",
    en:"With the deadlines agreed, how would you design symbols that show the project’s progress?",
  },
  CEI: {
    tc:"大家同意了預算上限，你還想追查上次超支的真正原因嗎？",
    en:"Once the spending limit is agreed, would you still want to investigate the last cost overrun?",
  },
  CER: {
    tc:"時間表排好之後，親身走一次路線會讓你更投入嗎？",
    en:"Once the timetable is agreed, would you enjoy walking the route to put it to the test?",
  },
  CES: {
    tc:"活動名額確認後，你會想陪新參加者逐項比較哪個時段合適嗎？",
    en:"After confirming the places, would you enjoy helping a newcomer decide which session suits them?",
  },
  CIA: {
    tc:"找到比賽反超前的一刻後，你想怎樣畫出名次的變化？",
    en:"Once you spot the turning point in a race, how would you draw the changes in position?",
  },
  CIE: {
    tc:"找到售票高峰後，你會想向負責人爭取增開一個櫃位嗎？",
    en:"After identifying peak ticket times, would you want to argue for opening another counter?",
  },
  CIR: {
    tc:"植物的高度突然增加，你會想拿起尺，親自核對量度起點嗎？",
    en:"When a plant’s recorded height jumps, would you take a ruler and check the starting point yourself?",
  },
  CIS: {
    tc:"歸納好常見錯處後，你還想陪朋友用一道新題目試出另一種做法嗎？",
    en:"After grouping common mistakes, would you enjoy helping a friend try another approach on a new problem?",
  },
  CRA: {
    tc:"每塊磚都按編號放好後，你想退後幾步，看看接縫拼出了甚麼圖案嗎？",
    en:"Once every tile is in its numbered place, would you step back to see the pattern in the joins?",
  },
  CRE: {
    tc:"工具的磨損情況核對好了，你會想主持討論，決定先更換哪一件嗎？",
    en:"After checking the tools for wear, would you want to lead the decision on what to replace first?",
  },
  CRI: {
    tc:"零件尺寸跟圖則不同，你會想追查差異在哪個工序出現嗎？",
    en:"If a part differs from the drawing, would you want to trace the step that introduced the difference?",
  },
  CRS: {
    tc:"營柱已按次序放好，陪新手獨立搭一次營幕會令你更滿足嗎？",
    en:"With the poles in order, would you enjoy guiding a beginner through pitching the tent independently?",
  },
  CSA: {
    tc:"登記流程寫好後，你會想把新生要走的路畫成一幅地圖嗎？",
    en:"After listing the registration steps, would you want to draw the route for newcomers?",
  },
  CSE: {
    tc:"更表還有空缺，你會想親自邀請義工補位，還是交給其他人聯絡？",
    en:"With gaps in the rota, would you like to recruit volunteers yourself or leave the calls to someone else?",
  },
  CSI: {
    tc:"借書次序已經排好，你還想查找哪些其他資料可以解答讀者的問題嗎？",
    en:"Once the lending queue is in order, would you investigate other sources that could answer the reader’s question?",
  },
  CSR: {
    tc:"借用紀錄核對完畢，你還想陪借用人動手調整腳架的高度嗎？",
    en:"After checking the loan record, would you enjoy helping the borrower adjust the tripod height?",
  },
};
