import type { Lang } from "../types/career.ts";
import type { Topic } from "./references.copy.ts";

// Each row follows the three letters on one character card. Only the
// unassigned guide uses a general sentence without a code.
export type Criteria = readonly [string, string, string];
type Case<T> = Record<Topic,Record<Lang,readonly [advice:T, question:string]>>;

export const openCases:Case<string> = {
  study:{
    tc:["比較課程時，分開考慮學習內容和評核方式。","如果成績相同，哪門課的日常學習方式更吸引你？"],
    en:["Separate the subject of a course from the way you would be assessed.","If your marks were the same, which course would you enjoy studying each week?"],
  },
  hobby:{
    tc:["有些興趣靠新鮮感吸引人，有些要熟習後才有樂趣。","即使進步放慢，你還會想花時間做甚麼？"],
    en:["Some interests start with novelty and others grow with familiarity.","What would you still enjoy if your progress slowed down?"],
  },
  search:{
    tc:["職稱相近的工作，每天接觸的人和要處理的問題可能很不同。","一星期內佔最多時間的職責，哪些會令你期待上班？"],
    en:["Similar job titles can hide different demands on your time and attention.","Which of the main weekly responsibilities would you look forward to?"],
  },
  work:{
    tc:["一項職責做得熟練，也可能令你感到疲累。","有哪些工作完成後很有滿足感，你卻不想每天重複？"],
    en:["A responsibility you handle well can still be tiring.","Which tasks feel satisfying to finish but would be hard to enjoy every day?"],
  },
};

export const lifeCases:Record<string,Case<Criteria>> = {
  RIA: {
    study: {
      tc: [["親手實作的時間充足", "有機會試驗及解釋結果", "可用原創作品展示所學"], "如果可以親手做出作品，你會想追問背後的原理，再用自己的設計試一次嗎？"],
      en: [["Make something yourself", "Test and explain what works", "Show your learning through an original design"], "After making something yourself, would you want to explore how it works and test a design of your own?"],
    },
    hobby: {
      tc: [["享受練出手感的過程", "好奇技巧如何影響效果", "喜歡發展自己的風格"], "如果技巧已經純熟，還有多少創作空間才值得你繼續鑽研？"],
      en: [["Enjoy the physical craft", "Explore how technique affects the result", "Develop a style of your own"], "Once you master a technique, how much creative freedom would keep you interested?"],
    },
    search: {
      tc: [["親身參與實作", "有時間研究改良的方向", "有權提出和試做新設計"], "可以親手試驗的工作，還要有多少設計自由，才值得你長期投入？"],
      en: [["Stay involved in making things", "Investigate possible improvements", "Get a say in the design"], "In a job with hands-on testing, how much design freedom would keep you interested over time?"],
    },
    work: {
      tc: [["先試出可行的做法", "分辨限制來自何處", "在可變的部分嘗試新構思"], "當你已經試出一個有效的做法，甚麼會令你想再創作另一種解法？"],
      en: [["Try a workable approach", "Find out which limits actually matter", "Use that freedom to invent alternatives"], "Once you know why an approach works in practice, what would make you want to design an alternative?"],
    },
  },
  RIS: {
    study: {
      tc: [["親自操練實用技巧", "分析常見困難的成因", "有機會互相示範和教學"], "學習實用技巧時，有機會向別人解釋原理，會令你想學得更深入嗎？"],
      en: [["Practise a useful skill", "Study why people find parts of it difficult", "Take turns teaching each other"], "Would a chance to explain why a practical skill works make you want to study it in more depth?"],
    },
    hobby: {
      tc: [["享受把技巧練熟", "留意每個人遇到的難處", "樂於陪初學者找到方法"], "親自試出一套方法後，你會想繼續鑽研原理，還是陪初學者跨過同一難關？"],
      en: [["Practise until a skill feels natural", "Explore why beginners struggle", "Help a newcomer progress"], "After mastering a technique, would you explore how it works or help someone over the same hurdle?"],
    },
    search: {
      tc: [["能直接處理實際需要", "可以調查問題的根源", "有時間指導使用者"], "你希望工作時間有多少用來查明原因，又有多少用來幫人掌握解決方法？"],
      en: [["Work directly on practical needs", "Investigate underlying causes", "Spend time coaching the people you help"], "How much time would you like for investigating causes and how much for helping people solve problems themselves?"],
    },
    work: {
      tc: [["先協助對方處理當前困難", "一起找出障礙所在", "按對方意願讓他親自嘗試"], "回想上次你幫人處理難題，最有滿足感的是解決了問題、查明了原因，還是對方終於學懂？"],
      en: [["Offer hands-on help", "Find the source of the difficulty together", "Let the learner decide how much to try alone"], "Think of a time you helped someone. Did you most enjoy solving the problem, finding its cause or teaching them?"],
    },
  },
  RIE: {
    study: {
      tc: [["親自測試可行的方案", "學習判斷證據是否可靠", "練習為改善建議爭取支持"], "如果可以親自驗證做法，也要說服別人採用，你會更期待哪部分？"],
      en: [["Try a practical solution", "Learn to judge the evidence for it", "Make a case for adopting it"], "Would you look forward more to testing an approach yourself or to convincing others to adopt it?"],
    },
    hobby: {
      tc: [["享受看得見的進步", "追究甚麼方法最有效", "喜歡帶動同伴嘗試新做法"], "找出更有效的做法後，你有多想說服其他人也試用？"],
      en: [["See tangible progress", "Find out what led to it", "Encourage others to try your approach"], "After discovering a better method, how much pleasure would you get from persuading others to try it?"],
    },
    search: {
      tc: [["能親身參與前線工作", "有機會分析實際成效", "能參與資源和方向的決定"], "如果只能提出改善建議，最後由別人決定是否採用，你會感到滿足嗎？"],
      en: [["Do hands-on work", "Examine what changes the results", "Influence decisions on priorities and resources"], "Would you enjoy developing improvements if someone else always decided whether to adopt them?"],
    },
    work: {
      tc: [["先取得實際成果", "查證成果能否在其他條件下重現", "據此商議推廣範圍"], "你已經知道改動有效，但要讓同事願意跟隨，還需要回應他們哪些顧慮？"],
      en: [["Show a working result", "Check where else it holds up", "Negotiate how far to extend it"], "Even when a change works, what concerns might stop colleagues from adopting it?"],
    },
  },
  RIC: {
    study: {
      tc: [["有充足機會反覆實作", "學習比較結果的差異", "練習記錄和核對關鍵條件"], "你較喜歡憑手感判斷進步，還是有清楚的紀錄讓你比較不同做法？"],
      en: [["Practise a technique repeatedly", "Explain variations in results", "Keep and check records of key conditions"], "Would you rather judge your progress by feel or use consistent records to compare different methods?"],
    },
    hobby: {
      tc: [["重複練習也有滿足感", "愛追查表現起伏的原因", "享受整理自己的進度紀錄"], "同樣練習一門技藝，能夠穩定地重現好表現，對你有多重要？"],
      en: [["Enjoy the practice itself", "Explore why performance varies", "Keep a record of progress"], "How much of the pleasure of practice comes from being able to get a good result consistently?"],
    },
    search: {
      tc: [["能親自監察實作成果", "獲准查明品質不穩的原因", "能參與訂立檢查程序"], "你較想處理每次都不同的難題，還是找出令工作質素穩定的方法？"],
      en: [["See the physical results of your work", "Investigate inconsistent quality", "Help define checks and procedures"], "Would you prefer a different practical problem each time or a chance to make results more consistent?"],
    },
    work: {
      tc: [["先試出穩定的做法", "驗證哪些差異最重要", "只把必要的檢查列入程序"], "甚麼情況值得統一做法，甚麼情況要容許同事按現場需要自行判斷？"],
      en: [["Find a reliable technique", "Test which variations matter", "Keep essential checks in the procedure"], "Which decisions need a common standard and where should colleagues use their own practical judgement?"],
    },
  },
  RAI: {
    study: {
      tc: [["反覆操練不同技法", "嘗試表達同一意念的多種形式", "研究效果為何有別"], "創作遇到瓶頸時，了解材料和手法的原理，能否令你重拾興趣？"],
      en: [["Practise a range of techniques", "Express an idea in several forms", "Study why the effects differ"], "When a creative skill gets difficult, would studying how materials or techniques work revive your interest?"],
    },
    hobby: {
      tc: [["享受親手改變作品的過程", "對微細的美感差異有興趣", "喜歡追究差異怎樣產生"], "除了享受親手創作，你有多想弄懂不同手法為何會產生不同效果？"],
      en: [["Shape the work yourself", "Notice subtle differences in style", "Explore what produces them"], "How much do you enjoy working out why different techniques produce different creative effects?"],
    },
    search: {
      tc: [["親身參與製作", "能選擇表達風格", "有空間研究陌生的技法"], "如果工作只容許按樣製作，很少有機會試驗新手法，你會失去多少興趣？"],
      en: [["Take part in production", "Make aesthetic choices", "Research unfamiliar methods"], "How much appeal would a creative job lose if it offered little time to experiment with techniques?"],
    },
    work: {
      tc: [["保留親手試做的機會", "先確定想表達的感覺", "比較不同技法對表達的影響"], "進一步試驗可以改善成品的哪一點，還是主要滿足你對手法的好奇心？"],
      en: [["Make your own trials", "Decide what feeling to convey", "Compare how techniques change its impact"], "What could further experimentation improve for the person using the work, beyond satisfying your own curiosity?"],
    },
  },
  RAS: {
    study: {
      tc: [["有機會親手試做", "學習用設計傳達感受", "聆聽使用者的親身感受"], "學習製作時，知道誰會使用成品、他們有甚麼需要，會改變你的投入程度嗎？"],
      en: [["Build and refine your work", "Study how design conveys feeling", "Listen to the people who use it"], "When learning to make something, how much does knowing who will use it and what they need matter to you?"],
    },
    hobby: {
      tc: [["喜歡親手完成一件作品", "享受為特定的人構思風格", "在意對方感到被理解"], "為某個人而創作，會讓你更投入，還是減少自由發揮的樂趣？"],
      en: [["Finish a piece by hand", "Create with someone’s taste in mind", "Help them feel understood"], "Does making something for another person add meaning or take away some of the creative freedom?"],
    },
    search: {
      tc: [["保留實際製作的職責", "能因人而異地設計", "有機會直接了解服務對象"], "你較想親自聽取用家的需要，還是依照別人整理好的要求專心製作？"],
      en: [["Keep a hands-on role", "Adapt designs for individuals", "Meet the people you serve"], "Would you prefer direct contact with users or more time to make something from a brief prepared by others?"],
    },
    work: {
      tc: [["邀請對方試用成果", "讓對方表達審美偏好", "按他感到困難的地方調整"], "按對方的喜好調整作品時，哪些技術或設計原則值得你堅持？"],
      en: [["Let people try the work", "Invite their aesthetic preferences", "Adapt it to what they find difficult"], "When adapting work to someone's preferences, which standards of craft or design would you protect?"],
    },
  },
  RAE: {
    study: {
      tc: [["有實際製作經驗", "可發展個人作品系列", "能練習向不同對象推介"], "你希望學習成果主要按手藝評價，還是也想練習說明設計的價值？"],
      en: [["Learn through making", "Create a collection in your own style", "Practise pitching it to different audiences"], "Would you prefer feedback on craft alone or also on how well you explain the value of your design?"],
    },
    hobby: {
      tc: [["投入手藝本身", "喜歡別人認出自己的風格", "想主動尋找欣賞作品的人"], "自己選擇創作方向和讓人認同作品，哪方面更能令你堅持下去？"],
      en: [["Enjoy the craft itself", "Develop a signature style", "Reach people who would value it"], "What keeps you going longer, choosing your own style or seeing others get behind your work?"],
    },
    search: {
      tc: [["能親手把關製作", "保有創作決定權", "參與推廣和議價"], "如果職位也要推廣自己的作品，你會覺得多了發揮空間，還是少了創作時間？"],
      en: [["Control how the work is made", "Retain creative decisions", "Help promote and price it"], "Would promoting what you make add welcome influence or take time from the craft you enjoy?"],
    },
    work: {
      tc: [["展示製作難度", "指出風格獨特之處", "據此商議合理的時間和條件"], "當容易得到認同的做法跟個人風格有距離，你願意調整到甚麼程度？"],
      en: [["Show the work involved", "Explain what makes the style distinctive", "Negotiate realistic terms"], "How far would you adapt your own style to make your work easier for others to accept?"],
    },
  },
  RAC: {
    study: {
      tc: [["反覆練習以提升準確度", "學習辨認風格上的細節", "按清晰準則自我檢查"], "清晰的技術要求會帶給你創作的信心，還是令你太着意符合標準？"],
      en: [["Practise for precision", "Recognise details that define a style", "Check against clear criteria"], "Do clear technical requirements give you creative confidence or make you focus too much on meeting the standard?"],
    },
    hobby: {
      tc: [["喜歡看見手藝日漸純熟", "享受創作互相呼應的作品", "樂於整理做法供日後參考"], "固定的練習方式能讓你更專心創作，還是容易令你失去新鮮感？"],
      en: [["Refine your technique", "Make pieces that work together", "Keep track of how to recreate a finish"], "Does a regular way of practising free you to create or make the craft feel too predictable?"],
    },
    search: {
      tc: [["直接參與細緻製作", "能為整體風格把關", "有明確的交付和檢查標準"], "你希望工作既有穩定的質素要求，又有多少空間讓你決定造型和做法？"],
      en: [["Do detailed hands-on work", "Take care of visual consistency", "Work to clear quality standards"], "Alongside reliable quality standards, how much control do you want over style and technique?"],
    },
    work: {
      tc: [["找出最影響成品的操作", "保留有意的風格差異", "記錄必須一致的細節"], "哪些細節值得每次保持一致，哪些變化反而能令作品更有特色？"],
      en: [["Identify key practical steps", "Preserve deliberate variations in style", "Document what must stay consistent"], "Which details need consistency, and where would variation give the work more character?"],
    },
  },
  RSI: {
    study: {
      tc: [["有親身操作的訓練", "練習因應個人需要調整協助", "學習評估成效的差異"], "你會想深入了解為甚麼同一種示範對某些人有用，對其他人卻沒有嗎？"],
      en: [["Gain practical experience", "Adapt help to different needs", "Study why results vary"], "How curious are you about why the same practical demonstration helps some learners more than others?"],
    },
    hobby: {
      tc: [["享受實地參與", "喜歡幫同伴克服難關", "想了解哪種協助最有效"], "陪別人練習時，了解對方為何遇到困難，對你本身有吸引力嗎？"],
      en: [["Take an active part", "Help others past a hurdle", "Explore which kind of help works"], "When practising with someone else, how interested are you in finding out why they get stuck?"],
    },
    search: {
      tc: [["直接處理日常困難", "能與受助者保持接觸", "有機會追查問題再現的原因"], "你希望有時間了解別人為何遇到困難，還是喜歡快速處理更多實際需要？"],
      en: [["Tackle practical difficulties", "Stay in touch with those you help", "Investigate why problems return"], "Would you prefer time to understand why someone struggles or more chances to give immediate practical help?"],
    },
    work: {
      tc: [["先減輕眼前的不便", "問清楚對方想恢復甚麼活動", "查明甚麼仍然妨礙他"], "甚麼跡象會提醒你，對方需要另一種支援，而非再聽一次相同的解釋？"],
      en: [["Ease the immediate difficulty", "Ask what the person wants to do again", "Identify what still gets in the way"], "What signs tell you a different kind of support would help more than another explanation?"],
    },
  },
  RSA: {
    study: {
      tc: [["親身練習和示範", "有機會帶領同伴學習", "可自行設計教學表達方式"], "學習一門手藝時，能構思自己的示範方式，會否令你更樂於教人？"],
      en: [["Practise and demonstrate a skill", "Guide peers as they learn", "Design your own teaching materials"], "Would freedom to invent your own way of demonstrating a skill make you more interested in teaching it?"],
    },
    hobby: {
      tc: [["喜歡身體力行", "享受陪新手一起學", "愛把熟悉的技巧演繹得有趣"], "同別人一起動手做時，可以各自發揮創意，對你有多重要？"],
      en: [["Engage in physical practice", "Learn alongside a beginner", "Invent playful demonstrations"], "How much does it matter that everyone can add a personal touch to a shared hands-on interest?"],
    },
    search: {
      tc: [["保留親身示範的時間", "能接觸不同學習需要的人", "可自創示範和講解方式"], "讓你按個別需要自行設計指導方法，會令一份實務工作吸引多少？"],
      en: [["Demonstrate skills in person", "Work with diverse learners", "Create ways to illustrate a technique"], "How much would the freedom to design your own ways of teaching people add to a practical role?"],
    },
    work: {
      tc: [["讓人看見關鍵動作", "根據學習者的反應調整節奏", "用不同形式表達同一重點"], "你最喜歡的示範方式，跟對方覺得最容易掌握的方式有甚麼差別？"],
      en: [["Show the essential movement", "Match the learner’s pace", "Illustrate one idea in several ways"], "Where might your favourite way of demonstrating a skill differ from the way someone finds easiest to learn?"],
    },
  },
  RSE: {
    study: {
      tc: [["親身參與實務訓練", "有機會輔導初學者", "可負責招募和帶領小組"], "比較實習機會時，你多想由親自助人逐步學會帶領其他人提供支援？"],
      en: [["Train through practice", "Mentor beginners", "Recruit and lead a group"], "How important is a chance to move from helping people directly to leading others during practical training?"],
    },
    hobby: {
      tc: [["享受與人一起動手", "願意花時間陪新人適應", "主動發起共同活動"], "帶領別人練習的責任會增加你的投入感，還是擠走自己練習的樂趣？"],
      en: [["Share a physical activity", "Help newcomers settle in", "Initiate group activities"], "Would responsibility for leading others add to your enjoyment or crowd out your own practice?"],
    },
    search: {
      tc: [["有實際操作的職責", "工作包括帶領新手", "可以為參與者爭取資源"], "你想長期親自助人，還是逐漸負責帶領和培訓提供實際支援的人？"],
      en: [["Stay hands-on", "Support new participants", "Secure resources for them"], "Would you prefer to keep helping people directly or gradually take charge of training others to do it?"],
    },
    work: {
      tc: [["以親身參與建立信任", "協助同伴克服起步困難", "邀請他們承擔合適的責任"], "哪些困難需要你帶頭處理，哪些可以留給同事嘗試，讓他們建立信心？"],
      en: [["Build trust by joining in", "Help peers get started", "Invite them to take responsibility"], "Which difficulties need your lead, and which could colleagues tackle themselves to build confidence?"],
    },
  },
  RSC: {
    study: {
      tc: [["有實際操作的機會", "懂得聆聽接受協助的人", "學習清楚記錄和交接"], "有機會持續了解別人學得怎樣，會比只示範一次更吸引你嗎？"],
      en: [["Practise giving hands-on assistance", "Listen to people receiving help", "Learn clear handovers"], "Would seeing how someone's skills develop over time interest you more than giving a single demonstration?"],
    },
    hobby: {
      tc: [["享受實際出力", "喜歡照顧同伴的需要", "樂意定期分擔固定任務"], "一項實用興趣如果有固定伙伴和穩定進度，會更容易讓你長久投入嗎？"],
      en: [["Make a practical contribution", "Look after others’ needs", "Take on a regular duty"], "Would a regular partner and steady progress help you stay interested in a practical skill?"],
    },
    search: {
      tc: [["可直接協助處理日常需要", "能了解服務對象的意願", "有明確的跟進和轉介程序"], "持續跟進同一批人的進展，和即時回應不同人的需要，哪樣更吸引你？"],
      en: [["Give practical assistance", "Understand people’s preferences", "Use clear follow-up and referral procedures"], "Would you prefer following the same people's progress or responding to a wider variety of immediate needs?"],
    },
    work: {
      tc: [["先處理最迫切的不便", "與對方確認還需要哪種支援", "記清誰負責下一步"], "哪些支援需要你親自跟進，哪些只要交代清楚就可以放心交給同事？"],
      en: [["Address the immediate need", "Confirm what help is still wanted", "Record who will follow up"], "Which commitments need your personal follow-up and which could a colleague handle with a clear handover?"],
    },
  },
  REI: {
    study: {
      tc: [["有實地操作機會", "可以帶隊選擇執行方案", "學習如何公平比較成效"], "在實務學習中，評估不同做法的成效，和決定大家用哪一種，哪樣更吸引你？"],
      en: [["Gain field experience", "Lead decisions on how to proceed", "Learn to compare results fairly"], "In practical training, would you prefer comparing approaches or taking responsibility for choosing one?"],
    },
    hobby: {
      tc: [["享受親身挑戰", "願意帶領同伴訂目標", "好奇表現背後的原因"], "有權決定做法時，你較享受即時嘗試，還是先了解哪種做法最有效？"],
      en: [["Take on a physical challenge", "Set goals for a group", "Investigate what affects performance"], "When the method is up to you, do you prefer getting started or finding out what is likely to work best?"],
    },
    search: {
      tc: [["掌握前線實況", "能調配資源試行改變", "可取得評估成效的資料"], "比較實務主管職位時，你願意為了有更多決定權而減少親自查證的時間嗎？"],
      en: [["Stay close to front-line work", "Direct resources towards a trial", "Get evidence to evaluate its impact"], "In a supervisory role, would you trade time to investigate problems yourself for more authority over decisions?"],
    },
    work: {
      tc: [["親手試過才提出改善", "帶領團隊決定改動範圍", "用結果檢視原先判斷"], "哪項新資料足以令你改變原定做法，即使團隊已經投入不少時間？"],
      en: [["Try the work yourself", "Lead a decision about what to change", "Test the judgement against results"], "What new evidence would make you change a practical decision after the team has invested time in it?"],
    },
  },
  REA: {
    study: {
      tc: [["親手做出可用的成果", "爭取構思被採納", "學習用設計表達特色"], "學習主導實務工作時，你希望有多少空間發展自己的設計風格？"],
      en: [["Create a working result", "Win support for your proposal", "Learn to express its character through design"], "When learning to take charge of practical work, how much freedom do you want to develop a design style?"],
    },
    hobby: {
      tc: [["享受試做新事物", "想把成果推介給更多人", "愛探索不同的呈現風格"], "如果實際成果由你負責，你也希望由自己決定作品的風格嗎？"],
      en: [["Make something new", "Introduce it to a wider audience", "Experiment with presentation styles"], "If you take charge of the practical result, how much say do you also want over the style?"],
    },
    search: {
      tc: [["能參與實作和試用", "有機會主導推出新方案", "可以決定部分創意方向"], "你較想主導製作方式，還是同時對創意方向有決定權？"],
      en: [["Make and try out ideas", "Lead the introduction of new work", "Shape its creative direction"], "Would you be satisfied directing production or do you also want a say in the creative direction?"],
    },
    work: {
      tc: [["以實作說明想法", "與支持者商議取捨", "保留最能代表意念的設計"], "當你有明確的設計想法，還會在哪些地方讓同事試用自己的做法？"],
      en: [["Show an idea in use", "Negotiate trade-offs with backers", "Protect the design choices that define it"], "When your design vision is clear, where can others still experiment with their own methods?"],
    },
  },
  RES: {
    study: {
      tc: [["有團隊實作訓練", "練習領導和分工", "學習按同伴的需要給予指導"], "實習若要兼顧工作進度和初學者的需要，你最想學好哪一方面？"],
      en: [["Learn through group practice", "Lead and delegate", "Coach people at different levels"], "What would you most want to learn on placement, keeping work on track or supporting less experienced people?"],
    },
    hobby: {
      tc: [["喜歡身體力行", "享受帶隊迎接挑戰", "看見新人進步也有滿足感"], "帶領大家一起動手時，同伴愈來愈有信心，會給你多少滿足感？"],
      en: [["Join the physical activity", "Lead a group challenge", "Help newcomers improve"], "When you lead a practical activity, how much does seeing others gain confidence matter to you?"],
    },
    search: {
      tc: [["仍有親身操作的機會", "有權安排前線分工", "帶領和培育新人受到重視"], "如果晉升後較少機會親手示範和培育新人，你還會想走管理路線嗎？"],
      en: [["Keep practical duties", "Direct the team’s work", "Get time to mentor newcomers"], "Would promotion still appeal if it meant fewer opportunities to demonstrate skills and coach newcomers?"],
    },
    work: {
      tc: [["親自示範關鍵技巧", "委派有發展空間的任務", "逐步減少對方所需的協助"], "趕進度時，哪些工作值得留給初學者練習，即使自己做會快一點？"],
      en: [["Show the core skill", "Delegate meaningful responsibilities", "Help people rely less on your support"], "Which responsibilities are worth letting beginners practise even when doing the work yourself would be quicker?"],
    },
  },
  REC: {
    study: {
      tc: [["安排實地操作", "有機會分配人手和資源", "練習編排進度和核對成果"], "如果實習還要你管理時間和資源，會令你更投入還是分散學習技術的注意力？"],
      en: [["Work in a practical setting", "Allocate people and resources", "Plan schedules and check delivery"], "Would managing time and resources on a placement add to your interest or distract from learning the craft?"],
    },
    hobby: {
      tc: [["享受完成具體挑戰", "喜歡組織同伴一起完成", "樂於安排時間和所需物品"], "親手完成一件事和掌握整個過程的進度，哪種感覺最令你回味？"],
      en: [["Finish a tangible challenge", "Organise a team to tackle it", "Plan time and equipment"], "Do you most enjoy the hands-on result or the sense of keeping the whole effort on track?"],
    },
    search: {
      tc: [["直接參與現場工作", "可決定資源優次", "有可靠紀錄支援進度管理"], "管理預算、進度和風險會令你更享受實務工作，還是令你離技術愈來愈遠？"],
      en: [["Stay involved on site", "Set priorities for resources", "Use dependable progress records"], "Would managing costs, timing and risk add to the appeal of practical work or pull you away from it?"],
    },
    work: {
      tc: [["親自確認實際工作量", "商議可行的交付承諾", "記錄分工和期限"], "哪些要求是確保成果所必需，哪些只是令你覺得一切在掌握之中？"],
      en: [["Check the workload first-hand", "Negotiate realistic commitments", "Document responsibilities and deadlines"], "Which controls protect the result and which mainly make you feel that everything is under control?"],
    },
  },
  RCI: {
    study: {
      tc: [["反覆練習準確操作", "用清楚的標準自我檢查", "研究看似合格卻結果不同的原因"], "有了清晰的標準後，你還想學懂標準背後的原因，才覺得掌握了技術嗎？"],
      en: [["Practise precision", "Check your work against clear standards", "Study why similar attempts give different results"], "Do you need to understand why a standard exists before you feel you have mastered the practical skill?"],
    },
    hobby: {
      tc: [["享受提升準確度", "喜歡逐次記錄表現", "樂於研究偶爾的失準"], "進步慢下來時，找出原因本身還能令你享受練習嗎？"],
      en: [["Refine physical accuracy", "Log performance over time", "Investigate an unexpected miss"], "When progress slows, is working out why rewarding enough to keep you practising?"],
    },
    search: {
      tc: [["有精細操作的職責", "要求和檢查程序清晰", "有機會分析異常結果"], "你希望工作着重準確執行，還是也給你時間探究偶爾出現的偏差？"],
      en: [["Perform detailed hands-on work", "Follow defined checks", "Analyse unexpected results"], "Do you want a role focused on precision alone or time to investigate occasional variations too?"],
    },
    work: {
      tc: [["核實現場操作", "逐項比對規格和紀錄", "測試造成偏差的可能原因"], "一次偏差值得深入追查，還是要等它形成規律才投入更多時間？"],
      en: [["Verify what was done", "Compare the record with the standard", "Test possible explanations for a discrepancy"], "Is one variation worth investigating or would a recurring pattern justify the extra time?"],
    },
  },
  RCA: {
    study: {
      tc: [["重視實際製作的準確度", "有明確的評核要求", "規格之內可自行設計細節"], "練習準確地完成一項工作時，你希望哪些細節仍可以自行設計？"],
      en: [["Develop practical accuracy", "Work to explicit criteria", "Design details within the brief"], "When learning to work accurately, how much freedom would you like to design the details yourself?"],
    },
    hobby: {
      tc: [["喜歡反覆改善手藝", "按自己的準則檢查成果", "享受細微變化帶來的美感"], "有明確標準的技藝，還要容許你自由發揮到甚麼程度才有趣？"],
      en: [["Practise fine control", "Check a finish against your own standards", "Explore subtle differences in style"], "How much room for personal style would you want in a skill with clear standards?"],
    },
    search: {
      tc: [["實際製作佔一定比重", "驗收要求清楚", "可自行處理影響觀感的細節"], "在標準嚴謹的工作中，可以自行設計哪些細節，才令你覺得仍有創作空間？"],
      en: [["Make things first-hand", "Know what counts as acceptable", "Choose how the finishing details look"], "In a highly standardised job, which details would you still want to design yourself?"],
    },
    work: {
      tc: [["先做出符合用途的成果", "核對不能更改的規格", "在可變部分試出不同風格"], "如何分辨值得保留的個人特色和會令質素不穩定的變化？"],
      en: [["Meet the practical need", "Verify fixed requirements", "Vary the style where there is room"], "How do you distinguish a personal touch worth keeping from variation that makes quality less reliable?"],
    },
  },
  RCS: {
    study: {
      tc: [["親手練習標準做法", "有清楚的步驟供核對", "能陪同學逐步掌握技巧"], "跟同學分享一套可靠的做法，會令你更願意反覆練好基本功嗎？"],
      en: [["Practise a reliable method", "Check steps against a guide", "Help a peer master them"], "Would sharing a reliable method with other learners make repeated practice feel more worthwhile?"],
    },
    hobby: {
      tc: [["喜愛把基本功練好", "享受整理容易遺漏的細節", "願意陪新人反覆嘗試"], "自己掌握了穩定的做法後，分享心得會令你更享受這項興趣嗎？"],
      en: [["Refine the basics", "Organise easily missed details", "Practise alongside newcomers"], "Once you have a reliable method, would passing it on make the activity more enjoyable?"],
    },
    search: {
      tc: [["保留實際操作的時間", "有一致的程序可依循", "能指導較少經驗的同事"], "除了按規格完成工作，你想花多少時間指導別人掌握同樣的技巧？"],
      en: [["Perform practical tasks", "Use consistent procedures", "Support less experienced colleagues"], "Beyond meeting a standard yourself, how much time would you like for teaching others the same skill?"],
    },
    work: {
      tc: [["示範最難掌握的動作", "指出哪些步驟不能遺漏", "讓對方試做並提供回饋"], "如果同事用另一種方法也能穩定達標，你會願意讓他保留自己的做法嗎？"],
      en: [["Demonstrate a difficult technique", "Identify essential checks", "Let others practise with feedback"], "If a colleague meets the standard reliably in another way, how comfortable are you letting them keep that method?"],
    },
  },
  RCE: {
    study: {
      tc: [["累積實務操作經驗", "學會按規格核算所需資源", "練習向決策者提出要求"], "學習按規格完成實務工作時，你也想負責協調大家的進度嗎？"],
      en: [["Build hands-on experience", "Estimate needs from specifications", "Present a request to decision makers"], "When learning to meet practical standards, would you enjoy taking responsibility for the group's progress?"],
    },
    hobby: {
      tc: [["享受完成有難度的實作", "喜歡訂立清晰的完成標準", "願意統籌人手達成目標"], "除了自己穩定進步，你也享受決定大家共同追求甚麼目標嗎？"],
      en: [["Tackle a demanding physical task", "Set a clear standard", "Organise people to reach it"], "Beyond steady personal progress, would you enjoy setting a practical goal for other people too?"],
    },
    search: {
      tc: [["能親身檢視實際進度", "按明確規格驗收", "有權商議時間和人力"], "你較想負責自己作品的質素，還是也想決定團隊怎樣達到共同標準？"],
      en: [["Inspect progress first-hand", "Check against agreed standards", "Negotiate time and staffing"], "Would you prefer responsibility for your own quality or a say in how the team meets a shared standard?"],
    },
    work: {
      tc: [["量度實際工作量", "核對哪些要求必須達到", "用差距說明資源需要"], "哪些質素要求需要你親自把關，哪些可由團隊自行檢查和改善？"],
      en: [["Measure the practical workload", "Verify essential requirements", "Use the gap to negotiate resources"], "Which standards call for your personal oversight and which can the team maintain on its own?"],
    },
  },
  IRA: {
    study: {
      tc: [["自行提出研究問題", "安排親手操作的實驗", "容許自創實驗設計"], "學習驗證一個解釋時，你希望跟隨成熟的方法，還是構思新的驗證方式？"],
      en: [["Frame a research question", "Run your own experiments", "Design an original test"], "When testing an explanation, would you rather learn an established method or invent a new test?"],
    },
    hobby: {
      tc: [["追究意外結果的成因", "自己動手重現現象", "自由改變探索方式"], "親身驗證一個想法之後，還有多少樂趣來自構思自己的做法？"],
      en: [["Explore surprising results", "Reproduce an effect yourself", "Invent another way to explore it"], "After testing an idea for yourself, how much enjoyment comes from inventing a method of your own?"],
    },
    search: {
      tc: [["能追查未解的問題", "參與現場試驗", "可設計全新的測試方法"], "你想親自設計研究方法，還是希望有成熟的方法讓你專心探索新問題？"],
      en: [["Investigate open questions", "Carry out field tests", "Devise new experiments"], "Would you prefer to design your own tests or use established methods to explore new questions?"],
    },
    work: {
      tc: [["先列出幾種可能解釋", "親手試出當中的分別", "構思能揭示盲點的新方法"], "甚麼時候改用新方法能令結果更可信，甚麼時候沿用原來的方法更方便比較？"],
      en: [["Consider competing explanations", "Test where their predictions differ", "Design a fresh way to expose blind spots"], "When would a new method improve the evidence and when would a familiar one make comparisons more useful?"],
    },
  },
  IRS: {
    study: {
      tc: [["學習分析相近的成因", "親自操作和觀察差異", "練習向有需要的人解釋結果"], "了解一個原理能怎樣解決別人的實際困難，會否令你對理論更感興趣？"],
      en: [["Study similar causes", "Observe differences through practical work", "Explain findings to someone seeking help"], "Does seeing how a principle could solve someone's practical difficulty make the theory more interesting?"],
    },
    hobby: {
      tc: [["喜歡從疑問開始探索", "親身試驗不同解釋", "樂於陪別人解開疑惑"], "弄懂一個現象後，跟別人分享發現會令你有更多好奇心嗎？"],
      en: [["Explore a puzzling question", "Try different explanations in practice", "Help others make sense of the result"], "Does helping someone make sense of a discovery leave you with new questions of your own?"],
    },
    search: {
      tc: [["可以深入分析個別問題", "有機會現場查證", "有時間聽取和回應疑問"], "研究工作如果很少接觸受影響的人，你會覺得少了哪一份滿足感？"],
      en: [["Examine individual problems", "Check findings on site", "Make time for people's questions"], "What would you miss if a research role gave you little contact with the people your findings could help?"],
    },
    work: {
      tc: [["先問哪些線索仍未解釋", "親自確認重要細節", "讓對方用自己的話說出理解"], "跟人解釋研究發現之前，你知道對方正面對甚麼實際選擇嗎？"],
      en: [["Look for unexplained clues", "Verify key details yourself", "Invite the person to explain what they understood"], "Before explaining your findings, how clear are you about the decision the other person needs to make?"],
    },
  },
  IRE: {
    study: {
      tc: [["比較不同解釋的證據", "親手完成驗證", "向決策者提出建議"], "在探究過程中，有權決定要驗證哪個問題，對你的學習動力有多重要？"],
      en: [["Weigh competing explanations", "Carry out practical trials", "Make a case to decision makers"], "How important is having a say in which question gets tested to your motivation to learn?"],
    },
    hobby: {
      tc: [["好奇哪種做法更有效", "親身比較成效", "享受說服同伴試用新方法"], "哪種滿足感較持久，親自驗證想法，還是令別人願意採用你的發現？"],
      en: [["Explore what works best", "Try the options yourself", "Persuade a group to try a promising method"], "Which stays with you longer, testing an idea yourself or getting others to act on your findings?"],
    },
    search: {
      tc: [["有空間研究重要疑問", "能參與前線測試", "能影響資源投放"], "你希望有權決定研究方向，還是寧願專心親自查證，讓別人決定優次？"],
      en: [["Investigate consequential questions", "Test ideas in the field", "Influence where resources go"], "Do you want to set research priorities or would you prefer more time to test ideas yourself?"],
    },
    work: {
      tc: [["找出最能改變判斷的疑點", "親自驗證關鍵假設", "說明不同決定各有何代價"], "有了初步結果後，還要排除哪些可能，才值得建議團隊採取行動？"],
      en: [["Identify what could change the decision", "Check the key assumption in practice", "Argue the trade-offs of each option"], "What other explanations would you want to rule out before recommending action on an early result?"],
    },
  },
  IRC: {
    study: {
      tc: [["比較證據是否可靠", "實際操作量度工具", "按一致格式記錄條件"], "親自驗證想法時，嚴謹的紀錄要求會幫助你思考，還是令探索失去樂趣？"],
      en: [["Assess the quality of evidence", "Use measuring tools", "Record conditions consistently"], "When testing an idea yourself, does careful record keeping help you think or take the fun out of discovery?"],
    },
    hobby: {
      tc: [["追蹤細微變化的原因", "反覆動手驗證", "樂於保存可比較的數據"], "你喜歡長期觀察和累積證據，還是解開一個疑問後就想轉換題材？"],
      en: [["Explore small variations", "Repeat a hands-on trial", "Keep comparable observations"], "Do you enjoy gathering evidence over time or does solving one question make you ready for a new subject?"],
    },
    search: {
      tc: [["能調查異常現象", "親手採樣或測量", "有完善的紀錄制度"], "嚴格的研究程序會讓你更有信心，還是令你擔心沒有時間追查意外發現？"],
      en: [["Investigate anomalies", "Collect or measure samples", "Work with traceable records"], "Would rigorous procedures reassure you or leave too little room to pursue unexpected findings?"],
    },
    work: {
      tc: [["分析結果有何出入", "重現關鍵的操作條件", "保留原始讀數和更改紀錄"], "哪些紀錄真正幫助你驗證推論，哪些花了時間卻很少派上用場？"],
      en: [["Examine discrepancies", "Recreate key test conditions", "Preserve original readings and revisions"], "Which records help you test an explanation, and which take time but rarely help you draw a conclusion?"],
    },
  },
  IAR: {
    study: {
      tc: [["追問理論能解釋甚麼", "自己設計表達概念的方式", "有機會製作和測試模型"], "有機會親手把自己的解讀變成作品，會令你更願意鑽研理論嗎？"],
      en: [["Explore what a theory explains", "Design a way to depict it", "Build and test a model"], "Would a chance to make something that expresses your own interpretation draw you further into the theory?"],
    },
    hobby: {
      tc: [["發掘看似無關的事物有何關聯", "嘗試用圖像重新構想", "享受把想法立體地呈現"], "了解一個題材後，親手創作能否讓你發現閱讀時想不到的新問題？"],
      en: [["Look for hidden connections", "Imagine a visual interpretation", "Make a physical version of it"], "Does making something inspired by your research raise questions you would miss through reading alone?"],
    },
    search: {
      tc: [["工作包含概念研究", "能自創展示原理的設計", "可親手驗證預想的效果"], "如果工作主要要求你研究和構思，很少親手做出成果，你會感到滿足嗎？"],
      en: [["Research underlying concepts", "Design original representations", "Try them out by hand"], "How satisfying would an ideas and research role be if you rarely got to make anything yourself?"],
    },
    work: {
      tc: [["分辨現有解釋的不足", "畫出其他可能的關係", "用實物驗證關鍵預測"], "把想法做成實物時，你最想驗證甚麼，哪些細節可以稍後才處理？"],
      en: [["Identify gaps in an explanation", "Sketch alternative relationships", "Test a key prediction with a physical model"], "What do you most need to learn from making an idea tangible, and which refinements can wait?"],
    },
  },
  IAS: {
    study: {
      tc: [["探究容易混淆的觀念", "自由創作解說材料", "與同學互相講解"], "學到複雜的新概念後，你有多想找到能讓初學者也明白的講法？"],
      en: [["Explore confusing concepts", "Create your own explanations", "Teach what you discover to a peer"], "Once you grasp a difficult idea, how interested are you in finding a way to make it clear to a beginner?"],
    },
    hobby: {
      tc: [["深入鑽研有趣的題材", "享受用故事或圖像表達", "回應初學者的疑問"], "深入了解一個題材後，你有多想找到能讓別人也感興趣的表達方式？"],
      en: [["Delve into an intriguing subject", "Express an idea through stories or images", "Answer a beginner's questions"], "How much do you enjoy finding a way to make a subject you study fascinating to someone else?"],
    },
    search: {
      tc: [["需要理解艱深內容", "有權選擇表達形式", "可接觸實際學習者"], "你希望研究成果供同行深入探討，還是有機會親自向初學者解釋？"],
      en: [["Research complex material", "Choose how to present it", "Work directly with learners"], "Would you rather explore findings with specialists or have time to explain the ideas to newcomers?"],
    },
    work: {
      tc: [["找出理解困難的根源", "設計不同的解說角度", "聆聽對方怎樣理解"], "你覺得精彩的解釋，有沒有回應對方真正不明白的地方？"],
      en: [["Investigate a misunderstanding", "Develop a different analogy", "Listen to the learner's interpretation"], "How well does the explanation you find most interesting address what the other person actually finds confusing?"],
    },
  },
  IAE: {
    study: {
      tc: [["分析不同觀點的依據", "提出自己的見解", "在討論中捍衞主張"], "你希望功課着重提出新見解，還是同時要求你說服別人認真考慮它？"],
      en: [["Analyse competing claims", "Develop a fresh interpretation", "Defend it in a discussion"], "Would you prefer to be assessed on originality alone or also on making a persuasive case for your idea?"],
    },
    hobby: {
      tc: [["鑽研有爭議的問題", "用文字表達獨到看法", "享受引發辯論"], "有了自己的解讀後，你較想繼續發掘其他可能，還是爭取別人認同？"],
      en: [["Investigate a disputed question", "Write an original perspective", "Start a debate"], "Once you have an original interpretation, would you rather explore alternatives or win support for it?"],
    },
    search: {
      tc: [["可以質疑既有結論", "鼓勵創作新觀點", "有機會影響議題方向"], "你希望職位容許你提出新見解，也讓你負責說服別人採用嗎？"],
      en: [["Question established conclusions", "Develop unconventional perspectives", "Influence the debate"], "Would you like responsibility for persuading others to use an idea as well as developing it?"],
    },
    work: {
      tc: [["檢視最有力的反證", "重寫大家習慣的說法", "指出新觀點如何影響選擇"], "推介自己最看好的解釋時，你是否同樣願意說明它解答不了的問題？"],
      en: [["Examine the strongest counterevidence", "Reframe a familiar account", "Argue how this changes the choice"], "When advocating an interpretation you favour, how willing are you to explain what it leaves unanswered?"],
    },
  },
  IAC: {
    study: {
      tc: [["從多種資料找出關係", "可自選創作形式", "重視資料分類和引用"], "整理資料來源會幫你發展新觀點，還是令你覺得探索受限制？"],
      en: [["Investigate varied sources", "Choose an original format", "Organise and cite the evidence"], "Does organising your sources help you develop a fresh interpretation or make enquiry feel restrictive?"],
    },
    hobby: {
      tc: [["追尋有趣題材的來龍去脈", "創作自己的圖文解讀", "喜歡整理收藏和索引"], "按自己喜歡的方式整理所見所想，會幫助你發現新觀點嗎？"],
      en: [["Trace a subject's history", "Create a visual or written interpretation", "Catalogue the collection"], "Does organising ideas in your own way help you discover interpretations you would otherwise miss?"],
    },
    search: {
      tc: [["容許探索未明的關係", "有空間設計展示方式", "維護有系統的資料庫"], "除了自由探索，你需要多少有系統的資料和時間安排才能專心研究？"],
      en: [["Explore uncertain links", "Design how to present them", "Maintain organised records"], "Alongside freedom to explore, how much structure in your information and schedule helps you concentrate?"],
    },
    work: {
      tc: [["分辨哪些發現有關連", "設計容易看懂的脈絡", "逐項核對資料來源"], "你現有的分類方法能容納新的解釋，還是會令你忽略不合預期的發現？"],
      en: [["Assess which findings connect", "Design a clear narrative", "Check each source against the record"], "Do your categories leave room for new interpretations or make it harder to notice surprising findings?"],
    },
  },
  ISR: {
    study: {
      tc: [["研究困難背後的因素", "學習聆聽求助者的需要", "親身練習輔助技巧"], "研究人的需要時，親自接觸和嘗試提供支援，對你有多大學習價值？"],
      en: [["Investigate causes of difficulty", "Learn to hear people's needs", "Practise hands-on assistance"], "When studying people's needs, how much would you value direct experience of providing support?"],
    },
    hobby: {
      tc: [["好奇不同人遇到的困難", "享受陪人逐步適應", "親手試用輔助工具"], "討論一個問題時，能夠跟對方一起親身驗證，會增加多少樂趣？"],
      en: [["Explore differences in people's needs", "Help someone adapt", "Try out practical aids"], "How much more satisfying is a discussion when you can test an explanation together?"],
    },
    search: {
      tc: [["能深入了解需要", "可持續接觸服務對象", "能親身試驗支援方法"], "了解別人的需要後，你想親自試行支援方法，還是集中評估甚麼方法有效？"],
      en: [["Research individual needs", "Stay in contact with people receiving help", "Test practical approaches yourself"], "After studying a need, would you rather provide practical support yourself or evaluate different approaches?"],
    },
    work: {
      tc: [["查明影響進展的原因", "與對方商量最希望改善的地方", "一起試用合適的工具"], "哪些推論值得親自向當事人核實，才決定應該提供甚麼協助？"],
      en: [["Investigate what limits progress", "Agree on a goal with the person", "Try out useful tools together"], "Which assumptions about a person's needs should you check with them before offering practical help?"],
    },
  },
  ISA: {
    study: {
      tc: [["研究人的想法和行為", "練習理解不同立場", "用文字或創作探索感受"], "學習理解不同人的經驗時，能自行選擇表達所學的方式，對你重要嗎？"],
      en: [["Study human behaviour", "Listen across different viewpoints", "Explore feelings through creative work"], "When exploring different people's experiences, how important is choosing how to express what you learn?"],
    },
    hobby: {
      tc: [["好奇故事背後的動機", "喜歡陪人整理思緒", "用創作表達細膩的感受"], "跟人分享知識時，你會特別享受找出自己獨有的表達方式嗎？"],
      en: [["Explore motives behind a story", "Help others sort through ideas", "Capture nuances through art or writing"], "When sharing what you know, how much of the pleasure comes from finding your own way of explaining it?"],
    },
    search: {
      tc: [["可分析人的經驗", "重視一對一聆聽", "有空間運用創意表達"], "工作中可以自行選擇如何向不同的人解釋研究結果，對你有多重要？"],
      en: [["Study people's experiences", "Make time for individual support", "Use expressive approaches"], "How much freedom do you want to adapt the way you explain research to people with different needs?"],
    },
    work: {
      tc: [["探索同一經歷的不同解讀", "先聽對方最在意的事", "邀請對方選擇貼切的說法"], "為了讓人更容易明白，你願意簡化到甚麼程度，同時保留重要的例外？"],
      en: [["Explore different interpretations", "Listen for what matters to the person", "Offer alternative ways to express it"], "How much can you simplify an explanation without losing exceptions that matter to the person listening?"],
    },
  },
  ISE: {
    study: {
      tc: [["分析社會需要的成因", "有機會接觸相關社群", "練習提出有根據的倡議"], "如果研究結果可以用來爭取改善支援，你會更想投入學習嗎？"],
      en: [["Study the roots of social needs", "Work with affected communities", "Develop an evidence-based proposal"], "Would you be more motivated to study a problem if the findings could strengthen a case for better support?"],
    },
    hobby: {
      tc: [["喜歡探問共同困難的由來", "參與互助活動", "願意動員人手改善支援"], "你較喜歡加入有深度的討論，還是主動帶領大家探索一個問題？"],
      en: [["Explore a shared concern", "Join mutual support activities", "Mobilise others to improve access"], "Would you rather join a thoughtful discussion or take the lead in deciding what the group explores?"],
    },
    search: {
      tc: [["可研究服務缺口", "能聽取服務使用者的意見", "有渠道影響撥款決定"], "你想專注了解人的處境，還是也希望有權推動團隊改變服務方式？"],
      en: [["Investigate gaps in services", "Listen to service users", "Influence funding priorities"], "Would a role studying people's circumstances be enough or would you also want a say in how services change?"],
    },
    work: {
      tc: [["找出哪些需要一直未獲回應", "核實當事人想得到的幫助", "向決策者爭取具體承諾"], "爭取改善服務時，你怎樣確定自己的主張跟當事人最重視的需要一致？"],
      en: [["Identify overlooked needs", "Check what help people want", "Seek a specific commitment from decision makers"], "When you argue for change, how do you know it reflects the priorities of those most affected?"],
    },
  },
  ISC: {
    study: {
      tc: [["分析長短期成效", "練習與人商量支援目標", "學習整理跟進紀錄"], "比較個人經驗時，你想學會怎樣有系統地找出共同需要嗎？"],
      en: [["Analyse short and long-term outcomes", "Agree goals with a learner", "Organise follow-up records"], "When comparing people's experiences, would you enjoy learning a systematic way to identify shared needs?"],
    },
    hobby: {
      tc: [["好奇甚麼令練習見效", "享受陪伴別人進步", "定期記下重要變化"], "把大家的經驗整理成日後可以參考的知識，對你有多大吸引力？"],
      en: [["Explore what makes practice effective", "Encourage someone over time", "Log changes at regular intervals"], "How rewarding would it be to organise what people learn together so they can use it again?"],
    },
    search: {
      tc: [["可以研究支援成效", "重視持續跟進", "有清楚的紀錄程序"], "你喜歡有充分時間了解個別經歷，也願意花多少時間整理和追蹤資料？"],
      en: [["Examine outcomes of support", "Follow up with the same people", "Use consistent record systems"], "How much time would you want for individual conversations alongside organising and following up information?"],
    },
    work: {
      tc: [["分辨短期波動和趨勢", "聽聽對方怎樣看自己的進展", "核對每次紀錄的準則"], "當個別經驗跟大部分紀錄不同時，還需要了解甚麼才可以解釋這個差異？"],
      en: [["Distinguish fluctuation from a trend", "Ask how the person sees their progress", "Check that records use consistent criteria"], "If one person's experience differs from the pattern in your records, what else would you want to understand?"],
    },
  },
  IER: {
    study: {
      tc: [["研究方案的可行性", "有機會帶領小組決策", "到現場試行和檢驗"], "判斷哪項建議最有理據後，還要親自試過才覺得真正學懂嗎？"],
      en: [["Assess feasibility", "Lead a group decision", "Run a practical pilot on site"], "Once you know which proposal has the strongest evidence, do you want to test it yourself before moving on?"],
    },
    hobby: {
      tc: [["想弄懂不同方法的差異", "喜歡爭取同伴試驗新主張", "享受落手實踐"], "要影響別人的看法，親自驗證過的發現對你有多重要？"],
      en: [["Explore how methods differ", "Win others over to a trial", "Join in the practical work"], "How important is it to have first-hand evidence before you try to change someone’s mind?"],
    },
    search: {
      tc: [["負責研究方案", "有權推動試行", "親身參與實際操作"], "工作讓你提出有根據的建議後，你還希望親自測試實行效果嗎？"],
      en: [["Investigate possible approaches", "Lead a pilot", "Take part in the hands-on work"], "After recommending a course of action, how keen would you be to test its practical effects yourself?"],
    },
    work: {
      tc: [["找出最值得驗證的風險", "爭取團隊同意試行範圍", "親身測試現場可行性"], "甚麼實際結果會令你重新考慮一項原本很有把握的建議？"],
      en: [["Analyse the main uncertainty", "Negotiate the scope of a trial", "Test feasibility in the field"], "What practical outcome would make you reconsider a recommendation you had confidently defended?"],
    },
  },
  IEA: {
    study: {
      tc: [["研究選擇的後果", "練習說服不同立場的人", "用圖像或文字創作提案"], "解釋一項有根據的判斷時，找出有創意又能說服人的講法，對你有多吸引？"],
      en: [["Investigate consequences", "Persuade an audience with different priorities", "Design a visual or written pitch"], "When defending a conclusion, how much do you enjoy finding an original way to persuade others?"],
    },
    hobby: {
      tc: [["鑽研有多種答案的題目", "享受說服別人再想一想", "創作有感染力的內容"], "你較享受找出有力的證據，還是構思令人重新思考的表達方式？"],
      en: [["Explore open questions", "Invite others to reconsider a choice", "Create engaging material"], "Which interests you more, finding convincing evidence or finding an original way to make people reconsider?"],
    },
    search: {
      tc: [["能深入分析選項", "參與影響決定的討論", "自主構思提案的表達方式"], "你最希望職位給你自由選擇分析方向，還是自由構思如何說服別人？"],
      en: [["Examine alternatives closely", "Influence a decision", "Choose the creative form of a proposal"], "Where would you value more freedom, choosing the direction of analysis or shaping how to persuade others?"],
    },
    work: {
      tc: [["辨別關鍵的得失", "說清楚希望推動的決定", "為推論構思鮮明的表達方式"], "當表達方式很有感染力，你怎樣確保聽眾也看得清楚證據的局限？"],
      en: [["Weigh the decisive trade-offs", "Advocate for a clear choice", "Find a memorable way to convey the reasoning"], "When a presentation is persuasive, how can you make the limits of the evidence equally clear?"],
    },
  },
  IES: {
    study: {
      tc: [["分析政策或方案的影響", "練習協商優先次序", "理解受影響人士的處境"], "在需要分析和決策的課程中，你也想學習怎樣幫助別人理解取捨嗎？"],
      en: [["Analyse the effects of a proposal", "Negotiate priorities", "Understand the people affected"], "When learning to analyse decisions, would you also like to help other people understand the trade-offs?"],
    },
    hobby: {
      tc: [["喜歡比較觀點的依據", "樂於主持有分歧的討論", "幫助較少發言的人參與"], "帶領大家探索問題時，見到別人逐漸明白，會令你更想投入嗎？"],
      en: [["Examine reasons for different views", "Lead a debate", "Help quieter participants contribute"], "When you lead an enquiry, does seeing someone else understand the issue make you want to continue?"],
    },
    search: {
      tc: [["能分析決定的後果", "可以參與協商", "有時間聆聽持份者"], "分析工作如果也要經常協助別人權衡選擇，會令你更期待上班嗎？"],
      en: [["Research consequences", "Negotiate decisions", "Listen to people affected"], "Would you enjoy an analytical job more if you often helped other people weigh decisions themselves?"],
    },
    work: {
      tc: [["比較各方會得到和失去甚麼", "引導各方作取捨", "讓有需要的人得到清楚解釋"], "你給對方的建議有多少來自分析結果，又有多少來自你自己重視的條件？"],
      en: [["Compare the impact on each group", "Guide a choice between priorities", "Help people understand the reasoning"], "How much of your advice comes from the evidence and how much reflects what you personally value?"],
    },
  },
  IEC: {
    study: {
      tc: [["比較決策方法的依據", "爭取支持自己的建議", "學習記錄假設和判斷準則"], "比較不同方案時，有明確的準則讓你交代判斷過程，會令你學得更投入嗎？"],
      en: [["Compare decision methods", "Defend a recommendation", "Document assumptions and criteria"], "Would you enjoy comparing options more if clear criteria helped you explain the reasoning behind your choice?"],
    },
    hobby: {
      tc: [["享受分析各種策略", "喜歡主導取捨", "有興趣保存可比較的結果"], "有系統地累積證據，會令你更享受討論和說服別人的過程嗎？"],
      en: [["Analyse competing strategies", "Take the lead on a choice", "Keep comparable results"], "Would building up evidence over time add to the pleasure of debating an idea and persuading others?"],
    },
    search: {
      tc: [["可以研究決策依據", "對建議有影響力", "有定期覆核的安排"], "你希望有清晰的決策準則，還是有更多空間自行判斷哪種證據最重要？"],
      en: [["Research the case for a decision", "Influence recommendations", "Review decisions on a schedule"], "Would you prefer explicit decision criteria or more freedom to judge which evidence matters most?"],
    },
    work: {
      tc: [["找出結論最依賴的假設", "促成適時決定", "列明需要重新評估的條件"], "有人質疑你提出的方案時，哪些假設值得重新查證，哪些判斷已經有足夠根據？"],
      en: [["Identify the critical assumption", "Push for a timely decision", "Specify when to review it"], "If someone challenges your proposal, which assumptions need review and which conclusions have enough support?"],
    },
  },
  ICR: {
    study: {
      tc: [["從紀錄提出可驗證的問題", "學習整理不同來源的資料", "親自採集樣本比較"], "學習分析有規律的資料時，你多想親自觀察或量度，了解資料怎樣得來？"],
      en: [["Ask testable questions of records", "Organise data from different sources", "Collect samples to check it"], "When learning to analyse patterns, how much do you want to make the observations or measurements yourself?"],
    },
    hobby: {
      tc: [["留意長期變化中的例外", "定期記下觀察", "喜歡親身到場核實"], "親自觀察得來的資料，會比現成資料更能維持你的好奇心嗎？"],
      en: [["Explore exceptions to a trend", "Keep a regular log", "Check an observation in the field"], "Does working with observations you made yourself hold your interest longer than using existing data?"],
    },
    search: {
      tc: [["有數據分析工作", "能追查每項紀錄", "可親身檢視實際環境"], "你能接受多少時間分析現成資料，才不會覺得少了親自觀察的機會？"],
      en: [["Investigate patterns in data", "Trace each record to its source", "Inspect conditions in person"], "How much analysis of existing data would you enjoy before missing the chance to observe things first-hand?"],
    },
    work: {
      tc: [["提出數據出現差異的可能原因", "核對紀錄時間和單位", "重返現場抽查"], "從數據看到的規律，跟前線實際情況有多吻合？"],
      en: [["Explain possible discrepancies", "Check dates and units", "Take fresh measurements on site"], "How closely do the patterns in your data match what people experience in practice?"],
    },
  },
  ICA: {
    study: {
      tc: [["探索變化和關聯", "整理可供比較的資料", "有空間自創圖像解說"], "學習分析資料時，能按自己的想法呈現發現，會增加你對題材的興趣嗎？"],
      en: [["Explore change and association", "Structure data for comparison", "Create original visual explanations"], "When learning to analyse information, does freedom to present your findings in your own way add to the appeal?"],
    },
    hobby: {
      tc: [["喜歡在細節中找規律", "有興趣把收藏分類", "享受設計圖表呈現發現"], "探索規律時，有空間用自己喜歡的方式呈現發現，會增加多少樂趣？"],
      en: [["Look for patterns in details", "Classify a collection", "Design a graphic to show a discovery"], "How much do you enjoy choosing how to present a pattern once you have uncovered it?"],
    },
    search: {
      tc: [["能研究大量資料", "負責建立一致的分類", "可以設計資訊圖像"], "你希望工作止於準確分析，還是有空間自行設計怎樣呈現重要發現？"],
      en: [["Investigate large data sets", "Define consistent categories", "Design information graphics"], "Do you want to focus on accurate analysis or also have creative control over how the findings are presented?"],
    },
    work: {
      tc: [["找出最值得解釋的規律", "確認各組資料可以比較", "試用不同圖像突顯關係"], "你最希望別人注意的規律，會否令同樣重要的差異變得不明顯？"],
      en: [["Identify a pattern worth exploring", "Verify that groups are comparable", "Try visual forms that reveal the relationship"], "Could highlighting the pattern you find most interesting make important differences less visible?"],
    },
  },
  ICS: {
    study: {
      tc: [["分析不同群體的經歷", "學習處理缺漏資料", "了解如何回應個別需要"], "想到別人會依靠你整理的研究作選擇，你會更想學好查證方法嗎？"],
      en: [["Compare groups' experiences", "Handle gaps in records", "Learn to respond to individual needs"], "Would knowing that others might rely on your findings make you more interested in learning to check evidence?"],
    },
    hobby: {
      tc: [["喜歡追問誰尚未受惠", "樂於整理參與紀錄", "協助有困難的人加入"], "知道別人會用到你查證和整理的資料，會令你更有動力鑽研嗎？"],
      en: [["Ask who is missing out", "Organise participation records", "Help someone take part"], "Does knowing someone will use what you have checked and organised make research more rewarding?"],
    },
    search: {
      tc: [["可分析服務涵蓋範圍", "有權依規查閱相關紀錄", "能跟進未獲滿足的需要"], "如果分析結果主要供別人使用，你多想直接了解它如何幫助對方？"],
      en: [["Study gaps in access", "Review relevant records responsibly", "Help people with unmet needs"], "If others use your analysis, how much direct feedback do you want about the difference it makes to them?"],
    },
    work: {
      tc: [["比較哪些人較少獲得支援", "查明紀錄有否遺漏", "向當事人了解實際障礙"], "除了準確可靠，資料還欠甚麼，才能讓需要的人有信心作出選擇？"],
      en: [["Compare who receives support", "Check for missing entries", "Listen to people about barriers"], "Beyond accuracy, what would help someone feel confident using your findings to make a choice?"],
    },
  },
  ICE: {
    study: {
      tc: [["分析資源分配的結果", "學習建立統一比較基準", "練習向決策者提出取捨"], "你想學會有條理地分析問題，也想練習根據分析帶領大家作決定嗎？"],
      en: [["Study allocation outcomes", "Establish consistent benchmarks", "Argue for a choice of priorities"], "Beyond organising evidence, would you enjoy learning to lead a group towards a decision based on it?"],
    },
    hobby: {
      tc: [["享受分析策略得失", "有興趣整理投入和成果", "樂於為團隊爭取資源"], "察覺新規律後，你多想推動同好一起繼續追查？"],
      en: [["Analyse the return on effort", "Track inputs and outcomes", "Make a case for group resources"], "After spotting a pattern, how keen would you be to persuade others to investigate it with you?"],
    },
    search: {
      tc: [["負責比較方案成效", "掌握可核實的成本紀錄", "能參與制定優先次序"], "有機會運用分析影響工作優次，對你選擇研究職位有多重要？"],
      en: [["Evaluate alternatives", "Work with verifiable costs", "Help shape priorities"], "How much would a chance to influence priorities through your analysis affect your choice of research role?"],
    },
    work: {
      tc: [["研究改變投入會有何影響", "核對各方案的計算基準", "提出可供協商的資源安排"], "哪些發現值得立即建議團隊跟進，哪些暫時只需要繼續觀察？"],
      en: [["Estimate the impact of a change", "Check assumptions across options", "Negotiate a resource plan"], "Which findings justify asking the team to act now, and which deserve further observation?"],
    },
  },
  ARI: {
    study: {
      tc: [["可自由發展個人風格", "有充足的實作時間", "比較不同技法背後的原理"], "學習創作技巧時，了解效果背後的原理會讓你更敢實驗嗎？"],
      en: [["Develop a personal style", "Practise the craft extensively", "Compare the principles behind techniques"], "Would understanding the principles behind a creative technique give you more reason to experiment?"],
    },
    hobby: {
      tc: [["喜歡呈現腦海中的形象", "享受手感和操作", "好奇意外效果的成因"], "即使已經做到想要的效果，你仍然想知道背後的原理嗎？"],
      en: [["Express an image from your imagination", "Enjoy the feel of making it", "Explore why an unexpected effect appeared"], "Once you get the creative effect you want, are you still interested in why it works?"],
    },
    search: {
      tc: [["負責原創設計", "能親手參與製作", "容許鑽研技法"], "你較想全心構思和製作，還是希望有時間鑽研每種手法背後的原理？"],
      en: [["Create original designs", "Make the work yourself", "Investigate new techniques"], "Do you want most of your time for making or protected time to investigate how techniques work too?"],
    },
    work: {
      tc: [["先定想表達的感覺", "親手試做不同版本", "找出最影響觀感的因素"], "當你不斷試新手法，甚麼會讓你知道作品已表達到原來的意念？"],
      en: [["Choose the feeling to convey", "Make several versions by hand", "Identify what changes the impression most"], "As you experiment with techniques, how will you know when the work expresses what you set out to say?"],
    },
  },
  ARS: {
    study: {
      tc: [["創作表達個人經歷的作品", "親身練習製作或演出", "聆聽同學的感受"], "學習一門創作技巧時，你較想發展自己的作品，還是學會怎樣帶別人入門？"],
      en: [["Express personal experiences creatively", "Make or perform the work yourself", "Listen to peers' responses"], "When learning a craft, would you rather develop your own work or learn to introduce someone else to it?"],
    },
    hobby: {
      tc: [["用創作整理感受", "享受反覆練習的過程", "在意作品能否帶給別人共鳴"], "作品能給別人帶來實際幫助，會比純粹表達自己更有滿足感嗎？"],
      en: [["Express a feeling creatively", "Practise a physical technique", "Connect with someone through the work"], "Does making something useful to someone else add to the satisfaction of expressing yourself?"],
    },
    search: {
      tc: [["能自選表達角度", "直接製作或演出", "可接觸作品想回應的人"], "創作能直接回應別人的需要，對你有多重要，值得為此減少多少創作自由？"],
      en: [["Choose an expressive angle", "Make or perform the piece", "Connect with the people it speaks to"], "How much creative freedom would you trade for the chance to make something that directly helps someone?"],
    },
    work: {
      tc: [["先釐清作品想傳達的情感", "親身演繹不同版本", "請對方談談哪些部分引起共鳴"], "哪種回饋能讓你看出，別人真正用得着你創作的東西？"],
      en: [["Define the emotional intent", "Perform or make different versions", "Invite people to share what resonates"], "What feedback would tell you that someone genuinely benefits from what you make?"],
    },
  },
  ARE: {
    study: {
      tc: [["自主構思系列作品", "學習製作和修整", "練習向觀眾推介作品"], "如果課程也評核你如何向人推介親手製作的作品，你會更有動力嗎？"],
      en: [["Develop a collection", "Practise making and finishing", "Present its appeal to an audience"], "Would a course feel more motivating if you were also assessed on winning support for what you make?"],
    },
    hobby: {
      tc: [["自由創作符合自己品味的作品", "享受由頭到尾親手完成", "喜歡推廣自己的作品"], "親手完成作品已經令你滿足，還是得到別人支持才令你想繼續？"],
      en: [["Express your taste in a creation", "Make it from start to finish", "Promote your work to interested people"], "Is finishing work you made yourself enough, or does winning support make you want to keep creating?"],
    },
    search: {
      tc: [["可建立個人創作方向", "直接參與製作", "可與客戶洽談作品價值"], "你想專心創作和製作，還是願意把部分時間用來推介作品和爭取合作？"],
      en: [["Shape a creative direction", "Make the product", "Negotiate its value with clients"], "How much making time would you trade for the opportunity to promote your work and find collaborators?"],
    },
    work: {
      tc: [["分清最想保留的風格", "做出能體現風格的實物", "向合適的對象介紹特色"], "當最容易得到支持的構思跟你想做的作品有差距，哪部分值得保留？"],
      en: [["Define a signature feature", "Make a sample that embodies it", "Pitch its appeal to the right audience"], "If the easiest idea to sell differs from what you want to make, which elements would you hold on to?"],
    },
  },
  ARC: {
    study: {
      tc: [["發展系列創作", "反覆操練製作技巧", "學習管理作品版本"], "學習把意念做成實物時，詳細的評分準則能讓你安心創作嗎？"],
      en: [["Develop a series of pieces", "Refine a practical technique", "Manage versions of your work"], "When turning an idea into something tangible, how much do detailed assessment criteria help you create freely?"],
    },
    hobby: {
      tc: [["享受變化中的共同風格", "喜歡親手修整細節", "記下每次製作的設定"], "把靈感變成實物時，預先訂好進度會讓你更自在，還是更受限制？"],
      en: [["Explore variations on a theme", "Finish the details by hand", "Log settings for each piece"], "When making something you imagined, does having a plan feel freeing or restrictive?"],
    },
    search: {
      tc: [["參與維持創作風格", "有實際操作的責任", "有清楚的製作規格"], "一份有固定製作流程的工作，能為你騰出創作心力，還是容易令你感到受限？"],
      en: [["Maintain a creative style", "Handle production directly", "Work with clear specifications"], "Would a regular production routine leave you more energy to create or make you feel constrained?"],
    },
    work: {
      tc: [["訂出作品的視覺或聽覺特色", "親手試做參照版本", "把需保持一致的細節列明"], "哪些規律有助你按時完成作品，哪些已經開始妨礙你試新方向？"],
      en: [["Define the look or sound", "Make a reference version", "Document which features should stay consistent"], "Which routines help you finish creative work on time and which get in the way of experimentation?"],
    },
  },
  AIR: {
    study: {
      tc: [["自由提出創作概念", "研究可用的原理", "製作初步版本試驗"], "研究一個創作題材後，能夠親手試驗表達方式，對你有多重要？"],
      en: [["Propose a creative concept", "Explore relevant principles", "Build a prototype"], "After researching a creative subject, how much do you want to experiment with the medium yourself?"],
    },
    hobby: {
      tc: [["喜歡突破熟悉的形式", "想知道新構思是否可行", "願意動手探索極限"], "深入了解一種創作手法後，還要親手試過才覺得滿足嗎？"],
      en: [["Invent unfamiliar forms", "Investigate what makes them possible", "Test their limits by hand"], "Once you understand a creative technique, how important is it to use it yourself?"],
    },
    search: {
      tc: [["以發展創意為主", "有時間研究可行性", "有場地試做"], "如果職位容許你研究題材和提出構思，最後交由其他人製作，你會滿足嗎？"],
      en: [["Develop original concepts", "Investigate feasibility", "Make and test early versions"], "Would you enjoy researching and developing concepts if someone else always made the finished work?"],
    },
    work: {
      tc: [["保留構思中最獨特的部分", "找出可行性最大的疑問", "親手試出答案"], "有些創作疑問繼續搜集資料就能解答，哪些要親手試過才知道？"],
      en: [["Identify what makes the idea distinctive", "Explore the biggest uncertainty", "Build something that tests it"], "Which creative questions can more research answer, and which depend on trying something yourself?"],
    },
  },
  AIS: {
    study: {
      tc: [["運用文字或藝術發展主題", "研究人物的經歷和動機", "學習回應不同讀者的需要"], "如果你的創作可以幫人理解陌生的觀點，你會更願意深入研究題材嗎？"],
      en: [["Develop a theme through art or writing", "Study motives and experiences", "Respond to different readers' needs"], "Would you study a subject more closely if your creative work could help someone understand an unfamiliar view?"],
    },
    hobby: {
      tc: [["自由表達細微的感受", "追問不同感受的來由", "樂於陪別人找到貼切的說法"], "如果創作能幫助別人理解你鑽研的題材，會否改變你選擇的主題？"],
      en: [["Express subtle feelings", "Explore where they come from", "Help others find words that fit"], "Would the chance to help someone understand a subject change what you choose to create?"],
    },
    search: {
      tc: [["能創作關於人的內容", "有時間深入了解人物", "作品有助讀者自我理解"], "選擇創作工作時，有機會幫助別人理解複雜的事情，會影響你的決定嗎？"],
      en: [["Create work about human experiences", "Research people's perspectives", "Support readers' self-understanding"], "How much would a chance to make difficult subjects accessible to others influence your choice of creative work?"],
    },
    work: {
      tc: [["先選一個值得表達的感受", "探索可能的不同成因", "讓讀者按自己的經歷理解作品"], "你了解題材愈深，哪些熟悉的概念反而愈容易令初次接觸的人困惑？"],
      en: [["Choose a feeling to express", "Explore several possible causes", "Leave room for readers' own interpretations"], "As your knowledge deepens, which ideas now seem obvious to you but may be difficult for a newcomer?"],
    },
  },
  AIE: {
    study: {
      tc: [["發展個人創作觀點", "查證不同來源的說法", "練習向公眾倡議"], "你希望課程除了重視創意和研究，也讓你學習怎樣為構思爭取支持嗎？"],
      en: [["Develop a creative viewpoint", "Investigate competing accounts", "Advocate for an idea in public"], "Alongside creativity and research, how much do you want to learn about gaining support for an idea?"],
    },
    hobby: {
      tc: [["喜歡用作品提出觀點", "享受追查故事的根據", "樂於帶動討論"], "創作除了表達你的觀點，你也希望藉此改變別人的想法嗎？"],
      en: [["Express a view creatively", "Trace the evidence behind a story", "Spark a debate"], "Beyond expressing what you have discovered, how much would you like your work to change people's minds?"],
    },
    search: {
      tc: [["有創作自主權", "能深入研究題材", "有平台影響公眾討論"], "除了自由研究和創作，你還想親自游說別人支持自己的方向嗎？"],
      en: [["Choose your creative angle", "Research a subject in depth", "Shape a public conversation"], "Beyond freedom to research and create, how much would you enjoy making the case for your own direction?"],
    },
    work: {
      tc: [["決定希望作品提出甚麼疑問", "尋找能挑戰觀點的證據", "邀請讀者重新衡量立場"], "別人對你的創意有保留時，問題在於理據、表達方式，還是大家重視的目標不同？"],
      en: [["Choose a question for the work", "Seek challenging evidence", "Invite the audience to reconsider its position"], "When people hesitate to back your idea, do they question the evidence, the message or the goal itself?"],
    },
  },
  AIC: {
    study: {
      tc: [["自訂創作主題", "深入研究題材背景", "練習編排和修訂長篇作品"], "整理創作過程和研究資料，會令你更清楚自己的風格如何形成嗎？"],
      en: [["Choose a theme for a piece", "Research its context", "Plan and revise a substantial work"], "Would keeping track of your creative process and research help you understand how your style develops?"],
    },
    hobby: {
      tc: [["享受用自己的觀點創作", "喜歡追查題材源流", "有興趣整理素材和草稿"], "研究題材時，整理靈感的過程會帶來新構思，還是佔去創作的時間？"],
      en: [["Create a personal interpretation", "Trace a subject's origins", "Organise material and drafts"], "Does organising research spark new ideas or take time away from the creative work you enjoy?"],
    },
    search: {
      tc: [["能主導作品風格", "可深入查閱原始資料", "重視編輯和版本管理"], "有固定的研究和審閱要求，會令你更安心創作，還是少了探索的空間？"],
      en: [["Shape the voice of a work", "Investigate original sources", "Manage edits and versions"], "Would regular research and review requirements support your creative work or limit your room to explore?"],
    },
    work: {
      tc: [["釐清作品最想表達的觀點", "查證支持和質疑它的材料", "安排線索出現的次序"], "當你已經掌握足夠資料，甚麼會提醒你可以暫停整理，開始發展自己的觀點？"],
      en: [["Clarify the creative point of view", "Check supporting and conflicting sources", "Sequence the material deliberately"], "What tells you that you can pause organising your research and start developing an interpretation of your own?"],
    },
  },
  ASR: {
    study: {
      tc: [["有自由創作的空間", "學習引導別人參與", "一起練習實際技法"], "學習用創作跟人溝通時，你有多需要親自動手、即時看見對方的反應？"],
      en: [["Explore your creative voice", "Learn to encourage participation", "Practise techniques together"], "When studying creative communication, how much do you want to make things and see people's responses first-hand?"],
    },
    hobby: {
      tc: [["享受即興創作", "樂於陪初學者尋找風格", "喜歡一起親手完成作品"], "你最喜歡跟人分享作品的感受，還是跟對方一起動手創作？"],
      en: [["Improvise creatively", "Help beginners find a style", "Make a piece together"], "Which draws you closer to others, sharing what a piece means to you or making something together?"],
    },
    search: {
      tc: [["能構思創作活動", "可以指導參加者", "保留親身示範的時間"], "一份創作工作如果能跟人直接交流，你還希望親自參與多少製作？"],
      en: [["Design creative activities", "Guide participants", "Demonstrate techniques yourself"], "In creative work with direct personal contact, how much of the hands-on production would you want to keep?"],
    },
    work: {
      tc: [["提供幾種表達方向", "讓對方選擇想嘗試的方式", "只示範有需要的技巧"], "跟別人一起創作時，你親手代勞的部分，有哪些其實是對方想自己嘗試的？"],
      en: [["Offer creative possibilities", "Support the person's choice", "Demonstrate only the technique they need"], "When creating with someone, which parts you normally do for them might they prefer to try themselves?"],
    },
  },
  ASI: {
    study: {
      tc: [["嘗試多種表達手法", "與同學交流創作感受", "研究不同詮釋的原因"], "別人的反應跟你預期不同時，你會想學習怎樣了解背後的原因嗎？"],
      en: [["Explore expressive techniques", "Exchange responses with peers", "Study why interpretations vary"], "When people respond to your work in unexpected ways, would you enjoy learning how to investigate why?"],
    },
    hobby: {
      tc: [["喜歡分享自己的創作", "關心別人從中感受到甚麼", "追問哪些細節引起共鳴"], "別人對你的作品有不同理解時，你會想深入了解背後的原因嗎？"],
      en: [["Share your creative work", "Listen to what others feel", "Explore which details resonated"], "How curious are you about why two people might have very different responses to your work?"],
    },
    search: {
      tc: [["可以表達個人觀點", "有時間與受眾交流", "能研究受眾反應"], "可以長期了解自己的作品怎樣影響別人，對你選擇工作有多重要？"],
      en: [["Create from a personal viewpoint", "Engage directly with audiences", "Research audience responses"], "How much would the chance to understand the long-term effect of your work on people matter to you?"],
    },
    work: {
      tc: [["選擇希望傳遞的感受", "邀請觀眾自由分享", "比較不同解讀由何而來"], "當你覺得作品引起共鳴，有甚麼回應可以幫你分辨對方的感受和自己的推測？"],
      en: [["Choose an emotion to convey", "Invite open responses", "Examine why interpretations diverge"], "What feedback helps you distinguish how others actually felt from what you hoped your work would make them feel?"],
    },
  },
  ASE: {
    study: {
      tc: [["探索共同創作形式", "學習支持不同背景的參與者", "練習爭取展示機會"], "共同創作時，你最想學習如何表達自己的觀點，還是引導大家找到共同方向？"],
      en: [["Explore collaborative art", "Support people from different backgrounds", "Negotiate opportunities to present work"], "Would you rather learn to express your own creative view or help a group find a shared direction?"],
    },
    hobby: {
      tc: [["喜歡與人合創", "樂於鼓勵較少發言的同伴", "願意為大家找展示機會"], "大家一起創作時，你想帶領大家決定方向，還是集中表達自己的想法？"],
      en: [["Create something together", "Encourage less-heard contributors", "Seek a platform for the group"], "When creating with others, would you like to shape the group's direction or focus on your own contribution?"],
    },
    search: {
      tc: [["能發展共同作品", "重視參與者的表達需要", "可爭取發表渠道"], "你希望有多少時間親自創作，又有多少時間帶領別人表達想法？"],
      en: [["Develop collaborative work", "Support participants' expression", "Secure outlets for the work"], "How would you like to divide your time between creating your own work and leading others to express their ideas?"],
    },
    work: {
      tc: [["找出作品想呈現的共同主題", "聆聽每位參與者的意願", "爭取合適的發表條件"], "當你想帶領大家走向一個創作方向，哪些意見可能因為你太早定調而被忽略？"],
      en: [["Identify a shared creative theme", "Listen to individual wishes", "Negotiate suitable terms for sharing the work"], "Whose ideas might you miss if you set the creative direction before others have had a chance to contribute?"],
    },
  },
  ASC: {
    study: {
      tc: [["發展創作活動", "了解初學者的需要", "練習安排參與次序"], "有清楚的學習進度和回饋安排，會令你更放心跟別人交流創作嗎？"],
      en: [["Design an expressive activity", "Understand beginners' needs", "Plan how people take part"], "Would clear milestones and regular feedback make you more comfortable sharing creative work as you learn?"],
    },
    hobby: {
      tc: [["喜歡共同發展創作主題", "享受協助新成員融入", "樂於安排輪流參與"], "有穩定的合作方式，會令你更敢跟別人分享未成熟的創意嗎？"],
      en: [["Develop a shared creative theme", "Help newcomers feel welcome", "Organise turns and contributions"], "Would a dependable way of working together make you more comfortable sharing unfinished ideas?"],
    },
    search: {
      tc: [["能創作活動內容", "能持續陪伴參與者", "負責安排節奏和跟進"], "如果有清晰的合作規則，但可自由選擇創作形式，這種安排適合你嗎？"],
      en: [["Develop creative material", "Support regular participants", "Plan the pace and follow-up"], "Would clear rules for collaboration and freedom over the creative form suit the way you want to work?"],
    },
    work: {
      tc: [["設計幾種表達選擇", "確認每個人想怎樣參與", "預留準備和回應時間"], "哪些安排能令每個人安心表達，哪些規則反而讓人只敢交出預期的答案？"],
      en: [["Offer expressive choices", "Check how people wish to join", "Schedule time for preparation and response"], "Which routines make it easier for people to express themselves and which discourage original contributions?"],
    },
  },
  AER: {
    study: {
      tc: [["發展原創作品", "鍛鍊提案和協商技巧", "參與實際製作"], "學習推動原創構思時，你希望有多少時間親自製作和試驗？"],
      en: [["Develop an original piece", "Pitch and negotiate a proposal", "Participate in production"], "When learning how to get an idea accepted, how much time do you want for making and testing it yourself?"],
    },
    hobby: {
      tc: [["喜歡構思新作品", "樂於召集同伴支持", "享受親自完成關鍵部分"], "自己的構思獲得支持後，你還想親手完成多少實際製作？"],
      en: [["Imagine a new work", "Rally collaborators", "Make a key part yourself"], "After others back your idea, how much of the hands-on making would you still want to do yourself?"],
    },
    search: {
      tc: [["能決定創作方向", "親自向合作方提案", "保留實際製作時間"], "如果你提出的意念獲得支持，但由其他人負責製作，你會覺得少了甚麼？"],
      en: [["Set the creative direction", "Pitch to partners", "Stay involved in production"], "If your ideas won support but others handled all the making, what would you miss?"],
    },
    work: {
      tc: [["挑出最值得保留的原創細節", "爭取實現它所需的資源", "親手做出可供討論的初版"], "哪些細節必須由你親手掌握才能保留原意，哪些可以放心交給合作伙伴？"],
      en: [["Pick a signature creative detail", "Secure the resources it needs", "Make a first version for discussion"], "Which practical details need your personal touch to preserve the idea, and which can collaborators decide?"],
    },
  },
  AEI: {
    study: {
      tc: [["可嘗試不同創作方向", "練習推介新構思", "研究受眾怎樣作出選擇"], "如果課程也探討創意為何打動某些人，你會更想深入學習嗎？"],
      en: [["Try different creative directions", "Promote a concept", "Study how audiences make choices"], "Would you be more interested in a course that also explores why a creative idea appeals to some people?"],
    },
    hobby: {
      tc: [["喜歡構思讓人好奇的作品", "享受吸引新觀眾", "追問哪些元素令人想再看"], "知道甚麼原因令別人認同作品，會增加你的創作樂趣，還是令人分心？"],
      en: [["Create something intriguing", "Attract a new audience", "Explore what makes people return"], "Does learning why your work appeals to people add to the pleasure of creating it or distract you?"],
    },
    search: {
      tc: [["能主導內容創作", "有責任爭取受眾", "可以研究反應背後的原因"], "你希望用多少時間了解別人接受或拒絕創意的原因，才決定下一個方向？"],
      en: [["Lead content creation", "Build an audience", "Investigate the reasons for its response"], "How much time would you want to study why people respond to creative work before choosing a new direction?"],
    },
    work: {
      tc: [["選出想嘗試的新表達方式", "向目標受眾推介", "查明哪些元素影響他們的反應"], "當受眾反應不似預期，你憑甚麼判斷應改動作品，還是重新考慮接觸哪些人？"],
      en: [["Choose a new form of expression", "Promote it to an audience", "Study which features shape the response"], "If the response is unexpected, what would help you decide whether to change the work or rethink its audience?"],
    },
  },
  AES: {
    study: {
      tc: [["有空間發展原創意念", "練習向群體提案", "學習帶動別人參與創作"], "你較想學習為自己的作品爭取支持，還是協助別人發展他們的創意？"],
      en: [["Develop your own creative ideas", "Pitch to a group", "Help others take part creatively"], "Would you rather learn how to win support for your own work or how to help others develop their ideas?"],
    },
    hobby: {
      tc: [["享受創作和分享", "喜歡召集志同道合的人", "樂於鼓勵初次參與的人"], "別人因你的創作而開始表達自己，會比作品獲得讚賞更令你滿足嗎？"],
      en: [["Make and share original work", "Bring like-minded people together", "Encourage a first-time contributor"], "Would inspiring someone to express themselves mean more to you than praise for your own work?"],
    },
    search: {
      tc: [["能決定原創內容", "有機會動員支持者", "有時間培育參與者"], "你想在職位中保留多少個人創作時間，又願意花多少心力支持其他人發揮？"],
      en: [["Shape original content", "Rally support for it", "Help participants develop their voices"], "How much time for your own ideas would you want to protect alongside encouraging other people's creativity?"],
    },
    work: {
      tc: [["表達作品最重要的意念", "爭取團隊投放時間", "給參與者真正的創作選擇"], "邀請別人參與時，哪些決定真的可以跟他們一起作出，哪些創作取捨要由你負責？"],
      en: [["Express the central creative idea", "Win a commitment of time", "Give contributors real creative choices"], "When inviting people to contribute, which creative choices can they genuinely influence and which are yours?"],
    },
  },
  AEC: {
    study: {
      tc: [["讓創作意念逐步發展", "學習洽談合作條件", "編排製作時間和預算"], "你希望創作課也教你怎樣把有吸引力的想法變成可以如期完成的計劃嗎？"],
      en: [["Develop a creative idea over time", "Negotiate a partnership", "Plan a production calendar and budget"], "How much would you value learning to turn a promising idea into a plan you can deliver on time?"],
    },
    hobby: {
      tc: [["喜歡延續個人創作主題", "樂於招攬合作夥伴", "享受按計劃定期推出作品"], "把個人創作變成有固定進度的計劃，會令你更有動力，還是多了壓力？"],
      en: [["Extend a creative theme", "Recruit collaborators", "Keep a regular release schedule"], "Would turning a creative interest into a regular commitment give you momentum or add pressure?"],
    },
    search: {
      tc: [["能發展長期創作項目", "可以爭取持續合作", "負責預算和進度"], "你希望一份創作工作也包括管理進度和預算，還是想交由別人統籌？"],
      en: [["Develop a long-running project", "Seek continuing partnerships", "Coordinate budgets and deadlines"], "Would you welcome responsibility for delivery dates and budgets or prefer support with that side of creative work?"],
    },
    work: {
      tc: [["定出每期可發展的主題", "協商合作方的支持", "把承諾列入可行的時間表"], "為了爭取支持，你有沒有答應一些超出時間或資源所容許的創作要求？"],
      en: [["Define themes for the series", "Negotiate backing", "Translate commitments into a workable calendar"], "Have you promised more creative work than the available time or resources allow in order to win support?"],
    },
  },
  ACR: {
    study: {
      tc: [["自主發展設計意念", "學習編製清楚的製作圖稿", "有機會親手完成作品"], "學習安排作品的結構和細節時，你還想親自掌握製作技巧嗎？"],
      en: [["Develop a design concept", "Prepare clear production plans", "Make the finished piece"], "When studying how to organise creative work, how important is learning the practical skills to make it yourself?"],
    },
    hobby: {
      tc: [["喜歡創作完整系列", "享受整理尺寸和次序", "親手實現設計細節"], "精心構思和安排好細節後，親手完成作品對你還有多少吸引力？"],
      en: [["Create a coordinated collection", "Plan dimensions and sequence", "Realise fine details by hand"], "Once the design and details are settled, how much do you look forward to making the work yourself?"],
    },
    search: {
      tc: [["以設計創作為主", "負責管理製作資料", "能親手核對試製品"], "如果大部分時間用來編排和修訂作品，還有多少親自製作的機會才足夠？"],
      en: [["Design original pieces", "Manage specifications", "Check physical samples"], "If most of a job involved arranging and refining work, how much hands-on making time would you still want?"],
    },
    work: {
      tc: [["先決定哪些細節最能表達風格", "把關鍵要求寫入圖稿", "試做後對照原意"], "哪些設計細節值得親手試過，才決定是否在整套作品中沿用？"],
      en: [["Choose details that express the style", "Mark key requirements on the plans", "Check a sample against the concept"], "Which design details would you want to test yourself before using them across a body of work?"],
    },
  },
  ACI: {
    study: {
      tc: [["創作不同形式的作品", "掌握編輯和編排準則", "研究讀者怎樣理解內容"], "學習設計原則時，知道它在甚麼情況下有效，比記熟規則更能吸引你嗎？"],
      en: [["Create in different formats", "Apply editorial conventions", "Study how readers understand the work"], "When learning design principles, are you drawn more to studying when they work or to mastering the rules?"],
    },
    hobby: {
      tc: [["喜歡構思圖文風格", "享受安排細節的次序", "好奇甚麼令人印象深刻"], "留意自己作品的變化時，弄清風格為何轉變也是一種樂趣嗎？"],
      en: [["Develop a visual or written style", "Arrange details in sequence", "Explore what makes a piece memorable"], "Is understanding how your style has changed as interesting to you as looking back at your work?"],
    },
    search: {
      tc: [["能自行發展表達形式", "負責內容結構", "可研究閱讀效果"], "除了負責設計和整理資料，你希望有時間研究哪種呈現方式最有效嗎？"],
      en: [["Choose an expressive form", "Structure content", "Study what readers remember"], "Beyond design and organisation, would you like time to find out which way of presenting information works best?"],
    },
    work: {
      tc: [["明確想突出的訊息", "有次序地編排內容", "比較不同版本的理解效果"], "你覺得最清楚的編排，有甚麼證據顯示別人理解起來也同樣容易？"],
      en: [["Choose the idea to convey", "Sequence the material", "Investigate how each version is understood"], "What would tell you whether the arrangement you find clearest is also easy for someone else to understand?"],
    },
  },
  ACS: {
    study: {
      tc: [["發展圖文表達能力", "學習編排清楚的內容層次", "了解初學者怎樣接收資訊"], "如果評核包括別人能否容易理解你的作品，會令你更願意琢磨細節嗎？"],
      en: [["Create with words and images", "Structure information clearly", "Learn what newcomers need"], "Would feedback on how easily others understand your work make you more interested in refining the details?"],
    },
    hobby: {
      tc: [["喜歡創作入門內容", "享受整理主題和步驟", "樂於解答新手疑問"], "如果你的整理和編排能讓別人更容易入門，會令你更願意花時間嗎？"],
      en: [["Create introductory material", "Organise topics and steps", "Answer newcomers' questions"], "Would you enjoy refining how you present creative work if it made the subject more accessible to others?"],
    },
    search: {
      tc: [["有創作資訊內容的空間", "重視一致的編排", "能支援初次使用的人"], "你會因為工作可以令別人更容易理解複雜資訊，而接受較少的創作自由嗎？"],
      en: [["Design informative content", "Maintain consistent layouts", "Support first-time users"], "Would you accept less creative freedom for the chance to make difficult information easier for others to use?"],
    },
    work: {
      tc: [["想出吸引人的切入點", "按所需背景編排內容", "邀請新手說出哪裏需要協助"], "作品符合設計要求後，哪些人仍然可能覺得難以理解或使用？"],
      en: [["Create an inviting opening", "Order ideas by what readers need to know", "Ask newcomers where they need help"], "Even if the work meets every design requirement, who might still find it hard to understand or use?"],
    },
  },
  ACE: {
    study: {
      tc: [["建立原創風格", "學習訂定編輯規範", "說服團隊選用整套構思"], "整理和編排作品時，你也想學會怎樣讓別人看出你的獨特之處嗎？"],
      en: [["Develop an original style", "Define editorial conventions", "Persuade a group to adopt the concept"], "When learning to present your work, do you also want to learn how to make a case for what sets it apart?"],
    },
    hobby: {
      tc: [["享受構思統一主題", "喜歡整理風格細節", "樂於帶領同伴共同創作"], "把作品整理好之後，你多想主動爭取讓更多人看到它們的機會？"],
      en: [["Create a unifying theme", "Organise style details", "Lead a collaborative creative effort"], "Once your work is ready, how keen are you to take the lead in finding an audience for it?"],
    },
    search: {
      tc: [["可決定整體風格", "負責設計準則和編輯流程", "有機會推動團隊採用"], "你想在既有風格下發揮創意，還是有機會影響整個團隊的設計取向？"],
      en: [["Shape a creative identity", "Manage style standards", "Champion their adoption"], "Would you prefer to create within an established style or have a say in the design direction of a whole team?"],
    },
    work: {
      tc: [["說明作品要傳達的個性", "整理必要的風格準則", "與團隊協商保留多少自由"], "提出新的設計準則時，你如何讓同事看出哪些細節值得統一，哪些可以各自發揮？"],
      en: [["Define the intended creative voice", "Document essential style rules", "Negotiate room for individual choices"], "When proposing design standards, how clear are you about what must match and what each person can decide?"],
    },
  },
  SRI: {
    study: {
      tc: [["學習按個人需要提供指導", "親身操練輔助技巧", "比較不同教法的成效"], "學習提供實際支援時，你最想掌握操作技巧，還是判斷需要的方法？"],
      en: [["Learn to coach individuals", "Practise giving hands-on support", "Compare how well different methods work"], "When learning to give practical support, are you more drawn to the technique or to assessing what someone needs?"],
    },
    hobby: {
      tc: [["陪伴初學者進步", "享受一起練習實用技巧", "好奇甚麼讓對方突然掌握竅門"], "幫別人掌握實用技巧時，你有多想弄清不同學習方法的成效？"],
      en: [["Mentor a beginner", "Practise a useful skill together", "Explore what made a breakthrough possible"], "When helping someone learn a practical skill, how much do you enjoy finding out which methods help most?"],
    },
    search: {
      tc: [["有機會持續教導同一批人", "經常參與實地練習", "可以評估支援是否見效"], "你想有多少時間直接協助別人，又想有多少時間研究甚麼方法對他們有效？"],
      en: [["Coach people over time", "Join practical sessions", "Investigate the effects of your help"], "How much time do you want for direct support and how much for finding out which methods work best for people?"],
    },
    work: {
      tc: [["先問對方想獨立做到甚麼", "陪他按自己的步伐練習", "查明仍然困難的原因"], "一個方法對大部分人都有用時，甚麼跡象會令你為個別人士改變做法？"],
      en: [["Ask what the person wants to do alone", "Practise at their pace", "Explore the remaining difficulty"], "When an approach works for most people, what tells you to adapt it for one person?"],
    },
  },
  SRA: {
    study: {
      tc: [["學習了解不同學員", "練習動作示範", "設計有創意的教學方式"], "掌握幫助別人的基本技巧後，你有多想學習按個別需要設計新做法？"],
      en: [["Understand individual learners", "Practise demonstrating a technique", "Invent a way to teach it"], "After learning the basics of helping others, how much would you like to design new approaches for different needs?"],
    },
    hobby: {
      tc: [["喜歡陪人學習新技能", "享受一起動手操練", "樂於想出有趣的練習變化"], "如果能按同伴的需要想出新玩法，你會更期待和他一起練習嗎？"],
      en: [["Help others learn something new", "Practise side by side", "Invent engaging variations"], "Would being free to invent ways of practising that suit a partner make a shared hobby more appealing?"],
    },
    search: {
      tc: [["以個別指導為主", "有親自示範的機會", "可自由設計練習"], "你重視有一套成熟的教法，還是有空間按每個人的需要設計不同的練習？"],
      en: [["Offer individual coaching", "Demonstrate the skill yourself", "Design your own exercises"], "Would you prefer an established teaching method or room to design practice around individual needs?"],
    },
    work: {
      tc: [["先了解學員卡在哪裏", "親身展示關鍵動作", "按對方喜好改變示範形式"], "怎樣分辨對方需要另一種示範方式，還是需要更多時間自己試？"],
      en: [["Listen to what feels hard", "Show the essential movement", "Adapt the demonstration creatively"], "How can you tell whether someone needs a different demonstration or more time to try things independently?"],
    },
  },
  SRE: {
    study: {
      tc: [["學習了解服務對象", "練習提供實際協助", "學習帶領前線同伴"], "在實習中，學習為人爭取資源和直接協助對方，哪一樣更有吸引力？"],
      en: [["Understand the people receiving help", "Practise direct assistance", "Learn to lead other helpers"], "On placement, would you rather learn to secure resources for people or provide practical help directly?"],
    },
    hobby: {
      tc: [["樂於幫身邊的人", "享受一起處理實際困難", "願意召集有經驗的同伴"], "你較享受親自陪人學習，還是帶領更多人互相交流實用經驗？"],
      en: [["Help someone nearby", "Work on a practical difficulty together", "Bring in experienced peers"], "Would you prefer to help one person learn or bring more people together to share practical skills?"],
    },
    search: {
      tc: [["直接接觸求助者", "親身提供實務支援", "可招募和帶領同伴"], "你希望保留多少親身協助別人的時間，才願意接手統籌更多人的工作？"],
      en: [["Meet people seeking help", "Assist them in practical ways", "Recruit and lead fellow helpers"], "How much direct contact would you want to keep if a role involved coordinating other people's work?"],
    },
    work: {
      tc: [["問清對方需要甚麼協助", "先親身了解工作量", "按需要動員合適人選"], "哪些支援需要你親自提供，哪些交給同事反而能讓更多人受惠？"],
      en: [["Clarify what help is wanted", "Experience the workload first-hand", "Mobilise people with suitable experience"], "Which needs call for your direct help and where could involving colleagues help you reach more people?"],
    },
  },
  SRC: {
    study: {
      tc: [["認識不同人的學習需要", "練熟支援日常生活的技巧", "學習編排跟進計劃"], "你較想學習如何即時幫人，還是如何安排穩定的跟進，讓對方逐步獨立？"],
      en: [["Understand different learning needs", "Practise everyday support skills", "Plan consistent follow-up"], "Would you prefer learning to help immediately or arranging steady support as someone becomes more independent?"],
    },
    hobby: {
      tc: [["享受長期陪伴同伴", "親身練習實用技能", "喜歡把每次進步記下來"], "跟同伴約定固定的練習進度，會令互相幫助變得更有意義，還是更有負擔？"],
      en: [["Encourage a partner over time", "Practise useful skills together", "Record small gains"], "Would a shared routine make helping each other more satisfying or start to feel like an obligation?"],
    },
    search: {
      tc: [["可與服務對象建立穩定關係", "需要親身協助", "有清晰的跟進分工"], "你想集中解決眼前的困難，還是長期跟進同一批人，直至他們能獨立處理？"],
      en: [["Support people regularly", "Give hands-on help", "Work with clear follow-up responsibilities"], "Do you prefer meeting immediate needs or following the same people over time as they gain independence?"],
    },
    work: {
      tc: [["確認對方想做到的事", "陪他練習最需要幫助的部分", "記下下次從哪裏繼續"], "對方已經掌握哪些部分，可以由你定期跟進改為有需要才協助？"],
      en: [["Agree on a goal with the person", "Practise the part needing help", "Record where to resume next time"], "Where has someone gained enough independence to ask for help as needed instead of relying on regular support?"],
    },
  },
  SIR: {
    study: {
      tc: [["學習與人商量改善目標", "分析困難的不同成因", "實地練習解決方法"], "要深入了解別人的需要，親身參與實務和研讀分析，哪樣令你更投入？"],
      en: [["Agree on goals with someone", "Study possible sources of difficulty", "Try the methods in practice"], "When learning about people's needs, do you prefer first-hand practical experience or studying the analysis?"],
    },
    hobby: {
      tc: [["喜歡聽人講遇到的難題", "享受一起找原因", "願意動手試驗解決辦法"], "聽完別人的疑問後，跟對方一起親手嘗試，會比單純討論更有樂趣嗎？"],
      en: [["Listen to a friend's difficulty", "Explore the reasons together", "Try a practical solution"], "When someone has a question, do you enjoy trying things together more than discussing possible answers?"],
    },
    search: {
      tc: [["有時間聆聽個人需要", "能深入分析困難", "可陪當事人實際試用建議"], "你希望專注了解一個人的需要，還是也想陪他試試不同的解決方法？"],
      en: [["Listen to individual concerns", "Investigate the obstacles", "Try the advice alongside the person"], "Would you prefer to focus on understanding a person's needs or also help them try out possible solutions?"],
    },
    work: {
      tc: [["由對方最想改善的地方談起", "一起分析哪些因素可以改變", "親自試出一個可行的選擇"], "了解對方的困難後，怎樣判斷建議是否配合他實際擁有的時間和資源？"],
      en: [["Start with the person's priority", "Explore what can change", "Try a workable option together"], "Once you understand the difficulty, how do you check whether your advice fits the person's time and resources?"],
    },
  },
  SIA: {
    study: {
      tc: [["練習專注聆聽", "探究經歷如何影響想法", "創作多種表達同一感受的方式"], "除了探究別人怎樣學習，你也想構思自己的講解方式嗎？"],
      en: [["Practise attentive listening", "Study how experience informs thought", "Create new ways to describe a feeling"], "Beyond studying how people learn, would you enjoy developing your own way of explaining things?"],
    },
    hobby: {
      tc: [["喜歡陪人整理感受", "追問不同想法的由來", "享受尋找貼切的比喻"], "幫別人理解難題時，你特別享受的是找新講法，還是看見對方明白？"],
      en: [["Help someone clarify a feeling", "Explore where an idea comes from", "Imagine a fitting metaphor"], "When helping someone understand, what gives you more pleasure, a fresh explanation or their moment of insight?"],
    },
    search: {
      tc: [["重視深入交談", "可了解個人經歷的脈絡", "可靈活運用文字或圖像"], "你想按既定方式提供指導，還是可以按對方的理解方式重新組織內容？"],
      en: [["Support people in conversation", "Explore personal context", "Use words or images creatively"], "Do you prefer a set approach to guidance or freedom to explain things in ways that suit each person?"],
    },
    work: {
      tc: [["先讓對方完整說出困惑", "試着理解背後的關連", "提出另一個說法讓他選擇"], "當你提出另一個看法，對方是否有空間說出與你理解不同的地方？"],
      en: [["Give someone room to speak", "Explore underlying connections", "Offer a different way to describe them"], "When you offer a new perspective, how much room does the other person have to disagree?"],
    },
  },
  SIE: {
    study: {
      tc: [["學習了解求助者的立場", "分析服務安排的限制", "練習代表需要提出倡議"], "學會了解別人的處境後，你有多想練習運用證據爭取改善服務？"],
      en: [["Hear from people seeking help", "Analyse barriers in services", "Advocate for a change they want"], "After studying people's circumstances, how interested are you in using evidence to argue for better services?"],
    },
    hobby: {
      tc: [["喜歡協助有困難的同伴", "關注相同難題為何重現", "願意向負責人反映訴求"], "別人的問題令你好奇時，你多想主動帶領大家一起深入探討？"],
      en: [["Support peers in difficulty", "Explore why a problem recurs", "Make a case to those in charge"], "When another person's question intrigues you, how keen are you to lead a wider discussion?"],
    },
    search: {
      tc: [["能直接幫助個別人士", "可研究求助過程", "有機會與負責人協商"], "除了理解個別需要，你有多想參與決定資源優先用在哪些服務上？"],
      en: [["Help people individually", "Investigate the path to support", "Negotiate with those in charge"], "Alongside understanding individual needs, how much say do you want in deciding which services get resources?"],
    },
    work: {
      tc: [["先弄清對方想爭取甚麼", "查明卡在哪項安排", "取得同意後再代表他協商"], "哪些反覆出現的需要值得向主管反映，哪些仍需先聽取更多人的意見？"],
      en: [["Clarify what the person wants", "Find the barrier in current arrangements", "Negotiate with their permission"], "Which recurring needs are worth raising with management and which call for more input first?"],
    },
  },
  SIC: {
    study: {
      tc: [["學習深入了解個人需要", "比較不同來源的觀察", "練習有重點地記錄"], "有系統地比較不同人的經驗，會令你更想了解個別需要嗎？"],
      en: [["Understand individual needs", "Compare observations from several sources", "Write focused support notes"], "Would a structured way of comparing people's experiences help sustain your curiosity about individual needs?"],
    },
    hobby: {
      tc: [["樂於陪同伴長期學習", "好奇哪些因素影響進度", "習慣整理有用的提醒"], "交流過後，把有用的知識整理好留給其他人，會令你的興趣更持久嗎？"],
      en: [["Support a peer over time", "Explore what affects progress", "Organise useful reminders"], "Would keeping useful knowledge available for other learners make a shared interest more rewarding over time?"],
    },
    search: {
      tc: [["有持續服務的機會", "可深入了解個別處境", "重視紀錄和交接"], "你較想深入了解少數人的長期變化，還是接觸較多人的不同需要？"],
      en: [["Provide ongoing support", "Investigate personal circumstances", "Coordinate records and handovers"], "Would you rather follow changes in a few people's needs over time or meet a wider range of people?"],
    },
    work: {
      tc: [["聽取當事人最近的需要", "分辨新舊資料為何有出入", "更新下一位協助者需要的重點"], "跟進紀錄還能反映對方目前的需要嗎，哪些判斷值得重新確認？"],
      en: [["Hear the person's current needs", "Investigate conflicting accounts", "Update the essentials for the next helper"], "How well do your records reflect the person's current needs, and which assumptions are worth revisiting?"],
    },
  },
  SAR: {
    study: {
      tc: [["學習鼓勵他人表達", "接觸多種創作媒介", "有機會陪人一起動手"], "學習幫助別人表達自己時，你希望有多少機會親身示範創作技巧？"],
      en: [["Encourage others to express themselves", "Explore different art forms", "Make things alongside learners"], "When learning to help others express themselves, how much do you want to demonstrate creative skills yourself?"],
    },
    hobby: {
      tc: [["享受看見別人願意嘗試", "樂於想出多種表達方式", "陪伴同伴親手完成作品"], "陪人表達感受時，親手一起創作會令你比單純傾談更投入嗎？"],
      en: [["Encourage someone to try", "Invent ways to express an idea", "Work beside a friend on their piece"], "When helping someone express a feeling, would you enjoy making something together as much as talking?"],
    },
    search: {
      tc: [["重視參與者的自主表達", "可運用不同藝術形式", "需要親身帶領實作"], "你想幫人找出表達意念的方式，還是更喜歡陪他們親手完成作品？"],
      en: [["Support personal expression", "Use different art forms", "Guide hands-on practice"], "Do you prefer helping people find a way to express an idea or working alongside them to make something?"],
    },
    work: {
      tc: [["先問對方有甚麼想表達", "提供不同的創作選擇", "一起試用他選的材料"], "你會在哪一刻停止示範，讓對方按自己的想法完成餘下部分？"],
      en: [["Ask what someone wants to express", "Offer creative options", "Try out their chosen materials together"], "At what point do you stop demonstrating so the other person can finish in their own way?"],
    },
  },
  SAI: {
    study: {
      tc: [["學習引導不同的人發言", "設計多樣的表達選擇", "比較參與意願的變化"], "學習用創意支援別人時，你也想研究為何同一做法對不同人有不同影響嗎？"],
      en: [["Support people in speaking up", "Design varied ways to respond", "Study changes in willingness to participate"], "When learning to support people creatively, how much do you want to explore why responses vary?"],
    },
    hobby: {
      tc: [["樂於鼓勵同伴分享", "喜歡創作新的交流方式", "好奇哪些方式令人更自在"], "跟別人一起創作時，了解甚麼令對方願意表達自己也會吸引你嗎？"],
      en: [["Encourage peers to share", "Invent ways to communicate", "Explore what helps people feel at ease"], "When creating with others, are you also curious about what makes someone feel comfortable speaking up?"],
    },
    search: {
      tc: [["以促進交流為主", "可自行設計表達活動", "能研究參與差異"], "你想直接帶領創作，還是希望職位也讓你研究不同人如何學會表達？"],
      en: [["Facilitate communication", "Design expressive activities", "Investigate differences in participation"], "Would you like to lead creative activities or also investigate how different people learn to express ideas?"],
    },
    work: {
      tc: [["先聽取對方的顧慮", "讓他用合意的形式表達", "詢問哪項改動最有幫助"], "甚麼反應能幫你判斷，對方是未掌握表達方法，還是未找到想說的內容？"],
      en: [["Hear the person's concerns", "Offer a creative way to respond", "Investigate which change helped most"], "What tells you whether someone needs a better way to express an idea or more time to decide what to say?"],
    },
  },
  SAE: {
    study: {
      tc: [["學習引導別人整理意見", "練習用多種形式表達", "爭取讓參與者親自提案"], "你最想學會陪伴一個人發展創意，還是帶領一群人互相啟發？"],
      en: [["Support others in clarifying a view", "Express it in different formats", "Win chances for them to pitch it"], "Would you prefer learning to encourage one person's creativity or leading a group to inspire one another?"],
    },
    hobby: {
      tc: [["樂於陪人建立信心", "喜歡一起構思表達方式", "願意推動大家參與討論"], "你喜歡陪人發掘自己的創意，也想負責吸引更多人一起參與嗎？"],
      en: [["Encourage a hesitant contributor", "Create a message together", "Persuade a group to invite their input"], "If you enjoy helping others discover their creativity, would you also enjoy encouraging more people to join?"],
    },
    search: {
      tc: [["直接支援有需要的人", "可設計多樣的表達途徑", "能爭取參與決策的機會"], "你更想協助個人發展自己的聲音，還是代表一群人向外界表達訴求？"],
      en: [["Support people directly", "Design expressive options", "Negotiate access to decisions"], "Would you rather help individuals find their voice or speak up for a group's interests in public?"],
    },
    work: {
      tc: [["問清楚對方最想別人明白甚麼", "一起構思合適的說法", "替他爭取親自發言的機會"], "幫人把意見說得更有說服力時，怎樣保留他們真正重視的部分？"],
      en: [["Clarify what the person wants heard", "Develop the message together", "Secure a chance for them to present it"], "When making a message more persuasive, how do you preserve what matters most to the people behind it?"],
    },
  },
  SAC: {
    study: {
      tc: [["練習因材施教", "探索有趣的表達手法", "學習安排連貫的課程"], "學習用創意回應個別需要時，清晰的進度和跟進方法對你有多重要？"],
      en: [["Adapt teaching to the learner", "Explore imaginative techniques", "Plan a connected series of sessions"], "When learning creative ways of helping others, how important are a clear sequence and regular follow-up?"],
    },
    hobby: {
      tc: [["享受陪伴慢熱的同伴", "用不同創意練習引起興趣", "樂於維持固定的共學時間"], "共同創作時，清楚的分工會令人更自在，還是減少互相啟發的機會？"],
      en: [["Support a friend who needs time", "Create inviting exercises", "Keep a regular time to learn together"], "When creating together, would clear roles put you at ease or leave less room to inspire one another?"],
    },
    search: {
      tc: [["可以長期指導學員", "可靈活創作教材", "有可預期的跟進時間"], "你希望有固定時間陪同一批人發展創意，還是較喜歡短期而多變的接觸？"],
      en: [["Mentor learners over time", "Create flexible learning materials", "Keep a predictable timetable"], "Would you prefer regular time with the same people to develop their ideas or varied, shorter engagements?"],
    },
    work: {
      tc: [["先了解學員想嘗試到哪一步", "按興趣改編表達活動", "把下次可接續的地方記下來"], "哪些固定安排令人更願意表達，哪些反而令他們覺得要有標準答案？"],
      en: [["Ask what a learner feels ready to try", "Adapt a creative activity", "Note a useful starting point for next time"], "Which routines make people feel safe to speak and which suggest there is only one right answer?"],
    },
  },
  SER: {
    study: {
      tc: [["了解怎樣回應迫切需要", "練習分工和帶領團隊", "到現場接受實務訓練"], "學習帶領別人改善服務時，你希望有多少時間親身接觸前線工作？"],
      en: [["Understand urgent needs", "Practise leading a team", "Train in a practical setting"], "When learning to lead service improvements, how much time would you want to spend doing front-line work?"],
    },
    hobby: {
      tc: [["享受互相照應", "喜歡召集同伴出力", "願意一起動手完成工作"], "帶動大家互相幫忙時，自己也能親手出一分力，對你有多重要？"],
      en: [["Look out for others", "Rally a team to help", "Join in the hands-on work"], "When you bring people together to help one another, how much of the practical work do you want to share?"],
    },
    search: {
      tc: [["以服務他人為目標", "有調動人手的權限", "保留直接參與的機會"], "你想以動員別人為主，還是希望自己也經常參與前線服務？"],
      en: [["Meet people's needs", "Deploy a team", "Take a share of practical duties"], "Would you prefer to focus on recruiting support or to spend part of each week helping people directly?"],
    },
    work: {
      tc: [["先確認最急切的需要", "安排合適人選負責", "親身補上前線缺口"], "當更多人願意幫手，甚麼工作仍需要你留在前線才能了解真正的需要？"],
      en: [["Check who needs help soonest", "Delegate to suitable people", "Cover a practical gap yourself"], "As more people get involved, where does staying on the front line help you understand what people need?"],
    },
  },
  SEI: {
    study: {
      tc: [["了解不同人士的需要", "練習帶領服務團隊", "研究成效評估方法"], "除了學習推動改變，你也想學會判斷改變是否真的對人有幫助嗎？"],
      en: [["Understand service users' needs", "Lead a support team", "Study how outcomes are evaluated"], "As well as learning to lead change, would you like to study how to tell whether people actually benefit?"],
    },
    hobby: {
      tc: [["樂於幫助同伴成長", "喜歡召集人手發展計劃", "追問哪些改動真的有用"], "同伴愈來愈投入時，你多想了解究竟是甚麼令他們願意一直參與？"],
      en: [["Support a peer's development", "Bring a group behind a plan", "Investigate which changes helped"], "When a group grows more engaged, how curious are you about what keeps people coming back?"],
    },
    search: {
      tc: [["重視受助者的進展", "負責決定服務重點", "能調查成效和原因"], "你希望有多大空間研究服務成效，再決定為哪些需要爭取資源？"],
      en: [["Support people's progress", "Set service priorities", "Investigate what drives outcomes"], "How much time would you like to assess what works before deciding where to seek support?"],
    },
    work: {
      tc: [["先與服務對象商量期望", "帶領團隊選擇做法", "比較不同人的實際得益"], "聲音最大的意見和最迫切的需要有出入時，你會聽取哪些人的經驗？"],
      en: [["Agree on desired changes with users", "Lead a choice of approach", "Compare the benefits people report"], "When the loudest requests differ from the most pressing needs, whose experience could inform your decision?"],
    },
  },
  SEA: {
    study: {
      tc: [["認識不同的參與需要", "練習帶領群體", "為活動構思新形式"], "如果學習為別人爭取支持時可以自由構思表達方式，會令你更有動力嗎？"],
      en: [["Learn what helps people join in", "Practise group leadership", "Invent activity formats"], "Would freedom to experiment with how you communicate make learning to advocate for others more appealing?"],
    },
    hobby: {
      tc: [["享受帶新朋友融入群體", "喜歡號召同伴參加", "想出有趣的互動方式"], "讓較少參與的人也能發揮創意，會令你更享受帶領大家嗎？"],
      en: [["Welcome someone new", "Rally friends around a shared interest", "Invent playful ways to interact"], "Would finding creative ways for quieter members to contribute make leading others more rewarding?"],
    },
    search: {
      tc: [["可以支援不同背景的人", "有權組織團隊", "可自由設計參與方式"], "你較想接觸已有興趣的人，還是設計新方法吸引一直未能參與的人？"],
      en: [["Support a diverse group", "Lead a team", "Create new forms of participation"], "Would you rather engage people already interested or devise ways to reach those left out so far?"],
    },
    work: {
      tc: [["先聽聽新成員的擔心", "爭取原有成員支持", "構思多種融入群體的方式"], "哪些參與方式只吸引本來就活躍的人，哪些讓較少發言的人也有選擇？"],
      en: [["Listen to newcomers' concerns", "Win support from established members", "Devise several ways to join"], "Which ways of taking part mainly attract regular contributors and which give quieter people a choice?"],
    },
  },
  SEC: {
    study: {
      tc: [["理解服務對象的訴求", "學習跨團隊協商", "練習編排責任和期限"], "學習帶領團隊幫人時，分配有限的人手和時間是否也是你想掌握的部分？"],
      en: [["Understand a person's request", "Practise negotiating across teams", "Schedule responsibilities and deadlines"], "When learning to lead a team that helps others, how keen are you to study how staff time is allocated?"],
    },
    hobby: {
      tc: [["喜歡為同伴提供協助", "樂於聯絡其他人分擔", "享受把分工安排妥當"], "如果推動互助也要長期負責協調和跟進，你會更投入還是覺得有壓力？"],
      en: [["Help a peer get support", "Bring others on board", "Organise a clear division of duties"], "Would ongoing responsibility for coordinating support make a shared interest more meaningful or more demanding?"],
    },
    search: {
      tc: [["以改善服務為目標", "可以代表需要協商", "有權跟進承諾的進度"], "你希望工作以聯絡和爭取支援為主，還是一路跟進到承諾兌現為止？"],
      en: [["Improve access to support", "Negotiate on people's behalf", "Track agreed commitments"], "Do you want to focus on securing support or stay involved until people receive what they were promised?"],
    },
    work: {
      tc: [["確認當事人最需要的結果", "與各方商定負責人", "列明下一次回覆日期"], "答應提供額外支援前，哪些承諾已佔用了團隊可以調動的時間？"],
      en: [["Agree on the outcome someone needs", "Negotiate who will take responsibility", "Set a date for the next update"], "Before promising extra support, which commitments already take up the team's available time?"],
    },
  },
  SCR: {
    study: {
      tc: [["學習從對方角度了解需要", "掌握跟進和交接安排", "練習實際照顧技巧"], "學習怎樣安排支援時，能親自提供實際協助，會否令課程更有意義？"],
      en: [["Understand a person's daily needs", "Organise follow-up and handovers", "Practise direct care skills"], "Would offering direct practical help make a course on organising support feel more meaningful?"],
    },
    hobby: {
      tc: [["享受照應身邊的人", "樂於安排固定的支援時間", "喜歡動手處理不便"], "讓人得到穩定支援和親自幫忙，哪一種滿足感更令你想繼續參與？"],
      en: [["Look after someone nearby", "Arrange dependable support", "Help with a practical difficulty"], "What keeps you involved longer, ensuring people can count on support or helping them directly yourself?"],
    },
    search: {
      tc: [["能持續與人接觸", "有清楚的支援程序", "經常親身協助"], "你想以定期聯絡和安排服務為主，還是希望經常親自協助處理日常需要？"],
      en: [["Support people regularly", "Coordinate a clear care routine", "Help directly with daily tasks"], "Would you prefer arranging regular support or often being there to help with everyday needs yourself?"],
    },
    work: {
      tc: [["問清楚甚麼事最不方便", "安排合適的支援次序", "親身確認做法是否方便對方"], "哪些日常協助仍然必要，哪些已經可以按對方的意願逐步減少？"],
      en: [["Ask which difficulty matters most", "Sequence the help needed", "Check the practical arrangement in person"], "Which kinds of regular help are still useful and which could you reduce if the person wishes?"],
    },
  },
  SCI: {
    study: {
      tc: [["了解不同階段的支援需要", "練習準確記錄觀察", "分析變化的可能原因"], "持續跟進別人的需要時，你也享受從紀錄中學習辨認細微變化嗎？"],
      en: [["Study changing support needs", "Keep accurate observations", "Explore possible causes of a change"], "When learning to follow people's needs over time, would you enjoy spotting subtle changes in their records?"],
    },
    hobby: {
      tc: [["樂於長期陪伴同伴", "喜歡有規律地跟進", "想知道起伏背後的原因"], "關心同伴能否長期參與之餘，你也享受找出令他們難以堅持的原因嗎？"],
      en: [["Offer long-term encouragement", "Check in at regular intervals", "Investigate what lies behind ups and downs"], "Beyond helping others stay involved, would you enjoy working out why some find it difficult to continue?"],
    },
    search: {
      tc: [["能長期接觸同一批人", "可整理連續的觀察資料", "有時間深入了解變化"], "你想跟進既定的服務安排，還是也想從長期紀錄判斷何時需要調整？"],
      en: [["Support the same people over time", "Keep consistent notes", "Investigate changes in their needs"], "Would you like to coordinate ongoing care or also use records over time to spot when needs change?"],
    },
    work: {
      tc: [["聽取對方最近的感受", "把近況和過往紀錄對照", "找出值得再了解的改變"], "甚麼變化值得及早向對方了解，毋須等到下一次例行跟進？"],
      en: [["Ask how things feel now", "Compare with earlier records", "Explore a change that merits attention"], "Which changes are worth asking about now instead of waiting for the next scheduled review?"],
    },
  },
  SCA: {
    study: {
      tc: [["理解求助者的疑慮", "學習整理規則和要求", "設計容易理解的說明"], "你會否想學習怎樣把複雜程序說得容易理解，讓人更有信心自行處理？"],
      en: [["Understand service users' concerns", "Organise rules and requirements", "Design accessible explanations"], "How interested are you in learning to explain complex processes in a way that builds people's confidence?"],
    },
    hobby: {
      tc: [["樂於帶領新人熟習環境", "喜歡整理常見疑問", "創作友善的圖文提示"], "整理經驗供其他人參考時，你有多想自行設計更易明白的表達方式？"],
      en: [["Help a newcomer settle in", "Organise common questions", "Create welcoming visual or written cues"], "When helping others learn from shared experience, how much do you enjoy designing a clearer way to explain it?"],
    },
    search: {
      tc: [["能直接解答使用者疑問", "負責維護準確資料", "可以改寫或設計指引"], "你希望按統一程序提供穩定服務，還是有空間因應不同人的感受調整溝通方式？"],
      en: [["Answer people's questions", "Maintain accurate information", "Rewrite or redesign guidance"], "How much freedom would you like to adapt the way you communicate within a consistent service?"],
    },
    work: {
      tc: [["先聽哪項安排令人不安", "核對必須保留的要求", "用較親切的語言或圖像表達"], "哪些說法雖然符合程序，卻可能令人不好意思再問下去？"],
      en: [["Hear what makes a process daunting", "Check the essential requirements", "Recast them in friendly language or images"], "Which parts of your usual explanation might make someone reluctant to ask another question?"],
    },
  },
  SCE: {
    study: {
      tc: [["認識服務對象的經歷", "學習管理跟進程序", "練習與不同單位協商"], "學習提供可靠支援時，你也想練習帶領團隊協調不同需要嗎？"],
      en: [["Understand the service user's experience", "Manage follow-up procedures", "Negotiate across organisations"], "As well as learning to provide reliable support, would you like to lead a team in balancing different needs?"],
    },
    hobby: {
      tc: [["樂於為同伴排解困難", "喜歡跟進未完成的事", "願意主動聯絡負責人"], "已經可以穩定地支援同伴後，你想進一步決定大家共同的發展方向嗎？"],
      en: [["Help someone resolve a concern", "Track what remains undone", "Seek action from the people responsible"], "Once everyone can rely on your support, would you also enjoy setting the group's future direction?"],
    },
    search: {
      tc: [["能陪伴求助者跟進到底", "有共用的進度紀錄", "可推動其他單位回應"], "你想負責個別跟進，還是也希望有權協調不同部門解決延誤？"],
      en: [["Follow a request through with someone", "Use shared progress records", "Obtain decisions from other teams"], "Would you like to handle individual follow-up or also have authority to resolve delays across teams?"],
    },
    work: {
      tc: [["問清楚延誤帶來的影響", "查清正在等候哪項回覆", "向有權處理的人爭取行動"], "遇到跨部門的需要，怎樣令對方清楚知道誰會跟進，毋須重複交代？"],
      en: [["Ask how a delay affects the person", "Trace the missing response", "Press for action from someone with authority"], "When several teams are involved, how will the person know who can help without repeating their story?"],
    },
  },
  ERI: {
    study: {
      tc: [["負責小組的實務決定", "親身到場操練", "研究做法和成效的關係"], "學習帶領實務工作時，你有多想先比較各種方法的成效才作決定？"],
      en: [["Lead operational decisions", "Practise on site", "Study how methods affect results"], "When learning to lead practical work, how interested are you in comparing results before you choose a method?"],
    },
    hobby: {
      tc: [["喜歡決定團隊怎樣行動", "享受一起動手完成目標", "追究表現好壞的原因"], "帶人一起動手時，你會享受找出成效差異，還是只要大家做到目標便滿足？"],
      en: [["Set a direction for the group", "Join in the practical effort", "Analyse why results vary"], "When leading practical work, do you enjoy investigating differences in results as much as reaching the goal?"],
    },
    search: {
      tc: [["有權帶領實務團隊", "可親自參與操作", "能調查成效的差異"], "你希望有多大決策權，又想花多少時間親自了解現場問題的成因？"],
      en: [["Lead an operational team", "Work alongside it", "Investigate variation in results"], "How much authority do you want to make decisions and how much time to investigate problems first-hand?"],
    },
    work: {
      tc: [["先決定最值得改善的成果", "到場了解實際操作", "查明甚麼因素影響成效"], "哪些決定可以憑現場經驗立即作出，哪些值得多花時間查證？"],
      en: [["Choose an outcome to improve", "Observe operations first-hand", "Investigate what drives the result"], "Which decisions can you make from experience on the ground and which need more investigation?"],
    },
  },
  ERA: {
    study: {
      tc: [["負責分工和取捨", "參與實作訓練", "有空間決定作品風格"], "如果你要對團隊的實際成果負責，能否自行構思設計，會影響學習動力嗎？"],
      en: [["Take charge of team choices", "Practise the craft", "Choose the style of the finished work"], "If you led a practical team, would the freedom to design the result make you more eager to learn?"],
    },
    hobby: {
      tc: [["喜歡召集同伴完成挑戰", "享受一起動手的過程", "希望成果帶有獨特風格"], "決定大家一起做甚麼和決定成品的風格，哪一項對你更有吸引力？"],
      en: [["Organise a group challenge", "Make something together", "Express a distinctive style in the result"], "Which role appeals more, choosing what everyone will make or shaping its style?"],
    },
    search: {
      tc: [["能主導實務工作", "有親身製作的空間", "可影響設計選擇"], "你較想帶隊實現既定設計，還是連成果的外觀和使用方式也由你參與決定？"],
      en: [["Direct day-to-day work", "Join in making things", "Influence design choices"], "Do you want to lead delivery of an existing design or also shape how the result looks and works?"],
    },
    work: {
      tc: [["先讓團隊明白共同目標", "親自示範可行的做法", "留下風格選擇給同伴發揮"], "為了保留令成果與眾不同的特色，你願意讓團隊多花多少時間試做？"],
      en: [["Set a shared objective", "Show a practical approach", "Invite creative variations from the team"], "How much extra time for experimentation is a distinctive feature worth to your team?"],
    },
  },
  ERS: {
    study: {
      tc: [["練習分派實務工作", "親手掌握核心技術", "有機會指導新成員"], "學習管理前線工作時，你也想學懂怎樣協助經驗較淺的人逐步獨立嗎？"],
      en: [["Practise delegating tasks", "Learn the core practical techniques", "Coach a new member"], "When learning to manage practical work, how keen are you to help less experienced people become independent?"],
    },
    hobby: {
      tc: [["喜歡帶隊完成共同目標", "享受親身示範", "樂於看見新手逐漸獨立"], "有機會讓初學者逐漸獨立，會比帶領熟手追求更高水平更吸引你嗎？"],
      en: [["Lead a shared effort", "Show how a skill works", "Help newcomers become independent"], "Would you enjoy helping beginners grow independent more than leading experienced people towards a higher standard?"],
    },
    search: {
      tc: [["可以帶領實務團隊", "經常與同事並肩工作", "負責在職指導"], "你希望負責現場成果之餘，還有多少時間親自指導經驗較少的同事？"],
      en: [["Direct a practical team", "Work alongside colleagues", "Train people on the job"], "Alongside responsibility for results, how much time do you want to coach less experienced colleagues?"],
    },
    work: {
      tc: [["界定可交由新人負責的目標", "親自示範關鍵技巧", "陪對方逐步獨立完成"], "哪些工作即使自己做得較快，也值得留給同事累積獨立處理的經驗？"],
      en: [["Delegate a clear outcome", "Demonstrate the key technique", "Support a learner towards independence"], "Which tasks are worth letting colleagues handle independently even if you could finish them faster?"],
    },
  },
  ERC: {
    study: {
      tc: [["學習決定實務優先次序", "接受現場操作訓練", "練習編訂流程和品質準則"], "比較不同實習機會時，有權安排資源和進度會比單純參與操作更吸引你嗎？"],
      en: [["Set operational priorities", "Train on site", "Write procedures and quality criteria"], "Would a placement with responsibility for resources and timing interest you more than practical work alone?"],
    },
    hobby: {
      tc: [["享受統籌共同目標", "喜歡到場一起實行", "重視清楚的分工次序"], "領導一項實用活動時，有一套穩定的做法會令你更自在，還是限制臨場發揮？"],
      en: [["Coordinate a shared goal", "Take part on site", "Plan a clear order of duties"], "When leading a practical activity, would a routine help you relax or restrict your freedom to adapt?"],
    },
    search: {
      tc: [["有權決定人手安排", "可直接參與前線工作", "負責流程和品質管理"], "你想多處理現場的突發變化，還是有權建立一套長期運作的制度？"],
      en: [["Decide how to deploy staff", "Participate in operations", "Manage processes and quality"], "Would you prefer to make decisions as conditions change or set up systems for dependable operations?"],
    },
    work: {
      tc: [["確定每個人負責的結果", "到現場看做法是否可行", "訂明一致的交接和檢查要求"], "哪些決定經常要等你批准，其實已有足夠清晰的準則讓同事自行處理？"],
      en: [["Assign ownership of outcomes", "Try the workflow in practice", "Standardise handovers and checks"], "Which decisions still wait for your approval even though colleagues have clear criteria to act on their own?"],
    },
  },
  EIR: {
    study: {
      tc: [["有機會作出重要選擇", "研究不同風險的影響", "實地驗證執行條件"], "學習作決策時，如果能親自檢驗分析結果，你會更投入嗎？"],
      en: [["Make consequential choices", "Investigate risks", "Check conditions in the field"], "Would making decisions feel more interesting to study if you could test the evidence first-hand?"],
    },
    hobby: {
      tc: [["喜歡為團隊選擇策略", "享受比較成功的機會", "想親身試過才作決定"], "帶動別人試新方法之前，你會因為有機會親身驗證而加倍投入嗎？"],
      en: [["Choose a group strategy", "Compare its chances of success", "Try it in practice before committing"], "Would a chance to test a new method yourself make you more eager to persuade others to try it?"],
    },
    search: {
      tc: [["對重要選擇有決定權", "可以深入評估風險", "有機會實地考察"], "你希望工作以提出策略為主，還是有權在實際運作中試行和修正決定？"],
      en: [["Own consequential choices", "Analyse risk in depth", "Inspect field conditions"], "Would you prefer to recommend a strategy or also have authority to test and revise it in practice?"],
    },
    work: {
      tc: [["先定出需要作的決定", "分析最影響成敗的因素", "到現場試出可行範圍"], "前線經驗和分析結果有出入時，甚麼資料會令你改變原來的決定？"],
      en: [["Define the decision at hand", "Analyse the decisive risk", "Check practical limits on site"], "When practical experience and analysis disagree, what evidence would change your decision?"],
    },
  },
  EIA: {
    study: {
      tc: [["練習游說不同持份者", "分析選擇的理據", "構思原創提案形式"], "學習以理服人時，你有多喜歡嘗試不同的表達方式，看看哪一種最有說服力？"],
      en: [["Persuade different stakeholders", "Analyse reasons for a choice", "Create an original proposal format"], "When learning to persuade with evidence, how much do you enjoy experimenting with ways to present your argument?"],
    },
    hobby: {
      tc: [["享受帶動有分歧的討論", "喜歡比較支持各方的證據", "嘗試新鮮的說法"], "你更享受用證據贏得認同，還是用新角度令大家重新思考？"],
      en: [["Lead a debate", "Weigh the evidence on each side", "Invent an engaging way to make the point"], "Do you prefer winning agreement with evidence or getting people to rethink an issue by taking a fresh angle?"],
    },
    search: {
      tc: [["有機會主導協商", "負責研究替代方案", "有創作提案的自由"], "你較想參與研究和決策，還是也想主導團隊如何向外界解釋方向？"],
      en: [["Lead negotiations", "Investigate alternatives", "Design the pitch freely"], "Do you want to focus on research and decisions or also shape how the team communicates its direction?"],
    },
    work: {
      tc: [["先釐清要爭取哪項決定", "找出最能左右選擇的證據", "用新角度表達取捨"], "當一個說法特別有說服力，哪些仍未確定的地方最容易被忽略？"],
      en: [["Identify the decision to influence", "Investigate the strongest evidence", "Frame the trade-off in an original way"], "When an argument sounds especially convincing, which uncertainties are easy to overlook?"],
    },
  },
  EIS: {
    study: {
      tc: [["學習承擔決策責任", "分析可能出現的後果", "練習支援面對轉變的人"], "你希望學習怎樣選出最有利的方案，也希望懂得回應受影響的人的顧慮嗎？"],
      en: [["Take responsibility for decisions", "Assess potential consequences", "Support people through change"], "As well as learning to select a proposal, how much do you want to understand the concerns of those affected?"],
    },
    hobby: {
      tc: [["喜歡替群體定方向", "享受推敲各方得失", "關心同伴能否跟上改變"], "如果大家最終仍有不同意見，幫助彼此理解理由已能讓你滿足嗎？"],
      en: [["Set a direction for a group", "Explore how each person may be affected", "Help peers adjust"], "If a group still disagrees, would helping people understand each other's reasoning feel satisfying in itself?"],
    },
    search: {
      tc: [["有權作決定", "重視分析影響範圍", "能跟進受影響人士"], "用分析結果決定優先次序時，你想有多少機會親身聽取受影響人士的意見？"],
      en: [["Make decisions", "Assess who will be affected", "Support people during the transition"], "When setting priorities from evidence, how much direct contact do you want with the people affected?"],
    },
    work: {
      tc: [["說明必須作出的取捨", "查明哪些人承受較多影響", "和他們商量所需支援"], "一個決定令整體表現改善時，你怎樣留意哪些人可能反而承受更大壓力？"],
      en: [["Explain the choice to be made", "Identify who bears the greatest impact", "Agree on support with them"], "When a decision improves overall results, how can you tell who might be carrying more of the burden?"],
    },
  },
  EIC: {
    study: {
      tc: [["作資源分配的決定", "研究風險和回報", "練習保存決策依據"], "如果課程要求清楚記錄每次決策的依據，會令你更享受分析的過程嗎？"],
      en: [["Decide where resources go", "Explore risk and return", "Keep a record of decision criteria"], "Would keeping a clear record of the evidence for each decision add to your enjoyment of analysis?"],
    },
    hobby: {
      tc: [["享受主導策略", "喜歡推算各種可能結果", "有興趣追蹤決定是否奏效"], "當大家要作決定時，收集和整理足夠證據本身也是你享受的部分嗎？"],
      en: [["Choose a strategy", "Explore possible outcomes", "Track results against agreed criteria"], "When a group needs a decision, is organising evidence part of what makes leading it enjoyable for you?"],
    },
    search: {
      tc: [["掌握取捨和資源分配", "負責分析風險", "有可靠資料供日後覆核"], "你想在資訊有限時迅速定方向，還是更重視有明確的審批和覆核機制？"],
      en: [["Set priorities and allocate resources", "Assess risk", "Keep reliable records for review"], "Would you prefer to set direction with limited information or work within a formal review process?"],
    },
    work: {
      tc: [["決定可接受的風險", "檢視最壞情況有多可能出現", "記錄何時必須改變方向"], "還欠哪些資料會影響你是否作決定，哪些可以在決定後繼續跟進？"],
      en: [["Choose an acceptable level of risk", "Assess possible downsides", "Record what would trigger a change"], "Which gaps in the evidence could change your decision and which can you follow up afterwards?"],
    },
  },
  EAR: {
    study: {
      tc: [["領導小組完成項目", "決定作品的創作方向", "親手參與試製"], "學習帶領創作時，你希望自己也掌握多少實際製作技巧？"],
      en: [["Lead a group project", "Set the creative direction", "Make early samples"], "When learning to direct creative work, how much of the hands-on craft would you want to master yourself?"],
    },
    hobby: {
      tc: [["喜歡組織共同挑戰", "享受發展有特色的意念", "樂於參與實際製作"], "有能力推動創意計劃後，還需要親手製作，才覺得這項興趣屬於自己嗎？"],
      en: [["Organise a joint challenge", "Develop a distinctive concept", "Join in the making"], "When you lead a creative project, how much hands-on involvement keeps it enjoyable for you personally?"],
    },
    search: {
      tc: [["有帶隊和決策空間", "能主導創作風格", "能直接參與製作"], "你想主導創意方向後交由別人製作，還是希望有時間親自參與試做？"],
      en: [["Lead a team and make choices", "Direct its creative style", "Take part in hands-on production"], "Would you rather set the creative direction and hand over production or stay involved in making early versions?"],
    },
    work: {
      tc: [["讓團隊商定共同目標", "提出能引起共鳴的構思", "親手試做最難交代的部分"], "甚麼時候親自參與製作能幫團隊解決問題，甚麼時候會限制別人的發揮？"],
      en: [["Agree on a goal with the team", "Set an inspiring creative direction", "Make a sample of what is hard to describe"], "When does working alongside your team help solve a problem and when might it limit others' ideas?"],
    },
  },
  EAI: {
    study: {
      tc: [["練習吸引不同群體支持", "創作新穎的推廣內容", "研究人們怎樣作選擇"], "你較想學習提出有吸引力的構思，還是研究哪些因素令構思得到支持？"],
      en: [["Build support across groups", "Create original campaign material", "Study why people commit"], "Are you more drawn to learning to pitch an idea or finding out why people choose to back it?"],
    },
    hobby: {
      tc: [["喜歡發起新計劃", "享受構思吸引人的主題", "好奇哪些因素促成行動"], "成功令別人欣賞一個新構思後，你會想知道究竟哪一點打動了他們嗎？"],
      en: [["Initiate a project", "Invent an appealing theme", "Explore what moves people to act"], "Once people take an interest in your idea, how much do you want to understand what won them over?"],
    },
    search: {
      tc: [["能決定推廣方向", "有設計訊息的自主權", "能研究受眾選擇"], "你較想以自己的創意判斷帶領團隊，還是先研究受眾的反應再決定方向？"],
      en: [["Set a campaign direction", "Shape its creative message", "Research audience choices"], "Would you prefer to lead from creative judgement or research audience responses before choosing a direction?"],
    },
    work: {
      tc: [["說清楚要爭取哪種支持", "構思有別於慣例的邀請", "分析哪些回應代表真正投入"], "哪些受眾反應值得令你修正方向，哪些只反映少數人的個人喜好？"],
      en: [["Define the commitment you seek", "Design an original invitation", "Analyse which responses show commitment"], "Which audience reactions warrant changing direction and which reflect individual taste?"],
    },
  },
  EAS: {
    study: {
      tc: [["輪流帶領團隊", "設計吸引人的合作主題", "學習指導創作夥伴"], "你較想學習怎樣帶領創作團隊，還是指導個別成員發展自己的風格？"],
      en: [["Take turns leading a team", "Devise a collaborative theme", "Mentor a creative partner"], "Would you rather learn to lead a creative team or help individual members develop a style of their own?"],
    },
    hobby: {
      tc: [["喜歡號召新夥伴", "樂於想出有趣的共同計劃", "享受看見同伴發展長處"], "向更多人推介一種創作方式，和陪少數人找到自己的風格，哪樣更吸引你？"],
      en: [["Recruit new collaborators", "Devise an engaging group project", "Help peers develop their strengths"], "Would you rather introduce a creative pursuit to many people or help a few develop a style of their own?"],
    },
    search: {
      tc: [["負責帶隊和定方向", "可以創新合作形式", "有時間培育團隊成員"], "你最想影響最後的創意方向，還是讓更多不同背景的人參與決定？"],
      en: [["Direct a group", "Invent ways of collaborating", "Make time for mentoring"], "Is it more important to shape the final creative direction or to bring more voices into that decision?"],
    },
    work: {
      tc: [["確定團隊要達成的目標", "構思能容納多種風格的主題", "陪成員發展自己的想法"], "當大家都願意參與，怎樣令較少發言的成員也能影響最後的決定？"],
      en: [["Set a shared goal", "Imagine a theme open to different styles", "Support each member's ideas"], "When enthusiasm is high, how can quieter members still influence the final decision?"],
    },
  },
  EAC: {
    study: {
      tc: [["參與提案和商討條件", "創作有特色的方案", "學習規劃資源和進度"], "如果學習推動創意也包括估算所需資源和時間，這樣的課程更吸引你嗎？"],
      en: [["Negotiate a proposal", "Invent a distinctive approach", "Plan resources and milestones"], "Would learning to champion creative ideas appeal more if it included planning time and resources?"],
    },
    hobby: {
      tc: [["喜歡發起共同目標", "享受想出新穎的主題", "樂於協調時間和分工"], "你較享受提出有號召力的構思，還是把它發展成能一直維持的計劃？"],
      en: [["Launch a shared project", "Develop a fresh theme", "Coordinate timing and responsibilities"], "What gives you more pleasure, winning people over to an idea or building a plan that keeps it going?"],
    },
    search: {
      tc: [["能主導對外協商", "有空間構思合作形式", "可以掌握執行進度"], "你希望有權定出創意方向，也願意負責安排進度和資源嗎？"],
      en: [["Lead external negotiations", "Design a partnership format", "Coordinate delivery"], "If you can choose the creative direction, how much responsibility do you want for schedules and resources?"],
    },
    work: {
      tc: [["商定合作雙方的期望", "構思能兼顧各方的方案", "把承諾列成可核對的進度表"], "哪些創意決定需要早點定下來，哪些值得預留修改空間？"],
      en: [["Negotiate expectations", "Invent a concept that brings them together", "Document commitments and deadlines"], "Which creative decisions need an early commitment and which deserve room for revision?"],
    },
  },
  ESR: {
    study: {
      tc: [["有機會帶領同伴", "練習指導和給予回應", "參與前線實習"], "學習帶領別人提供支援時，你多想保留親自處理實際困難的機會？"],
      en: [["Lead peers", "Learn to coach and give feedback", "Gain front-line experience"], "When learning to lead others, how important is a chance to work directly on people's practical difficulties?"],
    },
    hobby: {
      tc: [["喜歡帶領一群人挑戰目標", "樂於陪隊友練習", "享受親身投入活動"], "推動大家互相支援時，能親身參與實際工作，會否增加你投入的意願？"],
      en: [["Guide a group towards a challenge", "Help teammates improve", "Take an active physical part"], "When encouraging others to help one another, would doing some of the practical work keep you more involved?"],
    },
    search: {
      tc: [["主導團隊方向", "負責培育成員", "可定期參與實務工作"], "你想以訂立團隊目標為主，還是希望有固定時間與同事一起做前線工作？"],
      en: [["Set a team direction", "Develop staff", "Join practical work regularly"], "Do you prefer to focus on team goals or reserve regular time to work alongside colleagues on the front line?"],
    },
    work: {
      tc: [["商定團隊想達到的成果", "了解成員想學的本領", "一起完成需要指導的實務部分"], "哪些困難需要你親自落手幫忙，哪些只要讓同事有足夠資源便能解決？"],
      en: [["Agree a team outcome", "Ask what each member wants to learn", "Work together on a practical challenge"], "Which problems need your hands-on help and which could colleagues solve with the right resources?"],
    },
  },
  ESI: {
    study: {
      tc: [["學習帶領不同成員", "練習發展性回饋", "研究合作環境的影響"], "了解不同帶領方式對成員的影響，會令你比單純學習管理技巧更投入嗎？"],
      en: [["Lead people with different needs", "Practise giving developmental feedback", "Investigate team conditions"], "Would studying how leadership affects people interest you as much as learning leadership techniques?"],
    },
    hobby: {
      tc: [["享受為同伴分配角色", "關心各人的成長", "好奇同一個人在不同組合的表現"], "帶領同伴成長時，探究每個人的動力有何不同，對你有多大吸引力？"],
      en: [["Choose roles for a group", "Encourage individual growth", "Explore how the same person fares in different teams"], "When helping others develop, how interested are you in understanding what motivates each person?"],
    },
    search: {
      tc: [["負責人才發展方向", "能定期和成員面談", "有機會調查表現差異"], "你希望職位讓你集中培育團隊，還是能同時研究影響團隊表現的原因？"],
      en: [["Lead staff development", "Coach individuals regularly", "Investigate differences in performance"], "Would you prefer a focus on team development or also a chance to investigate what affects performance?"],
    },
    work: {
      tc: [["訂出團隊發展目標", "聆聽成員想發揮的長處", "分析哪種分工令他更投入"], "同事未達目標時，怎樣分辨他需要指導，還是工作條件妨礙了發揮？"],
      en: [["Set a development goal", "Hear which strengths members want to use", "Study how roles influence engagement"], "When a colleague falls short of a goal, what points to a need for coaching or a change in working conditions?"],
    },
  },
  ESA: {
    study: {
      tc: [["有機會主導團隊活動", "學習培育成員", "設計有創意的合作形式"], "學習鼓勵別人參與時，有自由嘗試新講法或新形式，對你有多重要？"],
      en: [["Direct a group activity", "Practise mentoring", "Design a creative form of collaboration"], "When learning to involve others, how much do you value the freedom to experiment with new forms of communication?"],
    },
    hobby: {
      tc: [["喜歡組織一班同好", "享受鼓勵同伴嘗試新角色", "樂於改編活動形式"], "你會否特別享受以自己的創意，讓意見不同的人都找到參與的方式？"],
      en: [["Organise a group of enthusiasts", "Help peers try new roles", "Invent variations on group activities"], "Would you enjoy inventing ways for people with different views to feel they have a part to play?"],
    },
    search: {
      tc: [["可決定團隊目標", "有責任發展成員", "可創新分工方式"], "你想帶領已有共識的團隊，還是發掘新方式讓持不同意見的人合作？"],
      en: [["Choose team objectives", "Mentor members", "Redesign how people collaborate"], "Would you prefer to lead a like-minded team or find ways for people with different views to work together?"],
    },
    work: {
      tc: [["提出能凝聚團隊的目標", "了解成員想嘗試甚麼", "創造不同形式讓各人發揮"], "哪些溝通方式能讓同事提出不同意見，而不只回應你已經提出的方向？"],
      en: [["Set a motivating goal", "Ask what members would like to try", "Invent different ways to contribute"], "Which ways of communicating invite colleagues to propose alternatives as well as respond to your ideas?"],
    },
  },
  ESC: {
    study: {
      tc: [["練習分配決策責任", "學習指導成員上手", "編訂清楚的職責說明"], "除了學習激勵同伴，你也想掌握怎樣公平分工和定期跟進嗎？"],
      en: [["Delegate decisions", "Coach people in a new role", "Document clear responsibilities"], "Alongside learning to motivate people, would you enjoy studying how to assign work fairly and follow up?"],
    },
    hobby: {
      tc: [["喜歡統籌團隊目標", "享受幫新成員融入", "有興趣整理分工和協作方式"], "讓同伴各展所長之餘，你也願意長期維持清晰公平的分工嗎？"],
      en: [["Lead a group towards a goal", "Help newcomers settle in", "Organise duties and ways to collaborate"], "Would you enjoy keeping responsibilities clear and fair as much as encouraging others to use their strengths?"],
    },
    search: {
      tc: [["能帶領和授權", "重視員工支援", "有明確的職責和程序"], "你想以推動團隊投入為主，還是也喜歡長期跟進每個人的職責和進度？"],
      en: [["Lead and delegate", "Support staff development", "Define duties and procedures"], "Would you prefer to focus on motivating people or also follow up on individual commitments over time?"],
    },
    work: {
      tc: [["交代各人有權作的決定", "了解每個人需要的指導", "記下何時要共同商量"], "跟進團隊進度時，哪些安排有助同事主動承擔，哪些令他們事事等你批准？"],
      en: [["Delegate specific decisions", "Check what guidance people need", "Document when to consult the group"], "Which progress checks encourage ownership and which make colleagues wait for your approval?"],
    },
  },
  ECR: {
    study: {
      tc: [["練習決定資源用途", "學習編排複雜日程", "實地了解工作量"], "學習管理資源時，你希望有多少機會親自了解前線的限制？"],
      en: [["Allocate resources", "Plan complex schedules", "Observe workloads on site"], "When learning to manage resources, how much first-hand experience of practical constraints would you like?"],
    },
    hobby: {
      tc: [["喜歡負責分工", "享受安排時間和物資", "願意親身查看場地和設備"], "負責統籌一項興趣活動時，保留多少親自動手的時間才會令你滿足？"],
      en: [["Take charge of a group effort", "Organise time and supplies", "Inspect spaces and equipment yourself"], "If you took charge of a shared pursuit, how much time would you want to keep for hands-on involvement?"],
    },
    search: {
      tc: [["有權調配資源", "負責人手和工作日程", "可直接接觸前線運作"], "你想掌握整體資源分配，還是希望定期到現場了解人手和設備是否足夠？"],
      en: [["Allocate resources", "Plan staffing and schedules", "Stay in touch with operations on site"], "Do you prefer to oversee resource allocation or also check first-hand whether teams have what they need?"],
    },
    work: {
      tc: [["先決定哪項工作最重要", "列清人手和設備需要", "到場確認安排是否可行"], "哪些工作表面上已有足夠資源，實際上仍因人手、時間或設備不配合而受阻？"],
      en: [["Choose what takes priority", "Map staffing and equipment needs", "Check the plan against real conditions"], "Where do staffing, timing or equipment still hold work up despite an adequate budget?"],
    },
  },
  ECI: {
    study: {
      tc: [["學習替團隊設定優先次序", "建立進度紀錄", "分析預期與實際結果的差異"], "學習規劃和管理時，你有多想追查實際結果和預期有差距的原因？"],
      en: [["Set priorities for a team", "Create progress records", "Analyse gaps between expectations and results"], "When studying planning and management, how curious are you about why results depart from forecasts?"],
    },
    hobby: {
      tc: [["享受帶隊達成目標", "喜歡記下投入和成果", "追問不同策略的成效"], "達到原來的目標後，找出哪些安排最有效，還能令你保持興趣嗎？"],
      en: [["Lead a group challenge", "Track effort and outcomes", "Explore which strategies make a difference"], "Once a target has been met, does finding out which decisions made the difference still interest you?"],
    },
    search: {
      tc: [["可以設定營運目標", "有持續更新的管理資料", "能調查進度差異"], "你希望有多大權力決定營運方向，又願意花多少時間檢視背後的數據？"],
      en: [["Set operational goals", "Monitor current management data", "Investigate differences in progress"], "How much say do you want in operating decisions and how much time to examine the figures behind them?"],
    },
    work: {
      tc: [["決定優先改善哪項成果", "核對每期紀錄的口徑", "研究偏差是否源於原有策略"], "你最常用來判斷成效的數字，有沒有漏掉團隊真正要改善的部分？"],
      en: [["Choose a priority for improvement", "Check that records are comparable", "Investigate whether the strategy explains the gap"], "What might your usual performance measures miss about the result the team is trying to improve?"],
    },
  },
  ECA: {
    study: {
      tc: [["有機會主導計劃", "學習編排多項相連工作", "重新設計合作方式"], "如果資源和期限都已訂好，你會更享受學習怎樣構思新的做法嗎？"],
      en: [["Direct a project", "Plan interdependent work", "Redesign the way a group collaborates"], "Would having a fixed budget and deadline make learning to find creative alternatives more appealing?"],
    },
    hobby: {
      tc: [["喜歡主導共同計劃", "享受把零散安排理順", "想出更直觀的合作方式"], "有明確目標和資源限制時，你享受另想新方法，還是更想按計劃完成？"],
      en: [["Lead a shared plan", "Organise scattered commitments", "Invent a clearer way to work together"], "With a clear goal and limited resources, would you rather find an original approach or follow the plan?"],
    },
    search: {
      tc: [["可決定資源分配", "負責跨團隊統籌", "可以重新設計流程"], "你想在成熟制度中帶領團隊，還是希望有空間重新設計大家合作的方式？"],
      en: [["Direct resources", "Coordinate across teams", "Design new workflows"], "Would you prefer to lead within an established system or have scope to redesign how people work together?"],
    },
    work: {
      tc: [["訂明最重要的交付成果", "梳理工作之間的先後關係", "用新形式展示各人如何配合"], "哪些新安排令同事更容易掌握重點，哪些只令工作多了一層程序？"],
      en: [["Set the main outcome", "Map dependencies", "Design a fresh view of how contributions fit together"], "Which changes make priorities clearer to colleagues and which simply add another layer of procedure?"],
    },
  },
  ECS: {
    study: {
      tc: [["主導小組的資源分配", "編排職責和進度", "練習為成員提供指導"], "學習分配工作時，你也想掌握怎樣兼顧每個人的發展需要嗎？"],
      en: [["Direct group resources", "Organise roles and timing", "Coach a member taking on new work"], "When studying how to allocate work, how interested are you in matching responsibilities to development needs?"],
    },
    hobby: {
      tc: [["樂於為團隊分配角色", "喜歡訂立可跟進的計劃", "關心同伴想學甚麼"], "除了如期達成目標，讓每位同伴都有成長機會，對你有多重要？"],
      en: [["Assign roles in a group", "Plan regular checkpoints", "Support a peer's learning goals"], "Beyond reaching a goal on time, how much does it matter that everyone gets a chance to grow?"],
    },
    search: {
      tc: [["可調配人手和工作量", "能安排輪替和跟進", "有機會培訓同事"], "除了分配工作和追蹤進度，你還想花多少時間協助同事克服困難？"],
      en: [["Allocate people and workload", "Coordinate rotations and reviews", "Develop colleagues' skills"], "Beyond assigning work and tracking progress, how much time do you want to help colleagues overcome difficulties?"],
    },
    work: {
      tc: [["選定誰可承擔下一項責任", "預留交接和練習時間", "安排合適的指導"], "遇到工作分配不平均時，哪些責任可以調整，哪些同事更需要支援？"],
      en: [["Choose who could take on a responsibility", "Schedule handover and practice", "Offer suitable coaching"], "When workloads are uneven, which duties could move and who would benefit more from support?"],
    },
  },
  CRI: {
    study: {
      tc: [["掌握標準程序", "逐步親身操作", "分析出錯的原因"], "除了學懂準確執行程序，你還想知道怎樣找出反覆出錯的原因嗎？"],
      en: [["Learn standard procedures", "Carry them out yourself", "Analyse the source of errors"], "Beyond learning to follow a procedure accurately, would you like to investigate why errors keep recurring?"],
    },
    hobby: {
      tc: [["喜歡有明確規格的活動", "享受反覆操作至熟練", "好奇同樣做法為何結果不同"], "跟着清晰的進度練習時，了解每種方法為何有效，會令你更享受過程嗎？"],
      en: [["Follow precise specifications", "Practise physical techniques", "Explore why similar attempts differ"], "When following a structured practice routine, does knowing why each method works add to the pleasure?"],
    },
    search: {
      tc: [["負責維持流程準確", "能實地覆核做法", "有時間調查偏差"], "你較想維持日常運作準確，還是也希望有時間追查反覆出現的差錯？"],
      en: [["Keep procedures accurate", "Check practice on site", "Investigate discrepancies"], "Would you prefer to keep daily operations accurate or also have time to trace the causes of recurring errors?"],
    },
    work: {
      tc: [["核對規定和實際紀錄", "親身重做有疑問的環節", "找出偏差首次出現的條件"], "哪些偏差只要即時修正，哪些可能反映整個流程需要改善？"],
      en: [["Compare procedures with records", "Repeat a disputed operation", "Identify when the discrepancy first appears"], "Which discrepancies need a quick correction and which could point to a wider problem in the process?"],
    },
  },
  CRA: {
    study: {
      tc: [["學習有系統的分類", "實際布置工作空間", "設計清楚的標記和佈局"], "學習按規格完成製作時，能夠自己設計部分細節，會增加你的學習興趣嗎？"],
      en: [["Learn systematic classification", "Arrange a working space", "Design signs and layouts"], "When learning to work to a specification, would choosing some of the design details add to your motivation?"],
    },
    hobby: {
      tc: [["享受整理工具和收藏", "喜歡動手改變擺放方式", "追求和諧清楚的視覺效果"], "有清晰規格可以依循時，你有多想在細節中保留自己的風格？"],
      en: [["Organise tools and collections", "Rearrange them by hand", "Develop a clear visual style"], "When a craft has clear standards, how much freedom do you want to give the details your own style?"],
    },
    search: {
      tc: [["負責物料和場地安排", "可親自改動佈置", "能設計標記和指示"], "你想按清楚的規格整理物品和空間，還是希望有權調整擺放和標示方式？"],
      en: [["Manage supplies and spaces", "Change the physical layout", "Design visual guidance"], "Would you prefer to follow clear specifications or have a say in how spaces and materials are arranged?"],
    },
    work: {
      tc: [["按使用次序分類", "親身試用不同擺放位置", "設計一眼可辨的提示"], "哪些安排看起來整齊，實際使用時仍令人花時間尋找或辨認？"],
      en: [["Group items by order of use", "Try different positions in practice", "Create visual cues that stand out"], "Which arrangements look tidy but still take people time to navigate in practice?"],
    },
  },
  CRS: {
    study: {
      tc: [["掌握服務流程", "實地練習物資準備", "學習協助不熟悉安排的人"], "掌握一套有系統的做法後，學習怎樣教人運用，對你有多大吸引力？"],
      en: [["Learn a service sequence", "Practise setting up supplies", "Guide people unfamiliar with the arrangements"], "Once you understand a reliable procedure, how keen are you to learn to teach it to others?"],
    },
    hobby: {
      tc: [["喜歡事先整理所需物品", "樂於動手做好準備", "享受讓同伴容易參與"], "自己掌握了可靠的技巧後，幫助別人也做到同樣效果，會令你更想繼續嗎？"],
      en: [["Organise supplies in advance", "Set up the space yourself", "Help others take part easily"], "Once you can rely on your skill, would helping someone else achieve the same result renew your interest?"],
    },
    search: {
      tc: [["有明確的準備和交接工作", "能親身處理物資", "可直接幫助使用者"], "你希望專心維持後勤運作，還是想直接接觸使用服務的人，了解他們遇到的困難？"],
      en: [["Coordinate preparation and handover", "Handle materials directly", "Help people using the service"], "Would you rather concentrate on operations behind the scenes or also hear directly from the people using them?"],
    },
    work: {
      tc: [["排好工作次序", "親自確認所需物品已備妥", "留意誰仍在等候協助"], "哪些整理和準備工作最能減輕同事負擔，哪些其實很少有人用得着？"],
      en: [["Sequence the work", "Check supplies in person", "Notice who is still waiting for help"], "Which parts of your preparation save colleagues the most effort and which rarely get used?"],
    },
  },
  CRE: {
    study: {
      tc: [["學習管理存量和時限", "參與現場操作", "練習協調不同負責人"], "學習安排實務工作時，你有多想進一步負責協調資源和決定優次？"],
      en: [["Manage stock and deadlines", "Join practical operations", "Negotiate with different team leads"], "When studying practical procedures, how interested are you in directing resources and setting priorities too?"],
    },
    hobby: {
      tc: [["樂於籌備工具和時間", "享受即場處理實務", "喜歡協調同伴分擔工作"], "建立了有效的練習方式後，你會想帶領其他人一同採用嗎？"],
      en: [["Plan equipment and timing", "Handle practical tasks on site", "Agree on responsibilities with others"], "Once you have found a reliable way to practise, would you enjoy taking the lead in introducing it to others?"],
    },
    search: {
      tc: [["掌管工作和物資紀錄", "需要現場核實", "可以協調人手和交付"], "你較想管理自己負責的工作流程，還是協調不同崗位之間的交接？"],
      en: [["Track work and materials", "Check conditions first-hand", "Negotiate staffing and deliveries"], "Would you rather manage your own workflow or coordinate handovers between teams?"],
    },
    work: {
      tc: [["核對未完成的工作和物資", "親自確認現場欠缺甚麼", "爭取負責人落實補給時間"], "哪些交接問題可以用更清晰的安排解決，哪些需要有人重新分配責任？"],
      en: [["Check outstanding work and supplies", "Inspect shortages yourself", "Secure a delivery commitment"], "Which handover problems need clearer arrangements and which require a decision about who is responsible?"],
    },
  },
  CIR: {
    study: {
      tc: [["學習資料管理準則", "分析資料矛盾的來源", "親身採集和核對資料"], "如果資料有出入，你最想學習追查紀錄，還是親身驗證實際情況？"],
      en: [["Apply data management standards", "Analyse conflicting information", "Collect and check data yourself"], "When information conflicts, would you rather learn to trace the records or check the situation first-hand?"],
    },
    hobby: {
      tc: [["喜歡建立完整的紀錄", "好奇資料為何不一致", "願意親自查驗來源"], "能夠親自驗證資料是否準確，會比整理現成資料更有樂趣嗎？"],
      en: [["Keep a detailed record", "Investigate conflicting entries", "Inspect the original source yourself"], "Would you enjoy checking something first-hand more than organising information gathered by others?"],
    },
    search: {
      tc: [["負責資料質素", "有時間追查矛盾", "可到現場核對紀錄"], "你想專心核對資料，還是希望有機會到現場確認紀錄與實際情況是否相符？"],
      en: [["Maintain data quality", "Investigate contradictions", "Check records in person"], "Would you prefer to verify records at a desk or also check them against what happens in practice?"],
    },
    work: {
      tc: [["核對資料定義和日期", "追查出現矛盾的原因", "到現場驗證最有可能的解釋"], "紀錄與實際情況不符時，哪些差異值得追溯至資料最初收集的環節？"],
      en: [["Check definitions and dates", "Investigate the discrepancy", "Test the likely explanation in the field"], "When records differ from reality, which gaps are worth tracing back to how the data was collected?"],
    },
  },
  CIA: {
    study: {
      tc: [["統一不同來源的資料格式", "分析可以比較的特徵", "自訂圖文編排"], "學習核實資料時，你也想研究怎樣重新編排內容，讓關係更清楚嗎？"],
      en: [["Standardise source records", "Examine comparable features", "Design a visual layout"], "When learning to verify information, would you also like to explore how presentation can clarify connections?"],
    },
    hobby: {
      tc: [["喜歡建立有條理的分類", "享受辨認細微差異", "創作有特色的整理方式"], "整理資料時，找到新穎的表達方式和發現隱藏的規律，哪樣更吸引你？"],
      en: [["Organise categories", "Explore subtle differences", "Invent an appealing visual arrangement"], "When organising information, are you drawn more to finding patterns or inventing ways to show them?"],
    },
    search: {
      tc: [["需要維護完整資料", "能深入分析異同", "可設計比較介面"], "你希望專注整理和分析資料，還是也想設計讓人看懂資料的方法？"],
      en: [["Maintain complete records", "Analyse differences", "Design comparison views"], "Would you like to focus on organising and analysing information or also design how people see the findings?"],
    },
    work: {
      tc: [["先核對分類準則", "分辨真正有意義的差異", "選擇能突出差異的圖像"], "為了讓讀者一眼看出規律，哪些細節可以簡化，哪些差異一定要保留？"],
      en: [["Align category definitions", "Identify differences that matter", "Create a visual contrast that brings them out"], "Which details can you simplify to reveal a pattern and which differences must stay visible?"],
    },
  },
  CIS: {
    study: {
      tc: [["學習查閱和整理規則", "分析不同條件的關係", "練習向初次接觸的人解釋"], "如果學到的查證技巧能幫助別人作知情選擇，你會更願意鑽研嗎？"],
      en: [["Organise reference material", "Investigate how conditions interact", "Explain options to a newcomer"], "Would you be more motivated to learn how to check information if it helped others make informed choices?"],
    },
    hobby: {
      tc: [["喜歡整理可查閱的資料", "享受解開規則疑點", "樂於幫同伴了解選擇"], "你會因為別人可以放心依賴你查證過的資料，而更享受鑽研的過程嗎？"],
      en: [["Compile useful references", "Explore puzzling rules", "Help a peer compare options"], "Does knowing someone can rely on what you have checked add to the pleasure of investigating a subject?"],
    },
    search: {
      tc: [["負責維護準確資訊", "有機會查證例外", "直接向使用者解說"], "你想負責資料的準確性，還是希望同時解答使用者對資料的疑問？"],
      en: [["Maintain trustworthy information", "Investigate exceptions", "Guide people through their options"], "Would you rather look after the accuracy of information or also answer questions from the people using it?"],
    },
    work: {
      tc: [["核對最新資料", "分析哪些條件適用", "按對方的疑問逐項解釋"], "當資料正確但對方仍然不明白，你怎樣找出他真正要作的決定？"],
      en: [["Check current guidance", "Examine which conditions apply", "Explain the options in response to questions"], "When accurate information still leaves someone unsure, how can you find out what decision they face?"],
    },
  },
  CIE: {
    study: {
      tc: [["建立可覆核的資料紀錄", "研究偏差的影響", "練習向負責人提出建議"], "除了解釋資料差異，你還想練習根據發現說服別人改變做法嗎？"],
      en: [["Keep auditable records", "Analyse the effects of errors", "Make recommendations to those responsible"], "As well as explaining discrepancies, how much would you enjoy learning to persuade people to act on your findings?"],
    },
    hobby: {
      tc: [["樂於整理共同資源的紀錄", "享受查出不一致的原因", "願意爭取改善做法"], "整理出可靠的發現後，你有多想用它們影響大家的選擇？"],
      en: [["Track shared resources", "Explore reasons for inconsistencies", "Advocate for a better approach"], "Once you have checked your findings, how much would you enjoy using them to influence a group's choices?"],
    },
    search: {
      tc: [["負責核實重要資料", "能追查異常情況", "可以影響改善決定"], "你滿足於交出可靠的分析，還是希望有機會說服決策者改善制度？"],
      en: [["Verify critical records", "Investigate anomalies", "Influence corrective decisions"], "Is providing reliable analysis enough for you or do you want to persuade decision makers to change the system?"],
    },
    work: {
      tc: [["整理清楚的查證紀錄", "估計偏差可能帶來的後果", "爭取有權處理的人作決定"], "哪些異常情況已有足夠證據提出改善建議，哪些仍需要繼續觀察？"],
      en: [["Document what you verified", "Estimate the consequences of a discrepancy", "Seek a decision from the responsible person"], "Which unusual findings justify recommending a change and which need more observation?"],
    },
  },
  CAR: {
    study: {
      tc: [["學習資料編排原則", "創作不同的版面設計", "親手製作和試用樣本"], "學習安排設計細節時，有機會親手製作，會加深你對內容的興趣嗎？"],
      en: [["Organise reference material", "Create different page designs", "Make and try physical samples"], "When learning to organise design details, would a chance to make the result yourself deepen your interest?"],
    },
    hobby: {
      tc: [["樂於整理常用資料", "喜歡改變圖文的呈現", "享受親手製成可用的物品"], "精心安排好作品的形式後，親自處理製作細節還有多大樂趣？"],
      en: [["Organise useful information", "Experiment with visual form", "Make a usable object by hand"], "Once the layout and style are clear, how enjoyable is the hands-on work of making the details fit?"],
    },
    search: {
      tc: [["負責有系統地編排內容", "有版面設計空間", "可以親手檢查成品"], "你希望集中處理版面和細節，還是也想親自測試成品是否方便使用？"],
      en: [["Structure content", "Design layouts", "Check a finished product in person"], "Do you want to concentrate on layout and detail or also test how easy the finished result is to use?"],
    },
    work: {
      tc: [["先安排資料的查找次序", "設計能引導視線的版面", "拿起實物試試是否順手"], "哪些一致的設計方便人實際操作，哪些地方需要因應使用方式而破例？"],
      en: [["Plan the order of retrieval", "Design a layout that guides the eye", "Try using the physical version"], "Where does consistent design make things easier to use and where does practical use justify an exception?"],
    },
  },
  CAI: {
    study: {
      tc: [["分類整理複雜資訊", "用不同形式表達概念", "研究讀者的理解過程"], "比較不同編排方式時，你會想研究它們怎樣影響別人的理解嗎？"],
      en: [["Classify complex information", "Express concepts in different formats", "Investigate how readers understand them"], "When comparing ways of presenting information, would you enjoy studying their effects on understanding?"],
    },
    hobby: {
      tc: [["喜歡為零散內容編目", "享受設計新的閱讀順序", "好奇甚麼令關係更易理解"], "你喜歡按美感編排作品，也想了解甚麼令一種安排比另一種更吸引人嗎？"],
      en: [["Catalogue scattered material", "Design a fresh reading path", "Explore what makes connections clear"], "Beyond arranging things to please the eye, do you enjoy finding out what makes one arrangement more appealing?"],
    },
    search: {
      tc: [["負責編輯和組織資訊", "可自行設計內容結構", "能研究理解上的困難"], "你較想按現有分類整理內容，還是研究內容之間的關係再設計分類？"],
      en: [["Organise and edit information", "Design a content structure", "Study where comprehension breaks down"], "Would you rather organise material within existing categories or study the connections and design your own?"],
    },
    work: {
      tc: [["整理資料的先後關係", "用標題和圖像呈現層次", "查明讀者在哪裏誤解"], "哪些分類對熟悉內容的人清楚，卻令初次接觸的人難以找到答案？"],
      en: [["Order information by dependency", "Create headings and graphics", "Investigate where readers misunderstand"], "Which categories make sense to experts but make it hard for newcomers to find an answer?"],
    },
  },
  CAS: {
    study: {
      tc: [["學習核對內容和次序", "設計淺白的圖文說明", "練習為新手解答疑問"], "學習整理和設計資訊時，你想從使用者得到哪種回饋，才知道自己有進步？"],
      en: [["Check content and sequence", "Design plain-language guidance", "Answer beginners' questions"], "When learning to present information, what feedback from the people using it would make your progress meaningful?"],
    },
    hobby: {
      tc: [["享受整理常見問題", "喜歡用圖文解說", "樂於幫身邊的人入門"], "如果你的編排能令初學者更易欣賞一項創作，會增加你的滿足感嗎？"],
      en: [["Organise common questions", "Create illustrated explanations", "Help someone get started"], "Would making creative work easier for beginners to appreciate add to the pleasure you get from arranging it?"],
    },
    search: {
      tc: [["負責維護有條理的內容", "能設計文字和圖像", "可直接聽取讀者需要"], "你想主要負責編排資訊，還是希望經常聽取使用者意見再修改內容？"],
      en: [["Maintain structured content", "Design text and images", "Respond to readers' needs"], "Would you prefer to organise information independently or revise it through regular contact with readers?"],
    },
    work: {
      tc: [["核對使用者需要的資料", "把難明部分改寫成淺白說明", "請對方指出仍不清楚的地方"], "哪些看似清楚的字眼，可能只有熟悉程序的人才明白？"],
      en: [["Check the required information", "Rewrite the difficult parts creatively", "Invite questions about what remains unclear"], "Which apparently clear terms might only make sense to people who already know the process?"],
    },
  },
  CAE: {
    study: {
      tc: [["掌握準確的資料編排", "創作清楚的提案圖像", "練習主持選項討論"], "學好編排和設計後，你有多想學習如何讓更多人欣賞成果？"],
      en: [["Structure information accurately", "Create visual proposals", "Lead a discussion of options"], "Once you can organise and present material clearly, how much do you want to learn about attracting an audience?"],
    },
    hobby: {
      tc: [["喜歡替群體整理選擇", "享受設計直觀的比較形式", "樂於推動大家取得共識"], "作品的細節都安排妥當後，你會享受主動向人推介它的過程嗎？"],
      en: [["Organise a group's options", "Invent a clear comparison format", "Build agreement on a choice"], "Once the creative details are in place, how much would you enjoy taking the lead in promoting the work?"],
    },
    search: {
      tc: [["負責整理決策資料", "可以設計匯報內容", "能參與協商和提案"], "你想按要求整理和呈現資訊，還是有權決定甚麼內容應該優先讓人看到？"],
      en: [["Organise decision material", "Design a briefing", "Contribute to negotiations"], "Would you rather present information to a brief or help decide what the audience needs to see first?"],
    },
    work: {
      tc: [["按一致準則整理各項選擇", "用視覺對比呈現取捨", "引導討論最需要決定的地方"], "當你突出某個選項的好處，其他選項的重要差異是否仍然容易看見？"],
      en: [["Apply consistent criteria", "Show trade-offs visually", "Lead a discussion of the key choice"], "When you highlight one option's benefits, how easy is it to see what sets the alternatives apart?"],
    },
  },
  CSR: {
    study: {
      tc: [["學習管理服務資料", "練習引導不同使用者", "有機會實地協助"], "學習安排服務時，有機會親自試用流程，會否幫助你理解使用者的處境？"],
      en: [["Manage service information", "Guide different users", "Give practical help on site"], "When learning to organise services, would trying a process yourself help you understand what users experience?"],
    },
    hobby: {
      tc: [["樂於安排參與次序", "喜歡協助新人熟習安排", "願意親身帶人試一次"], "除了承擔支援和統籌，你多想親自跟同伴一起實踐所學？"],
      en: [["Organise an order of participation", "Help newcomers understand the arrangements", "Walk through it together in person"], "As well as organising support, how much would you like to practise alongside the people you help?"],
    },
    search: {
      tc: [["負責服務流程", "能接觸有疑問的人", "可親身協助解決不便"], "你想以安排服務和跟進紀錄為主，還是也想親自協助對方完成較困難的部分？"],
      en: [["Coordinate a service process", "Guide people with questions", "Resolve practical obstacles directly"], "Do you prefer arranging and tracking support or also helping people with the parts they find hardest?"],
    },
    work: {
      tc: [["確認程序安排妥當", "詢問使用者哪裏不方便", "親自走一遍找出障礙"], "哪些已經辦妥手續的安排，對方在實際使用時仍可能需要協助？"],
      en: [["Check the arrangements", "Ask what is hard to use", "Walk through the process in person"], "Even after the arrangements are complete, where might someone still need practical help?"],
    },
  },
  CSI: {
    study: {
      tc: [["學習整理服務紀錄", "了解求助者的經驗", "研究需要未獲滿足的原因"], "除了把別人的意見整理清楚，你有多想學習辨認當中未說明的需要？"],
      en: [["Structure service records", "Understand people's experience of support", "Explore why some needs persist"], "After organising feedback, how interested are you in learning to identify needs that people have left unstated?"],
    },
    hobby: {
      tc: [["喜歡整理大家常問的問題", "樂於協助同伴解惑", "追問甚麼令同一疑問重現"], "有了穩定的互助方式後，了解它對不同人的幫助有多大，對你有吸引力嗎？"],
      en: [["Organise frequently asked questions", "Help peers find answers", "Explore why a question keeps returning"], "Once a support routine is in place, how curious are you about how well it works for different people?"],
    },
    search: {
      tc: [["掌握連貫的服務紀錄", "能聽取當事人意見", "可追查重複求助的原因"], "你想維持準確的服務紀錄，還是有機會研究哪些人經常得不到所需支援？"],
      en: [["Maintain linked service records", "Hear from people seeking help", "Investigate repeat requests"], "Would you prefer to keep service records accurate or also investigate whose needs often go unmet?"],
    },
    work: {
      tc: [["核對歷次跟進資料", "詢問當事人還有甚麼困難", "分析哪些安排未能回應需要"], "對方沒有再聯絡，你怎樣分辨是問題已解決，還是他遇到障礙而放棄？"],
      en: [["Review earlier follow-ups", "Ask what remains difficult", "Investigate where support fell short"], "When someone stops getting in touch, what could distinguish a resolved need from a barrier to access?"],
    },
  },
  CSA: {
    study: {
      tc: [["學習整理大量規則", "練習聆聽使用者的疑問", "嘗試不同文字和視覺風格"], "學習協助不熟悉程序的人時，你會想自己設計更易明白的說明嗎？"],
      en: [["Organise complex rules", "Listen to users' questions", "Experiment with language and visual style"], "When learning to help people with unfamiliar procedures, would you enjoy designing clearer explanations?"],
    },
    hobby: {
      tc: [["喜歡把活動安排交代清楚", "樂於陪新成員熟習規則", "享受創作有趣的入門介紹"], "為別人整理實用資訊時，能用自己的風格表達，對你有多重要？"],
      en: [["Organise activity information", "Guide newcomers through the rules", "Create an engaging introduction"], "When organising useful information for other people, how much do you value presenting it in your own style?"],
    },
    search: {
      tc: [["維護清晰的服務資訊", "可以直接回答查詢", "有空間設計親切的指引"], "你希望按既定方式回覆查詢，還是有空間重新編寫較難理解的指引？"],
      en: [["Maintain clear service information", "Answer enquiries directly", "Design friendly guidance"], "Would you prefer to handle enquiries using established guidance or have room to rewrite unclear instructions?"],
    },
    work: {
      tc: [["核對必要的條件和期限", "聽聽使用者最擔心甚麼", "按實際疑問改寫說明"], "哪些反覆出現的查詢提醒你，現有指引未能讓人清楚知道下一步？"],
      en: [["Check requirements and deadlines", "Listen for the main worry", "Rewrite instructions around real questions"], "Which recurring questions suggest that the guidance leaves people unsure of what to do next?"],
    },
  },
  CSE: {
    study: {
      tc: [["熟習申請和跟進程序", "練習回應焦急的求助者", "學習與負責單位協商"], "安排好日常支援後，學習怎樣帶領別人改善服務，會令你更投入嗎？"],
      en: [["Learn application procedures", "Respond to someone awaiting help", "Negotiate with the responsible team"], "Beyond organising day-to-day support, how keen are you to learn to lead improvements in the service?"],
    },
    hobby: {
      tc: [["樂於整理未完成的安排", "關心同伴還需要甚麼", "願意主動催辦和協調"], "你較享受讓大家都清楚怎樣參與，還是進一步負責決定共同方向？"],
      en: [["Organise pending matters", "Check who still needs support", "Seek commitments from others"], "Would you rather make it easy for everyone to take part or take responsibility for deciding where the group goes?"],
    },
    search: {
      tc: [["可以追蹤個別申請", "需要向求助者解釋進度", "有渠道爭取及時回覆"], "你想做好每次服務交接，還是有權協調多個部門直至需要得到回應？"],
      en: [["Track individual requests", "Explain progress to applicants", "Negotiate a timely response"], "Would you rather manage individual handovers or coordinate several teams until a need is met?"],
    },
    work: {
      tc: [["列出仍待回覆的項目", "向當事人了解等候的影響", "協商確實的下一次回覆時間"], "當幾個部門都有跟進，誰最清楚整件事是否已經解決？"],
      en: [["List outstanding responses", "Ask what the wait means for the person", "Negotiate a definite update time"], "When several departments are involved, who can tell whether the whole issue has been resolved?"],
    },
  },
  CER: {
    study: {
      tc: [["學習管理物資和進度", "練習洽談交付條件", "有機會實地驗收"], "學習協調人手和資源時，能親身了解執行過程，會令你更想深入學習嗎？"],
      en: [["Organise materials and schedules", "Negotiate delivery terms", "Check deliveries in person"], "When studying coordination, would seeing how a plan works in practice make you want to learn more?"],
    },
    hobby: {
      tc: [["喜歡把籌備工作列清楚", "樂於協調大家的承諾", "享受親身確認場地和物資"], "計劃順利進行時，親手完成部分工作能帶來統籌以外的滿足感嗎？"],
      en: [["Organise preparations", "Agree commitments with others", "Inspect the venue and supplies"], "Once a plan is running smoothly, does doing some of the practical work bring a different kind of satisfaction?"],
    },
    search: {
      tc: [["負責物資和時間表", "可與合作方商定條件", "需要到場核實和驗收"], "你較想集中安排時間和資源，還是也有權根據現場情況調整優先次序？"],
      en: [["Maintain resource schedules", "Agree terms with partners", "Inspect work on site"], "Would you prefer to plan time and resources or also have authority to change priorities on the ground?"],
    },
    work: {
      tc: [["整理各項交付的先後次序", "商定負責人和期限", "親身核對物資與現場需要"], "哪些原本合理的安排，現在因為人手或設備限制而需要改動？"],
      en: [["Sequence deliveries", "Negotiate responsibilities and dates", "Check the supplies against actual conditions"], "Which plans made sense initially but now need adjusting because of staffing or equipment limits?"],
    },
  },
  CEI: {
    study: {
      tc: [["掌握資源規劃和預算", "學習協商不同要求", "分析預測誤差"], "學習把計劃安排得有條理時，你也享受分析哪些決定影響成效嗎？"],
      en: [["Plan resources and budgets", "Negotiate competing demands", "Study forecasting errors"], "When studying how to coordinate plans, would you enjoy analysing which decisions influence the results?"],
    },
    hobby: {
      tc: [["喜歡記錄共同資源", "享受協調不同需要", "好奇預計和實際為何有差距"], "統籌一項長期興趣時，了解不同安排的成效，會令你更願意繼續負責嗎？"],
      en: [["Track shared resources", "Negotiate between different needs", "Explore why estimates differ from outcomes"], "Would being able to compare the effects of different decisions make you more willing to keep coordinating a group?"],
    },
    search: {
      tc: [["負責計劃和預算資料", "可協商資源用途", "有機會研究預測準確性"], "你希望以執行已定計劃為主，還是有時間分析風險再向主管提出調整？"],
      en: [["Organise planning figures", "Negotiate resource use", "Investigate forecast accuracy"], "Do you prefer to carry out an agreed plan or also have time to assess risks and recommend changes?"],
    },
    work: {
      tc: [["列出現有承諾和可用資源", "商量各方可以調整的地方", "分析哪項假設最影響可行性"], "哪些未知因素真的會影響優先次序，哪些可以一邊推進一邊了解？"],
      en: [["Map commitments against resources", "Negotiate room for adjustment", "Test the most consequential assumption"], "Which uncertainties could change your priorities and which can you investigate as work continues?"],
    },
  },
  CEA: {
    study: {
      tc: [["整理多個項目的相互關係", "學習主持協調會議", "設計圖像呈現進度"], "學習分配有限資源時，你最想掌握預算管理，還是構思新的推廣方式？"],
      en: [["Organise linked projects", "Lead a coordination meeting", "Create visual plans"], "When learning to allocate limited resources, do you prefer budget planning or inventing new ways to gain support?"],
    },
    hobby: {
      tc: [["樂於整理大家的工作次序", "喜歡協調各人的想法", "享受用圖像呈現全貌"], "有了穩定的安排後，你想保留多少空間去嘗試有創意的新方向？"],
      en: [["Organise a group's tasks", "Bring different views together", "Draw a visual overview"], "Once a plan works reliably, how much freedom would you like to explore new creative directions?"],
    },
    search: {
      tc: [["掌握進度和資源資料", "可與各方商定分工", "能設計新的匯報形式"], "你想專注統籌進度，還是希望由你決定如何向各方呈現複雜的計劃？"],
      en: [["Maintain resource and progress records", "Negotiate responsibilities", "Design new briefing formats"], "Do you want to focus on coordination or also decide how a complex plan is presented to different groups?"],
    },
    work: {
      tc: [["核對人手資源和期限", "找出各方仍需協商的地方", "以清楚圖像展示互相影響的部分"], "哪些人只需知道重要決定，哪些人必須看見各項工作之間的關係？"],
      en: [["Verify responsibilities and deadlines", "Negotiate unresolved points", "Illustrate how the pieces affect one another"], "Who needs only the main decisions and who needs to see how the different parts of the work depend on each other?"],
    },
  },
  CES: {
    study: {
      tc: [["學習編排人手和時限", "練習協商工作分配", "了解成員所需的協助"], "安排大家各司其職時，你也想學習怎樣讓經驗較淺的人有成長機會嗎？"],
      en: [["Plan staffing and deadlines", "Negotiate a division of work", "Learn what support members need"], "When studying how to organise responsibilities, would you also like to help people gain experience?"],
    },
    hobby: {
      tc: [["喜歡安排共同日程", "樂於協調不同人的時間", "關心同伴有沒有支援"], "當你安排好共同計劃後，看見同伴各有所得，對你有多大意義？"],
      en: [["Organise a shared schedule", "Negotiate timing with others", "Help a teammate find support"], "When you have organised a shared project, how much does seeing each person benefit matter to you?"],
    },
    search: {
      tc: [["負責維護人手和進度安排", "有渠道協商工作量", "可協助同事解決困難"], "你想主要負責分配時間和資源，還是也想與同事商量怎樣安排才可行？"],
      en: [["Manage staff schedules", "Negotiate workloads", "Help colleagues overcome difficulties"], "Would you prefer to allocate time and resources yourself or work out feasible arrangements with colleagues?"],
    },
    work: {
      tc: [["列清現有責任和時間", "協商可以調整的分工", "確認每人還需要哪些幫助"], "當進度表看似人人工作量相若，哪些額外的協調或支援工作可能未計算在內？"],
      en: [["List existing duties and time available", "Negotiate a workable split", "Check what assistance each person needs"], "When the schedule looks evenly shared, whose extra coordination or support work might be missing?"],
    },
  },
};
