import type { Lang } from "../types/career.ts";

// Each pair shares one situation, seen from two starting points. The actions
// and trade-offs are original reflection prompts, never scoring parameters.
function view(title:string, strength:string, friction:string, adjust:string, start:string, follow:string) {
  return {title,strength,friction,adjust,start,follow};
}
type Bilingual = Record<Lang,ReturnType<typeof view>>;
type Direction = Bilingual & { scene:Record<Lang,string> };
function pair(key:string, tc:string, en:string, forward:Bilingual, reverse:Bilingual) {
  const scene={tc,en};
  return [[key,{scene,...forward}],[key[1]+key[0],{scene,...reverse}]] as const;
}

export const directions=new Map<string,Direction>([
  ...pair("RI","一架模型車總是向左偏。","A model car keeps veering left.",{
    tc:view("從動手試出原因","試着調整一個零件，原本看不見的問題就有了線索。","如果一次改了幾處，即使修好了，也難以知道哪一步奏效。","先拍下原貌，只改一處，再走一次相同的路線。","調校模型車的車輪，再放手試車","車走直了，你還想拆開來找出原因嗎？還是想再試一架車？"),
    en:view("Learn through a small fix","Adjusting a part can reveal a fault you could not see at first.","Changing several parts at once can hide which fix worked.","Photograph the starting point. Change one part and repeat the same run.","Adjust a wheel and roll the car again","Once it runs straight, would you want to explain why or try fixing a different car?"),
  },{
    tc:view("讓猜想接受考驗","先預想不同原因會帶來甚麼結果，動手測試時就知道要看哪裏。","花太久想齊所有解釋，可能錯過一次簡單的試驗。","選兩個可能原因，找出一個能分辨兩者的測試。","測試車軸的角度會否令模型車偏左","如果結果跟預想不同，你最想重新解釋哪個現象？"),
    en:view("Put a hunch to the test","Predicting what each cause would look like gives a hands-on test a purpose.","Listing every possible explanation can delay a simple trial.","Choose two explanations and one test that could tell them apart.","Test whether the axle angle explains the turn","If the result surprised you, which part of your explanation would you want to revisit?"),
  }),
  ...pair("RA","你可以用舊布做一個小袋。","You have some fabric scraps and a bag to make.",{
    tc:view("從手感找靈感","親手摺疊和拼接，可能會發現草圖上想不到的形狀。","做法順手時，容易沿用熟悉的款式，少試了其他可能。","用同一塊碎布摺兩種袋口，讓朋友各試一次。","裁剪舊布，縫出一個小袋","如果只換一種材料，你會想再做一次，看看有甚麼新發現嗎？"),
    en:view("Think with your hands","Folding and joining materials can suggest a shape no sketch would predict.","A familiar technique can keep leading to the same design.","Fold two openings from the same scrap. Ask a friend to try both.","Cut and sew fabric scraps into a bag","Would changing just the material make you curious to try the task again?"),
  },{
    tc:view("把想像做成實物","先想像成品帶給人的感覺，可以幫你決定用甚麼質感和形狀。","太想保留最初的構思，可能遲了才發現實物不好用。","先做一個紙樣，試放日常用品，再選布料。","畫出布袋的外形，設計圖案","如果只可以改一個位置，你會保留哪個最能表達構思的細節？"),
    en:view("Give an idea a shape","Picturing how an object should feel can guide the choice of texture and form.","Holding onto the first image can leave practical problems until late.","Make a paper version, test it with everyday objects, then choose the fabric.","Sketch the bag and design its pattern","If you could save only one design detail, which one would still express your idea?"),
  }),
  ...pair("RS","一位新手想學摺一個紙盒。","A beginner wants to fold a paper box.",{
    tc:view("把手勢變成提示","放慢一個熟練的動作，可以讓新手看見說明書沒寫出來的細節。","對方一停下來就替他做，可能錯過他真正需要提示的一步。","示範一次就交回材料，問對方想在哪一步再看一次。","拿起一張紙，慢慢示範最難的一摺","如果對方能自己完成，你最想改良示範方法，還是再做一個更難的盒？"),
    en:view("Make a hidden step visible","Slowing a familiar movement can show a beginner what written instructions leave out.","Stepping in too soon can hide where the learner really needs help.","Demonstrate once, hand the materials back and ask which step to repeat.","Demonstrate the trickiest fold on a sheet of paper","Once they can do it alone, would you refine the demonstration or build a harder box?"),
  },{
    tc:view("先找出對方的難處","先聽對方形容哪裏困難，示範就可以只集中在最有用的一步。","只聽對方說明，可能看不到他操作時才出現的困難。","請對方試一次，先問能否給提示，再一起調整。","問新手哪一步最難，陪他再練一次","如果換成另一種手工，你還會想陪新手由不懂到掌握嗎？"),
    en:view("Start where someone is stuck","Hearing what feels difficult lets you tailor a demonstration to one useful step.","A person may find it hard to describe a problem that only appears in action.","Watch one attempt and ask permission to offer a hint before trying it together.","Find out where the learner needs help and practise together","If the craft changed completely, would you still want to guide a beginner through it?"),
  }),
  ...pair("RE","社區市集需要一個可重用的攤位。","A community market needs a reusable stall.",{
    tc:view("用樣辦爭取支持","有實物可試，伙伴更容易指出值得支持或需要修改的地方。","未問清楚需要就做好整件樣辦，可能要由頭再來。","先做最小的可用部分，請一位使用者試過才加功能。","親手做一個可以摺起來的攤架","如果有人負責游說合作伙伴，你還想親自展示模型嗎？為甚麼？"),
    en:view("Win support with a prototype","Something people can handle makes it easier to say what is worth backing.","Building the whole thing before checking a need can mean starting over.","Build the smallest usable part and let one person test it before adding features.","Build a folding market stall","If someone else secured support, would you still want to demonstrate the model? Why?"),
  },{
    tc:view("讓分工帶動進度","把目標分成每個人可以動手完成的部分，團隊很快就看得到進展。","為了盡快開工而先派工，可能忽略了誰有工具或需要指導。","分工前請每人說明需要甚麼，再一起試做最難的一步。","召集伙伴，分配搭建攤位的工作","如果別人已經安排分工，你還會同樣期待參與搭建嗎？"),
    en:view("Get a team building","Giving each person a concrete part of a goal makes progress visible to everyone.","Assigning tasks in a hurry can overlook who needs tools or guidance.","Ask what each person needs and test the hardest step together before assigning roles.","Recruit a crew and assign jobs for building the stall","If someone else had already organised the crew, would you be as eager to build?"),
  }),
  ...pair("RC","一批借用器材需要在開放日前準備好。","An open day needs working equipment.",{
    tc:view("把試用變成可靠的步驟","親自試用再逐項核對，容易找出紙上規格和實際操作的落差。","清單全部剔好，也可能沒有試過別人實際使用的方式。","完成核對後，請一位新手由頭到尾操作一次。","接上電線，試用每件借來的器材","假如不用交檢查表，你仍想重複測試哪一個細節？"),
    en:view("Turn a trial into a routine","A hands-on check can reveal gaps in written instructions.","A checklist can miss the step a beginner finds hard.","Ask a newcomer to try the whole task while you watch.","Connect and test the borrowed equipment","Which detail would you still want to test twice if nobody needed a checklist?"),
  },{
    tc:view("先理順次序再動手","先排好部件和檢查次序，可以讓不同人接手時都知道下一步。","實物跟紀錄不符時，一味依照原定程序可能把錯誤傳下去。","加一個暫停核對的步驟，寫清楚遇上例外要問誰。","按清單逐一核對器材和配件","如果只負責讓其他人接手時更順利，這部分本身有趣嗎？"),
    en:view("Plan a handover that works","Laying out the parts and checks in order makes it easier for others to take over.","Following the routine when the kit differs from the list can pass a mistake on.","Add a stop point and name who can clarify an exception.","Check each item and accessory against the list","Would making handovers smoother be satisfying even if someone else did the assembly?"),
  }),
  ...pair("IA","你要為一條舊街做一段聲音導賞。","You are making an audio walk about an old street.",{
    tc:view("讓證據說出故事","追查相片和口述紀錄之間的差別，可能找到故事最吸引人的轉折。","為了交代所有背景，聽眾反而難以記住最重要的發現。","先用一句話說出發現，再選一段最能支持它的聲音。","對照新舊照片，查出街道的變化","如果導賞只剩半分鐘，你最希望聽眾記得哪一項發現？"),
    en:view("Find the story in the clues","A mismatch between photos and memories can become the turning point of a story.","Including every detail can bury the discovery you wanted people to notice.","State one finding in a sentence. Choose one sound that helps convey it.","Compare old photos with current views to see what changed","If the walk lasted just half a minute, what finding would you want people to remember?"),
  },{
    tc:view("讓細節豐富想像","先想營造甚麼氣氛，再查訪真實細節，可以讓創作更有說服力。","只找配合原先意境的資料，可能忽略一段更有意思的經歷。","刻意找一段不同的回憶，試寫另一個開場。","用街聲和旁白創作一段聲音導賞","如果訪問推翻原先的意境，你會好奇故事可以怎樣改寫嗎？"),
    en:view("Bring an idea to life","Looking for real details to create a mood can make an imagined scene convincing.","Collecting only details that fit the mood can leave out a more interesting memory.","Seek a contrasting account and try a different opening.","Write an audio story using street sounds and narration","If an interview upset your original idea, would you enjoy rewriting the scene?"),
  }),
  ...pair("IS","有人看不明白一張水費圖表。","Someone is puzzled by a water-use chart.",{
    tc:view("找出讓人想通的關鍵","追查數字為何變動，可能找到一個讓別人突然明白的例子。","一路解釋原理，可能錯過對方其實只想知道下一步怎樣做。","先問對方想作甚麼決定，再用一個例子解釋相關數字。","查出哪個月用水量突增和可能的原因","如果對方已經明白，你仍然想追查變化的原因嗎？"),
    en:view("Explain the turning point","Tracing a change in the numbers can uncover an example that makes a pattern click.","A thorough explanation can miss a listener who only needs a next step.","Ask what decision they face, then explain one relevant number with an example.","Find when water use jumped and investigate why","Would you still want to find the cause if the other person already understood the chart?"),
  },{
    tc:view("用問題陪人找答案","從對方的疑問出發，一起查證，可以讓他下次自己找到答案。","接連追問細節，有時會令對方覺得自己正被考核。","先重述你聽到的困難，讓對方選一個想一起查的問題。","跟住戶一起讀圖，解釋用水量的變化","你更期待聽見對方提出下一個問題，還是自己拆解整張圖？"),
    en:view("Help someone ask the next question","Starting with someone’s own question can help them find their way next time.","A stream of questions can make a conversation feel like a test.","Reflect back the difficulty and let the other person pick one question to explore.","Help a resident understand the changes on the chart","Which draws you in more, hearing their next question or unravelling the graph yourself?"),
  }),
  ...pair("IE","大家想縮短午飯時的輪候時間。","A group wants to shorten the lunchtime queue.",{
    tc:view("用發現推動改變","先找出瓶頸，便可以向團隊說明為何值得試一個新安排。","等到所有資料齊備才提議，可能錯過一次成本很低的試行機會。","分開寫下已知道和仍需查證的事，再提出一次可還原的試行。","觀察排隊的人在哪一步等得最久","如果團隊接納方案後交給別人推行，你還想參與哪一部分？"),
    en:view("Build a case from evidence","Locating a bottleneck can show a team why one small change is worth a trial.","Waiting for complete information can delay a simple, reversible experiment.","Separate knowns from open questions and propose a change you can undo.","Investigate which part of the queue takes longest","If the team agreed and someone else ran the trial, what would you still want to do?"),
  },{
    tc:view("讓提議經得起追問","先提出值得試的方向，可以讓團隊集中找出下一個需要回答的問題。","太想說服別人，可能只留意有利於提議的數據。","先約定哪種結果會令大家改變主意，再開始試行。","說服餐廳試行兩條隊伍分流","如果結果不支持提議，你願意怎樣帶領大家改變方向？"),
    en:view("Test a proposal you care about","Offering a possible change gives a team a concrete question to investigate.","Wanting support can make confirming evidence easier to notice than objections.","Agree on a result that would change your mind before the trial begins.","Persuade the canteen to try two separate queues","If the evidence went against the proposal, how would you want to steer the team?"),
  }),
  ...pair("IC","幾年的觀鳥紀錄出現一段空白。","Several months are missing from a bird survey.",{
    tc:view("分辨規律和巧合","先提出一個可查證的問題，再整理紀錄，能令細微的差異浮現。","表格看似有規律，背後可能只是記錄方法改了。","挑一項反常的紀錄，回看當時怎樣收集資料。","查出觀鳥紀錄的空白是否跟季節有關","如果原來只是漏填資料，你還想研究哪個問題？"),
    en:view("Tell a pattern from a coincidence","Organising records around a clear question can bring small differences to light.","A convincing pattern may come from a change in the way records were kept.","Choose an unusual entry and trace how the observation was collected.","Investigate whether the gaps follow a seasonal pattern","If the gap was a recording error, what question would still interest you?"),
  },{
    tc:view("從例外找出漏記的線索","先統一格式，才容易看出甚麼是漏填、甚麼是真正的異常。","太早把所有異常當作錯誤修正，可能抹掉值得追查的發現。","保留原始版本，將待查的紀錄另作標記。","按月份整理觀鳥紀錄，標出缺漏","你更想修好這份紀錄，還是設計下次不會漏填的方法？"),
    en:view("Make exceptions easy to spot","Consistent records help separate missing information from a surprising observation.","Correcting every unusual entry immediately can erase something worth investigating.","Keep the originals and flag entries that need checking.","Sort the bird records by month and flag missing data","Would you rather repair this record or design a way to prevent the next gap?"),
  }),
  ...pair("AS","你們想讓新來的同學或同事感到受歡迎。","A group wants to make newcomers feel welcome.",{
    tc:view("用創作讓人產生共鳴","一幅圖或一句對白，可以讓人說出原本難以形容的感受。","作品很能表達自己的感受，卻未必像對方的經歷。","先讓一位新成員看草稿，聽聽他看到甚麼，再解釋原意。","畫一篇關於第一天報到的短篇漫畫","如果不可以用文字，你會怎樣把歡迎的感覺畫出來？"),
    en:view("Give a feeling a form","A drawing or a line of dialogue can help someone name a hard-to-describe feeling.","A piece that expresses your feelings may miss someone else’s experience.","Show a newcomer a draft. Ask what they see before explaining your intention.","Draw a comic about someone’s first day","If you had no words to work with, how would you show what welcome feels like?"),
  },{
    tc:view("讓別人用自己的方式表達","先聽新成員想分享甚麼，再提供創作方法，可以讓更多人參與。","很想人人都有份時，可能忽略有人希望先在旁觀察。","讓大家選擇畫、說或先看看，並保留不分享的空間。","陪新成員認識環境，解答他們的疑問","如果對方最後只想聊聊天，這段交流仍然讓你覺得值得嗎？"),
    en:view("Make space for other voices","Listening first lets you offer creative ways for more people to join in.","Wanting everyone involved can overlook someone who would prefer to observe.","Offer a choice of drawing, talking or watching. Let people decide what to share.","Help newcomers find their way around and answer questions","If someone chose simply to talk, would that conversation still feel worthwhile?"),
  }),
  ...pair("AE","社區準備辦一晚戶外電影放映。","Your neighbourhood is planning an outdoor film night.",{
    tc:view("讓人看見你的構思","先把想像畫出來，伙伴就有具體的畫面可以回應，甚至提出新點子。","大家喜歡這個構思，未必代表有人有時間把它做出來。","先展示草稿，再問誰願意在甚麼時間完成哪一部分。","設計電影放映會的主題海報","如果團隊已經齊備，你會否更期待設計整晚的氣氛？"),
    en:view("Give others a vision to join","A rough sketch gives people something concrete to react to and build on.","Enthusiasm for an idea does not tell you who has time to make it happen.","Show the sketch, then ask who can take one part and when they can do it.","Design a poster for the film night","If the team were already in place, would shaping the mood of the night feel even better?"),
  },{
    tc:view("讓不同創意走到一起","先召集有不同專長的人，再定創作方向，容易發現一個人想不到的做法。","為了盡快取得共識，可能太早放棄還未說清楚的創意。","表決前請每人帶來一個草稿，留一輪時間補充想法。","向伙伴推介放映會，邀請他們合辦","如果海報已經設計好，你還想負責召集和協調大家嗎？"),
    en:view("Bring creative people together","Gathering different talents before choosing a theme can unlock ideas no one had alone.","A fast agreement can bury an idea that someone has yet to explain.","Ask everyone for a rough idea and allow a round of questions before voting.","Pitch the film night and bring a team together","If the poster were already designed, would you still want to bring the team together?"),
  }),
  ...pair("AC","你要用一批舊照片做小型展覽。","You have a set of old photographs for a small exhibition.",{
    tc:view("讓細節帶出節奏","先想像觀眾的感受，再編排次序，平凡的素材也可以串成故事。","花很多時間調整每一張相片的間距，可能忘記觀眾看完整組會記得甚麼。","先給人看縮圖，問他記得哪個轉折，再微調版面。","挑選照片，用畫面說一個故事","如果只可以調換照片的次序，你想令故事的感覺有甚麼改變？"),
    en:view("Shape the rhythm of a story","Choosing a sequence around a feeling can turn ordinary material into a story.","Perfecting every gap can distract from what visitors will remember overall.","Show someone thumbnails and ask where the story turns before refining the layout.","Choose photographs that tell a story together","If you could only change the sequence, how would you change the feeling of the story?"),
  },{
    tc:view("讓資料容易看懂","先分類再設計展示方法，能幫初次接觸資料的人迅速找到重點。","每張相都用同樣的版式，最值得注意的差異反而可能被埋沒。","請人找一張指定的照片，再問哪一張最吸引他。","按年份整理照片，逐張核對說明","如果來客能自己找到想看的相片，這份滿足感來自分類還是展示？"),
    en:view("Make information easy to find","Organising material before designing a display can help newcomers find their bearings.","Identical layouts can hide differences that deserve attention.","Ask someone to locate one photo, then ask which image caught their eye.","File the photos by year and check each caption","When visitors find what they want, which feels more rewarding, the filing or the display?"),
  }),
  ...pair("SE","街坊希望開辦一個功課輔導小組。","Neighbours want to start a homework club.",{
    tc:view("把需要化成共同目標","先聽不同人的困難，再邀請伙伴分工，可以讓支援更切合需要。","聽過很多需要後，可能在確認人手之前就答應了太多。","跟參與者一起定一件最急切的事，先試辦一次。","了解學生哪裏不明白，陪他練習","假如有人接手統籌，你最希望自己繼續跟進哪位參與者的需要？"),
    en:view("Turn a need into a shared goal","Hearing different needs first can help you rally people around useful support.","Hearing every request can lead to promises before you know who is available.","Ask the group to name one priority. Run a single trial before committing further.","Find out what a student finds difficult and help them practise","If someone else organised the sessions, whose progress would you still want to follow?"),
  },{
    tc:view("讓每個人找到位置","先提出清晰的目標，再配合各人的意願分工，可以令新團隊開始合作。","太快分配角色，可能令安靜的成員沒有機會說出想試的事。","先讓大家各自寫下想做和想學的一件事，再分配工作。","召集義工，帶領大家開辦功課輔導班","如果每位義工都能獨立帶組，你會想籌辦下一組，還是留下來帶一節？"),
    en:view("Find a place for each person","A clear goal and roles people want can help a new group start working together.","Assigning jobs quickly can leave quieter members without a say in what they try.","Ask everyone to jot down a task they want and a skill to learn before assigning roles.","Recruit volunteers and lead a homework club","If each volunteer could run a group, would you launch another club or stay to teach?"),
  }),
  ...pair("SC","有人第一次預約社區活動，找不到合適時段。","A first-time visitor cannot find a suitable booking slot.",{
    tc:view("讓支援有下文","聽清楚對方的限制，再整理下一步，可以令一次談話變成做得到的安排。","為對方安排好所有細節，可能令他下次仍不懂自己選擇。","列出兩個可行選項，請對方自己決定，再說一次下一步。","陪參加者找出合適的活動時段","下次對方能獨立完成預約，哪一句提示最值得留下來？"),
    en:view("Make sure help leads somewhere","Listening for practical constraints can turn a conversation into a plan that works.","Arranging every detail can leave someone unsure how to choose next time.","Offer two workable options. Let the visitor choose and explain their next step.","Help a visitor find a time that works for them","If the visitor could book alone next time, which hint would be worth keeping?"),
  },{
    tc:view("讓程序對人更友善","把繁複的步驟整理好，別人便可以自己找到下一步，少走冤枉路。","按常見情況設計的程序，可能令有特別需要的人找不到出口。","請首次使用的人試一次，在停頓的位置加上求助方法。","核對空缺，登記預約和候補名單","如果很多人都在同一步停下，你更想改表格還是逐一協助？"),
    en:view("Make a process easier to use","Putting the steps in a clear order lets someone find their own way through a service.","A routine designed for typical cases can leave a visitor with unusual needs stranded.","Watch a new user try it. Add a way to ask for help wherever they pause.","Check vacancies and update bookings and waiting lists","If many people stalled at one step, would you revise the form or help each person?"),
  }),
  ...pair("EC","小組只有有限經費籌辦一場展覽。","Your group has a small budget for an exhibition.",{
    tc:view("讓決定落到實處","把大家想做到的事連到人手和時限，團隊就知道怎樣開始。","為了趕及拍板，可能忽略估算中還未確認的開支。","先圈出最不確定的一項成本，請負責人核實後再承諾。","帶領團隊決定哪些展品最值得投資","如果經費突然減少，你想負責帶領討論，還是重新整理預算？"),
    en:view("Turn a decision into a plan","Linking an agreed goal to people and deadlines gives the team a way to start.","Rushing a decision can hide costs that nobody has confirmed yet.","Circle the least certain cost and ask someone to verify it before committing.","Lead a team decision about which exhibits to fund","If the budget suddenly fell, would you rather lead the discussion or rebuild the figures?"),
  },{
    tc:view("把取捨說清楚","將成本和期限放在一起比較，可以幫大家看見每個選擇要放棄甚麼。","只比較表格上算得到的項目，可能漏掉觀眾體驗等較難量度的價值。","每個方案加一欄，寫出費用以外最值得保留的部分。","列出各項報價和開支，核對預算","如果結果一樣，整理資料和促成共識，哪個過程更令你滿足？"),
    en:view("Make the trade-offs clear","Putting costs beside deadlines helps a team see what each option gives up.","Comparing only what fits a spreadsheet can overlook the visitor experience.","Add a line to each option for something worth preserving beyond the price.","List quotes and check the costs against the budget","With the same outcome, would you enjoy organising the facts or reaching agreement more?"),
  }),
]);
