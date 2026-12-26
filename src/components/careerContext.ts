import { createContext, useContext } from "react";
import { pastSchool } from "../engine/pathways.ts";
import type { QuizInput } from "../types/career.ts";

// One session context follows the learner between the report, gallery and saved deck.
export const CareerContext = createContext<Pick<QuizInput, "form" | "skillFocus">>({ form: "s45" });

export function useCareerStage() {
  const { form, skillFocus = [] } = useContext(CareerContext);
  return { form, skillFocus, postSchool: pastSchool(form) };
}
