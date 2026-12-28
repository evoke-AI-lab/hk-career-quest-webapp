import type { Lang } from "../types/career.ts";

export type Topic = "study" | "hobby" | "search" | "work";
export type ReferenceTopic = "method" | Topic;
type Copy = Record<Lang,string>;
export type Reference = {
  id:string;
  topic:ReferenceTopic;
  title:string;
  question:Copy;
  venue:string;
  url:string;
  finding:Copy;
  use:Copy;
  limit:Copy;
};

// IDs stay stable in print, in links from the exercises and when the library is filtered.
// Titles are in their original language so a reader can locate the publication independently.
export const references: Reference[] = [
  {
    id:"01", topic:"method", title:"O*NET® Interest Profiler Manual", venue:"National Center for O*NET Development · 2021",
    question:{tc:"三個字母是怎樣得出來的？",en:"Where do the three letters come from?"},
    url:"https://www.onetcenter.org/reports/IP_Manual.html",
    finding:{tc:"這份手冊說明官方興趣量表如何量度六類活動偏好，並交代評分及驗證方法。",en:"The manual documents how the official instrument measures six activity preferences, how it is scored and what was tested."},
    use:{tc:"比較 AE 和 EA。你想為自己的構思爭取支持，還是想帶領大家，用創意達成共同目標？",en:"Compare AE and EA. Would you rather win support for your own idea or lead people towards a goal using creative methods?"},
    limit:{tc:"本站的七級評分、圖像配對、30 組次序與 120 個角色均為本地設計，須另作驗證。",en:"The app’s seven-point ratings, picture comparisons, 30 ordered pairs and 120 characters need their own validation."},
  },
  {
    id:"02", topic:"method", title:"Career Interest Types", venue:"O*NET® 31.1 Data Dictionary · OI / IH",
    question:{tc:"職業代碼和相似度有甚麼分別？",en:"How does a job code differ from a match percentage?"},
    url:"https://www.onetcenter.org/dictionary/31.1/excel/career_interest_types.html",
    finding:{tc:"OI 列出職業在六項興趣的數值。IH 列出最突出的興趣代碼，部分職業只有一至兩個字母。",en:"OI provides six numeric interest ratings for an occupation. IH lists its leading interests. Some codes have only one or two letters."},
    use:{tc:"職業卡列出公佈的興趣代碼。比較職業時，再看六項分數，了解同一代碼背後的差別。",en:"Occupation cards show the published code. Compare all six scores to see where occupations with the same code differ."},
    limit:{tc:"相似度由本站計算。百分比只比較興趣，無法預測錄取機會。角色的 50／30／20 是配色比例。",en:"The app calculates interest similarity. It cannot predict hiring odds. The 50/30/20 split is the character’s colour palette."},
  },
  {
    id:"03", topic:"method", title:"The O*NET® Content Model", venue:"National Center for O*NET Development",
    question:{tc:"喜歡做一件事，是否等於擅長？",en:"Does enjoying a task mean you can do it well?"},
    url:"https://www.onetcenter.org/content.html",
    finding:{tc:"模型分開描述興趣、知識、技能、能力和工作風格。喜歡某項活動和熟練程度可以有不同答案。",en:"The model distinguishes interests, knowledge, skills, abilities and work styles. Enjoyment and proficiency can differ."},
    use:{tc:"留意哪些工作做得好卻不想長期做，哪些仍在學習卻想繼續。兩者對選擇發展方向同樣有用。",en:"Which tasks do you do well but seldom choose? Which make you want to learn more despite being difficult?"},
    limit:{tc:"單憑興趣答案不能評定能力、人格或專業資格。",en:"Interest answers alone cannot establish ability, personality or professional qualifications."},
  },
  {
    id:"04", topic:"method", title:"Vocational Interests and Performance: A Quantitative Summary of Over 60 Years of Research", venue:"Perspectives on Psychological Science · 2012",
    question:{tc:"同一個人換了工作環境，表現會有分別嗎？",en:"Why consider the setting as well as the work?"},
    url:"https://pubmed.ncbi.nlm.nih.gov/26168474/",
    finding:{tc:"綜合 60 項研究後，興趣與環境的配合程度跟表現的關聯，比單看興趣分數更強。",en:"Across 60 studies, measures of interest fit with an environment correlated more strongly with performance than interest scores alone."},
    use:{tc:"比較日常職責、可作主的範圍和合作方式。哪一項條件改變，會令你對同一種工作失去興趣？",en:"Compare routine duties, autonomy and collaboration. Which change would affect your interest in the same work?"},
    limit:{tc:"群體關聯不能用來預測個人的表現，也沒有驗證本站的職業排名。",en:"Group correlations cannot forecast one person’s performance or validate this app’s rankings."},
  },
  {
    id:"05", topic:"study", title:"Retrieval Practice Produces More Learning Than Elaborative Studying With Concept Mapping", venue:"Science · 2011 · 10.1126/science.1199327",
    question:{tc:"看懂了，合上書還能解釋嗎？",en:"Can you explain it with the book closed?"},
    url:"https://pubmed.ncbi.nlm.nih.gov/21252317/",
    finding:{tc:"在科學文章學習實驗中，主動回想內容的學生在其後的理解和推論題表現較佳。",en:"In experiments with science texts, learners who retrieved material did better on later comprehension and inference questions than those who made concept maps while studying."},
    use:{tc:"判斷自己是否掌握概念時，留意在沒有提示下能解釋多少，哪些部分仍然含糊。",en:"Check how much of a concept you can explain from memory and where your understanding is still unclear."},
    limit:{tc:"這項研究探討學習方法，沒有測試按興趣配對教學方法的效果。",en:"This study concerns learning strategies. It did not test matching teaching methods to interest codes."},
  },
  {
    id:"06", topic:"study", title:"Organizing Instruction and Study to Improve Student Learning", venue:"Institute of Education Sciences · Practice Guide · 2007",
    question:{tc:"何時該停看示範，自己試一次？",en:"When should you pause a demonstration and try it?"},
    url:"https://ies.ed.gov/ncee/wwc/PracticeGuide/1",
    finding:{tc:"指引建議交替研讀解題示例和自己解題，結合圖像與說明，並提出要解釋原因的問題。",en:"The guide recommends alternating worked examples with practice, connecting diagrams with words and asking learners to explain why."},
    use:{tc:"比較課程提供多少示範、獨立練習和回饋，看看是否配合自己目前的學習需要。",en:"Compare how much guidance, independent practice and feedback courses offer at your current level."},
    limit:{tc:"各項建議的證據強度有別。練習方法可以隨科目和熟練程度改動。",en:"Evidence strength varies by recommendation. The subject and a learner’s experience affect which practice is useful."},
  },
  {
    id:"07", topic:"hobby", title:"The Four-Phase Model of Interest Development", venue:"Educational Psychologist · 2006 · 41(2)",
    question:{tc:"一時覺得有趣，甚麼會令你再試？",en:"What turns a moment of curiosity into a return visit?"},
    url:"https://doi.org/10.1207/s15326985ep4102_4",
    finding:{tc:"這個理論模型區分當下被吸引、持續投入，以及逐漸形成和深化的個人興趣。",en:"This model distinguishes a moment that catches attention, sustained engagement and a developing or established personal interest."},
    use:{tc:"新鮮感過後，甚麼令你自發回來？可能是想掌握一項技巧、解開疑問，或和志同道合的人一起做。",en:"What brings you back once the novelty fades? Consider progress, curiosity and the people involved."},
    limit:{tc:"一次嘗試不足以判斷興趣發展階段，也不能斷定這項興趣會維持多久。",en:"One trial cannot identify a developmental phase or tell you how long an interest will last."},
  },
  {
    id:"08", topic:"hobby", title:"單元一「個人興趣發展」", venue:"香港教育局 · Education Bureau · 2023",
    question:{tc:"怎樣從課外活動認識自己的興趣？",en:"What can a hobby tell you about your interests?"},
    url:"https://elesson.lifeplanning.edb.gov.hk/zh-hk/topic1.html",
    finding:{tc:"香港中四生涯規劃教材透過活動、小組討論和反思，引導學生檢視及培養個人興趣。",en:"This Hong Kong Secondary 4 unit uses activities, discussion and reflection to explore and develop interests."},
    use:{tc:"比較你在不同課外活動中主動承擔的角色。即使題材不同，吸引你的工作內容是否相似？",en:"Compare the roles you choose in different clubs. Which responsibilities do you keep coming back to?"},
    limit:{tc:"這是本地教學資源。角色名稱和解讀由本站編寫。",en:"This is a local teaching resource. The character names and interpretations are original to this app."},
  },
  {
    id:"09", topic:"search", title:"Effectiveness of Job Search Interventions: A Meta-Analytic Review", venue:"Psychological Bulletin · 2014",
    question:{tc:"求職練習可以怎樣加入具體回饋？",en:"Where does feedback fit in job search practice?"},
    url:"https://pubmed.ncbi.nlm.nih.gov/24588365/",
    finding:{tc:"綜合 47 項求職介入計劃的研究，結合技巧訓練與動機支援的計劃較有成效。研究亦討論如何展示自己。",en:"Across 47 evaluated interventions, results favoured programmes combining job-search skills with motivational support. The review also examined self-presentation."},
    use:{tc:"帶一件改過的作品給同伴看，練習說出原來的問題、自己的決定和可見結果，再請對方追問。",en:"Show a revised work sample to a partner. Rehearse the problem, your decision and an observable outcome. Invite a follow-up question."},
    limit:{tc:"研究評估整套計劃，不能據此保證某段面試答案會獲聘。",en:"The studies assessed programmes. A single interview answer carries no guarantee of employment."},
  },
  {
    id:"10", topic:"search", title:"求職一本通", venue:"香港勞工處 · Labour Department · PDF",
    question:{tc:"未有工作經驗，面試可以帶甚麼？",en:"What can you show before your first job?"},
    url:"https://www.labour.gov.hk/tc/public/pdf/eip/JobHunting_TC.pdf",
    finding:{tc:"本地指引建議按職位要求準備履歷，整理學習、課外活動及工作經驗，面試時以事例說明。",en:"The Hong Kong guide recommends tailoring applications and drawing on education, extracurricular activities and work experience for interview examples."},
    use:{tc:"從招聘廣告圈出一項要求，用一份可分享的真實作品回應。沒有相關經驗時，把示範清楚標為模擬。",en:"Pick one requirement from a vacancy. Bring a real sample you can share or clearly label a practice demonstration as simulated."},
    limit:{tc:"職位要求以實際招聘廣告為準。練習不能代替所需的專業資格。",en:"Check the actual vacancy. Practice does not confer a required qualification."},
  },
  {
    id:"11", topic:"work", title:"Do Team and Individual Debriefs Enhance Performance? A Meta-Analysis", venue:"Human Factors · 2013",
    question:{tc:"團隊做完一次，怎樣找出要改的地方？",en:"How can a team learn from the last attempt?"},
    url:"https://pubmed.ncbi.nlm.nih.gov/23516804/",
    finding:{tc:"綜合 46 個樣本的分析發現，個人或團隊在任務後有系統地檢討，平均表現有所改善。檢討焦點和目標要配合。",en:"Across 46 samples, structured reviews after a task improved performance on average. Alignment between the review and the task mattered."},
    use:{tc:"回顧團隊目標與實際結果的差距。哪些工作安排值得保留，哪些令相同問題反覆出現？",en:"Compare what the team expected with what happened. Which working arrangements helped and which let problems recur?"},
    limit:{tc:"平均結果無法指出個別工作出錯的原因。請先詢問參與者，再決定改動。",en:"An average effect cannot explain a specific error. Check the circumstances with the people involved."},
  },
  {
    id:"12", topic:"work", title:"Job Analysis", venue:"U.S. Office of Personnel Management",
    question:{tc:"招聘廣告的「溝通良好」可以怎樣練習？",en:"How could you practise ‘good communication’?"},
    url:"https://www.opm.gov/policy-data-oversight/assessment-and-selection/job-analysis/",
    finding:{tc:"職務分析把實際任務和完成任務所需的能力連起來，讓人能說明工作要求。",en:"Job analysis connects concrete tasks with the competencies needed to perform them."},
    use:{tc:"同樣要求良好溝通，有些崗位重視協商，有些重視聆聽和解釋。了解最常用到哪一種。",en:"A role may call for negotiation, careful listening or clear explanation. Find out which kind of communication dominates."},
    limit:{tc:"這是美國的工作分析指引。實際要求須向相關機構核實。",en:"This is US job analysis guidance. Check local requirements with the organisation concerned."},
  },
  {
    id:"13", topic:"method", title:"Browse by Career Interest Types", venue:"O*NET OnLine · 1.B.1",
    question:{tc:"R、I、A、S、E、C 各代表甚麼活動？",en:"Which activities sit behind each RIASEC letter?"},
    url:"https://www.onetonline.org/find/descriptor/browse/1.B.1",
    finding:{tc:"六類興趣各有典型活動。同一份工作可以同時涉及創作、說服和協助他人。",en:"Each interest covers activities. One job may combine creating, persuading and helping."},
    use:{tc:"從過去喜歡的事情找出共同吸引力。相同的活動，有人享受創作，有人享受帶隊，也有人喜歡指導別人。",en:"Look for what drew you to past activities. Creating, leading and teaching can each be rewarding within the same pursuit."},
    limit:{tc:"活動可以涉及幾類興趣，單憑一次選擇無法確定整個組合。",en:"Activities can span several areas. One choice cannot determine a whole code."},
  },
  {
    id:"14", topic:"method", title:"Updating Vocational Interests Information for the O*NET Content Model", venue:"National Center for O*NET Development · 2022 · No. 117",
    question:{tc:"同樣喜歡創作，為何喜歡做的事不同？",en:"Why can two people who enjoy creating prefer different tasks?"},
    url:"https://www.onetcenter.org/dl_files/Voc_Interests.pdf",
    finding:{tc:"這份技術報告在六大類之下加入更細緻的興趣範圍，讓讀者辨認自己喜歡哪類工作內容。",en:"The report introduces more specific interest areas within the broad RIASEC framework to distinguish the kinds of work people enjoy."},
    use:{tc:"同樣重視創作，有人希望保留個人風格，有人更享受因應不同受眾調整表達。你的喜好會隨目的改變嗎？",en:"Creative interests can centre on a personal style or adapting expression to an audience. Does the purpose matter to you?"},
    limit:{tc:"角色解讀由本站編寫。反思問題不會更改分數。",en:"These interpretations are original to this app. Reflection questions do not change the scores."},
  },
  {
    id:"15", topic:"method", title:"Psychometric properties of the Chinese Self-Directed Search (1994 edition)", venue:"Journal of Vocational Behavior · 2006 · 68(3) · 560–576",
    question:{tc:"換了問法，為何會得到不同的興趣組合？",en:"Why might another assessment give me a different code?"},
    url:"https://hub.hku.hk/handle/10722/53589",
    finding:{tc:"香港及內地的研究支持該中文版 SDS 的構念效度，但不同分測驗對同名興趣的量度未必等同。",en:"The study supported construct validity in the Hong Kong and mainland Chinese samples. Different SDS subtests did not measure identically named interests equivalently."},
    use:{tc:"若這次 R 排得較前，回看有關動手操作的題目。吸引你的是親手組裝，還是找出故障的原因？",en:"If R moves up, revisit a practical activity. Was it assembling the object or investigating why it failed that appealed to you?"},
    limit:{tc:"研究對象是指定版本的 SDS。不能據此推斷本測驗與 SDS 的分數可互換，或確定某次結果改變的原因。",en:"This study concerns one SDS edition. It cannot calibrate this app to the SDS or establish why your result changed."},
  },
  {
    id:"16", topic:"work", title:"Browse by Work Styles", venue:"O*NET OnLine · 1.D",
    question:{tc:"喜歡帶活動，能推斷平日的工作風格嗎？",en:"Does enjoying leadership reveal a person’s work style?"},
    url:"https://www.onetonline.org/find/descriptor/browse/1.D",
    finding:{tc:"O*NET 另列工作時的行為傾向。喜歡的任務和處理任務的習慣可以分開觀察。",en:"O*NET describes tendencies in how people work separately from interest in the work itself."},
    use:{tc:"喜歡影響決定，和習慣獨自作決定，是兩個不同的問題。回想自己怎樣處理意見分歧，會得到甚麼線索？",en:"Enjoying influence and preferring to decide alone are separate questions. How do you handle disagreement in practice?"},
    limit:{tc:"興趣代碼無法判斷一個人在工作中慣常怎樣行事。",en:"An interest code cannot establish how someone typically behaves at work."},
  },
  {
    id:"17", topic:"search", title:"Six Steps to Conducting a Job Analysis", venue:"U.S. Office of Personnel Management · Checklist",
    question:{tc:"面試時，怎樣把一項工作要求變成示範？",en:"How could you turn a job requirement into a demonstration?"},
    url:"https://www.opm.gov/policy-data-oversight/assessment-and-selection/job-analysis/job_analysis_checklist.pdf",
    finding:{tc:"這份工作分析清單由收集職務資料開始，再辨認重要任務和所需的職能。",en:"The checklist starts with evidence about a job, then identifies critical tasks and the competencies they require."},
    use:{tc:"先了解一項職責最常涉及的判斷和要求，再選能說明自己如何作決定、產生甚麼結果的經驗。",en:"Identify the decisions a job involves most often. Choose experience that shows how you made a judgement and what followed."},
    limit:{tc:"這是把工作分析方法用於面試準備的例子。實際職責和甄選方式要向僱主核實。",en:"This is an adaptation for interview practice. Check duties and selection procedures with the employer."},
  },
  {
    id:"18", topic:"work", title:"Interest fit and job satisfaction: A systematic review and meta-analysis", venue:"Journal of Vocational Behavior · 2020",
    question:{tc:"興趣相似度高，日常工作就一定滿意嗎？",en:"Does a close interest match guarantee day-to-day job satisfaction?"},
    url:"https://doi.org/10.1016/j.jvb.2020.103503",
    finding:{tc:"這份綜合分析涵蓋 105 項研究。興趣與工作配合，跟整體工作滿意度有輕微正相關，與對整體職涯選擇的滿意程度關聯較強。",en:"Across 105 studies, interest fit had a modest positive link with overall job satisfaction and a stronger link with satisfaction with a career choice as a whole."},
    use:{tc:"把對職業方向的興趣和對某份工作的感受分開考慮。了解日常分工、決定權和支援，再比較職位。",en:"Consider how you feel about a career separately from a specific job. Compare duties, decision rights and support."},
    limit:{tc:"研究中的關聯屬群體平均結果。本站的百分比不能換算成你喜歡某份工作的機會。",en:"These are group averages. A score in this app cannot tell you the probability of enjoying a particular job."},
  },
  {
    id:"19", topic:"method", title:"Myers-Briggs Type Indicator® Career Report", venue:"The Myers-Briggs Company · Sample report · 2020",
    question:{tc:"為甚麼報告分開討論工作內容、環境和發展？",en:"Why discuss tasks, working conditions and development separately?"},
    url:"https://www.themyersbriggs.com/en-US/Products-and-Services/-/media/myers-briggs/files/sample-reports/smp262153.pdf",
    finding:{tc:"這份職涯報告示範如何把偏好的工作內容、工作環境、求職時的優勢與挑戰分開組織，方便讀者反思。",en:"The sample report organises career reflection around preferred tasks, environments, strengths and challenges in a job search."},
    use:{tc:"本站借鑑報告的編排方式。閱讀角色時，可以逐項判斷哪些描述符合經驗、哪些需要修正。",en:"We drew on the report’s organisation. Check which parts of a portrait fit your experience and which you would change."},
    limit:{tc:"這是寫作結構的參考。本站沒有施行 MBTI 評量，也沒有把 RIASEC 換算成人格類型。",en:"This is a reference for presentation only. Career Quest does not administer the MBTI or convert interest codes to personality types."},
  },
  {
    id:"20", topic:"method", title:"O*NET Interest Profiler Short Form Score Report", venue:"National Center for O*NET Development",
    question:{tc:"霍蘭德代碼的三個字母怎樣排列？",en:"What does the order of a three-letter Holland code mean?"},
    url:"https://www.onetcenter.org/dl_tools/ipsf/IP_Score_Report.pdf",
    finding:{tc:"官方報告讓讀者列出三項得分最高的興趣，並把最高分的一項列為首要興趣。",en:"The official report asks readers to list the three highest interests and identifies the highest score as primary."},
    use:{tc:"本站保留三項興趣的次序，逐項標明每種興趣怎樣影響學習和工作選擇。同分時由讀者決定是否選擇次序。",en:"Each line in the guide links a study or work choice to one of the three interests in order. Readers may leave ties unresolved."},
    limit:{tc:"這份資料說明興趣次序的讀法。本站的問卷、120 個角色和發展建議均為獨立編寫，未經 O*NET 驗證。",en:"The source explains interest order. O*NET has not validated this app’s original quiz, 120 characters or development suggestions."},
  },
];
