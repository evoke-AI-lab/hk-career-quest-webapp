export type RiasecKey = "R" | "I" | "A" | "S" | "E" | "C";

export type Lang = "en" | "tc";

export type SecondaryForm = "s13" | "s45" | "s6";

export type TrackPref = "unsure" | "degree" | "applied";

export interface WeightedItem {
  name: string;
  score: number;
}

export interface WorkStyleItem {
  name: string;
  impact: number;
  rank: number | null;
}

export interface SoftwareSkillItem {
  name: string;
  hot: boolean;
  in_demand: boolean;
}

export interface EduDistItem {
  label: string;
  pct: number;
}

export interface RelatedExtItem {
  soc: string;
  title: string;
}

export interface CsdGroupMetrics {
  mocc_code: string;
  mocc_en: string;
  mocc_tc: string;
  med_hkd: number;
  growth_5y_pct: number;
  hours_wk: number;
  employed_k: number;
  emp_5y_pct: number;
}

export interface LwbProjection {
  industry_en: string;
  industry_tc: string;
  pillar_en: string;
  pillar_tc: string;
  req_2025: number;
  req_2028: number;
  change_25_28: number | null;
  annual_pct: number | null;
  bal_2025_en: string;
  bal_2028_en: string;
  bal_2028_tc: string;
  shortage: boolean;
}

export interface UgcSalary {
  cat_en: string;
  cat_tc: string;
  year: string;
  deg_ann_k: number;
  deg_mo_hkd: number;
  sub_ann_k: number;
  sub_mo_hkd: number;
}

/** What the lists, the filters and the test need of a career. The browser has it for every career from the start. */
export interface CareerCard {
  slug: string;
  soc: string;
  soc_group?: string;
  featured?: boolean;
  art_key?: string;
  title_en: string;
  title_tc: string;
  onet_title: string;
  hkqf: number;
  track: "degree" | "applied" | "both";
  riasec_top3: string;
  riasec: Record<RiasecKey, number>;
  skills: WeightedItem[];
  csd: CsdGroupMetrics;
  lwb: LwbProjection;
  ugc: UgcSalary;
  dse: string[];
  study_en: string[];
  study_tc: string[];
  ai_tier: "High" | "Hybrid" | "Evolving";
  style: [number, number, number, number];
}

/** The line on a career's card and the words the search looks through. Loaded for every career at once. */
export interface CareerTexts {
  hook_en: string;
  hook_tc: string;
  tags: string[];
}

/** The rest of what the app shows. Loaded when a career is opened, turned over, compared or asked about. */
export interface CareerDetails {
  quests_en: string[];
  quests_tc: string[];
  knowledge: WeightedItem[];
  abilities: WeightedItem[];
  software: SoftwareSkillItem[];
  dse_note_en: string;
  dse_note_tc: string;
  alt_en: string;
  alt_tc: string;
  reg_en: string;
  reg_tc: string;
  ai_note_en: string;
  ai_note_tc: string;
  rel_deck: string[];
  urls: {
    onet: string;
    jupas: string;
    vtc: string;
    hkqf: string;
  };
}

/** A career in a list, which may be on the screen before its texts are there. */
export type ListedCard = CareerCard & Partial<CareerTexts>;
export type SearchableCard = CareerCard & CareerTexts;
export type DetailedCard = CareerCard & CareerDetails;

/** A career in data/careers_oss.json. The fields below are in no file for the browser, because the app shows none. */
export interface SourceCareer extends CareerCard, CareerTexts, CareerDetails {
  id: number;
  realm: string;
  job_zone: number;
  tskills: WeightedItem[];
  work_styles: WorkStyleItem[];
  onet_edu: EduDistItem[];
  rel_ext: RelatedExtItem[];
}

export interface ElectiveMeta {
  id: string;
  en: string;
  tc: string;
}

export interface SocGroupMeta {
  code: string;
  en: string;
  tc: string;
}

export interface DatasetMeta {
  app_name_en: string;
  app_name_tc: string;
  version: string;
  card_count: number;
  featured_count?: number;
  artwork_count?: number;
  csd_period: string;
  csd_prior: string;
  ugc_year: string;
  aehs_2025: {
    upper_sec_p50: number;
    upper_sec_p25: number;
    upper_sec_p75: number;
    post_sec_p50: number;
    post_sec_p25: number;
    post_sec_p75: number;
    age_15_24_p50: number;
    age_25_34_p50: number;
  };
  licenses: {
    code: string;
    onet: string;
    csd: string;
    datagovhk: string;
  };
}

export interface CareerDataset<Card = CareerCard> {
  meta: DatasetMeta;
  electives: ElectiveMeta[];
  soc_groups?: SocGroupMeta[];
  cards: Card[];
}

export interface SliderPrefs {
  handsDigital: number;
  soloPeople: number;
  structCreative: number;
  fastAcademic: number;
}

export type QuizMode = "adaptive18" | "minip30";

export type OnetFitTier = "Best" | "Good" | "Okay" | "Explore";

export interface ProfileValidity {
  status: "valid" | "low_diff" | "flat";
  differentiation: number;
  elevation: number;
  bestFitCount: number;
  goodFitCount: number;
  okayFitCount: number;
  note_en: string;
  note_tc: string;
}

export interface DuelPairSpec {
  id: string;
  a: RiasecKey;
  b: RiasecKey;
  reason: "top12" | "top23" | "top34" | "cross" | "verify";
  scenarioIdx: number;
}

export interface TraitBreakdown {
  key: RiasecKey;
  rank: number;
  rawScore: number;
  maxRaw: number;
  pct: number;
  posterior: number;
  confidence: "locked" | "strong" | "close";
  driversEn: string[];
  driversTc: string[];
  duelWins: number;
  isStrength: boolean;
}

export interface CloseRunnerUp {
  id: string;
  letterA: RiasecKey;
  letterB: RiasecKey;
  rankA: number;
  rankB: number;
  margin: number;
}

export interface QuizInput {
  step: number;
  mode: QuizMode;
  form: SecondaryForm;
  track: TrackPref;
  electives: string[];
  riasecAnswers: Record<string, number>;
  duelAnswers: Record<string, RiasecKey | "tie">;
  strengthTraits: RiasecKey[];
  sliders: SliderPrefs;
  freeText: string;
}

export interface MatchBreakdown {
  riasecPct: number;
  electivePct: number;
  styleNlpPct: number;
  outlookPct: number;
}

export interface ScoredCareer {
  card: SearchableCard;
  totalPct: number;
  pearsonR: number;
  fitTier: OnetFitTier;
  penalized: boolean;
  competenceTag?: "sweet_spot" | "growth_path" | null;
  breakdown: MatchBreakdown;
  aiNotes: {
    whyEn: string;
    whyTc: string;
    watchEn: string;
    watchTc: string;
    nextEn: string;
    nextTc: string;
  };
}

export interface NlpLabel {
  id: string;
  en: string;
  tc: string;
}

export interface ArchetypeProfile {
  topCode: string;
  primary: RiasecKey;
  secondary: RiasecKey;
  title_en: string;
  title_tc: string;
  summary_en: string;
  summary_tc: string;
}

export interface AIAnalysisResult {
  quizMode: QuizMode;
  itemCount: number;
  duelsCompleted: number;
  studentRiasec: Record<RiasecKey, number>;
  rawRiasec: Record<RiasecKey, number>;
  maxRawScale: number;
  traitBreakdown: TraitBreakdown[];
  closeRunnerUp: CloseRunnerUp | null;
  strengthTraits: RiasecKey[];
  validity: ProfileValidity;
  archetype: ArchetypeProfile;
  detectedInterests: NlpLabel[];
  detectedAvoidances: NlpLabel[];
  topMatches: ScoredCareer[];
  wildcard: ScoredCareer;
  allScored: ScoredCareer[];
  bySlug: Record<string, ScoredCareer>;
  externalPrompt: string;
}

export interface ConversationalSearchHit {
  card: SearchableCard;
  score: number;
  matchedLabels: NlpLabel[];
  excludedByNegation: boolean;
}

export interface ConversationalSearchResult {
  hits: ConversationalSearchHit[];
  positives: NlpLabel[];
  negations: NlpLabel[];
}

export type ByokProvider = "gemini" | "openai";

export interface ByokConfig {
  mode: "offline" | "byok";
  provider: ByokProvider;
  apiKey: string;
  model: string;
  openaiBaseUrl: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sourceLabel?: string;
}
