// One original, bilingual rehearsal and question per ordered code.
// The role is fictional. A character's actions are examples to try.
type Scene = {style: string; question: string};
function scene(tc: string, en: string, questionTc: string, questionEn: string) {
  return {tc:{style:tc,question:questionTc},en:{style:en,question:questionEn}};
}
export const activities: Readonly<Record<string, {tc:Scene; en:Scene}>> = {
  RAC: scene(
    "先用同一個杯模試做兩款杯沿，疊起來看看，再量度哪裏要修整。", "Use one mould for two rim designs. Stack the cups and measure the edge that needs trimming.",
    "你最想改杯子的手感、圖案還是疊放方式？", "Would you work on the feel, the pattern or the way the cups stack?"),
  RAE: scene(
    "用同一枚印章在紙袋上試印兩種排列，帶樣本讓店主選擇。", "Stamp two arrangements on paper bags and bring both samples to a shopkeeper.",
    "你會怎樣令店主一眼認出自己的小店？", "How would you make the shop recognisable from a single print?"),
  RAI: scene(
    "保留摺法，只換紙張。把兩隻鶴放在窗邊，觀察哪對翅膀先垂下。", "Keep the folds identical and vary the paper. Watch which crane’s wings droop first by the window.",
    "如果再摺一次，你想驗證哪個猜想？", "Which hunch would you test with the next fold?"),
  RAS: scene(
    "先在碎布上慢慢示範一針，讓朋友選線色，再接手縫下一段。", "Show one stitch slowly on a scrap. Invite a friend to choose a thread colour and take over the seam.",
    "朋友自己完成哪一步會令你最開心？", "Which step would you most enjoy seeing your friend do alone?"),
  RCA: scene(
    "先在方格紙排好海岸線，逐行試放拼磚，最後才固定顏色最搶眼的一塊。", "Map the shoreline on a grid. Lay out each row before fixing the brightest tile in place.",
    "只移動三塊磚，你會怎樣表達海面的倒影？", "How would you suggest a reflection by moving just three tiles?"),
  RCE: scene(
    "逐支咪高峰編號和試聲，請台前隊員回報音量，再決定何時綵排。", "Number and test the microphones. Ask someone in the front row about the volume before calling rehearsal.",
    "你會用甚麼訊號通知全隊可以開始？", "What signal would tell your crew it is time to start?"),
  RCI: scene(
    "按訊號經過的次序檢查收音機，每次只改一個接點，重試後記下變化。", "Follow the signal through a radio kit. Change one connection at a time and log what you hear on each retest.",
    "怎樣確認雜音真的來自那個接點？", "How could you check whether that connection caused the crackle?"),
  RCS: scene(
    "沿着工作枱擺放常用工具，讓新隊員試找一次，按他停下來的位置補上標籤。", "Set out the tools along a bench. Watch a newcomer look for one and add a label where they hesitate.",
    "哪一件工具最值得加上圖示？", "Which tool would benefit most from a picture label?"),
  REA: scene(
    "先砌出能擺動的鯨尾，讓隊員試推花車，再一起選出最有動感的外形。", "Build a moving whale tail first. Let the crew push the float and agree on the most lively silhouette.",
    "遠處的觀眾會先看見花車哪一部分？", "Which part of the float would a distant spectator notice first?"),
  REC: scene(
    "先搭好攤位，親自走一遍開檔流程，再按工序分配人手和時間。", "Set up the stall and walk through opening it. Use the sequence to assign roles and start times.",
    "假如少了一位幫手，哪項工序可以調動？", "If one helper is away, which task could you move?"),
  REI: scene(
    "帶隊試走路線，記下斜坡和休息點，再用沿途觀察解釋你的建議。", "Walk the route with a small group. Mark slopes and rest stops, then use your observations to recommend a path.",
    "哪一項實地發現會令你改選另一條路？", "What finding on the walk might change your recommendation?"),
  RES: scene(
    "先在單車旁示範簡單檢查，邀請義工各帶一位新手試做，最後交換心得。", "Demonstrate a simple bike check. Pair volunteers with beginners for a turn, then compare what helped.",
    "第一次到維修站的人最想有人陪着做甚麼？", "What might a first-time visitor want company with at the bike stand?"),
  RIA: scene(
    "一手扶着燈籠，一手移動光源。先看影子怎樣變，再挑一個角度營造夜景。", "Hold the lantern still and move the light. Look for changes in the shadow before choosing an angle for the night scene.",
    "哪個意外發現可以變成新圖案？", "Which unexpected shadow could become a new pattern?"),
  RIC: scene(
    "在地上貼一條直線，每次只調一個車輪，記下車子偏離直線的位置。", "Mark a straight track with tape. Adjust one wheel at a time and log where the car veers off course.",
    "怎樣知道小車偶然走直，還是真的調好了？", "How would you tell a lucky straight run from a lasting fix?"),
  RIE: scene(
    "用兩種方法搭同一個攤架，請隊友計時，再帶大家試用較省力的做法。", "Build the same stand two ways. Ask a teammate to time both and lead a trial of the easier method.",
    "除了速度，還有甚麼理由值得團隊轉換做法？", "Apart from speed, what would persuade your team to switch?"),
  RIS: scene(
    "跟新隊員輪流用兩款球投籃，觀察握法，再問對方哪一款較有信心掌握。", "Take turns shooting with two balls. Watch the grip, then ask the newcomer which feels easier to control.",
    "如果入球較多的球拿起來不舒服，你會怎樣選？", "What if the ball that scores more baskets feels awkward to hold?"),
  RSA: scene(
    "先做好手偶的嘴巴，請小朋友替它配音，再一起試出跟聲音合拍的動作。", "Make the puppet’s mouth first. Ask a child to give it a voice and invent a movement that fits the sound.",
    "你會留哪個部分讓小朋友自己設計？", "Which part would you leave for the child to design?"),
  RSC: scene(
    "把睡袋攤開，讓新手跟着捲一次。留意最易忘記的一步，把它畫進收拾清單。", "Lay out a sleeping bag and guide a first-timer through rolling it. Sketch the easiest step to miss on a packing list.",
    "下次露營時，哪項提示能讓朋友自己收拾好？", "Which reminder would help your friend pack independently next time?"),
  RSE: scene(
    "先敲出短節拍，讓大家模仿，等全組跟得上才邀請另一人帶領。", "Tap out a short beat for the group to copy. When everyone keeps up, invite someone else to lead.",
    "看見甚麼動作，你會決定放慢節奏？", "What would you look for before deciding to slow the beat?"),
  RSI: scene(
    "先和同伴在岸上練習划槳，輪流試用口令和拍手，看看哪種提示最易跟隨。", "Practise paddle strokes together on shore. Try a spoken count and a handclap to see which cue is easier to follow.",
    "你怎樣察覺同伴開始跟上節奏？", "How would you notice your partner finding the rhythm?"),

  IAC: scene(
    "重聽同一段鳥鳴，為長短音各畫記號。隔天照着記號哼唱，核對有沒有漏音。", "Replay a bird call and draw symbols for long and short notes. Hum from the marks tomorrow and check for gaps.",
    "哪個符號最能幫你認出這隻鳥？", "Which mark would help you recognise this bird again?"),
  IAE: scene(
    "找出傳說最早的記載，把兩個版本的差異寫成開場白，向監製試講。", "Trace a legend to its earliest account. Turn a difference between versions into an opening line and pitch it aloud.",
    "哪個疑點最能令聽眾想追聽下去？", "Which loose end would keep a listener tuned in?"),
  IAR: scene(
    "放大觀察壁虎腳掌，畫兩種受啟發的紋理，再用泥膠壓出鞋底模型。", "Inspect a close-up of a gecko’s foot, sketch two textures it inspires and press them into model soles.",
    "哪一種紋理值得做下一次測試？", "Which texture deserves another test?"),
  IAS: scene(
    "用舊照片找出街角的地標，對照今天的地圖，請新街坊沿着你畫的路線試走。", "Locate a landmark in an old photo, match it to today’s map and invite a new neighbour to try your illustrated route.",
    "哪個街角的故事能令新街坊產生親切感？", "Which street corner has a story that might make a newcomer feel at home?"),
  ICA: scene(
    "從招牌和碼頭的位置推斷年代，列明每張相片的線索，再用透明紙描出海岸線。", "Date photos by signs and piers. Catalogue each clue, then trace the shoreline on transparent sheets.",
    "哪一張相片最可能改變你畫的時間線？", "Which photograph could change your timeline?"),
  ICE: scene(
    "把印刷費拆成數量、紙張和單價，核對上次訂單，再向組員提出一項節省方法。", "Break printing costs down by quantity, paper and unit price. Check the previous bill before proposing one saving.",
    "哪兩項數字最能支持你的提議？", "Which two figures make the strongest case for your suggestion?"),
  ICR: scene(
    "把怪聲出現的時間和維修紀錄對照，圈出可疑的齒輪，再用模型重現聲音。", "Match the timing of a rattle to the repair log. Mark the likely gear and try to reproduce the sound on a model.",
    "若模型沒有發出怪聲，你會查哪條線索？", "If the model stays quiet, which clue would you follow next?"),
  ICS: scene(
    "先排除時間不符的登記，核對樂器盒特徵，再向失主確認一個獨有細節。", "Rule out entries with conflicting times. Compare instrument cases and ask the owner to confirm one distinctive detail.",
    "哪條問題既能核實物件又不會透露答案？", "What could you ask to verify the item without giving the answer away?"),
  IEA: scene(
    "留意參觀者在哪裏停步，找出常被忽略的展品，說服策展人把它變成開場謎題。", "Observe where visitors pause. Pick an overlooked object and persuade the curator to turn it into the opening puzzle.",
    "甚麼線索會令人回頭再看一次？", "Which clue would make visitors take a second look?"),
  IEC: scene(
    "先問清楚場地限制，比較交通和租金，再用一頁預算表向小組推薦選址。", "Investigate venue limits and compare travel with rent. Make a case for one location with a one-page budget.",
    "哪項額外開支會令你改變選擇？", "Which extra cost could change your choice?"),
  IER: scene(
    "追蹤人龍在哪裏停滯，向攤主提出改道，先移動一張枱再觀察人流。", "Trace where the queue stalls. Ask stallholders to try a new route and move one table to observe the change.",
    "你會在哪裏站着看，才知道改動有沒有效？", "Where would you stand to judge whether the change worked?"),
  IES: scene(
    "聽聽離會者的經歷，找出共通困難，爭取幹事支持，再邀請新會員選擇同行伙伴。", "Look for a shared obstacle in former members’ stories. Win committee support and let newcomers choose a buddy.",
    "你會怎樣知道結伴安排真的幫到新會員？", "How would you find out if the buddy arrangement helped newcomers?"),
  IRA: scene(
    "比較紙帆在不同角度的轉動，用竹枝搭個小支架，再調整帆形讓轉動更有節奏。", "Compare how paper sails turn at different angles. Build a stand from sticks and shape the sails for a rhythmic motion.",
    "風變弱時，你希望雕塑怎樣動？", "How would you like the sculpture to move in a light breeze?"),
  IRC: scene(
    "先預測哪種摺法承重較多，用相同紙張搭橋，再逐個放上砝碼記錄結果。", "Predict which fold will bear more weight. Build bridges from identical paper and log the load one weight at a time.",
    "結果和預測不同時，你最想重做哪一步？", "If the result surprises you, which step would you repeat?"),
  IRE: scene(
    "找出花盆漏水的時段，做一個有刻度的接水杯，帶着前後紀錄向學會示範。", "Find out when water drains away. Make a marked collecting cup and show the garden club a before-and-after reading.",
    "哪項讀數最能令大家願意試新方法？", "Which reading might convince the club to try a change?"),
  IRS: scene(
    "先觀察朋友握拉鏈的動作，用繩圈試出合適長度，再讓對方親手選擇。", "Watch how a friend grips a zip. Make loops of different lengths and let your friend decide which is comfortable.",
    "除了拉得動，還有甚麼細節要問用家？", "Beyond getting the zip to move, what would you ask the person using it?"),
  ISA: scene(
    "研究光線照到球面的角度，請小朋友預測月形，再用影戲揭曉答案。", "Explore how light falls on a ball. Invite children to predict the Moon’s shape and reveal it in a shadow play.",
    "哪一幕最能回應小朋友的疑問？", "Which scene would best answer a child’s question?"),
  ISC: scene(
    "比較繁忙和清靜時段的車程，問新生最怕在哪裏迷路，再編一份轉車時間表。", "Compare peak and quiet journey times. Ask new students where they get lost and build a timetable with transfer points.",
    "哪一項資料可以減少新生趕車的壓力？", "Which detail could ease the rush for someone new to the route?"),
  ISE: scene(
    "追溯消息來源，讓朋友一起比對原文，再邀請他們帶領一節查證練習。", "Trace a claim to its source, compare the original with friends and invite them to lead a fact-checking exercise.",
    "哪個查證步驟最值得教別人親手試？", "Which checking step would you most like to teach through practice?"),
  ISR: scene(
    "先猜哪個滑輪組合較省力，請朋友說出想法，再讓他用模型提起同一件小物。", "Predict which pulley arrangement takes less effort. Ask a friend for an explanation and let them lift the same small object with both.",
    "朋友試過之後，會怎樣用自己的話解釋？", "How might your friend explain the result after trying it?"),

  ACE: scene(
    "先想像觀眾離場時的心情，倒過來編排節目，再向場地負責人試講整晚的構思。", "Picture the mood as the audience leaves. Plan the running order backwards and pitch the evening to the venue manager.",
    "哪兩個節目放在一起最能帶出主題？", "Which two acts would you put together to bring out the theme?"),
  ACI: scene(
    "像設計唱片封套那樣排出一組舊字款，按筆畫分類，再追尋它們出現的年代。", "Arrange old lettering like a record sleeve. Group the strokes by shape and trace when each style appeared.",
    "哪個筆畫最能讓你聯想到一個年代？", "Which stroke most evokes a particular era for you?"),
  ACR: scene(
    "先用空相框試出牆上的節奏，替每個位置編號，再按次序把照片裝好。", "Find a rhythm with empty frames on a wall. Number the positions before mounting the photos in sequence.",
    "如果只留一個空位，你會放在哪裏？", "If you left one gap, where would it go?"),
  ACS: scene(
    "構思一段由輕柔到粗糙的觸感旅程，排好材料，邀請參觀者閉眼說出感覺。", "Design a journey from soft to rough. Order the materials and invite visitors to describe them with their eyes closed.",
    "哪兩種觸感最值得放在一起比較？", "Which two textures would you invite visitors to compare?"),
  AEC: scene(
    "用風車轉動構思一場燈光變化，召集燈光組，把每次轉色記在綵排表上。", "Imagine a lighting change inspired by a pinwheel. Gather the lighting crew and log each colour cue on a rehearsal sheet.",
    "哪一次轉色最需要準確配合演員的動作？", "Which colour change most needs to match an actor’s movement?"),
  AEI: scene(
    "設計兩種揭幕魔術，帶隊分別演一次，留意觀眾在哪一刻開始向前傾。", "Create two opening tricks. Direct a run of each and watch for the moment the audience leans forward.",
    "怎樣分辨觀眾是好奇還是看不明白？", "How would you tell curiosity from confusion in your audience?"),
  AER: scene(
    "先畫出鏡頭怎樣穿過人群，向演員示意何時移動，再親手推攝影車試拍。", "Sketch a shot through a crowd. Cue the cast to move, then push the camera trolley through a trial take.",
    "鏡頭轉彎時，你想讓觀眾發現甚麼？", "What would you reveal as the camera turns the corner?"),
  AES: scene(
    "用絲帶畫出舞蹈的路線，帶領全組試跳，讓怕羞的隊員選擇入場方式。", "Trace a dance path with a ribbon. Lead the group through it and let a shy dancer choose how to enter.",
    "哪個動作能讓第一次上台的人也願意參與？", "Which movement could help a first-time performer join in?"),
  AIC: scene(
    "構思主角重返同一天的情節，核對史料，用兩條時間線記下改變和不變的事。", "Imagine a character reliving a day. Check historical sources and chart what changes and what stays on two timelines.",
    "哪個真實細節會令穿越時空的情節更可信？", "Which real detail would make the time jump feel convincing?"),
  AIE: scene(
    "從一程舊電車構思遊戲關卡，對照舊街景，向製作團隊示範玩家要作的選擇。", "Imagine a game level on an old tram. Check street photos and pitch a decision the player must make to the production team.",
    "哪個真實地點最適合成為故事的轉捩點？", "Which real place would make the best turning point in your story?"),
  AIR: scene(
    "先畫出海底街道，觀察光穿過水時的變化，再用透明物料搭建發光模型。", "Sketch an underwater street. Observe how light changes through water and build a glowing model with clear material.",
    "哪種光影最接近你想像的海底生活？", "Which lighting effect comes closest to the underwater life you pictured?"),
  AIS: scene(
    "先寫下月兔失蹤的結局，查找兔子的生活習性，再陪小朋友逐一找線索。", "Write the ending of a missing moon rabbit story first. Check rabbit habits and help children follow the clues.",
    "你會留哪個謎底給小朋友自己揭開？", "Which discovery would you leave for the children to make on their own?"),
  ARC: scene(
    "畫出布袋的輪廓，照紙樣剪出試片，再標記縫口和方向，方便複製。", "Draw a bag silhouette, cut trial pieces from the pattern and mark seam lines and directions for the next copy.",
    "哪一個記號最能避免下次裁錯？", "Which mark would prevent a cutting mistake next time?"),
  ARE: scene(
    "借隊員的動作構思圖案，印一件樣辦，讓大家試穿後投票選出最合意的版本。", "Turn a team movement into a graphic. Print a sample shirt and invite the team to try it before voting.",
    "你會讓隊員穿着樣辦做甚麼動作？", "What would you ask teammates to do while wearing the sample?"),
  ARI: scene(
    "先畫兩款交叉櫈腳，用紙條砌成小模型，再比較哪個角度最不易搖晃。", "Sketch two crossed-leg designs. Make small models from card strips and compare which angle wobbles less.",
    "哪個意外的測試結果會改變你的草圖？", "Which unexpected result would make you redraw the stool?"),
  ARS: scene(
    "用顏色標示手指的位置，試做不同粗幼的手柄，讓朋友握着示範哪裏要改。", "Use colour to mark finger positions. Make grips in different thicknesses and let your friend show where to adjust one.",
    "朋友的握法會怎樣改變你的原稿？", "How might your friend’s grip change your original sketch?"),
  ASC: scene(
    "先替舊街構思聲音導賞，請街坊挑選願意分享的片段，再按步行路線編排。", "Imagine an audio walk through an old street. Let neighbours choose the clips they wish to share and order them along the route.",
    "在哪個路口停下來聽，故事最有感染力？", "At which corner would you stop so a story has the most impact?"),
  ASE: scene(
    "為朋友的一段經歷設計合唱段落，先教身邊幾個人，再邀請全場加入。", "Turn a friend’s experience into a singalong moment. Teach a small group first and invite the audience to join them.",
    "你會用甚麼手勢讓全場知道何時加入？", "What gesture would show the whole room when to join in?"),
  ASI: scene(
    "把一段童年回憶畫成三格漫畫，請長輩說說遺漏的細節，再翻查舊街道圖。", "Draw a childhood memory in three panels. Ask an older relative which details are missing and consult a street map from the time.",
    "如果回憶和地圖有出入，你會怎樣畫？", "How would you draw a place if memory and the map disagree?"),
  ASR: scene(
    "把初來報到的心情寫成醒獅短劇，聽演員說哪一幕最有共鳴，再一起紮獅頭。", "Write a lion dance scene about being new. Ask the cast which moment feels familiar and build the lion head together.",
    "獅頭怎樣動，觀眾才會感受到緊張的心情？", "How could the lion move to help an audience feel its nerves?"),

  SAC: scene(
    "先問朋友想記住哪次進步，讓他選一種顏色代表那天的感受，再一起訂好記錄方式。", "Ask a friend which small win matters. Let them choose a colour for that feeling and agree on a way to keep track.",
    "哪一頁最值得留給往後的自己看？", "Which page would be worth keeping for your future self?"),
  SAE: scene(
    "請平日少發言的人寫下一句鼓勵說話，一起配上手勢，由你帶頭做第一遍。", "Invite someone quiet to write a few encouraging words. Invent a gesture together and lead the first round.",
    "怎樣讓不想高聲喊叫的人也參與打氣？", "How could a person who prefers to stay quiet join the cheer?"),
  SAI: scene(
    "讓小朋友自己選蠟筆畫校園，請他講解畫中的人，再問哪一刻最想有人陪伴。", "Let a child choose a crayon and draw the school. Listen to the story behind the figures and ask when company would help.",
    "你會問甚麼，讓孩子自己解釋那幅畫？", "What would you ask so the child can explain the drawing in their own words?"),
  SAR: scene(
    "陪演員試出安心的語氣，想像小狐狸的表情，再用紙剪一副合臉的面具。", "Help an actor find a comfortable voice. Imagine the fox’s expression together and cut a paper mask to fit.",
    "戴上面具後，演員想試哪種新表情？", "Which new expression might the actor try behind the mask?"),
  SCA: scene(
    "先問訪客出入時的需要，逐段核對升降機和斜道，再用容易辨認的圖案標示路線。", "Ask what the visitor needs. Check lifts and ramps section by section and mark the route with recognisable symbols.",
    "哪個轉角最需要加一幅實景小圖？", "Which turn most needs a sketch of what the visitor will see?"),
  SCE: scene(
    "請參加者說出方便的上車點，按時間整理座位需求，再邀請司機認領班次。", "Ask passengers where they can board. List the seats needed by time and invite drivers to take a shift.",
    "臨時多一位乘客時，你會先跟誰協調？", "Who would you coordinate with first if another passenger joins?"),
  SCI: scene(
    "陪新生逐頁整理表格，在容易停下來的地方加上紙夾，再比較幾次申請的難處。", "Sort forms with a new student. Clip the pages that cause hesitation and compare sticking points across applications.",
    "哪項說明改寫後最能減少來回補交文件？", "Which instruction could you rewrite to reduce repeat visits?"),
  SCR: scene(
    "問清楚每戶需要的份量，按清單核對，親手把最常用的物品放在包裹頂層。", "Ask how much each household needs. Check the list and pack everyday items where they are easiest to reach.",
    "收件人打開包裹時，你希望他先找到甚麼？", "What would you want the recipient to find first when opening the parcel?"),
  SEA: scene(
    "先問新隊員想別人怎樣稱呼自己，再帶大家為名字配動作，輪流猜誰是誰。", "Ask newcomers what they like to be called. Lead a game where everyone invents a gesture for their name and takes a turn guessing.",
    "有隊員不想做動作時，遊戲可以怎樣改？", "How could you adapt the game for someone who prefers not to act?"),
  SEC: scene(
    "和廚房義工傾談各自方便的時段，邀請大家選崗位，核對備料和派餐有沒有人手。", "Ask kitchen volunteers when they are free. Invite them to pick roles and check that prep and serving shifts are covered.",
    "哪個交接位最需要留一張提示字條？", "Which handover would benefit most from a written reminder?"),
  SEI: scene(
    "私下聽取組員的感受，徵得同意後帶大家試一種分組方式，再看看參與有何改變。", "Listen privately to a member’s experience. With their agreement, try a new way of grouping people and check what changes.",
    "除了發言次數，怎樣知道大家感到受重視？", "Besides speaking time, what could show that people feel included?"),
  SER: scene(
    "留意誰還未接到飛碟，召集隊友圍成小圈，再調整距離讓每人都能接到。", "Notice who has yet to catch the disc. Bring the group into a circle and adjust the distance so everyone gets a turn.",
    "下一輪你會把飛碟傳給誰，為甚麼？", "Who would you pass to in the next round, and why?"),
  SIA: scene(
    "請同學說出做分數題時的想法，找出卡住的一步，用一格漫畫畫出那個轉折。", "Listen to a classmate talk through a fractions problem. Locate the snag and draw that exact step in one comic panel.",
    "對方會怎樣用這幅畫解釋另一條題目？", "How might your classmate use the drawing to explain a different problem?"),
  SIC: scene(
    "陪朋友回想何時最難集中，試兩種溫習時段，把較合適的一段編入下星期的計劃。", "Ask a friend when concentration slips. Test two study periods and schedule the more helpful one for next week.",
    "下星期你會跟朋友核對哪一項改變？", "What change would you check with your friend next week?"),
  SIE: scene(
    "讓新會員說出第一次參加的顧慮，找出共通之處，再向幹事提議一項迎新安排。", "Listen to newcomers’ worries about their first visit. Look for a common theme and propose a welcome activity to the committee.",
    "怎樣邀請仍在門外觀望的人踏出第一步？", "What invitation might help someone waiting at the door take a first step?"),
  SIR: scene(
    "先聽新隊員形容投球的感覺，找出最不順手的環節，陪他近距離重試。", "Listen to how a shot feels for a beginner. Pinpoint one awkward movement and practise it together close to the hoop.",
    "除了入球，哪個小改變值得即時肯定？", "Apart from scoring, what small improvement deserves encouragement?"),
  SRA: scene(
    "問朋友背囊哪裏最易磨損，一起縫上補丁，再讓對方畫出想繡的動物。", "Ask which part of a friend’s backpack wears out. Sew on a patch together and let them sketch an animal to embroider.",
    "甚麼圖案能令朋友想繼續用這個背囊？", "What design would make your friend want to keep using this bag?"),
  SRC: scene(
    "陪新隊員收拾球拍，按實際取用次序放好，替每一格加上相應編號。", "Put rackets away with a newcomer. Arrange them in the order people use them and number each storage slot.",
    "下次沒有人帶領，新隊員能怎樣找到球拍？", "How could the newcomer find a racket unaided next time?"),
  SRE: scene(
    "先聽街坊想怎樣使用花園，一起整理一小塊花圃，再邀請鄰居輪流照料。", "Ask neighbours how they want to use the garden. Clear a small bed together and invite others to take turns caring for it.",
    "哪份小工作最適合第一次來的街坊？", "Which small garden task could welcome a first-time helper?"),
  SRI: scene(
    "和街坊選一種喜歡的香草，把兩盆放在不同位置，每星期一起看看新葉的變化。", "Choose a herb with a neighbour. Set two pots in different places and compare new growth together each week.",
    "哪項觀察最能幫街坊決定花盆的位置？", "Which observation would best help your neighbour choose a spot?"),

  EAC: scene(
    "先與場地商議借用時段，構思一場快閃展覽，再由剪綵一刻倒數安排準備工序。", "Agree a time with the venue, imagine a pop-up exhibition and work back from the ribbon cutting to schedule the preparations.",
    "開幕前只剩十分鐘，哪件事必須先確認？", "With ten minutes to opening, what must you confirm first?"),
  EAI: scene(
    "向團隊爭取時間拍攝兩個開場，採用不同剪接節奏，觀察試映後觀眾記得甚麼。", "Secure time to film two openings. Vary the pace of the edit and find out what viewers remember after the screening.",
    "甚麼反應會令你選擇節奏較慢的一版？", "What response would make you choose the slower cut?"),
  EAR: scene(
    "先爭取街坊支持演出，畫出可以摺起的街景，帶隊用油轆把大色塊髹好。", "Get neighbours behind a performance. Sketch a folding street scene and lead the crew in rolling on the broad areas of colour.",
    "哪一筆能讓路人一眼認出這條街？", "Which painted detail would help passers-by recognise the street?"),
  EAS: scene(
    "召集演員討論主題，為首次登台的人設計有發揮空間的角色，再陪他試演一段。", "Bring the cast together around a theme. Create a role for a first-time performer and rehearse a short scene with them.",
    "怎樣的角色能讓新演員發揮自己喜歡的一面？", "What role could let a new actor show a side of themselves they enjoy?"),
  ECA: scene(
    "請各組承諾交接時間，核對開幕程序，再把最後一分鐘設計成全場看得見的倒數。", "Agree handover times with each team. Check the opening sequence and turn the last minute into a countdown everyone can see.",
    "怎樣讓倒數既準時又有驚喜？", "How could you make the countdown both punctual and surprising?"),
  ECI: scene(
    "帶小組定下籌款目標，把每次活動的收入分開記錄，再比較不同地點的人流。", "Set a fundraising goal with the group. Keep separate totals for each event and compare footfall at the different locations.",
    "除了善款總額，還要看甚麼才能公平比較？", "What else would you need besides the total raised to make a fair comparison?"),
  ECR: scene(
    "主持賽前分工，按場次核對器材表，再到起跑點親手試放標誌。", "Lead the briefing, check the equipment list by event and set out the markers at the starting line yourself.",
    "哪個現場細節值得寫進下次的流程表？", "Which detail from the track deserves a place on the next checklist?"),
  ECS: scene(
    "和車公司落實出發時間，排好乘車和用膳名單，逐一問有需要的團員想怎樣安排。", "Confirm departure with the coach company. Organise the seating and meal lists and ask travellers what support would suit them.",
    "哪個安排要先聽取團員意見才決定？", "Which arrangement should wait until you have heard from the travellers?"),
  EIA: scene(
    "向團隊提議挑戰原有結局，聽觀眾說出最難忘的片段，再把反應寫成另一個收結。", "Challenge the existing ending with your team. Ask viewers what stayed with them and write a different final scene from their reactions.",
    "哪一句觀眾回應會令你重新構思結局？", "Which viewer comment could make you rethink the ending?"),
  EIC: scene(
    "向小組建議試走新路線，查清轉乘優惠的條件，再把每程車費列入同一張表。", "Propose a route change. Investigate the conditions for interchange discounts and list each fare in a single spreadsheet.",
    "哪種乘車情況會令原本的優惠失效？", "Which travel pattern would make the apparent saving disappear?"),
  EIR: scene(
    "爭取飯堂試用分格式餐盤，先記錄剩食的重量，再親自試擺不同份量。", "Make the case for a divided tray in the canteen. Measure leftovers first and try serving different portions yourself.",
    "怎樣分辨是餐盤還是菜式影響剩食量？", "How could you separate the effect of the tray from that of the menu?"),
  EIS: scene(
    "向館方爭取試行延長開放，統計傍晚的座位使用情況，聽聽晚歸讀者的需要。", "Propose a trial of later hours. Check evening seat use and listen to readers who would need to travel home late.",
    "哪些較少到館的人也值得徵詢意見？", "Which less frequent visitors would you want to hear from too?"),
  ERA: scene(
    "召集同伴認領花車部件，一起裝好活動支架，再用彩紙做出錦鯉躍起的弧線。", "Invite teammates to take charge of float parts. Assemble the moving frame and shape a leaping carp in coloured paper.",
    "你會怎樣讓車頭和車尾的動作互相呼應？", "How would you make the movements at both ends of the float work together?"),
  ERC: scene(
    "帶領天台花園小組，先砌一個花槽試用，再按實際需水量編排當值表。", "Lead a rooftop garden project. Assemble one trial planter and organise a rota around the water it actually needs.",
    "放長假前，當值表最需要補上甚麼安排？", "What arrangement should the rota cover before a long holiday?"),
  ERI: scene(
    "帶隊完成手推車，親手換上兩款車輪，用相同的負重和路段比較推動的難度。", "Lead the trolley build. Swap two sets of wheels yourself and compare the effort over the same stretch with the same load.",
    "選輪子時，你會再試哪種路面？", "Which surface would you test next before choosing the wheels?"),
  ERS: scene(
    "邀請街坊開設煮食小組，先示範一道家常菜，再讓新手接手最有把握的一步。", "Start a neighbourhood cooking group. Demonstrate a familiar dish and hand over a step that a beginner feels ready to try.",
    "下一次聚會誰可以帶領大家煮一道菜？", "Who could lead the group through a dish at the next gathering?"),
  ESA: scene(
    "號召住戶共畫一面牆，陪每戶選出一個日常片段，再把小畫面串成街景。", "Rally residents to paint a wall. Help each household pick an everyday moment and link the scenes into a streetscape.",
    "怎樣把不常露面的街坊也畫進故事裏？", "How could the mural include neighbours who are rarely seen?"),
  ESC: scene(
    "邀請義工參與共讀，聽小朋友說喜歡哪類故事，再按興趣和時段編排配對表。", "Recruit reading partners, ask children which stories they enjoy and match the pairs by interest and availability.",
    "哪項記錄能幫下一位義工接續故事？", "Which note would help the next volunteer pick up the story?"),
  ESI: scene(
    "安排導師和學員先試談一次，分別了解雙方的期望，再找出談得投契的原因。", "Arrange a first conversation for a mentor and learner. Ask each about their hopes and explore what made the conversation flow.",
    "怎樣知道兩人都願意繼續這段合作？", "How would you tell whether both people want to continue the partnership?"),
  ESR: scene(
    "聯絡兩個學會合辦淨灘，讓新參加者結伴，親自帶領一組在岸邊收集棄置物。", "Bring two clubs together for a beach clean-up. Pair up new volunteers and lead one team collecting litter on the shore.",
    "怎樣分配工作，才讓不同體力的人都有份參與？", "How could the tasks include volunteers with different levels of stamina?"),

  CAE: scene(
    "把來稿按主題排好，讓兩款封面各配同一組標題，帶到編輯會議爭取試用新設計。", "Sort submissions by theme. Set the same headlines on two cover designs and bring them to the editors to argue for a trial.",
    "你會用哪篇稿件示範新封面的好處？", "Which article would you use to show what the new cover can do?"),
  CAI: scene(
    "為訪問片段標上時間，剪出一段故事，再翻查舊報章核對當事人提及的日期。", "Label interview clips by time, edit them into a story and check a date the speaker mentions against an old newspaper.",
    "哪個細節值得保留兩種不同的說法？", "Which detail might merit keeping two different accounts?"),
  CAR: scene(
    "編好相簿頁碼，用首頁的圖案改畫封面，再親手縫好書脊試翻。", "Number the album pages. Adapt a motif from the first page for the cover, stitch the spine and try turning the pages.",
    "翻到哪一頁時，你最想調整裝訂方式？", "Which page makes you most want to adjust the binding?"),
  CAS: scene(
    "把食譜拆成小步驟，用圖畫標示食材的變化，陪初學者依圖試做。", "Divide the recipe into steps. Draw the changes in the ingredients and guide a beginner through the pictures.",
    "哪個步驟用圖畫會比文字更清楚？", "Which cooking step would be clearer as a picture than in words?"),
  CEA: scene(
    "把活動分成幾個階段，跟各組敲定日期，為海報設計一套一眼可辨的進度圖案。", "Divide the event into stages, agree dates with each team and design a set of progress symbols for the posters.",
    "路過的人最需要在海報上看到哪個日子？", "Which date should a passer-by notice first on the poster?"),
  CEI: scene(
    "先列出固定開支和可調整的項目，爭取小組同意上限，再追查最大的差額。", "List fixed and adjustable costs. Agree a spending limit with the group and investigate the largest discrepancy.",
    "哪項看似便宜的選擇還要查清楚？", "Which apparent bargain would you want to investigate further?"),
  CER: scene(
    "把送貨時段逐一排好，和隊員商定路線，再踏單車試走最緊迫的一段。", "Map out delivery slots. Agree the route with the team and ride the section with the tightest timing yourself.",
    "你會在哪一站預留多一點時間？", "Which stop would you allow extra time for?"),
  CES: scene(
    "整理可預約的時段，跟主辦單位落實名額，再陪首次參加的人比較兩個選擇。", "Organise booking slots, confirm capacity with organisers and help a first-time visitor compare two options.",
    "預約前先問哪個問題，最能幫到參加者？", "Which question would best help a visitor before booking?"),
  CIA: scene(
    "按日期排好賽果，找出排名逆轉的一場，再用彩珠的位置畫出比賽走勢。", "Order results by date, identify the game that shifted the standings and sketch the turning point with coloured beads.",
    "哪一刻最值得在圖上放大？", "Which moment would you enlarge in the graphic?"),
  CIE: scene(
    "把售票紀錄分成相同時段，找出繁忙時間是否重複出現，再向主管建議增開櫃位。", "Group ticket sales into equal intervals. Check whether a peak recurs before asking the manager for another counter.",
    "還要看哪些日子的紀錄才適宜調動人手？", "Which other days would you check before moving staff?"),
  CIR: scene(
    "把植物高度按日期排好，圈出增幅最大的一天，再用尺從相同起點量一次。", "Order plant heights by date. Circle the largest jump and remeasure from the same point with a ruler.",
    "哪一個量度細節可能令紀錄出現偏差？", "Which measuring detail could have skewed the record?"),
  CIS: scene(
    "把練習按課題分好，找出反覆出現的錯誤，陪朋友用另一道題試出新的解法。", "File exercises by topic. Look for a recurring error and work through a new example with a friend using a different approach.",
    "怎樣讓朋友自己發現原先漏了哪一步？", "How could you help your friend notice a missed step independently?"),
  CRA: scene(
    "確認每塊展板的尺寸，按編號逐塊裝上，再退後幾步看看邊框是否連成一線。", "Check each panel’s dimensions, fit them in numbered order and step back to see how the borders line up.",
    "哪一段空隙最影響整排展板的觀感？", "Which gap most affects how the whole display looks?"),
  CRE: scene(
    "逐件清點工具，試用後標示磨損位置，帶着清單向小組解釋更換次序。", "Check tools against the inventory. Mark wear after a trial and use the list to explain your replacement priorities to the group.",
    "如果只可更換一件工具，你會怎樣說明選擇？", "If you could replace just one tool, how would you explain your choice?"),
  CRI: scene(
    "把圖則和零件編號配對，逐件量度，再沿着出現誤差的位置回查加工步驟。", "Match each part number to the drawing. Measure the pieces and trace a mismatch back through the making process.",
    "怎樣判斷是圖則、量度還是製作出了差錯？", "How could you distinguish a drawing error from a measuring or making error?"),
  CRS: scene(
    "照清單排好營柱，先接好一組，再請初學者依照相同次序完成其餘部分。", "Arrange tent poles in checklist order. Join one set and invite a beginner to follow the sequence for the remaining sections.",
    "哪一對接駁位最需要加上相同的記號？", "Which two joints would benefit from matching marks?"),
  CSA: scene(
    "依照開學流程整理地點，陪新生走一次，將最易錯過的轉角畫成立體地圖。", "List stops in first-day order. Walk with a new student and make a pop-up map of the junction most people miss.",
    "新生打開小書時，哪座建築物應該先彈起來？", "Which building should pop up first when a newcomer opens the booklet?"),
  CSE: scene(
    "把當值表上的空缺圈起來，先問義工能否調動，再邀請合適的人補上時段。", "Mark gaps on the rota. Ask volunteers what changes would work for them and recruit a helper for an uncovered shift.",
    "哪個時段最需要安排後備人手？", "Which shift would you prioritise for a backup volunteer?"),
  CSI: scene(
    "按預約先後整理書單，協助讀者找替代書籍，再追查輪候時間長的原因。", "Order book requests by date. Help readers find alternatives and investigate what makes a particular queue so long.",
    "除了預約人數，甚麼因素會影響等候時間？", "Besides the number of requests, what could affect waiting time?"),
  CSR: scene(
    "按借用紀錄點算配件，陪會員找齊缺少的部分，再一起把腳架調到合適高度。", "Check accessories against the loan record. Help a member find a missing piece and set the tripod to a comfortable height together.",
    "歸還器材時，哪個小配件最容易遺漏？", "Which small part might be easiest to miss on return?"),
};
