export type RiasecKey = "R" | "I" | "A" | "S" | "E" | "C";

export type Lang = "en" | "tc";

export type SecondaryForm = "s13" | "s45" | "s6";

export type CareerStage = SecondaryForm | "university" | "adult";

export type TrackPref = "unsure" | "degree" | "applied";

export interface WeightedItem {
  name: string;
  score: number;
}

// Keys into src/data/hk.json. Only a reviewed comparison can provide local figures.
export interface HongKongReference {
  family?: string;
  monthly?: string;
  daily?: string;
  post?: string;
  count?: string;
  specialist?: string;
  edb?: string;
  dictionary?: string;
  rank?: string;
  esls?: { code: string; en: number; tc: number };
  sector?: string;
  survey?: string;
  workplace?: string;
  area?: string;
  guides?: string[];
}

export interface CatalogueCard {
  id: number;
  slug: string;
  soc: string;
  soc_group?: string;
  featured?: boolean;
  art_key?: string;
  title_en: string;
  title_tc: string;
  onet_title: string;
  riasec_top3: string;
  riasec: Record<RiasecKey, number>;
  dse: string[];
  style: (number | null)[];
  skills: WeightedItem[];
}

export interface CareerTexts {
  hook_en: string;
  hook_tc: string;
  tskills: WeightedItem[];
  hk: HongKongReference;
  urls: { onet: string };
  tags: string[];
}

export interface CareerDetails {
  knowledge: WeightedItem[];
  abilities: WeightedItem[];
  quests_en: string[];
  quests_tc: string[];
  description: string;
  tasks: { id: number; text: string }[];
  activities: (WeightedItem & { tc: string })[];
  topicBasis: Record<string, string>;
  rel_deck: string[];
}

export type CareerCard = CatalogueCard & CareerTexts;
export type DetailedCard = CareerCard & CareerDetails;

export interface SourceCareer extends DetailedCard {
  realm: string;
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
  checked: string;
  licenses: {
    code: string;
    onet: string;
    csd: string;
    datagovhk: string;
    vtc: string;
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

export type QuizMode = "ratings" | "hybrid" | "minip30";
export interface IndividualEvidence {
  answered: number;
  skipped: number;
  reason?: "insufficient" | "similar" | "lowInterest";
  areas: Record<RiasecKey, { count: number; sum: number }>;
}
export type PairAnswer = "equal" | "skip" | { pick: RiasecKey; strength: 1 | 2 };
export type ProfileCaution = "insufficient" | "oneSide" | "similar" | "lowInterest" | "mixed";
export interface ChoiceEvidence {
  reason?: ProfileCaution;
  equal: number;
  skipped: number;
  /** Answered scenes include Equal. Rechecks require both scenes to have an answer. */
  answered: number;
  rechecked: number;
  reversals: number;
  directional: number;
  core: number;
  extra: number;
  ratingMean: number;
  observed: number;
  agreement: number;
  /** Counts and verbatim activity evidence for the expandable report. */
  areas: Record<RiasecKey, {
    selected: number;
    compared: number;
    rating?: number;
    preference: number;
    activities: Array<{ en: string; tc: string; art: string }>;
  }>;
}

export type OnetFitTier = "Best" | "Good" | "Okay" | "Explore";

export interface ProfileValidity {
  status: "valid" | "low_diff" | "flat" | "provisional";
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
  /** In-memory navigation only. These fields never affect matching. */
  resumeAt?: number;
  /** Drawn once on a fresh start. Navigation and answer edits keep the same display order. */
  questionSeed?: number;
  /** Return here after reviewing one rating or skipped pair. Recheck adaptive routes after a change. */
  reviewReturn?: number;
  editing?: boolean;
  practice?: boolean;
  /** Defaults are used in scoring, but aren't explicit choices. */
  answeredPreferences?: string[];
  skippedChoiceAt?: number;
  mode: QuizMode;
  form: CareerStage;
  skillFocus?: string[];
  track: TrackPref;
  electives: string[];
  riasecAnswers: Record<string, number>;
  duelAnswers: Record<string, RiasecKey | "tie">;
  // Graded comparisons store the task identity so display order never changes scoring.
  pairs?: Record<string, PairAnswer>;
  mirror?: boolean;
  strengthTraits: RiasecKey[];
  sliders: SliderPrefs;
  freeText: string;
}

export interface MatchBreakdown {
  riasecPct: number;
  electivePct: number | null;
  skillPct: number | null;
  styleNlpPct: number | null;
  adjustment: number;
}

export interface ScoredCareer {
  rank: number;
  card: CareerCard;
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
  /** Shared leading interests until a unique or explicitly chosen code is available. */
  topCode: string;
  options: string[];
  /** A description of this run only. Never enables career scores. */
  provisional: boolean;
  /** An explicit selection among tied profiles. Does not add points. */
  chosen?: string;
  /** Nearby profiles to compare, kept separate from exact ties. */
  alternatives: string[];
  tagline?: Record<Lang, string>;
  primary: RiasecKey;
  secondary: RiasecKey;
  title_en: string;
  title_tc: string;
  summary_en: string;
  summary_tc: string;
}

export interface AIAnalysisResult {
  quizMode: QuizMode;
  evidence?: ChoiceEvidence;
  individual?: IndividualEvidence;
  showMatches: boolean;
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
  card: CareerCard;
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
