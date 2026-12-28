import type { Lang } from "../types/career.ts";

type Story = {
  category:string; title:string; lead:string;
  sections:[string,string][];
  evidence:string; question:string; practice:string;
};
export type Article = {slug:string; code:string; sources:string[]} & Record<Lang,Story>;

// These are original reflection exercises. Each reading states separately
// what its sources found and what the reader might like to try.
export const articles:Article[]=[
  {
    slug:"first-letter",code:"AES",sources:["01","20","13"],
    tc:{
      category:"讀懂代碼",title:"同樣喜歡創作和帶領，AE 和 EA 差在哪裏？",
      lead:"有時，大家只看見你把一班人召集起來。你自己卻知道，最捨不得放下的，是那個差一點就沒有人聽見的想法。",
      sections:[
        ["回到你最想留下的一刻","A 是創作和表達，E 是影響別人、爭取支持和推動決定。假如有人願意接手所有協調，你會鬆一口氣，終於有時間把作品改到滿意？還是覺得少了最喜歡的一段，因為你很享受讓一班人從各有想法，走到願意一起做？"],
        ["留意你願意為甚麼花力氣","在 AE 的次序裏，可以先問，這裏有沒有空間讓我提出自己的構思，再想誰會支持它。讀 EA 時，先留意自己想帶大家達成甚麼，再想創意如何令別人願意參與。兩份工作都叫「策劃」，實際留給這兩件事的時間，可能相差很遠。"],
        ["第三個字母也有聲音","假如是 AES，令你記掛的也許是誰因此有機會表達自己。換成 AER，你可能會想親手把構思做出來。看看報告裏 S 和 R 的分數有多接近。如果相差很小，兩句都值得留下。"]
      ],
      evidence:"霍蘭德代碼依興趣高低排列。把 AE 和 EA 寫成兩種心聲，是這裏提供的閱讀角度。研究沒有替每一個組合規定一種動機。",
      question:"回想一次既要創作又要帶領的經歷。如果只可以保留其中一部分，你會留住哪一部分？",
      practice:"各寫一句「如果有人接手這部分，我會很高興」和「如果別人接手，我會有點捨不得」。用第二句去讀下一份課程或職位介紹。"
    },
    en:{
      category:"Reading a code",title:"I love creating and leading. What changes when AE becomes EA?",
      lead:"Everyone remembers that you brought the team together. What stays with you might be an idea that almost went unheard.",
      sections:[
        ["Find the moment you would keep","A is about making and expressing something. E is about influencing decisions and winning support. Imagine someone offered to take over all the organising. Would you feel relieved to have time to get the work just right? Or would you miss the part where people with different ideas decide to try something together?"],
        ["What feels worth the effort?","With AE, try asking whether you would have room to originate an idea and then find people to support it. With EA, start with the goal you want people to share. Does a creative approach help them see why it matters? Two roles called project planner can leave very different amounts of time for those pleasures."],
        ["Give the third letter a say","In AES, the moment you remember might be someone finding the courage to express themselves. In AER, you might miss making the idea work with your own hands. Check the gap between S and R in the report. If it is small, keep both possibilities open."]
      ],
      evidence:"A Holland code lists interests in order. The voices here are possible readings of that order. The research does not assign a single motive to each combination.",
      question:"Think of a time you both created and led. If you could keep only one part, which would you keep?",
      practice:"Finish two sentences. “I would be glad if someone took over…” and “I would miss it if someone took over…” Take that second sentence to your next course or job description."
    }
  },
  {
    slug:"opposite-interests",code:"RSI",sources:["01","21","15"],
    tc:{
      category:"認識自己",title:"我喜歡獨自動手，也喜歡陪人學。兩種興趣矛盾嗎？",
      lead:"有些日子，你想靜靜把一件東西弄妥。有些日子，讓你最開心的卻是聽見身旁的人說「我可以自己來了」。兩種感覺都可以很真。",
      sections:[
        ["圖上離得遠，生活裏可以很近","實務型 R 和社會型 S 在六角形上相對。這張圖概括很多人回答時的關聯，沒有規定你喜歡動手就要少喜歡助人。你也許特別享受把一門實用技術教到別人可以獨立完成。"],
        ["同一份滿足，還是兩種需要？","問問自己，單獨完成一件實用作品時，你有多少滿足？當你只需要陪人練習，沒有自己的作品時呢？如果兩者都喜歡，未必要找一個職位同時包辦。若只有兩者放在一起才吸引，便值得了解帶實習、示範和跟進的機會。"],
        ["先聽聽排在前面的字母","如果動手的時間愈來愈少，即使每天有人感謝你，你還會掛念親手做的感覺嗎？反過來，若只見成品，永遠見不到使用的人，又會少了甚麼？哪一種缺席令你較在意，可能比職稱更有用。"]
      ],
      evidence:"香港及內地的 SDS 研究在活動和職業偏好方面支持環形次序，對等距排列的支持較弱。圖形能幫你提問，無法判定兩種興趣是否相容。",
      question:"你想在一件事裏同時滿足兩個需要，還是想在一星期裏各有一段時間留給它們？",
      practice:"找一份工作和一項課餘活動，分別圈出哪部分可以動手，哪部分能幫助別人。把兩份時間表並排看看，還欠哪一部分？"
    },
    en:{
      category:"Self-discovery",title:"I like working with my hands and helping people. Is that a contradiction?",
      lead:"Some days you want quiet time to get something working. Other days the best part is hearing someone beside you say, “I can do it myself now.” Both can be true.",
      sections:[
        ["Far apart on paper, close in life","Realistic (R) and Social (S) sit opposite each other on the hexagon. The diagram summarises patterns across many people. You are allowed to love both. Teaching a practical skill until someone can use it independently might be especially satisfying."],
        ["One pleasure or two?","How much do you enjoy finishing a useful piece of work alone? How about coaching someone when you have nothing of your own to make? If each feels good, there may be room for them in different parts of your week. If it is the combination that matters, look for opportunities to demonstrate, supervise practice and follow up."],
        ["Listen to the leading letter","If hands-on time dwindled, would you miss it even when someone thanked you every day? In the other direction, what would be missing if you saw every finished product and never met anyone using it? The absence you notice first might tell you more than a job title."]
      ],
      evidence:"In Hong Kong and mainland samples, two SDS subtests supported a circular ordering, with weaker evidence of uniform spacing. A diagram cannot decide whether your interests go together.",
      question:"Do you want both interests in one task, or time for each within an ordinary week?",
      practice:"Mark the hands-on and helping parts of one job and one activity outside work. Put the two schedules side by side. What is still missing?"
    }
  },
  {
    slug:"ordinary-week",code:"IAE",sources:["22","03","06"],
    tc:{
      category:"選科與升學",title:"我喜歡這個學科，會喜歡上它的課嗎？",
      lead:"翻到課程簡介最吸引的一頁，很容易想像自己畢業那天。比較難想像的，反而是開學後一個普通的星期三。",
      sections:[
        ["從必修課找三個動詞","打開兩個心儀課程的必修科目和評核方式。把「研究」、「設計」、「匯報」、「核對」這些動詞圈起來。科目名稱相似，一邊可能每週要讀資料、分析證據，另一邊則花很多時間製作和接受同儕意見。"],
        ["分清楚喜歡和熟練","有些功課你一直做得好，交完卻很少再想起。有些暫時做得慢，你反而會在回家途中想到另一種做法。把「我想再試」和「我需要幫助」分開寫，便看得見哪一種困難值得爭取支援。"],
        ["帶着一個好問題去開放日","如果 I 和 A 排在前面，試問學長姐，上學期有哪一份功課先要自己找證據，再決定用甚麼形式表達？請對方說說實際花時間最多的一步。你聽到想多問一句的地方，可能正是值得深入看的課。"]
      ],
      evidence:"23 項高等教育研究顯示，課程與興趣的配合和成績、持續就讀、滿意度有輕微正相關。個別選科仍要考慮先修要求、資源和支援。",
      question:"即使這一科沒有特別耀眼的職業出路，哪一份每星期都要做的功課仍然吸引你？",
      practice:"把兩個課程各一份真實作業放在一起。各選一個你願意重複的步驟、一個需要支援的步驟，再找一名在讀學生核實。"
    },
    en:{
      category:"Choosing a course",title:"I love the subject. Will I like studying it?",
      lead:"A prospectus can make it easy to picture graduation day. It can be much harder to picture an ordinary Wednesday in the middle of term.",
      sections:[
        ["Look for three verbs","Open the required modules and assessments of two courses. Circle verbs such as investigate, design, present and check. Similar programme titles can hide very different weeks. One might involve weighing evidence from long readings. The other could involve making drafts and hearing what classmates think."],
        ["Separate enjoyment from fluency","Some assignments come easily and rarely cross your mind after you hand them in. Others take ages, yet a different approach occurs to you on the bus home. Write down “I want another go” separately from “I need help”. You may spot a difficulty worth finding support for."],
        ["Take a better question to open day","If I and A lead your code, ask a student which recent assignment let them find evidence and decide how to express it. Ask which part took most of their time. Notice where you find yourself wanting to ask one more question."]
      ],
      evidence:"Across 23 higher education studies, interest fit had small positive associations with grades, persistence and satisfaction. Entry requirements, resources and support still matter.",
      question:"Which weekly assignment would still appeal if the course had no glamorous career attached?",
      practice:"Compare a real assignment from each course. Mark one step you would repeat and one you would need help with. Ask a current student to check your impression."
    }
  },
  {
    slug:"changing-interests",code:"ASI",sources:["23","07","08"],
    tc:{
      category:"興趣與成長",title:"換了一個字母，是我變了嗎？",
      lead:"上一次報告的角色很像你。今次多了一個從沒想過的字母，心裏竟有點捨不得。那個曾經很投入的自己，還在嗎？",
      sections:[
        ["把兩張報告的六項分數攤開","先看升上去的那一項，跟原本第三位相差多少。兩個很接近的分數稍有起伏，角色就可以改變。再看看兩次是否用了同一種作答方式，以及有沒有略過不熟悉的活動。"],
        ["有些興趣一直沒有出場機會","以前覺得自己不喜歡教人，後來才發現，原來很享受一對一慢慢解釋。也許改變的是你遇到的學習環境、同伴或可以自己決定的空間。回想第一次有機會認真試的時間，比急着換一個標籤更有用。"],
        ["看看甚麼令你再回去","一次活動很熱鬧，完結後你想念的可能是伙伴，也可能是那道還未解開的問題。找一次少了觀眾、獎項或老師提醒的機會，再接觸同一部分。留意自己會否主動想起下一步。"]
      ],
      evidence:"49 項縱向研究顯示，不同發展階段與興趣類別的平均變化有別。興趣發展研究也區分短暫被吸引和逐漸主動投入。兩次分數不能單獨解釋原因。",
      question:"最近有哪些事，沒有人提醒你，你還是會自己回去做？",
      practice:"把最近一次投入的活動寫下來，隔幾天再試其中一小部分。記下吸引你回去的是人、題目，還是做事的方式。"
    },
    en:{
      category:"Growing interests",title:"One letter changed. Did I?",
      lead:"Your last character felt familiar. Today a letter you never expected has appeared. You might even miss the old result a little. What happened to the part of you it recognised?",
      sections:[
        ["Lay out all six scores","Look at the gap between the rising interest and the previous third place. A small movement between close scores can change a character. Check whether you used the same question format both times and whether you skipped activities you had never tried."],
        ["Some interests need an invitation","Perhaps teaching sounded unappealing until you had a chance to explain something slowly to one person. The setting, the people beside you or the freedom to do it your own way may have changed. Remember when you first got a fair chance to try it."],
        ["Notice what brings you back","After an exciting activity you might miss the friends, or a question that still has no answer. Try just that part again without an audience, a prize or a reminder from a teacher. See whether you start thinking about what to try next."]
      ],
      evidence:"Across 49 longitudinal studies, average changes varied by age and interest. Interest development research also distinguishes a spark from returning voluntarily. Two scores alone cannot tell you why.",
      question:"What have you gone back to lately without anyone reminding you?",
      practice:"Write down one absorbing activity. Revisit a small part of it a few days later. Record whether the people, the subject or the way you worked drew you back."
    }
  },
  {
    slug:"highest-match",code:"IRC",sources:["02","24","18","12"],
    tc:{
      category:"求職",title:"排名第一的職業，我竟然一點也不想做",
      lead:"看到一個很高的百分比，腦海裏先冒出一句「真的嗎？」先把這句話留下。你可能已經察覺了一件分數沒有問過你的事。",
      sections:[
        ["哪一部分讓你卻步？","是工作本身、工作地點、輪班，還是你對那個職稱的印象？報告比較六種活動的興趣分布。薪酬、價值觀、照顧家人的時間和專業資格，需要另行考慮。試着把「不適合」改寫成一句可以向從業員核實的問題。"],
        ["找一份分數稍低，卻想多看一眼的工作","把兩張職業卡放入對比。看看哪兩項興趣最突出，再讀具體職責。如果你喜歡 I 的查證、R 的動手，可能同樣喜歡找出問題的原因，卻只想在其中一種環境長時間工作。這已經是有用的發現。"],
        ["帶着疑問去看招聘廣告","挑兩則同職稱的廣告。圈起每星期反覆出現的動詞，再畫出最介意的一項條件。若廣告只寫「跟進項目」，面試時可以問，上個月新同事花最多時間跟進的是人、資料，還是現場的問題？"]
      ],
      evidence:"研究區分職業選擇和工作滿意度。本站百分比描述興趣分布的相似程度，沒有量度錄取機會。相近分數可以一起探索。",
      question:"如果暫時遮住職稱和排名，單看每天要做的事，你會先打開哪一張卡？",
      practice:"收藏兩張卡，各寫下一項想做的職責、一項仍未清楚的條件，以及一個可以核實的來源。下次比較時先看這三行。"
    },
    en:{
      category:"Job search",title:"My highest match leaves me cold",
      lead:"You see a high percentage and your first thought is “Really?” Hold on to that reaction. You may already have noticed something the quiz never asked.",
      sections:[
        ["What made you hesitate?","Was it the work, its location, the shift pattern or an image you associate with the title? The percentage compares six interests. Pay, values, caring commitments and qualifications need separate attention. Turn “wrong for me” into a question a person in the role could answer."],
        ["Open a lower match you keep looking at","Compare the two career cards. Look at their strongest interests, then read the duties. If you enjoy investigating (I) and doing practical work (R), diagnosing a problem might appeal in both settings. You might only want to spend long stretches in one of them. That distinction is worth keeping."],
        ["Take your question to real vacancies","Read two adverts with the same title. Circle repeated tasks and underline the condition you care about most. If an advert says “project follow-up”, ask what new colleagues spent most time following up last month. Was it people, records or issues on site?"]
      ],
      evidence:"Research distinguishes choosing a career from enjoying a job. The percentage describes similar interest patterns and cannot estimate your chances of being hired. Explore close scores together.",
      question:"If you hid the titles and rankings and read only the daily tasks, which card would you open first?",
      practice:"Save two cards. For each, write one duty you want, one condition you still need to check and one place to check it. Read those three lines first next time."
    }
  },
  {
    slug:"how-much-helping",code:"SIA",sources:["25","18","11"],
    tc:{
      category:"在職",title:"我很喜歡幫人，為甚麼下班後一句話也不想說？",
      lead:"你真心為對方鬆了一口氣，也真心盼望下一段時間可以安靜一點。這兩個感受，值得放在一起看。",
      sections:[
        ["把「與人相處」拆開","S 可能讓你很享受陪一個人慢慢整理思緒。整天接連回應陌生人的查詢、游說大家作決定、逐一記錄跟進事項，卻是幾種不同的工作。先分清楚消耗你的是接觸的人數、轉換速度，還是某一種責任。"],
        ["留意排在後面的興趣有沒有空間","以 SIA 為例，有人最期待的是聆聽之後，留一段時間追查原因（I），再用自己擅長的文字或圖像把事情說清楚（A）。若每天只有不停接聽和轉介，你可能掛念的正是後面那一段。試想想你的第二、三個字母各需要甚麼時間。"],
        ["跟同事談一個可試的安排","找一項可以商量的小改動。例如把相連的會面之間留出整理時間，或輪流負責即時查詢。說出你想保留哪項服務，也商量如何觀察輪候時間和交接是否受到影響。若人手或工作量才是困難，也值得直接提出。"]
      ],
      evidence:"研究發現，同一類活動比期望多或少，和滿意度的關係可以不同。興趣代碼不能診斷疲累的成因，也無法推算理想工時。",
      question:"如果明天可以多留半小時給一件事，哪件事會令你重新期待上班？",
      practice:"連續幾個工作天，記下最想保留和最需要休息的兩段時間。看看當時的任務、節奏和支援有甚麼不同，再和同事討論。"
    },
    en:{
      category:"At work",title:"I love helping people. Why do I want silence after work?",
      lead:"You feel genuinely relieved for the person you helped. You also hope the next half hour will be quiet. Both feelings deserve a little attention.",
      sections:[
        ["Unpack “working with people”","With S, you may enjoy sitting with one person while they gather their thoughts. Answering a stream of unfamiliar callers, persuading a group to decide and logging every follow-up are different jobs. Which takes the most out of you, the number of people, the switching or a particular responsibility?"],
        ["Is there room for your other interests?","For someone exploring SIA, part of the pleasure might come after listening. There is time to investigate what happened (I), then find the words or images that make it clear (A). If the day ends with calls and referrals, that missing stretch of work may be what you long for. What time would your second and third letters ask for?"],
        ["Talk about one change you could try","Could colleagues rotate live enquiries or leave space between meetings for follow-up? Name the service you want to protect and agree how to check waiting times or handovers. If workload or staffing is the problem, it is fair to name that too."]
      ],
      evidence:"Too much and too little of an activity can relate differently to satisfaction. An interest code cannot diagnose fatigue or tell you how many hours to work.",
      question:"If you could make half an hour for one task tomorrow, what would help you look forward to work again?",
      practice:"For a few days, note a stretch of work you want to keep and one after which you need a break. Compare the tasks, pace and support. Bring that observation to a colleague."
    }
  },
  {
    slug:"family-conversation",code:"EAC",sources:["26","27","03"],
    tc:{
      category:"家人與生涯",title:"想讓家人明白我喜歡甚麼，從哪裏說起？",
      lead:"你說「我想試試設計」，家人問「將來做甚麼？」你想談一件令你眼睛發亮的事，對方可能已經想到幾年後的生活。",
      sections:[
        ["先講一件你願意重複的事","與其只讀出三個字母，不妨說說上次做完一份功課，你為甚麼願意再花一個晚上修改。也許你喜歡把意念畫出來，也許你更享受向人推介、爭取支持。讓家人有機會聽見那個分別。"],
        ["把擔心也寫進來","問問家人，聽到這個選擇，最想先弄清甚麼？再說出你自己在意的條件。穩定的時間、負擔得起的學費、成長空間，都可以跟喜歡的活動並列。即使看法仍不同，也可以先同意要查哪項資料。"],
        ["一起看一段香港職業短片","在教育局的生涯規劃資源中按興趣字母找一段短片。各自記下一件意料之外的日常工作，以及一項短片沒有提到的現實條件。下一步可以向院校查核入學途徑，或問從業員最初一年通常負責甚麼。"]
      ],
      evidence:"教育局分別提供職業興趣和工作價值的探索材料。兩者可以一起討論。家人看到的風險和你感到的興趣，都不宜只靠三個字母判斷。",
      question:"如果今天暫時不用說服對方，你最希望家人聽懂哪一件關於你的事？",
      practice:"輪流完成兩句話。「我想保留的是……」和「我還想查清的是……」。約定下一次談話前，各找一項資料帶回來。"
    },
    en:{
      category:"Family conversations",title:"How do I help my family understand what I love?",
      lead:"You say you would like to try design. Someone asks, “What job will that lead to?” You want to talk about something that lights you up. They may already be picturing your life in five years.",
      sections:[
        ["Begin with something you would repeat","Tell them what made you spend another evening revising an assignment. Perhaps you loved drawing an idea into existence. Perhaps you most enjoyed pitching it and gaining support. Let your family hear the difference before you show them the three letters."],
        ["Make room for a worry","Ask which part of this choice they would most like to understand. Share a condition you care about too. Predictable hours, affordable tuition and room to grow can sit beside the activities you love. You might still disagree about the choice and agree about what to check."],
        ["Watch a Hong Kong career video together","Use the Education Bureau resources to find an occupation by interest. Each of you can note one unexpected daily task and one practical concern the video leaves open. Check a programme’s entry routes or ask a worker what they did during their first year."]
      ],
      evidence:"Hong Kong’s Education Bureau offers separate material on interests and work values. Both belong in the discussion. A code alone cannot settle the risks or priorities you each see.",
      question:"If nobody had to win the conversation today, what is the one thing you would most like them to understand about you?",
      practice:"Take turns finishing “I want to keep…” and “I still want to find out…” Agree on one piece of information each of you can bring to the next conversation."
    }
  },
  {
    slug:"many-interests",code:"SAI",sources:["28","29","30"],
    tc:{
      category:"還在考慮的時候",title:"幾項興趣都很接近，我真的沒有方向嗎？",
      lead:"朋友看完報告，馬上說「這就是我」。你卻把幾個角色來回看了幾遍。每一個都有一句，讓你想起自己。",
      sections:[
        ["留意那些你不想刪掉的部分","如果 S 和 A 很接近，可能你喜歡陪人慢慢說出感受，也享受替一份難以言喻的心情找到合適的表達。哪怕今天不用決定先後，你希望將來的生活保留這兩件事嗎？"],
        ["把肯定和猶豫分開寫","「我想讓平常不敢發言的人也有機會表達」可以是一個很清楚的方向。至於自己想多花時間跟他們相處，還是設計讓他們容易參與的活動，仍然可以慢慢比較。這兩句放在一起，能讓別人知道怎樣幫你。"],
        ["找出第三個字母帶來的問題","如果第三項是 I，你也許會想弄清不同的人為甚麼願意開口。留意你最常在甚麼時候主動追問原因。那份好奇，會不會正好把兩種興趣連起來？"]
      ],
      evidence:"研究對六類興趣的支持，跟能否從分數差距推斷方向清晰程度，是兩回事。一項高中生研究未發現兩者有關，結果受樣本限制。",
      question:"如果不用先說出一個職業名稱，關於將來想做的事，你已經可以肯定哪一句？",
      practice:"寫下「我希望有機會……」和「我還想比較……」。下次有人問你將來想做甚麼，試試把這兩句一起告訴他。"
    },
    en:{
      category:"Still deciding",title:"My scores are close. Do I really lack direction?",
      lead:"A friend reads one description and says, “That’s me.” You keep going back to three different pages. Each has a sentence you recognise.",
      sections:[
        ["Keep the parts you would miss","If S and A are close, you might love helping people find the courage to speak and finding a way to express a difficult feeling. Would you want room for both in your life, even if you never had to put them in order?"],
        ["Write down what you know already","“I want quieter people to have a voice” is a clear direction. You may still wonder how much time you want to spend with them and how much you would enjoy designing activities they can join. Say both things out loud. Someone listening now has a much better idea of how to help."],
        ["Listen for your third letter","If I is third, perhaps you keep wondering why different people feel ready to speak. When do you find yourself asking that question without being prompted? Could that curiosity connect two interests you thought were separate?"]
      ],
      evidence:"Support for the six themes tells us little about clarity of direction from score gaps. One study of a particular group of secondary students found no association between differentiation and vocational identity.",
      question:"Without naming a job, what can you already say with confidence about the work you want to do?",
      practice:"Finish “I want a chance to…” and “I’m still comparing…” The next time someone asks about your future, try giving them both sentences."
    }
  }
];
