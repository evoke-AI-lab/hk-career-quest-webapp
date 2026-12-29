import { individualItems } from "./individualRatings.ts";
import { roundRobin, warmUps } from "./choiceBank.ts";
import { followUps } from "./choiceScoring.ts";
import { computeAdaptiveDuels, getActiveQuizItems, hasMiniIp, STYLE_SLIDERS } from "./aiEngine.ts";
import { questionOrder } from "./questionOrder.ts";
import { pastSchool } from "./pathways.ts";
import type { QuizInput, SliderPrefs } from "../types/career.ts";

// Pages are derived again whenever an answer changes. Saving a single position
// in the app keeps the same prompt active across language and tab changes.
export type PreferencePage = "year" | "strengths" | "skills" | "subjects" | "route" | "note" | keyof SliderPrefs;

export function journeyFor(quiz: QuizInput) {
  const adapted = hasMiniIp && quiz.mode === "minip30";
  const hybrid = !adapted && quiz.mode !== "ratings";
  const legacy = adapted ? computeAdaptiveDuels(quiz.mode, quiz.riasecAnswers) : [];
  const extra = hybrid ? followUps(quiz) : [];
  const {questions, pairs, styles} = questionOrder(adapted ? undefined : quiz.questionSeed,
    getActiveQuizItems(quiz.mode), hybrid ? roundRobin : [], extra, STYLE_SLIDERS);
  const firstChoice = questions.length + 1;
  const firstMissing = pairs.findIndex(p => quiz.pairs?.[p.id] == null);
  const pendingPairStep = firstMissing < 0 ? null : firstChoice + firstMissing;
  const firstExtra = firstChoice + (hybrid ? roundRobin.length : legacy.length);
  const firstPreference = firstExtra + extra.length;
  const ready = firstPreference + STYLE_SLIDERS.length;
  const firstOptional = ready + 1;
  const optional: PreferencePage[] = pastSchool(quiz.form)
    ? ["strengths", "skills", "note"]
    : ["strengths", "year", "subjects", "route", "note"];
  const end = firstOptional + optional.length - 1;
  const step = Math.min(end, Math.max(1, quiz.step));
  const sections = [
    { phase: "ratings", start: 1, count: questions.length },
    ...(firstExtra>firstChoice ? [{ phase: "choice", start: firstChoice, count: firstExtra-firstChoice }] : []),
    ...(hybrid ? [{ phase: "refine", start: firstExtra, count: extra.length }] : []),
    { phase: "style", start: firstPreference, count: STYLE_SLIDERS.length },
    { phase: "ready", start: ready, count: 1 },
    { phase: "optional", start: firstOptional, count: optional.length },
  ];
  const section = sections.findIndex(item => step < item.start + item.count);
  const {phase, start, count} = sections[section];
  const index = step - start;
  const preference: PreferencePage = phase === "style" ? styles[index].id : optional[index];
  return { step, phase, index, count, questions, legacy, pairs, styles, preference, firstChoice,
    firstPreference, firstOptional, firstExtra, pendingPairStep, end, section, sections };
}

// Both live formats use task illustrations. The optional legacy item bank
// has separate assets and never supplies a fallback for a live activity.
export const activityPictures: Record<string, string> = {
  ...Object.fromEntries(individualItems.map(item => [item.id,item.art])),
  ...Object.fromEntries(warmUps.map(item => [item.id,item.art])),
  r1: "electro_mechanical_mechatronics_tech", i1: "biotech_scientist", a1: "game_animator",
  s1: "psychologist", e1: "strategy_consultant", c1: "computer_network_support_specialists",
  r2: "home_appliance_repairers", i2: "env_scientist", a2: "music_sound_producer",
  s2: "school_counsellor", e2: "financial_managers", c2: "shipping_receiving_inventory_clerks",
  r3: "quality_control_analysts", i3: "chemical_technicians", a3: "writers_authors",
  s3: "secondary_teacher", e3: "arbitrator_mediator", c3: "stockers_order_fillers",
  r4: "cabinetmakers_bench_carpenters", i4: "medical_clinical_laboratory_technici",
  a4: "poets_lyricists_creative_writers", s4: "physiotherapist", e4: "fashion_designer", c4: "cpa_accountant",
  r5: "light_truck_drivers", i5: "atmospheric_space_scientists", a5: "set_exhibit_designers",
  s5: "social_worker", e5: "retail_salespersons", c5: "postal_service_mail_sorters",
};
