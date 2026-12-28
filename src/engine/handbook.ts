import type { Lang } from "../types/career.ts";

// One set of explanations for the interactive guide and the printable edition.
type Block =
  | {kind:"text"|"heading"|"prompt"; text:string}
  | {kind:"diagram"}
  | {kind:"examples"; first:string; second:string}
  | {kind:"formula"; caption:string; note:string; formula:string; result:string}
  | {kind:"details"; summary:string; texts:string[]; formula?:string; result?:string};
type Chapter = {id:string; title:string; blocks:Block[]; sources:string[]; related:string[]};

export function handbook(lang:Lang) {
  const t=(tc:string,en:string)=>lang==="tc"?tc:en;
  const chapters:Chapter[]=[
    {
      id:"interests",title:t("興趣與環境","Interests and environments"),
      sources:["28", "01", "03", "04", "18", "29"],related:["many-interests"],
      blocks:[
        {kind:"text",text:t("霍蘭德提出，可以用相同的六類興趣描述人喜歡的活動，以及學習和工作環境經常要求人做的事。RIASEC 取自六個英文名稱的首字母。大部分人會對多個範疇感興趣。","Holland proposed describing people’s interests and the environments they work in with the same six themes. RIASEC comes from their initials. Most of us enjoy activities from several themes.")},
        {kind:"heading",text:t("人與環境的配合（congruence）","How well do they fit? Congruence")},
        {kind:"text",text:t("如果你享受教人解決問題，兩份同樣叫「技術支援」的工作，吸引力可以很不同。一份大部分時間跟使用者一起找辦法，另一份主要獨自測試系統。想知道有多合適，可以先問「我喜歡的那部分，在這裏常常做到嗎？」","If you love helping people understand a problem, two technical support jobs can feel very different. One involves talking people through difficulties. Another involves testing systems alone. Ask how often the environment offers the part you enjoy.")},
        {kind:"text",text:t("想知道自己是否有興趣，可以問想不想再做。能力要看表現和練習，價值觀要問哪些條件值得取捨。本站採用自編題目，供生涯探索，未經正式常模或人格測驗驗證。","For interest, ask whether you want another turn. To judge ability, look for evidence in your work. To understand values, ask what you would trade off. This app uses original exploration questions. It has no population norms or validation as a personality test.")},
        {kind:"prompt",text:t("想認識自己的興趣，可以把一件常做的事拆開看。你願意再做哪一部分？哪一部分即使得到稱讚，還是想交給別人？","Try separating the parts of a familiar activity. Which would you volunteer to do again? Which would you gladly hand over, even if people praise you for it?")},
      ],
    },
    {
      id:"hexagon",title:t("六角形","The hexagon"),
      sources:["01", "13", "15", "21"],related:["opposite-interests"],
      blocks:[
        {kind:"text",text:t("沿着六角形讀一圈。哪一句最能說出你享受的感覺？","Read around the hexagon. Which question comes closest to the part you enjoy?")},
        {kind:"diagram"},
        {kind:"heading",text:t("相鄰的興趣與一致性（consistency）","Neighbours and consistency")},
        {kind:"text",text:t("模型把常一起出現的興趣放得較近。相鄰的 R 和 I 可以在實驗中相遇，隔得較遠的 R 和 S 也能在示範一門手藝時同時滿足。首兩項較遠，可以想想自己需要兩種場合，還是喜歡把它們放在一起。","The model puts themes that often go together closer to one another. R and I can meet in a lab. Opposite R and S can come together in teaching a craft. If your first two are far apart, do you want different settings for each, or a chance to combine them?")},
        {kind:"text",text:t("香港及內地的研究在部分分測驗中支持這個環形次序，對每個位置距離相等的支持較弱。圖上的距離只供比較，不能用來判斷一個人內心有多少衝突。","A study with Hong Kong and mainland samples found support for the circular order on some scales. Evidence for equal spacing was weaker. The diagram cannot measure personal conflict.")},
      ],
    },
    {
      id:"code",title:t("三個字母","Three letters"),
      sources:["01", "20", "29", "30"],related:["first-letter"],
      blocks:[
        {kind:"text",text:t("由分數較高的興趣依次讀起。先問哪種活動最吸引你，第二項通常怎樣跟它一起出現，第三項又會令你更想選哪種做法。這三個問題是本站的閱讀方法。","Read from the highest score down. What draws you in first? Where does your second interest join in? How might the third change your choice between two ways of working? Those questions are a reading aid used here.")},
        {kind:"examples",first:t("先想創作一件有意思的作品（A），希望說服別人一起實現（E），也關心參與的人有沒有得到支持（S）。","An idea feels worth expressing (A). Bringing people on board (E) helps make it real, and supporting them (S) matters too."),second:t("先想推動一班人朝同一目標前進（E），創作是凝聚大家的方法（A），也在意每個人能否參與（S）。","Moving people towards a shared goal (E) may be the draw. Creative expression (A) brings them together, with room for each person to join in (S).")},
        {kind:"text",text:t("如果第三項換成 R，親手做出成品可能比陪人參與更吸引你。先看看自己是否認同。本站以首兩項的次序分成 6 × 5 = 30 組，每組有 4 種第三項，共 120 個原創角色。50%、30%、20% 是角色配色比例，只用於插畫和卡面。","If R comes third instead, making something tangible might be a stronger draw than supporting participants. See if that rings true. The app has 6 × 5 = 30 ordered pairs and four possible third letters per pair. Its 120 original characters use 50%, 30% and 20% for illustration colours only.")},
        {kind:"heading",text:t("分數有多分明？（differentiation）","How distinct are the scores? Differentiation")},
        {kind:"text",text:t("假設最高三項分別是 80、78、76，跟 80、55、35 即使次序一樣，意思也不同。前者幾項接近，後者有一項更突出。同分時可並排讀幾個組合。選定角色後，六項分數和職業排名保持不變。","Imagine top scores of 80, 78, 76 compared with 80, 55, 35. Both can give the same order. In the first set several interests run close. In the second, one stands out. If scores tie, explore more than one code. Choosing a character leaves all six scores and your career ranking unchanged.")},
        {kind:"heading",text:t("方向有多清晰？（vocational identity）","How clear is your direction? Vocational identity")},
        {kind:"text",text:t("幾項興趣很接近，跟能否說清自己的目標、興趣和所長，是兩個問題。有人知道自己想幫助誰，仍在比較教學和輔導。也有人特別喜歡研究，仍未知道想研究甚麼。可以先寫下肯定的一點，再留一個問題去試。","How close your scores are is a different question from how clearly you can describe your goals, interests and strengths. You might know whom you want to help and still be weighing teaching against counselling. Or you may love investigating things and have no idea which questions to pursue. Name one thing you know and one you want to test.")},
      ],
    },
    {
      id:"score",title:t("作答與計分","Quiz and scoring"),
      sources:[],related:["changing-interests"],
      blocks:[
        {kind:"heading",text:t("逐項評分","Rate each activity")},
        {kind:"text",text:t("30 項活動，每類 5 項。由 1（很不喜歡）至 7（很喜歡），4 是一般。假設有機會學習，按想不想做來選。略過的題目不計入平均分。","There are 30 activities, five per theme. Choose from 1 (strongly dislike) to 7 (strongly like), with 4 in the middle. Imagine you have a chance to learn. Skips are excluded from the average.")},
        {kind:"formula",caption:t("同一類五題","Five ratings in one theme")+" · 6, 5, 7, 4, 4",note:t("平均 5.2 分。把 1 到 7 轉成 0 到 100，得分為","The mean is 5.2. On a 0–100 scale, this gives"),formula:"(5.2 − 1) ÷ 6 × 100 = 70",result:t("70 反映這幾項活動吸引你的程度。沒有跟其他同學比較。","70 reflects your interest in these activities. There is no comparison with other students.")},
        {kind:"text",text:t("每類最少要有 4 項評分。若最高與最低相差不足 12.5 分，或全部平均分都不高於中點，系統會先邀請你探索更多活動。這些門檻是本站的設計。","Each theme needs at least four ratings. When the highest and lowest scores are less than 12.5 points apart or every mean is at or below the midpoint, the app suggests exploring more activities. These thresholds are local design choices.")},
        {kind:"heading",text:t("圖像配對","Compare pictures")},
        {kind:"text",text:t("完成 6 項暖身，再比較 15 組活動，最後用 3 至 5 組新場景覆核。可以選「一樣喜歡」或略過。前者表示沒有偏向，後者不提供比較資料。結果反映相對偏好，與逐項評分的分數不能直接互換。","Six warm-ups lead to 15 activity pairs and 3–5 follow-ups. An equal choice records no preference. Skipping supplies no comparison. These scores express relative preferences and cannot be directly compared to activity ratings.")},
        {kind:"details",summary:t("配對分數和暫定結果","Pair scores and provisional results"),texts:[t("兩類興趣如有覆核，先平均兩次選擇的方向和強度。每類的相對偏好佔八成，該類暖身評分相對個人暖身平均的差距經換算後佔兩成。六類都給同樣的暖身評分，便不影響次序。","Where two themes are compared twice, we average both choices including their direction and strength. Pair preferences contribute 80% and the rescaled difference from your warm-up mean contributes 20%. Identical warm-up ratings add no preference."),
          t("資料不足、經常選同一邊或覆核方向反覆，可能未能提供職業排名。部分情況仍可閱讀暫定角色。若圖片令你分心，可試逐項評分。","Missing comparisons, repeatedly choosing the same side or conflicting follow-ups can leave too little evidence to rank careers. A provisional character may still be available. If pictures distract you, try rating each activity.")]},
      ],
    },
    {
      id:"jobs",title:t("職業相似度","Career matches"),
      sources:["02", "13", "14", "24"],related:["highest-match"],
      blocks:[
        {kind:"text",text:t("個人報告把你的六項興趣跟 923 個職業的 O*NET 興趣資料逐一比較。百分比愈高，代表六項興趣的高低分布愈接近。相同百分比可以並列。百分比不能預測獲聘、入學或成功的機會。","Your report compares all six interests with O*NET profiles for 923 occupations. Higher percentages indicate a closer pattern of interests. Equal percentages can share a rank. The figure cannot predict hiring, admission or success.")},
        {kind:"details",summary:t("想看百分比怎樣算？","Show the calculation"),texts:[t("逐項評分以六項指數和職業的六項興趣值計算皮爾遜相關係數 r。一般評分結果的訊號值 q 為 1。圖像配對按六項次序比較，相差不足 8 分按差距調整，q 會按比較覆蓋、分差和一致程度降低。","For ratings, r is the Pearson correlation between the six indices and six occupational values. The response factor q is 1. Picture pairs use relative order, giving partial weight to gaps under 8 points. Comparison coverage, spread and agreement can lower q.")],
          formula:"100 × q × (1 − √((1 − r) ÷ 2))",result:t("例如 r = 0.82，q = 1，結果四捨五入為 70%。這跟上面某一類興趣的 70 分是兩個不同的數字。","With r = 0.82 and q = 1, the rounded match is 70%. That answers a different question from the 70 points for one theme above.")},
        {kind:"text",text:t("角色頁的十張卡按代碼找相關職業，毋須作答。有些職業的公開代碼只有一至兩個字母。職業資料來自美國，了解香港的入行條件時，請另查本地院校及專業機構的最新要求。","A character’s ten cards use a code search that works without a quiz. Some published occupation codes have just one or two letters. O*NET describes US work. Check local institutions and professional bodies for current Hong Kong entry requirements.")},
        {kind:"heading",text:t("把兩個職位放在一起","Looking at two roles")},
        {kind:"prompt",text:t("揀兩個百分比接近的職業，在職業卡上比較工作內容。哪一項職責是你想每星期做的？哪一項即使能做得好，也希望盡量少做？再查查這兩項職責在新人日常工作中各佔多少。","Compare the duties on two cards with similar percentages. Which task would you want every week? Which would you keep to a minimum even if you were good at it? Ask how much of a new starter’s time each actually takes.")},
      ],
    },
    {
      id:"choices",title:t("下一步","Next steps"),
      sources:["03", "12", "16", "22", "26", "27"],related:["ordinary-week", "how-much-helping", "family-conversation"],
      blocks:[
        {kind:"heading",text:t("找出自己會想重複做的部分","Find what you want to repeat")},
        {kind:"text",text:t("選科時，找兩份必修課的評核要求，圈起最期待和最猶豫的動詞。求職時，請對方描述新人上星期花最多時間做的三件事。再問自己，這跟我想像的日常有多接近？","Compare two compulsory assignments. Mark the verbs you look forward to and the ones you hesitate over. In an interview ask what took up most of a new starter’s time last week. How close is that to the day you imagined?")},
        {kind:"heading",text:t("把興趣變成可以累積的經驗（KSAO）","From interest to experience with KSAO")},
        {kind:"text",text:t("例如喜歡教人（S），你想補充哪些知識（K）？要練習哪種解說技巧（S）？有甚麼經驗顯示你懂得察覺別人何時跟不上（A）？你希望培養哪種習慣或其他特質（O），例如多留一點時間等人發問？這四項要另找實例，單靠興趣分數無法判斷。","If you like teaching (Social), what subject knowledge (K) would you build? Which explanation skill (S) would you practise? What shows your ability (A) to notice when someone is lost? What other characteristic (O), such as patience with questions, would you develop? Each needs its own evidence.")},
        {kind:"heading",text:t("試問一位從業員","One question for someone in the field")},
        {kind:"prompt",text:t("「剛入行時，你最期待哪一部分？做了半年，有甚麼比想像中更常做？」聽完後，把吸引你的活動、需要練習的能力和在意的工作條件分開記下來。","“What did you look forward to when you started? Six months in, what took up more time than you expected?” Separate the activities that attract you, the abilities you would practise and the conditions you care about.")},
        {kind:"heading",text:t("記下來，留給日後的自己","Keep a copy for later")},
        {kind:"text",text:t("作答記錄只留在當前分頁，重新載入前請下載完整 PDF。想跟朋友分享，可以另存只有角色和代碼的圖片或短片。分享前先看預覽，按自己的意願選擇收件人。","Answers stay in the current tab. Save the full PDF before reloading. For friends, you can make a character image or video without your answers. Check the preview and choose who sees it.")},
      ],
    },
  ];
  return {
    title:t("RIASEC 完整指南","The RIASEC handbook"),
    intro:t("有些事你做得很好，卻不想天天做。也有些事剛學會一點，你就開始期待下一次。讀興趣報告，可以由這個分別開始。","Some things come easily to you, yet you’d hate to do them every day. Others leave you looking forward to the next try, even as a beginner. That distinction is a good place to start."),
    chapters,
  };
}
