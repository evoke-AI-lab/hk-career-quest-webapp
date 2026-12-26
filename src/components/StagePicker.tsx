import { BriefcaseBusiness, GraduationCap, School } from "lucide-react";
import type { CareerStage, Lang, QuizInput } from "../types/career.ts";
import { changeStage, pastSchool, stages } from "../engine/pathways.ts";

export function StagePicker({ quiz, lang, onChange, compact = false }: {
  quiz: QuizInput; lang: Lang; onChange: (quiz: QuizInput) => void; compact?: boolean;
}) {
  const tc = lang === "tc";
  const school = !pastSchool(quiz.form);
  const choices = [
    { id: "s45", title: tc ? "中學生" : "Secondary", icon: School, active: school },
    { id: "university", title: tc ? "大專生" : "University", icon: GraduationCap, active: quiz.form === "university" },
    { id: "adult", title: tc ? "成人" : "Adult", icon: BriefcaseBusiness, active: quiz.form === "adult" },
  ] as const;
  const select = (id: CareerStage) => onChange(changeStage(quiz, id));
  return (
    <div className={"stage-pick" + (compact ? " stage-pick-start" : "")}>
      <span className="choice-group-lbl" id="stage-question">{tc ? "你現在的階段" : "Your stage"}</span>
      <div className="stage-options" role="group" aria-labelledby="stage-question">
        {choices.map(({ id, icon: Icon, active, title }) => (
          <button key={id} type="button" id={"stage-" + (id === "s45" ? "school" : id)}
            aria-pressed={active} onClick={() => { if (!active) select(id); }}>
            {!compact && <Icon size={19} aria-hidden="true" />}{title}
          </button>
        ))}
      </div>
      {school && !compact && <div className="stage-options stage-forms" role="group" aria-label={tc ? "就讀年級" : "School year"}>
        {(["s13", "s45", "s6"] as const).map(id => (
          <button key={id} type="button" id={"quiz-form-" + id}
            aria-pressed={quiz.form === id} onClick={() => select(id)}>{stages[id][lang]}</button>
        ))}
      </div>}
    </div>
  );
}
