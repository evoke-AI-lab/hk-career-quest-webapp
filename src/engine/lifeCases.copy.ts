import type { Lang } from "../types/career.ts";
import type { Topic } from "./references.copy.ts";

// Original role-play prompts. Each occupation number comes from that exact
// ordered code's ten cards. This file is never imported by the scoring engine.
type Scene = Record<Lang,readonly [question:string, experiment:string, reflection:string]>;
export type LifeCases = {role:number} & Record<Topic,Scene>;

// An open result can still be explored without assigning a role.
export const openCases:Omit<LifeCases,"role"> = {
  study:{
    tc:["看懂了港鐵轉車圖，合上圖還說得出在哪一站轉車嗎？","憑記憶畫兩站之間的路線，再核對轉車站。重畫地圖和口頭教人乘車，哪樣想再試？","明天要再走一次，會想先畫出轉車站，還是帶朋友試走？"],
    en:["Could you explain where to change trains with the MTR map closed?","Draw the route between two stations and check the interchange. Would you rather redraw the map or explain the trip?","Tomorrow, would you start by sketching the interchange or walking a friend through it?"],
  },
  hobby:{
    tc:["社區攝影小組放工後只剩半小時。想在街上拍招牌，還是替相片配一句話？","同一晚各試十分鐘，隔天看看哪一項令你主動再打開相簿。","若相片不會公開，你還想多走一條街找招牌，還是再改一句圖說？"],
    en:["A photo club has half an hour after work. Would you photograph shop signs or caption the shots?","Try ten minutes of each. The next day, what draws you back to the album, if anything?","With no plans to share the photos, would you hunt for another sign or revise a caption?"],
  },
  search:{
    tc:["兩份展覽助理廣告都寫「協助展覽」，怎樣查清要做甚麼？","從兩份廣告各圈一個動詞。試擺放一張展板，再向朋友作半分鐘介紹。哪一步值得在面試時追問？","展覽開幕後，哪個時刻最想留在現場？"],
    en:["Two ads say ‘support exhibitions’. Which duties does that cover?","Circle one verb from each ad. Set up a display, then give a friend a 30-second tour. Which task would you ask about at interview?","Once the exhibition opens, which moment would you want to stay for?"],
  },
  work:{
    tc:["換班後有兩張訂單漏了跟進。想先翻查交接簿，還是跟同事重演交接過程？","用三張模擬訂單分別試兩種做法，請接班的人指出還欠哪項資料。","訂單補回後，想跟同事重做一次，還是自己試改交接簿？"],
    en:["Two orders were missed after a shift change. Would you check the log or replay the handover with a colleague first?","Try both with three mock orders. Ask the person taking over which detail they still need.","With both orders recovered, would you rehearse with a colleague or revise the log?"],
  },
};

export const lifeCases:Record<string,LifeCases> = {
  RIA: {
    role:187,
    study:{
      tc:["課本的光線圖看得懂，換個燈位還畫得出影子嗎？","先畫預測的輪廓，再用紙人和小電筒核對，圈出畫反的一邊。","影子跟預測不同時，會想再移一次燈，還是把錯的輪廓變成新圖案？"],
      en:["Could you predict the shadow if the lamp moved to the other side?","Sketch its outline first. Check with a paper figure and torch, then circle the edge you reversed.","When the shadow surprises you, would you move the lamp again or draw with that shape?"],
    },
    hobby:{
      tc:["想用花燈在牆上投出一條魚，魚尾卻糊成一團，先改哪裏？","固定剪紙，只移動燈，拍下魚尾剛好分開時的距離。","影子剛好落在想要的位置後，還想追問原因，還是想設計下一幅畫面？"],
      en:["Why does the tail of a paper fish blur on the wall?","Keep the cutout still. Move only the lamp and photograph the distance at which the fins separate.","Once the shadow falls just right, would you study why it works or design the next picture?"],
    },
    search:{
      tc:["園境作品集只有白天的效果圖，怎樣展示晚上看見的路徑？","替同一個紙公園拍兩張側光照，請同伴在相片上指出入口，保留找錯的版本和修改理由。","哪張相最能引起你想跟面試官討論的問題，是看錯入口的那張嗎？"],
      en:["How could a daytime park portfolio show whether visitors can find a path at dusk?","Light a paper model from two angles. Have someone mark the entrance on each photo and explain one revision.","Which photo would start the conversation you want, perhaps the one with a missed entrance?"],
    },
    work:{
      tc:["樹影蓋過公園指示牌，是移牌還是改圖案？","在兩個時段從行人高度拍下視線，試放紙牌，比較哪個位置最早看得清箭嘴。","如果移牌已解決問題，還會想觀察日落時的樹影嗎？"],
      en:["Tree shade hides a park sign. Would you move it or redraw it?","Photograph the approach at eye level at two times. Try a mock sign and mark where walkers first see the arrow.","If moving the sign solved it, would you return at sunset to watch the shadow?"],
    },
  },
  RIS: {
    role:411,
    study:{
      tc:["同學說大球較易控制，數據真的支持嗎？","不看示範先寫下「控制」怎樣量度，再比較相同次數傳球中接穩了多少次。","若大球只對部分同學有用，想重做比較，還是問他們握球的感覺？"],
      en:["A classmate calls the larger ball easier to control. What would count as evidence?","Define control before watching another demo. Compare clean catches over equal numbers of passes.","If the larger ball only helped some classmates, would you retest or ask about their grip?"],
    },
    hobby:{
      tc:["朋友練運球時常看地面，換球還是換提示更有趣？","先只換提示，再只換球，問他哪一輪最想繼續玩。","如果初學者選了測試中較慢的球，你會好奇他拿起來有甚麼感覺嗎？"],
      en:["A friend keeps looking down while dribbling. Is it more fun to change the ball or the cue?","Try each change separately. Ask which round they would keep playing.","Would you want to know why a beginner preferred the slower ball even after seeing the times?"],
    },
    search:{
      tc:["面試要講一次因人而異的示範，有哪些細節值得帶去？","畫出原來和改過的傳球練習，分開記下接球次數和參加者對難度的評語。","想讓面試官試做哪個動作，親身感受改提示前後的分別？"],
      en:["What would show an interviewer how you adapted a demonstration?","Sketch a passing drill before and after the change. Separate the catch count from the participant’s own view of difficulty.","What move could an interviewer try to feel the effect of a changed cue?"],
    },
    work:{
      tc:["測試紀錄顯示動作完成得更快，參加者卻覺得更難，報告怎樣寫？","把時間和本人感受分欄列出，回看兩次的指示有甚麼不同，再請負責人核對。","若速度和舒適感只能先改善一項，你想跟參加者商量哪個目標？"],
      en:["A task took less time but felt harder. How would you report both?","Log time and perceived effort separately. Check how the instructions differed with the session lead.","If speed and comfort compete, which goal would you discuss with the participant?"],
    },
  },
  RIE: {
    role:26,
    study:{
      tc:["建橋模型承重相同就算一樣好嗎？","憑記憶畫出支點，放上同一枚硬幣，對照方格紙記下橋中央下彎多少。","兩座橋都承得起同一重量，哪個差別令你想再做一個模型？"],
      en:["Are two model bridges equally good if both hold a coin?","Draw the supports from memory. Use the same coin and squared paper to compare how far the centres dip.","With equal loads, which difference makes you want to build another bridge?"],
    },
    hobby:{
      tc:["兩支桌上隊旗都會倒，要加闊底座還是縮短旗桿？","用相同紙量各造一款，放在同一風扇前，記下哪個先移位。","假如沒有人要你推薦一款支架，還會想把兩個模型試到分出高下嗎？"],
      en:["Should a tabletop flag get a wider base or a shorter pole?","Build both with equal amounts of paper. Try the same fan setting and note which stand shifts first.","If nobody needed a recommendation, would you still want to test the two stands side by side?"],
    },
    search:{
      tc:["應徵工程實習時，怎樣解釋放棄最堅固的模型？","帶一張比較表，列出用料、撓度和裝嵌時間，指出哪項限制改變了建議。","最想帶哪件樣板去面試，讓人親手比較堅固程度和用料？"],
      en:["How would you explain rejecting the stiffest prototype in an internship interview?","Compare material, deflection and assembly time on one sheet. Point to the constraint that changed your recommendation.","Which sample would you take so an interviewer could weigh strength against materials?"],
    },
    work:{
      tc:["會議上兩個方案各有支持者，用哪一項量度解決分歧？","先寫下雙方同意的比較條件，把現場未核實的尺寸留空，列明由誰覆核。","兩組同意量度方法後，你最想負責實測、解讀還是促成決定？"],
      en:["Two options split a project meeting. Which measurement would settle it?","Agree the comparison rule first. Leave unverified site dimensions blank and name who will confirm them.","Once both sides agree on a measure, would you run the test, interpret it or lead the decision?"],
    },
  },
  RIC: {
    role:231,
    study:{
      tc:["同一架車每次停的位置不同，怎知道是車輪還是起點的問題？","先畫出原本的放車方法，改用同一條起跑線和斜板，再比較落點。","發現起點有偏差後，想親手裝一個定位器，還是重新跑一組數據？"],
      en:["Is the scatter in stopping points caused by a wheel or by the launch?","Draw your old launch method. Use one starting line and ramp, then compare the new stopping points.","After spotting a start-line error, would you build a guide or run another series?"],
    },
    hobby:{
      tc:["換輪後快了一次，值得保留這套輪嗎？","把新舊車輪交替裝上，在同一路面逐次記時，連最慢的一次也保留。","模型車終於走直了，還願意花時間讓另一人按紀錄重做一次嗎？"],
      en:["One run was faster on new wheels. Would you keep them?","Alternate the old and new sets on the same surface. Log every time, including the slowest.","Once the cart runs straight, would you enjoy helping someone reproduce it from your notes?"],
    },
    search:{
      tc:["技術員面試問「怎樣重現偏差」，一張完成照夠嗎？","用模型車示範，附起點、輪位和偏離中線的距離，讓同伴照紀錄試跑。","要讓面試官重現偏差，最想示範哪個微小動作？"],
      en:["Could a technician reproduce a drift from your final photo?","Include the start mark, wheel positions and distance from the centre line. Ask a peer to repeat the model run.","Which small movement would you demonstrate so an interviewer could reproduce the error?"],
    },
    work:{
      tc:["兩班同事交出的測試結果相反，先翻查哪一欄？","並排核對零件編號、測試條件和量度單位。找出第一個不同之處再要求複測。","兩班的結果一致後，會想保留哪一欄資料給下一班？"],
      en:["Two shifts report opposite results. Which log entry would you inspect first?","Compare part IDs, conditions and units side by side. Flag the first discrepancy before asking for a repeat test.","Once both shifts agree, which field would you keep for the next shift?"],
    },
  },
  RAI: {
    role:851,
    study:{
      tc:["看懂展開圖，摺起來卻把翅膀藏到裏面？","合上圖，畫出兩道摺線的方向。用雙色紙重摺，看哪一面向外。","摺對翅膀後，想再畫一幅展開圖，還是摺出另一種翼形？"],
      en:["Do the wings vanish inside even when the diagram looks clear?","Sketch the two folds from memory. Refold two-tone paper and check which colour faces out.","After fixing the wing, would you redraw the net or fold a new wing shape?"],
    },
    hobby:{
      tc:["薄紙摺出的羽尖很俐落，隔天卻垂下來？","用同一紙樣試兩款紙，今晚描出翅尖位置，明早疊上去看。","下一隻紙鶴想換個形態，還是想用不同紙張重試同一道摺痕？"],
      en:["Do crisp wingtips droop overnight?","Fold the same pattern in two papers. Trace the tips tonight and overlay both birds tomorrow.","For the next crane, would you invent a new shape or test the same crease on different papers?"],
    },
    search:{
      tc:["首飾作品集只拍正面，怎看得出吊墜為何改了三次？","把三個紙樣掛在同一條繩上，從側面拍下重心改變後的角度。","三個吊墜中，哪一次失敗最能表達你怎樣看立體造型？"],
      en:["Can a front view explain three pendant revisions?","Hang all three mock-ups from the same cord. Annotate side views to show how the hanging angle changed.","Which failed pendant tells the most about how you see a shape in three dimensions?"],
    },
    work:{
      tc:["吊墜平放像隻鶴，掛起卻只見一條線？","在紙樣上換一個吊點，讓同事從佩戴者正前方看兩版，再定吊環位置。","若換吊點就能看見鶴的輪廓，還會想試不同材質的重量嗎？"],
      en:["Does the crane turn edge-on when worn?","Move the loop on a paper model. Ask a colleague to compare both from directly in front before fixing its position.","If shifting the loop reveals the crane, would you still test the weight of other materials?"],
    },
  },
  RAS: {
    role:816,
    study:{
      tc:["跟着老師縫到袋角，自己做卻總是歪了？","在碎布畫直角，憑記憶標出轉向的一針，再與示範樣本對照。","縫得最直的那一角，靠的是手勢、記號，還是有人在旁提醒？"],
      en:["Can you follow a seam but lose the corner on your own?","Draw a right angle on scrap fabric. Mark the turning stitch from memory and check it against the sample.","On the neatest corner, what helped most, your hand position, a mark or a reminder?"],
    },
    hobby:{
      tc:["朋友想學補花，但每次都由你收尾？","各拿一塊布，只示範半片花瓣。請對方選另一種線色，把下半片接完。","朋友縫出跟示範不同的花瓣，會想跟他學那一針，還是繼續改自己的花樣？"],
      en:["Does a friend want to learn appliqué but always hand you the finish?","Use separate scraps. Show half a petal, then let them choose a thread and finish the curve.","If a friend invents a stitch, would you join them to learn it or keep refining your own design?"],
    },
    search:{
      tc:["試工時怎樣讓人看見你聽懂了客人的改衣要求？","帶兩款袖口布樣，請朋友扮客人捲起衣袖，再示範怎樣確認鬆緊。","試身時，哪一句追問令你想改變原本的下針位置？"],
      en:["How could a trial fitting show that you understood a request?","Bring two mock cuffs. Ask a friend to roll each up and demonstrate how you would agree on the fit.","Which question at the fitting made you reconsider where to stitch?"],
    },
    work:{
      tc:["客人站着試身說長度合適，坐下卻覺得裙邊太高？","先用臨時疏縫留兩個長度，請對方坐下比較，再記下選擇。","除了裙長，還想邀請客人做哪個日常動作來試穿？"],
      en:["Does a hem feel right standing but too high seated?","Baste two possible lengths. Invite the wearer to sit and compare before recording their choice.","Which everyday movement would you ask the customer to try before finishing the hem?"],
    },
  },
  RAE: {
    role:371,
    study:{
      tc:["平面設計獲好評，包起花束卻看不見主圖？","先畫出摺疊後可見的範圍，用白紙包一次，在露出的地方蓋印。","主圖露出來後，想換一張包裝紙再試，還是改花束的形狀？"],
      en:["Does your favourite motif disappear once the bouquet is wrapped?","Predict the visible area on a sketch. Wrap plain paper and stamp only the exposed panel.","Once the design shows, would you try another wrapper or reshape the bouquet?"],
    },
    hobby:{
      tc:["市集朋友都說印章漂亮，哪款真的想帶回家？","把同一束乾花換兩款封套，請朋友選一款送人，問清楚送給誰。","把作品擺上攤位後，最想聽顧客為何選它，還是回工作枱再做一款？"],
      en:["Which stamped sleeve would someone take home from the craft stall?","Try two on the same dried flowers. Ask a friend to pick one as a gift and say who it is for.","At a stall, would you stay to hear why people chose a design or return to make another?"],
    },
    search:{
      tc:["花店招聘寫「懂得推介」，作品集可展示甚麼？","為同一預算做兩款迷你花束，錄下按送花場合推薦其中一款的三十秒示範。","若只可帶一束花，會用它示範紮花技巧還是回應客人預算？"],
      en:["A florist wants sales skills. What could your portfolio show?","Make two mini bouquets at the same cost. Film a 30-second recommendation for one particular occasion.","With one bouquet, would you demonstrate how to tie the stems or adapt to a budget?"],
    },
    work:{
      tc:["櫥窗花束很多人拍照，卻沒有人問價？","把可即日帶走的小束放到旁邊，標清售價，下一班記下顧客先問哪一款。","如果標價後多了查詢，還想換陳列，還是想聽客人問甚麼？"],
      en:["People photograph the display but never ask the price. What could change?","Add a priced, ready-to-carry posy beside it. Ask the next shift to tally which one shoppers ask about first.","If a price tag brings more enquiries, would you change the display or listen to the questions?"],
    },
  },
  RAC: {
    role:857,
    study:{
      tc:["照着圖畫杯身，接縫為何總差半格？","憑記憶畫出紙帶兩端的接點，繞杯一圈，量出多了或少了多少。","接縫對準了，哪一步最想留給下一隻杯沿用？"],
      en:["Why is the pattern half a square out at the join?","Sketch the end marks from memory. Wrap a paper strip around the cup and measure the gap or overlap.","Once the seam lines up, which step would you reuse on the next cup?"],
    },
    hobby:{
      tc:["畫到第四隻杯，還想每次重畫浪花嗎？","試一條定位紙帶，只固定海平線，讓浪頭自由變化。疊起來選最喜歡的一組。","單件漂亮和整套排得整齊，哪一幅完成照令你最想再做一次？"],
      en:["Is painting wave number four still fun?","Use a paper guide for the horizon alone. Vary the crests, stack the cups and choose the sequence you would keep.","Which photo makes you want another go, a beautiful single piece or the whole set in line?"],
    },
    search:{
      tc:["應徵彩繪工作，只交一件最漂亮的成品夠嗎？","拍三件並排樣辦，註明共同基準線、可變花紋和一件返工前後的差別。","若可以同時交兩隻杯，最想評審留意哪個相同或不同的細節？"],
      en:["Would one polished item show you can paint a set?","Photograph three samples together. Label the fixed line, optional details and a correction on one piece.","If you could submit two cups, which similarity or difference would you want noticed?"],
    },
    work:{
      tc:["整批杯逐隻看都合格，放到架上卻高低不一？","按杯底對齊首件與末件，量圖案離底的距離，標出從哪一件開始偏移。","整排擺好後，你喜歡每隻一樣，還是想留一個手繪變化？"],
      en:["Does the border wander across an otherwise tidy batch?","Align the bases of the first and last pieces. Measure the border height and locate where it began to drift.","Looking along the shelf, would you keep the pattern identical or leave one hand-painted variation?"],
    },
  },
  RSI: {
    role:545,
    study:{
      tc:["動作分解全答對，教人時卻說不出在哪一拍停？","不看影片，邊拍手邊畫出停頓位置，再慢播核對。","學員跟到停頓後，想自己做得更準，還是設計更容易聽到的提示？"],
      en:["Can you name each movement but miss the pause when teaching it?","Clap the sequence from memory, marking the pauses on paper. Check it against slow playback.","Once the learner stops on cue, would you refine the movement or invent a clearer cue?"],
    },
    hobby:{
      tc:["隊友在岸上跟不到划槳節奏，是聽不到還是看不見？","保持拍子，先只用手勢，再只用口令。問對方哪一次最容易跟上。","對方終於跟上拍子，還想試出是口令、位置還是練習次數起作用嗎？"],
      en:["Does a teammate lose the beat in dry practice because of sight or sound?","Keep the tempo fixed. Try gestures alone, then voice alone. Ask when it was easiest to join.","When someone catches the beat, would you still want to isolate what helped them?"],
    },
    search:{
      tc:["動物訓練職位要觀察力，怎樣避免把猜測寫成事實？","看一小段公開訓練片，把「牠很緊張」改寫成附時間的可見動作。","一段沒有解說的片段裏，哪個動作值得請面試官重看？"],
      en:["How could you show observation skills without guessing an animal’s mood?","Watch a public training clip. Replace “it was nervous” with a timestamp and a movement anyone could see.","Which movement in an uncaptioned clip would you ask the interviewer to watch twice?"],
    },
    work:{
      tc:["兩位訓練員對「有回應」的紀錄差一倍，先核對甚麼？","一起重看同一段片，約定從哪個動作開始計，再各自記一次。","兩位訓練員有了共同定義後，還想逐格找出分歧的起點嗎？"],
      en:["Why might one trainer count twice as many responses as another?","Replay one clip together. Agree which movement counts as the start, then score it separately again.","Once the trainers agree on a definition, would you still trace the first disagreement frame by frame?"],
    },
  },
  RSA: {
    role:528,
    study:{
      tc:["示範手偶轉頭時，觀眾只見到手背？","先從記憶畫出觀眾視角，請同學在台下拍一次，對照龍眼朝向。","換到觀眾的位置，最想改手勢還是替手偶加一個表情？"],
      en:["Does the audience see your knuckles when the puppet turns?","Sketch the audience view from memory. Have a classmate film from the seats and check where the eyes point.","From the audience’s seat, would you change your grip or give the puppet an expression?"],
    },
    hobby:{
      tc:["孩子叫紙龍去買早餐，原定的追珠戲怎麼辦？","用紙杯做一個臨時道具，讓孩子說下一句，看看哪個動作值得保留。","參加者改寫故事後，改道具配合他的想法會比照原稿演完更有趣嗎？"],
      en:["A child sends the dragon out for breakfast. What happens to the chase?","Turn a paper cup into a prop and let the child supply the next line. Choose one movement to keep.","Would adapting a prop to someone’s new storyline be more fun than finishing the original scene?"],
    },
    search:{
      tc:["咖啡師面試問怎樣令客人感到受歡迎，只有拉花相片夠嗎？","用紙杯演一次點單，按客人的故事畫一個杯套圖案，請對方認一認。","哪個細節比拉花更能讓面試官看見你怎樣回應客人？"],
      en:["Can a latte-art photo show how you welcome a guest?","Stage a paper-cup order. Draw a sleeve motif from the guest’s story and see if they recognise it.","Beyond the latte art, which detail shows an interviewer how you responded to a guest?"],
    },
    work:{
      tc:["客人想要生日驚喜，同行的人卻說壽星怕高調？","讓同行者在小卡插畫和低調杯套之間選一款，交班時說清楚送給哪一桌。","如果客人只想安靜喝咖啡，你仍想設計哪個不打擾他的心意？"],
      en:["A birthday guest hates a fuss. How could the order still feel special?","Offer the organiser a small drawing or a discreet sleeve. Agree on the table and handover with the server.","If the guest just wants a quiet coffee, what small gesture would still feel worthwhile?"],
    },
  },
  RSE: {
    role:528,
    study:{
      tc:["自己數得到四拍，指揮全組時卻忘了預備拍？","先不看譜錄下口令，請同學只聽錄音拍手，找出第一次分岔。","全組能一起開始時，較滿足的是打準第一拍，還是看到大家互望？"],
      en:["Can you count four beats but forget to cue the group in?","Record the count-in from memory. Ask a classmate to clap to the audio alone and mark the first split.","When everyone starts together, is it landing the beat or seeing players watch one another that matters?"],
    },
    hobby:{
      tc:["每次合奏都由最熟練的人起拍，新人何時能試？","挑一段只有兩個重音的副歌，輪流領四小節，請新人選重來的位置。","小組能自己起拍後，下一次想親自帶隊，還是陪另一位新人練習？"],
      en:["Does the same drummer always start the song?","Choose a chorus with two accents. Rotate the lead every four bars and let the newcomer call the restart.","Once the group can start together, would you rather lead the next round or coach a newcomer?"],
    },
    search:{
      tc:["應徵咖啡師時怎樣示範帶新人應付繁忙時段？","用三張模擬單和空杯排一次交接，讓同伴叫號，請他指出在哪一步等候。","想讓面試官看你親手做一杯，還是讓新人接手的時機？"],
      en:["How could a café applicant demonstrate coaching during a rush?","Rehearse with three mock orders and empty cups. Let a partner call numbers and identify where they had to wait.","Would you show an interviewer your coffee technique or when you let a trainee take over?"],
    },
    work:{
      tc:["新人漏叫了兩杯，領班接手後下一輪還會漏嗎？","騰出一小輪讓新人帶叫單，指定一人覆述，完結時一起數漏叫了幾杯。","下一輪不再漏單，你想回到咖啡機旁，還是觀察新人怎樣安排次序？"],
      en:["Two drinks went uncalled. What happens after the lead steps away?","Let the newcomer call a short round with one person echoing each order. Check missed calls together afterwards.","With no orders missed, would you return to the machine or watch how the trainee prioritises?"],
    },
  },
  RSC: {
    role:546,
    study:{
      tc:["背熟裝備表，收拾時仍然漏了防水袋？","蓋上清單，從空背囊重新執拾一次，在清單標出最後才想起的物件。","如果執拾時間減半，還想重排背囊，還是教新手找出漏帶的東西？"],
      en:["Do you know the kit list but still leave out the dry bag?","Cover the list. Repack an empty rucksack and flag the items you remembered only at the end.","With packing time halved, would you repack the bag or help a beginner spot a missing item?"],
    },
    hobby:{
      tc:["新手看完整段收營示範，輪到自己卻找不到索帶？","把索帶位置畫在第一格，借給另一位營友照圖試收，全程先不提示。","新手只看小卡便能收好裝備，少了親手示範的機會，還有滿足感嗎？"],
      en:["Does a first-time camper lose the strap after a full packing demo?","Draw the strap location in frame one. Let another camper pack from the sketch without hints.","If a beginner can pack from your card alone, is that as rewarding as showing them in person?"],
    },
    search:{
      tc:["動物護理助理面試問交更，沒有院舍經驗可以怎樣示範？","用玩具動物做模擬紀錄，分開「已觀察」「待跟進」和負責人，請人接班試讀。","交更示範中，你最想讓面試官看見哪一步幫接班人找出要跟進的事？"],
      en:["No shelter experience yet. How could you show a handover at interview?","Label a toy-animal log as a simulation. Separate observations, follow-ups and owners. Ask someone to take over.","Which part of your mock handover would you show to explain how the next carer avoided guessing?"],
    },
    work:{
      tc:["早班寫「已整理」，接班同事怎知道哪個籠位還欠物資？","逐一比對籠號與補給欄，把未完成一項交給指定同事覆述。","接班同事能自己找到物資後，想親手補貨，還是改好下一班用的紀錄？"],
      en:["A note says “tidied”. Which enclosure still needs supplies?","Match enclosure IDs to the restock column. Ask the next carer to repeat the outstanding item and its location.","Once the next carer finds the supplies, would you restock or improve the log for tomorrow?"],
    },
  },
  REI: {
    role:659,
    study:{
      tc:["正午的影子最短，為何地圖上的陰影卻指錯方向？","先憑記憶標北，在操場記兩個時段的影尖，再用指南針核對圖的方向。","重畫陰影前，想先到操場看影子，還是查地圖的方位？"],
      en:["Does the shadow on your map point the wrong way?","Mark north from memory. Trace a playground shadow at two times, then check the map with a compass.","Before redrawing the shadow, would you check the playground or the map orientation?"],
    },
    hobby:{
      tc:["替遠足隊挑休息站，一張有樹蔭的照片就夠嗎？","在預定到達時間重訪兩個公園長椅，拍下座位實際有多少在陰影裏。","實測推翻了自己推薦的地點，會想帶隊再走一趟，還是先分析差距？"],
      en:["Would a photo of a shady bench settle the hiking group’s rest stop?","Revisit two park benches at the planned arrival time. Photograph how much of each seat is shaded.","If observations overturn your preferred site, would you lead another walk or study the gap?"],
    },
    search:{
      tc:["申請太陽能項目職位，怎樣展示選址判斷又不誇大估算？","交一頁模擬比較，分欄寫現場所見的遮擋和仍需專業量度的資料。","若面試官只問哪個地點最好，哪項未量度的資料值得先說？"],
      en:["How could an application show site judgement without overstating solar output?","Prepare a mock comparison. Separate visible obstructions from measurements still needed from a specialist.","Asked to name the best site, which missing measurement would you mention first?"],
    },
    work:{
      tc:["客戶要即日選址，兩份遮蔭照片卻在不同月份拍攝？","先在會議圖標出日期和未知時段，列明取得甚麼同條件資料才可比較。","向客戶爭取多一天時，你最想親自補拍哪一個位置？"],
      en:["Can a client compare shade photos taken months apart?","Label dates and missing time slots on the meeting plan. Agree what comparable observations are needed before choosing.","If the client gave you another day, which spot would you photograph yourself?"],
    },
  },
  REA: {
    role:523,
    study:{
      tc:["魚尾草圖很有動感，立體模型卻看不出轉身？","先畫出從側面應見的輪廓，再摺兩種尾部角度，對照哪個接近原圖。","扭動模型尾部和改畫魚鰭，哪一步讓你看見魚在轉身？"],
      en:["Does the model lose the turn that looked lively on paper?","Sketch the expected side view. Fold the tail at two angles and compare both silhouettes with the sketch.","Was it moving the tail or redrawing the fins that made the turn come alive?"],
    },
    hobby:{
      tc:["巡遊觀眾站得遠，最花時間的鱗片還看得清嗎？","帶隊把模型退到走廊另一端，讓旁觀者說出最先看到的細節，再分配上色時間。","全組完成大作品後，最想記住的是哪一件親手做的部件，還是哪一次共同決定？"],
      en:["Will spectators notice those painstaking scales?","View the model from the end of a corridor. Ask what stands out first and allocate the crew’s painting time accordingly.","What would you remember most about a group build, a piece you made or a joint decision?"],
    },
    search:{
      tc:["應徵廚師時，怎樣展示一款海洋主題擺盤可以由整隊重做？","用可重用模型排兩個版本，給同伴一張參考照，拍下他重排的結果。","若另一位廚師能照圖擺出同一碟，你還想親手做哪一部分？"],
      en:["Can the team reproduce an ocean-themed plate from your portfolio?","Arrange two designs using reusable props. Give a partner one reference photo and show their reconstruction.","If another chef could plate it from a sketch, which part would you still want to do?"],
    },
    work:{
      tc:["宴會試菜的造型很精細，連出多碟卻每碟不同？","和同事各試排一碟，選出必須保留的主線條，拍一張全組看得到的俯視圖。","想保留哪個手做細節，即使要重新安排全隊分工？"],
      en:["A tasting plate looks impressive. Can the kitchen repeat it for a banquet?","Mock up a plate each, agree on the one outline to preserve and post an overhead photo for the team.","Which handmade detail would you keep even if it meant reorganising the team?"],
    },
  },
  RES: {
    role:578,
    study:{
      tc:["兩款看似一樣的單車配件，怎樣教組員分辨？","蓋住包裝，畫出兩個接口的分別，再翻查型號表，在圖上補回漏看的尺寸。","組員終於認對零件時，你最想再拆解哪個容易混淆的地方？"],
      en:["How could the group tell two similar bike accessories apart?","Hide the packaging. Draw the two fittings, check the model chart and add the dimension you overlooked.","Once the group picks the right part, which easily missed feature would you explain next?"],
    },
    hobby:{
      tc:["單車聚會只得一個人懂得找配件，其他人只能等嗎？","把舊樣辦按接口分盤，邀請兩位車友輪流接待，記下哪一盤最常要問人。","義工已能獨立接待，會想親自解決下一個難題，還是再教一隊人？"],
      en:["Only one rider knows the spare parts. Must everyone else wait?","Group samples by connector. Invite two riders to take turns helping and note which tray still needs explanation.","Once volunteers can take over, would you tackle the next repair or train another group?"],
    },
    search:{
      tc:["零件銷售面試遇上只說「要上次那款」的客人，會先問甚麼？","用兩張相似貨品圖演練，先請對方指認使用位置，再查型號和規格。","若顧客記不起編號，你會想拿出實物比較，還是先聽他描述用途？"],
      en:["A customer wants “the same part as last time”. What would you ask in a sales interview?","Role-play with two product photos. Establish where the part goes, then check the model and specifications.","If the customer forgot the number, would you compare samples or first hear how the part is used?"],
    },
    work:{
      tc:["同一款配件接連退貨，櫃枱可以怎樣幫顧客少走一趟？","整理退貨單上最常混淆的兩個編號，讓同事試用一張對照圖再收集疑問。","減少退貨後，想親自試新標籤，還是帶同事演練一次接待？"],
      en:["Why is the same accessory coming back?","Find two codes confused on returns. Give the counter team a comparison picture and collect the questions it fails to answer.","Once returns drop, would you test a label or rehearse the counter conversation with colleagues?"],
    },
  },
  REC: {
    role:578,
    study:{
      tc:["流程圖上很順，模擬開檔時為何兩人撞到一起？","不看原圖排一次紙盒，畫出兩人的取貨路線，再圈出第一次交叉的位置。","哪個改動比較令你想再開檔，搬動箱子還是調換兩人的次序？"],
      en:["Why do two helpers collide when the flowchart looks so clean?","Set out boxes from memory. Trace both routes and circle the first crossing.","Which change made you want another trial, moving boxes or swapping the order of tasks?"],
    },
    hobby:{
      tc:["義賣攤位的貨品換了位置，輪班朋友還找得到嗎？","試用顏色和格號兩套標記，請兩人各按三張訂單執貨，記下找錯的位置。","下一次開檔，較想親手搬出一個新佈局，還是讓人試用既有程序？"],
      en:["Can the next shift find everything after a stall reshuffle?","Try colour labels and bin numbers. Give two friends three orders each and note where they pick the wrong item.","At the next stall, would you rearrange the space or watch a team run the routine you set up?"],
    },
    search:{
      tc:["想在零件店工作，怎樣證明能兼顧速度和核對？","用六個空盒示範一張模擬單，刻意放入相近料號，指出在哪一步截住錯件。","甚麼時候放慢幾秒核對零件，反而更值得在面試示範？"],
      en:["How could you demonstrate speed and checking at a parts counter?","Use six empty boxes and a mock order. Include two similar part numbers and show where you catch the mix-up.","When would slowing down to check a part be worth showing in the interview?"],
    },
    work:{
      tc:["兩個客人同時取貨，一張收據留在錯箱上？","先分開待核對和可交收區，指派一人讀單號、一人對箱號，再重演這兩張單。","找到錯箱後，你較想重排取貨位置，還是跟同事改交收規則？"],
      en:["Two collections arrive together and a receipt lands on the wrong box. Where did it cross?","Separate pending and checked orders. Have one person read order IDs and another match boxes, then replay the two orders.","Once the receipt is back, would you rearrange pickups or agree a new handover rule?"],
    },
  },
  RCI: {
    role:24,
    study:{
      tc:["看電路方塊圖時明白，合上書卻說不出聲音在哪裏消失？","憑記憶畫出訊號路徑，再對照課本，在第一個漏掉的方塊加上輸入和輸出。","畫完收音機訊號路徑，最想弄清哪個方塊怎樣改變聲音？"],
      en:["Can you trace a radio signal without the block diagram?","Sketch the path from memory. Check the book and label the input and output of the first block you missed.","After mapping the radio signal, which block would you explore to see how it changes the sound?"],
    },
    hobby:{
      tc:["收音機放在窗邊變清晰，真的是位置影響嗎？","固定電台及音量，在兩個位置來回試聽，記下時間和雜聲有否重現。","收音機恢復清晰後，還會想搬回原位，試試雜聲會否重現嗎？"],
      en:["Is reception clearer by the window because of location?","Keep station and volume fixed. Alternate between two spots, logging the time and whether the crackle returns.","Once the radio is clear, would you move it back to see whether the noise returns?"],
    },
    search:{
      tc:["面試官問「怎知已排除其他原因」，維修示範怎樣回答？","帶一張模擬故障表，分列每次只改的一項、觀察結果和仍未測試的原因。","若只夠時間示範一次檢查，哪個結果最能令你改變判斷？"],
      en:["An interviewer asks how you ruled out other faults. What would you show?","Bring a mock fault log with one change per row, the result and an alternative still untested.","If you could demonstrate just one check, which result might change your diagnosis?"],
    },
    work:{
      tc:["交班時故障沒有再出現，報告可以寫「已修好」嗎？","寫明試驗次數、使用條件和未能重現的現象，請接班同事覆述下一項檢查。","故障暫時不見了，還想留甚麼線索給下一班追查？"],
      en:["Is a quiet test run enough to mark a fault fixed?","Document runs, conditions and the symptom you could not reproduce. Ask the next technician to name the next check.","When the fault disappears, which clue would you leave for the next shift?"],
    },
  },
  RCA: {
    role:667,
    study:{
      tc:["看得懂對稱軸，畫倒影時卻把左右也調轉？","遮住範例，先標三個地標離水面的格數，再反摺方格紙核對。","哪種做法令你想多畫一個倒影，逐格核對還是摺紙對看？"],
      en:["Do you reverse left and right when drawing a reflection?","Cover the example. Mark three landmarks by their distance from the waterline and fold the grid to check.","Which would tempt you to draw another reflection, checking squares or folding the paper?"],
    },
    hobby:{
      tc:["拼貼夜景只剩三款藍色，怎樣讓渡輪仍然突出？","先用紙片排出連續色帶和交錯色帶，從門口看哪一版仍見到船身。","哪兩款藍色放在一起，最令你想多拼一艘船？"],
      en:["Can a ferry stand out with just three shades of blue?","Arrange paper tiles in bands and then alternating patches. Check which keeps the hull visible from the doorway.","Which two blues together make you want to cut out another boat?"],
    },
    search:{
      tc:["應徵鋪瓦時，怎樣展示在窗角接續圖案的思路？","用方格紙畫一幅有窗洞的牆，標出起點，附上兩種收邊方案與取捨。","面試時，你想先展示窗角的接縫，還是退後看全幅圖案？"],
      en:["How could a tiling applicant show a pattern around a window?","Map a wall and opening on squared paper. Mark the start and explain the trade-off between two edge layouts.","Would you show the interviewer the corner joint or step back to view the whole pattern?"],
    },
    work:{
      tc:["樣板獲批後發現牆身比圖則窄，會先讓客戶看哪裏？","在縮尺圖上排出兩個起點，標出兩端餘下的寬度，確認保留哪條主圖線。","若牆身只能保留一邊完整圖案，你會想怎樣讓客戶比較？"],
      en:["The wall is narrower than the approved design. Which detail needs a decision?","Show two starting lines on a scale plan. Label the end widths and confirm which motif must stay aligned.","If only one edge could keep a full pattern, how would you show the client the choice?"],
    },
  },
  RCS: {
    role:531,
    study:{
      tc:["工具名稱全記住，實習時卻要逐個抽屜找？","在空白櫃圖畫出三件常用工具的位置，實地核對後請同學照圖取一件。","拿工具不再費時後，你想替自己整理，還是替下一組畫位置圖？"],
      en:["Do you remember tool names but open every drawer?","Plot three items on a blank cabinet map. Check the real layout and have a classmate retrieve one using your map.","Once finding tools is quick, would you arrange your own drawer or map it for the next group?"],
    },
    hobby:{
      tc:["興趣班共用的畫筆常常放錯筒，哪個標記最有用？","在一組筆筒貼筆尖輪廓，另一組寫筆號，看看新組員收拾時在哪裏停下。","如果拿錯畫筆的人設計新標記，你想看他怎樣分筒嗎？"],
      en:["Which labels help new club members return paintbrushes?","Try tip shapes on one set of pots and size codes on another. Watch where a new member pauses during cleanup.","If someone who mixed up the brushes designed a label, would you watch how they grouped them?"],
    },
    search:{
      tc:["餐廳服務助理面試如何展示支援新同事的做法？","擺一套餐具，畫出補給位置，讓朋友照小卡重擺，指出他曾找不到的一件。","哪項準備能讓新人自己找到餐具，毋須你一直站在旁邊？"],
      en:["How could you demonstrate helping a new restaurant assistant?","Lay one place and map the supply drawer. Have a friend repeat the setting and show which item they struggled to find.","What preparation would let a new starter find the cutlery without you nearby?"],
    },
    work:{
      tc:["午市換枱快，後來的同事總是漏放一隻匙？","按取用次序重排備餐格，留一張完成照。下一輪請接手的人自己對照並報缺。","補回那隻匙後，還想親自試一次換枱，看看甚麼時候最易漏嗎？"],
      en:["Why does a spoon keep going missing during lunch resets?","Arrange the service drawer in picking order. Leave a reference photo and ask the next helper to flag gaps after one round.","Once the spoon is back, would you reset a table to see where it gets missed?"],
    },
  },
  RCE: {
    role:776,
    study:{
      tc:["背得出所有器材，模擬開場卻把試音放在點名之前？","把流程卡反轉，憑記憶排出先後，再為每兩步寫出依賴關係。","排好開場次序後，想自己試音還是確定全隊準備好？"],
      en:["Can you list the gear but miss a dependency in the sound check?","Turn the cue cards over and rebuild the order. Explain what each step needs from the previous one.","With the running order set, would you check the sound or confirm the team is ready?"],
    },
    hobby:{
      tc:["樂隊每次試音都有人重做同一項，誰可以叫停？","把各聲部寫成可翻面的卡，指定一人確認完成，排一次看看還有沒有重複。","所有項目都已打勾，親自作出開始的決定會增加樂趣還是壓力？"],
      en:["Why does the band check the same channel twice?","Use a reversible card for each section. Assign one person to confirm it, rehearse and count duplicates.","With every check complete, would making the call to start add pleasure or pressure?"],
    },
    search:{
      tc:["裝配崗位要求配合班組，面試可以帶甚麼小示範？","用積木模擬兩站工序，在交接卡寫清件數、方向和誰可確認放行。","你最想讓面試官看到裝配的手勢，還是示意下一位接手的一刻？"],
      en:["How could a short demonstration show teamwork on an assembly line?","Model two stations with blocks. Put count, orientation and who can sign off on a handover card.","Would you show the assembly technique or the cue for the next person to take over?"],
    },
    work:{
      tc:["上站說「一批完成」，下站卻只收到半批，先查甚麼？","比對兩站批號、件數和交接時間，請各站各讀一次紀錄，標出第一處差異。","找回半批物件後，想再核數，還是和兩站訂出「完成」的意思？"],
      en:["One station reports a full batch and the next receives half. Where would you look?","Compare batch IDs, counts and times. Ask both stations to read back their logs and flag the first mismatch.","Once the missing half turns up, would you recount it or agree what ‘complete’ means?"],
    },
  },
  IRA: {
    role:252,
    study:{
      tc:["背完力的定義，換一幅帆船圖卻畫不出方向？","先遮住答案畫力箭嘴，再對照例題，標明每支箭作用在哪個物件上。","箭嘴畫對後，你較想解釋船為何轉向，還是摺一隻船來驗證？"],
      en:["Do the force arrows make sense on an unfamiliar sailboat sketch?","Draw them before checking the worked example. Label the object each arrow acts on and correct one mismatch.","With the arrows right, would you explain the turn or fold a boat to test it?"],
    },
    hobby:{
      tc:["紙帆的形狀和大小同時改了，怎知道哪項令它轉彎？","剪兩張面積相同的帆，固定風向，從上方描出船頭的轉動。","船為何轉彎已經弄清楚，還想花一晚把這個原理畫成會動的故事嗎？"],
      en:["Did the paper boat turn because of sail shape or area?","Cut two sails of equal area. Keep the breeze from one direction and trace the bow’s movement from above.","Once you know why the boat turns, would you spend an evening animating the explanation?"],
    },
    search:{
      tc:["申請物理研究實習，怎樣讓評審看出動畫背後的推理？","並排展示預測軌跡、實拍路徑和修訂後的一格，圈出原本估錯的位置。","動畫停在哪一格，最容易讓評審問到你想解釋的物理原理？"],
      en:["Can a physics internship panel see the reasoning behind an animation?","Show the predicted track, a filmed run and one revised frame. Circle the point where the prediction failed.","Where would you pause the animation to invite the physics question you hope to answer?"],
    },
    work:{
      tc:["演示短片把船畫成直線前進，實測卻在擺動，該留下甚麼？","把實測路徑疊在動畫上，向製作組標出為方便解說而簡化的一段。","若保留船身擺動會令短片較難看懂，想怎樣呈現這個差異？"],
      en:["The demo sails straight but the measurements wobble. What should stay visible?","Overlay a measured path on the animation. Show the production team which movement the explanation simplifies.","If keeping the wobble makes the film harder to follow, how would you show the difference?"],
    },
  },
  IRS: {
    role:14,
    study:{
      tc:["把「很難用」寫進觀察報告，別組能照着量度嗎？","把動作拆成握住、拉動、鬆開。合上筆記重述判準，再拿同一段示範核對。","哪一個實際動作最值得記錄，讓別組看得出工具難用在哪裏？"],
      en:["Could another group measure “hard to use”?","Define grasping, pulling and releasing. Recall the criteria without notes and check both groups against one demonstration.","Which movement would you record so another group could locate the difficulty?"],
    },
    hobby:{
      tc:["把背囊拉環換成布帶，戴手套的人真的方便了嗎？","邀請朋友交替用兩款拉環，先觀察重新抓握的次數，再問哪款願意帶去遠足。","找到拉鏈卡住的原因後，還想看另一位用家的手會停在哪裏嗎？"],
      en:["Does a fabric loop really help a hiker in gloves?","Alternate two zip pulls. Count re-grips before asking which one a friend would take hiking.","After solving the snag, would you watch how another person handles the same zip?"],
    },
    search:{
      tc:["環境調查實習要求實地記錄，怎樣展示工具易用性測試？","用空樣本袋做模擬，拍下戴手套開袋及讀標籤的步驟，附上一項改動。","你最想帶面試官到哪個現場，讓他親手試一次記錄？"],
      en:["How could a fieldwork applicant demonstrate a usability check?","Stage a trial with empty sample bags. Show how someone in gloves opens one and reads its label, then document a revision.","Where would you take the interviewer to try recording a field observation?"],
    },
    work:{
      tc:["野外記錄表有一欄經常留白，是問題不清楚還是操作不便？","讓同事拿着常用夾板走一次填表流程，記下停手的位置，改版後再試。","改過的欄目有人填了，還想跟到野外，看看他怎樣填嗎？"],
      en:["Is a field on a survey sheet blank because of wording or handling?","Ask a colleague to use the usual clipboard for a dry run. Mark where writing stops and retest the revised layout.","Once the revised field gets filled in, would you follow someone outside to see how?"],
    },
  },
  IRE: {
    role:105,
    study:{
      tc:["兩天的用水總量相同，是否代表用水習慣也一樣？","先寫下比較所需的分母，再用兩天的到校人數換算每人用量，解釋差別。","把用水拆成不同時段後，哪個高峰最值得親自去看？"],
      en:["Does the same daily water total mean the same pattern of use?","Name a denominator before opening the dataset. Use attendance to calculate use per person and explain the difference.","After splitting usage by time, which peak would you investigate on site?"],
    },
    hobby:{
      tc:["種植小組換了澆水壺，省下的水怎樣看得見？","在壺身貼刻度，輪流用兩款壺澆同一排花盆，記下用量和有多少灑在盆外。","如果調查報告只會存檔，沒有人跟進節水，量度本身還吸引你嗎？"],
      en:["Did the gardening club’s new watering can cut waste?","Mark a scale on each can. Try the same row of pots and log how much water was used and how much missed the pots.","Would measuring water use still appeal if the report was filed and nobody acted on it?"],
    },
    search:{
      tc:["申請水資源職位，提案寫「節水一半」卻只有一天紀錄，怎樣修訂？","把觀察日、比較基準和缺漏時段列在圖旁，改為提出下一輪量度計劃。","若不能承諾節水幅度，你還能向面試官提出哪個可驗證的小試驗？"],
      en:["Can a one-day reading justify “halved consumption” on an application?","Label the observation day, baseline and missing periods. Pitch a follow-up measurement plan instead of a savings claim.","Without promising savings, which small test would you want to propose?"],
    },
    work:{
      tc:["兩個場地都想先換設備，一方剛辦完大型活動，怎樣說服大家公平比較？","把活動日分開，按平日開放時數重算用量，請管理員核對時段。","兩個場地接受同一基準後，想跟進讀數還是爭取試用設備？"],
      en:["Which site merits a trial if one just held a festival?","Separate event days and compare use per ordinary opening hour. Ask each manager to verify the hours before presenting.","Once both sites accept a baseline, would you follow the readings or negotiate a trial?"],
    },
  },
  IRC: {
    role:255,
    study:{
      tc:["「破得快」和「黏不住」能用同一欄記錄嗎？","不看範例先寫下計時起點及終點，再用一段影片試填，為滑走的泡泡另設記號。","把破裂和脫落分開後，你會想再試哪一種材料？"],
      en:["Do bursting and sliding off belong in the same column?","Define the timer’s start and stop from memory. Try one clip and give sliding bubbles a separate mark.","After separating tearing from peeling, which material would you retest?"],
    },
    hobby:{
      tc:["第一個泡泡維持最久，之後愈來愈短，是桌面還是次序影響？","把兩款墊的先後對調，保留所有計時，看看差異是否跟着次序走。","如果每次都得到同樣結果，反覆記錄會讓你放心，還是想換一個問題？"],
      en:["Is the first bubble longest because of the mat or the order?","Reverse the two mats, keep every time and check whether the difference follows the order.","If every trial agreed, would keeping the record feel satisfying or make you want a new question?"],
    },
    search:{
      tc:["材料測試實習的作品集要不要保留失敗的一次？","附上原始表和判定無效的準則，用一張偏離畫面的截圖解釋缺值。","那次失敗令你改了哪個步驟，值得讓面試官親手試一次？"],
      en:["Should a materials internship portfolio include a failed run?","Include the raw table, a rule for invalid runs and a frame showing why a measurement went out of view.","Which change after the failed test would you invite the interviewer to try?"],
    },
    work:{
      tc:["兩組報告給出不同的耐用時間，是否真的測了同一件事？","對照樣本編號與終點定義，挑一段共同影片各自判讀，再比對時間差。","兩組採用同一起點後，還想逐行追查舊數據嗎？"],
      en:["Did two teams reporting different lifetimes measure the same endpoint?","Check sample IDs and endpoint definitions. Score one shared recording independently and compare stopping times.","With a common starting point, would you go back through the old readings line by line?"],
    },
  },
  IAR: {
    role:45,
    study:{
      tc:["生物圖畫得很細，卻解釋不到構造和功能的關係？","合上書用三筆畫出腳趾、接觸面和牆，為每一筆加一句作用，再對照原圖。","替圖中一條紋理加上功能說明時，最想找哪個實物核對？"],
      en:["Can you explain the function behind a detailed biology drawing?","Sketch the toe, contact area and wall from memory. Label what each contributes, then check the textbook.","When labelling a structure’s function, what real object would you check it against?"],
    },
    hobby:{
      tc:["遊戲地圖加上防滑紋，朋友會知道可以拖動嗎？","做兩張只有把手紋理不同的紙稿，不作提示，看看朋友第一下按在哪裏。","從壁虎得到設計線索後，還想繼續查牠的構造，還是立即做一個把手試用？"],
      en:["Will ridges tell a friend the game map can move?","Make two paper screens differing only in handle texture. Give no hints and note the first place a friend taps.","Once the gecko suggests a grip, would you keep reading about its feet or build a prototype?"],
    },
    search:{
      tc:["介面作品集寫「靈感來自自然」，評審怎知道這個決定有用？","放上腳掌草圖、被誤當裝飾的按鈕和改版，附一個實際試用動作。","哪張試用照片最能令評審看見自然紋理改變了手指的動作？"],
      en:["How could a portfolio justify a design inspired by nature?","Pair the foot sketch with a control mistaken for decoration and its revision. Show one observed action from a trial.","Which trial photo shows how a natural texture changed a finger movement?"],
    },
    work:{
      tc:["拖動把手十分顯眼，試用者仍然只按一下，下一版改甚麼？","重看首次接觸的位置，另做一版加入移動方向，給沒看過舊版的人試。","如果加一句「拖動」就有效，還想試一個不用文字的把手嗎？"],
      en:["People tap a very visible handle once. What would you change?","Check their first point of contact. Add a movement cue to a second prototype and try it with a fresh user.","If the word ‘drag’ works, would you still test a handle without a label?"],
    },
  },
  IAS: {
    role:272,
    study:{
      tc:["記得碼頭重建年份，卻說不出哪張舊相支持這個年份？","先排出三張相的次序，寫下招牌或岸線線索，再翻查館藏日期。","找到正確年份後，照片裏哪個細節仍令你想追查碼頭的故事？"],
      en:["Can you link a date in your history notes to a particular pier photo?","Order three photos without captions. Justify the sequence with signs or shoreline features before checking the dates.","Once the date is settled, which detail in the photo keeps you curious about the pier?"],
    },
    hobby:{
      tc:["帶朋友按舊照片遊街，電車站已搬走，還認得原來的路口嗎？","畫一張透明疊圖，只留一幢仍在的建築物，讓朋友試着找拍攝位置。","街坊看着你的圖補上一段新回憶，會想翻查哪張舊相，還是先聽他說下去？"],
      en:["Could a friend find the old tram stop after it moved?","Make a transparent overlay anchored to one surviving building. Let a friend find the original camera position.","When a map prompts a new memory, would you reach for another photo or stay to hear the story?"],
    },
    search:{
      tc:["歷史研究助理面試問口述記憶和照片有出入，會怎樣展示？","交一頁圖說，分開列出照片可見的細節、口述版本和仍待查證的年份。","若兩個版本都合理，想怎樣讓面試官看見仍待查證的地方？"],
      en:["What could a history panel learn from a disputed photograph?","Prepare a caption separating visible details, the oral account and the date still needing verification.","If both accounts are plausible, how would you show the interviewer what remains uncertain?"],
    },
    work:{
      tc:["展覽開幕前，街坊指出圖說把兩代碼頭混在一起，先改哪裏？","核對原始編號和地圖版本，在圖說分列兩個年代，再請街坊試讀。","圖說改好後，你最想再訪問街坊，還是並排展示兩代碼頭？"],
      en:["A resident spots two generations of pier in one caption. What needs checking?","Verify archive IDs and map editions. Separate the two periods in the caption and ask the resident to reread it.","After fixing the caption, would you revisit the neighbour or display both piers side by side?"],
    },
  },
  IAE: {
    role:28,
    study:{
      tc:["「搬遷後人流少了」是錄音原話，還是自己下的結論？","先憑記憶寫下原句，再聽一次，把時間、地點和推論用不同符號標出。","聽回錄音後，哪一句原話令你想另找人流數據？"],
      en:["Did a caller report lower footfall or did you infer it?","Write down the line from memory. Replay it and mark the time, location and inference with separate symbols.","Which recorded phrase makes you want to look for footfall counts?"],
    },
    hobby:{
      tc:["剪社區聲音地圖時，先聽小販還是乘客的版本會改變看法嗎？","交換兩段錄音的次序，請朋友各寫一句標題，再比對用字。","查證後最戲劇化的版本被推翻，另找一個開場會令你更投入嗎？"],
      en:["Does hearing a vendor before a commuter change a neighbourhood story?","Reverse the order of two clips. Ask friends to write headlines and compare the words they choose.","If checking the facts rules out the dramatic version, would finding a new opening draw you in?"],
    },
    search:{
      tc:["應徵規劃實習，怎樣把街訪變成值得跟進的提案？","在小地圖標出兩種說法所指的入口，用一分鐘解釋要在哪裏補做人流觀察。","若只獲一次跟進機會，想再訪一位街坊還是爭取試行方案？"],
      en:["How could a planning intern turn street interviews into a proposal?","Map the entrance each account refers to. Give a one-minute pitch for where another pedestrian count would help.","With one follow-up, would you interview another resident or seek a pilot?"],
    },
    work:{
      tc:["會議只想播最戲劇化的訪問，但另一個入口情況相反？","在簡報放兩段等長引述，配上各自的位置和時段，請團隊選下一個查證點。","若只能多播十秒，你會選哪句話讓會議聽到另一個入口的情況？"],
      en:["One striking interview dominates a meeting. What happened at the other entrance?","Present two equally long extracts with their times and locations. Ask the team where to verify next.","With ten more seconds, which voice would you play to represent the other entrance?"],
    },
  },
  IAC: {
    role:18,
    study:{
      tc:["兩段聲音音高相同，為何聽起來節奏不同？","先聽寫長短和停頓，再對照時間軸，用另一個符號標出自己漏記的空隙。","聽第二次之前，你想先畫出拍子，還是先量兩聲之間的距離？"],
      en:["Why do two clips at the same pitch sound rhythmically different?","Notate lengths and rests by ear. Compare with the timeline and mark each missed gap with a new symbol.","Before listening again, would you sketch the beat or measure the gap between sounds?"],
    },
    hobby:{
      tc:["觀鳥筆記一星期後還能靠圖形認出原來的叫聲嗎？","把三段聲音畫成短譜，下次出門前打亂錄音，憑記號配對再揭曉。","朋友第一次看就讀懂你的鳥鳴記號，這跟自己聽出規律，哪樣較有趣？"],
      en:["Can last week’s sketches still identify the calls?","Draw three short scores. Shuffle the clips before your next walk, match them from the marks and check the originals.","Which feels more rewarding, hearing a pattern or seeing a friend read your marks at first sight?"],
    },
    search:{
      tc:["數據科學實習作品只有漂亮的聲紋圖，別人怎樣重做分類？","附上標記規則、兩段相似樣本和一個判錯案例，請同學獨立試分。","若評審用你的規則把聲音分錯，哪個標記最值得重畫？"],
      en:["Could a reviewer reproduce the labels behind a sound chart?","Supply a coding key, two similar clips and a misclassification. Ask a classmate to apply the key independently.","If a reviewer misclassifies a sound using your rules, which mark would you redraw?"],
    },
    work:{
      tc:["兩批錄音的叫聲數量突然相差一倍，是鳥多了還是標記方法變了？","抽同一分鐘，用兩版規則分別計數，把差異標在聲紋圖旁。","把兩批聲音重新標記後，還想找哪段錄音反覆聽？"],
      en:["Did calls double or did the labelling rule change?","Take one minute of shared audio and count under each rule. Annotate the differences alongside the spectrogram.","After relabelling both sets, which clip would you want to replay?"],
    },
  },
  ISR: {
    role:4,
    study:{
      tc:["滑輪圖上的箭嘴都畫對，同學卻以為兩端會一同向上？","先請他預測另一端的移動，再用紙輪和棉線慢拉一次，對照原圖。","同學親手拉線時，哪個反應最能令你重新理解那張圖？"],
      en:["Can a classmate draw the arrows yet expect both ends of the string to rise?","Ask for a prediction. Trace a cord over a paper wheel and compare each end’s movement with the drawing.","When a classmate pulls the cord, what reaction changes how you read the diagram?"],
    },
    hobby:{
      tc:["解謎玩具卡住了，直接替朋友拉線還是給他一個線索？","把兩端貼上不同顏色，讓朋友先選一端再試，問哪個標記幫到他。","同伴一試模型就明白了，還想換個設定，看看他怎樣推理下一步嗎？"],
      en:["When a string puzzle jams, what clue could help a friend solve it unaided?","Colour the ends differently. Let your friend choose which to pull and ask which mark helped.","When a model clicks for someone, would you change the setup to hear their next prediction?"],
    },
    search:{
      tc:["視光學實習面試要求向小朋友解釋鏡片，怎樣知道他跟得上？","用放大鏡和印刷字做模擬示範，請同伴預測移動紙張時會看到甚麼。","小朋友用自己的話講解後，你還想示範，還是想聽他提出下一個問題？"],
      en:["How could an optometry applicant check a child’s understanding of a lens?","Use a magnifier and printed words in a mock demo. Ask a partner to predict what moving the paper will do.","After the child explains it, would you show another example or listen for their next question?"],
    },
    work:{
      tc:["訪客點頭後仍不知道到哪個位置看示範圖，如何改提示？","先站到訪客的位置看指示牌，移動地面標記，再請同事照指示走一次。","訪客找對位置後，你想改指示，還是問他剛才看見了甚麼？"],
      en:["Visitors nod but miss the viewing spot for a demonstration. Is the sign clear?","Check it from their approach. Move the floor marker and ask a colleague to follow the route unaided.","Once the visitor finds the spot, would you revise the sign or ask what they noticed?"],
    },
  },
  ISA: {
    role:318,
    study:{
      tc:["會背月相名稱，換一個觀察角度卻認錯？","先畫出亮面朝向，再用球和桌燈模擬兩個位置，核對從座位能看見多少亮面。","若可自己選一個角度畫月亮，你會畫哪一幅最易認錯的圖？"],
      en:["Do you recognise lunar phases from a different viewpoint?","Sketch the lit side. Model two positions with a ball and desk lamp and check the visible fraction from your seat.","Which easily confused view of the Moon would you choose to draw?"],
    },
    hobby:{
      tc:["畫月亮連環圖時，讀者把地球的影子當成每月月缺的原因？","請朋友在每格畫出光從哪裏來，找出哪一格要補上觀察者的位置。","聽眾講得出原理但忘了故事，你還會想再寫一個版本嗎？"],
      en:["Does a comic make every lunar phase look like Earth’s shadow?","Ask a friend to draw the light direction in each frame. Find where the observer’s position needs adding.","If listeners remember the explanation but forget the story, would you still write a new version?"],
    },
    search:{
      tc:["環境科學試教只有三分鐘，怎樣讓人看見學生真的理解？","先收一幅課前預測圖，講完光影故事，換另一個位置請同學再畫一次。","三分鐘結束時，你最想看到學生畫出甚麼，才知道例子有用？"],
      en:["How could a three-minute teaching audition show a change in understanding?","Collect a prediction sketch, tell the light-and-shadow story and ask for a new sketch from a different position.","At the end of three minutes, what would you want a learner to draw to show the example worked?"],
    },
    work:{
      tc:["學生記得故事主角，卻解釋不到大廈背面為何早了入夜？","請他在校園平面圖畫出遮光位置，用兩個時段的照片修正故事結尾。","下次想帶學生到大廈背面觀察，還是改寫故事裏太陽的位置？"],
      en:["Students remember the hero but miss why a courtyard darkens early. What would you revisit?","Ask them to mark the obstruction on a campus plan and revise the ending using photos from two times of day.","Next time, would you take the class behind the building or redraw the Sun in the story?"],
    },
  },
  ISE: {
    role:269,
    study:{
      tc:["題目寫「一半受訪者」，圖表卻只計有回答的人，少了誰？","蓋上答案，先用人數還原兩個分母，再把漏答的人填回表內。","把未回覆的人放回圖裏後，最想請同學重新判斷哪一句？"],
      en:["Who disappears when a chart counts only those who answered?","Reconstruct both denominators in people before checking the solution. Restore non-responses to the table.","After adding nonrespondents to the chart, which claim would you ask a classmate to reconsider?"],
    },
    hobby:{
      tc:["讀書會群組流傳一句沒有出處的金句，要不要做一次追源挑戰？","分組找最早版本和相鄰兩句，交換頁碼，看看能否找到同一段。","找到原文後，想追查引句怎樣改變，還是教組員自己核對？"],
      en:["Could a book club trace a quote with no source?","Split up to find the earliest version and the two surrounding lines. Swap page numbers and try to locate the same passage.","Once you find the text, would you trace the changes or teach the group how to check?"],
    },
    search:{
      tc:["社會研究崗位問怎樣向公眾解釋抽樣偏差，會用哪個例子？","用一份模擬網上投票做兩張圖，請同伴指出哪些街坊根本未獲邀請。","如果聽眾能指出漏掉的一群人，還需要展示原本的統計表嗎？"],
      en:["How would you explain selection bias in a social research interview?","Make two slides about a mock online poll. Ask a partner which residents never had an invitation.","If listeners can spot who was missed, would you still want to show them the original table?"],
    },
    work:{
      tc:["宣傳稿把單一屋苑的意見寫成「全區都同意」，截稿前怎樣處理？","標出抽樣地點、日期與人數，邀請編輯把標題改至能由原表支持。","截稿前只可以改一行，哪個字眼最值得向編輯解釋？"],
      en:["A release generalises one housing estate to an entire district. What needs changing?","Mark the sampling location, date and count. Ask the editor to narrow the headline to what the table supports.","With one line left to change, which word would you discuss with the editor?"],
    },
  },
  ISC: {
    role:249,
    study:{
      tc:["平均數算對了，為何仍猜錯哪條線較常遲到？","先訂到達時限，逐日標記超時次數，再比較兩條線的平均數和超時比例。","若只能補一欄資料，你會揀遲到次數，還是最長延誤？為甚麼？"],
      en:["Why can the correct mean still give the wrong answer about lateness?","Set a deadline. Flag late days, then compare the mean and late fraction for both routes.","Would you add the number of late trips or the longest delay, and why?"],
    },
    hobby:{
      tc:["替朋友安排第一次球賽觀眾行程，步行轉車時間有沒有漏算？","按指引試走一次，分開記下候車、轉乘和找入口的時間，讓朋友選預留多少。","朋友選了較慢但較穩定的路線，會令你想在比較表加入哪一項？"],
      en:["Will a first-time spectator have enough time to change trains?","Walk the route. Log waits, transfers and the search for the gate separately so a friend can choose a buffer.","If a friend chooses the slower, steadier route, what would you want to add to your comparison?"],
    },
    search:{
      tc:["面試要解釋調查回覆延誤，怎樣區分寄送和輸入時間？","用虛構編號排出寄出、收回和入表三欄，圈出拖慢統計的一段。","哪一個時間印記最值得帶去面試，讓人理解等待發生在哪裏？"],
      en:["How would you explain survey delays in a research interview?","Use fictional IDs and show dispatch, return and data-entry dates. Circle the interval holding up the count.","Which timestamp would help an interviewer see where the wait occurred?"],
    },
    work:{
      tc:["兩區的每周趨勢不同，一區卻遲了兩天上載，如何提醒讀者？","把事件日期和上載日期分欄，標示未齊的星期，讓同事重畫可比較的區間。","修正日期後，你想比較兩區趨勢，還是測試讀者是否看懂提示？"],
      en:["Two districts show different trends. Did one upload two days late?","Separate event and upload dates. Flag incomplete weeks and ask a colleague to replot comparable intervals.","With the dates fixed, would you compare trends or test whether readers notice the warning?"],
    },
  },
  IER: {
    role:28,
    study:{
      tc:["排隊時間和服務時間混在一起，怎知道問題在哪裏？","畫出到達、開始辦理和離開三個時間點，用同一組數據分開計兩段。","把兩段時間拆開後，你會想到櫃枱前觀察哪個動作？"],
      en:["Where is the delay if waiting and service time share a column?","Draw arrival, start and finish on a timeline. Recalculate both intervals from the same observations.","With the two times separated, which movement at the counter would you watch?"],
    },
    hobby:{
      tc:["桌遊展的試玩隊伍擋住出口，改成兩列會好一點嗎？","在桌上用棋子模擬同一批來客，分別走兩種動線，找出仍會交叉的位置。","解開人龍的成因後，最想說服人改動線，還是親自搬好指示牌試一次？"],
      en:["Would two queues at a board-game fair free up the exit?","Model the same visitors with counters on a tabletop. Run both layouts and mark paths that still cross.","Once a queue makes sense, would you pitch a change or move the signs and try it?"],
    },
    search:{
      tc:["規劃作品集如何展示改道建議從哪裏來？","在平面圖疊上三次人流觀察，用可移動紙條示範改動前後，指出仍未解決的樽頸。","哪一個行人停下來的地方，最值得在作品集放大給人看？"],
      en:["Can reviewers trace your proposed detour back to evidence?","Overlay three pedestrian observations on a plan. Use movable strips to demonstrate the change and identify a remaining bottleneck.","Which pause on a pedestrian’s route would you enlarge in the portfolio?"],
    },
    work:{
      tc:["新指示牌前的隊伍短了，轉角會否反而擠塞？","約同事在兩處同時記錄相同時段的人流和等候，對照試行前再決定是否保留。","若指示牌令轉角更擠，你會想移牌重試，還是召集兩邊商戶討論？"],
      en:["The queue by the new sign shrank. Did it move around the corner?","Observe both points simultaneously with a colleague. Compare matched periods before and during the trial.","If the corner gets busier, would you move the sign again or convene the shopkeepers?"],
    },
  },
  IEA: {
    role:256,
    study:{
      tc:["圖上兩條線同時上升，足以說一項引致另一項嗎？","把圖題遮起，列出時間先後和一個可能同時影響兩者的因素，再重寫圖說。","當兩條線分開，最想追查哪一年，還是想重畫一張較易讀的圖？"],
      en:["Do rising lines show that one trend caused the other?","Hide the title. State the time order and a possible common factor before rewriting the caption.","When the lines diverge, would you investigate a particular year or redraw the chart?"],
    },
    hobby:{
      tc:["天氣謎題一揭開顏色就有人猜錯，線索出了甚麼問題？","先展示黑白版再展示彩色版，請朋友指出改變答案的那一格。","換一幅圖令聽眾改變看法，會想再設計一幅，還是查清楚哪個細節起作用？"],
      en:["Does colour give friends a false clue in a weather puzzle?","Show a monochrome version and then a colour one. Ask which square changed their answer.","If a graphic changes someone’s view, would you redesign it again or investigate which cue mattered?"],
    },
    search:{
      tc:["氣候政策面試只給一張投影片，怎樣同時講趨勢和不確定性？","讓一個年份作開場，再揭開完整時間軸和範圍，請人覆述結論。","若聽眾只記住一件事，想讓他帶走趨勢方向，還是估計的範圍？"],
      en:["Can one slide in a climate policy interview convey a trend and its uncertainty?","Start with one year. Reveal the full timeline and range, then ask a listener to restate the finding.","If one point sticks, would you choose the direction of change or the range of estimates?"],
    },
    work:{
      tc:["同事想用一次雷暴做長期趨勢的證明，如何保留吸引力？","把事件照片和多年紀錄並列，為每幅圖寫一句能支持的說法，請編輯配對。","把雷暴放回長期圖表後，哪個標題仍然令你想讀下去？"],
      en:["A colleague wants one storm to prove a long trend. How could the story keep its impact?","Pair an event photo with a multi-year series. Write a claim each can support and ask the editor to match them.","With the storm back on a long timeline, which headline still makes you want to read?"],
    },
  },
  IES: {
    role:265,
    study:{
      tc:["個案只訪問留下來的人，能解釋退出的原因嗎？","畫出加入到續留的流程，在每個分岔寫下還欠哪一方的看法。","如果只可加一條訪問題目，會問退出的人甚麼？"],
      en:["Can a case study of regulars explain why others left?","Map the route from joining to returning. Mark whose views are missing at each fork.","With one more interview question, what would you ask someone who left?"],
    },
    hobby:{
      tc:["棋會新人第一晚只看不下棋，應該立刻配對嗎？","下次讓新人選旁觀、跟一局或直接對弈，散場前問哪個安排令他願意再來。","若調查發現新人想自己學，你對推動師友配對的興趣會怎樣變？"],
      en:["A new chess club member only watches. Would pairing help?","Offer watching, shadowing a game or playing. At the end, ask which option made returning appealing.","If newcomers prefer to learn alone, how would your interest in running a buddy scheme change?"],
    },
    search:{
      tc:["面試被問如何評估迎新計劃，會只交出席率嗎？","做一頁模擬提案，並排首日出席、第二次回來的人數和一條自願回饋問題。","哪位新人的經歷最值得用來解釋出席率沒有顯示的事？"],
      en:["Would attendance alone evaluate an induction programme at interview?","Draft a mock plan with day-one numbers, return visits and one optional feedback question.","Whose first day could show what the attendance figure leaves out?"],
    },
    work:{
      tc:["配對計劃很受歡迎，夜班新人卻很少使用，為甚麼？","對照可聯絡時段和輪班表，邀請夜班同事試選另一個交接時間，再查使用情況。","如果夜班新人提出另一種支援，你想先試辦，還是先訪問其他班別？"],
      en:["Why do night-shift recruits rarely use a popular buddy scheme?","Compare contact windows with rotas. Invite night staff to choose a different overlap and check use after the trial.","If a night worker suggests another kind of support, would you pilot it or ask another shift first?"],
    },
  },
  IEC: {
    role:263,
    study:{
      tc:["試題只給總成本，怎樣找出人數增加後較划算的方案？","把固定費和每位收費分開，先估計兩線交點，再代入前後兩個人數核對。","找到兩個方案費用相同的人數後，還想試算哪些額外支出？"],
      en:["Which option costs less as attendance rises?","Separate fixed and per-person fees. Predict where the lines meet, then check a headcount on each side.","Once the plans cost the same per head, which extra expense would you check?"],
    },
    hobby:{
      tc:["同好會租近場還是遠場，車費由誰承擔會影響選擇嗎？","列出會費和參加者交通費兩欄，分別按小組和全員到場重算。","當兩個方案同樣合理，會想再核實一筆費用，還是向大家說明如何選擇？"],
      en:["Would the club choose differently if members paid their own fares?","Separate club fees from travel costs. Run the comparison for a small turnout and then for everyone.","With two defensible options, would you check one more cost or explain the choice to the group?"],
    },
    search:{
      tc:["環境經濟分析職位要求提出建議，資料不齊可以怎樣交代？","用兩個模擬場地做比較，列出未有報價的清運費和足以令排名倒轉的金額。","面試官讓你多查一項資料，哪個估算最可能改變建議？"],
      en:["How could an economics applicant make a recommendation with a missing quote?","Compare two mock venues. Mark unknown waste collection charges and the amount that would reverse the order.","If you could check one more estimate at interview, which could reverse your advice?"],
    },
    work:{
      tc:["評審委員想把每人平均費用最低的方案列首位，入座率可靠嗎？","把估計人數換成上次實到人數，重排表格，指明哪個假設左右結果。","若更改入座率就令排名倒轉，你最想向委員展示哪兩個情境？"],
      en:["The panel favours the lowest cost per visitor. How reliable is turnout?","Replace forecast attendance with the previous event’s actual count. Rerank and identify the assumption that matters.","If attendance reverses the ranking, which two scenarios would you show the panel?"],
    },
  },
  ICR: {
    role:168,
    study:{
      tc:["讀懂程式每一行，為何仍估錯暫停後的秒數？","不用電腦先寫出每次按鍵後的狀態，再跑一次，圈出第一個不同的數字。","追到秒數出錯的那一行時，想改程式，還是再試另一種暫停次序？"],
      en:["Can you read every line yet misjudge the timer after a pause?","Trace the state after each button press on paper. Run it and circle the first value that differs.","After tracing the wrong second, would you edit the code or try another pause sequence?"],
    },
    hobby:{
      tc:["棋鐘好像每局都走慢，會是中場暫停造成的嗎？","固定總時長，試一次連續計時、一次中途停再開，逐次對照另一個時鐘。","找到計時器出錯的規律後，重現錯誤和整理紀錄，哪個步驟較想再做？"],
      en:["Does a chess clock lose time because of a mid-game pause?","Use equal active durations. Compare one uninterrupted run and one paused run against a second clock.","After spotting a timing pattern, would you repeat the fault or organise the trace for someone else?"],
    },
    search:{
      tc:["軟件測試職位問「間中出錯」怎樣報告，會刪去哪個多餘步驟？","交一段自製計時器的重現片，附最短操作次序、預期和實際畫面。","若面試官按步驟重現錯誤，最想問他在哪一步仍要猜？"],
      en:["What is the shortest useful report for an intermittent timer bug?","Record a timer you made. Attach the fewest repeatable steps and screenshots of expected and actual states.","Once the interviewer reproduces the fault, where would you ask if they still had to guess?"],
    },
    work:{
      tc:["修訂後測試通過，但操作紀錄少了一次快速連按，真的可以結案嗎？","把舊紀錄逐項對回測試表，在測試版重做連按，補記差異。","補回快速連按後，你想親手多試幾次，還是替下次保留自動測試？"],
      en:["A test passed but omitted the original double tap. Is the ticket ready to close?","Match the old trace against the checklist. Repeat the taps in the test build and add the outcome.","With the rapid taps restored, would you retry by hand or save an automated check?"],
    },
  },
  ICA: {
    role:272,
    study:{
      tc:["舊報紙的出版日是否等於照片拍攝日？","先畫兩條時間線，一條記事件、一條記刊登日期，再核對圖片說明。","若報紙只證明最遲拍攝日期，想靠照片裏哪個細節再縮窄範圍？"],
      en:["Is the publication date of a newspaper the date of its photograph?","Draw separate lines for events and publications. Place the photo on both and check the original caption.","If the paper sets only a latest date, which detail in the photo could narrow the range?"],
    },
    hobby:{
      tc:["收藏的渡輪票少了年份，票價能否單獨斷代？","把票價和碼頭舊稱的使用時期畫成兩條色帶，只標出它們重疊的範圍。","歷史資料只足以確認一段時期，畫出不確定範圍也會令你滿意嗎？"],
      en:["Can a ferry fare alone date a ticket?","Plot when that fare and the old pier name were both used. Shade only the overlapping period in your album.","If a date stays uncertain, would drawing the possible range still feel satisfying?"],
    },
    search:{
      tc:["申請歷史研究工作，時間線上有空白會否扣分？","選一件未能確定年份的藏品，附來源編號、最早與最遲可能日期和查證方向。","時間線的哪一段空白最令你想在面試提出下一個研究問題？"],
      en:["How could an undated item strengthen a history application?","Add its source ID, earliest and latest plausible dates and the record you would check next.","Which gap makes you want to pitch a new research question at interview?"],
    },
    work:{
      tc:["展板把估計年份印成確實年份，撤換整張圖前可以怎樣修正？","為推算時段加虛線和圖例，請未參與製作的人指出哪些日期仍待核實。","若只能補一小段圖說，怎樣令觀眾一眼看出年份仍待核實？"],
      en:["An exhibition prints an estimate as an exact year. How can the graphic show uncertainty?","Use a dashed interval and a key. Ask a fresh reader to identify which dates are still open.","With only a short caption, how would you show visitors the year is still uncertain?"],
    },
  },
  ICS: {
    role:285,
    study:{
      tc:["兩條訪談紀錄描述相同事件，應合併還是保留？","先按時間和地點各排一次，找出相同與相異細節，再查原始訪談編號。","分開保留兩段紀錄後，哪個差異令你想再問一條問題？"],
      en:["Should two interviews describing the same event be merged?","Sort once by time and once by place. Note agreements and discrepancies, then check the original interview IDs.","Keeping both accounts, which difference invites a follow-up question?"],
    },
    hobby:{
      tc:["樂團散場後有兩個相似的譜袋，怎樣替團友找回原來的一個？","查借用表和座位圖，私下請物主說出一個沒有公開的識別細節。","若物主永遠不知道是誰尋回失物，查清線索的過程還值得再做嗎？"],
      en:["Two score bags look alike after rehearsal. How could you reunite them with their owners?","Consult the loan register and seat plan. Privately ask each owner for one unlisted identifying detail.","If the owner never knew who solved the case, would you still enjoy tracing the clues?"],
    },
    search:{
      tc:["應徵研究助理時，如何證明自己會處理重複訪問而不洩露姓名？","用虛構代號做一張核對表，示範保留原始記錄和註明合併原因。","最想讓面試官看到你如何找出重複，還是如何保留兩次不同的回應？"],
      en:["How could a research assistant demonstrate checking repeat interviews privately?","Use invented IDs in a reconciliation table. Show how original rows survive and why one pair was linked.","Would you show how you spotted a repeat or how you preserved two different answers?"],
    },
    work:{
      tc:["受訪者說已回答問卷，名單卻顯示未交，應再催一次嗎？","先按匿名編號核對收件時間和匯入批次，暫停該項提醒，交由負責人確認。","核對後確認已交，想先回覆受訪者，還是先追查名單更新的環節？"],
      en:["A respondent recalls replying but the list shows no return. Send another reminder?","Pause that reminder, match the study ID against receipt time and import batch, and ask the lead to confirm.","Once submission is confirmed, would you reply to the person or trace the update delay?"],
    },
  },
  ICE: {
    role:181,
    study:{
      tc:["總開支增加一定是單價上升嗎？","先按舊單價重算新數量，把數量造成的差額圈起來，再換入新單價核對總數。","分開數量和單價後，哪一筆變動令你想翻查原單？"],
      en:["Does a higher bill mean the unit price rose?","Price the new quantity at the old rate. Mark the volume effect before applying the new rate and checking the total.","Once price and volume are separate, which change sends you back to the invoice?"],
    },
    hobby:{
      tc:["模型團購有人想合併寄貨，拆成兩箱真的較貴嗎？","用公開價目表試算兩款包裝，把跨過重量級別的那一件標在清單上。","運費差額對清楚了，還想走到會議桌前提另一個安排嗎？"],
      en:["Would two parcels really cost the model club more than one?","Check both arrangements against a published price table. Mark the item that crosses the weight band.","After reconciling the bill, would you want to take a different plan into the meeting?"],
    },
    search:{
      tc:["申請運籌分析工作，節省運費的試算怎樣讓人信服？","附三筆虛構訂單和完整公式，指出哪個交貨期限令最便宜的組合不可行。","面試官質疑節省幅度時，你最想讓他親手改哪個數值試試？"],
      en:["How could an operations research applicant make a savings model credible?","Include three fictional orders and visible formulas. Show which deadline rules out the cheapest combination.","If an interviewer doubts the saving, which number would you let them change?"],
    },
    work:{
      tc:["月結省了運費，加急單卻多了，方案值得延續嗎？","把每筆加急費連回原來批次，按時送達和總成本並排交給主管比較。","若計入加急費就沒有節省，還有哪個理由令你願意延續方案？"],
      en:["Freight fell but urgent orders rose. Should the plan continue?","Link each rush fee to its original batch. Show on-time delivery alongside total cost for the next decision.","If rush fees cancel the saving, what could still make the plan worth keeping?"],
    },
  },
  ARI: {
    role:370,
    study:{
      tc:["看着立體圖覺得摺得起來，紙樣卻有兩面相撞？","不看範例畫出展開圖，為相接的邊配色，摺起時記下最先相碰的兩面。","兩塊紙相撞時，你最想先剪開試摺，還是找出圖上哪條線畫錯？"],
      en:["Why do two panels collide when the drawing looked fine?","Draw the net from memory and colour matching edges. Fold it and flag the first pair of faces that collide.","When two faces collide, would you cut and refold or trace a line in the drawing?"],
    },
    hobby:{
      tc:["迷你凳想保留纖薄外形，哪一版放上橡皮擦後仍能平放？","用相同卡紙，只換腳間距，從側面拍下模型放上橡皮擦前後的變化。","最喜歡的造型在測試中翻側，哪種改動會令你想再做一個模型？"],
      en:["Which slim model stool stays level under an eraser?","Use the same card and vary only leg spacing. Compare side views before and after adding the eraser.","When your favourite shape tips over, what change would make another prototype worth building?"],
    },
    search:{
      tc:["產品設計面試要看取捨，會帶走哪個失敗模型？","把最早翻側的一版和修訂版並排，標出改動尺寸及仍未做過的測試。","那個失敗模型最值得留下哪一道痕跡，讓評審看見你怎樣改？"],
      en:["Which failed prototype belongs in a product design interview?","Show the first model that tipped beside its successor. Mark the dimension you changed and a test still outstanding.","Which mark on the failed model would you keep to show the reviewer how you revised it?"],
    },
    work:{
      tc:["模型站得穩，客戶便想直接生產，怎樣交代試驗範圍？","把模型觀察和全尺寸仍待專業驗證的項目分欄，會上逐項確認。","若客戶同意再試，最想用下一個樣板驗證哪件事？"],
      en:["A client wants production after a model stands up. What remains unknown?","Separate scale observations from checks still needed on a full-size design. Review both columns with the team.","If the client agrees to another trial, what would you want the next model to test?"],
    },
  },
  ARS: {
    role:370,
    study:{
      tc:["素描裏手指有足夠空間，紙樣卻套不進去？","在圖上補出手指彎曲時的位置，用紙圈對照，量出最窄的一段。","把紙樣套進手指時，哪道摺痕令你想改回原來的素描？"],
      en:["Does a sketched handle leave enough room once fingers bend?","Draw the bent fingers into the sketch. Check with a paper loop and measure the narrowest gap.","When trying the paper shape on a finger, which crease would make you revisit the sketch?"],
    },
    hobby:{
      tc:["手作班的朋友說「可以」，拿着空杯模型時卻中途換手？","請他在紙樣上貼出想放拇指的位置，改一個弧度後再試。","朋友改了你最喜歡的線條後才握得舒服，還會想跟他改下一款嗎？"],
      en:["A friend says the empty model is fine but changes grip halfway. What next?","Let them mark a preferred thumb position with a sticker. Change one curve and try again.","If a comfortable grip means losing your favourite curve, would you still design the next one together?"],
    },
    search:{
      tc:["作品集如何交代一次用家意見改變了設計？","保留原稿、試握時的手勢草圖和加闊後的杯耳，為每張圖寫一句決定。","會讓評審留意用家的哪一句話，還是用家換手的那一刻？"],
      en:["How did one user comment alter your design?","Build a portfolio strip with the first sketch, a drawing of the test grip and the wider handle. Caption each decision.","Would you show the user’s exact words or the moment they changed hands?"],
    },
    work:{
      tc:["試用者一個要闊、一個要窄，是否只能取中間值？","先請兩人各自示範日常拿法，按握法分開記錄，再試可替換的紙樣。","若可以保留兩款闊度，你會想再配合哪個握杯動作？"],
      en:["One tester wants a wider handle and another a narrower one. Average them?","Watch each demonstrate an everyday grip. Group the notes by grip and try interchangeable paper forms.","With two widths available, which grip would you most like to design around?"],
    },
  },
  ARE: {
    role:48,
    study:{
      tc:["設計圖的隊徽比例正確，換成細碼為何擠到號碼？","用兩個尺碼畫出可印範圍，先估隊徽闊度再按比例核算。","試穿細碼後，想先重畫隊徽，還是剪一張實物大小的號碼來試？"],
      en:["Why does the crest crowd the number on a smaller shirt?","Plot print areas for two sizes. Estimate crest width, then scale it and check the clearance.","After trying the small size, would you redraw the crest or cut a life-size number to test?"],
    },
    hobby:{
      tc:["隊員很喜歡近看的細節，從看台卻認不到隊名？","把兩版紙圖貼在舊球衣上，請朋友從場邊讀出隊名，再決定保留哪些線條。","如果球衣上沒有隊名，還會同樣想做試印和向隊員推介嗎？"],
      en:["Can a teammate read the name from the stands?","Pin up two paper designs on spare jerseys. Ask a friend to read them from the sideline and decide which lines to keep.","Without a team name on the shirt, would sampling it and pitching it to the players feel as exciting?"],
    },
    search:{
      tc:["時裝設計面試要看從意念到實物，會怎樣介紹球衣？","帶一塊試印布和運動時的摺痕草圖，用半分鐘解釋為何把隊徽移位。","拿起球衣時，你最想評審摸到哪種布料，還是留意哪個比例改動？"],
      en:["How would you pitch the move from jersey sketch to garment?","Bring a sample print and a sketch of folds during play. Explain in half a minute why the crest moved.","Would you draw attention to the feel of the fabric or a change in proportions?"],
    },
    work:{
      tc:["贊助標誌變大後遮住隊號，怎樣讓兩方作決定？","在同一尺碼排兩款實物樣本，標示各方要求的可見範圍，請代表逐一確認。","若雙方都接受新位置，你還想親自到看台看一次號碼嗎？"],
      en:["A sponsor logo now crowds the team number. How could both sides choose?","Lay out two same-size mock-ups. Mark the visibility each side requested and seek agreement on a version.","If both sides accept the placement, would you still check the number from the stands?"],
    },
  },
  ARC: {
    role:48,
    study:{
      tc:["為何照紙樣描兩次，結果有兩邊左袋？","先不用範例畫出布面和翻轉方向，再用一面有色的紙試剪左右一對。","摺好一對左右袋後，你會想替紙樣加哪個提醒？"],
      en:["Why did the same pattern give you two left pockets?","Sketch the fabric face and flip direction without the example. Test a mirrored pair on paper coloured on one side.","With a left and right pair ready, what reminder would you add to the pattern?"],
    },
    hobby:{
      tc:["上次做的布袋弧線很合心意，隔月再做還能重現嗎？","把起點、轉角和對位點留在紙樣，收起成品，下一次只用紙樣重畫。","若要把紙樣交給一位從未見過你的裁縫，你會享受把每個記號補清楚嗎？"],
      en:["Could you remake last month’s favourite bag curve?","Mark its start, turning point and notches on the pattern. Put the bag away and redraw from the pattern next time.","Would you enjoy refining every mark if a maker you had never met had to follow your pattern?"],
    },
    search:{
      tc:["申請時裝助理，怎樣展示紙樣可交給別人使用？","附一版有布紋方向、件數和對位記號的縮尺紙樣，請朋友試排並圈出疑問。","看到別人停下來看紙樣，想直接示範還是改好那個記號？"],
      en:["Could another maker use the pattern in your fashion application?","Add grain direction, piece counts and notches to a scale copy. Have a friend lay it out and circle ambiguities.","When someone pauses over your pattern, would you demonstrate or improve the mark?"],
    },
    work:{
      tc:["同一個袋口收到兩個不同版本，工場應先用哪份？","比對核准日期和改動位置，在分發表標明現行版本，請接收者讀回編號。","兩份紙樣只差一條線，想親手試縫，還是翻查誰確認過改動？"],
      en:["Two pocket patterns reach the workshop. Which is current?","Check approval dates and changed edges. Identify the approved copy on the issue sheet and ask recipients to confirm its number.","With one line changed, would you try a sample seam or trace who approved it?"],
    },
  },
  AIR: {
    role:170,
    study:{
      tc:["場景畫得很有氣氛，光源位置卻解釋不了？","蓋上參考圖補畫光線和遮擋物，再翻開核對最亮的位置。","找出光源後，想保持原來的氣氛，還是試試陰影完全相反的版本？"],
      en:["Can you locate the light source behind a moody scene?","Hide the reference and sketch the rays and obstacles. Uncover it and check your brightest spot.","Once you locate the light, would you keep the mood or try reversing the shadows?"],
    },
    hobby:{
      tc:["朋友在海底迷宮只追着發光的魚，入口反而沒人看見？","做兩版紙模型，只移動最亮的色塊，記下朋友第一個選擇的方向。","第一位玩家找到入口後，還想在海底多造一條讓人繞路的小徑嗎？"],
      en:["Do friends chase the glowing fish and miss the door?","Make two paper levels. Move only the brightest patch and record the first direction each friend chooses.","Once a player finds the entrance, would you enjoy building a side path just to invite discovery?"],
    },
    search:{
      tc:["應徵遊戲設計，精美截圖怎樣說明玩家的決定？","在畫面疊上預期路線和一次實際試玩的路線，標出第一次折返後修改的燈光。","哪一個玩家猶豫的畫面，比最漂亮的場景更值得放進作品集？"],
      en:["How could a game portfolio show a decision beyond a polished screenshot?","Overlay the intended path and one playtest route. Mark the lighting change prompted by the first wrong turn.","Which moment of player hesitation would earn a place beside the most beautiful scene?"],
    },
    work:{
      tc:["美術組調暗了入口，玩家開始迷路，保留氣氛還有甚麼方法？","先試只改門框明暗對比，請新玩家找門，記下第一眼望向哪裏。","若只移動一道光就能引路，還想花時間觀察下一位玩家的目光嗎？"],
      en:["A darker entrance suits the mood but players get lost. What could preserve both?","Alter just the doorframe contrast. Ask a new player to find the door and note the first place they look.","If one patch of light guides the way, would you still watch where the next player looks?"],
    },
  },
  AIS: {
    role:391,
    study:{
      tc:["分得清童話和動物觀察嗎？","先圈出故事中三個可查證的動作，用自然教育資料逐項核對，替虛構部分加上不同記號。","查清動物真正的習性後，想保留童話中哪一個虛構動作？"],
      en:["Which actions in a fairy tale could be checked against observations?","Pick three from memory. Check them against a nature guide and give invented details a separate mark.","After checking the animal’s habits, which imaginary action would you keep in the tale?"],
    },
    hobby:{
      tc:["猜謎故事一翻頁就被猜中，哪一條線索太早出現？","暫時遮住腳印，請小讀者逐頁說出猜想，再讓他選最想把腳印放回哪一頁。","小讀者用一條意料之外的線索解謎，會想聽他怎樣想，還是改寫下一頁？"],
      en:["Does the picture book give the answer away too soon?","Cover the footprints. Ask a young reader to guess page by page and choose where to put the tracks back.","A child finds a clue you never planned. Would you listen to their reasoning or rewrite the next page?"],
    },
    search:{
      tc:["童書寫作試稿如何顯示有查證又懂得留白？","交兩個版本的同一頁，旁註行為資料的來源和留給讀者發現的細節。","若編輯要刪去一段解釋，你會留下哪個細節讓孩子自己發現？"],
      en:["How could a children’s writing sample show both research and restraint?","Submit two drafts of a page. Annotate the source for an animal behaviour and the clue left for readers.","If an editor cut the explanation, what detail would you leave for a child to discover?"],
    },
    work:{
      tc:["試讀時孩子都記得月兔會說話，卻以為真兔也這樣溝通？","請他們分出想像和觀察，把真實線索畫進跨頁圖，再請另一組試讀。","孩子追問真兔怎樣傳意時，想陪他觀察，還是寫成下一個故事？"],
      en:["Readers think real rabbits communicate like the talking hero. Which clue is missing?","Invite them to sort fantasy from observation. Add a real cue to the spread and test with another group.","If a child asks how rabbits signal, would you watch together or write the next story?"],
    },
  },
  AIE: {
    role:170,
    study:{
      tc:["遊戲地圖把兩個年代的車站放在同一條線，怎樣找出錯處？","先依記憶連出路線，再對照兩張有年份的舊圖，圈出不可能同時出現的站。","發現年代錯置後，想重畫路線，還是設計一個找錯處的任務？"],
      en:["Does your game map combine tram stops from different eras?","Trace the route from memory and check it against two dated maps. Circle stops that could not coexist.","After spotting the time slip, would you redraw the route or turn it into a puzzle?"],
    },
    hobby:{
      tc:["朋友玩電車尋寶只管收集車票，會留意舊街名嗎？","試做一關要靠昔日站名找出口，觀察他在哪一步主動翻看舊圖。","電車的史料迫你重寫一關，這個限制會激起新構思，還是削弱推介的意欲？"],
      en:["Do players notice old street names or just collect tickets?","Make one exit depend on a former stop name. Watch when a friend first reaches for the period map.","If a tram record forces a rewrite, would the constraint give you a new idea worth pitching?"],
    },
    search:{
      tc:["遊戲面試只有一分鐘，如何令史料成為賣點？","先讓評審選一個站，再揭開年代不同的路線圖，示範同一決定帶來的兩個結局。","想讓面試官聽一段歷史，還是讓他用那段歷史解開第一關？"],
      en:["How could a one-minute game pitch make archive research matter?","Let a reviewer choose a stop. Reveal the maps for two eras and demonstrate the two outcomes of that choice.","Would you tell the interviewer the history or let them use it to solve level one?"],
    },
    work:{
      tc:["考證發現最精彩的一站當年尚未啟用，要刪掉整關嗎？","畫出改乘另一站和明示架空歷史兩條路線，請團隊比較改動成本及故事效果。","若要保留關卡的驚喜，哪一件當年已有的事物可以取代車站？"],
      en:["The best stop did not yet exist. Must the level go?","Storyboard a reroute and a clearly fictional timeline. Ask the team to compare rework and story impact.","Which feature of that period could replace the station and keep the surprise?"],
    },
  },
  AIC: {
    role:388,
    study:{
      tc:["課文用了倒敘，記得段落先後卻排不出事件次序？","合上書畫出敘述和發生兩行時間線，再按原文補上關鍵日期。","同一件事按時間和按原文各讀一次，哪個次序更想再讀？"],
      en:["Can you recall paragraph order but lose the order of events in a flashback?","Draw separate narrative and event timelines from memory. Fill the key dates back in from the text.","After reading the events in both orders, which sequence would you reread?"],
    },
    hobby:{
      tc:["連載小說的角色好像提早知道秘密，錯在哪一幕？","把線索寫在卡上，逐章才翻開當時可知的一張，圈出最早說漏嘴的對白。","打亂章節可以增加懸念，逐頁核對人物知情時間會否同樣有趣？"],
      en:["Does a character know a secret a chapter too early?","Turn over clue cards only as the story reveals them. Mark the first line that uses information still face down.","If reordering chapters adds suspense, would tracing what each person knows be just as enjoyable?"],
    },
    search:{
      tc:["應徵編輯，怎樣展示修正時間矛盾又保留懸念？","用自寫的兩段短文示範，只移動一條線索，附修改前後的知情時間表。","最想展示你找出矛盾的一刻，還是改完讀者仍猜不到結局的版本？"],
      en:["How could an editing sample fix a timeline without losing suspense?","Use two paragraphs of your own. Move one clue and attach a before-and-after chart of who knows what.","Would you show how you spotted the conflict or how your edit kept the surprise?"],
    },
    work:{
      tc:["改稿後主角提早一年出發，哪些章節需要重查？","沿年表找出受影響的年齡、信件日期和相遇場面，逐一標示待作者確認的頁碼。","把出發日改早後，哪場對話最令你想重寫，哪一段只想核對日期？"],
      en:["A revision moves departure one year earlier. What else needs checking?","Follow the timeline through ages, letter dates and meetings. Flag affected pages for the author.","With the earlier departure, which conversation would you rewrite and which date would you simply check?"],
    },
  },
  ASR: {
    role:552,
    study:{
      tc:["劇本寫「猶豫」，換成舞台指示可以怎樣看得見？","蓋上示範稿，把心情改寫成停步、探頭和縮回的次序，再讓同學演一次。","觀眾從半步停頓讀出猶豫，你還想換一件道具試試嗎？"],
      en:["Can an audience see “hesitation” in a stage direction?","Close the example. Translate the feeling into a pause, a peek and a retreat, then let a classmate perform it.","If a half-step conveys hesitation, would you still try using a prop?"],
    },
    hobby:{
      tc:["紙獅的眼眉看似生氣，朋友想演的卻是好奇？","用可移動紙眉試兩種角度，讓朋友配同一個探頭動作，請觀眾猜心情。","把紙獅眉毛移高後，想自己試演，還是請朋友演出他的好奇？"],
      en:["Does a paper lion look angry when the puppeteer means curious?","Try two moveable eyebrow angles with the same peek. Ask an observer to name the feeling each time.","After lifting the lion’s brows, would you perform or watch your friend show curiosity?"],
    },
    search:{
      tc:["劇場服裝助理面試，如何呈現跟表演者一起改衣的過程？","用紙袖套演示一次抬手，記下表演者的要求和調整後動作能否完成。","表演者哪個原本做不到的動作，最值得放進改衣紀錄？"],
      en:["How could a wardrobe applicant show collaboration with a performer?","Model a sleeve with paper. Document the performer’s request and whether the revised sleeve allows the raised-arm gesture.","Which movement the performer could finally make would you include in the alterations record?"],
    },
    work:{
      tc:["綵排時袖口遮住關鍵手勢，造型師又希望保留長袖？","讓演員以兩款臨時袖樣各做一次，從觀眾席核對手勢，交回設計師確認。","若長袖和手勢都能保留，哪一步最有趣，改袖口還是跟演員試動作？"],
      en:["A long cuff hides a key gesture in rehearsal. Could the silhouette stay?","Have the actor try two temporary cuffs. Check the gesture from the seats and return both options to the designer.","With sleeve and gesture intact, was it more interesting to adjust the cuff or rehearse together?"],
    },
  },
  ASI: {
    role:391,
    study:{
      tc:["同一張舊照片有兩種說法，怎分清親眼所見和後來聽聞？","把兩段回憶遮起來，憑記憶分兩欄寫，回看原文核對說話者。","聽過兩種說法後，你想重畫照片外的情景，還是追問誰在現場？"],
      en:["Which details of an old photo were witnessed and which were heard later?","Hide both accounts and sort details from memory. Check the speaker and wording against the originals.","After hearing both accounts, would you draw beyond the frame or ask who was there?"],
    },
    hobby:{
      tc:["畫家庭飲茶故事時，長輩記得味道，自己只記得座位？","先畫一格沒有對白的茶樓，請願意分享的家人各補一格，再比較焦點。","若兩段回憶都找不到相片證實，會想把兩個版本都畫下來嗎？"],
      en:["One relative remembers the taste of dim sum and another the seating. Which belongs in the comic?","Draw a silent opening panel. Invite willing relatives to add a panel each and compare what they noticed.","If no photo settles two memories, would you want to draw both versions?"],
    },
    search:{
      tc:["投稿家庭故事時，怎樣讓編輯看見對訪談原意的尊重？","用獲准分享的片段，並列原話、改編對白和刪去一個可識別細節的原因。","若原句比改寫平淡，哪個語氣仍然值得請編輯保留？"],
      en:["How could a writing sample show care with interview material?","Use an approved extract. Pair the original with adapted dialogue and explain why you removed an identifying detail.","If the original sounds plainer, what shade of voice would you ask the editor to keep?"],
    },
    work:{
      tc:["受訪者看完初稿說「當時沒有那麼傷心」，要重畫哪一格？","請對方指出失真的表情或旁白，試一版只保留動作的畫格，再請他確認。","改了表情後，想請對方先看畫面，還是再說一次當天的感受？"],
      en:["An interviewee says the draft makes a moment look too sad. What would you redraw?","Ask which expression or caption felt wrong. Try a panel showing the action alone and check it with them.","After redrawing the face, would you show the panel or listen to the memory once more?"],
    },
  },
  ASE: {
    role:384,
    study:{
      tc:["明白問答式樂句，帶大家唱時卻沒有人知道何時接？","不看譜拍出呼應的空拍，錄下第一句，請同學聽一次便試接。","大家接得上時，你更想編下一句，還是找一個讓新手看得懂的手勢？"],
      en:["Can you recognise a call and response yet leave the group unsure when to answer?","Tap the gap from memory. Record a short call of your own and ask a classmate to answer after one listen.","When everyone comes in, would you write the next phrase or invent a cue for newcomers?"],
    },
    hobby:{
      tc:["聚會上有人只想打拍子，能否一起完成一段表演？","在自創副歌留一拍給拍手，輪流讓朋友選領唱、和唱或打拍子，試完再換。","當大家都會唱，哪一刻更吸引你，帶頭唱第一句，還是退下來聽他們接唱？"],
      en:["Can someone who only wants to clap still shape a performance?","Leave a beat for claps in an original chorus. Rotate who chooses to lead, sing along or keep time.","Once everyone knows the song, would you lead the first line or step back to hear them take over?"],
    },
    search:{
      tc:["試音要展示帶動現場的能力，只交個人清唱夠嗎？","錄一小段自創呼應練習，保留示範、聽眾回應和按反應調整速度的片段。","哪一段觀眾回應，最能讓評審聽見你如何改變唱法？"],
      en:["Can a solo audition show how you lead a room?","Record a short original call and response. Keep the invitation, the reply and the moment you adjust tempo to the group.","Which audience response would let a judge hear how you changed your delivery?"],
    },
    work:{
      tc:["演出時前排唱得投入，後排卻總是慢一句，下一段如何調整？","和樂手約定一次清楚的起拍手勢，把回應句縮短，觀察後排從哪裏加入。","若後排能唱準最後一句，你還想把主唱位置交給他們試試嗎？"],
      en:["The front sings along but the back is a line late. What could the next section change?","Agree on a visible cue with the band, shorten the response and watch where the back row comes in.","If the back row nails the final line, would you invite them to take the lead?"],
    },
  },
  ASC: {
    role:399,
    study:{
      tc:["剪走停頓後語意變了，怎樣聽出分別？","盲聽原版和短版，各寫一句摘要，再看時間碼找出影響理解的停頓。","聽完兩個版本後，哪個停頓最值得放回去？你聽到甚麼？"],
      en:["Did trimming a pause change the meaning?","Listen to the original and short edit without labels. Summarise each and check the timecode of the pause that mattered.","Which pause would you restore after comparing both cuts, and what did you hear?"],
    },
    hobby:{
      tc:["家庭聲音相簿有些片段只想留給家人，分享前怎樣分清楚？","先做一份片段目錄，讓每位參與者勾選可分享範圍，再試排一個私人版本。","聲音故事只能給家人聽，還會想逐句調整節奏，保留那些停頓嗎？"],
      en:["Which parts of a family audio album can be shared?","Build a clip list and let contributors mark their sharing preferences. Assemble a private sequence from those choices.","If only the family will hear the edit, would you still enjoy shaping its pace and pauses?"],
    },
    search:{
      tc:["剪接作品集怎樣展示處理授權限制的判斷？","自錄兩段模擬訪問，一段標明只可用文字，附上時間碼和改用字幕的剪接表。","不能播放原聲時，你最想用哪種替代素材示範剪接決定？"],
      en:["How could an editing portfolio demonstrate permission decisions?","Record two mock interviews yourself. Mark one as text-only and show the timecoded edit where captions replace its audio.","If the voice is off limits, what substitute would you use to demonstrate the edit?"],
    },
    work:{
      tc:["受訪者臨時撤回一句說話，預告和正片會否仍有副本？","用片段編號找出所有剪接位置，逐一替換後請同事對照輸出檔再檢查。","移除片段後，較想重接故事，還是逐一確認所有版本已更新？"],
      en:["A contributor withdraws a sentence. Is it still in a trailer?","Trace the clip ID across all edits. Replace every use and have a colleague check the exported versions.","After the removal, would you rework the story or verify that every cut was updated?"],
    },
  },
  AER: {
    role:52,
    study:{
      tc:["看得懂分鏡，換一個拍攝角度就分不清人物往哪邊走？","收起分鏡，從記憶畫出兩個機位和行走方向，再用玩偶拍兩張相片核對。","哪個動作較容易令你發現方向錯了，畫箭嘴還是親自走一遍？"],
      en:["Can you follow a storyboard but lose screen direction when the camera moves?","Sketch both camera positions from memory. Photograph a toy from each one and check which way it faces.","Did drawing arrows or walking the scene make the change of direction click?"],
    },
    hobby:{
      tc:["一鏡到底拍得很順，朋友卻錯過了交接車票的一刻。怎樣把視線帶過去？","用手機試拍兩次，只改停鏡的位置。請沒看過分鏡的人說出誰拿了車票。","即使拍不到最後一鏡，哪一段走位或掌鏡的經驗仍值得你再試？"],
      en:["Your tracking shot flows, but did anyone notice the ticket change hands?","Film it twice on a phone, changing only where you pause. Ask a fresh viewer who ended up with the ticket.","Even without a finished take, which part of blocking or camera work would you repeat?"],
    },
    search:{
      tc:["短片是全組拍的，作品集怎樣顯示哪個決定由你做？","把原分鏡、現場走位圖和成片同一格並排，標出為避開玻璃倒影而改的機位。","最想解釋的是為何選這個鏡位，還是怎樣說服全組試拍？"],
      en:["How could a reel show your directing decision on a group production?","Place the storyboard, floor plan and final frame side by side. Mark the camera shift that kept a reflection out.","Would you explain the camera angle or how you persuaded the crew to test it?"],
    },
    work:{
      tc:["演員早一步到門口，攝影機還在轉彎。每次都要全組重拍嗎？","先只排轉角到門口這一段，以門把入鏡作為演員起步的訊號，看看能否連續接上。","若再拍一次，想自己推攝影機，還是站在門邊替全組打拍子？"],
      en:["The actor reaches the door while the camera is turning. Must the whole take start over?","Rehearse just the corner. Cue the actor when the handle enters the frame and see if the timing holds on a repeat.","For another take, would you move the camera or stand by the door and cue the crew?"],
    },
  },
  AEI: {
    role:390,
    study:{
      tc:["讀懸疑故事時知道結局，就以為伏筆很明顯。第一次讀時有甚麼線索？","合上書，按出場次序寫出三件物品。翻回原文，刪去到結尾才知道的資料。","知道答案後，還想重讀哪句對白，看看作者怎樣把線索藏起來？"],
      en:["Once you know the ending, which clues were really available to a first-time reader?","List three objects in order from memory. Check the passage and strike out details revealed only at the end.","Knowing the ending, which line would you reread to see how the clue was hidden?"],
    },
    hobby:{
      tc:["紙牌魔術一開始就有人猜中，問題出在台詞還是動作？","請兩組朋友各看一個版本，只改第一句。問他們在哪一刻開始懷疑那張牌。","觀眾猜中結局也很喜歡，會想再改橋段，還是找出他們喜歡的原因？"],
      en:["Is a line or a gesture giving away the card trick?","Show different friends two versions with only the first line changed. Ask when they first suspected the card.","If people predict the ending and still love it, would you change the scene or ask what held them?"],
    },
    search:{
      tc:["試稿要交一段吸引人的開場，怎樣交代刪去第一段的理由？","保留兩份稿，分別請讀者寫下讀完最想追問的事。用一條原句解釋取捨。","想讓編輯看見自己捨得刪去甚麼，還是讀者從哪一行開始追看？"],
      en:["A writing test asks for a hook. How would you defend cutting the first paragraph?","Keep both drafts. Ask readers what they want answered next and quote one line that explains your edit.","Would you show the editor what you cut or where readers started leaning in?"],
    },
    work:{
      tc:["試讀者記得意外結局，卻說不出主角為何冒險。要加解說嗎？","先把一個透露動機的動作放進開場，再請新讀者說出主角可能失去甚麼。","讀者明白了動機卻猜到結局，你會想再試哪一種寫法？"],
      en:["Readers remember the twist but miss the motive. Is more exposition the answer?","Move one revealing action into the opening. Ask new readers what the lead stands to lose before adding narration.","If the motive now gives away the ending, what version would you want to try next?"],
    },
  },
  AES: {
    role:51,
    study:{
      tc:["合唱練習時跟得上，合起樂譜卻找不到第二聲部從哪裏加入？","先哼出上一句的尾音，再拍出休止的拍子。重開樂譜，圈出漏數的一拍。","入拍穩了，還想自己唱好第二聲部，還是幫全組找一個共同提示？"],
      en:["Can you sing along but lose the second voice’s entry when the score closes?","Hum the preceding line’s last note and tap the rests. Reopen the score and circle the beat you missed.","Once the entry feels right, would you polish your part or find a cue the whole choir can use?"],
    },
    hobby:{
      tc:["朋友想跳絲帶舞，卻不想獨自站在最前。怎樣保留那個亮相動作？","先面對面模仿對方的動作，再輪流領舞。請朋友選一個願意再跳的版本。","朋友在雙人舞裏跳得更自在，哪個原本的獨舞動作還值得保留？"],
      en:["A friend likes the ribbon solo but wants to stay out of the spotlight. Could the move stay?","Try a mirrored duet and then swap the lead halfway. Ask which version they would dance again.","If your friend feels freer in the duet, which part of the solo would you keep?"],
    },
    search:{
      tc:["面試時只播最流暢的一段，別人怎會知道你怎樣帶排練？","用同一小節示範改動前後的手勢，請同伴背向樂譜試入拍，再說明哪個提示奏效。","如果只准播十秒，會選最動聽的一段，還是樂手終於跟上的一刻？"],
      en:["If the audition clip is flawless, how can a panel see your rehearsal decisions?","Demonstrate the old and new cues for one bar. Ask a partner to come in without a score and describe what worked.","With ten seconds to show, would you pick the best sound or the moment the players joined in?"],
    },
    work:{
      tc:["樂手說看得懂手勢，彩排時後排仍遲了半拍。從他們的位置看得到起拍嗎？","到後排看看樂譜架有沒有擋住視線，再把預備拍的手勢提高。重奏同一句，請後排指出哪一刻看清楚。","若沒有觀眾，還想多排一次，讓最後一排也能準時加入嗎？"],
      en:["The back row still comes in late. Can they actually see the upbeat over the stands?","Check the view from their seats. Raise the preparatory cue, repeat the phrase and ask when it became visible.","With no audience, would you still want another rehearsal to bring in the back row?"],
    },
  },
  AEC: {
    role:385,
    study:{
      tc:["聽到副歌就會跟唱，但能在沒有歌聲時找到轉段的位置嗎？","先憑記憶畫出段落次序，再播純音樂版，記下預計和實際轉段相差幾拍。","找到轉段後，想加一個新節奏，還是記下每次轉段的拍數？"],
      en:["You can sing the chorus. Could you find the transition without vocals?","Sketch the song structure from memory. Play an instrumental version and count the beats between your cue and the actual change.","Once you hear the change, would you add a rhythm or chart the bars between changes?"],
    },
    hobby:{
      tc:["拍紙風車短片時，每個轉場都加特效，哪一個反而蓋過了節拍？","保留同一段音樂，另剪一版只在重拍轉色。請朋友指出最記得哪個畫面。","只留一個轉場，會按風車轉動的方向，還是音樂的重拍來選？"],
      en:["Which effect in a pinwheel video distracts from the beat?","Cut a second version with colour changes only on downbeats. Keep the music fixed and ask which frame friends remember.","If you kept one cut, would the turning blades or the beat decide it?"],
    },
    search:{
      tc:["活動主辦人只看歌單，怎樣聽得出你安排轉場的心思？","用自製節拍錄一段由致辭轉到跳舞的示範，在時間軸標出收細音量和重新入拍的位置。","想靠現場混音讓人聽出差別，還是交一張別人也能照做的提示表？"],
      en:["How can a client hear your transition choices from a playlist alone?","Use original beats to demo a switch from a speech to dancing. Mark the fade and re-entry on a timeline.","Would you rather mix live or give someone a cue sheet they can reproduce?"],
    },
    work:{
      tc:["主持臨時延長致辭，原定的燈光和音樂提示怎樣跟着改？","跟燈光師約定以主持放下咪高峰為訊號，在流程表劃掉舊時間，試走一次才交班。","若主持再延長一分鐘，最想即場配樂，還是指揮大家同步換提示？"],
      en:["The speech runs long. What keeps the lights and music in sync?","Agree a visible cue with the lighting operator, cross out the obsolete time and rehearse the handover once.","If the speech ran another minute, would you improvise or coordinate new cues?"],
    },
  },
  ACR: {
    role:47,
    study:{
      tc:["版面看來平衡，縮印後為何一角特別擠？","不看格線先畫出三塊留白，疊回原稿量闊度，找出最窄的一處。","縮印後最想留住的是相片的大小，還是四邊的留白？"],
      en:["Why does a balanced layout feel cramped in a small print?","Sketch three spaces without the grid. Overlay the sketch on the original and measure the narrowest gap.","On the smaller print, what would you protect first, image size or space around the edges?"],
    },
    hobby:{
      tc:["攝影展的開場想由人像轉入街景，在哪裏換畫面最順？","用明信片在牆上排兩次，請朋友走過後說出記得的第一幅和轉折點。","相片排好之後，親手裝框掛牆會令你更投入，還是想把時間留給選相？"],
      en:["Where should a portrait sequence turn into street scenes?","Try two postcard layouts on a wall. Ask a friend walking past which opening and transition they remember.","Once the sequence works, would you stay to frame and hang the photos or return to choosing images?"],
    },
    search:{
      tc:["平面設計作品只有螢幕截圖，怎證明裝裱後仍看得清？","印一張等比例局部，連相框實拍，標出因框邊遮擋而改動的字距。","評審站到兩步外時，你想請他先讀哪行字？"],
      en:["How could a design portfolio show that a framed caption survives installation?","Print a full-size detail. Photograph it in the frame and mark the spacing revised after the edge covered a letter.","Two steps away, which line would you ask a reviewer to read first?"],
    },
    work:{
      tc:["場地換了較厚的相框，原本對齊的圖說全都偏了？","先量一個實框的可見範圍，更新定位紙樣，請同事試放第二幅再批量調整。","重新對齊第一幅後，想做一張定位紙樣，還是逐幅憑眼睛微調？"],
      en:["Thicker frames shift every label. How can you avoid reworking the wall twice?","Measure the visible area of one frame. Revise a positioning template and test a second image before updating the set.","Once the first frame lines up, would you make a guide or adjust each by eye?"],
    },
  },
  ACI: {
    role:47,
    study:{
      tc:["兩個字款看來一樣，考試時怎樣指出差別？","蓋上名稱，放大描出同一個字的收筆和內部空間，再對照字款樣本。","找出不同的一筆後，你會想臨摹它，還是查哪個年代開始這樣寫？"],
      en:["Can you distinguish two similar typefaces without their names?","Trace the ending strokes and centre spaces of the same enlarged letter. Check both against a specimen sheet.","After spotting the different stroke, would you copy it or trace when it first appeared?"],
    },
    hobby:{
      tc:["收藏中兩個近似封套究竟是不同年代還是再版？","按封套編號排卡，找出字距和印刷標記的差別，把不能確定的年份留空。","封套設計完成後，知道某一筆字的來歷，會令你想重排整個版面嗎？"],
      en:["Are two similar sleeves from different eras or a reissue?","Sort by catalogue number. Compare spacing and printer marks and leave any uncertain date open.","Would discovering the history of a single letterform make you want to rethink a finished layout?"],
    },
    search:{
      tc:["設計作品集寫「復古」，怎樣交代參考的是哪種印刷特色？","附一張自製字形對照表和館藏出處，圈出保留的筆形和為易讀而改的一筆。","若拿走「復古」兩字，想讓評審從哪一個印刷細節看出年代？"],
      en:["How could a designer substantiate “vintage” in a portfolio?","Make a lettering comparison with an archive reference. Circle one form kept and one stroke changed for legibility.","Without saying ‘retro’, which print detail would you rely on to suggest the period?"],
    },
    work:{
      tc:["展板準備印刷才發現同一款字有兩個年份，哪個可用？","核對字體初版和這張封套再版的紀錄，分開標年，再交一位同事校對。","若只能確定其中一款字的年份，換字會令你想重新設計嗎？"],
      en:["Two dates appear beside one typeface at proof stage. Which belongs there?","Check the original type release and the sleeve reissue separately. Label both and ask another reader to check.","If only one typeface can be dated, would switching it make you want to redesign the panel?"],
    },
  },
  ACS: {
    role:367,
    study:{
      tc:["感官描述全寫成「柔軟」，同學能分辨三種物料嗎？","先不用名稱寫下觸感差異，讓同學按描述配對，再改寫最常配錯的一句。","同學只看文字就認得物料時，你最想保留哪個形容詞？"],
      en:["Could a classmate distinguish three materials all described as soft?","Describe the textures without names. Ask someone to match them and revise the clue that causes confusion.","Once classmates identify the material from words alone, which adjective would you keep?"],
    },
    hobby:{
      tc:["手作展的朋友不想摸展品，還可以怎樣體會輕重？","做一版看垂墜形態、一版看移動幅度的展示，請朋友按感覺排序。","不觸摸展品也感到輕重，哪種提示最令你想再設計一件作品？"],
      en:["Could a friend who prefers not to touch the display still explore weight?","Show how the materials hang, then how far they move. Let the friend order them after each display.","If weight came across without touch, which cue would inspire your next piece?"],
    },
    search:{
      tc:["應徵美術指導助理，如何展示關心觀眾感受的動線？","畫一張展場分鏡，在停頓、可略過和重新加入的位置各加一個觀眾視角。","想帶面試官沿着展場走，還是先展示一位觀眾中途折返的路線？"],
      en:["How could an art direction applicant show care for visitors?","Storyboard a visitor’s view at three points in an exhibit where they can pause, skip a station or rejoin.","Would you walk the interviewer through the space or show where one visitor turned back?"],
    },
    work:{
      tc:["體驗區第一站排滿人，最後一站卻沒有人停留？","跟同事各走一條路線，記下能否看見下一站提示，試移一個標記再觀察。","最後一站多了人停留，你最想聽他們怎樣形容剛才的體驗？"],
      en:["Visitors queue at the first station but walk past the last. What do they see?","Walk two routes with a colleague. Mark where the next cue disappears, move one sign and observe again.","With more people stopping at the last station, what would you ask them about the experience?"],
    },
  },
  ACE: {
    role:367,
    study:{
      tc:["分鏡很漂亮，按時序排起來卻少了換景時間？","先不看表格列出每次扇面轉換需要的動作，放回時間線找出重疊。","要留出換景時間，哪個畫面你寧願縮短也不想刪去？"],
      en:["Why does the storyboard leave no time for scene changes?","List the actions between fan reveals without the schedule. Place them back on the timeline and mark overlaps.","To allow a scene change, which shot would you shorten rather than lose?"],
    },
    hobby:{
      tc:["社團表演要保留開扇的驚喜，哪個節目應放在前面？","用三張節目卡排兩個次序，請朋友聽完介紹後說最期待哪一次轉場。","場地只肯保留一個轉場，會想親自重排節目，還是爭取保留原來的構思？"],
      en:["Which act should precede the fan reveal?","Arrange three programme cards in two orders. Pitch each to a friend and ask which transition they most look forward to.","If a venue keeps only one transition, would you rework the running order or argue for the original?"],
    },
    search:{
      tc:["美術指導面試只有一張紙，怎樣同時展示主題和執行？","把扇面草圖、三個出場時點和一次可刪的換景排在同一頁，練習說出理由。","讓評審看完一頁後，你最希望他追問色彩選擇，還是人手調動？"],
      en:["Can a single page show both concept and delivery at an art direction interview?","Combine a fan sketch, three entrances and one optional scene change. Rehearse why that cut preserves the theme.","After that single page, would you welcome questions about colour or staffing?"],
    },
    work:{
      tc:["場地臨時縮短開幕時段，怎樣保住最重要的視覺效果？","在節目表劃出開扇一刻的前置步驟，提兩個縮短版本，請場地確認可行的一個。","少了一半時間，你想親自改開場畫面，還是爭取另一段演出時間？"],
      en:["The venue cuts the opening slot. Which visual moment must survive?","Mark what the reveal depends on in the running order. Offer two shorter cuts and confirm one with the venue.","With half the time, would you rework the opening image or negotiate a second slot?"],
    },
  },
  SRI: {
    role:247,
    study:{
      tc:["同學把「向窗生長」和「需要更多水」寫在同一欄，兩者有甚麼分別？","先用自己的話分開觀察和猜想，再對照一星期的照片，看哪一句能直接看見。","同學分清觀察和猜想後，想跟他一起記錄新葉，還是設計下一個問題？"],
      en:["Which can the class see in a photo, “leans towards the window” or “needs more water”?","Reconstruct an observation column and a hypothesis column. Check each against a week of photos.","Once a classmate separates evidence from guesses, would you track new leaves together or devise another question?"],
    },
    hobby:{
      tc:["朋友想種香草卻只有半個窗台，最想和他試甚麼？","各選一個位置，在相同時間記下光照和葉片方向，七天後互看速寫。","朋友已能獨自照顧香草後，還會想一起比較兩盆的變化嗎？"],
      en:["A friend has half a windowsill for herbs. What could you try together?","Pick a spot each. Note light and leaf direction at the same time daily and exchange sketches after a week.","Once a friend can tend the herbs alone, would you still enjoy comparing the two pots together?"],
    },
    search:{
      tc:["自然導賞試講如何讓參加者先發現線索？","準備兩張葉片朝向不同的照片，讓聽眾先指出差異，再問要到現場查甚麼。","參加者先找到線索時，你最想追問他看到哪個小變化？"],
      en:["How could a nature guide audition start with discovery?","Bring two photos of differently angled leaves. Invite an observation before asking what the group would check on site.","When a visitor spots the clue first, which small change would you ask them to describe?"],
    },
    work:{
      tc:["導賞團前排已找到新芽，後排說只見到葉子，怎樣接上？","換到另一個觀察角度，請後排描述第一眼看到的形狀，再讓前排跟着找。","後排看見新芽後，想讓他們指給別人看，還是帶他們找第二株？"],
      en:["The front row spots a bud but the back sees only leaves. How could they join in?","Change the viewing angle. Invite someone at the back to describe a shape and let the front row locate it.","Once the back row sees the bud, would you let them show it or help them find another?"],
    },
  },
  SRA: {
    role:475,
    study:{
      tc:["個案說想保留舊物，是否等於不想修補？","重讀對話前先列出物主明說的要求和自己猜的部分，再寫一句確認問題。","想保留的究竟是舊物的外觀、用法，還是上面的一處痕跡？"],
      en:["Does keeping an old object mean leaving it untouched?","Before rereading the case, separate stated wishes from guesses. Write one question that checks your reading.","What seems worth preserving, the look, the familiar use or one particular mark?"],
    },
    hobby:{
      tc:["修補聚會上朋友想留下磨白的隊徽，怎樣試色又不蓋住它？","用兩塊可移動布樣圍出不同邊框，請物主選擇或提出第三款。","物主決定保留舊補丁，令你滿意的是他作了選擇，還是能親手修補？"],
      en:["A friend wants a faded badge left visible at a repair gathering. What could frame it?","Place two movable fabric borders around the badge. Let the owner choose or sketch another edge.","If the owner keeps the old patch, is the reward in their decision or in doing the repair?"],
    },
    search:{
      tc:["家居照顧面試問如何尊重物主習慣，可以怎樣示範？","用兩張模擬桌面圖，先請對方指出不可移動的東西，再商量收納位置。","如果物主堅持原來的放法，你會用哪個小動作示範尊重他的選擇？"],
      en:["How could a home care applicant demonstrate respect for a person’s routine?","Use two mock tabletop layouts. Ask which items should stay put before suggesting a storage spot.","If the owner wants the old arrangement, what small action would show you heard them?"],
    },
    work:{
      tc:["家人想換掉舊收納袋，使用者卻靠袋上圖案認物，怎樣處理？","先問本人靠哪個細節辨認，提供保留原袋或沿用標記的選項，交班時記下意願。","保留圖案後，較想聽使用者解釋認物方法，還是一起設計新袋？"],
      en:["A family wants a new bag but its owner relies on the old pattern. Whose cue matters?","Ask the owner what helps them recognise it. Offer to keep the bag or its marker and document their preference.","With the pattern kept, would you learn how the owner recognises it or design a bag together?"],
    },
  },
  SRE: {
    role:570,
    study:{
      tc:["計劃書寫「人人都能參加」，有哪項工作沒有替代選擇？","畫出從報到到收拾的步驟，請同學挑出一個只能由同一種方式完成的環節。","若參加者自己提出替代做法，你想幫他試行，還是改整份分工表？"],
      en:["A plan promises everyone can join. Which task offers no choice?","Sketch the session from check-in to cleanup. Ask a classmate to find one step with only one way to participate.","When someone suggests a different role, would you try it together or revise the whole plan?"],
    },
    hobby:{
      tc:["社區花園只有一小塊地，如何讓遲到的人也能參與？","跟一位街坊試做植物名牌，留一半給下一組接手，記下他們需要哪個提示。","新參加者只想跟一位熟人做，還想召集整隊人，還是陪他把一小段做好？"],
      en:["How could late arrivals join a tiny garden project?","Start plant labels with a neighbour. Leave half for the next pair and note which instruction helps them pick up the task.","If a newcomer wants one familiar partner, would you gather a team or join them for a small task?"],
    },
    search:{
      tc:["健身教練面試問如何接待第一次來的人，會怎樣安排開場？","演一次兩分鐘接待，先問對方想觀察還是加入，再介紹可找哪位同事協助。","新會員說想先看一次，你會想留多少時間聽他說目標？"],
      en:["What could a fitness instructor audition show about welcoming a first visit?","Role-play two minutes of arrival. Ask whether the visitor wants to watch or join and introduce a named point of contact.","If a new member wants to watch first, when would you like to hear about their goals?"],
    },
    work:{
      tc:["新會員說找不到人帶他入組，當值表上卻有三位教練？","和同事從入口走一次，指定一位迎接者，下節再問新人在哪裏找到他。","讓一位教練負責迎新後，你想做第一位接待員，還是排下一更的人手？"],
      en:["Three instructors are on duty but a newcomer cannot find the group. What would help?","Walk in from the entrance with a colleague. Assign a greeter and ask the next arrival where they found them.","With one welcome coach agreed, would you take the first turn or arrange the next shift?"],
    },
  },
  SRC: {
    role:570,
    study:{
      tc:["看完器材室平面圖仍分不清借用和歸還區？","合上圖替新隊員畫一次來回路線，照原圖核對，圈出兩條線重疊的位置。","由借到還走一次後，哪個路口最值得替下一位同學加提示？"],
      en:["Do the borrowing and return areas blur together on a floor plan?","Redraw both routes for a new member without looking. Compare with the plan and circle where the paths overlap.","After walking the return route, where would you add a clue for the next student?"],
    },
    hobby:{
      tc:["球會收拍時總要問「這是哪個架」，號碼貼在哪裏最有用？","請新人試放一次，再把標籤移到他伸手時看得見的位置，下一輪先不提示。","別人照標籤放好器材後，較想再整理下一架，還是找下一個需要示範的人？"],
      en:["Where would a racket number save a new player a question?","Watch one return. Move the label to where the player looks while reaching and try the next round without hints.","Once the labels work, would you organise the next rack or look for someone who wants a demonstration?"],
    },
    search:{
      tc:["面試要示範介紹健身室器材區，怎樣讓人跟得上？","用空白場地圖演練，先帶同伴找借用處，再讓他獨自指出歸還和報失位置。","面試官扮演第一次到訪的人，你最想請他自己找出哪個位置？"],
      en:["How could a gym induction demo show that directions work?","Use a blank layout. Guide a partner to collection, then let them point out returns and lost property unaided.","With the interviewer playing a newcomer, which place would you ask them to find unaided?"],
    },
    work:{
      tc:["最後一班點算欠一件器材，新人以為交給教練便算歸還？","讓新人和當值教練各走一次交接流程，在兩人理解不同的地方補上確認欄。","追到器材下落後，想陪新人再交還一次，還是改簽收表？"],
      en:["A member handed an item to a coach but it still shows as missing. Where does return end?","Trace the handoff with both people. Add a confirmation where their accounts diverge.","Once the equipment is found, would you repeat the return with the newcomer or revise the log?"],
    },
  },
  SIR: {
    role:342,
    study:{
      tc:["同學說整段示範都不明白，怎樣找出他已懂的部分？","請他不用筆記排三張動作卡，只在他停下的位置重做示範，再讓他重排。","同學做到第一步後，你想先聽他解釋，還是看他試第二步？"],
      en:["A classmate says none of a demo made sense. Where can they start?","Have them order three action cards without notes. Demonstrate only where they pause, then try the sequence again.","Once the first step works, would you listen to their explanation or watch their next attempt?"],
    },
    hobby:{
      tc:["朋友想練投籃，最介意入球少還是接球後來不及出手？","讓他挑一個片段重看，只試改傳球節奏，問他哪一次感覺較順。","隊友覺得順手了，入球數卻沒有增加，哪一項改變會讓你想繼續陪練？"],
      en:["Does a friend mind missed shots or feeling rushed after the pass?","Let them pick a replay. Change only the rhythm of the pass and ask which attempt felt smoother.","If a shot feels easier but the score stays level, what change would make you keep practising together?"],
    },
    search:{
      tc:["職訓導師試教時，怎樣證明懂得跟進學生的疑難？","準備一個紙模型和常見反向摺法，讓同伴指出困難，再示範他卡住的那一摺。","學生第二次嘗試時，哪個細節最值得讓評審留意？"],
      en:["How could a vocational teaching demo respond to a learner’s exact difficulty?","Bring a paper model with a reversed fold. Ask a partner where it becomes confusing and demonstrate just that move.","Which detail in a learner’s second attempt would you point out to an assessor?"],
    },
    work:{
      tc:["學員看完示範仍把樣板倒轉，問題在方向還是術語？","先換到學員的視角重做，請他說出第一個對位點，再決定要改圖還是用字。","換個方向示範就奏效，你還想知道原來哪個詞令他誤會嗎？"],
      en:["A trainee still reverses a template. Is it the viewpoint or the terminology?","Repeat from their side of the bench. Ask them to name the first alignment point before changing the diagram or wording.","If a different viewing angle works, would you still explore which word was confusing?"],
    },
  },
  SIA: {
    role:337,
    study:{
      tc:["單字都認得，為何總是弄錯誰借書給誰？","合上課文畫出兩人和書的去向，重聽動詞所在的一句，調整箭嘴。","畫出借書的方向後，你最想試講哪一句容易混淆的對白？"],
      en:["Why do familiar words still leave the borrower and lender reversed?","Close the text. Draw the two people and the book’s path, replay the verb in context and adjust the arrow.","After drawing the direction of the loan, which confusing line would you act out?"],
    },
    hobby:{
      tc:["朋友看外語動畫很依賴字幕，哪一幕值得一起畫出來？","各畫三格無字分鏡，交換講述，找出兩人理解第一次不同的位置。","同學畫了另一幅圖才聽懂，會想追問他的畫法，還是重畫自己的解釋？"],
      en:["Which scene could two animation fans understand without subtitles?","Draw three silent panels each. Swap retellings and find the first point where the interpretations differ.","If a classmate understands through a different sketch, would you ask about it or revise your own?"],
    },
    search:{
      tc:["語文試教要展示怎樣處理誤解，只有詞彙表足夠嗎？","用自寫的車站對話和一幅月台圖，讓同伴先指方向，聽完提示後再選一次。","試教時，想讓學生改寫誤解的一句，還是畫出自己理解的故事？"],
      en:["Can a vocabulary list show how you handle a misunderstanding in a teaching demo?","Write a station dialogue. Let a partner choose a direction on a platform map before and after a listening cue.","In the lesson, would you invite a learner to rewrite the line or draw their interpretation?"],
    },
    work:{
      tc:["全班答對選擇題，討論時卻分不清對白中的「她」指誰？","請學生畫人物關係線，圈出判斷所據的前一句，再改寫一處含糊指代。","學生為「她」畫了兩個人物，你想先聽哪一條線索支持他的選擇？"],
      en:["Students pass a quiz but disagree about who “she” means. What would reveal their reasoning?","Ask them to connect the speakers, circle the line they used as evidence and rewrite one ambiguous reference.","If pupils draw two people for ‘she’, which clue would you ask them to explain?"],
    },
  },
  SIE: {
    role:308,
    study:{
      tc:["個案寫新生「缺乏投入」，哪一項是觀察，哪一項是推測？","先列出可見的出席行為，再寫兩個解釋和一條能區分兩者的開放問題。","決定用「缺乏投入」這個說法前，你最想問新生哪一條問題？"],
      en:["The case calls a student disengaged. What did someone actually observe?","List visible attendance behaviours. Suggest two explanations and an open question that could distinguish them.","Before calling it disengagement, what would you want to ask the new student?"],
    },
    hobby:{
      tc:["社團開會總有人提早走，改時間是否有用？","邀請成員匿名勾選交通、照顧安排或其他原因，帶兩個可行時段回去請大家選。","新成員只想有人聽他說，暫時不想改規則，這樣的幫忙對你有何意義？"],
      en:["Would a new meeting time help club members who leave early?","Invite an optional anonymous poll on transport, caring commitments or other reasons. Offer two feasible slots to discuss.","If a newcomer wants a listener but no rule change yet, how would that affect your sense of helping?"],
    },
    search:{
      tc:["商學講師試教如何展示讓安靜的學生參與個案討論？","先讓同伴匿名選方案，再邀請他用紙條補一個理由，示範如何把理由帶進辯論。","哪一則沒有公開讀出的意見，會令你想改變試教的討論方向？"],
      en:["How could a business teaching audition include someone reluctant to speak?","Collect an anonymous choice and a written reason. Show how to bring that argument into the case discussion.","Which unspoken suggestion might make you change the direction of the case discussion?"],
    },
    work:{
      tc:["研討班有新生怕被即場點名，導師又要了解學習進度？","先問學生願意怎樣回應，爭取試用課末短答，下星期比較參與人數和內容。","如果匿名短答已足夠了解進度，你還想安排哪種面對面交流？"],
      en:["New students dread being called on. How could tutors still check learning?","Ask which response formats feel workable. Pilot written exit notes and compare participation and substance next week.","If anonymous answers show progress, what face-to-face exchange would you still value?"],
    },
  },
  SIC: {
    role:330,
    study:{
      tc:["讀完一頁好像明白，翌日卻記不起作者的論點？","合上書寫一句主張和一個例子，隔天先重寫才翻書，比對漏了甚麼。","合上書後，想跟朋友互相解釋論點，還是自己重排筆記？"],
      en:["Can a reader recover yesterday’s argument without the page?","Close the book and write a claim with an example. Repeat tomorrow before checking the text for gaps.","With the book closed, would you explain the argument to a friend or reorder your notes?"],
    },
    hobby:{
      tc:["讀書會朋友總讀不完一章，是時間還是環境影響？","讓他挑同樣長的兩段，在兩個常用時段讀，記下中斷原因及想否繼續。","朋友找到適合的時段後，還想一起比較紀錄，還是讓他自己掌握節奏？"],
      en:["Is it timing or setting that interrupts a book club friend?","Let them choose equal passages for two familiar time slots. Record interruptions and whether they felt like continuing.","Once a friend finds a workable time, would you keep comparing notes or let them set the pace?"],
    },
    search:{
      tc:["圖書館學試教如何示範幫初學者安排文獻搜尋？","用一條模擬問題，請同伴自己定可用時間，把找關鍵詞和核對來源分段試做。","看到初學者第一次搜到合適文章，想問他哪個搜尋詞最有用嗎？"],
      en:["How could a library studies demo help beginners plan a search?","Give a partner a mock enquiry and let them set the time available. Try keyword selection and source checks in separate blocks.","When the beginner finds a relevant paper, would you ask which search term helped most?"],
    },
    work:{
      tc:["學生都說檢索課時間不夠，應延長哪一段？","把匿名課末回條按關鍵詞、篩選和引文分類，先延長最常未完成的一步再收回饋。","若學生只卡在選關鍵詞，你想多示範一次，還是留時間給他自己找？"],
      en:["Which part of a library search class needs more time?","Sort anonymous exit slips by keywords, filtering and citations. Extend the step most often unfinished and collect new feedback.","If keywords are the sticking point, would you model another search or make room for practice?"],
    },
  },
  SAR: {
    role:355,
    study:{
      tc:["角色練習只寫「很害怕」，台下怎知道發生甚麼事？","先用紙偶演三秒不帶旁白的動作，請同學描述看見的變化，再改一個手勢。","台下看懂害怕後，你會想改一個手勢，還是聽觀眾說何時察覺？"],
      en:["Can an audience spot a character’s fear without a narrator?","Try a three-second silent puppet movement. Ask a classmate what changed, then revise one gesture.","Once fear comes across, would you change a gesture or ask when the audience noticed it?"],
    },
    hobby:{
      tc:["手偶班有人寧願留在幕後，可以怎樣讓他參與創作？","請他選剪影輪廓或操偶，試演同一幕兩次，把想保留的部分畫下來。","朋友選了幕後工作，最想陪他造下一件道具，還是一起想另一個上場方式？"],
      en:["How could someone who wants to stay backstage shape a puppet scene?","Offer a choice of designing a silhouette or moving the puppet. Try both and sketch what they want to keep.","If a friend chooses backstage, would you help make the next prop or imagine a different entrance together?"],
    },
    search:{
      tc:["興趣班導師試教如何回應學員拒絕戴面具？","帶手持面具和桌上影偶，示範先問對方想怎樣參與，再把同一個角色交給他。","學員拿着面具也願意演，哪一個選擇最值得讓他自己作主？"],
      en:["What if a learner declines a mask in a teaching audition?","Bring a handheld mask and a tabletop puppet. Demonstrate asking how they wish to participate before offering the same role.","If holding the mask works, what part of the scene would you leave to the learner?"],
    },
    work:{
      tc:["班上做好的面具遮住演員視線，演出又快到了？","先聽演員說哪一幕看不清，改用手持紙偶走一次位置，確認他能看見拍檔。","改用手持道具後，你最想問演員哪個動作變得容易了？"],
      en:["A performer cannot see a partner through a mask. How could the scene change?","Ask where sight is lost. Walk the scene with a handheld puppet and let the performer confirm the view.","With a hand-held prop, which movement would you ask the actor to try again?"],
    },
  },
  SAI: {
    role:343,
    study:{
      tc:["觀察筆記寫「孩子很傷心」，畫紙上真的看得到這句話嗎？","把顏色、孩子原話和成人猜想分成三欄，再刪去沒有依據的結論。","拿走「傷心」兩字，哪一道線最令你想聽孩子親自介紹？"],
      en:["A note says the child is sad. What evidence is on the page?","Separate colours, the child’s own words and adult guesses. Remove conclusions without supporting observations.","Without the word ‘sad’, which line would you want the child to tell you about?"],
    },
    hobby:{
      tc:["一起畫怪獸時，小朋友的畫裏沒有眼睛，會怎樣問？","請他介紹怪獸怎樣找朋友，按他的說法畫第二格，再交給他修正。","孩子的解釋跟你想像完全不同，哪一句會令你想坐下來再聽一會？"],
      en:["A monster drawing has no eyes. What could you ask?","Invite the child to tell how it finds friends. Draw the next panel from that account and let the child correct it.","If a child’s account overturns your reading of a picture, which words would make you listen longer?"],
    },
    search:{
      tc:["幼稚園面試如何示範不替孩子解讀畫作？","帶一幅自畫的雨景，請同伴扮小作者，試問「這裏發生甚麼事」並記下他的說法。","若孩子只肯指着一角，想等他多說，還是請他添一筆？"],
      en:["How could a kindergarten applicant let a child interpret a drawing?","Bring your own rainy scene. Ask a partner playing the artist what is happening and record their words.","If the child simply points to a corner, would you wait or invite one more mark?"],
    },
    work:{
      tc:["家長和孩子對圖畫有不同解釋，展板上放哪一段？","先問孩子想介紹甚麼，核對可展示的內容，把經同意的原話和教師觀察分開。","孩子為作品選的標題跟家長不同，你想怎樣讓兩段說法並存？"],
      en:["A parent and child read a picture differently. What belongs on display?","Ask what the child wants to share. Check permissions and distinguish approved words from teacher observations.","With different titles from child and parent, how would you let both accounts be heard?"],
    },
  },
  SAE: {
    role:355,
    study:{
      tc:["小組報告採用了同學的圖案，卻沒說明他的用意？","先試用一句話轉述，請原作者改一個詞，再把核對過的句子放進講稿。","聽完作者的構思，哪一張投影片值得交回他重新安排？"],
      en:["Did the group use a sketch but miss its purpose?","Paraphrase the idea in one line. Ask the artist to change a word before adding the agreed line to the presentation.","After hearing the idea behind the pattern, which slide would you return to its creator?"],
    },
    hobby:{
      tc:["設計打氣旗時只有兩個人一直發言，其他人的構思在哪裏？","每人先畫一格，讓作者選親自介紹或請人代讀，試拼出兩個版本。","當原作者想親自介紹作品，退到一旁讓他帶領也會令你滿足嗎？"],
      en:["Two voices dominate a banner session. Where are the other ideas?","Invite one panel per person. Let artists speak or choose a reader, then assemble two arrangements.","If the artist decides to speak, would handing them the lead feel as rewarding as presenting?"],
    },
    search:{
      tc:["應徵興趣班導師，怎樣證明能讓學員主導創作？","帶一張未完成海報演練，請面試同伴選主圖和發表方式，示範如何按選擇改流程。","假如學員改掉你示範的圖案，你想把哪個過程留給評審看？"],
      en:["How could a workshop audition give a learner creative control?","Bring an unfinished poster. Let a partner choose the main image and sharing format, then adapt the session plan.","If learners replace the pattern you demonstrated, what would you want the panel to see?"],
    },
    work:{
      tc:["作品展只剩一個介紹名額，如何保留沒有上台的創作者聲音？","先問每人願意分享的一句話和署名方式，請代表讀一次給全組核對。","如果改為播放創作者錄音，你想幫他們寫稿，還是邀請他們自己選句？"],
      en:["One speaking slot remains at the exhibition. How can other creators be heard?","Collect one optional line and a credit preference from each maker. Have the speaker read the draft back to the group.","For recorded introductions, would you help script them or ask each maker to choose a line?"],
    },
  },
  SAC: {
    role:345,
    study:{
      tc:["只看最後的分數，同學知道下次要改哪一筆嗎？","請他把兩次透視練習疊起來，指出哪組線開始交於同一點，寫下一個待試位置。","同學依提示改好一筆後，你想看看第二稿，還是一起訂下次的目標？"],
      en:["Can a final mark show which line to practise next?","Overlay two perspective studies. Have the learner identify lines now meeting at one point and mark one spot to revisit.","After one stroke changes, would you study the new draft or set the next goal together?"],
    },
    hobby:{
      tc:["拼貼日記每頁都很漂亮，隔月還記得學會了哪個技巧嗎？","每次留一塊試剪和日期，月底互挑一頁，讓物主說明想再試的切口。","學員珍惜的進步跟分數無關，會想跟他用哪兩頁記下這個變化？"],
      en:["Will a collage journal reveal what changed a month later?","Save a trial cut with its date. Exchange page choices at month’s end and ask which cut the maker would try again.","If a learner values something the mark misses, which two pages would you want to save together?"],
    },
    search:{
      tc:["教席面試展示學生進展，怎樣保護私隱又說清教學決定？","用自製的兩份模擬作業，標出同一準則、一次回饋和修訂後看得見的改變。","兩張模擬作品並排時，你最想指出哪一項回饋改變了畫法？"],
      en:["How could a teaching interview show progress without exposing a student?","Create two mock submissions. Mark a common criterion, one piece of feedback and the visible change after revision.","With two mock drawings side by side, which piece of feedback changed the technique?"],
    },
    work:{
      tc:["學生的學習歷程檔案只放最高分作品，下一次面談可怎樣開始？","請他選一份差點放棄的初稿，貼在修訂版旁，為改變起一個小標題。","如果學生帶來一張未完成的作品，你最想聽他講哪一次嘗試？"],
      en:["A portfolio contains only top marks. What could start the next conference?","Invite a draft the learner almost abandoned. Place it beside the revision and let the learner name the change.","If a learner brings unfinished work, which attempt would you want to hear about?"],
    },
  },
  SER: {
    role:380,
    study:{
      tc:["課堂比賽寫「每人都有參與」，上場和接到傳球是同一回事嗎？","重看一小節，為每人分開記錄在場時間和接碟機會，再對照原來判斷。","記錄了誰接到球後，你會想改下一局的規則，還是問候場的人想怎樣玩？"],
      en:["Does time on the field mean everyone got involved?","Replay a short round. Tally time on the field and chances to receive separately, then compare with your first impression.","After tracking catches, would you change the rules or ask those waiting what they want to play?"],
    },
    hobby:{
      tc:["朋友想玩飛碟卻一直在場邊等，怎樣改分組？","先問他想試哪個位置，改成三人輪換，打完一輪讓他自己決定是否換位。","當每個隊員都接到一次飛碟，較想加入比賽，還是留下來再帶一組？"],
      en:["A friend spends most of disc practice waiting. How could the teams change?","Ask which role they want, try rotating trios and let them choose whether to swap after one round.","Once everyone receives a pass, would you join the game or stay to lead another group?"],
    },
    search:{
      tc:["教練試教如何展示有照顧整組人？","用磁石排出原來的傳球和輪換路線，請同伴試走，標出每位新手第一次接應的位置。","全組都動起來後，你最想讓評審留意哪個原本沒參與的人？"],
      en:["How could a coaching audition show attention to a whole group?","Map passes and rotations with magnets. Rehearse with volunteers and show where each newcomer first receives a pass.","Once the group gets moving, whose first moment of participation would you point out?"],
    },
    work:{
      tc:["輪換表看來公平，實際仍是同一對隊員互傳，哪裏出了問題？","請副教練畫一輪傳球線，改一次開球組合，再比較有多少不同接手。","若要讓第三個人接到球，想先變換站位還是請隊員自己改玩法？"],
      en:["A fair rota still leaves the same pair exchanging passes. What is missing?","Ask an assistant to map one round. Change the starting pair and compare how many different people receive.","To bring in a third player, would you shift positions or let the team change the game?"],
    },
  },
  SEI: {
    role:55,
    study:{
      tc:["討論課有一半人沒有發言，是否等於沒有想法？","把口頭分享和書面回應並排點算，找出兩種方式參與情況不同的地方。","一張匿名便條提出了新觀點，你想追問內容還是改下次的討論方法？"],
      en:["Does silence in half the class mean a shortage of ideas?","Compare verbal and written contributions. Identify one point where participation differs between the two formats.","If an anonymous note raises a new idea, would you explore it or change the discussion format?"],
    },
    hobby:{
      tc:["桌遊聚會有人連續兩次提早離開，要不要換遊戲？","私下問他最想保留哪一段，再讓全組試一輪簡短教學，看看參與時間有沒有變。","組員提出的原因推翻了原先的安排，會令你更想召集大家重試嗎？"],
      en:["A player leaves board-game night early twice. Change the game?","Ask privately which part they would keep. Trial a shorter rules explanation and see when people start playing.","If one member’s account challenges the plan, would you be keen to bring the group back for another try?"],
    },
    search:{
      tc:["課程發展職位要求改善參與，提案先要問哪一條問題？","用一個模擬課堂，列出開口、寫字和選圖三個入口，示範怎樣查哪個被忽略。","若只能訪問一組學生，你想先聽誰說出參與的障礙？"],
      en:["What question could open a curriculum proposal on participation?","Map speaking, writing and picture choices in a mock lesson. Show how you would find a route pupils rarely use.","If you could interview one group, whose barriers to participation would you explore first?"],
    },
    work:{
      tc:["教師說新課程太快，學生卻說指示不清，先處理哪個問題？","帶兩組各走同一個任務，記下首次停頓點，再決定縮短內容還是改寫指示。","放慢速度和改寫指示，哪一項值得先請師生共同試一次？"],
      en:["Teachers blame pace and pupils blame instructions. Where do the accounts meet?","Walk both groups through the same task. Mark the first pause before deciding whether to trim or clarify it.","Would you invite teachers and students to test a slower pace or clearer instructions first?"],
    },
  },
  SEA: {
    role:566,
    study:{
      tc:["導賞開場背得很熟，聽眾卻不知道要看哪裏？","合上稿件，把第一段改成一個找招牌的問題，請同學指出答案在哪個方向。","聽眾終於望對位置後，你想跟着他的發現講下去，還是回到原來的故事？"],
      en:["Does a rehearsed opening leave the audience looking the wrong way?","Close the script. Turn the first paragraph into a sign-spotting question and have a classmate point out the answer.","Once a visitor looks in the right place, would you follow their discovery or return to the script?"],
    },
    hobby:{
      tc:["帶新朋友遊舊區，有人很少說話，可以怎樣加入尋寶？","準備三款圖案，讓大家用指認、速寫或講故事的方式分享第一個發現。","如果整團人已經互相認識，還會想設計一個新的街景遊戲嗎？"],
      en:["Could a quiet friend join a neighbourhood treasure hunt?","Offer three motifs to find. Let people point, sketch or tell a story about the first one they notice.","If the whole group already knew each other, would you still want to design a street game?"],
    },
    search:{
      tc:["本地導遊面試要示範破冰，如何避免令遊客尷尬？","用一張街市圖演一次開場，邀請大家找熟悉的物件，讓不想發言的人也能指出來。","一位遊客微笑但沒有回話，你想給他哪種不用開口的加入方法？"],
      en:["How could a guide audition break the ice without putting a visitor on the spot?","Open with a market photo. Invite people to find a familiar object and allow a gesture in place of speaking.","If a visitor smiles without speaking, how might they join in without saying a word?"],
    },
    work:{
      tc:["旅客之中有人想聽故事，有人只想拍照，怎樣帶大家再集合？","選一個共同地標，設計一個聽故事和一個拍細節的任務，約定同一個會合點。","相約在街角集合時，想請旅客互相展示照片，還是自己補上故事結局？"],
      en:["Some visitors want stories and others want photos. What could bring them back together?","Choose a landmark. Offer a story clue and a photo detail, then agree on one meeting point.","At the meeting point, would you invite visitors to share photos or tell the end of the story?"],
    },
  },
  SEC: {
    role:533,
    study:{
      tc:["人手總數足夠，為何午市仍有半小時沒有接待員？","把每人可用時段畫成橫線，重疊在預約表上，圈出第一個空檔。","填補半小時空檔後，你最想問哪位同事這個調動有何影響？"],
      en:["Why is reception uncovered for half an hour despite enough volunteers?","Plot availability as bars over the booking sheet. Mark the first uncovered interval.","After filling the half-hour gap, whose experience of the rota change would you ask about?"],
    },
    hobby:{
      tc:["社區聚餐有人想幫手卻只能留很短時間，可以分到甚麼工作？","把迎賓、帶位和收拾分成小段，讓義工挑一段，和下一位試交接。","義工已經到齊，哪一段會讓你最想留下來，接待來客還是安排下一更？"],
      en:["Can a volunteer who has only a short visit still help at supper?","Split greeting, seating and clearing into short shifts. Let them choose one and rehearse a handover.","With all helpers in place, would you stay to welcome guests or plan the next shift?"],
    },
    search:{
      tc:["餐廳接待面試遇上兩組同時提早到達，先說甚麼？","用模擬訂座簿，先確認兩組的等候需要，再示範如何請同事核對空枱。","兩組客人都知道要等多久後，你還想親自接待，還是安排下一張枱？"],
      en:["Two parties arrive early in a hosting interview. What would you say first?","Use a mock reservation book. Clarify each party’s waiting needs and ask a colleague to check ready tables.","Once both groups know the wait, would you stay with them or organise the next table?"],
    },
    work:{
      tc:["臨時多了嬰兒車，原定帶位路線太窄，怎樣讓下一更知道改動？","先跟客人確認合用位置，更新座位圖，請接班同事指出可用通道。","路線改好後，想陪下一更走一次，還是畫一張方便交接的圖？"],
      en:["A pushchair will not fit the planned seating route. How will the next host know?","Confirm an alternative with the guests. Update the seating plan and have the next host point out the clear route.","With the new route ready, would you walk it with the next shift or draw a handover map?"],
    },
  },
  SCR: {
    role:572,
    study:{
      tc:["需求調查最多人選了文具，為何仍有人第一晚找不到必需品？","先把最多人選和最急需分成兩列，重看入住時間，圈出不能等到明天的項目。","若新生只可寫下第一晚最需要的一件東西，你會怎樣修改調查？"],
      en:["Why might the most requested item miss a first-night need?","Sort a sample survey by popularity and again by urgency. Check arrival times and mark what cannot wait until tomorrow.","If newcomers named just one first-night need, how would you change the survey?"],
    },
    hobby:{
      tc:["替宿舍做迎新包，地圖放在袋底會有甚麼影響？","請朋友扮剛入住的新生，先找出洗衣房和服務處，再按他取物的次序重新裝袋。","若迎新包只可多放一件物品，會想先和一位新生談談，還是重看領取紀錄？"],
      en:["What happens if the residence map is at the bottom of the bag?","Ask a friend playing a new arrival to find the laundry and help desk. Repack in the order they reach for things.","For one last space in a welcome kit, would you speak with a new resident or revisit collection records?"],
    },
    search:{
      tc:["面試宿舍輔導員，怎樣展示一份有彈性的迎新安排？","做一個基本包和兩張可選物資卡，示範如何先問需要、再對清單交收。","新生提早到達時，想示範親自帶路，還是調整整份迎新時間表？"],
      en:["How could a residence adviser applicant show flexibility?","Bring a basic welcome pack and two optional supply cards. Role-play checking preferences before confirming the contents.","For an early arrival, would you demonstrate a personal welcome or a revised timetable?"],
    },
    work:{
      tc:["深夜到埗的新生領不到物資包，是數量不足還是交接漏了？","按到達時段核對預留、已領和餘量，跟夜班試一次遲到領取流程。","新生拿到物資後，你想陪他核對內容，還是查清哪一更沒收到通知？"],
      en:["Late arrivals miss their kits. Did stock run out or did the handover fail?","Match reserved, collected and remaining packs by arrival time. Rehearse a late collection with the night team.","Once the pack arrives, would you check it with the student or trace the missed message?"],
    },
  },
  SCI: {
    role:59,
    study:{
      tc:["「已儲存」和「已遞交」在流程圖有甚麼分別？","遮住範例，畫出兩個狀態各自應見的畫面和憑據，再對照申請說明。","若只能在流程圖加一格，你想在哪一步讓人確認遞交成功？"],
      en:["How do saved and submitted differ on a process map?","Sketch the screen and evidence expected for each state from memory. Check both against the instructions.","With one extra box in the diagram, where would you show proof of submission?"],
    },
    hobby:{
      tc:["朋友報名攝影比賽總在最後一頁停下來，問題在哪裏？","用虛構資料演一次，把格式、容量和截止時間逐項核對，讓他指出第一句看不懂的要求。","同學順利交表後，還想查清楚為何那一欄容易填錯，幫下一個人少走一步嗎？"],
      en:["Why does a friend stop on the last page of a photo contest entry?","Use a mock form. Check file format, size and deadline and ask which line first becomes unclear.","Once a friend submits, would you still trace why that field confused them to help the next applicant?"],
    },
    search:{
      tc:["升學輔導面試問怎樣跟進多項申請，如何展示追查能力？","準備兩宗虛構個案，分列截止、已交證明和待回覆單位，示範先追哪一項。","面試時你會挑哪一項未完成的申請，示範由哪條線索開始跟進？"],
      en:["How could a guidance applicant show how they follow up several applications?","Use two fictional cases. Separate deadlines, proof and replies due. Explain which check you would make first.","Which pending application would you use to show how you choose the first lead to follow?"],
    },
    work:{
      tc:["多人在同一步漏交附件，提醒電郵應該改哪句？","請同事用空白表走一次，標出首次要用附件的畫面，把檔案要求移到那一步之前。","試寄新版電郵後，你最想看附件數目，還是聽申請人怎樣理解那句話？"],
      en:["Several applicants miss the same attachment. Where should the reminder go?","Walk through a blank form with a colleague. Find where the file is first needed and move the requirements ahead of it.","After testing the email, would you count attachments or ask how people read the new line?"],
    },
  },
  SCA: {
    role:364,
    study:{
      tc:["地圖列齊設施，同學為何在第一個分岔走錯？","合上圖，站在入口畫下左右兩邊可見的地標，再把箭嘴轉到來訪者的方向。","若可陪同學重走分岔，最想知道他先看見甚麼？"],
      en:["Why does a fully labelled map still lose a classmate at the first fork?","Sketch visible landmarks on each side from the entrance. Reorient the arrows to match the visitor’s view.","Walking the fork together, what would you ask about the first thing your classmate noticed?"],
    },
    hobby:{
      tc:["帶朋友逛展覽，橫跨兩層的路線如何一次看懂？","分層畫兩張小卡，在升降機出入口加同一符號，請朋友試接起兩段行程。","訪客不需要問路就能到達，會讓你想再畫一條路，還是想親自帶下一位走？"],
      en:["Can a friend follow a gallery route across two floors?","Draw a card per floor. Mark both lift doors with the same symbol and let the friend connect the two legs.","When a visitor arrives unaided, would you draw another route or guide the next person yourself?"],
    },
    search:{
      tc:["教學助理面試問如何協助新生轉課室，會帶哪份示例？","準備一幅有實景地標的模擬路線圖，請同伴邊看邊走，記下要停下問路的位置。","若新生不用問路就找到課室，你想在面試展示哪一個提示？"],
      en:["What could a teaching assistant bring to show support between classrooms?","Make a sample route card with landmarks. Ask someone to follow it and mark where they need directions.","If a pupil finds the room unaided, which clue would you highlight at interview?"],
    },
    work:{
      tc:["升降機暫停服務，舊圖仍標為可用，先跟誰核實？","向場地確認可行的無梯級路線，在分岔前更新圖示和日期，請同事實地覆核。","標出替代路線後，你會想跟使用者實地走一次，看看圖上漏了甚麼嗎？"],
      en:["A lift is unavailable but the map still shows it. Who can confirm an alternative?","Verify a step-free route with the venue. Update the dated sign before the junction and have a colleague walk it.","After marking a detour, would you walk it with a visitor to find what the map missed?"],
    },
  },
  SCE: {
    role:300,
    study:{
      tc:["名單上有十二人，為何不能直接當作十二個座位？","按模擬個案逐項核對同行者和單程安排，再分別計算去程和回程人數。","核對乘客需要後，你想先畫座位圖，還是向組員解釋為何要多留位置？"],
      en:["Does a list of twelve names mean twelve seats on each journey?","Check mock records for companions and one-way trips. Rebuild the outbound and return totals separately.","After checking passenger needs, would you map the seats or explain why extra space matters?"],
    },
    hobby:{
      tc:["義工旅行有人不熟悉集合點，群組通知怎樣寫才易懂？","把兩個上車地點各配一幅地標圖和時間，請首次參加者覆述自己要去哪裏。","乘客和司機需要各改一點時間，協調到雙方都答應會令你有動力再接一趟嗎？"],
      en:["Could a first-time volunteer find the outing pickup?","Pair each of two stops with a landmark picture and time. Ask the newcomer to repeat where they will go.","If both rider and driver must adjust, would brokering an agreement make you want to arrange another trip?"],
    },
    search:{
      tc:["社會服務助理面試要排接送，怎樣處理兩個同時提出的改期要求？","用代號排一張模擬表，標出受影響的乘客、要聯絡的人和待確認位置。","兩個要求未必同時做到，你最想讓面試官聽見你怎樣向誰交代？"],
      en:["How could a social services applicant handle two schedule changes at once?","Build an ID-only practice sheet. Flag affected riders, who needs a call and which stop is awaiting confirmation.","If both requests cannot be met, whose conversation would you role-play for the interviewer?"],
    },
    work:{
      tc:["司機已收到新名單，義工手上卻仍有舊版，怎樣避免漏接？","核對版本時間，請每個上車點的負責人私下確認人數，分開記下尚未回覆的站。","名單一致後，想再核對一次接送點，還是聯絡乘客確認改動？"],
      en:["A driver has the new list but volunteers have an older one. How could they reconcile it?","Compare issue times. Ask each stop lead to confirm counts privately and mark outstanding replies.","Once the lists agree, would you recheck stops or call passengers to confirm changes?"],
    },
  },
  ERI: {
    role:80,
    study:{
      tc:["每組都說自己的車最快，放車高度相同嗎？","先各自畫出試驗裝置，疊圖找出起點差別，再定一條共用的放車線。","大家用同一高度後，最想帶隊再比一次，還是研究原本最快的車？"],
      en:["Every team claims the fastest cart. Did they release from the same height?","Sketch the setups separately. Overlay the drawings to spot starting differences and agree a common release line.","With equal release heights, would you lead another race or examine the original winner?"],
    },
    hobby:{
      tc:["模型車比賽前只夠時間試一樣改動，要先換輪還是減重？","請組員投票選一項，留下原車作對照，交換操作員後再跑一輪。","如果表現最好的車輪來自另一組，會想帶他們再試，還是親手拆看設計？"],
      en:["One trial remains before the model race. Lighter body or different wheels?","Let the team choose one change. Keep the original as a comparison and swap operators for another run.","If another team’s wheel wins, would you lead a joint trial or take a closer look at their design?"],
    },
    search:{
      tc:["生產管理面試要講一次試行決策，可以用模型車怎樣示範？","帶一頁試驗卡，寫下誰放車、誰記錄、甚麼結果才值得擴大試做。","如果試行結果不支持你的決定，你想怎樣向面試官解釋下一步？"],
      en:["How could a model cart demonstrate a pilot decision at a production interview?","Bring a trial card naming the release and recording roles and the result that would justify a larger run.","If the trial goes against your decision, how would you explain the next move?"],
    },
    work:{
      tc:["新推車只在平地測過，另一班要經常轉彎，現在可以推廣嗎？","先請兩班標出日常路線差異，訂出補測轉向和停頓的條件再作決定。","誰的轉彎經驗會令你重新考慮推廣？你想怎樣請他參與試用？"],
      en:["A new trolley trial covered straight runs. What about a shift with many turns?","Map both shifts’ actual routes. Agree on the turning and stopping conditions missing from the trial before rollout.","Whose experience on corners could change your rollout plan, and how would you involve them?"],
    },
  },
  ERA: {
    role:62,
    study:{
      tc:["分組作品合起來比例失調，是誰漏了甚麼資料？","先請每組按記憶畫出接口和比例尺，疊到同一張底圖，找出第一個不合位的接點。","要重訂一個共同尺寸，你想召集各組商量，還是先做一件標準樣板？"],
      en:["Do the sections of a group model look out of scale?","Ask each team to draw its joining edge and scale from memory. Overlay them on one plan and find the first mismatch.","To agree on a size, would you convene the teams or make a common sample?"],
    },
    hobby:{
      tc:["拼貼錦鯉時想保留每人筆觸，怎樣讓魚尾看來仍像在擺動？","先一起排好鱗片走向，讓每人選花紋，從遠處檢查尾部輪廓。","當各人的作品合起來跟草圖不同，哪個意外的細節令你想保留這個版本？"],
      en:["Can a koi tail look fluid with a different style on every scale?","Agree on the direction of the scales, let each maker choose a pattern and inspect the outline from a distance.","If the group’s pieces change your original design, which unexpected detail would make you keep it?"],
    },
    search:{
      tc:["面試總廚要展示多人合作完成一道菜的構思，如何分清個人貢獻？","用紙模型排一個主題拼盤，標出各站負責的部分和自己最後統一的細節。","若只能介紹一道工序，哪次交接最能說明你怎樣帶領廚房？"],
      en:["How could a head chef applicant credit a collaborative dish?","Mock up a themed platter in paper. Label each station’s contribution and one detail you coordinated at the end.","If you could show one step, which handover would illustrate how you led the kitchen?"],
    },
    work:{
      tc:["試菜時每個分站都加了裝飾，主菜反而不突出，怎樣取捨？","和各站各撤去一款模型裝飾，從客人座位比較照片，一起選回主角。","拿走一件裝飾後，想自己重新擺盤，還是邀請各站決定保留甚麼？"],
      en:["Every station adds a flourish and the main dish disappears. Which detail could go?","Remove one decorative element per mock-up with the team. Compare photos from the diner’s seat and agree on the focal point.","After removing a garnish, would you replate the dish or invite each station to choose what stays?"],
    },
  },
  ERS: {
    role:519,
    study:{
      tc:["帶小組做模擬出餐，講完五步還是人人等指示？","把五步寫在卡背，只示範首個擺盤動作，請同學憑記憶接續，翻卡核對。","小組開始自行出餐時，哪一項指示已經可以省去？"],
      en:["Does the group still wait for prompts after five instructions?","Hide the steps on card backs. Model the first plating move and ask a classmate to continue before turning the cards over.","As the group begins serving on its own, which instruction could you stop giving?"],
    },
    hobby:{
      tc:["朋友想參加聚餐準備，又怕拖慢老手，怎樣分工？","邀請他選配色或擺盤，先用空碟一起排一次，第二碟只在他提出時協助。","當新人做得比示範更快，會想讓他接手帶隊，還是跟他學那一步？"],
      en:["Can a new helper join supper prep without feeling rushed?","Offer colour planning or plating. Rehearse on an empty dish together, then offer help on the second only if asked.","If a beginner outpaces the demonstration, would you invite them to lead or learn their technique?"],
    },
    search:{
      tc:["餐飲服務主管面試要演一次在職指導，怎樣看出對方懂了？","用模擬枱號示範一次交單，請同伴接手另一張，再讓他講出何時需要確認。","讓新人反過來教你一次時，哪個細節會令你放心交棒？"],
      en:["How could a food service supervisor audition show learning?","Demonstrate one handoff with mock table numbers. Let a partner handle another ticket and explain when to check back.","If a trainee taught you the task back, which detail would convince you to hand over?"],
    },
    work:{
      tc:["繁忙時段領班總是替新人完成最後一步，如何知道可以放手？","在較靜的一輪約定一張由新人全程處理的單，完成後一起回看首次需要協助的位置。","第一次放手後，你想觀察整條出餐線，還是聽新人說最難的一步？"],
      en:["The lead always finishes a newcomer’s order. When could they step back?","Choose a quiet round for the newcomer to own one ticket. Afterwards review the first point where help was needed.","After handing over, would you watch the service line or ask the trainee about the hardest step?"],
    },
  },
  ERC: {
    role:535,
    study:{
      tc:["小組計劃寫了「定期檢查」，放假那天究竟由誰負責？","合上計劃表，請每人寫下下次輪值和替補人，對照找出空缺。","如果負責人臨時缺席，你想親自頂替，還是安排同學輪流接手？"],
      en:["A plan promises regular checks. Who covers the holiday?","Close the timetable. Ask each member to recall the next shift and backup, then compare for gaps.","If the person on duty is away, would you cover or set up a rota?"],
    },
    hobby:{
      tc:["想把一盆香草擴成整排，先試一星期會學到甚麼？","親自照顧第一盆，逐次記下花的時間和用具，週末讓另一位組員照表接手。","第一盆栽種成功後，比起發起下一個計劃，按月照料還有多大吸引力？"],
      en:["What could a one-pot trial teach before starting a whole herb row?","Care for the first pot, logging time and tools. Ask another club member to take over from the record at the weekend.","After a first planter thrives, how does a month of upkeep compare with launching the next project?"],
    },
    search:{
      tc:["園地保養主管面試如何展示能由試做到排班？","帶一張花圃樣區圖，把親自試過的步驟、所需時間和後備人手連起來。","哪一項試做紀錄最值得展示，讓面試官理解你為何這樣排班？"],
      en:["How could a grounds supervisor applicant turn a trial into a rota?","Bring a sample bed plan. Link each task you tried to observed time and backup cover.","Which note from the trial would help an interviewer understand your rota?"],
    },
    work:{
      tc:["同事簽了完成，卻有兩盆植物無人跟進，是分區問題嗎？","拿着輪值表和組員走一次分界，把兩盆的編號寫入所屬區域，再請下一更核對。","兩盆植物有人接手後，你會想跟着走一次分區，還是重新分配人手？"],
      en:["Two planters go unchecked despite completed sheets. Is the boundary unclear?","Walk the boundary with the crew. Assign both planter IDs on the map and ask the next shift to confirm them.","Once both plants are covered, would you walk the zones or reassign the team?"],
    },
  },
  EIR: {
    role:66,
    study:{
      tc:["總廚餘減少了，當天卻有一半學生外出，怎樣比較？","先寫出每份午餐的算法，用兩天派餐數重算，再看原本結論是否成立。","改用每人平均廚餘後，你還想找哪一天作比較？"],
      en:["Did less waste on a trip day mean the trial worked?","Rebuild the per-meal calculation with the number of meals served on both days. Recheck the original conclusion.","With waste measured per diner, which other day would you compare?"],
    },
    hobby:{
      tc:["野餐小組想減少即棄用品，哪件器具最值得試換？","整理上次清單，選一件重用工具帶去，回程數實際取代了多少即棄件。","若朋友同意自備餐具，你還願意在野餐後數一次剩下的即棄用品嗎？"],
      en:["Which reusable item deserves space in the picnic kit?","Review the previous list, choose one replacement to bring and count the disposable pieces it actually displaced.","If friends bring cutlery, would you still count the disposables left after the picnic?"],
    },
    search:{
      tc:["可持續發展面試，如何令一項減廢構思有可比的起點？","帶一份模擬午餐試行表，標出基準日、用餐人數、要改的器具和覆核日期。","哪個可以親自量度的數字，最值得用來請面試官支持試行？"],
      en:["How could a sustainability interview proposal establish a baseline?","Bring a mock lunch pilot sheet with a reference day, diner count, tool to change and review date.","Which figure could you measure yourself to make a case for a pilot?"],
    },
    work:{
      tc:["小份量試行後廚餘少了，添飯人龍卻長了，是否值得擴大？","在相近日子同時記下每份廚餘和輪候時間，讓食堂一起訂出下一輪條件。","若要在少丟食物和少排隊之間取捨，你想請哪一組人一起試？"],
      en:["Waste falls but the refill queue grows. Should smaller portions expand?","Compare waste per meal and queue times on similar days. Agree on conditions for the next trial with the canteen.","To weigh less waste against shorter queues, whom would you involve in the next trial?"],
    },
  },
  EIA: {
    role:42,
    study:{
      tc:["「出乎意料」是否代表觀眾喜歡結局？","把兩條問題分開，先試填一個驚訝卻不喜歡的例子，再重做問卷選項。","如果觀眾說結局很意外，你會加問哪一句了解他是否喜歡？"],
      en:["Does an unexpected ending mean a liked ending?","Separate surprise from enjoyment. Try an example that surprises but disappoints and revise the response options.","If viewers call the ending surprising, what would you ask to learn whether they liked it?"],
    },
    hobby:{
      tc:["推理短片的朋友都猜中真兇，還要不要換結局？","暫停在揭曉之前，先收集推理線索，播放後再問哪一幕最想重看。","觀眾希望保留原本的結局，還會享受向製作人解釋為甚麼不用改嗎？"],
      en:["Everyone guessed the culprit. Does the club film need a new ending?","Pause before the reveal to collect clues viewers used. After the ending ask which scene they would replay.","If viewers prefer the old ending, would you enjoy making the case to keep it?"],
    },
    search:{
      tc:["市場研究職位要提出創作建議，怎樣讓評審看見資料的作用？","展示兩段自製結尾和觀眾回應分類，挑一條改稿建議，另列一個反例。","哪一則觀眾回應最令你想更改原本給創作組的建議？"],
      en:["Can a market research applicant turn viewer reactions into an edit?","Show two original endings and grouped comments. Pitch one revision and include a response that challenges it.","Which viewer comment would make you revise your creative recommendation?"],
    },
    work:{
      tc:["委託人偏愛反轉版，試映觀眾卻說看不明，先提出哪項測試？","保留結局，只在前段加一個提示鏡頭，請新觀眾覆述人物動機。","如果只可重剪十秒，哪個鏡頭最值得用來驗證觀眾何時跟不上？"],
      en:["A client likes the twist but viewers lose the plot. What test could you pitch?","Keep the ending and add one early clue. Invite new viewers to retell the character’s motive.","With ten seconds to recut, which shot would help you test where viewers lose the thread?"],
    },
  },
  EIS: {
    role:91,
    study:{
      tc:["問卷只問「支持延長開放嗎」，會漏掉哪些需要？","先寫兩個支持同一選項但原因不同的例子，再補一條問實際障礙的題目。","如果只准加一個選項，你想知道大家能來的時間，還是來不了的原因？"],
      en:["What could a yes-or-no question on longer hours miss?","Invent two different reasons for the same vote. Add a question about the obstacle people actually face.","With one more survey item, would you ask when people can come or what keeps them away?"],
    },
    hobby:{
      tc:["讀書會想增設夜間場次，先邀請誰試辦才有用？","找未能出席日間活動的朋友試一次短聚，結束時問最幫到他的是時間還是有人陪讀。","即使調查指延長服務並無幫助，還想代表夜班同事爭取另一種支援嗎？"],
      en:["Who should try the book club’s evening session?","Invite someone unable to attend by day. After a short trial ask what helped more, the timing or having company.","If later hours would make little difference, would you still advocate for another kind of support?"],
    },
    search:{
      tc:["應徵培訓管理時，怎樣回應「網上影片已經足夠」？","用一頁模擬訪談摘要，分開能否觀看和能否完成任務，提出一個短答疑時段。","若面試官請你設計一次現場練習，哪一步最值得有人在旁回饋？"],
      en:["How could a training applicant respond to a claim that videos are enough?","Use a mock interview brief separating access from task completion. Propose a short help session to test the gap.","Asked for a live exercise, which step would benefit most from immediate feedback?"],
    },
    work:{
      tc:["晚間課程報名滿額，實際完成的人卻很少，應先加開班次嗎？","先邀請未完成者指出中斷在哪一步，把時間衝突和缺少支援分開再建議。","想先跟未完成的人談談，還是試辦一堂較短的晚課？"],
      en:["An evening class fills but few finish. Add more sessions?","Invite people who stopped to identify the point they left. Separate scheduling conflicts from missing support before deciding.","Would you speak to those who dropped out first or pilot a shorter evening class?"],
    },
  },
  EIC: {
    role:42,
    study:{
      tc:["月票價格除以三十就能比較每日車費嗎？","先圈出實際乘車日和適用路線，按一個上課週重算，再核對優惠重疊條件。","改用實際乘車日數後，你會想替哪種乘客重算一次？"],
      en:["Is dividing a pass price by thirty a useful daily comparison?","Mark actual travel days and eligible routes. Recalculate for a school week and check which discounts can overlap.","Using actual travel days, which passenger would you want to recalculate for?"],
    },
    hobby:{
      tc:["攝影小組週末搭車，哪個行程不適用平日優惠？","把兩條路線排成時段表，逐程註明適用條件，請組員挑一程反算。","最便宜的選項附帶很多條件，逐項向人解釋會增添樂趣，還是消耗心力？"],
      en:["Will a weekday offer cover the photo club’s weekend trip?","List two routes by time slot. Annotate eligibility per leg and have a member recalculate one journey.","If the cheapest option has many conditions, would explaining each one add interest or drain it?"],
    },
    search:{
      tc:["市場分析面試給三款票價，如何避免只推介標價最低的一款？","為兩種乘車頻率各建一列，附試算條件，再說出哪個門檻令推薦改變。","如果改變一次乘車習慣就影響選擇，你會想向面試官示範哪個例子？"],
      en:["How could a market analyst compare three fares beyond the advertised prices?","Model two travel frequencies. Show the assumptions and the threshold where your recommendation changes.","Which change of travel habit would you use to show the interviewer why your advice can change?"],
    },
    work:{
      tc:["優惠條款臨時改了，昨天提交的建議仍然適用嗎？","先標出受影響的乘客類別，保留原表，另列新條款生效後的差額和建議。","優惠一改，你較想重算差額，還是主動向客戶解釋哪一項改了？"],
      en:["Do yesterday’s recommendations survive a promotion change?","Flag affected rider groups. Keep the old table and show the difference and new recommendation from the effective date.","After the offer changes, would you recalculate the gap or contact the client to explain it?"],
    },
  },
  EAR: {
    role:69,
    study:{
      tc:["提案時背熟了口號，換成店主問「為甚麼放在這裏」就答不到？","蓋上簡報，用店門、人流和視線畫出選址理由，再對照實地相片找盲點。","把海報移到街角後，最想改畫面還是再向店主提案？"],
      en:["Can you recall the slogan but freeze when a shop asks why you chose this wall?","Sketch the doorway, foot traffic and sightline without slides. Check your argument against a street photo.","After moving the poster to the corner, would you redraw it or pitch the new spot?"],
    },
    hobby:{
      tc:["想邀請朋友合畫街景，大家都想畫主角，背景由誰試色？","先讓每人用紙板試一款街角招牌，拼在一起，看看哪兩種顏色遠看會混在一起。","取得店主同意後，最想拿起油轆試色，還是去找下一面牆？"],
      en:["Everyone wants to paint the hero of a street scene. Who will test the background?","Give each friend a shop sign to paint on card. Assemble the street and see which colours merge from a distance.","Once the owner says yes, would you pick up the paint roller or look for the next wall?"],
    },
    search:{
      tc:["見工時展示一幅壁畫，怎樣證明自己能處理客戶的限制？","附上模擬委託和兩張試色紙，指出因印刷預算刪去的一色，以及保留辨識度的做法。","哪次取捨最想讓面試官知道，保住構圖還是爭取試色時間？"],
      en:["How would a mural in your portfolio show that you can handle a client constraint?","Add a mock brief and two swatches. Show which colour you cut for cost and how the sign stayed recognisable.","Which trade-off would you describe, keeping the composition or winning time for paint tests?"],
    },
    work:{
      tc:["客戶在螢幕上選了顏色，印出來卻覺得太暗。重印前要確認甚麼？","把同一色樣帶到展示位置，在開店和傍晚分別看一次，請客戶在實物樣本上確認。","打樣顏色準了，還想調墨，還是想親自拿去跟客戶商量？"],
      en:["The client approved the screen colour but finds the print dark. What needs checking?","View a proof at the display site at opening time and dusk. Have the client approve a physical sample before reprinting.","With a good proof, would you keep mixing ink or take it to the client?"],
    },
  },
  EAI: {
    role:42,
    study:{
      tc:["講解問卷時記得百分比，還記得有誰沒有回答嗎？","合上圖表，寫出獲邀、回覆和選擇購票的人數，再檢查每個百分比的分母。","補回未回覆的人數後，哪一句原本最有說服力的話需要改寫？"],
      en:["You remember the survey percentages. Who never answered?","Rebuild the counts invited, responding and willing to buy from memory. Check the denominator for each percentage.","After counting nonresponses, which part of your pitch would you change?"],
    },
    hobby:{
      tc:["想辦短片試映，朋友說「很好看」後就沒有下文，怎樣試出他們想看哪一段？","給兩段相同長度的預告，讓朋友選一段重播，再問是哪個鏡頭令他們選它。","若受訪者都不喜歡你主張的版本，甚麼反應會令你想再辦一場試映？"],
      en:["Friends call the trailers good. Which bit do they actually want to see again?","Offer two equally long cuts and let them replay one. Ask which shot drove that choice.","If viewers dislike your preferred cut, what feedback would make you keen to run another screening?"],
    },
    search:{
      tc:["面試展示試映調查時，怎樣回應「全都是朋友，可信嗎」？","在圖表旁列出招募方法，標明哪個結論只適用於受訪者，再提出下一組想邀請的觀眾。","若能再找一組人試映，最想找誰挑戰自己的結論？"],
      en:["What if an interviewer questions a screening survey filled in only by friends?","Put recruitment details beside the chart. Flag one claim limited to that group and name the audience you would recruit next.","Who would you recruit for a second screening to challenge your conclusion?"],
    },
    work:{
      tc:["兩段廣告的點擊率不同，但一段只在晚上播放。可以判定創意勝負嗎？","先把同一時段和渠道的數據並排，缺少對照時，提出輪換播放的測試。","若同一時段點擊率一樣，還想比較哪個鏡頭能留住觀眾？"],
      en:["One advert ran only at night. Can clicks alone tell which version worked better?","Compare matched hours and channels. If none overlap, propose rotating the adverts through the same slots.","If clicks are equal at the same hour, which shot would you test for holding attention?"],
    },
  },
  EAS: {
    role:377,
    study:{
      tc:["小組口頭報告總由最流利的人主講，怎知道其他人也理解論據？","收起講稿，輪流用自己的話解釋同一張相片，再找出大家解讀不同的一處。","換人主講後，你想再教一次論點，還是替組員設計追問？"],
      en:["The most fluent speaker always presents. How could everyone check their grasp of the argument?","Put the script away. Take turns interpreting the same photo and compare one point where explanations differ.","After swapping speakers, would you explain the argument or invent follow-up questions?"],
    },
    hobby:{
      tc:["朋友願意演戲卻不想換上指定戲服，有沒有另一個試角方法？","保留同一句台詞，用聲音和一件自選道具各演一次，讓演員挑想延續的版本。","若演出只夠一個主角，幫其他人找到想試的位置仍然吸引你嗎？"],
      en:["A friend wants to act but dislikes the costume. Could they audition another way?","Try the same line once by voice and once with a prop they choose. Let them pick a version to develop.","If there is just one lead, would you still enjoy finding parts the other performers want?"],
    },
    search:{
      tc:["面試問如何發掘新人，單說「我重視公平」有甚麼證據？","為同一個角色寫一段試演指示和兩項可觀察的準則，請同伴試讀，找出含糊的字眼。","面試官想看新人第二次試演，你會指給他看哪個變化？"],
      en:["What could back up a claim of fair casting in an interview?","Draft one audition brief with two observable criteria. Have a partner try it and flag ambiguous wording.","What change would you point out in a newcomer’s second audition?"],
    },
    work:{
      tc:["試鏡紀錄只寫「有台型」，下一位評審怎樣比較？","把評語改成「聽完對手最後一句才轉身」之類的可見動作，請評審獨立重看同一段。","寫清楚動作後，想親自給演員回饋，還是帶評審重新比較？"],
      en:["A note says “stage presence”. How can the next reviewer use it?","Replace it with an action such as turning only after the other actor finishes. Have reviewers watch that moment independently.","After noting the movement, would you coach the actor or lead a second review?"],
    },
  },
  EAC: {
    role:63,
    study:{
      tc:["看過流程表後，能說出哪些工序必須等剪綵完才開始嗎？","不看筆記畫出先後關係，然後核對有沒有把可以同時做的工作排成一列。","若取消剪綵，哪項工作可以提早做？你想替誰重新排時間？"],
      en:["Can you tell which tasks must wait until the ribbon is cut?","Draw the dependencies from memory. Check whether you placed any parallel tasks in a queue.","If the ribbon cutting vanished, whose schedule would you want to rearrange?"],
    },
    hobby:{
      tc:["朋友想辦小型畫展，每人都想在開幕講解自己的作品，時間夠嗎？","試排一次接力導賞。把重複的介紹改成展品小卡，計時看看能否留下交流時間。","若開幕不需要你上台，安排每個環節準時接上仍然值得投入嗎？"],
      en:["Every artist wants a speech at a pop-up show. Is there time?","Rehearse a relay tour. Move repeated introductions to captions and time how long visitors have left for questions.","Would coordinating every handoff still appeal if you never appeared on stage at the opening?"],
    },
    search:{
      tc:["申請活動策劃職位，怎樣讓人看到你預留了應變時間？","交一頁模擬流程表，標出場地交還時限，示範嘉賓遲到時可以縮短哪一環。","最想展示哪個臨場決定，刪掉一段致辭還是保住換場時間？"],
      en:["How could an event job application show where you built in slack?","Submit a mock run sheet with the handover deadline. Show which segment could shrink if a guest arrived late.","Which decision would you show, cutting a speech or protecting setup time?"],
    },
    work:{
      tc:["剪綵改到另一個入口，攝影師卻拿着舊流程表，誰還未收到消息？","在新版標明入口和修訂時間，請接待、攝影和場務各自複述集合點。","攝影師到位後，還會想找出舊流程表是在哪一步傳出去的嗎？"],
      en:["The opening moved to another entrance, but the photographer has the old plan. Who else missed it?","Stamp the new entrance and revision time on the sheet. Ask the welcome, photo and venue leads to repeat the meeting point.","Once the photographer arrives, would you trace how the old schedule got out?"],
    },
  },
  ESR: {
    role:108,
    study:{
      tc:["分組報告只列機構名稱，怎樣看出誰實際負責甚麼？","從記憶畫出報到、分組和交還物資三站，再跟組員核對每站誰在場。","知道每間機構負責的事後，想安排下一次交接，還是自己參與其中一站？"],
      en:["A project lists partners but who does what on the day?","Recreate check-in, team allocation and returns from memory. Compare notes on who is present at each station.","With responsibilities clear, would you arrange the next handover or join one station?"],
    },
    hobby:{
      tc:["淨灘活動前新人怕不認識人，集合時可以先做甚麼？","邀請兩組人各派一人，陪新手試排報到物資，問他想接下哪一站。","新人認識第一位拍檔後，想跟他一起做，還是繼續介紹下一位？"],
      en:["How could someone who knows nobody ease into a beach cleanup?","Invite one person from each group to lay out check-in supplies with a newcomer. Ask which station they want to join.","Once a newcomer has a partner, would you join them or introduce the next person?"],
    },
    search:{
      tc:["社區服務管理面試問如何協調合作夥伴，怎樣把過程演出來？","用三張角色卡演一次義工交接，示範自己在哪一步陪新人完成首項工作。","面試官扮演一位人手不足的伙伴，你最想跟他商量哪一項工作？"],
      en:["How could a community services applicant show coordination in action?","Use three role cards to rehearse a handoff. Show where you would work alongside a newcomer on their first task.","If the interviewer plays a short-staffed partner, which duty would you negotiate first?"],
    },
    work:{
      tc:["兩個義工隊都以為對方負責接待，現場怎樣補位？","先和一名新人走一次報到路線，邀請雙方各接一段，核對第二位到場者能否順利加入。","接待恢復後，你會想留在門口，還是找兩位隊長一起定好下一更？"],
      en:["Each volunteer group expects the other to welcome arrivals. How would you cover the gap?","Walk check-in with one newcomer. Assign a part to each group and see how the next arrival joins.","Once reception resumes, would you stay at the door or agree the next shift with both leads?"],
    },
  },
  ESI: {
    role:91,
    study:{
      tc:["兩份配對問卷都勾選「溝通」，怎知道指同一件事？","各找一個最近的例子，把想練的動作寫在旁邊，再比較是否吻合。","如果一方指的是聆聽，另一方指的是表達，還想促成這次配對嗎？"],
      en:["Do two ticks beside communication mean the same thing?","Find a recent example for each person. Write down the action each wants to practise and compare them.","If one means listening and the other speaking, would you still bring the pair together?"],
    },
    hobby:{
      tc:["攝影會想把高手和新手配成一對，作品風格相同就足夠嗎？","安排一次試看作品，分別問想收到和願意提供哪種意見，再試配。","若雙方決定分開學習，查明配對為何不合適也會讓你感到有收穫嗎？"],
      en:["Is a similar style enough to match two photographers?","Arrange a trial critique. Ask separately what feedback one wants and what the other enjoys giving before pairing them.","If both people choose to learn separately, would finding out why the match fell short be rewarding?"],
    },
    search:{
      tc:["培訓管理面試問配對為何失敗，怎樣避免只怪其中一方？","用兩張虛構回饋卡，比對見面目標、時間和回饋方式，提出一條追問。","若兩人各有一個不同原因，你會想向面試官展示哪一段對話？"],
      en:["How could a training applicant investigate a failed pairing fairly?","Compare goals, availability and feedback styles on two fictional review cards. Prepare one follow-up question.","If their reasons differ, which exchange would you use to explain the mismatch?"],
    },
    work:{
      tc:["師友見足四次卻未做過練習，計劃應延長還是調整？","請雙方各寫下一次希望完成的任務，找出重疊的一步，下一次只試那一步。","哪一個小任務能讓你看見兩人是否仍想一起學？"],
      en:["Four mentor meetings and no practice. Extend or redesign?","Ask each person for one task they hope to complete. Find the overlap and dedicate the next session to it.","Which small task would show you whether both people still want to learn together?"],
    },
  },
  ESA: {
    role:63,
    study:{
      tc:["小組作品說代表全區，草圖裏卻只出現同一條街？","回看訪問摘錄，為每個圖案找一句來源，把未被畫出的故事標在旁邊。","若可邀請另一條街的人加入，想先聽他們講故事，還是請他們直接改畫？"],
      en:["Does a group mural claim a whole district but show only one street?","Link each motif to an interview excerpt. Identify a story with no image yet and sketch where it could fit.","If residents of another street joined, would you hear their stories or invite them to redraw the scene?"],
    },
    hobby:{
      tc:["親子繪畫日有人不想畫人物，還能怎樣表達家的故事？","請每家挑一件日常物品，用小紙片排兩款構圖，再讓他們自己調換位置。","小朋友用飯桌代表家時，想聽他解釋，還是邀請家長加一件物品？"],
      en:["Can a family contribute to a mural without drawing people?","Invite one everyday object per family. Arrange paper cut-outs two ways and let families move their own pieces.","If a child draws a table to mean home, would you ask about it or invite a parent to add an object?"],
    },
    search:{
      tc:["活動策劃面試要呈現共創過程，成品照之外還帶甚麼？","展示一張初版拼圖、一項參加者提出的修改和採納後的配置，清楚標明模擬部分。","在草圖和成品之間，誰的一句話值得放進作品集？"],
      en:["What could show shared authorship in an events interview beyond a final photo?","Bring the first layout, a participant’s requested change and the revised arrangement. Label any simulated contributions.","Between sketch and finished work, whose suggestion would you put in the portfolio?"],
    },
    work:{
      tc:["揭幕前兩個團體都要求把圖案放在正中，如何讓雙方看見選擇？","用可移動紙樣試一個共同焦點和兩個並列焦點，請代表指出各自想保留的故事。","若雙方願意交換位置試看，你想主持討論，還是動手改構圖？"],
      en:["Two groups want centre stage in a mural. How could they see the options?","Use movable pieces for one shared focus and two equal ones. Ask which story each group needs to preserve.","If both groups try swapping positions, would you lead the discussion or rework the composition?"],
    },
  },
  ESC: {
    role:108,
    study:{
      tc:["配對表只按書目分類，怎樣看出雙方能否見面？","蓋上配對結果，把兩份時間表和閱讀語言疊在一起，重找一個可行組合。","若書目合適但時間不同，想重排小組，還是試一次不用同時在線的共讀？"],
      en:["Can a match based on book titles survive real schedules?","Hide the assigned pairs. Overlay availability and reading language and reconstruct one workable match.","If reading tastes match but times clash, would you regroup or try reading asynchronously?"],
    },
    hobby:{
      tc:["讀書會兩人進度不同，是否一定要讀完同一章？","先約定一小段輪讀，讓雙方各選停下來討論的位置，再訂下次可讀的篇幅。","招募完成後，每週跟進配對時間跟第一次找到合適伙伴一樣有趣嗎？"],
      en:["Must a reading pair finish the same chapter?","Agree on a short passage. Let each reader choose a stopping point for discussion and set the next length together.","Would following up the schedule each week appeal as much as making the first reading match?"],
    },
    search:{
      tc:["社區服務面試怎樣解釋招募成功後仍有人沒有配對？","以模擬名單分列已報名、時段吻合和已確認三欄，找出最缺人的時段。","哪些仍未配對的情況，最令你想在面試提出改動招募的方法？"],
      en:["Why might volunteers remain unmatched after a successful recruitment drive?","Bring a mock register to interview. Separate signups, overlapping times and confirmations to find the least covered slot.","Which unmatched cases would prompt you to suggest a change to recruitment?"],
    },
    work:{
      tc:["共讀伙伴連續取消，候補者卻未收到通知，哪一步應有人負責？","從取消時間追到候補確認，和當值者定下聯絡次序及未回覆時的安排。","候補者收到通知後，想聽他怎樣安排時間，還是替小組訂取消期限？"],
      en:["Reading pairs cancel but the waiting list hears nothing. Who owns the next step?","Trace one cancellation to replacement confirmation. Agree on a contact order and a plan for missed replies.","Once the reserve reader hears back, would you discuss their schedule or agree a cancellation deadline?"],
    },
  },
  ECR: {
    role:519,
    study:{
      tc:["流程表寫九時派水，物資卻九時才到，怎樣看出矛盾？","由鳴笛時間倒數，逐項放回搬運、點收和擺放時間，找出最遲到貨點。","若派水時間不變，你最想跟哪一組人確認要提早多少？"],
      en:["How can water be distributed at nine if it arrives at nine?","Work backwards from the starting horn. Add unloading, counting and setup to find the latest workable arrival.","With distribution fixed, whose team would you ask how much earlier to start?"],
    },
    hobby:{
      tc:["友誼賽換場時大家擠在同一張枱，如何分流？","在場邊用紙牌試分報到和取物兩段，請隊友依次走一次，記錄誰要折返。","所有崗位都有人負責後，仍想親自走一次現場，還是想退後統籌全局？"],
      en:["Why does everyone collect at one table between games?","Mock up separate sign-in and collection signs. Walk teammates through and note who has to double back.","Once every post is filled, would you enjoy walking the site again or coordinating from a distance?"],
    },
    search:{
      tc:["餐飲主管面試給一個戶外活動場地圖，怎樣證明安排落到現場？","標出補給、領取和回收三站，用紙杯示範一次運送，列明每站負責人。","面試官把其中一個入口封起來，你會想先搬哪一張服務枱？"],
      en:["How could a catering supervisor show an event plan working on site?","Map supply, pickup and returns. Move a paper cup through all three and identify the person in charge at each stop.","If an interviewer closes one entrance on the plan, which counter would you move first?"],
    },
    work:{
      tc:["活動提早開場，部分物資仍未擺好，先把人手調到哪裏？","按第一批參加者的路線走一次，標出第一個未能運作的服務點，重新分配一組人手。","物資擺好後，你想留在現場引導人流，還是回到總台調動人手？"],
      en:["Guests arrive before setup is complete. Where would you move the first spare team?","Follow the first guests’ route. Identify the earliest service point unable to open and reassign one crew.","Once supplies are set out, would you guide arrivals or return to staffing decisions?"],
    },
  },
  ECI: {
    role:42,
    study:{
      tc:["兩組籌得相同金額，為何每位訪客的平均捐款會差很遠？","先列出到訪和捐款人數，分別計算兩個平均數，再解釋它們回答的問題。","找到兩組訪客人數後，哪個平均數令你改變對籌款成效的看法？"],
      en:["Why can equal totals hide very different donations per visitor?","List visitor and donor counts. Calculate both averages and explain the question each answers.","Once you count visitors, which average changes how you judge the fundraiser?"],
    },
    hobby:{
      tc:["義賣用了海報和同學邀請，如何知道客人從哪裏得悉？","在攤位放自選來源貼紙，保留「兩者皆有」和未回答，再按時段點算。","籌款已達標，還會想查清楚哪種邀請最能吸引人參與嗎？"],
      en:["Did a poster or a friend bring people to the charity stall?","Offer optional source stickers, allow both and keep a tally of unanswered entries by time slot.","Once the target is met, would you still want to trace which invitations brought people in?"],
    },
    search:{
      tc:["市場研究面試想展示比較推廣效果，單看總收入夠嗎？","用一頁模擬帳目，列出各渠道接觸人數、回應和成本，標明重複接觸的限制。","哪兩個攤位的例子最能說明你如何分辨人流和購買意欲？"],
      en:["Would revenue alone demonstrate campaign analysis in an interview?","Present mock reach, responses and cost by channel. Flag where audiences could overlap.","Which two stalls would you compare to separate foot traffic from willingness to buy?"],
    },
    work:{
      tc:["週末捐款高峰碰上額外宣傳，能把增幅全歸功於廣告嗎？","把相同開放時數的週末並排，另標大型活動和未記錄來源，再決定下一次試驗。","若不能確認廣告的作用，你還願意批出多少資源再試一次？"],
      en:["A weekend peak coincides with extra publicity. Did the ads cause it?","Compare weekends with equal opening hours. Flag special events and missing sources before choosing the next test.","If the advert’s effect remains uncertain, what resources would you commit to another trial?"],
    },
  },
  ECA: {
    role:63,
    study:{
      tc:["把所有節目時間加起來剛好，為何彩排仍然超時？","先畫出燈暗到下一位上台之間的動作，逐項實計後補回流程表。","要騰出換場時間，哪個環節你想親自試剪一次？"],
      en:["The programme totals fit. Why does rehearsal run late?","Map the actions between blackout and the next entrance. Time those transitions and put them back into the schedule.","To make time for a changeover, which segment would you try shortening yourself?"],
    },
    hobby:{
      tc:["社團想拍一個倒數揭幕片，亮點應該留在開頭還是最後？","用同一批自製片段剪兩版，請朋友看完寫下最記得的那一秒。","若倒數一刻反應平淡，整晚準時交接還會令你想再策劃一場嗎？"],
      en:["Should a club countdown reveal its surprise early or late?","Make two cuts from your own footage. Ask friends which second they remember once it ends.","If the big reveal gets little reaction, would smooth timing still make you want to run another event?"],
    },
    search:{
      tc:["活動策劃作品集如何展示臨場取捨？","帶一張用顏色區分固定和可縮短環節的模擬流程表，示範延誤五分鐘時如何保留揭幕。","哪一張臨時改過的流程表最能說明你如何保住開場效果？"],
      en:["Can an events portfolio show judgement under pressure?","Colour fixed and flexible moments on a mock cue sheet. Demonstrate how to keep the reveal after a five-minute delay.","Which revised running order would show how you protected the opening effect?"],
    },
    work:{
      tc:["嘉賓尚未到場，燈光組卻已收到倒數訊號，哪個指令要先統一？","跟舞台和燈光負責人約定由誰確認開始，試一次暫停再接續的口令。","嘉賓未到的空檔，你想帶隊重排倒數，還是設計一段過場畫面？"],
      en:["A countdown cue goes out before the guest arrives. Which decision needs one owner?","Agree with stage and lighting leads who confirms the start. Rehearse holding and resuming the cue.","During the delay, would you coordinate a revised countdown or design a holding sequence?"],
    },
  },
  ECS: {
    role:63,
    study:{
      tc:["行程表把車程加起來就當作到達時間，還漏了哪些步驟？","先按記憶列出出閘到集合的路段，再用站內圖找出升降機和等候位置。","把集合和步行時間補回去後，哪個站最值得替團友多留幾分鐘？"],
      en:["Does adding train times tell you when a group will meet?","Recall the steps between the platform and meeting point. Check the station plan for lifts and waiting areas.","After allowing for walking and meeting up, where would you leave the group a few extra minutes?"],
    },
    hobby:{
      tc:["朋友想中途離隊逛書店，又怕跟不上下一站，怎樣讓他選擇？","在行程卡標出兩個重新集合點、最遲時間和可略過的路段，讓朋友試排。","團友選了不同路線，安排大家再集合跟設計主行程，哪一樣更吸引你？"],
      en:["A friend wants a bookshop detour without missing the group. What would make it possible?","Mark two meeting points, latest return times and an optional section on the trip card. Let them plan a route.","When friends split up, would reconnecting the group be as interesting as planning the main trip?"],
    },
    search:{
      tc:["活動助理面試要交一日行程，怎樣說明備用安排？","附一張轉車延誤時的分流表，標明誰留守、誰帶隊和何時通知下一個場地。","想讓面試官看後備路線，還是聽你怎樣向遲到的參加者說明？"],
      en:["What would make a one-day itinerary convincing in an events interview?","Add a missed-connection plan showing who stays, who leads and when to contact the next venue.","Would you show the alternative route or role-play how you would explain it to a late arrival?"],
    },
    work:{
      tc:["旅遊車提早到，兩位參加者卻還在原定集合點，如何處理資訊落差？","核對最後發出的集合時間，安排一人留守原點，請兩邊負責人確認人數。","兩位團友回到車上後，哪一個通知步驟值得跟司機一起重做？"],
      en:["The coach is early but two guests are at the original stop. Which time did they receive?","Check the last notice, assign someone to the original point and have both leads confirm their counts.","Once both passengers are aboard, which part of the update would you rehearse with the driver?"],
    },
  },
  CRI: {
    role:27,
    study:{
      tc:["比例尺換算沒有錯，模型卻多出一厘米，起點在哪裏？","先在空白圖標出量度兩端，再對照原圖，分辨內邊、外邊和中心線。","把起點對準後，你想再算一次比例，還是親手量另一件模型？"],
      en:["The scale calculation works but the model gains a centimetre. Where did you start?","Mark both endpoints on a blank plan. Check inside, outside and centre lines against the original.","Once the starting marks match, would you check the scale or measure another model?"],
    },
    hobby:{
      tc:["拼模型時同款零件有鬆有緊，尺寸真的一樣嗎？","替零件編號，由同一基準邊量兩次，打亂次序再試配，看看偏差跟着哪一件。","若差距小得不影響使用，追查是哪個起點不同仍能引起你的好奇嗎？"],
      en:["Identical model parts feel looser in some places. Are their dimensions alike?","Number the parts and measure twice from one edge. Shuffle them and see whether the gap follows a piece.","If the gap is too small to matter in use, would you still want to trace it to a starting point?"],
    },
    search:{
      tc:["測量實習面試要看覆核習慣，會帶哪一張草圖？","用課室平面圖標出端點、單位、首讀和覆測值，附一句說明哪個差距需要再查。","哪一條保留了原有改動的尺寸線，最能讓評審跟得上你的覆核過程？"],
      en:["Which sketch could show a surveying panel your checking routine?","Mark endpoints, units and two readings on a classroom plan. Explain which discrepancy merits another check.","Which corrected dimension would let the reviewer follow how you double-checked it?"],
    },
    work:{
      tc:["兩隊交回不同的場地闊度，是否應把數字平均？","先核對圖則版本和基準點，標出雙方量度的線段，再安排按同一端點覆測。","兩隊量度的邊界不同，你會想回現場看，還是先對照兩張草圖？"],
      en:["Two teams report different widths. Is averaging justified?","Check plan editions and reference points. Plot both measured lines and request a repeat with shared endpoints.","If the teams used different boundaries, would you revisit the site or compare the sketches first?"],
    },
  },
  CRA: {
    role:807,
    study:{
      tc:["檔案顯示四邊一樣闊，裁好後邊框卻偏向右邊？","先憑記憶畫出裁切線和出血位，疊上樣張，量出實際留下的白邊。","換了裁切位置後，你想把四邊量準，還是退後看整體比例？"],
      en:["A border is centred on screen but not in print. Which marks would you check?","Sketch the trim and bleed from memory. Overlay the proof and measure the remaining margins.","After shifting the cut, would you measure each margin or step back and judge the balance?"],
    },
    hobby:{
      tc:["相架掛成一排，對齊頂邊還是畫面中心好看？","先用等大紙框在牆上試兩次，從入口拍照比較視線落在哪一幅。","線條遠看已經接好，走近還有一點偏差，你會想花時間再調嗎？"],
      en:["Should a photo wall align the top edges or image centres?","Try both with full-size paper frames. Photograph them from the doorway and compare which image attracts the eye.","If the seams align from a distance, would you enjoy adjusting a small offset visible only up close?"],
    },
    search:{
      tc:["印前職位要求細心，作品集如何讓人看見檢查過程？","放入一張刻意留有錯位的模擬樣張，標明檢查順序，附修正版的局部對照。","如果成品看不出原來的偏差，你會想把哪一張校樣放在旁邊？"],
      en:["How could a prepress portfolio demonstrate checking in action?","Include a mock proof with a deliberate alignment error. Number the checks and show the corrected detail beside it.","If the finished print hides the original error, which proof would you show alongside it?"],
    },
    work:{
      tc:["聯幅海報分開印刷，第二張的線條接不上第一張，先重印嗎？","把兩張裁切標記對齊，量出接縫偏差，再核對輸出比例和原檔。","兩幅接好後，想貼近檢查接縫，還是從對面街看整張海報？"],
      en:["Two poster panels fail to meet. Reprint immediately?","Align the trim marks, measure the offset at the seam and check the output scales against the original files.","Once the panels meet, would you examine the join or view the poster from across the street?"],
    },
  },
  CRS: {
    role:631,
    study:{
      tc:["清單寫「一套」，組員卻少拿兩件，怎樣定義一套？","合上說明書，把配件逐件排出並寫下數量，對照圖示補上漏項。","讓另一組照清單取物，哪件物品最值得補一幅小圖？"],
      en:["A list says one set but two pieces are missing. What counts as a set?","Close the guide. Lay out the components and list quantities, then compare with the diagram.","Watching another group use the list, which item would you add a small picture for?"],
    },
    hobby:{
      tc:["營會器材袋很相似，交給新人時怎樣避免拿錯？","把袋號和配件輪廓畫在領取卡上，請朋友照卡配一套，再讓他指出疑點。","把最後一件裝備點清後，還會想讓新手接手，試試他能否按圖找齊嗎？"],
      en:["Could a first-time camper distinguish nearly identical gear bags?","Put bag numbers and part outlines on a collection card. Ask a friend to assemble a kit and flag one uncertainty.","When the last item is counted, would you stay to see if a beginner could find everything from the guide?"],
    },
    search:{
      tc:["存貨文員試工要教新人點收，如何避免只讀一次貨單？","準備三個空箱和模擬貨單，讓對方點收其中一箱，示範怎樣填寫差異。","新人自行點收時，你想觀察他從哪一欄開始，還是在哪一箱停下來？"],
      en:["How could a stock clerk audition teach receiving beyond reading the invoice?","Use three empty boxes and a mock manifest. Invite a partner to check one and demonstrate how to note a discrepancy.","As a new starter checks stock, would you watch where they start on the list or at which box they pause?"],
    },
    work:{
      tc:["新同事按箱數簽收，拆箱後才發現少了配件，在哪裏補核對？","一起重走點收流程，把箱數和箱內件數分欄，試用下一張模擬貨單。","若補一個核對步驟就能避免漏件，你想怎樣教下一位新人？"],
      en:["A new colleague counted boxes but missed a part inside. Where could the check change?","Walk through receipt together. Split carton and item counts into separate fields and try another mock delivery.","If one check prevents missing parts, how would you want to teach the next starter?"],
    },
  },
  CRE: {
    role:631,
    study:{
      tc:["清單上「有」和「可用」有甚麼差別？","用一套舊文具試填，親手逐件測試，在能找到卻不能用的欄位加一個例子。","完成點算後，哪一件器材你仍想拿起來試試是否可用？"],
      en:["How does present differ from usable on a checklist?","Try an old stationery kit. Test each piece and record one item you could locate but could not use.","After the count, which item would you still pick up and test?"],
    },
    hobby:{
      tc:["觀鳥會三副望遠鏡都有使用痕跡，先跟進哪一副？","按編號從同一位置看遠處招牌，記下能否辨字和調焦，交給負責人比較。","手上的紀錄夠清楚後，親自為冷門但缺少後備的工具爭取經費，感覺如何？"],
      en:["Which of three worn binoculars should the bird club check first?","From one spot, compare focus and legibility on a distant sign. Record each pair’s ID for the organiser.","With the records ready, how would it feel to argue for a rarely used tool that has no spare?"],
    },
    search:{
      tc:["存貨工作面試如何解釋更新器材的優先次序？","拿一張模擬借用表，把可用件數、借用頻率和缺件影響放在同一列，提出首選。","如果候選器材價錢相同，你最想拿哪欄使用紀錄解釋優先次序？"],
      en:["How could a stock applicant explain replacement priorities?","Use a mock loan register with usable quantity, borrowing frequency and impact of a shortage. Name a first choice.","With equal prices, which part of the usage log would you use to explain your priorities?"],
    },
    work:{
      tc:["採購只批准換一件，最多人投訴的工具卻有後備，會怎樣建議？","核對備用件狀態和下次預約，把兩種安排可能延誤的訂單分開列出。","若決定先換沒有後備的工具，你會怎樣回應投訴最多的一組人？"],
      en:["Only one replacement is approved. The most reported tool has a spare. What would you recommend?","Check the spare and upcoming reservations. List the orders each replacement option could delay.","If you replace the tool without a spare, how would you explain that to the group with most complaints?"],
    },
  },
  CIR: {
    role:288,
    study:{
      tc:["同一棵幼苗一天長高十倍，要先改掉異常數字嗎？","抄回原表的單位、日期和小數點，找出從厘米轉成毫米的那一行再換算。","排除單位出錯後，還想看幼苗的相片，還是親手量一次？"],
      en:["A seedling appears ten times taller overnight. Delete the outlier?","Recover dates, units and decimal places from the raw notes. Check for a switch from centimetres to millimetres.","After ruling out a unit error, would you inspect a photo or measure the seedling yourself?"],
    },
    hobby:{
      tc:["每週畫身高線，換了牆後好像矮了，怎樣核實？","用同一根紙條比較兩面牆的起點，標出地腳線高度，再量一次紙條。","第二次量度支持了原來的異常值，甚麼會令你想繼續往下查？"],
      en:["A height chart drops after moving walls. What would you recheck?","Use one paper strip to compare the two starting points. Mark the skirting board height and remeasure the strip.","If a repeat reading confirms the outlier, what would make you keep investigating?"],
    },
    search:{
      tc:["品質檢測面試如何展示處理異常值的過程？","帶一張模擬量度表，保留原值，在旁邊加覆測值、量具編號和下一個核實問題。","若覆核後證實異常讀數是真的，展示哪份原始紀錄最能說明原因？"],
      en:["How could a quality testing applicant show a response to an outlier?","Keep the first value in a mock log. Add a repeat reading, instrument ID and a question still to verify.","If a recheck confirms the unusual reading, which original record best explains it?"],
    },
    work:{
      tc:["同一批貨只有一個時段超出規格，是貨品還是記錄問題？","按時間、量具和批號排序，請另一人按相同規格覆測指定樣本，保留兩組結果。","找到有問題的時段後，你想重看交接紀錄，還是跟下一班觀察量度？"],
      en:["Only one time slot falls outside specification. Product or recording issue?","Sort by time, instrument and batch. Ask for an independent repeat on the same sample and retain both results.","After narrowing down the time, would you read the handover or watch the next shift measure?"],
    },
  },
  CIA: {
    role:184,
    study:{
      tc:["比分曲線交叉的位置就是反超的一球嗎？","先由原表逐行重算分差，把平手和首次領先分別標在圖上。","把那一球放回逐分紀錄後，最想在曲線上加哪一個記號？"],
      en:["Is the intersection on a chart the point that put the team ahead?","Recalculate the margin from the log. Mark the tie and the first lead separately on the chart.","After finding the point in the scorebook, which mark would you add to the curve?"],
    },
    hobby:{
      tc:["替球會做賽後圖，精彩的一球和改變局勢的一球是否相同？","把影片時間碼對上得分表，請隊友各選一球，試做兩個圖說。","當圖表揭示另一個反勝時刻，最想重查原始紀錄，還是重畫那一分鐘？"],
      en:["Are the most spectacular play and the turning point the same?","Match video timestamps with the score log. Ask teammates to nominate each play and try two captions.","If a chart reveals a different turning point, would you check the log again or redraw the minute?"],
    },
    search:{
      tc:["商業智能面試要解釋圖表，怎樣證明沒有挑選最有利的時間段？","展示完整時段和放大圖，標明選取規則，附原始列號讓人追查。","若換一個日期範圍就改變結論，你想怎樣同時展示兩個版本？"],
      en:["How could an analytics interview chart rule out a cherry-picked interval?","Show the full span beside the close-up. State the selection rule and reference the source rows.","If changing the date range reverses the finding, how would you present both views?"],
    },
    work:{
      tc:["儀表板的高峰比交易記錄早了一小時，應先通知哪件事？","核對時區和分組截點，以同一筆虛構交易追蹤至圖表，標出錯位來源。","更正時間後，你想逐筆查舊交易，還是重畫圖表提醒讀者差異？"],
      en:["A dashboard peak comes an hour before the transactions. What should you flag?","Check time zones and grouping cutoffs. Trace a sample record to the graph and label where its time shifts.","After fixing the time, would you recheck transactions or redraw the chart to show the change?"],
    },
  },
  CIS: {
    role:645,
    study:{
      tc:["同學兩次算錯百分比，一次選錯分母，一次漏乘一百，應怎樣分組？","先按出錯步驟重排，再為兩組各寫一條可自查的問題。","把兩種錯誤分開後，你想各出一道新題，還是請同學親自解釋？"],
      en:["One percentage has the wrong denominator and another misses a conversion. File them together?","Group by the step that failed. Write a separate self-check for each group.","After separating the errors, would you write two new problems or ask classmates to explain them?"],
    },
    hobby:{
      tc:["桌遊記分表經常對不上，怎樣幫新玩家找回漏計的分數？","按回合分開獎勵和基本分，和他重算第一個出現差距的回合。","同學懂得自行找錯後，你還想把其他人的例子一起整理成練習嗎？"],
      en:["How could a new player recover missing points on a game sheet?","Separate bonus and base points by round. Recount the first round where your totals diverge together.","Once a friend can catch their own errors, would you enjoy turning more examples into practice?"],
    },
    search:{
      tc:["統計助理試題出現多個空格，怎樣向同伴說明哪些可填零？","用模擬問卷標出沒回答、不適用和確實為零三種狀態，請同伴按圖例再分一次。","若同伴不同意填零，你最想一起翻查哪一項紀錄？"],
      en:["When can a statistics assistant treat a blank as zero?","In a mock survey, label no answer, inapplicable and measured zero. Ask a partner to sort another row using your key.","If a colleague disagrees with entering zero, which record would you review together?"],
    },
    work:{
      tc:["兩位同事處理相同缺漏卻用不同代碼，如何幫大家統一？","各挑一筆匿名例子對照定義，合寫一個邊界案例，再分開試編。","兩人用回同一代碼後，想多留一個反例，還是陪下一位同事試編一次？"],
      en:["Two colleagues code the same missing response differently. How could they agree?","Compare anonymous examples with the definitions. Write one borderline case together and code it separately.","Once coding agrees, would you save a counterexample or coach the next person through a case?"],
    },
  },
  CIE: {
    role:41,
    study:{
      tc:["售票量最高的時段一定最多人輪候嗎？","按相同時段並排到達、完成和未處理數目，用上一段的餘數核對下一段。","如果售票和排隊的高峰不重疊，你想在櫃位多記下甚麼？"],
      en:["Is the highest sales period also the longest queue?","Align arrivals, completions and pending requests in equal intervals. Carry the previous balance into the next one.","If the two peaks do not overlap, what else would you record at the counter?"],
    },
    hobby:{
      tc:["社團音樂會開場前很擠，派票桌要提早多久開始？","按上次入場紀錄畫出每十分鐘到場人數，試把一名義工的當值時間前移。","若資料顯示毋須增聘人手，解釋怎樣重排現有人手也一樣有趣嗎？"],
      en:["How early should the club concert’s ticket desk open?","Plot arrivals in ten-minute blocks from the last event. Try moving one volunteer’s shift earlier on paper.","If the data rules out extra hires, would explaining a different rota still appeal?"],
    },
    search:{
      tc:["管理分析面試問人手調配，如何展示建議的代價？","交兩張模擬班表，標出加開櫃位後哪個時段少了人，以及打算追蹤甚麼。","哪一個原本有人負責的崗位，最值得帶入面試討論調走人手的代價？"],
      en:["How could an analyst interview show the cost of reallocating staff?","Submit two mock rotas. Highlight where opening a window removes cover and what you would monitor there.","Which duty would you highlight to explain the cost of moving staff away?"],
    },
    work:{
      tc:["加開售票櫃位後輪候時間短了，退款卻積壓，這算改善嗎？","同時比較兩邊的未完成數和等候時間，再提一個只在高峰調動的版本。","若退款和購票只能先改善一邊，想用哪一筆等待紀錄開會討論？"],
      en:["Ticket waits fell but refunds piled up. Did service improve?","Compare outstanding cases and waits at both desks. Propose a version that switches staff only during the peak.","If only one queue can improve first, which waiting record would you bring to the meeting?"],
    },
  },
  CAR: {
    role:809,
    study:{
      tc:["明明順着頁碼排版，摺成小冊後次序卻亂了？","不看範例先摺一張八頁紙樣，逐頁寫號再拆開，核對同一面的頁碼。","把小冊拆開後，你想記住頁碼規律，還是再摺一次空白紙樣？"],
      en:["Why does a booklet printed in reading order come out scrambled?","Fold a blank eight-page dummy without a guide. Number it, unfold it and check which pages share a side.","After unfolding the booklet, would you map the page order or fold another blank copy?"],
    },
    hobby:{
      tc:["旅行相簿最喜歡的一張全景跨過書脊，人像會否被吃掉？","把縮圖貼在試裝本，試兩種內邊距，翻到中間看哪一版保留完整人像。","相簿如果只做電子版，少了翻頁和裝訂，還想花同樣時間排相嗎？"],
      en:["Will a panorama lose a face in the spine of a travel album?","Paste thumbnails into a dummy with two gutter widths. Open the middle spread and compare which keeps the face intact.","Would you spend as long sequencing an album if it stayed digital and there were no pages to bind?"],
    },
    search:{
      tc:["裝訂試工怎樣證明能在正式加工前發現倒頁？","帶一本刻意放反一頁的樣書，示範按頁碼和圖案方向檢查，標出第一次出錯的位置。","想讓考官看見哪個摺痕或記號，證明你在裝訂前已發現倒頁？"],
      en:["How could a binding trial show you catch an inverted page early?","Bring a dummy with one reversed leaf. Demonstrate checks for page order and image direction and flag the first mismatch.","Which fold or mark could show the examiner how you caught the upside-down page?"],
    },
    work:{
      tc:["樣書封面換厚紙後打開不平，內頁位置還合適嗎？","做一份同厚度的白樣，量度打開後可見範圍，把靠近書脊的圖說標給排版員。","把書攤平後，你較在意翻頁手感，還是文字和書脊的距離？"],
      en:["A thicker cover stops the proof opening flat. Is the inside layout still readable?","Make a blank dummy at the new thickness. Measure the visible area and flag captions near the spine for layout.","With the book open, do you notice the page turn or the spacing near the spine first?"],
    },
  },
  CAI: {
    role:644,
    study:{
      tc:["逐字稿和摘要看來一樣，少了「可能」有甚麼影響？","蓋上原文重寫一次結論，再圈出原句中表示程度或限制的詞。","補回「可能」後，你還想找哪一個改變語氣的小字？"],
      en:["What changes when “might” vanishes from a summary?","Reconstruct the claim with the transcript closed. Check which words in the original limited its certainty or scope.","After restoring ‘possibly’, which other small word would you check for a change of tone?"],
    },
    hobby:{
      tc:["剪校友訪問成小誌，兩段精彩對白其實相隔十年？","按錄音段落編號和事件年份各排一次，試加一個轉折標題讓朋友判讀。","找到一句被剪漏的關鍵說話後，較想重聽整段，還是重新編排故事？"],
      en:["Did two adjacent lines in an alumni zine happen a decade apart?","Sort by recording order and event year. Add a transition heading and ask a friend to reconstruct the sequence.","When you find a missing line that changes the meaning, would you replay the interview or recut the story?"],
    },
    search:{
      tc:["校對職位試稿如何展示自己懂得分辨錯字和事實疑問？","在自寫的短稿分色標記可直接修正的字和待核實的資料，為後者附來源位置。","面試時你會挑哪一個不能擅自改的詞，示範怎樣向作者查問？"],
      en:["How could a proofreading sample distinguish a typo from a factual query?","Colour-code direct corrections and details requiring confirmation in your own text. Add a source location for each query.","Which word would you leave in place to show how you would query the writer?"],
    },
    work:{
      tc:["排版後引文中的數字與標題不符，應跟哪一個版本？","由標題追到定稿和錄音時間碼，並列兩個數字交編輯確認，再覆核最後輸出。","查清數字後，你想再讀一次標題，還是追看數字在哪一稿改錯？"],
      en:["A headline and quotation disagree after layout. Which version should stand?","Trace both numbers to approved copy and audio timecodes. Ask the editor to confirm, then check the final output.","After confirming the figure, would you reread the headline or trace the draft where it changed?"],
    },
  },
  CAS: {
    role:389,
    study:{
      tc:["把步驟背熟了，遇上「拌至均勻」卻不知道何時停？","先畫出前後兩格，再對照示範，把改變判斷的外觀線索寫到圖旁。","哪一張近照最能幫你下次不用看食譜也知道何時停？"],
      en:["Can you recite the steps but miss what “evenly mixed” looks like?","Sketch before and after from memory. Compare with a demonstration and label the visual cue that changes the decision.","Which close-up would help you know when to stop next time without the recipe?"],
    },
    hobby:{
      tc:["把食譜做成拼圖送朋友，哪兩格最易放錯次序？","請朋友不看文字排一次，替常被對調的兩格加一個前後對照，再請他重排。","朋友第一次照圖便做到，還想畫下一頁，還是坐在旁邊陪另一人試？"],
      en:["Which two picture-recipe cards will a friend put in the wrong order?","Try a wordless sort. Add a before-and-after cue to the swapped pair and invite another attempt.","When a friend succeeds from the pictures alone, would you draw another page or coach someone in person?"],
    },
    search:{
      tc:["技術寫作職位要求簡明，如何證明刪字後仍易操作？","帶一頁自製圖解和同伴試用時的停頓紀錄，指出哪一行文字最後要加回。","讓人照精簡版操作時，哪一次停頓最令你想把字加回去？"],
      en:["How could a technical writer show that shorter instructions still work?","Show a one-page illustrated guide and a log of a peer’s pauses. Explain one line you needed to restore.","As someone follows the shorter guide, which pause makes you want to restore a word?"],
    },
    work:{
      tc:["說明書寫「如下圖」，手機卻把圖片推到下一屏，如何讓新手跟上？","替圖和步驟加相同編號，請首次閱讀的人在窄屏指出下一個動作。","改好圖文位置後，還想看新手單手拿手機時怎樣跟着做嗎？"],
      en:["A phone moves the diagram beyond “see below”. What could guide a beginner?","Give the diagram and step a matching number. Ask a first-time reader to find the next action on a narrow screen.","With text and image together, would you still watch a beginner follow along one-handed?"],
    },
  },
  CAE: {
    role:639,
    study:{
      tc:["標題、圖說和欄目名看來同樣重要，讀者第一眼該看哪裏？","先把文字內容遮住，只按大小重畫層次，再翻看題目要求調整。","把三個標題各遮住一次，少了哪一個最影響你讀下去？"],
      en:["Does every line on the cover look equally important?","Mask the words and sketch the hierarchy from size alone. Check it against the brief and adjust the reading order.","Cover each heading in turn. Which missing one most changes how you read on?"],
    },
    hobby:{
      tc:["為社團小誌選封面，會員喜歡大相片還是先見文章標題？","把來稿編號固定，試排圖像主導和文字主導兩版，請朋友說最先想讀哪篇。","編輯挑了次選封面，會想知道他怎樣讀版面，還是再推介原來的排法？"],
      en:["Should a club zine lead with a photo or a headline?","Use the same article numbers in an image-led and a text-led cover. Ask friends which story they would open first.","If the editor picks your second choice, would you ask how they read it or pitch the first layout again?"],
    },
    search:{
      tc:["排版面試要展示處理長標題，怎樣解釋沒有一味縮字？","帶一張原稿、兩種斷行和實際尺寸的印樣，讓評審比較第一眼讀到的詞。","若要保留原來字級，哪個斷行位置最值得向面試官解釋？"],
      en:["How could a layout interview show your solution to a long headline?","Bring the manuscript, two line breaks and a true-size proof. Ask which words stand out first in each version.","If type size stays fixed, which line break would you defend in an interview?"],
    },
    work:{
      tc:["付印前新增一篇文章，編輯希望全部封面標題不變，還有甚麼選擇？","先對稿件優先次序，提出移到封底或目錄加圖兩版，標明各需改幾頁。","為了保留封面標題，你想試排目錄，還是向編輯爭取改一句？"],
      en:["An article arrives late and every cover line must stay. What could you pitch?","Check editorial priorities. Mock up a back-cover mention and an illustrated contents entry, noting pages affected.","To keep the cover titles, would you redesign the contents or negotiate one change?"],
    },
  },
  CSR: {
    role:362,
    study:{
      tc:["配件清單和安裝圖使用不同名稱，哪件才是固定座？","先按圖替每件配件寫一個動作用語，再翻查清單，連起名稱和用途。","名稱統一後，你較想配對每件實物，還是請同學試着看圖找出來？"],
      en:["Which part is the mount if the inventory and diagram use different names?","Write an action for each pictured part before checking the inventory. Connect each name to its use.","Once names agree, would you match each part yourself or watch a classmate use the diagram?"],
    },
    hobby:{
      tc:["攝影會新會員取走腳架才發現欠了快拆板，借出時可以試甚麼？","把組件輪廓印在借用卡上，和會員逐件配對，在櫃枱試裝空架。","借用人已經懂得裝好腳架，點清配件和核對歸還時間還會吸引你嗎？"],
      en:["A new photo club member leaves without the quick-release plate. How could checkout help?","Print part outlines on a loan card. Match the pieces together and try assembling the empty tripod at the desk.","If the borrower can set up the tripod alone, would checking parts and return dates still be satisfying?"],
    },
    search:{
      tc:["圖書館助理面試要示範借出器材，怎樣兼顧紀錄和使用者？","帶一張模擬借用卡，讀出套裝編號，邀請對方按圖找配件，最後核對歸還日期。","借用者趕時間時，你仍想保留哪個讓他親自確認的步驟？"],
      en:["Can a library assistant audition cover both the register and the borrower?","Use a mock slip. Call out the kit ID, invite the borrower to locate pictured parts and confirm the due date.","If the borrower is in a rush, which check would you still ask them to do themselves?"],
    },
    work:{
      tc:["歸還套裝多了一條線，下一位借用者又在等，能直接收進袋嗎？","核對線材標記和兩套借用紀錄，先向輪候者說明進度，再把已核實的套裝交出。","處理多出來的線時，你最想先核對哪個細節，再向等候的人交代？"],
      en:["An extra lead comes back with a kit and someone is waiting. Bag it immediately?","Match the label against both loan records. Update the waiting borrower and release the verified set.","With an extra cable in the kit, what would you check before updating the waiting borrower?"],
    },
  },
  CSI: {
    role:361,
    study:{
      tc:["借書流程寫「已通知」，是否代表讀者已經取書？","先按時間排好歸還、上架、通知和領取四張卡，指明哪一張才算完成。","把通知和取書分開後，哪一個日期最值得先問讀者？"],
      en:["Does an availability notice mean a book was collected?","Order the return, shelving, notice and pickup cards from memory. Identify the event that actually closes the request.","Once notice and pickup are separate, which date would you ask the reader about?"],
    },
    hobby:{
      tc:["交換書會有人等了兩星期，書卻一直擺在枱上？","用書號核對預約卡和通知時間，請朋友試讀領取地點，找出容易混淆的字眼。","讀者已領到書，還想查看其他預約是否卡在同一個環節嗎？"],
      en:["A swap book sits on the table while someone waits two weeks. Why?","Match the book ID to the request and notice time. Ask a friend to read the collection point and flag ambiguous wording.","Once a reader has the book, would you look for the same delay in other requests?"],
    },
    search:{
      tc:["圖書館職位面試，怎樣回應「明明有書，為甚麼還要等」？","用虛構借閱紀錄畫出跨館運送時間，示範怎樣分開已確認和待回覆的部分。","若讀者只想知道可取書的時間，你最想把哪項程序說得更清楚？"],
      en:["How would you answer a library interview complaint about waiting for an available book?","Map a transfer with fictional records. Explain what is confirmed and which update you are still awaiting.","If the reader just wants a date, which part of the queue would you clarify?"],
    },
    work:{
      tc:["同一分館的預約經常逾期未取，是通知太遲還是取書時段不便？","先核對上架至發信的間距，再邀請讀者自願指出取書困難，分開處理。","若改通知時間仍無改善，你最想聽未取書的人說甚麼？"],
      en:["Why do holds at one branch keep expiring?","Check the lag between shelving and notification. Separately invite readers to describe any difficulty with collection hours.","If earlier notices change nothing, what would you want to hear from readers who missed pickup?"],
    },
  },
  CSA: {
    role:550,
    study:{
      tc:["流程圖寫先取籌再登記，同學為何直接排錯隊？","先憑記憶畫出兩個櫃位各自拿到的物件，再核對指示，替取籌一步加上圖示。","走到取籌機前，哪個視覺線索最能令你明白第一步？"],
      en:["Why do classmates queue before collecting a ticket?","Sketch what each desk gives out from memory. Check the instructions and add a ticket symbol at the first decision.","Approaching the ticket machine, which visual clue makes the first step clear?"],
    },
    hobby:{
      tc:["替同人展做摺頁地圖，打開第一摺時看得到入口嗎？","請未到過場地的朋友只打開一摺，指出售票和驗票的位置，再調整圖示。","如果來賓都知道去哪裏，設計一套更易讀的場地指示仍有吸引力嗎？"],
      en:["Does a folded convention map reveal the entrance on the first fold?","Let a new visitor open one panel and point to sales and admission. Reposition whichever symbol they miss.","If visitors already know the way, how interested would you be in redesigning the venue signs?"],
    },
    search:{
      tc:["應徵場地帶位員，如何向看不懂座位編號的訪客指路？","用模擬門票和座位圖，從入口開始畫三個地標，請對方指出下一個轉彎。","若訪客聽不懂座位編號，你想先畫路線，還是陪他走到第一個轉角？"],
      en:["How could an usher guide someone puzzled by seat numbers?","Use a mock ticket and seating chart. Sketch three landmarks from the entrance and ask the visitor to point out the next turn.","If seat numbers confuse a guest, would you sketch the route or walk to the first turn with them?"],
    },
    work:{
      tc:["散場後有人跟着入場箭嘴走回大堂，哪個提示應先換？","跟同事從座位走到第一個分岔，改用出口地標和方向圖，再請另一人試走。","換過箭嘴後，你想站在出口數人流，還是跟訪客走一次？"],
      en:["Visitors follow entry arrows after the show. Which cue needs replacing first?","Walk from a seat to the first fork. Use an exit landmark and direction symbol, then invite a fresh walkthrough.","After the arrow changes, would you count people at the exit or walk the route with a visitor?"],
    },
  },
  CSE: {
    role:550,
    study:{
      tc:["班表每格都有名字，為何同一時間仍有崗位空置？","先按人名重排，再按時段核對，找出同一個人被安排到兩處的時刻。","發現同學同時守兩個崗位後，想重排整張表，還是先聽他的選擇？"],
      en:["Every shift has a name. Why is one station still empty?","Sort the rota by person and then check times. Locate the first overlap that puts one helper in two places.","Once you spot a double booking, would you redo the rota or ask the person what they prefer?"],
    },
    hobby:{
      tc:["戲劇社的朋友只能遲半小時到，整晚都要另找人嗎？","把迎賓和場內協助分段，先問他能接哪一段，再向其他人提出明確的替更時間。","找到替更之後，跟原來當值的人商量下次安排，對你還有多重要？"],
      en:["A drama volunteer will be half an hour late. Replace the whole shift?","Split arrival and auditorium duties. Confirm the block they can take, then request cover for the exact gap.","Once a gap is filled, how important is it to discuss the next rota with the original volunteer?"],
    },
    search:{
      tc:["帶位員面試要處理臨時缺席，怎樣證明會跟進到有人接手？","用一份模擬更表，示範聯絡候補、確認入口編號和向領班報到的次序。","替更的人說「可以」之後，哪句追問最能讓面試官知道你會跟進？"],
      en:["How could an usher applicant show that a last-minute absence is covered?","Use a mock rota. Rehearse contacting a reserve, confirming an entrance number and reporting to the lead in sequence.","After a volunteer says yes, which question would show the interviewer how you follow through?"],
    },
    work:{
      tc:["替更已在群組答應，現場卻有兩人守同一入口，哪一項未確認？","逐一對照當值表的時間和門號，請兩人覆述新位置，再通知領班更新。","兩人到達同一入口，你想親自帶一人去補位，還是重發清楚的班表？"],
      en:["Two substitutes arrive at the same door after confirming online. What was missed?","Check times and door numbers on the rota. Have both repeat the new positions and send the correction to the lead.","With two people at one entrance, would you guide one to the gap or issue a clearer rota?"],
    },
  },
  CER: {
    role:622,
    study:{
      tc:["地圖顯示只要五分鐘，時間表卻趕不上，漏了甚麼？","把步行、等候和簽收分成三段，按一張模擬送貨單倒推最遲出發時間。","親身走完路線後，你想在時間表多加哪一段等候？"],
      en:["The map says five minutes. Why is the delivery late?","Split walking, waiting and sign-off. Use a mock delivery note to work backwards to the latest departure.","After walking the route, which wait would you add to the timetable?"],
    },
    hobby:{
      tc:["社團送出三箱義賣品，正門和側門哪個方便交收？","先跟接收者約好兩個測試時段，空手試走兩條路，記下找人和等候的時間。","如果路線可以自動排好，跟司機試走和協調交收，哪部分還想親自做？"],
      en:["Which entrance suits the club’s charity delivery?","Agree on two trial slots with the recipient. Walk both routes empty-handed and log time spent finding the contact and waiting.","If a system planned the route, would you still enjoy testing it or negotiating pickup times?"],
    },
    search:{
      tc:["貨運承攬面試如何展示協調多個收貨時段？","用三張模擬貨單排一條時間線，把需要對方回覆的轉運點標出，示範一次改期通話。","面試官把一個收貨時段提早，你會先跟誰重新確認路線？"],
      en:["How could a freight applicant demonstrate coordination across delivery slots?","Place three mock consignments on a timeline. Flag a transfer needing confirmation and role-play rescheduling it.","If one delivery slot moves earlier, whose route would you reconfirm first?"],
    },
    work:{
      tc:["收貨人提早關門，司機仍拿着舊路線，怎樣確認改動可行？","先把新時限和停留時間放回行程，請司機與收貨人各自確認同一版本。","收到新路線確認後，你想跟車試走，還是聯絡下一站協調時間？"],
      en:["The receiver closes earlier and the driver has the old route. Will the revision work?","Rebuild the schedule with the new cutoff and dwell time. Have both parties confirm the same revision.","Once the route is confirmed, would you ride along or coordinate the next delivery?"],
    },
  },
  CEI: {
    role:146,
    study:{
      tc:["同一項支出在報價和預算各出現一次，是否重複計算？","先列出每筆所屬項目、數量和單位，沿總額公式找出真正加進去的行。","確認沒有重複計算後，你會想怎樣標示兩筆紀錄的關係？"],
      en:["Is a cost duplicated if it appears in a quotation and a budget?","List item, quantity and unit for each entry. Trace the total to identify which rows are actually counted.","Once you rule out a duplicate, how would you show the link between the entries?"],
    },
    hobby:{
      tc:["桌遊會想把預算留給新遊戲，哪一筆場租最值得查？","把上次實到人數填進兩款價目表，找出需要多幾人參加才值得包場。","即使預算足夠，還想追查哪一筆開支可以換來更好的體驗嗎？"],
      en:["Which room cost could free up money for a club game?","Apply two tariffs to the last turnout. Find how many more people would make a private booking worthwhile.","If the budget already balances, would you still look for a saving to improve the experience?"],
    },
    search:{
      tc:["預算分析面試要提削減方案，怎樣交代沒有選的那一項？","交一頁模擬比較，並列每項節省額、受影響的人數和還待查證的費用。","若評審偏好另一方案，你想拿哪一筆支出來比較兩者的代價？"],
      en:["Can a budget applicant explain the cut they rejected?","Show a one-page mock comparison with savings, people affected and a charge still needing verification for each option.","If the panel prefers the other plan, which expense would you use to compare the trade-offs?"],
    },
    work:{
      tc:["會議通過節流後，實際帳目卻沒有下降，查哪一筆差異？","沿核准項目追到發票，分開單價、數量和入帳月份的影響，向小組說明。","找到差額後，想再追查付款日期，還是向會議提出下一項調整？"],
      en:["Why did spending stay level after a saving was approved?","Trace one approved line to its invoice. Explain separately how unit price, quantity and posting month affected the result.","After finding the gap, would you trace payment dates or propose a change at the next meeting?"],
    },
  },
  CEA: {
    role:142,
    study:{
      tc:["進度表每項都快完成，為何上架仍會遲？","把交相、修圖和核准按依賴次序連起，遮住日期，先推算最早可發布的一天。","把「快完成」改成具體日期後，你最想追問哪張圖片還等誰確認？"],
      en:["How can a nearly complete chart still hide a launch delay?","Link photo delivery, editing and approval in dependency order. Hide the dates and work out the earliest release.","After replacing ‘nearly done’ with dates, which image approval would you follow up?"],
    },
    hobby:{
      tc:["同好會製作紀念貼紙，組員看不懂試稿和定稿的分別？","用一張樣圖試兩種狀態印章，請組員指出哪一款已可印刷，按誤解改字。","團隊只需要準確日期，替進度加上圖像仍是你想主動多做的一步嗎？"],
      en:["Can club members tell a sticker draft from approved art?","Try two status stamps on a sample. Ask which version is ready to print and revise any ambiguous wording.","If the team needs only accurate dates, would you still want to illustrate the milestones?"],
    },
    search:{
      tc:["網店營運面試怎樣展示自己能協調設計和出貨？","做一頁模擬上架日曆，替每個里程碑配一張縮圖和一個確認人，演示延遲改版。","若改圖令出貨延遲，你最想展示哪次協調讓兩邊重新接上？"],
      en:["How could an online shop applicant show coordination from design to dispatch?","Make a mock launch calendar with a thumbnail and approver per milestone. Demonstrate one delayed revision.","If an image change delays dispatch, which conversation shows how you got both teams back in sync?"],
    },
    work:{
      tc:["新海報已排期，商品頁仍是舊照片，應先聯絡誰？","用商品編號把海報、頁面和核准圖並排，請兩位負責人確認換圖次序和時間。","若無法同時更新，你會想調動海報時間，還是先協助更換照片？"],
      en:["A new poster is scheduled but the listing still shows the old photo. Who needs to know?","Match poster, listing and approved image by item ID. Confirm the order and timing of swaps with both owners.","If the updates cannot coincide, would you move the poster date or help replace the photo?"],
    },
  },
  CES: {
    role:618,
    study:{
      tc:["名單上有空位，新生卻不能參加，是否漏了資格或時間限制？","先為每個場次加上對象和截止時間，替一個模擬個案排除不合用的選項。","看見空位仍不能報名，你會想改哪一格，讓新生自己看懂原因？"],
      en:["Why might a listed vacancy be unavailable to a newcomer?","Add audience and cutoff times to each session. Work through one fictional case and cross out unsuitable options.","With an empty place still unavailable, which field would you change to show newcomers why?"],
    },
    hobby:{
      tc:["社團迎新有兩組人想換場，先問誰才不會有人落單？","把可出席時段和想同行的人分兩欄，先確認有交集的一對再邀請交換。","新人的時間跟原定場次不合，為一個人重排整張表會令你有甚麼感受？"],
      en:["Two groups want to swap welcome sessions. Could someone be left out?","List availability and preferred companions separately. Confirm an overlapping pair before inviting a swap.","How would you feel about reworking a full timetable to include one newcomer?"],
    },
    search:{
      tc:["人力資源助理面試問如何處理入職撞期，會怎樣說明選擇？","用模擬課表標出必修和可改期環節，向新人介紹兩個可行安排，請他覆述。","面試時，你想怎樣讓兩位新人都知道還有甚麼入職選擇？"],
      en:["How could an HR assistant applicant explain an induction clash?","Mark fixed and movable sessions on a mock timetable. Offer two feasible options and invite the newcomer to repeat their choice.","How would you show an interviewer that both starters knew their remaining options?"],
    },
    work:{
      tc:["培訓場次臨時改了，主管收到電郵，新人卻按舊時間到場，漏了哪一步？","核對收件名單和確認紀錄，安排補場，請新人直接確認新日期和地點。","新人終於到達正確場次後，你還想追查哪一封通知沒有送達嗎？"],
      en:["The manager saw a change but a new hire came at the old time. Where did the notice stop?","Check recipients and confirmations. Arrange a catch-up and ask the new hire to confirm the date and place directly.","Once the newcomer gets to the right session, would you still trace which message failed?"],
    },
  },
};
