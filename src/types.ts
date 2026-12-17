export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type PlacementLevel = 'A0/A1' | CefrLevel;

export type TrackType = 'core' | 'continuation';

export type CurriculumDomain = 'general' | 'business' | 'banking';

export type CurriculumScope = 'general' | 'business' | 'plan';

export type BusinessSubFilter = 'banking' | 'business';

export type BusinessDifficultyBand = 'A1-A2' | 'B1-B2' | 'C1-C2';

export type BusinessLevelFilter = 'all' | BusinessDifficultyBand;

export type UiLang = 'en' | 'ar';

export type LessonTab = 'vocabulary' | 'tracking' | 'speaking';

export interface VocabItem {
  word: string;
  /** Additional forms in the passage to highlight (e.g., bends, bent, roots) */
  variants?: string[];
  partOfSpeech: 'verb' | 'noun' | 'adjective' | 'adverb' | 'phrase';
  englishMeaning: string;
  arabicMeaning: string;
  exampleSentence: string;
}

export interface SpeakingPrompt {
  id: string;
  question: string;
  starterHint?: string;
  suggestedWords: string[];
}

export interface LessonUnit {
  id: string;
  unitNumber: string;
  level: CefrLevel;
  track: TrackType;
  domain?: CurriculumDomain;
  topicEn: string;
  topicAr: string;
  title: string;
  grammarFocusEn: string;
  grammarFocusAr: string;
  estimatedMinutes: number;
  imageUrl?: string;
  paragraphs: string[];
  arabicParagraphs?: string[];
  vocabulary: VocabItem[];
  speakingPrompts: SpeakingPrompt[];
}

export interface SpeechEvaluationResult {
  grammar: {
    isCorrect: boolean;
    correctedSentence: string;
    errorHighlights: Array<{
      original: string;
      correction: string;
    }>;
    explanation: string;
  };
  naturalness: {
    isNatural: boolean;
    unnaturalPhrase: string;
    nativeAlternativePhrase: string;
    fixedSentence: string;
    explanation: string;
  };
  targetWordsUsed: string[];
  encouragement: string;
}

export type AssessmentSkill = 'reading' | 'listening' | 'writing' | 'speaking';

export interface ReadingAssessmentQuestion {
  id: string;
  band: PlacementLevel;
  skillTagEn: string;
  skillTagAr: string;
  passage?: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationEn: string;
  explanationAr: string;
}

export interface ListeningAssessmentQuestion {
  id: string;
  band: PlacementLevel;
  skillTagEn: string;
  skillTagAr: string;
  audioScript: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanationEn: string;
  explanationAr: string;
}

export interface WritingAssessmentPrompt {
  id: string;
  tier: 'everyday' | 'opinion';
  titleEn: string;
  titleAr: string;
  promptEn: string;
  guidanceEn: string;
  guidanceAr: string;
  placeholderEn: string;
}

export interface SpeakingAssessmentPrompt {
  id: string;
  tier: 'everyday' | 'reflection';
  titleEn: string;
  titleAr: string;
  promptEn: string;
  guidanceEn: string;
  guidanceAr: string;
  suggestedWords: string[];
}

export interface SkillAssessmentResult {
  skill: AssessmentSkill;
  level: PlacementLevel;
  scorePercent: number;
  feedbackEn: string;
  feedbackAr: string;
}

export interface PlacementBandScore {
  band: PlacementLevel;
  correct: number;
  total: number;
  percentage: number;
}

export interface PlacementResult {
  id?: string;
  version: 2;
  completedAt: string;
  readingCorrect: number;
  readingTotal: number;
  listeningCorrect: number;
  listeningTotal: number;
  skills: Record<AssessmentSkill, SkillAssessmentResult>;
  previousSkills?: Record<AssessmentSkill, PlacementLevel> | null;
  strongestSkill: AssessmentSkill;
  weakestSkill: AssessmentSkill;
  recommendedLevel: PlacementLevel;
  targetCefrLevel: CefrLevel;
  recommendedTrack: TrackType;
  summaryEn: string;
  summaryAr: string;
  strengthsEn: string;
  strengthsAr: string;
  focusAreaEn: string;
  focusAreaAr: string;
  evaluatedBy: 'gemini' | 'local';
}

export type StudyPlanDailyTime = 15 | 30 | 45;

export type StudyPlanGoal = 'general' | 'business' | 'banking' | 'risk';

export type StudyPlanDaysPerWeek = 3 | 5 | 7;

export type StudyPlanPhase = 'input' | 'vocabulary' | 'output' | 'review';

export interface StudyPlanTask {
  id: string;
  phase: StudyPlanPhase;
  titleEn: string;
  titleAr: string;
  detailEn: string;
  detailAr: string;
  minutes: number;
  completed: boolean;
  isWeakestSkillFocus?: boolean;
  actionType: 'unit' | 'placement';
  unitId?: string;
  targetTab?: LessonTab;
  openAiPartner?: boolean;
}

export interface StudyPlanDay {
  dayNumber: number;
  labelEn: string;
  labelAr: string;
  focusEn: string;
  focusAr: string;
  unitId: string;
  unitTitle: string;
  unitLevel: CefrLevel;
  totalMinutes: number;
  tasks: StudyPlanTask[];
}

export interface PersonalizedStudyPlan {
  id: string;
  createdAt: string;
  dailyMinutes: StudyPlanDailyTime;
  goal: StudyPlanGoal;
  daysPerWeek: StudyPlanDaysPerWeek;
  cefrLevel: CefrLevel;
  weakestSkill: AssessmentSkill;
  days: StudyPlanDay[];
  streakDays: number;
  lastActivityDate: string | null;
  activeDates: string[];
}

export interface LearningProgressState {
  uiLang: UiLang;
  listenCounts: Record<string, number>;
  vocabChecks: Record<string, boolean[]>;
  completedUnits: string[];
  aiPracticedUnits: string[];
  visitedTabs: Record<string, LessonTab[]>;
  placementResult?: PlacementResult | null;
  assessmentHistory: PlacementResult[];
  onboardingSkipped: boolean;
  preferredSpeechRate?: number | null;
  studyPlan?: PersonalizedStudyPlan | null;
}
