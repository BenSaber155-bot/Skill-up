import { useState } from 'react';
import { AiPartnerModal } from './components/AiPartnerModal';
import { Dashboard } from './components/Dashboard';
import { LessonWorkspace } from './components/LessonWorkspace';
import { MethodModal } from './components/MethodGuide';
import { PlacementTestModal } from './components/PlacementTestModal';
import { TopNav } from './components/TopNav';
import { translations } from './data/i18n';
import { LESSON_UNITS } from './data/units';
import { useLearningProgress } from './hooks/usePersistentState';
import type {
  BusinessLevelFilter,
  BusinessSubFilter,
  CefrLevel,
  CurriculumScope,
  LessonTab,
  LessonUnit,
  PlacementResult,
  SpeakingPrompt,
  StudyPlanTask,
  TrackType,
} from './types';
import { resolveSpeechRate } from './utils/speech';

export default function App() {
  const {
    state,
    setUiLang,
    incrementListenCount,
    setListenCount,
    getWordChecks,
    toggleWordCheck,
    logWordUseFromAi,
    toggleUnitCompleted,
    markAiPracticed,
    markTabVisited,
    savePlacementResult,
    skipOnboarding,
    setPreferredSpeechRate,
    saveStudyPlan,
    toggleStudyPlanTask,
    getActivatedCountForUnit,
    totalActivatedWords,
  } = useLearningProgress();

  const latestPlacement = state.assessmentHistory[0] ?? state.placementResult ?? null;

  const [curriculumScope, setCurriculumScope] = useState<CurriculumScope>('general');
  const [businessFilter, setBusinessFilter] = useState<BusinessSubFilter>('banking');
  const [businessLevelFilter, setBusinessLevelFilter] =
    useState<BusinessLevelFilter>('all');
  const [selectedLevel, setSelectedLevel] = useState<CefrLevel>(
    () => latestPlacement?.targetCefrLevel ?? 'A1',
  );
  const [selectedTrack, setSelectedTrack] = useState<TrackType>(
    () => latestPlacement?.recommendedTrack ?? 'core',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeUnit, setActiveUnit] = useState<LessonUnit | null>(null);
  const [lessonNav, setLessonNav] = useState<{
    tab: LessonTab;
    highlightWord?: string;
    seq: number;
  } | null>(null);
  const [methodModalOpen, setMethodModalOpen] = useState(false);
  const [placementModalOpen, setPlacementModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [aiInitialPromptId, setAiInitialPromptId] = useState<string | null>(null);

  const t = translations[state.uiLang];
  const activeSpeechRate = resolveSpeechRate(
    state.preferredSpeechRate,
    activeUnit?.level,
  );

  const handleOpenUnit = (
    unit: LessonUnit,
    tab: LessonTab = 'vocabulary',
    highlightWord?: string,
    preserveScope = false,
  ) => {
    setActiveUnit(unit);
    if (!preserveScope) {
      if (unit.domain === 'banking') {
        setCurriculumScope('business');
        setBusinessFilter('banking');
      } else if (
        unit.id.startsWith('biz-a1-') ||
        (unit.domain === 'business' && curriculumScope === 'business')
      ) {
        setCurriculumScope('business');
        setBusinessFilter('business');
      } else {
        setCurriculumScope('general');
        setSelectedLevel(unit.level);
        setSelectedTrack(unit.track);
      }
    }
    setLessonNav({ tab, highlightWord, seq: Date.now() });
  };

  const handleOpenAiPartner = (prompt?: SpeakingPrompt) => {
    setAiInitialPromptId(prompt ? prompt.id : null);
    setAiModalOpen(true);
  };

  const handleStartPlanTask = (task: StudyPlanTask) => {
    if (task.actionType === 'placement') {
      setPlacementModalOpen(true);
      return;
    }
    if (!task.unitId) return;
    const unit = LESSON_UNITS.find((u) => u.id === task.unitId);
    if (!unit) return;
    handleOpenUnit(unit, task.targetTab ?? 'vocabulary', undefined, true);
    if (task.openAiPartner) {
      setAiInitialPromptId(unit.speakingPrompts[0]?.id ?? null);
      setAiModalOpen(true);
    }
  };

  const handleApplyPlacementRecommendation = (level: CefrLevel, track: TrackType) => {
    setCurriculumScope('general');
    setSelectedLevel(level);
    setSelectedTrack(track);
    setSearchQuery('');
    const firstUnit =
      LESSON_UNITS.find(
        (u) => u.domain !== 'banking' && u.level === level && u.track === track,
      ) ??
      LESSON_UNITS.find((u) => u.domain !== 'banking' && u.level === level) ??
      null;
    setActiveUnit(firstUnit);
    setPlacementModalOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showOnboardingScreen =
    state.assessmentHistory.length === 0 &&
    !state.onboardingSkipped &&
    !activeUnit;

  const handleCompletePlacement = (result: PlacementResult) => {
    const wasOnboarding =
      state.assessmentHistory.length === 0 && !state.onboardingSkipped;
    savePlacementResult(result);
    if (wasOnboarding) {
      setPlacementModalOpen(true);
    }
  };

  return (
    <div
      dir={state.uiLang === 'ar' ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#F8F7F2] text-slate-800"
    >
      <TopNav
        t={t}
        uiLang={state.uiLang}
        onToggleLang={setUiLang}
        units={LESSON_UNITS}
        activeUnit={activeUnit}
        onSelectUnit={(unit) => {
          if (unit) {
            handleOpenUnit(unit);
          } else {
            setActiveUnit(null);
          }
        }}
        onSelectSearchResult={(unit, tab, highlightWord) =>
          handleOpenUnit(unit, tab ?? 'vocabulary', highlightWord)
        }
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenMethodModal={() => setMethodModalOpen(true)}
        onOpenPlacementTest={() => setPlacementModalOpen(true)}
        totalActivatedWords={totalActivatedWords}
        completedCount={state.completedUnits.length}
      />

      {showOnboardingScreen ? (
        <PlacementTestModal
          t={t}
          uiLang={state.uiLang}
          isOpen={true}
          isOnboarding={true}
          assessmentHistory={state.assessmentHistory}
          onClose={() => {}}
          onSkipOnboarding={skipOnboarding}
          onCompleteTest={handleCompletePlacement}
          onApplyRecommendation={handleApplyPlacementRecommendation}
        />
      ) : activeUnit ? (
        <LessonWorkspace
          t={t}
          uiLang={state.uiLang}
          unit={activeUnit}
          initialNav={lessonNav}
          listenCount={state.listenCounts[activeUnit.id] ?? 0}
          preferredSpeechRate={state.preferredSpeechRate ?? null}
          speechRate={activeSpeechRate}
          onChangeSpeechRate={setPreferredSpeechRate}
          isCompleted={state.completedUnits.includes(activeUnit.id)}
          hasPracticedAi={state.aiPracticedUnits.includes(activeUnit.id)}
          visitedTabs={state.visitedTabs[activeUnit.id] ?? []}
          onBackToUnits={() => setActiveUnit(null)}
          onIncrementListen={() => incrementListenCount(activeUnit.id)}
          onSetListenCount={(count) => setListenCount(activeUnit.id, count)}
          onToggleComplete={() => toggleUnitCompleted(activeUnit.id)}
          onTabVisited={(tab) => markTabVisited(activeUnit.id, tab)}
          getWordChecks={getWordChecks}
          onToggleWordCheck={toggleWordCheck}
          onOpenAiPartner={handleOpenAiPartner}
        />
      ) : (
        <Dashboard
          t={t}
          uiLang={state.uiLang}
          units={LESSON_UNITS}
          curriculumScope={curriculumScope}
          onSelectCurriculumScope={setCurriculumScope}
          businessFilter={businessFilter}
          onSelectBusinessFilter={setBusinessFilter}
          businessLevelFilter={businessLevelFilter}
          onSelectBusinessLevelFilter={setBusinessLevelFilter}
          selectedLevel={selectedLevel}
          onSelectLevel={setSelectedLevel}
          selectedTrack={selectedTrack}
          onSelectTrack={setSelectedTrack}
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery('')}
          onOpenUnit={handleOpenUnit}
          onOpenPlacementTest={() => setPlacementModalOpen(true)}
          onStartRecommended={handleApplyPlacementRecommendation}
          placementResult={latestPlacement}
          assessmentHistory={state.assessmentHistory}
          listenCounts={state.listenCounts}
          completedUnits={state.completedUnits}
          getActivatedCountForUnit={getActivatedCountForUnit}
          studyPlan={state.studyPlan}
          onSaveStudyPlan={saveStudyPlan}
          onToggleStudyPlanTask={toggleStudyPlanTask}
          onStartPlanTask={handleStartPlanTask}
        />
      )}

      <MethodModal
        t={t}
        isOpen={methodModalOpen}
        onClose={() => setMethodModalOpen(false)}
      />

      {!showOnboardingScreen && (
        <PlacementTestModal
          t={t}
          uiLang={state.uiLang}
          isOpen={placementModalOpen}
          isOnboarding={false}
          assessmentHistory={state.assessmentHistory}
          onClose={() => setPlacementModalOpen(false)}
          onCompleteTest={handleCompletePlacement}
          onApplyRecommendation={handleApplyPlacementRecommendation}
        />
      )}

      {activeUnit && (
        <AiPartnerModal
          t={t}
          uiLang={state.uiLang}
          isOpen={aiModalOpen}
          unit={activeUnit}
          speechRate={activeSpeechRate}
          initialPromptId={aiInitialPromptId}
          onClose={() => setAiModalOpen(false)}
          onEvaluated={() => markAiPracticed(activeUnit.id)}
          onLogTargetWords={logWordUseFromAi}
        />
      )}
    </div>
  );
}
