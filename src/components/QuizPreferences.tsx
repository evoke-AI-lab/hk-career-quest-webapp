import { useId } from "react";
import { Check, School, GraduationCap, Hammer, Signpost, BookOpen, WandSparkles, NotebookPen, Boxes, HandHeart, PenTool, ToolCase, Search, ListChecks, MessagesSquare, ChartNoAxesCombined, Laptop, Lightbulb } from "lucide-react";
import { STYLE_SLIDERS, RIASEC_KEYS } from "../engine/aiEngine.ts";
import { pastSchool, skillAreas, verbs, stages } from "../engine/pathways.ts";
import type { PreferencePage } from "../engine/quizJourney.ts";
import type { CareerDataset, Lang, QuizInput, TrackPref } from "../types/career.ts";

type Option = { id: string; name: string; selected: boolean; disabled?: boolean; icon?: typeof Check; choose: () => void };
type Props = {
  page: PreferencePage; data: CareerDataset; lang: Lang; quiz: QuizInput;
  onUpdate: (quiz: QuizInput) => void;
  onAdvance: (quiz: QuizInput) => void;
  onFinish: () => void;
};

function toggle<T>(items: T[], id: T) {
  return items.includes(id) ? items.filter(x => x !== id) : [...items, id];
}

const strengthSymbols = { R: ToolCase, I: Search, A: PenTool, S: HandHeart, E: MessagesSquare, C: ListChecks };
export function QuizPreferences({page, data, lang, quiz, onUpdate, onAdvance, onFinish}: Props) {
  const tc = lang === "tc";
  const hint = useId();
  const skills = quiz.skillFocus ?? [];
  const school = !pastSchool(quiz.form);
  let Icon = WandSparkles;
  let title = "";
  let instruction = "";
  let options: Option[] = [];
  let multi = false;
  switch (page) {
    case "year":
      Icon = School;
      title = tc ? "你現在讀中幾？" : "Which year are you in?";
      options = (["s13","s45","s6"] as const).map(id => ({
        id: "quiz-form-" + id, name: stages[id][lang], selected: id === quiz.form,
        choose: () => onAdvance({ ...quiz, form: id }),
      }));
      break;
    case "strengths":
      title = tc ? "哪些事情你做起來最有信心？" : "What do you feel confident doing?";
      multi = true;
      instruction = tc ? "最多選兩項" : "Pick up to two";
      options = RIASEC_KEYS.map((k,i) => {
        const selected = quiz.strengthTraits.includes(k);
        return {
          id: "quiz-strength-" + i, name: verbs[k][lang], selected, icon: strengthSymbols[k],
          disabled: !selected && quiz.strengthTraits.length >= 2,
          choose: () => onUpdate({...quiz, strengthTraits: toggle(quiz.strengthTraits,k)}),
        };
      });
      break;
    case "skills":
      Icon = Boxes;
      title = quiz.form === "university"
        ? tc ? "你想在實習時用到哪些技能？" : "What would you like to practise on an internship?"
        : tc ? "下一份工作，你想用到哪些技能？" : "Which skills would you like to use in your next job?";
      instruction = tc ? "最多選三項" : "Pick up to three";
      multi = true;
      options = skillAreas.map(area => ({
        id: "quiz-skill-" + area.id, name: area[lang], selected: skills.includes(area.id),
        disabled: !skills.includes(area.id) && skills.length >= 3,
        choose: () => onUpdate({...quiz, skillFocus: toggle(skills, area.id)}),
      }));
      break;
    case "subjects":
      Icon = BookOpen;
      title = tc ? "你對哪些科目感興趣？" : "Which subjects interest you?";
      instruction = tc ? "可選多項" : "Pick as many as you like";
      multi = true;
      options = data.electives.map(el => ({
        id: "quiz-elec-" + el.id, name: el[lang], selected: quiz.electives.includes(el.id),
        choose: () => onUpdate({...quiz, electives: toggle(quiz.electives,el.id)}),
      }));
      break;
    case "route": {
      Icon = Signpost;
      title = tc ? "你想了解哪條升學路線？" : "Which study route interests you?";
      const routes: [TrackPref,string, typeof Check][] = [
        ["degree", tc ? "大學學位" : "University", GraduationCap],
        ["applied", tc ? "職業專才教育 / VTC" : "Vocational training / VTC", Hammer],
        ["unsure", tc ? "兩者都想了解" : "Explore both", Signpost],
      ];
      options = routes.map(([id,name,icon])=>({
        id: "quiz-track-" + id, name, icon, selected: quiz.track===id, choose: () => onAdvance({...quiz,track:id}),
      }));
      break;
    }
    case "note":
      Icon = NotebookPen;
      title = tc ? "還有甚麼想試，或想避開？" : "Anything you’d love to try or avoid?";
      instruction = tc ? "可留空，不用填寫個人資料。" : "Optional. Leave out personal details.";
      break;
    default: {
      const slider = STYLE_SLIDERS.find(s => s.id===page)!;
      Icon = {handsDigital: Laptop,soloPeople: MessagesSquare,structCreative: Lightbulb,fastAcademic: ChartNoAxesCombined}[page];
      const prompts = {
        handsDigital: ["How much computer work would you like?", "你希望工作中有多少部分需要用電腦？"],
        soloPeople: ["How much contact with people would you like at work?", "工作時，你希望有多少時間與人交流？"],
        structCreative: ["How much time would you like to spend inventing new ways to work?", "你想花多少時間構思新的工作方法？"],
        fastAcademic: ["How much data analysis would you like in your work?", "你希望工作中有多少部分需要分析數據？"],
      };
      title = prompts[page][tc ? 1 : 0];
      const hints = {
        handsDigital: ["For example, preparing a document or using software.", "例如編寫文件或操作軟件。"],
        soloPeople: ["Include conversations in person, by phone and online.", "包括見面、通電話和網上交流。"],
        structCreative: ["Imagine you know the usual method and can try another.", "假設你已熟悉原有做法，也有機會嘗試新方法。"],
        fastAcademic: ["Imagine looking for patterns in a chart, with help if needed.", "例如從圖表找出規律，有需要時可以請人指導。"],
      };
      instruction = page==="handsDigital"
        ? (tc ? "以下四題可略過，工作偏好不會改變興趣相似度。" : "These four work preferences are optional. They won’t change your interest percentages.")
        : hints[page][tc ? 1 : 0];
      const names = tc ? ["少量", "沒有偏好", "大量"] : ["A little", "No preference", "A lot"];
      const recent = quiz.sliders[slider.id];
      options = [15,50,85].map((v,i)=>({
        id: `quiz-style-${page}-${i}`, name: names[i], selected:i===(recent<=33?0:recent>=67?2:1),
        choose:()=>onAdvance({...quiz,sliders:{...quiz.sliders,[slider.id]:v}}),
      }));
    }
  }
  const answered = quiz.answeredPreferences ?? [];
  if (!multi && !answered.includes(page)) {
    options.forEach(o => { o.selected = false; });
  }
  const any = options.some(o=>o.selected);
  const chips = tc
    ? ["喜歡寫程式", "不想見血", "喜歡設計", school ? "想讀職專課程" : "喜歡親手製作"]
    : ["Love coding","No blood","Love design",school ? "Vocational training" : "Hands-on projects"];
  return <div className="journey-preference" data-page={page}>
    <div className="pref-symbol" aria-hidden="true"><Icon strokeWidth={1.85}/></div>
    <h1 className="journey-question" id="quest-prompt" tabIndex={-1}>{title}</h1>
    {instruction && <p className="preference-tip" id={hint}>{instruction}</p>}
    {page === "note" ? <div className="preference-note">
      <textarea id="quiz-freetext-input" aria-labelledby="quest-prompt" aria-describedby={hint}
        placeholder={tc ? "例如，喜歡跟動物相處" : "For example, I love working with animals"}
        value={quiz.freeText} onChange={e=>onUpdate({...quiz,freeText:e.target.value})} rows={3}/>
      <div className="pref-chips">
        {chips.map(c=><button key={c} type="button" disabled={quiz.freeText.includes(c)}
          onClick={()=>onUpdate({...quiz, freeText:[quiz.freeText.trim(), c].filter(Boolean).join(tc ? "，" : ", ")})}>
          {quiz.freeText.includes(c) ? "✓" : "+"} {c}</button>)}
      </div>
    </div> : <div role="group" aria-labelledby="quest-prompt" aria-describedby={instruction?hint:undefined}
      className={multi ? "preference-options multi" : "preference-options"}>
      {options.map(o=><button type="button" className="preference-option" key={o.id} id={o.id}
        aria-pressed={o.selected} disabled={o.disabled} onClick={o.choose}>
        {o.icon && <o.icon className="pref-icon" aria-hidden="true" />}
        <span>{o.name}</span>
        {multi && <i aria-hidden="true">{o.selected && <Check size={14} strokeWidth={3}/>}</i>}
        {!multi && o.selected && <Check className="pref-selected" size={18} strokeWidth={3} aria-hidden="true"/>}
      </button>)}
    </div>}
    {(multi || page==="note") && <button type="button" id="quiz-next-btn" className="journey-primary" onClick={()=>page==="note"?onFinish():onAdvance(quiz)}>
      {page==="note" ? tc ? "看我的職涯故事" : "See my career story" : any ? tc ? "繼續" : "Continue" : tc ? "略過這題" : "Skip question"}
    </button>}
  </div>;
}
