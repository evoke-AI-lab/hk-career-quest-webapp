import type { Lang } from "../types/career.ts";
import type { Topic } from "./references.copy.ts";

// The first two interests suggest an environment to look for. Each third
// interest changes the question a reader can use to assess that environment.
type Guidance = Record<Lang,readonly [advice:string, question:string]>;
export type LifeCases = Record<Topic,Guidance>;
type Areas = Record<Lang,readonly [study:string,hobby:string,search:string,work:string]>;
function combine(advice:Areas,questions:Areas):LifeCases {
  const area=(index:number):Guidance=>({
    tc:[advice.tc[index],questions.tc[index]],
    en:[advice.en[index],questions.en[index]],
  });
  return {study:area(0),hobby:area(1),search:area(2),work:area(3)};
}

export const openCases:LifeCases = {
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

const advice:Record<string,Areas> = {
  AC: {
    tc: [
      "比較課程留給構思和修改作品的時間。清晰的階段要求也可以兼顧個人風格。",
      "若靈感很多卻難以完成作品，固定的創作時間和自己訂的限制有時反而有助發揮。",
      "比較創作職位時，問清楚風格規範有多細緻，哪些表達方式仍可自行決定。",
      "作品需要維持一貫風格時，先分清哪些特色值得保留，哪些習慣已經限制了新意。",
    ],
    en: [
      "Look at how a course allows time for ideas to develop and for revision. Clear stages can still leave room for individual style.",
      "If ideas come more easily than finished work, regular creative time and a few limits you choose can help.",
      "Ask how detailed the style guidelines are and which aspects of the creative work remain yours to decide.",
      "When consistency matters, distinguish the features that give your work its identity from habits that limit fresh ideas.",
    ],
  },
  AE: {
    tc: [
      "若你想讓自己的創作受到更多人關注，可選兼顧個人風格和向外推介作品的課程。",
      "公開分享可能令你更投入創作，也可能令你太在意別人喜歡甚麼。留意哪種回應會令你期待下一次創作。",
      "有意主導創作方向，可先了解誰有權提出原創構思，又由誰決定哪些構思會獲採用。",
      "爭取支持時，想清楚作品最獨特的地方在哪裏。商議條件時，便知道哪些部分值得堅持。",
    ],
    en: [
      "If you want your work to reach more people, look for courses that help you develop a style and present it to an audience.",
      "An audience can motivate you or steer your choices too much. Notice which feedback makes you keen to create again.",
      "If you want a say in creative direction, ask who can propose original ideas and who decides which ones go ahead.",
      "Knowing what gives your work its distinctive character can help you decide where to stand firm when negotiating support.",
    ],
  },
  AI: {
    tc: [
      "有些創作課重視最後的作品，有些也看重你怎樣研究題材和形成個人觀點。評分準則可反映這個差別。",
      "選一個愈了解愈有話想說的題材，讓深入探索成為創作的動力。",
      "若你重視作品的深度，可了解工作安排有沒有為資料搜集和獨立構思留出時間。",
      "研究可以豐富作品，也可能令主題失焦。先決定希望觀眾理解甚麼，再取捨資料。",
    ],
    en: [
      "Check whether a creative course gives credit for research and an original point of view as well as the finished work.",
      "Choose a subject that gives you more to express the deeper you go. Curiosity can sustain the urge to create.",
      "If depth matters in your creative work, find out how much time is allowed for research and independent thought.",
      "Research can enrich a piece of work or distract from the idea. Decide what you want people to take away before choosing details.",
    ],
  },
  AR: {
    tc: [
      "若你在意作品能否呈現原意，可比較各門課程留給你探索媒介和磨練技巧的時間。",
      "如果你習慣邊做邊想，能夠親手試驗不同材料或手法的興趣，可能比只構思意念更能留住你的興趣。",
      "有些創作職位只參與早期構思。若你在意作品最後的效果，了解自己能參與到哪個階段。",
      "技巧上的限制有時會帶來新風格。取捨時，可回到作品最想傳達的感受。",
    ],
    en: [
      "If you care about how faithfully a piece expresses an idea, compare the time each course gives to exploring media and technique.",
      "If ideas come as you work, look for a creative interest that lets you experiment with materials or techniques yourself.",
      "Some creative roles end at the concept stage. If the final effect matters to you, ask how far your involvement extends.",
      "Technical limits can give rise to a new style. Let the feeling you want to convey guide your compromises.",
    ],
  },
  AS: {
    tc: [
      "如果別人的回應會令你有更多創作靈感，可留意課程怎樣安排同儕交流和觀眾回饋。",
      "獨自創作後與人分享，跟由最初就一起構思，給你的創作自由和人際交流很不一樣。",
      "想透過創作與人建立聯繫，可留意有多少機會了解作品在觀眾心中留下的感受。",
      "別人的回應能讓你看見作品的新意義。若意見分歧，可先分清對方的感受和修改建議。",
    ],
    en: [
      "If other people's responses inspire new ideas, find out how often a course includes feedback from peers and audiences.",
      "Sharing work after creating it alone and collaborating from the outset offer different amounts of freedom and contact.",
      "If connection draws you to creative work, ask how often you get to hear what stays with your audience.",
      "Feedback can reveal new meanings in your work. It helps to separate how people felt from the changes they suggest.",
    ],
  },
  CA: {
    tc: [
      "若你喜歡把複雜資料整理得清楚易明，可選兼顧資訊結構和視覺傳達的課程。",
      "如果編排本身已經很有樂趣，可以選容許你按自己的分類和美感整理內容的興趣。",
      "了解工作對資料格式的一致性有何要求，以及你能否改善內容的編排和呈現方式。",
      "清晰的編排能突出資料之間的關係。當形式愈來愈豐富，也要留意重要差異是否仍然易見。",
    ],
    en: [
      "If you like making complex information easy to follow, consider courses that combine organisation with visual communication.",
      "If arranging things is part of the pleasure, look for a hobby where you can shape both the structure and its appearance.",
      "Ask which aspects of the format have to stay consistent and where you can improve the way information is presented.",
      "Good organisation reveals relationships. As the design grows richer, check that the important distinctions are still clear.",
    ],
  },
  CE: {
    tc: [
      "若你想把規劃工作做得更周全，可選讓你在資源有限、各方要求不同時協調優次的課程。",
      "長遠規劃能令共同興趣持續發展，但也要協調大家對時間和開支的不同期望。",
      "統籌職位的權限差別很大。了解各方要求有衝突時，誰可以重新安排優次。",
      "周詳的計劃也會遇上各方爭取同一批資源。事先議定取捨準則，較容易維持公平和秩序。",
    ],
    en: [
      "Develop your planning skills on a course that asks you to negotiate priorities when resources are limited and needs differ.",
      "Keeping a shared interest going over time can involve negotiating different expectations about time and cost.",
      "Coordination roles vary in authority. Find out who can change priorities when different groups make competing demands.",
      "Even careful plans can face competing demands. Agreeing how to weigh them in advance can keep decisions fair and orderly.",
    ],
  },
  CI: {
    tc: [
      "比較重視準確度的課程時，可留意評核是否也要求你解釋誤差從何而來。",
      "如果整理資料的樂趣在於發現前後不一的地方，可選有不同資料來源供你考證的題材。",
      "有些職位偏重例行核對，有些容許深入追查異常情況。了解兩者各佔多少時間，較容易判斷是否合適。",
      "若同類錯誤反覆出現，值得從資料來源和分類準則找原因，減少日後重複核對的需要。",
    ],
    en: [
      "Among courses that value accuracy, look at whether assessments also ask you to explain where errors come from.",
      "If you enjoy spotting inconsistencies as you organise information, choose a subject with several sources you can compare.",
      "Find out how much time goes into routine checks and how much into finding the cause of unexpected results.",
      "If the same error keeps appearing, the cause may lie in the sources or the rules used to classify the information.",
    ],
  },
  CR: {
    tc: [
      "想學好流程管理，可留意實習是否讓你看見一項規定對前線運作的實際影響。",
      "若你享受按部就班的過程，可選有清晰進階次序，成效又能親身感受到的興趣。",
      "負責規劃流程的人若能經常接觸前線同事，便較容易及早察覺執行上的困難。",
      "若同一程序經常需要變通，值得了解前線的實際限制，讓規定更易執行。",
    ],
    en: [
      "If you enjoy organising how work gets done, look for placements that reveal how procedures affect day-to-day operations.",
      "If you enjoy a clear sequence, consider a pursuit with distinct stages and progress you can experience first-hand.",
      "Regular contact with the people using a procedure makes practical difficulties easier to spot. Ask how the two groups work together.",
      "When a routine often needs exceptions, finding out what gets in the way can help you make the procedure easier to follow.",
    ],
  },
  CS: {
    tc: [
      "想了解有條理的安排如何改善服務，可留意課程是否從使用者的角度評估流程。",
      "讓大家都清楚參與辦法，享有公平的機會，也可以是一項興趣值得投入的原因。",
      "若你重視有秩序的服務，可了解職位在處理資料和直接回應查詢之間的時間分配。",
      "熟悉程序的人容易低估初次接觸的難度。從別人經常疑惑的地方，可看出哪些安排值得簡化。",
    ],
    en: [
      "To explore how good organisation improves a service, look for courses that assess procedures from the user’s perspective.",
      "Making a shared interest easier to join and fairer for everyone can be rewarding in its own right.",
      "Find out how the role divides time between keeping information in order and responding directly to people’s questions.",
      "A familiar process can be daunting to a newcomer. Recurring questions can reveal where simpler arrangements would help.",
    ],
  },
  EA: {
    tc: [
      "想透過創意贏得支持，可比較課程如何兼顧受眾需要、說服力和原創構思。",
      "如果你享受讓更多人認識自己喜愛的事物，可找容許成員自行構思推廣方式的社群。",
      "推廣工作中，決定接觸哪些人和構思怎樣打動他們，未必由同一個人負責。",
      "創新的推廣方式容易引起注意。衡量成效時，也要看希望接觸的人是否願意進一步參與。",
    ],
    en: [
      "If you enjoy winning support for an idea, look at how courses balance persuasion, originality and understanding an audience.",
      "If you enjoy winning others over to a favourite pursuit, seek a group that gives members creative freedom to promote it.",
      "The person who chooses an audience may have little say in the creative approach. Find out who makes each decision.",
      "A fresh approach can attract attention. Judge its effect by whether the people you hoped to reach want to get involved.",
    ],
  },
  EC: {
    tc: [
      "若你希望主導計劃，可留意課程如何把決策、預算和進度管理連在一起。",
      "主理團體事務既能參與決策，也要長期分配有限的時間和資源。兩者能帶來不同的滿足感。",
      "訂立目標和掌管預算未必是同一人的職責。了解兩者的關係，有助判斷職位的實際決策空間。",
      "清晰的指標有助團隊掌握方向。若大家只顧達標，值得重新審視指標與原來目標是否一致。",
    ],
    en: [
      "If you want to lead projects, compare how courses bring decision-making, budgeting and oversight together.",
      "Choosing a direction and making the best use of limited time or resources can be rewarding in different ways.",
      "Whoever sets the targets may have little control over the budget. Check how much authority comes with each responsibility.",
      "Clear measures can guide a team. If hitting the numbers takes over, reconsider how well they reflect your original aim.",
    ],
  },
  EI: {
    tc: [
      "比較課程時，留意評核如何衡量說服力、證據質素，以及你對決策風險的判斷。",
      "若你喜歡以理服人，可選歡迎不同立場、也重視論據是否充分的討論圈子。",
      "了解你能否取得影響決策的資料，以及新證據出現時有多少權力調整方向。",
      "爭取大家認同時，主動說明建議的局限，讓團隊知道在甚麼情況下值得重新考慮。",
    ],
    en: [
      "Look at how courses assess your ability to persuade, weigh evidence and judge the risks involved in a decision.",
      "If you enjoy winning people over through reason, seek a group that welcomes disagreement and values sound evidence.",
      "Find out what evidence you can access and whether you can change direction if new information alters the picture.",
      "When seeking agreement, explain the limits of your proposal so the team knows when to reconsider its direction.",
    ],
  },
  ER: {
    tc: [
      "想帶領團隊把計劃付諸實行，可留意課程有沒有讓學生親自決策，並看見決定帶來的實際影響。",
      "掌握方向和親手參與都可能吸引你。留意承擔統籌責任後，還有沒有時間享受活動本身。",
      "比較管理職位時，可了解你對日常運作有多少決定權，以及與前線的接觸有多密切。",
      "向外作出承諾前，可借助團隊的實務經驗，共同訂出有挑戰又可行的目標。",
    ],
    en: [
      "To lead a team from planning to delivery, look for courses where students see the practical consequences of their decisions.",
      "Leading a project and doing the practical work may both appeal. Protect time for the parts you actually enjoy doing.",
      "Compare how much say you would have over daily operations and how closely you would work with frontline staff.",
      "Before making a commitment, draw on the team’s practical experience to agree on a challenging but realistic target.",
    ],
  },
  ES: {
    tc: [
      "比較管理課程的評核方式時，留意導師會否就你如何帶動其他成員參與提供意見。",
      "若你喜歡帶領同好，可留意團體是否容許成員逐漸分擔決策，讓更多人有機會成長。",
      "帶領成熟的團隊和培育剛起步的成員，日常工作很不同。求職時可先了解團隊的經驗和需要。",
      "帶領團隊爭取共識時，留意還有哪些人沒有表達意見。沉默可以有很多原因。",
    ],
    en: [
      "Look for courses where tutors assess your contribution as a leader, including how you encourage others to take part.",
      "If you enjoy leading a group, look for one where members can grow into sharing decisions with you.",
      "Leading an experienced team and developing new members call for different work. Ask about the team's experience and needs.",
      "When building support for a shared goal, notice whose views are still missing. Silence can mean many things.",
    ],
  },
  IA: {
    tc: [
      "若你喜歡從新角度理解問題，課程是否讓你自訂研究題目和提出不同解釋，便很值得考慮。",
      "值得長期探索的題材，往往容許你隨着認識加深，提出更多自己的解讀。",
      "留意團隊遇到新發現時，是否願意重新考慮原來的解釋，讓你提出不同的研究方向。",
      "新見解若能解答以往懸而未決的疑問，便特別值得深入研究。",
    ],
    en: [
      "If fresh angles appeal, look for freedom to frame your own research questions and explore competing interpretations.",
      "A subject with room for more than one interpretation can keep you curious as your knowledge grows.",
      "Look for a team where unexpected findings can change the direction of an enquiry and new interpretations get a hearing.",
      "An original theory is especially worth pursuing when it explains something the existing account leaves unresolved.",
    ],
  },
  IC: {
    tc: [
      "比較研究課程時，可留意導師會怎樣評價資料來源、研究方法和推論之間的關係。",
      "若你享受從累積的資料中發現規律，可選能長期追蹤變化的題材。",
      "想深入分析問題，先了解資料從何而來，以及你有多少空間質疑現有的分類方式。",
      "資料愈整齊，愈容易忽略分類以外的現象。那些難以歸類的發現，可能值得再研究。",
    ],
    en: [
      "Compare how tutors assess the links between your sources, your research methods and the conclusions you draw.",
      "If you like discovering patterns in a growing body of information, consider a subject you can follow over time.",
      "Ask where the data comes from and how much freedom analysts have to question the categories they inherit.",
      "Tidy data can hide what the categories leave out. Findings that are hard to classify may deserve a closer look.",
    ],
  },
  IE: {
    tc: [
      "想知道研究如何影響決策，可留意課程會否要求你權衡證據，並解釋提出建議的原因。",
      "若你享受觀點受到挑戰，可選重視深入查證、也歡迎理性辯論的社群。",
      "留意分析人員何時參與決策。提早參與通常有更多機會比較不同方案和影響方向。",
      "當別人急於作決定，清楚交代證據有多可靠，也說明哪些新資料會令你改變看法。",
    ],
    en: [
      "If you want research to influence decisions, look for courses that ask you to weigh evidence and defend a recommendation.",
      "If you enjoy having your views challenged, seek a group that values thorough research and thoughtful debate.",
      "Find out when analysts join a decision. Early involvement can give you more scope to compare options and influence the outcome.",
      "When a decision is urgent, explain the strength of the evidence and what new information could change your view.",
    ],
  },
  IR: {
    tc: [
      "選科時可比較實驗和實地研究的比重，留意你有多少機會親自驗證推論。",
      "若親眼觀察令你更想追根究柢，可選一個能長期觀察其變化的題材。",
      "有些研究職位經常到現場了解問題，有些主要依靠別人提供的資料。工作地點和時間分配能反映這個差別。",
      "當研究結果和前線經驗有出入，值得深入探討兩者背後的條件有何不同。",
    ],
    en: [
      "Compare courses by how often you can test your own explanations through experiments or observation in the field.",
      "If seeing something first-hand sparks questions, choose a subject whose changes you can observe over time.",
      "Some researchers gather evidence first-hand and others work mainly with existing data. Ask how a typical week is divided.",
      "When findings differ from first-hand experience, look into the conditions that might explain the gap.",
    ],
  },
  IS: {
    tc: [
      "想深入了解人的經歷，可選讓你學習研究方法，也有機會聽取當事人觀點的課程。",
      "跟經歷不同的人交流，有時比獨自閱讀更容易令你從新角度看熟悉的問題。",
      "留意研究人員能否直接聽到當事人的經驗，以及這些經驗怎樣影響研究方向。",
      "解讀別人的需要時，替不同經歷留點空間。整體趨勢未必足以解釋個別處境。",
    ],
    en: [
      "If you want to understand people’s experiences, look for research training that lets you hear their perspectives directly.",
      "Learning how other people make sense of their experiences can give you a fresh question about a familiar topic.",
      "Find out how often researchers hear directly from the people concerned and how those views shape the research.",
      "Allow for different experiences when interpreting people’s needs. A general trend can miss an individual’s circumstances.",
    ],
  },
  RA: {
    tc: [
      "從評分準則可以看出，課程對技術的準確程度和個人風格各有多重視。",
      "選一門可以慢慢練出自己風格的技藝，熟習基本功後還有發揮的餘地。",
      "了解僱主對成品質素的要求，尤其是哪些細節可以由你憑經驗和美感決定。",
      "知道成品要發揮甚麼作用，便較容易判斷哪些地方可以加入自己的風格。",
    ],
    en: [
      "Read the marking criteria to see how much credit goes to technical precision and how much to personal style.",
      "Look for a craft with room for a style of your own to emerge as your technique develops.",
      "Find out which aspects of the finished work are open to your technical and aesthetic judgement.",
      "Once you know what the finished work needs to do, you can see where there is scope for your own touch.",
    ],
  },
  RC: {
    tc: [
      "想把技術練得穩定，可留意課程是否有清晰的質素要求，並容許你反覆練習。",
      "進步未必每次都很明顯。若你也享受愈做愈穩定的感覺，可選有分級標準的技藝。",
      "求職時可了解團隊如何衡量實務表現，尤其是趕進度時仍需維持的質素。",
      "若做法一變，質素也跟着波動，先找出哪些工序需要一致，哪些可以靈活處理。",
    ],
    en: [
      "For consistent technique, look for a course with clear quality standards and plenty of time for repeated practice.",
      "If getting more consistent feels rewarding even when progress is slow, a pursuit with graded levels may suit you.",
      "Ask how a team judges practical work, especially which standards it expects people to maintain under time pressure.",
      "If quality varies with the method, distinguish the stages that need consistency from those that allow discretion.",
    ],
  },
  RE: {
    tc: [
      "比較實習內容時，留意你有多少機會為實際成果負責，並自行決定怎樣運用資源。",
      "有些興趣愈深入，愈能由你決定怎樣做、值得投入多少時間，以及何時跟別人合作。",
      "技術職位晉升後，管理責任可能增加，親自動手的機會卻減少。比較兩種發展路線的日常工作。",
      "為成果負責，也需要相應的決定權。若兩者有落差，宜及早商議可調動的資源。",
    ],
    en: [
      "Compare how much responsibility you take for practical results on placements, including how resources are used.",
      "Some pursuits offer more say over methods, time and collaboration as your practical skills grow.",
      "Promotion can mean managing more people and doing less hands-on work. Compare a technical route with a move into management.",
      "Responsibility for delivery calls for authority over resources. If the two fall out of step, raise it early.",
    ],
  },
  RI: {
    tc: [
      "比較課程時，除了實習時數，也可留意導師會否講解不同做法為何有不同成效。",
      "有些技藝能讓你一面看見進步，一面找出進步的原因。遇上瓶頸時，這份好奇心尤其有用。",
      "同樣是技術職位，有些只處理眼前故障，有些還容許前線人員調查反覆出錯的原因。",
      "找到有效的方法後，弄清楚它在哪些條件下才有效，可以減少日後重複出錯。",
    ],
    en: [
      "Compare the time set aside for practice and how much help you get in understanding why some methods work better.",
      "A skill can hold your interest when you can see improvement and work out what made the difference, even after progress slows.",
      "Some technical roles focus on fixing immediate faults. Others give the people doing the work time to investigate recurring problems.",
      "Once you find a method that works, knowing when it stops working can help you prevent recurring problems.",
    ],
  },
  RS: {
    tc: [
      "如果想知道所學是否實用，可留意實習期間有多少機會聽到使用者的意見。",
      "學習一門技藝時，跟別人分享實用心得，也可能和自己進步一樣有滿足感。",
      "有些技術職位讓你直接了解使用者的難處。求職時可問雙方平日怎樣交流。",
      "技術上行得通的做法，別人用起來未必順手。留意對方不再需要你協助的時候，往往更能看出成效。",
    ],
    en: [
      "If usefulness matters to you, ask how often people who use your work will give you feedback during placements.",
      "Sharing the practical knowledge you pick up can be as rewarding as seeing your own skills improve.",
      "Some technical roles bring you close to the people who rely on your work. Ask how often you hear from them directly.",
      "A solution can work well in theory and still be awkward to use. Notice when the person you helped stops needing support.",
    ],
  },
  SA: {
    tc: [
      "若你喜歡因人而異的教學方式，可留意課程有多少空間讓你發展自己的表達手法。",
      "選一種能讓不同程度的人都參與創作的興趣，看看你是否享受幫助別人找到自己的表達方式。",
      "教育或服務工作既可能有固定教材，也可能鼓勵因應個別需要自行設計內容。先了解你能作哪些調整。",
      "新的表達方式能吸引注意，也要顧及對方是否更容易明白，並願意說出自己的想法。",
    ],
    en: [
      "If adapting to different learners appeals, look at how much scope a course gives you to develop your own teaching style.",
      "A creative group open to all levels can be rewarding if you enjoy helping other people find their own voice.",
      "Some teaching and support roles prescribe materials. Others give you scope to design your own approach for different needs.",
      "A fresh approach can catch attention. Consider whether it also helps people understand and express their own views.",
    ],
  },
  SC: {
    tc: [
      "如果你想了解長期支援的成效，可留意實習能否讓你持續跟進同一批人的需要。",
      "有些團體有賴熟悉的成員長期陪伴。參與前，不妨想想自己能穩定投入多少時間。",
      "求職時可了解每人負責的個案量，以及同事之間如何分工，讓服務對象得到持續支援。",
      "清晰的安排能讓人安心。當個別需要超出常規，讓對方知道還有哪些途徑可以求助。",
    ],
    en: [
      "If you want to see how support works over time, check whether a placement lets you follow the same people’s progress.",
      "Some groups depend on regular support from familiar faces. Choose a commitment you can comfortably sustain.",
      "Ask about caseloads and how colleagues share responsibility for keeping support consistent.",
      "Clear arrangements can reassure people. When the usual provision falls short, explain what other help is available.",
    ],
  },
  SE: {
    tc: [
      "希望為別人爭取更好的支援，可留意課程是否兼顧直接服務、協商和倡議。",
      "關心別人和召集大家行動都能帶來滿足感。留意你希望保留多少時間與人直接相處。",
      "若你重視服務對象的權益，值得了解前線人員對資源分配和服務方向有多少影響力。",
      "替別人發聲前，先確認對方希望爭取甚麼，以及希望自己參與多少決定。",
    ],
    en: [
      "If you want to secure better support for others, look for training in direct service, negotiation and advocacy.",
      "Supporting someone directly and rallying others can both feel rewarding. Consider how much personal contact you want to keep.",
      "If people’s access to support matters to you, ask how much influence frontline staff have over priorities and funding.",
      "Before speaking on someone’s behalf, find out what they want to achieve and how much say they want in each decision.",
    ],
  },
  SI: {
    tc: [
      "想了解哪種幫助最切合需要，可選讓你接觸服務對象，並學習評估支援成效的課程。",
      "若你喜歡聆聽和了解別人，能定期跟同一群人交流的興趣，或許更能讓你看見他們的轉變。",
      "留意團隊怎樣評估個別需要，以及前線人員能否按後續觀察調整支援方式。",
      "即使情況相似，當事人的需要也可能不同。讓對方有機會修正你對問題的理解。",
    ],
    en: [
      "Look for courses that put you in contact with the people you hope to support and teach you to assess what helps.",
      "If you enjoy listening and learning about others, a regular group gives you a chance to see how people change over time.",
      "Look at how a team assesses individual needs and whether staff can adapt support as they learn more about each person.",
      "Similar circumstances can hide different needs. Give people room to correct your understanding of what matters to them.",
    ],
  },
  SR: {
    tc: [
      "若你想幫助別人獨立生活，可留意實習期間有多少機會協助他們掌握實用技能。",
      "若別人的進步也令你有滿足感，可留意一項興趣有多少機會讓你邊練習邊幫人。",
      "即時替人解決實際困難，和長期陪人掌握技能，對耐性和時間的要求很不同。可先了解兩者的比重。",
      "有時直接代勞會快一點。若對方想學會自己處理，留出嘗試的空間也是一種支持。",
    ],
    en: [
      "To help people gain independence, look for placements where you can support them as they develop practical skills.",
      "If someone else's progress matters to you, consider whether a hobby gives you time to help others as you practise.",
      "Find out how much of the role involves immediate practical help and how much involves coaching people over time.",
      "Taking over can be quicker. When someone wants to learn, giving them room to try is a form of support too.",
    ],
  },
};

const questions:Record<string,Areas> = {
  ACE: {
    tc: [
      "整理和編排作品時，你也想學會怎樣讓別人看出你的獨特之處嗎？",
      "把作品整理好之後，你多想主動爭取讓更多人看到它們的機會？",
      "你想在既有風格下發揮創意，還是有機會影響整個團隊的設計取向？",
      "提出新的設計準則時，你如何讓同事看出哪些細節值得統一，哪些可以各自發揮？",
    ],
    en: [
      "When learning to present your work, do you also want to learn how to make a case for what sets it apart?",
      "Once your work is ready, how keen are you to take the lead in finding an audience for it?",
      "Would you prefer to create within an established style or have a say in the design direction of a whole team?",
      "When proposing design standards, how clear are you about what must match and what each person can decide?",
    ],
  },
  ACI: {
    tc: [
      "學習設計原則時，知道它在甚麼情況下有效，比記熟規則更能吸引你嗎？",
      "留意自己作品的變化時，弄清風格為何轉變也是一種樂趣嗎？",
      "除了負責設計和整理資料，你希望有時間研究哪種呈現方式最有效嗎？",
      "你覺得最清楚的編排，有甚麼證據顯示別人理解起來也同樣容易？",
    ],
    en: [
      "When learning design principles, are you drawn more to studying when they work or to mastering the rules?",
      "Is understanding how your style has changed as interesting to you as looking back at your work?",
      "Beyond design and organisation, would you like time to find out which way of presenting information works best?",
      "What would tell you whether the arrangement you find clearest is also easy for someone else to understand?",
    ],
  },
  ACR: {
    tc: [
      "學習安排作品的結構和細節時，你還想親自掌握製作技巧嗎？",
      "精心構思和安排好細節後，親手完成作品對你還有多少吸引力？",
      "如果大部分時間用來編排和修訂作品，還有多少親自製作的機會才足夠？",
      "哪些設計細節值得親手試過，才決定是否在整套作品中沿用？",
    ],
    en: [
      "When studying how to organise creative work, how important is learning the practical skills to make it yourself?",
      "Once the design and details are settled, how much do you look forward to making the work yourself?",
      "If most of a job involved arranging and refining work, how much hands-on making time would you still want?",
      "Which design details would you want to test yourself before using them across a body of work?",
    ],
  },
  ACS: {
    tc: [
      "如果評核包括別人能否容易理解你的作品，會令你更願意琢磨細節嗎？",
      "如果你的整理和編排能讓別人更容易入門，會令你更願意花時間嗎？",
      "你會因為工作可以令別人更容易理解複雜資訊，而接受較少的創作自由嗎？",
      "作品符合設計要求後，哪些人仍然可能覺得難以理解或使用？",
    ],
    en: [
      "Would feedback on how easily others understand your work make you more interested in refining the details?",
      "Would you enjoy refining how you present creative work if it made the subject more accessible to others?",
      "Would you accept less creative freedom for the chance to make difficult information easier for others to use?",
      "Even if the work meets every design requirement, who might still find it hard to understand or use?",
    ],
  },
  AEC: {
    tc: [
      "你希望創作課也教你怎樣把有吸引力的想法變成可以如期完成的計劃嗎？",
      "把個人創作變成有固定進度的計劃，會令你更有動力，還是多了壓力？",
      "你希望一份創作工作也包括管理進度和預算，還是想交由別人統籌？",
      "為了爭取支持，你有沒有答應一些超出時間或資源所容許的創作要求？",
    ],
    en: [
      "How much would you value learning to turn a promising idea into a plan you can deliver on time?",
      "Would turning a creative interest into a regular commitment give you momentum or add pressure?",
      "Would you welcome responsibility for delivery dates and budgets or prefer support with that side of creative work?",
      "Have you promised more creative work than the available time or resources allow in order to win support?",
    ],
  },
  AEI: {
    tc: [
      "如果課程也探討創意為何打動某些人，你會更想深入學習嗎？",
      "知道甚麼原因令別人認同作品，會增加你的創作樂趣，還是令人分心？",
      "你希望用多少時間了解別人接受或拒絕創意的原因，才決定下一個方向？",
      "當受眾反應不似預期，你憑甚麼判斷應改動作品，還是重新考慮接觸哪些人？",
    ],
    en: [
      "Would you be more interested in a course that also explores why a creative idea appeals to some people?",
      "Does learning why your work appeals to people add to the pleasure of creating it or distract you?",
      "How much time would you want to study why people respond to creative work before choosing a new direction?",
      "If the response is unexpected, what would help you decide whether to change the work or rethink its audience?",
    ],
  },
  AER: {
    tc: [
      "學習推動原創構思時，你希望有多少時間親自製作和試驗？",
      "自己的構思獲得支持後，你還想親手完成多少實際製作？",
      "如果你提出的意念獲得支持，但由其他人負責製作，你會覺得少了甚麼？",
      "哪些細節必須由你親手掌握才能保留原意，哪些可以放心交給合作伙伴？",
    ],
    en: [
      "When learning how to get an idea accepted, how much time do you want for making and testing it yourself?",
      "After others back your idea, how much of the hands-on making would you still want to do yourself?",
      "If your ideas won support but others handled all the making, what would you miss?",
      "Which practical details need your personal touch to preserve the idea, and which can collaborators decide?",
    ],
  },
  AES: {
    tc: [
      "你較想學習為自己的作品爭取支持，還是協助別人發展他們的創意？",
      "別人因你的創作而開始表達自己，會比作品獲得讚賞更令你滿足嗎？",
      "你想在職位中保留多少個人創作時間，又願意花多少心力支持其他人發揮？",
      "邀請別人參與時，哪些決定真的可以跟他們一起作出，哪些創作取捨要由你負責？",
    ],
    en: [
      "Would you rather learn how to win support for your own work or how to help others develop their ideas?",
      "Would inspiring someone to express themselves mean more to you than praise for your own work?",
      "How much time for your own ideas would you want to protect alongside encouraging other people's creativity?",
      "When inviting people to contribute, which creative choices can they genuinely influence and which are yours?",
    ],
  },
  AIC: {
    tc: [
      "整理創作過程和研究資料，會令你更清楚自己的風格如何形成嗎？",
      "研究題材時，整理靈感的過程會帶來新構思，還是佔去創作的時間？",
      "有固定的研究和審閱要求，會令你更安心創作，還是少了探索的空間？",
      "當你已經掌握足夠資料，甚麼會提醒你可以暫停整理，開始發展自己的觀點？",
    ],
    en: [
      "Would keeping track of your creative process and research help you understand how your style develops?",
      "Does organising research spark new ideas or take time away from the creative work you enjoy?",
      "Would regular research and review requirements support your creative work or limit your room to explore?",
      "What tells you that you can pause organising your research and start developing an interpretation of your own?",
    ],
  },
  AIE: {
    tc: [
      "你希望課程除了重視創意和研究，也讓你學習怎樣為構思爭取支持嗎？",
      "創作除了表達你的觀點，你也希望藉此改變別人的想法嗎？",
      "除了自由研究和創作，你還想親自游說別人支持自己的方向嗎？",
      "別人對你的創意有保留時，問題在於理據、表達方式，還是大家重視的目標不同？",
    ],
    en: [
      "Alongside creativity and research, how much do you want to learn about gaining support for an idea?",
      "Beyond expressing what you have discovered, how much would you like your work to change people's minds?",
      "Beyond freedom to research and create, how much would you enjoy making the case for your own direction?",
      "When people hesitate to back your idea, do they question the evidence, the message or the goal itself?",
    ],
  },
  AIR: {
    tc: [
      "研究一個創作題材後，能夠親手試驗表達方式，對你有多重要？",
      "深入了解一種創作手法後，還要親手試過才覺得滿足嗎？",
      "如果職位容許你研究題材和提出構思，最後交由其他人製作，你會滿足嗎？",
      "有些創作疑問繼續搜集資料就能解答，哪些要親手試過才知道？",
    ],
    en: [
      "After researching a creative subject, how much do you want to experiment with the medium yourself?",
      "Once you understand a creative technique, how important is it to use it yourself?",
      "Would you enjoy researching and developing concepts if someone else always made the finished work?",
      "Which creative questions can more research answer, and which depend on trying something yourself?",
    ],
  },
  AIS: {
    tc: [
      "如果你的創作可以幫人理解陌生的觀點，你會更願意深入研究題材嗎？",
      "如果創作能幫助別人理解你鑽研的題材，會否改變你選擇的主題？",
      "選擇創作工作時，有機會幫助別人理解複雜的事情，會影響你的決定嗎？",
      "你了解題材愈深，哪些熟悉的概念反而愈容易令初次接觸的人困惑？",
    ],
    en: [
      "Would you study a subject more closely if your creative work could help someone understand an unfamiliar view?",
      "Would the chance to help someone understand a subject change what you choose to create?",
      "How much would a chance to make difficult subjects accessible to others influence your choice of creative work?",
      "As your knowledge deepens, which ideas now seem obvious to you but may be difficult for a newcomer?",
    ],
  },
  ARC: {
    tc: [
      "學習把意念做成實物時，詳細的評分準則能讓你安心創作嗎？",
      "把靈感變成實物時，預先訂好進度會讓你更自在，還是更受限制？",
      "一份有固定製作流程的工作，能為你騰出創作心力，還是容易令你感到受限？",
      "哪些規律有助你按時完成作品，哪些已經開始妨礙你試新方向？",
    ],
    en: [
      "When turning an idea into something tangible, how much do detailed assessment criteria help you create freely?",
      "When making something you imagined, does having a plan feel freeing or restrictive?",
      "Would a regular production routine leave you more energy to create or make you feel constrained?",
      "Which routines help you finish creative work on time and which get in the way of experimentation?",
    ],
  },
  ARE: {
    tc: [
      "如果課程也評核你如何向人推介親手製作的作品，你會更有動力嗎？",
      "親手完成作品已經令你滿足，還是得到別人支持才令你想繼續？",
      "你想專心創作和製作，還是願意把部分時間用來推介作品和爭取合作？",
      "當最容易得到支持的構思跟你想做的作品有差距，哪部分值得保留？",
    ],
    en: [
      "Would a course feel more motivating if you were also assessed on winning support for what you make?",
      "Is finishing work you made yourself enough, or does winning support make you want to keep creating?",
      "How much making time would you trade for the opportunity to promote your work and find collaborators?",
      "If the easiest idea to sell differs from what you want to make, which elements would you hold on to?",
    ],
  },
  ARI: {
    tc: [
      "學習創作技巧時，了解效果背後的原理會讓你更敢實驗嗎？",
      "即使已經做到想要的效果，你仍然想知道背後的原理嗎？",
      "你較想全心構思和製作，還是希望有時間鑽研每種手法背後的原理？",
      "當你不斷試新手法，甚麼會讓你知道作品已表達到原來的意念？",
    ],
    en: [
      "Would understanding the principles behind a creative technique give you more reason to experiment?",
      "Once you get the creative effect you want, are you still interested in why it works?",
      "Do you want most of your time for making or protected time to investigate how techniques work too?",
      "As you experiment with techniques, how will you know when the work expresses what you set out to say?",
    ],
  },
  ARS: {
    tc: [
      "學習一門創作技巧時，你較想發展自己的作品，還是學會怎樣帶別人入門？",
      "作品能給別人帶來實際幫助，會比純粹表達自己更有滿足感嗎？",
      "創作能直接回應別人的需要，對你有多重要，值得為此減少多少創作自由？",
      "哪種回饋能讓你看出，別人真正用得着你創作的東西？",
    ],
    en: [
      "When learning a craft, would you rather develop your own work or learn to introduce someone else to it?",
      "Does making something useful to someone else add to the satisfaction of expressing yourself?",
      "How much creative freedom would you trade for the chance to make something that directly helps someone?",
      "What feedback would tell you that someone genuinely benefits from what you make?",
    ],
  },
  ASC: {
    tc: [
      "有清楚的學習進度和回饋安排，會令你更放心跟別人交流創作嗎？",
      "有穩定的合作方式，會令你更敢跟別人分享未成熟的創意嗎？",
      "如果有清晰的合作規則，但可自由選擇創作形式，這種安排適合你嗎？",
      "哪些安排能令每個人安心表達，哪些規則反而讓人只敢交出預期的答案？",
    ],
    en: [
      "Would clear milestones and regular feedback make you more comfortable sharing creative work as you learn?",
      "Would a dependable way of working together make you more comfortable sharing unfinished ideas?",
      "Would clear rules for collaboration and freedom over the creative form suit the way you want to work?",
      "Which routines make it easier for people to express themselves and which discourage original contributions?",
    ],
  },
  ASE: {
    tc: [
      "共同創作時，你最想學習如何表達自己的觀點，還是引導大家找到共同方向？",
      "大家一起創作時，你想帶領大家決定方向，還是集中表達自己的想法？",
      "你希望有多少時間親自創作，又有多少時間帶領別人表達想法？",
      "當你想帶領大家走向一個創作方向，哪些意見可能因為你太早定調而被忽略？",
    ],
    en: [
      "Would you rather learn to express your own creative view or help a group find a shared direction?",
      "When creating with others, would you like to shape the group's direction or focus on your own contribution?",
      "How would you like to divide your time between creating your own work and leading others to express their ideas?",
      "Whose ideas might you miss if you set the creative direction before others have had a chance to contribute?",
    ],
  },
  ASI: {
    tc: [
      "別人的反應跟你預期不同時，你會想學習怎樣了解背後的原因嗎？",
      "別人對你的作品有不同理解時，你會想深入了解背後的原因嗎？",
      "可以長期了解自己的作品怎樣影響別人，對你選擇工作有多重要？",
      "當你覺得作品引起共鳴，有甚麼回應可以幫你分辨對方的感受和自己的推測？",
    ],
    en: [
      "When people respond to your work in unexpected ways, would you enjoy learning how to investigate why?",
      "How curious are you about why two people might have very different responses to your work?",
      "How much would the chance to understand the long-term effect of your work on people matter to you?",
      "What feedback helps you distinguish how others actually felt from what you hoped your work would make them feel?",
    ],
  },
  ASR: {
    tc: [
      "學習用創作跟人溝通時，你有多需要親自動手、即時看見對方的反應？",
      "你最喜歡跟人分享作品的感受，還是跟對方一起動手創作？",
      "一份創作工作如果能跟人直接交流，你還希望親自參與多少製作？",
      "跟別人一起創作時，你親手代勞的部分，有哪些其實是對方想自己嘗試的？",
    ],
    en: [
      "When studying creative communication, how much do you want to make things and see people's responses first-hand?",
      "Which draws you closer to others, sharing what a piece means to you or making something together?",
      "In creative work with direct personal contact, how much of the hands-on production would you want to keep?",
      "When creating with someone, which parts you normally do for them might they prefer to try themselves?",
    ],
  },
  CAE: {
    tc: [
      "學好編排和設計後，你有多想學習如何讓更多人欣賞成果？",
      "作品的細節都安排妥當後，你會享受主動向人推介它的過程嗎？",
      "你想按要求整理和呈現資訊，還是有權決定甚麼內容應該優先讓人看到？",
      "當你突出某個選項的好處，其他選項的重要差異是否仍然容易看見？",
    ],
    en: [
      "Once you can organise and present material clearly, how much do you want to learn about attracting an audience?",
      "Once the creative details are in place, how much would you enjoy taking the lead in promoting the work?",
      "Would you rather present information to a brief or help decide what the audience needs to see first?",
      "When you highlight one option's benefits, how easy is it to see what sets the alternatives apart?",
    ],
  },
  CAI: {
    tc: [
      "比較不同編排方式時，你會想研究它們怎樣影響別人的理解嗎？",
      "你喜歡按美感編排作品，也想了解甚麼令一種安排比另一種更吸引人嗎？",
      "你較想按現有分類整理內容，還是研究內容之間的關係再設計分類？",
      "哪些分類對熟悉內容的人清楚，卻令初次接觸的人難以找到答案？",
    ],
    en: [
      "When comparing ways of presenting information, would you enjoy studying their effects on understanding?",
      "Beyond arranging things to please the eye, do you enjoy finding out what makes one arrangement more appealing?",
      "Would you rather organise material within existing categories or study the connections and design your own?",
      "Which categories make sense to experts but make it hard for newcomers to find an answer?",
    ],
  },
  CAR: {
    tc: [
      "學習安排設計細節時，有機會親手製作，會加深你對內容的興趣嗎？",
      "精心安排好作品的形式後，親自處理製作細節還有多大樂趣？",
      "你希望集中處理版面和細節，還是也想親自測試成品是否方便使用？",
      "哪些一致的設計方便人實際操作，哪些地方需要因應使用方式而破例？",
    ],
    en: [
      "When learning to organise design details, would a chance to make the result yourself deepen your interest?",
      "Once the layout and style are clear, how enjoyable is the hands-on work of making the details fit?",
      "Do you want to concentrate on layout and detail or also test how easy the finished result is to use?",
      "Where does consistent design make things easier to use and where does practical use justify an exception?",
    ],
  },
  CAS: {
    tc: [
      "學習整理和設計資訊時，你想從使用者得到哪種回饋，才知道自己有進步？",
      "如果你的編排能令初學者更易欣賞一項創作，會增加你的滿足感嗎？",
      "你想主要負責編排資訊，還是希望經常聽取使用者意見再修改內容？",
      "哪些看似清楚的字眼，可能只有熟悉程序的人才明白？",
    ],
    en: [
      "When learning to present information, what feedback from the people using it would make your progress meaningful?",
      "Would making creative work easier for beginners to appreciate add to the pleasure you get from arranging it?",
      "Would you prefer to organise information independently or revise it through regular contact with readers?",
      "Which apparently clear terms might only make sense to people who already know the process?",
    ],
  },
  CEA: {
    tc: [
      "學習分配有限資源時，你最想掌握預算管理，還是構思新的推廣方式？",
      "有了穩定的安排後，你想保留多少空間去嘗試有創意的新方向？",
      "你想專注統籌進度，還是希望由你決定如何向各方呈現複雜的計劃？",
      "哪些人只需知道重要決定，哪些人必須看見各項工作之間的關係？",
    ],
    en: [
      "When learning to allocate limited resources, do you prefer budget planning or inventing new ways to gain support?",
      "Once a plan works reliably, how much freedom would you like to explore new creative directions?",
      "Do you want to focus on coordination or also decide how a complex plan is presented to different groups?",
      "Who needs only the main decisions and who needs to see how the different parts of the work depend on each other?",
    ],
  },
  CEI: {
    tc: [
      "學習把計劃安排得有條理時，你也享受分析哪些決定影響成效嗎？",
      "統籌一項長期興趣時，了解不同安排的成效，會令你更願意繼續負責嗎？",
      "你希望以執行已定計劃為主，還是有時間分析風險再向主管提出調整？",
      "哪些未知因素真的會影響優先次序，哪些可以一邊推進一邊了解？",
    ],
    en: [
      "When studying how to coordinate plans, would you enjoy analysing which decisions influence the results?",
      "Would being able to compare the effects of different decisions make you more willing to keep coordinating a group?",
      "Do you prefer to carry out an agreed plan or also have time to assess risks and recommend changes?",
      "Which uncertainties could change your priorities and which can you investigate as work continues?",
    ],
  },
  CER: {
    tc: [
      "學習協調人手和資源時，能親身了解執行過程，會令你更想深入學習嗎？",
      "計劃順利進行時，親手完成部分工作能帶來統籌以外的滿足感嗎？",
      "你較想集中安排時間和資源，還是也有權根據現場情況調整優先次序？",
      "哪些原本合理的安排，現在因為人手或設備限制而需要改動？",
    ],
    en: [
      "When studying coordination, would seeing how a plan works in practice make you want to learn more?",
      "Once a plan is running smoothly, does doing some of the practical work bring a different kind of satisfaction?",
      "Would you prefer to plan time and resources or also have authority to change priorities on the ground?",
      "Which plans made sense initially but now need adjusting because of staffing or equipment limits?",
    ],
  },
  CES: {
    tc: [
      "安排大家各司其職時，你也想學習怎樣讓經驗較淺的人有成長機會嗎？",
      "當你安排好共同計劃後，看見同伴各有所得，對你有多大意義？",
      "你想主要負責分配時間和資源，還是也想與同事商量怎樣安排才可行？",
      "當進度表看似人人工作量相若，哪些額外的協調或支援工作可能未計算在內？",
    ],
    en: [
      "When studying how to organise responsibilities, would you also like to help people gain experience?",
      "When you have organised a shared project, how much does seeing each person benefit matter to you?",
      "Would you prefer to allocate time and resources yourself or work out feasible arrangements with colleagues?",
      "When the schedule looks evenly shared, whose extra coordination or support work might be missing?",
    ],
  },
  CIA: {
    tc: [
      "學習核實資料時，你也想研究怎樣重新編排內容，讓關係更清楚嗎？",
      "整理資料時，找到新穎的表達方式和發現隱藏的規律，哪樣更吸引你？",
      "你希望專注整理和分析資料，還是也想設計讓人看懂資料的方法？",
      "為了讓讀者一眼看出規律，哪些細節可以簡化，哪些差異一定要保留？",
    ],
    en: [
      "When learning to verify information, would you also like to explore how presentation can clarify connections?",
      "When organising information, are you drawn more to finding patterns or inventing ways to show them?",
      "Would you like to focus on organising and analysing information or also design how people see the findings?",
      "Which details can you simplify to reveal a pattern and which differences must stay visible?",
    ],
  },
  CIE: {
    tc: [
      "除了解釋資料差異，你還想練習根據發現說服別人改變做法嗎？",
      "整理出可靠的發現後，你有多想用它們影響大家的選擇？",
      "你滿足於交出可靠的分析，還是希望有機會說服決策者改善制度？",
      "哪些異常情況已有足夠證據提出改善建議，哪些仍需要繼續觀察？",
    ],
    en: [
      "As well as explaining discrepancies, how much would you enjoy learning to persuade people to act on your findings?",
      "Once you have checked your findings, how much would you enjoy using them to influence a group's choices?",
      "Is providing reliable analysis enough for you or do you want to persuade decision makers to change the system?",
      "Which unusual findings justify recommending a change and which need more observation?",
    ],
  },
  CIR: {
    tc: [
      "如果資料有出入，你最想學習追查紀錄，還是親身驗證實際情況？",
      "能夠親自驗證資料是否準確，會比整理現成資料更有樂趣嗎？",
      "你想專心核對資料，還是希望有機會到現場確認紀錄與實際情況是否相符？",
      "紀錄與實際情況不符時，哪些差異值得追溯至資料最初收集的環節？",
    ],
    en: [
      "When information conflicts, would you rather learn to trace the records or check the situation first-hand?",
      "Would you enjoy checking something first-hand more than organising information gathered by others?",
      "Would you prefer to verify records at a desk or also check them against what happens in practice?",
      "When records differ from reality, which gaps are worth tracing back to how the data was collected?",
    ],
  },
  CIS: {
    tc: [
      "如果學到的查證技巧能幫助別人作知情選擇，你會更願意鑽研嗎？",
      "你會因為別人可以放心依賴你查證過的資料，而更享受鑽研的過程嗎？",
      "你想負責資料的準確性，還是希望同時解答使用者對資料的疑問？",
      "當資料正確但對方仍然不明白，你怎樣找出他真正要作的決定？",
    ],
    en: [
      "Would you be more motivated to learn how to check information if it helped others make informed choices?",
      "Does knowing someone can rely on what you have checked add to the pleasure of investigating a subject?",
      "Would you rather look after the accuracy of information or also answer questions from the people using it?",
      "When accurate information still leaves someone unsure, how can you find out what decision they face?",
    ],
  },
  CRA: {
    tc: [
      "學習按規格完成製作時，能夠自己設計部分細節，會增加你的學習興趣嗎？",
      "有清晰規格可以依循時，你有多想在細節中保留自己的風格？",
      "你想按清楚的規格整理物品和空間，還是希望有權調整擺放和標示方式？",
      "哪些安排看起來整齊，實際使用時仍令人花時間尋找或辨認？",
    ],
    en: [
      "When learning to work to a specification, would choosing some of the design details add to your motivation?",
      "When a craft has clear standards, how much freedom do you want to give the details your own style?",
      "Would you prefer to follow clear specifications or have a say in how spaces and materials are arranged?",
      "Which arrangements look tidy but still take people time to navigate in practice?",
    ],
  },
  CRE: {
    tc: [
      "學習安排實務工作時，你有多想進一步負責協調資源和決定優次？",
      "建立了有效的練習方式後，你會想帶領其他人一同採用嗎？",
      "你較想管理自己負責的工作流程，還是協調不同崗位之間的交接？",
      "哪些交接問題可以用更清晰的安排解決，哪些需要有人重新分配責任？",
    ],
    en: [
      "When studying practical procedures, how interested are you in directing resources and setting priorities too?",
      "Once you have found a reliable way to practise, would you enjoy taking the lead in introducing it to others?",
      "Would you rather manage your own workflow or coordinate handovers between teams?",
      "Which handover problems need clearer arrangements and which require a decision about who is responsible?",
    ],
  },
  CRI: {
    tc: [
      "除了學懂準確執行程序，你還想知道怎樣找出反覆出錯的原因嗎？",
      "跟着清晰的進度練習時，了解每種方法為何有效，會令你更享受過程嗎？",
      "你較想維持日常運作準確，還是也希望有時間追查反覆出現的差錯？",
      "哪些偏差只要即時修正，哪些可能反映整個流程需要改善？",
    ],
    en: [
      "Beyond learning to follow a procedure accurately, would you like to investigate why errors keep recurring?",
      "When following a structured practice routine, does knowing why each method works add to the pleasure?",
      "Would you prefer to keep daily operations accurate or also have time to trace the causes of recurring errors?",
      "Which discrepancies need a quick correction and which could point to a wider problem in the process?",
    ],
  },
  CRS: {
    tc: [
      "掌握一套有系統的做法後，學習怎樣教人運用，對你有多大吸引力？",
      "自己掌握了可靠的技巧後，幫助別人也做到同樣效果，會令你更想繼續嗎？",
      "你希望專心維持後勤運作，還是想直接接觸使用服務的人，了解他們遇到的困難？",
      "哪些整理和準備工作最能減輕同事負擔，哪些其實很少有人用得着？",
    ],
    en: [
      "Once you understand a reliable procedure, how keen are you to learn to teach it to others?",
      "Once you can rely on your skill, would helping someone else achieve the same result renew your interest?",
      "Would you rather concentrate on operations behind the scenes or also hear directly from the people using them?",
      "Which parts of your preparation save colleagues the most effort and which rarely get used?",
    ],
  },
  CSA: {
    tc: [
      "學習協助不熟悉程序的人時，你會想自己設計更易明白的說明嗎？",
      "為別人整理實用資訊時，能用自己的風格表達，對你有多重要？",
      "你希望按既定方式回覆查詢，還是有空間重新編寫較難理解的指引？",
      "哪些反覆出現的查詢提醒你，現有指引未能讓人清楚知道下一步？",
    ],
    en: [
      "When learning to help people with unfamiliar procedures, would you enjoy designing clearer explanations?",
      "When organising useful information for other people, how much do you value presenting it in your own style?",
      "Would you prefer to handle enquiries using established guidance or have room to rewrite unclear instructions?",
      "Which recurring questions suggest that the guidance leaves people unsure of what to do next?",
    ],
  },
  CSE: {
    tc: [
      "安排好日常支援後，學習怎樣帶領別人改善服務，會令你更投入嗎？",
      "你較享受讓大家都清楚怎樣參與，還是進一步負責決定共同方向？",
      "你想做好每次服務交接，還是有權協調多個部門直至需要得到回應？",
      "當幾個部門都有跟進，誰最清楚整件事是否已經解決？",
    ],
    en: [
      "Beyond organising day-to-day support, how keen are you to learn to lead improvements in the service?",
      "Would you rather make it easy for everyone to take part or take responsibility for deciding where the group goes?",
      "Would you rather manage individual handovers or coordinate several teams until a need is met?",
      "When several departments are involved, who can tell whether the whole issue has been resolved?",
    ],
  },
  CSI: {
    tc: [
      "除了把別人的意見整理清楚，你有多想學習辨認當中未說明的需要？",
      "有了穩定的互助方式後，了解它對不同人的幫助有多大，對你有吸引力嗎？",
      "你想維持準確的服務紀錄，還是有機會研究哪些人經常得不到所需支援？",
      "對方沒有再聯絡，你怎樣分辨是問題已解決，還是他遇到障礙而放棄？",
    ],
    en: [
      "After organising feedback, how interested are you in learning to identify needs that people have left unstated?",
      "Once a support routine is in place, how curious are you about how well it works for different people?",
      "Would you prefer to keep service records accurate or also investigate whose needs often go unmet?",
      "When someone stops getting in touch, what could distinguish a resolved need from a barrier to access?",
    ],
  },
  CSR: {
    tc: [
      "學習安排服務時，有機會親自試用流程，會否幫助你理解使用者的處境？",
      "除了承擔支援和統籌，你多想親自跟同伴一起實踐所學？",
      "你想以安排服務和跟進紀錄為主，還是也想親自協助對方完成較困難的部分？",
      "哪些已經辦妥手續的安排，對方在實際使用時仍可能需要協助？",
    ],
    en: [
      "When learning to organise services, would trying a process yourself help you understand what users experience?",
      "As well as organising support, how much would you like to practise alongside the people you help?",
      "Do you prefer arranging and tracking support or also helping people with the parts they find hardest?",
      "Even after the arrangements are complete, where might someone still need practical help?",
    ],
  },
  EAC: {
    tc: [
      "如果學習推動創意也包括估算所需資源和時間，這樣的課程更吸引你嗎？",
      "你較享受提出有號召力的構思，還是把它發展成能一直維持的計劃？",
      "你希望有權定出創意方向，也願意負責安排進度和資源嗎？",
      "哪些創意決定需要早點定下來，哪些值得預留修改空間？",
    ],
    en: [
      "Would learning to champion creative ideas appeal more if it included planning time and resources?",
      "What gives you more pleasure, winning people over to an idea or building a plan that keeps it going?",
      "If you can choose the creative direction, how much responsibility do you want for schedules and resources?",
      "Which creative decisions need an early commitment and which deserve room for revision?",
    ],
  },
  EAI: {
    tc: [
      "你較想學習提出有吸引力的構思，還是研究哪些因素令構思得到支持？",
      "成功令別人欣賞一個新構思後，你會想知道究竟哪一點打動了他們嗎？",
      "你較想以自己的創意判斷帶領團隊，還是先研究受眾的反應再決定方向？",
      "哪些受眾反應值得令你修正方向，哪些只反映少數人的個人喜好？",
    ],
    en: [
      "Are you more drawn to learning to pitch an idea or finding out why people choose to back it?",
      "Once people take an interest in your idea, how much do you want to understand what won them over?",
      "Would you prefer to lead from creative judgement or research audience responses before choosing a direction?",
      "Which audience reactions warrant changing direction and which reflect individual taste?",
    ],
  },
  EAR: {
    tc: [
      "學習帶領創作時，你希望自己也掌握多少實際製作技巧？",
      "有能力推動創意計劃後，還需要親手製作，才覺得這項興趣屬於自己嗎？",
      "你想主導創意方向後交由別人製作，還是希望有時間親自參與試做？",
      "甚麼時候親自參與製作能幫團隊解決問題，甚麼時候會限制別人的發揮？",
    ],
    en: [
      "When learning to direct creative work, how much of the hands-on craft would you want to master yourself?",
      "When you lead a creative project, how much hands-on involvement keeps it enjoyable for you personally?",
      "Would you rather set the creative direction and hand over production or stay involved in making early versions?",
      "When does working alongside your team help solve a problem and when might it limit others' ideas?",
    ],
  },
  EAS: {
    tc: [
      "你較想學習怎樣帶領創作團隊，還是指導個別成員發展自己的風格？",
      "向更多人推介一種創作方式，和陪少數人找到自己的風格，哪樣更吸引你？",
      "你最想影響最後的創意方向，還是讓更多不同背景的人參與決定？",
      "當大家都願意參與，怎樣令較少發言的成員也能影響最後的決定？",
    ],
    en: [
      "Would you rather learn to lead a creative team or help individual members develop a style of their own?",
      "Would you rather introduce a creative pursuit to many people or help a few develop a style of their own?",
      "Is it more important to shape the final creative direction or to bring more voices into that decision?",
      "When enthusiasm is high, how can quieter members still influence the final decision?",
    ],
  },
  ECA: {
    tc: [
      "如果資源和期限都已訂好，你會更享受學習怎樣構思新的做法嗎？",
      "有明確目標和資源限制時，你享受另想新方法，還是更想按計劃完成？",
      "你想在成熟制度中帶領團隊，還是希望有空間重新設計大家合作的方式？",
      "哪些新安排令同事更容易掌握重點，哪些只令工作多了一層程序？",
    ],
    en: [
      "Would having a fixed budget and deadline make learning to find creative alternatives more appealing?",
      "With a clear goal and limited resources, would you rather find an original approach or follow the plan?",
      "Would you prefer to lead within an established system or have scope to redesign how people work together?",
      "Which changes make priorities clearer to colleagues and which simply add another layer of procedure?",
    ],
  },
  ECI: {
    tc: [
      "學習規劃和管理時，你有多想追查實際結果和預期有差距的原因？",
      "達到原來的目標後，找出哪些安排最有效，還能令你保持興趣嗎？",
      "你希望有多大權力決定營運方向，又願意花多少時間檢視背後的數據？",
      "你最常用來判斷成效的數字，有沒有漏掉團隊真正要改善的部分？",
    ],
    en: [
      "When studying planning and management, how curious are you about why results depart from forecasts?",
      "Once a target has been met, does finding out which decisions made the difference still interest you?",
      "How much say do you want in operating decisions and how much time to examine the figures behind them?",
      "What might your usual performance measures miss about the result the team is trying to improve?",
    ],
  },
  ECR: {
    tc: [
      "學習管理資源時，你希望有多少機會親自了解前線的限制？",
      "負責統籌一項興趣活動時，保留多少親自動手的時間才會令你滿足？",
      "你想掌握整體資源分配，還是希望定期到現場了解人手和設備是否足夠？",
      "哪些工作表面上已有足夠資源，實際上仍因人手、時間或設備不配合而受阻？",
    ],
    en: [
      "When learning to manage resources, how much first-hand experience of practical constraints would you like?",
      "If you took charge of a shared pursuit, how much time would you want to keep for hands-on involvement?",
      "Do you prefer to oversee resource allocation or also check first-hand whether teams have what they need?",
      "Where do staffing, timing or equipment still hold work up despite an adequate budget?",
    ],
  },
  ECS: {
    tc: [
      "學習分配工作時，你也想掌握怎樣兼顧每個人的發展需要嗎？",
      "除了如期達成目標，讓每位同伴都有成長機會，對你有多重要？",
      "除了分配工作和追蹤進度，你還想花多少時間協助同事克服困難？",
      "遇到工作分配不平均時，哪些責任可以調整，哪些同事更需要支援？",
    ],
    en: [
      "When studying how to allocate work, how interested are you in matching responsibilities to development needs?",
      "Beyond reaching a goal on time, how much does it matter that everyone gets a chance to grow?",
      "Beyond assigning work and tracking progress, how much time do you want to help colleagues overcome difficulties?",
      "When workloads are uneven, which duties could move and who would benefit more from support?",
    ],
  },
  EIA: {
    tc: [
      "學習以理服人時，你有多喜歡嘗試不同的表達方式，看看哪一種最有說服力？",
      "你更享受用證據贏得認同，還是用新角度令大家重新思考？",
      "你較想參與研究和決策，還是也想主導團隊如何向外界解釋方向？",
      "當一個說法特別有說服力，哪些仍未確定的地方最容易被忽略？",
    ],
    en: [
      "When learning to persuade with evidence, how much do you enjoy experimenting with ways to present your argument?",
      "Do you prefer winning agreement with evidence or getting people to rethink an issue by taking a fresh angle?",
      "Do you want to focus on research and decisions or also shape how the team communicates its direction?",
      "When an argument sounds especially convincing, which uncertainties are easy to overlook?",
    ],
  },
  EIC: {
    tc: [
      "如果課程要求清楚記錄每次決策的依據，會令你更享受分析的過程嗎？",
      "當大家要作決定時，收集和整理足夠證據本身也是你享受的部分嗎？",
      "你想在資訊有限時迅速定方向，還是更重視有明確的審批和覆核機制？",
      "還欠哪些資料會影響你是否作決定，哪些可以在決定後繼續跟進？",
    ],
    en: [
      "Would keeping a clear record of the evidence for each decision add to your enjoyment of analysis?",
      "When a group needs a decision, is organising evidence part of what makes leading it enjoyable for you?",
      "Would you prefer to set direction with limited information or work within a formal review process?",
      "Which gaps in the evidence could change your decision and which can you follow up afterwards?",
    ],
  },
  EIR: {
    tc: [
      "學習作決策時，如果能親自檢驗分析結果，你會更投入嗎？",
      "帶動別人試新方法之前，你會因為有機會親身驗證而加倍投入嗎？",
      "你希望工作以提出策略為主，還是有權在實際運作中試行和修正決定？",
      "前線經驗和分析結果有出入時，甚麼資料會令你改變原來的決定？",
    ],
    en: [
      "Would making decisions feel more interesting to study if you could test the evidence first-hand?",
      "Would a chance to test a new method yourself make you more eager to persuade others to try it?",
      "Would you prefer to recommend a strategy or also have authority to test and revise it in practice?",
      "When practical experience and analysis disagree, what evidence would change your decision?",
    ],
  },
  EIS: {
    tc: [
      "你希望學習怎樣選出最有利的方案，也希望懂得回應受影響的人的顧慮嗎？",
      "如果大家最終仍有不同意見，幫助彼此理解理由已能讓你滿足嗎？",
      "用分析結果決定優先次序時，你想有多少機會親身聽取受影響人士的意見？",
      "一個決定令整體表現改善時，你怎樣留意哪些人可能反而承受更大壓力？",
    ],
    en: [
      "As well as learning to select a proposal, how much do you want to understand the concerns of those affected?",
      "If a group still disagrees, would helping people understand each other's reasoning feel satisfying in itself?",
      "When setting priorities from evidence, how much direct contact do you want with the people affected?",
      "When a decision improves overall results, how can you tell who might be carrying more of the burden?",
    ],
  },
  ERA: {
    tc: [
      "如果你要對團隊的實際成果負責，能否自行構思設計，會影響學習動力嗎？",
      "決定大家一起做甚麼和決定成品的風格，哪一項對你更有吸引力？",
      "你較想帶隊實現既定設計，還是連成果的外觀和使用方式也由你參與決定？",
      "為了保留令成果與眾不同的特色，你願意讓團隊多花多少時間試做？",
    ],
    en: [
      "If you led a practical team, would the freedom to design the result make you more eager to learn?",
      "Which role appeals more, choosing what everyone will make or shaping its style?",
      "Do you want to lead delivery of an existing design or also shape how the result looks and works?",
      "How much extra time for experimentation is a distinctive feature worth to your team?",
    ],
  },
  ERC: {
    tc: [
      "比較不同實習機會時，有權安排資源和進度會比單純參與操作更吸引你嗎？",
      "領導一項實用活動時，有一套穩定的做法會令你更自在，還是限制臨場發揮？",
      "你想多處理現場的突發變化，還是有權建立一套長期運作的制度？",
      "哪些決定經常要等你批准，其實已有足夠清晰的準則讓同事自行處理？",
    ],
    en: [
      "Would a placement with responsibility for resources and timing interest you more than practical work alone?",
      "When leading a practical activity, would a routine help you relax or restrict your freedom to adapt?",
      "Would you prefer to make decisions as conditions change or set up systems for dependable operations?",
      "Which decisions still wait for your approval even though colleagues have clear criteria to act on their own?",
    ],
  },
  ERI: {
    tc: [
      "學習帶領實務工作時，你有多想先比較各種方法的成效才作決定？",
      "帶人一起動手時，你會享受找出成效差異，還是只要大家做到目標便滿足？",
      "你希望有多大決策權，又想花多少時間親自了解現場問題的成因？",
      "哪些決定可以憑現場經驗立即作出，哪些值得多花時間查證？",
    ],
    en: [
      "When learning to lead practical work, how interested are you in comparing results before you choose a method?",
      "When leading practical work, do you enjoy investigating differences in results as much as reaching the goal?",
      "How much authority do you want to make decisions and how much time to investigate problems first-hand?",
      "Which decisions can you make from experience on the ground and which need more investigation?",
    ],
  },
  ERS: {
    tc: [
      "學習管理前線工作時，你也想學懂怎樣協助經驗較淺的人逐步獨立嗎？",
      "有機會讓初學者逐漸獨立，會比帶領熟手追求更高水平更吸引你嗎？",
      "你希望負責現場成果之餘，還有多少時間親自指導經驗較少的同事？",
      "哪些工作即使自己做得較快，也值得留給同事累積獨立處理的經驗？",
    ],
    en: [
      "When learning to manage practical work, how keen are you to help less experienced people become independent?",
      "Would you enjoy helping beginners grow independent more than leading experienced people towards a higher standard?",
      "Alongside responsibility for results, how much time do you want to coach less experienced colleagues?",
      "Which tasks are worth letting colleagues handle independently even if you could finish them faster?",
    ],
  },
  ESA: {
    tc: [
      "學習鼓勵別人參與時，有自由嘗試新講法或新形式，對你有多重要？",
      "你會否特別享受以自己的創意，讓意見不同的人都找到參與的方式？",
      "你想帶領已有共識的團隊，還是發掘新方式讓持不同意見的人合作？",
      "哪些溝通方式能讓同事提出不同意見，而不只回應你已經提出的方向？",
    ],
    en: [
      "When learning to involve others, how much do you value the freedom to experiment with new forms of communication?",
      "Would you enjoy inventing ways for people with different views to feel they have a part to play?",
      "Would you prefer to lead a like-minded team or find ways for people with different views to work together?",
      "Which ways of communicating invite colleagues to propose alternatives as well as respond to your ideas?",
    ],
  },
  ESC: {
    tc: [
      "除了學習激勵同伴，你也想掌握怎樣公平分工和定期跟進嗎？",
      "讓同伴各展所長之餘，你也願意長期維持清晰公平的分工嗎？",
      "你想以推動團隊投入為主，還是也喜歡長期跟進每個人的職責和進度？",
      "跟進團隊進度時，哪些安排有助同事主動承擔，哪些令他們事事等你批准？",
    ],
    en: [
      "Alongside learning to motivate people, would you enjoy studying how to assign work fairly and follow up?",
      "Would you enjoy keeping responsibilities clear and fair as much as encouraging others to use their strengths?",
      "Would you prefer to focus on motivating people or also follow up on individual commitments over time?",
      "Which progress checks encourage ownership and which make colleagues wait for your approval?",
    ],
  },
  ESI: {
    tc: [
      "了解不同帶領方式對成員的影響，會令你比單純學習管理技巧更投入嗎？",
      "帶領同伴成長時，探究每個人的動力有何不同，對你有多大吸引力？",
      "你希望職位讓你集中培育團隊，還是能同時研究影響團隊表現的原因？",
      "同事未達目標時，怎樣分辨他需要指導，還是工作條件妨礙了發揮？",
    ],
    en: [
      "Would studying how leadership affects people interest you as much as learning leadership techniques?",
      "When helping others develop, how interested are you in understanding what motivates each person?",
      "Would you prefer a focus on team development or also a chance to investigate what affects performance?",
      "When a colleague falls short of a goal, what points to a need for coaching or a change in working conditions?",
    ],
  },
  ESR: {
    tc: [
      "學習帶領別人提供支援時，你多想保留親自處理實際困難的機會？",
      "推動大家互相支援時，能親身參與實際工作，會否增加你投入的意願？",
      "你想以訂立團隊目標為主，還是希望有固定時間與同事一起做前線工作？",
      "哪些困難需要你親自落手幫忙，哪些只要讓同事有足夠資源便能解決？",
    ],
    en: [
      "When learning to lead others, how important is a chance to work directly on people's practical difficulties?",
      "When encouraging others to help one another, would doing some of the practical work keep you more involved?",
      "Do you prefer to focus on team goals or reserve regular time to work alongside colleagues on the front line?",
      "Which problems need your hands-on help and which could colleagues solve with the right resources?",
    ],
  },
  IAC: {
    tc: [
      "整理資料來源會幫你發展新觀點，還是令你覺得探索受限制？",
      "按自己喜歡的方式整理所見所想，會幫助你發現新觀點嗎？",
      "除了自由探索，你需要多少有系統的資料和時間安排才能專心研究？",
      "你現有的分類方法能容納新的解釋，還是會令你忽略不合預期的發現？",
    ],
    en: [
      "Does organising your sources help you develop a fresh interpretation or make enquiry feel restrictive?",
      "Does organising ideas in your own way help you discover interpretations you would otherwise miss?",
      "Alongside freedom to explore, how much structure in your information and schedule helps you concentrate?",
      "Do your categories leave room for new interpretations or make it harder to notice surprising findings?",
    ],
  },
  IAE: {
    tc: [
      "你希望功課着重提出新見解，還是同時要求你說服別人認真考慮它？",
      "有了自己的解讀後，你較想繼續發掘其他可能，還是爭取別人認同？",
      "你希望職位容許你提出新見解，也讓你負責說服別人採用嗎？",
      "推介自己最看好的解釋時，你是否同樣願意說明它解答不了的問題？",
    ],
    en: [
      "Would you prefer to be assessed on originality alone or also on making a persuasive case for your idea?",
      "Once you have an original interpretation, would you rather explore alternatives or win support for it?",
      "Would you like responsibility for persuading others to use an idea as well as developing it?",
      "When advocating an interpretation you favour, how willing are you to explain what it leaves unanswered?",
    ],
  },
  IAR: {
    tc: [
      "有機會親手把自己的解讀變成作品，會令你更願意鑽研理論嗎？",
      "了解一個題材後，親手創作能否讓你發現閱讀時想不到的新問題？",
      "如果工作主要要求你研究和構思，很少親手做出成果，你會感到滿足嗎？",
      "把想法做成實物時，你最想驗證甚麼，哪些細節可以稍後才處理？",
    ],
    en: [
      "Would a chance to make something that expresses your own interpretation draw you further into the theory?",
      "Does making something inspired by your research raise questions you would miss through reading alone?",
      "How satisfying would an ideas and research role be if you rarely got to make anything yourself?",
      "What do you most need to learn from making an idea tangible, and which refinements can wait?",
    ],
  },
  IAS: {
    tc: [
      "學到複雜的新概念後，你有多想找到能讓初學者也明白的講法？",
      "深入了解一個題材後，你有多想找到能讓別人也感興趣的表達方式？",
      "你希望研究成果供同行深入探討，還是有機會親自向初學者解釋？",
      "你覺得精彩的解釋，有沒有回應對方真正不明白的地方？",
    ],
    en: [
      "Once you grasp a difficult idea, how interested are you in finding a way to make it clear to a beginner?",
      "How much do you enjoy finding a way to make a subject you study fascinating to someone else?",
      "Would you rather explore findings with specialists or have time to explain the ideas to newcomers?",
      "How well does the explanation you find most interesting address what the other person actually finds confusing?",
    ],
  },
  ICA: {
    tc: [
      "學習分析資料時，能按自己的想法呈現發現，會增加你對題材的興趣嗎？",
      "探索規律時，有空間用自己喜歡的方式呈現發現，會增加多少樂趣？",
      "你希望工作止於準確分析，還是有空間自行設計怎樣呈現重要發現？",
      "你最希望別人注意的規律，會否令同樣重要的差異變得不明顯？",
    ],
    en: [
      "When learning to analyse information, does freedom to present your findings in your own way add to the appeal?",
      "How much do you enjoy choosing how to present a pattern once you have uncovered it?",
      "Do you want to focus on accurate analysis or also have creative control over how the findings are presented?",
      "Could highlighting the pattern you find most interesting make important differences less visible?",
    ],
  },
  ICE: {
    tc: [
      "你想學會有條理地分析問題，也想練習根據分析帶領大家作決定嗎？",
      "察覺新規律後，你多想推動同好一起繼續追查？",
      "有機會運用分析影響工作優次，對你選擇研究職位有多重要？",
      "哪些發現值得立即建議團隊跟進，哪些暫時只需要繼續觀察？",
    ],
    en: [
      "Beyond organising evidence, would you enjoy learning to lead a group towards a decision based on it?",
      "After spotting a pattern, how keen would you be to persuade others to investigate it with you?",
      "How much would a chance to influence priorities through your analysis affect your choice of research role?",
      "Which findings justify asking the team to act now, and which deserve further observation?",
    ],
  },
  ICR: {
    tc: [
      "學習分析有規律的資料時，你多想親自觀察或量度，了解資料怎樣得來？",
      "親自觀察得來的資料，會比現成資料更能維持你的好奇心嗎？",
      "你能接受多少時間分析現成資料，才不會覺得少了親自觀察的機會？",
      "從數據看到的規律，跟前線實際情況有多吻合？",
    ],
    en: [
      "When learning to analyse patterns, how much do you want to make the observations or measurements yourself?",
      "Does working with observations you made yourself hold your interest longer than using existing data?",
      "How much analysis of existing data would you enjoy before missing the chance to observe things first-hand?",
      "How closely do the patterns in your data match what people experience in practice?",
    ],
  },
  ICS: {
    tc: [
      "想到別人會依靠你整理的研究作選擇，你會更想學好查證方法嗎？",
      "知道別人會用到你查證和整理的資料，會令你更有動力鑽研嗎？",
      "如果分析結果主要供別人使用，你多想直接了解它如何幫助對方？",
      "除了準確可靠，資料還欠甚麼，才能讓需要的人有信心作出選擇？",
    ],
    en: [
      "Would knowing that others might rely on your findings make you more interested in learning to check evidence?",
      "Does knowing someone will use what you have checked and organised make research more rewarding?",
      "If others use your analysis, how much direct feedback do you want about the difference it makes to them?",
      "Beyond accuracy, what would help someone feel confident using your findings to make a choice?",
    ],
  },
  IEA: {
    tc: [
      "解釋一項有根據的判斷時，找出有創意又能說服人的講法，對你有多吸引？",
      "你較享受找出有力的證據，還是構思令人重新思考的表達方式？",
      "你最希望職位給你自由選擇分析方向，還是自由構思如何說服別人？",
      "當表達方式很有感染力，你怎樣確保聽眾也看得清楚證據的局限？",
    ],
    en: [
      "When defending a conclusion, how much do you enjoy finding an original way to persuade others?",
      "Which interests you more, finding convincing evidence or finding an original way to make people reconsider?",
      "Where would you value more freedom, choosing the direction of analysis or shaping how to persuade others?",
      "When a presentation is persuasive, how can you make the limits of the evidence equally clear?",
    ],
  },
  IEC: {
    tc: [
      "比較不同方案時，有明確的準則讓你交代判斷過程，會令你學得更投入嗎？",
      "有系統地累積證據，會令你更享受討論和說服別人的過程嗎？",
      "你希望有清晰的決策準則，還是有更多空間自行判斷哪種證據最重要？",
      "有人質疑你提出的方案時，哪些假設值得重新查證，哪些判斷已經有足夠根據？",
    ],
    en: [
      "Would you enjoy comparing options more if clear criteria helped you explain the reasoning behind your choice?",
      "Would building up evidence over time add to the pleasure of debating an idea and persuading others?",
      "Would you prefer explicit decision criteria or more freedom to judge which evidence matters most?",
      "If someone challenges your proposal, which assumptions need review and which conclusions have enough support?",
    ],
  },
  IER: {
    tc: [
      "判斷哪項建議最有理據後，還要親自試過才覺得真正學懂嗎？",
      "要影響別人的看法，親自驗證過的發現對你有多重要？",
      "工作讓你提出有根據的建議後，你還希望親自測試實行效果嗎？",
      "甚麼實際結果會令你重新考慮一項原本很有把握的建議？",
    ],
    en: [
      "Once you know which proposal has the strongest evidence, do you want to test it yourself before moving on?",
      "How important is it to have first-hand evidence before you try to change someone’s mind?",
      "After recommending a course of action, how keen would you be to test its practical effects yourself?",
      "What practical outcome would make you reconsider a recommendation you had confidently defended?",
    ],
  },
  IES: {
    tc: [
      "在需要分析和決策的課程中，你也想學習怎樣幫助別人理解取捨嗎？",
      "帶領大家探索問題時，見到別人逐漸明白，會令你更想投入嗎？",
      "分析工作如果也要經常協助別人權衡選擇，會令你更期待上班嗎？",
      "你給對方的建議有多少來自分析結果，又有多少來自你自己重視的條件？",
    ],
    en: [
      "When learning to analyse decisions, would you also like to help other people understand the trade-offs?",
      "When you lead an enquiry, does seeing someone else understand the issue make you want to continue?",
      "Would you enjoy an analytical job more if you often helped other people weigh decisions themselves?",
      "How much of your advice comes from the evidence and how much reflects what you personally value?",
    ],
  },
  IRA: {
    tc: [
      "學習驗證一個解釋時，你希望跟隨成熟的方法，還是構思新的驗證方式？",
      "親身驗證一個想法之後，還有多少樂趣來自構思自己的做法？",
      "你想親自設計研究方法，還是希望有成熟的方法讓你專心探索新問題？",
      "甚麼時候改用新方法能令結果更可信，甚麼時候沿用原來的方法更方便比較？",
    ],
    en: [
      "When testing an explanation, would you rather learn an established method or invent a new test?",
      "After testing an idea for yourself, how much enjoyment comes from inventing a method of your own?",
      "Would you prefer to design your own tests or use established methods to explore new questions?",
      "When would a new method improve the evidence and when would a familiar one make comparisons more useful?",
    ],
  },
  IRC: {
    tc: [
      "親自驗證想法時，嚴謹的紀錄要求會幫助你思考，還是令探索失去樂趣？",
      "你喜歡長期觀察和累積證據，還是解開一個疑問後就想轉換題材？",
      "嚴格的研究程序會讓你更有信心，還是令你擔心沒有時間追查意外發現？",
      "哪些紀錄真正幫助你驗證推論，哪些花了時間卻很少派上用場？",
    ],
    en: [
      "When testing an idea yourself, does careful record keeping help you think or take the fun out of discovery?",
      "Do you enjoy gathering evidence over time or does solving one question make you ready for a new subject?",
      "Would rigorous procedures reassure you or leave too little room to pursue unexpected findings?",
      "Which records help you test an explanation, and which take time but rarely help you draw a conclusion?",
    ],
  },
  IRE: {
    tc: [
      "在探究過程中，有權決定要驗證哪個問題，對你的學習動力有多重要？",
      "哪種滿足感較持久，親自驗證想法，還是令別人願意採用你的發現？",
      "你希望有權決定研究方向，還是寧願專心親自查證，讓別人決定優次？",
      "有了初步結果後，還要排除哪些可能，才值得建議團隊採取行動？",
    ],
    en: [
      "How important is having a say in which question gets tested to your motivation to learn?",
      "Which stays with you longer, testing an idea yourself or getting others to act on your findings?",
      "Do you want to set research priorities or would you prefer more time to test ideas yourself?",
      "What other explanations would you want to rule out before recommending action on an early result?",
    ],
  },
  IRS: {
    tc: [
      "了解一個原理能怎樣解決別人的實際困難，會否令你對理論更感興趣？",
      "弄懂一個現象後，跟別人分享發現會令你有更多好奇心嗎？",
      "研究工作如果很少接觸受影響的人，你會覺得少了哪一份滿足感？",
      "跟人解釋研究發現之前，你知道對方正面對甚麼實際選擇嗎？",
    ],
    en: [
      "Does seeing how a principle could solve someone's practical difficulty make the theory more interesting?",
      "Does helping someone make sense of a discovery leave you with new questions of your own?",
      "What would you miss if a research role gave you little contact with the people your findings could help?",
      "Before explaining your findings, how clear are you about the decision the other person needs to make?",
    ],
  },
  ISA: {
    tc: [
      "學習理解不同人的經驗時，能自行選擇表達所學的方式，對你重要嗎？",
      "跟人分享知識時，你會特別享受找出自己獨有的表達方式嗎？",
      "工作中可以自行選擇如何向不同的人解釋研究結果，對你有多重要？",
      "為了讓人更容易明白，你願意簡化到甚麼程度，同時保留重要的例外？",
    ],
    en: [
      "When exploring different people's experiences, how important is choosing how to express what you learn?",
      "When sharing what you know, how much of the pleasure comes from finding your own way of explaining it?",
      "How much freedom do you want to adapt the way you explain research to people with different needs?",
      "How much can you simplify an explanation without losing exceptions that matter to the person listening?",
    ],
  },
  ISC: {
    tc: [
      "比較個人經驗時，你想學會怎樣有系統地找出共同需要嗎？",
      "把大家的經驗整理成日後可以參考的知識，對你有多大吸引力？",
      "你喜歡有充分時間了解個別經歷，也願意花多少時間整理和追蹤資料？",
      "當個別經驗跟大部分紀錄不同時，還需要了解甚麼才可以解釋這個差異？",
    ],
    en: [
      "When comparing people's experiences, would you enjoy learning a systematic way to identify shared needs?",
      "How rewarding would it be to organise what people learn together so they can use it again?",
      "How much time would you want for individual conversations alongside organising and following up information?",
      "If one person's experience differs from the pattern in your records, what else would you want to understand?",
    ],
  },
  ISE: {
    tc: [
      "如果研究結果可以用來爭取改善支援，你會更想投入學習嗎？",
      "你較喜歡加入有深度的討論，還是主動帶領大家探索一個問題？",
      "你想專注了解人的處境，還是也希望有權推動團隊改變服務方式？",
      "爭取改善服務時，你怎樣確定自己的主張跟當事人最重視的需要一致？",
    ],
    en: [
      "Would you be more motivated to study a problem if the findings could strengthen a case for better support?",
      "Would you rather join a thoughtful discussion or take the lead in deciding what the group explores?",
      "Would a role studying people's circumstances be enough or would you also want a say in how services change?",
      "When you argue for change, how do you know it reflects the priorities of those most affected?",
    ],
  },
  ISR: {
    tc: [
      "研究人的需要時，親自接觸和嘗試提供支援，對你有多大學習價值？",
      "討論一個問題時，能夠跟對方一起親身驗證，會增加多少樂趣？",
      "了解別人的需要後，你想親自試行支援方法，還是集中評估甚麼方法有效？",
      "哪些推論值得親自向當事人核實，才決定應該提供甚麼協助？",
    ],
    en: [
      "When studying people's needs, how much would you value direct experience of providing support?",
      "How much more satisfying is a discussion when you can test an explanation together?",
      "After studying a need, would you rather provide practical support yourself or evaluate different approaches?",
      "Which assumptions about a person's needs should you check with them before offering practical help?",
    ],
  },
  RAC: {
    tc: [
      "清晰的技術要求會帶給你創作的信心，還是令你太着意符合標準？",
      "固定的練習方式能讓你更專心創作，還是容易令你失去新鮮感？",
      "你希望工作既有穩定的質素要求，又有多少空間讓你決定造型和做法？",
      "哪些細節值得每次保持一致，哪些變化反而能令作品更有特色？",
    ],
    en: [
      "Do clear technical requirements give you creative confidence or make you focus too much on meeting the standard?",
      "Does a regular way of practising free you to create or make the craft feel too predictable?",
      "Alongside reliable quality standards, how much control do you want over style and technique?",
      "Which details need consistency, and where would variation give the work more character?",
    ],
  },
  RAE: {
    tc: [
      "你希望學習成果主要按手藝評價，還是也想練習說明設計的價值？",
      "自己選擇創作方向和讓人認同作品，哪方面更能令你堅持下去？",
      "如果職位也要推廣自己的作品，你會覺得多了發揮空間，還是少了創作時間？",
      "當容易得到認同的做法跟個人風格有距離，你願意調整到甚麼程度？",
    ],
    en: [
      "Would you prefer feedback on craft alone or also on how well you explain the value of your design?",
      "What keeps you going longer, choosing your own style or seeing others get behind your work?",
      "Would promoting what you make add welcome influence or take time from the craft you enjoy?",
      "How far would you adapt your own style to make your work easier for others to accept?",
    ],
  },
  RAI: {
    tc: [
      "創作遇到瓶頸時，了解材料和手法的原理，能否令你重拾興趣？",
      "除了享受親手創作，你有多想弄懂不同手法為何會產生不同效果？",
      "如果工作只容許按樣製作，很少有機會試驗新手法，你會失去多少興趣？",
      "進一步試驗可以改善成品的哪一點，還是主要滿足你對手法的好奇心？",
    ],
    en: [
      "When a creative skill gets difficult, would studying how materials or techniques work revive your interest?",
      "How much do you enjoy working out why different techniques produce different creative effects?",
      "How much appeal would a creative job lose if it offered little time to experiment with techniques?",
      "What could further experimentation improve for the person using the work, beyond satisfying your own curiosity?",
    ],
  },
  RAS: {
    tc: [
      "學習製作時，知道誰會使用成品、他們有甚麼需要，會改變你的投入程度嗎？",
      "為某個人而創作，會讓你更投入，還是減少自由發揮的樂趣？",
      "你較想親自聽取用家的需要，還是依照別人整理好的要求專心製作？",
      "按對方的喜好調整作品時，哪些技術或設計原則值得你堅持？",
    ],
    en: [
      "When learning to make something, how much does knowing who will use it and what they need matter to you?",
      "Does making something for another person add meaning or take away some of the creative freedom?",
      "Would you prefer direct contact with users or more time to make something from a brief prepared by others?",
      "When adapting work to someone's preferences, which standards of craft or design would you protect?",
    ],
  },
  RCA: {
    tc: [
      "練習準確地完成一項工作時，你希望哪些細節仍可以自行設計？",
      "有明確標準的技藝，還要容許你自由發揮到甚麼程度才有趣？",
      "在標準嚴謹的工作中，可以自行設計哪些細節，才令你覺得仍有創作空間？",
      "如何分辨值得保留的個人特色和會令質素不穩定的變化？",
    ],
    en: [
      "When learning to work accurately, how much freedom would you like to design the details yourself?",
      "How much room for personal style would you want in a skill with clear standards?",
      "In a highly standardised job, which details would you still want to design yourself?",
      "How do you distinguish a personal touch worth keeping from variation that makes quality less reliable?",
    ],
  },
  RCE: {
    tc: [
      "學習按規格完成實務工作時，你也想負責協調大家的進度嗎？",
      "除了自己穩定進步，你也享受決定大家共同追求甚麼目標嗎？",
      "你較想負責自己作品的質素，還是也想決定團隊怎樣達到共同標準？",
      "哪些質素要求需要你親自把關，哪些可由團隊自行檢查和改善？",
    ],
    en: [
      "When learning to meet practical standards, would you enjoy taking responsibility for the group's progress?",
      "Beyond steady personal progress, would you enjoy setting a practical goal for other people too?",
      "Would you prefer responsibility for your own quality or a say in how the team meets a shared standard?",
      "Which standards call for your personal oversight and which can the team maintain on its own?",
    ],
  },
  RCI: {
    tc: [
      "有了清晰的標準後，你還想學懂標準背後的原因，才覺得掌握了技術嗎？",
      "進步慢下來時，找出原因本身還能令你享受練習嗎？",
      "你希望工作着重準確執行，還是也給你時間探究偶爾出現的偏差？",
      "一次偏差值得深入追查，還是要等它形成規律才投入更多時間？",
    ],
    en: [
      "Do you need to understand why a standard exists before you feel you have mastered the practical skill?",
      "When progress slows, is working out why rewarding enough to keep you practising?",
      "Do you want a role focused on precision alone or time to investigate occasional variations too?",
      "Is one variation worth investigating or would a recurring pattern justify the extra time?",
    ],
  },
  RCS: {
    tc: [
      "跟同學分享一套可靠的做法，會令你更願意反覆練好基本功嗎？",
      "自己掌握了穩定的做法後，分享心得會令你更享受這項興趣嗎？",
      "除了按規格完成工作，你想花多少時間指導別人掌握同樣的技巧？",
      "如果同事用另一種方法也能穩定達標，你會願意讓他保留自己的做法嗎？",
    ],
    en: [
      "Would sharing a reliable method with other learners make repeated practice feel more worthwhile?",
      "Once you have a reliable method, would passing it on make the activity more enjoyable?",
      "Beyond meeting a standard yourself, how much time would you like for teaching others the same skill?",
      "If a colleague meets the standard reliably in another way, how comfortable are you letting them keep that method?",
    ],
  },
  REA: {
    tc: [
      "學習主導實務工作時，你希望有多少空間發展自己的設計風格？",
      "如果實際成果由你負責，你也希望由自己決定作品的風格嗎？",
      "你較想主導製作方式，還是同時對創意方向有決定權？",
      "當你有明確的設計想法，還會在哪些地方讓同事試用自己的做法？",
    ],
    en: [
      "When learning to take charge of practical work, how much freedom do you want to develop a design style?",
      "If you take charge of the practical result, how much say do you also want over the style?",
      "Would you be satisfied directing production or do you also want a say in the creative direction?",
      "When your design vision is clear, where can others still experiment with their own methods?",
    ],
  },
  REC: {
    tc: [
      "如果實習還要你管理時間和資源，會令你更投入還是分散學習技術的注意力？",
      "親手完成一件事和掌握整個過程的進度，哪種感覺最令你回味？",
      "管理預算、進度和風險會令你更享受實務工作，還是令你離技術愈來愈遠？",
      "哪些要求是確保成果所必需，哪些只是令你覺得一切在掌握之中？",
    ],
    en: [
      "Would managing time and resources on a placement add to your interest or distract from learning the craft?",
      "Do you most enjoy the hands-on result or the sense of keeping the whole effort on track?",
      "Would managing costs, timing and risk add to the appeal of practical work or pull you away from it?",
      "Which controls protect the result and which mainly make you feel that everything is under control?",
    ],
  },
  REI: {
    tc: [
      "在實務學習中，評估不同做法的成效，和決定大家用哪一種，哪樣更吸引你？",
      "有權決定做法時，你較享受即時嘗試，還是先了解哪種做法最有效？",
      "比較實務主管職位時，你願意為了有更多決定權而減少親自查證的時間嗎？",
      "哪項新資料足以令你改變原定做法，即使團隊已經投入不少時間？",
    ],
    en: [
      "In practical training, would you prefer comparing approaches or taking responsibility for choosing one?",
      "When the method is up to you, do you prefer getting started or finding out what is likely to work best?",
      "In a supervisory role, would you trade time to investigate problems yourself for more authority over decisions?",
      "What new evidence would make you change a practical decision after the team has invested time in it?",
    ],
  },
  RES: {
    tc: [
      "實習若要兼顧工作進度和初學者的需要，你最想學好哪一方面？",
      "帶領大家一起動手時，同伴愈來愈有信心，會給你多少滿足感？",
      "如果晉升後較少機會親手示範和培育新人，你還會想走管理路線嗎？",
      "趕進度時，哪些工作值得留給初學者練習，即使自己做會快一點？",
    ],
    en: [
      "What would you most want to learn on placement, keeping work on track or supporting less experienced people?",
      "When you lead a practical activity, how much does seeing others gain confidence matter to you?",
      "Would promotion still appeal if it meant fewer opportunities to demonstrate skills and coach newcomers?",
      "Which responsibilities are worth letting beginners practise even when doing the work yourself would be quicker?",
    ],
  },
  RIA: {
    tc: [
      "學懂一個實用原理後，你想跟着示範練習，還是試出自己的一套做法？",
      "如果技巧已經純熟，還有多少創作空間才值得你繼續鑽研？",
      "兩份工作都能發揮技術時，你會為了有更多設計自由而放棄甚麼？",
      "遇到功能和外觀難以兼顧時，哪些要求必須達到，哪些可以留給個人品味決定？",
    ],
    en: [
      "Once you understand a practical principle, would you rather follow a demonstration or develop your own method?",
      "Once you master a technique, how much creative freedom would keep you interested?",
      "If two roles use your technical skills, what would you trade for more design freedom?",
      "Where function and style compete, which requirements are essential and where is there room for taste?",
    ],
  },
  RIC: {
    tc: [
      "你較喜歡憑手感判斷進步，還是有清楚的紀錄讓你比較不同做法？",
      "同樣練習一門技藝，能夠穩定地重現好表現，對你有多重要？",
      "你較想處理每次都不同的難題，還是找出令工作質素穩定的方法？",
      "甚麼情況值得統一做法，甚麼情況要容許同事按現場需要自行判斷？",
    ],
    en: [
      "Would you rather judge your progress by feel or use consistent records to compare different methods?",
      "How much of the pleasure of practice comes from being able to get a good result consistently?",
      "Would you prefer a different practical problem each time or a chance to make results more consistent?",
      "Which decisions need a common standard and where should colleagues use their own practical judgement?",
    ],
  },
  RIE: {
    tc: [
      "如果可以親自驗證做法，也要說服別人採用，你會更期待哪部分？",
      "找出更有效的做法後，你有多想說服其他人也試用？",
      "如果只能提出改善建議，最後由別人決定是否採用，你會感到滿足嗎？",
      "你已經知道改動有效，但要讓同事願意跟隨，還需要回應他們哪些顧慮？",
    ],
    en: [
      "Would you look forward more to testing an approach yourself or to convincing others to adopt it?",
      "After discovering a better method, how much pleasure would you get from persuading others to try it?",
      "Would you enjoy developing improvements if someone else always decided whether to adopt them?",
      "Even when a change works, what concerns might stop colleagues from adopting it?",
    ],
  },
  RIS: {
    tc: [
      "學習實用技巧時，有機會向別人解釋原理，會令你想學得更深入嗎？",
      "有人因為你的講解而掌握一門技巧，會令你更想繼續鑽研嗎？",
      "你希望工作時間有多少用來查明原因，又有多少用來幫人掌握解決方法？",
      "對方現在最需要你盡快解決問題，還是有時間陪他學懂處理方法？",
    ],
    en: [
      "Would a chance to explain why a practical skill works make you want to study it in more depth?",
      "Would helping someone understand a skill make you more curious about it yourself?",
      "How much time would you like for investigating causes and how much for helping people solve problems themselves?",
      "Does the person need a quick solution now or time with you to learn how to handle it independently?",
    ],
  },
  RSA: {
    tc: [
      "學習一門手藝時，能構思自己的示範方式，會否令你更樂於教人？",
      "同別人一起動手做時，可以各自發揮創意，對你有多重要？",
      "讓你按個別需要自行設計指導方法，會令一份實務工作吸引多少？",
      "你最喜歡的示範方式，跟對方覺得最容易掌握的方式有甚麼差別？",
    ],
    en: [
      "Would freedom to invent your own way of demonstrating a skill make you more interested in teaching it?",
      "How much does it matter that everyone can add a personal touch to a shared hands-on interest?",
      "How much would the freedom to design your own ways of teaching people add to a practical role?",
      "Where might your favourite way of demonstrating a skill differ from the way someone finds easiest to learn?",
    ],
  },
  RSC: {
    tc: [
      "有機會持續了解別人學得怎樣，會比只示範一次更吸引你嗎？",
      "一項實用興趣如果有固定伙伴和穩定進度，會更容易讓你長久投入嗎？",
      "持續跟進同一批人的進展，和即時回應不同人的需要，哪樣更吸引你？",
      "哪些支援需要你親自跟進，哪些只要交代清楚就可以放心交給同事？",
    ],
    en: [
      "Would seeing how someone's skills develop over time interest you more than giving a single demonstration?",
      "Would a regular partner and steady progress help you stay interested in a practical skill?",
      "Would you prefer following the same people's progress or responding to a wider variety of immediate needs?",
      "Which commitments need your personal follow-up and which could a colleague handle with a clear handover?",
    ],
  },
  RSE: {
    tc: [
      "比較實習機會時，你多想由親自助人逐步學會帶領其他人提供支援？",
      "帶領別人練習的責任會增加你的投入感，還是擠走自己練習的樂趣？",
      "你想長期親自助人，還是逐漸負責帶領和培訓提供實際支援的人？",
      "哪些困難需要你帶頭處理，哪些可以留給同事嘗試，讓他們建立信心？",
    ],
    en: [
      "How important is a chance to move from helping people directly to leading others during practical training?",
      "Would responsibility for leading others add to your enjoyment or crowd out your own practice?",
      "Would you prefer to keep helping people directly or gradually take charge of training others to do it?",
      "Which difficulties need your lead, and which could colleagues tackle themselves to build confidence?",
    ],
  },
  RSI: {
    tc: [
      "你會想深入了解為甚麼同一種示範對某些人有用，對其他人卻沒有嗎？",
      "陪別人練習時，了解對方為何遇到困難，對你本身有吸引力嗎？",
      "你希望有時間了解別人為何遇到困難，還是喜歡快速處理更多實際需要？",
      "甚麼跡象會提醒你，對方需要另一種支援，而非再聽一次相同的解釋？",
    ],
    en: [
      "How curious are you about why the same practical demonstration helps some learners more than others?",
      "When practising with someone else, how interested are you in finding out why they get stuck?",
      "Would you prefer time to understand why someone struggles or more chances to give immediate practical help?",
      "What signs tell you a different kind of support would help more than another explanation?",
    ],
  },
  SAC: {
    tc: [
      "學習用創意回應個別需要時，清晰的進度和跟進方法對你有多重要？",
      "共同創作時，清楚的分工會令人更自在，還是減少互相啟發的機會？",
      "你希望有固定時間陪同一批人發展創意，還是較喜歡短期而多變的接觸？",
      "哪些固定安排令人更願意表達，哪些反而令他們覺得要有標準答案？",
    ],
    en: [
      "When learning creative ways of helping others, how important are a clear sequence and regular follow-up?",
      "When creating together, would clear roles put you at ease or leave less room to inspire one another?",
      "Would you prefer regular time with the same people to develop their ideas or varied, shorter engagements?",
      "Which routines make people feel safe to speak and which suggest there is only one right answer?",
    ],
  },
  SAE: {
    tc: [
      "你最想學會陪伴一個人發展創意，還是帶領一群人互相啟發？",
      "你喜歡陪人發掘自己的創意，也想負責吸引更多人一起參與嗎？",
      "你更想協助個人發展自己的聲音，還是代表一群人向外界表達訴求？",
      "幫人把意見說得更有說服力時，怎樣保留他們真正重視的部分？",
    ],
    en: [
      "Would you prefer learning to encourage one person's creativity or leading a group to inspire one another?",
      "If you enjoy helping others discover their creativity, would you also enjoy encouraging more people to join?",
      "Would you rather help individuals find their voice or speak up for a group's interests in public?",
      "When making a message more persuasive, how do you preserve what matters most to the people behind it?",
    ],
  },
  SAI: {
    tc: [
      "學習用創意支援別人時，你也想研究為何同一做法對不同人有不同影響嗎？",
      "跟別人一起創作時，了解甚麼令對方願意表達自己也會吸引你嗎？",
      "你想直接帶領創作，還是希望職位也讓你研究不同人如何學會表達？",
      "甚麼反應能幫你判斷，對方是未掌握表達方法，還是未找到想說的內容？",
    ],
    en: [
      "When learning to support people creatively, how much do you want to explore why responses vary?",
      "When creating with others, are you also curious about what makes someone feel comfortable speaking up?",
      "Would you like to lead creative activities or also investigate how different people learn to express ideas?",
      "What tells you whether someone needs a better way to express an idea or more time to decide what to say?",
    ],
  },
  SAR: {
    tc: [
      "學習幫助別人表達自己時，你希望有多少機會親身示範創作技巧？",
      "陪人表達感受時，親手一起創作會令你比單純傾談更投入嗎？",
      "你想幫人找出表達意念的方式，還是更喜歡陪他們親手完成作品？",
      "你會在哪一刻停止示範，讓對方按自己的想法完成餘下部分？",
    ],
    en: [
      "When learning to help others express themselves, how much do you want to demonstrate creative skills yourself?",
      "When helping someone express a feeling, would you enjoy making something together as much as talking?",
      "Do you prefer helping people find a way to express an idea or working alongside them to make something?",
      "At what point do you stop demonstrating so the other person can finish in their own way?",
    ],
  },
  SCA: {
    tc: [
      "你會否想學習怎樣把複雜程序說得容易理解，讓人更有信心自行處理？",
      "整理經驗供其他人參考時，你有多想自行設計更易明白的表達方式？",
      "你希望按統一程序提供穩定服務，還是有空間因應不同人的感受調整溝通方式？",
      "哪些說法雖然符合程序，卻可能令人不好意思再問下去？",
    ],
    en: [
      "How interested are you in learning to explain complex processes in a way that builds people's confidence?",
      "When helping others learn from shared experience, how much do you enjoy designing a clearer way to explain it?",
      "How much freedom would you like to adapt the way you communicate within a consistent service?",
      "Which parts of your usual explanation might make someone reluctant to ask another question?",
    ],
  },
  SCE: {
    tc: [
      "學習提供可靠支援時，你也想練習帶領團隊協調不同需要嗎？",
      "已經可以穩定地支援同伴後，你想進一步決定大家共同的發展方向嗎？",
      "你想負責個別跟進，還是也希望有權協調不同部門解決延誤？",
      "遇到跨部門的需要，怎樣令對方清楚知道誰會跟進，毋須重複交代？",
    ],
    en: [
      "As well as learning to provide reliable support, would you like to lead a team in balancing different needs?",
      "Once everyone can rely on your support, would you also enjoy setting the group's future direction?",
      "Would you like to handle individual follow-up or also have authority to resolve delays across teams?",
      "When several teams are involved, how will the person know who can help without repeating their story?",
    ],
  },
  SCI: {
    tc: [
      "持續跟進別人的需要時，你也享受從紀錄中學習辨認細微變化嗎？",
      "關心同伴能否長期參與之餘，你也享受找出令他們難以堅持的原因嗎？",
      "你想跟進既定的服務安排，還是也想從長期紀錄判斷何時需要調整？",
      "甚麼變化值得及早向對方了解，毋須等到下一次例行跟進？",
    ],
    en: [
      "When learning to follow people's needs over time, would you enjoy spotting subtle changes in their records?",
      "Beyond helping others stay involved, would you enjoy working out why some find it difficult to continue?",
      "Would you like to coordinate ongoing care or also use records over time to spot when needs change?",
      "Which changes are worth asking about now instead of waiting for the next scheduled review?",
    ],
  },
  SCR: {
    tc: [
      "學習怎樣安排支援時，能親自提供實際協助，會否令課程更有意義？",
      "讓人得到穩定支援和親自幫忙，哪一種滿足感更令你想繼續參與？",
      "你想以定期聯絡和安排服務為主，還是希望經常親自協助處理日常需要？",
      "哪些日常協助仍然必要，哪些已經可以按對方的意願逐步減少？",
    ],
    en: [
      "Would offering direct practical help make a course on organising support feel more meaningful?",
      "What keeps you involved longer, ensuring people can count on support or helping them directly yourself?",
      "Would you prefer arranging regular support or often being there to help with everyday needs yourself?",
      "Which kinds of regular help are still useful and which could you reduce if the person wishes?",
    ],
  },
  SEA: {
    tc: [
      "如果學習為別人爭取支持時可以自由構思表達方式，會令你更有動力嗎？",
      "讓較少參與的人也能發揮創意，會令你更享受帶領大家嗎？",
      "你較想接觸已有興趣的人，還是設計新方法吸引一直未能參與的人？",
      "哪些參與方式只吸引本來就活躍的人，哪些讓較少發言的人也有選擇？",
    ],
    en: [
      "Would freedom to experiment with how you communicate make learning to advocate for others more appealing?",
      "Would finding creative ways for quieter members to contribute make leading others more rewarding?",
      "Would you rather engage people already interested or devise ways to reach those left out so far?",
      "Which ways of taking part mainly attract regular contributors and which give quieter people a choice?",
    ],
  },
  SEC: {
    tc: [
      "學習帶領團隊幫人時，分配有限的人手和時間是否也是你想掌握的部分？",
      "如果推動互助也要長期負責協調和跟進，你會更投入還是覺得有壓力？",
      "你希望工作以聯絡和爭取支援為主，還是一路跟進到承諾兌現為止？",
      "答應提供額外支援前，哪些承諾已佔用了團隊可以調動的時間？",
    ],
    en: [
      "When learning to lead a team that helps others, how keen are you to study how staff time is allocated?",
      "Would ongoing responsibility for coordinating support make a shared interest more meaningful or more demanding?",
      "Do you want to focus on securing support or stay involved until people receive what they were promised?",
      "Before promising extra support, which commitments already take up the team's available time?",
    ],
  },
  SEI: {
    tc: [
      "除了學習推動改變，你也想學會判斷改變是否真的對人有幫助嗎？",
      "同伴愈來愈投入時，你多想了解究竟是甚麼令他們願意一直參與？",
      "你希望有多大空間研究服務成效，再決定為哪些需要爭取資源？",
      "聲音最大的意見和最迫切的需要有出入時，你會聽取哪些人的經驗？",
    ],
    en: [
      "As well as learning to lead change, would you like to study how to tell whether people actually benefit?",
      "When a group grows more engaged, how curious are you about what keeps people coming back?",
      "How much time would you like to assess what works before deciding where to seek support?",
      "When the loudest requests differ from the most pressing needs, whose experience could inform your decision?",
    ],
  },
  SER: {
    tc: [
      "學習帶領別人改善服務時，你希望有多少時間親身接觸前線工作？",
      "帶動大家互相幫忙時，自己也能親手出一分力，對你有多重要？",
      "你想以動員別人為主，還是希望自己也經常參與前線服務？",
      "當更多人願意幫手，甚麼工作仍需要你留在前線才能了解真正的需要？",
    ],
    en: [
      "When learning to lead service improvements, how much time would you want to spend doing front-line work?",
      "When you bring people together to help one another, how much of the practical work do you want to share?",
      "Would you prefer to focus on recruiting support or to spend part of each week helping people directly?",
      "As more people get involved, where does staying on the front line help you understand what people need?",
    ],
  },
  SIA: {
    tc: [
      "除了探究別人怎樣學習，你也想構思自己的講解方式嗎？",
      "幫別人理解難題時，你特別享受的是找新講法，還是看見對方明白？",
      "你想按既定方式提供指導，還是可以按對方的理解方式重新組織內容？",
      "當你提出另一個看法，對方是否有空間說出與你理解不同的地方？",
    ],
    en: [
      "Beyond studying how people learn, would you enjoy developing your own way of explaining things?",
      "When helping someone understand, what gives you more pleasure, a fresh explanation or their moment of insight?",
      "Do you prefer a set approach to guidance or freedom to explain things in ways that suit each person?",
      "When you offer a new perspective, how much room does the other person have to disagree?",
    ],
  },
  SIC: {
    tc: [
      "有系統地比較不同人的經驗，會令你更想了解個別需要嗎？",
      "交流過後，把有用的知識整理好留給其他人，會令你的興趣更持久嗎？",
      "你較想深入了解少數人的長期變化，還是接觸較多人的不同需要？",
      "跟進紀錄還能反映對方目前的需要嗎，哪些判斷值得重新確認？",
    ],
    en: [
      "Would a structured way of comparing people's experiences help sustain your curiosity about individual needs?",
      "Would keeping useful knowledge available for other learners make a shared interest more rewarding over time?",
      "Would you rather follow changes in a few people's needs over time or meet a wider range of people?",
      "How well do your records reflect the person's current needs, and which assumptions are worth revisiting?",
    ],
  },
  SIE: {
    tc: [
      "學會了解別人的處境後，你有多想練習運用證據爭取改善服務？",
      "別人的問題令你好奇時，你多想主動帶領大家一起深入探討？",
      "除了理解個別需要，你有多想參與決定資源優先用在哪些服務上？",
      "哪些反覆出現的需要值得向主管反映，哪些仍需先聽取更多人的意見？",
    ],
    en: [
      "After studying people's circumstances, how interested are you in using evidence to argue for better services?",
      "When another person's question intrigues you, how keen are you to lead a wider discussion?",
      "Alongside understanding individual needs, how much say do you want in deciding which services get resources?",
      "Which recurring needs are worth raising with management and which call for more input first?",
    ],
  },
  SIR: {
    tc: [
      "要深入了解別人的需要，親身參與實務和研讀分析，哪樣令你更投入？",
      "聽完別人的疑問後，跟對方一起親手嘗試，會比單純討論更有樂趣嗎？",
      "你希望專注了解一個人的需要，還是也想陪他試試不同的解決方法？",
      "了解對方的困難後，怎樣判斷建議是否配合他實際擁有的時間和資源？",
    ],
    en: [
      "When learning about people's needs, do you prefer first-hand practical experience or studying the analysis?",
      "When someone has a question, do you enjoy trying things together more than discussing possible answers?",
      "Would you prefer to focus on understanding a person's needs or also help them try out possible solutions?",
      "Once you understand the difficulty, how do you check whether your advice fits the person's time and resources?",
    ],
  },
  SRA: {
    tc: [
      "掌握幫助別人的基本技巧後，你有多想學習按個別需要設計新做法？",
      "如果能按同伴的需要想出新玩法，你會更期待和他一起練習嗎？",
      "你重視有一套成熟的教法，還是有空間按每個人的需要設計不同的練習？",
      "怎樣分辨對方需要另一種示範方式，還是需要更多時間自己試？",
    ],
    en: [
      "After learning the basics of helping others, how much would you like to design new approaches for different needs?",
      "Would being free to invent ways of practising that suit a partner make a shared hobby more appealing?",
      "Would you prefer an established teaching method or room to design practice around individual needs?",
      "How can you tell whether someone needs a different demonstration or more time to try things independently?",
    ],
  },
  SRC: {
    tc: [
      "你較想學習如何即時幫人，還是如何安排穩定的跟進，讓對方逐步獨立？",
      "跟同伴約定固定的練習進度，會令互相幫助變得更有意義，還是更有負擔？",
      "你想集中解決眼前的困難，還是長期跟進同一批人，直至他們能獨立處理？",
      "對方已經掌握哪些部分，可以由你定期跟進改為有需要才協助？",
    ],
    en: [
      "Would you prefer learning to help immediately or arranging steady support as someone becomes more independent?",
      "Would a shared routine make helping each other more satisfying or start to feel like an obligation?",
      "Do you prefer meeting immediate needs or following the same people over time as they gain independence?",
      "Where has someone gained enough independence to ask for help as needed instead of relying on regular support?",
    ],
  },
  SRE: {
    tc: [
      "在實習中，學習為人爭取資源和直接協助對方，哪一樣更有吸引力？",
      "你較享受親自陪人學習，還是帶領更多人互相交流實用經驗？",
      "你希望保留多少親身協助別人的時間，才願意接手統籌更多人的工作？",
      "哪些支援需要你親自提供，哪些交給同事反而能讓更多人受惠？",
    ],
    en: [
      "On placement, would you rather learn to secure resources for people or provide practical help directly?",
      "Would you prefer to help one person learn or bring more people together to share practical skills?",
      "How much direct contact would you want to keep if a role involved coordinating other people's work?",
      "Which needs call for your direct help and where could involving colleagues help you reach more people?",
    ],
  },
  SRI: {
    tc: [
      "學習提供實際支援時，你最想掌握操作技巧，還是判斷需要的方法？",
      "幫別人掌握實用技巧時，你有多想弄清不同學習方法的成效？",
      "你想有多少時間直接協助別人，又想有多少時間研究甚麼方法對他們有效？",
      "一個方法對大部分人都有用時，甚麼跡象會令你為個別人士改變做法？",
    ],
    en: [
      "When learning to give practical support, are you more drawn to the technique or to assessing what someone needs?",
      "When helping someone learn a practical skill, how much do you enjoy finding out which methods help most?",
      "How much time do you want for direct support and how much for finding out which methods work best for people?",
      "When an approach works for most people, what tells you to adapt it for one person?",
    ],
  },
};

export const lifeCases:Record<string,LifeCases> = Object.fromEntries(
  Object.entries(questions).map(([code,prompts])=>[code,combine(advice[code.slice(0,2)],prompts)]),
);
