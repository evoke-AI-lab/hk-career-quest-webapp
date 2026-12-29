import type { Lang, RiasecKey } from "../types/career.ts";

type Area = { verb:string; question:string; detail:string; compare:string; tryIt:string };
export const areas:Record<RiasecKey,Record<Lang, Area>>={
  R:{
    tc:{verb:"動手做",question:"親手做出來，看見它真的運作，那一刻最過癮？",detail:"實務型關心手上的材料、工具、生物或戶外環境。吸引你的可能是雙手和眼前的變化有直接關係，做完就知道有甚麼不同。",compare:"同樣喜歡實驗，R 可能最想把裝置調好，I 更想解釋結果。兩者可以一起出現。",tryIt:"回想最近一次修理、種植或製作。你會想再親手試一次，還是知道做法就已經滿足？"},
    en:{verb:"Make",question:"Is the best moment seeing something work in your own hands?",detail:"Realistic interests involve working with materials, tools, living things or the outdoors. The pleasure can come from seeing a change you made with your own hands.",compare:"In a lab, R might enjoy getting the apparatus to work and I might enjoy explaining the result. Both can appeal.",tryIt:"Think of something you fixed, grew or built. Would you want another turn doing it, or was learning how enough?"}
  },
  I:{
    tc:{verb:"找答案",question:"聽到一個解釋，你會想知道有甚麼證據嗎？",detail:"研究型喜歡觀察、比較和追問，從數字、現象或人的行為找出線索。即使暫時沒有答案，一條值得追問的問題也可能令人投入。",compare:"同樣喜歡資料，I 想知道背後原因，C 可能更享受把資料整理得可靠易用。",tryIt:"哪一個你本來只打算查一下的問題，結果讓你找了幾種不同的說法？"},
    en:{verb:"Investigate",question:"When an explanation sounds right, do you still want to see the evidence?",detail:"Investigative interests involve observing, comparing and asking how something works. A good question about data, nature or human behaviour can hold your attention before you know the answer.",compare:"With the same data, I may enjoy finding causes while C may enjoy making the records reliable.",tryIt:"When did a quick search turn into a long look at several different explanations?"}
  },
  A:{
    tc:{verb:"創作",question:"明明已經可以交了，你還想試試另一種表達方式？",detail:"藝術型享受構思和表達，可能透過文字、影像、表演、設計或味道，讓人感受到自己心中的意思。",compare:"同樣喜歡做作品，A 常在意表達甚麼，R 可能更享受掌握材料、讓構思成形。",tryIt:"就算沒有人評分，你會想把哪一份作品重做一次，讓它更像你想說的話？"},
    en:{verb:"Create",question:"Even when the work is ready, do you want to try saying it another way?",detail:"Artistic interests involve imagining and expressing something. Words, images, performance, design and even flavours can convey what you have in mind.",compare:"When making something, A may care most about what it expresses and R about handling the materials.",tryIt:"Which piece of work would you revisit, even without a grade, to make it feel more like what you meant?"}
  },
  S:{
    tc:{verb:"助人",question:"看見別人終於可以自己做到，你會特別高興嗎？",detail:"社會型喜歡教導、聆聽、照顧或支持他人成長。安靜地陪一個人走過難關，也可以帶來很大的滿足。",compare:"同樣喜歡與人合作，S 留意對方有沒有得到幫助，E 可能更享受說服大家一起行動。",tryIt:"回想有人找你幫忙的一次。吸引你的是解開難題，還是看到對方慢慢有信心？"},
    en:{verb:"Help",question:"Do you remember the moment someone could finally do it without you?",detail:"Social interests centre on teaching, listening, caring and helping others grow. Quietly supporting one person can be as rewarding as teaching a whole group.",compare:"In a team, S may notice who is making progress while E may enjoy getting everyone behind an idea.",tryIt:"The last time you helped someone, was the best part solving the problem or seeing them gain confidence?"}
  },
  E:{
    tc:{verb:"帶動",question:"有個值得做的想法，你會想爭取大家支持嗎？",detail:"企業型喜歡倡議、協商和帶領，享受讓別人願意投入、一起達成目標的過程。這份興趣也可以在社團或社區發揮。",compare:"同樣關心一個新構思，E 可能先想到如何動員，A 則更想試出獨特的表達方式。",tryIt:"哪一次你主動提出建議，還想繼續找人、爭取資源，直到事情真的開始？"},
    en:{verb:"Lead",question:"When you believe in an idea, do you want to bring others on board?",detail:"Enterprising interests involve persuading, negotiating and leading towards a goal. A community group can offer that satisfaction just as a business can.",compare:"With a new idea, E may enjoy building support and A may love giving it a distinctive voice.",tryIt:"When did you keep seeking people or resources after making a suggestion, just to see it get going?"}
  },
  C:{
    tc:{verb:"整理",question:"把混亂的資料理順，讓人一眼找到所需，會令你很滿足嗎？",detail:"常規型關注記錄、步驟和準確度。有時最有趣的是發現一個容易出錯的地方，設計一套下次誰都能用的方法。",compare:"同樣想把計劃做好，C 可能更享受整理細節和核對進度，E 更想推動大家作決定。",tryIt:"有沒有一個表格或流程，即使沒人要求，你也會想把它整理得更清楚？"},
    en:{verb:"Organise",question:"Does it feel good when someone can find exactly what they need in a messy file?",detail:"Conventional interests involve records, procedures and accuracy. Part of the appeal can be spotting where things go wrong and creating a system others can rely on.",compare:"On a project, C may enjoy tracking details and checking progress while E may prefer getting a decision made.",tryIt:"Which record or routine would you enjoy making clearer without anyone asking you to?"}
  }
};
