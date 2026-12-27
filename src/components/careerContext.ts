import { createContext, useContext } from "react";
import { pastSchool } from "../engine/pathways.ts";
import type { ReportComparisons } from "../engine/interestComparison.ts";
import type { QuizInput } from "../types/career.ts";

// One session context follows the learner between the report, gallery and saved deck.
export const CareerContext = createContext<Pick<QuizInput, "form" | "skillFocus"> & { comparisons?: ReportComparisons }>({ form: "s45" });

export function useComparisons() {
  return useContext(CareerContext).comparisons;
}

export function useCareerStage() {
  const { form, skillFocus = [] } = useContext(CareerContext);
  return { form, skillFocus, postSchool: pastSchool(form) };
}
