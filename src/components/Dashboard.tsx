import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Compass,
  Headphones,
  Landmark,
  Lock,
  Mic,
  PenLine,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import type { Translations } from '../data/i18n';
import { CEFR_ORDER } from '../data/placementTest';
import type {
  AssessmentSkill,
  BusinessDifficultyBand,
  BusinessLevelFilter,
  BusinessSubFilter,
  CefrLevel,
  CurriculumScope,
  LessonUnit,
  PersonalizedStudyPlan,
  PlacementResult,
  StudyPlanTask,
  TrackType,
  UiLang,
} from '../types';
import { MethodBanner } from './MethodGuide';
import { StudyPlanView } from './StudyPlanView';

function getDifficultyBand(level: CefrLevel): BusinessDifficultyBand {
  if (level === 'A1' || level === 'A2') return 'A1-A2';
  if (level === 'B1' || level === 'B2') return 'B1-B2';
  return 'C1-C2';
}

const CEFR_LEVEL_ORDER: Record<CefrLevel, number> = {
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

const SKILL_KEYS: AssessmentSkill[] = ['reading', 'listening', 'writing', 'speaking'];
const SKILL_ICONS: Record<AssessmentSkill, typeof BookOpen> = {
  reading: BookOpen,
  listening: Headphones,
  writing: PenLine,
  speaking: Mic,
};

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

interface DashboardProps {
  t: Translations;
  uiLang: UiLang;
  units: LessonUnit[];
  curriculumScope: CurriculumScope;
  onSelectCurriculumScope: (scope: CurriculumScope) => void;
  businessFilter: BusinessSubFilter;
  onSelectBusinessFilter: (filter: BusinessSubFilter) => void;
  businessLevelFilter: BusinessLevelFilter;
  onSelectBusinessLevelFilter: (filter: BusinessLevelFilter) => void;
  selectedLevel: CefrLevel;
  onSelectLevel: (level: CefrLevel) => void;
  selectedTrack: TrackType;
  onSelectTrack: (track: TrackType) => void;
  searchQuery: string;
  onClearSearch: () => void;
  onOpenUnit: (unit: LessonUnit) => void;
  onOpenPlacementTest: () => void;
  onStartRecommended: (level: CefrLevel, track: TrackType) => void;
  placementResult: PlacementResult | null | undefined;
  assessmentHistory: PlacementResult[];
  listenCounts: Record<string, number>;
  completedUnits: string[];
  getActivatedCountForUnit: (unitId: string, words: string[]) => number;
  studyPlan: PersonalizedStudyPlan | null | undefined;
  onSaveStudyPlan: (plan: PersonalizedStudyPlan) => void;
  onToggleStudyPlanTask: (dayNumber: number, taskId: string) => void;
  onStartPlanTask: (task: StudyPlanTask) => void;
}

export function Dashboard({
  t,
  uiLang,
  units,
  curriculumScope,
  onSelectCurriculumScope,
  businessFilter,
  onSelectBusinessFilter,
  businessLevelFilter,
  onSelectBusinessLevelFilter,
  selectedLevel,
  onSelectLevel,
  selectedTrack,
  onSelectTrack,
  searchQuery,
  onClearSearch,
  onOpenUnit,
  onOpenPlacementTest,
  onStartRecommended,
  placementResult,
  assessmentHistory,
  listenCounts,
  completedUnits,
  getActivatedCountForUnit,
  studyPlan,
  onSaveStudyPlan,
  onToggleStudyPlanTask,
  onStartPlanTask,
}: DashboardProps) {
  const [methodExpanded, setMethodExpanded] = useState(true);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [pendingExploreLevel, setPendingExploreLevel] = useState<CefrLevel | null>(null);

  const currentLevel: CefrLevel = placementResult?.targetCefrLevel ?? 'A1';
  const planTotalTasks = studyPlan
    ? studyPlan.days.reduce((sum, day) => sum + day.tasks.length, 0)
    : 0;
  const planCompletedTasks = studyPlan
    ? studyPlan.days.reduce(
        (sum, day) => sum + day.tasks.filter((task) => task.completed).length,
        0,
      )
    : 0;

  const bankingUnitsCount = units.filter((u) => u.domain === 'banking').length;
  const businessGeneralCount = units.filter((u) => u.domain === 'business').length;

  const activeBusinessPool =
    businessFilter === 'banking'
      ? units.filter((unit) => unit.domain === 'banking')
      : units.filter((unit) => unit.domain === 'business');

  const sortedBusinessPool = [...activeBusinessPool].sort(
    (a, b) =>
      CEFR_LEVEL_ORDER[a.level] - CEFR_LEVEL_ORDER[b.level] ||
      a.unitNumber.localeCompare(b.unitNumber),
  );

  const businessBandCounts: Record<BusinessLevelFilter, number> = {
    all: sortedBusinessPool.length,
    'A1-A2': sortedBusinessPool.filter((u) => getDifficultyBand(u.level) === 'A1-A2')
      .length,
    'B1-B2': sortedBusinessPool.filter((u) => getDifficultyBand(u.level) === 'B1-B2')
      .length,
    'C1-C2': sortedBusinessPool.filter((u) => getDifficultyBand(u.level) === 'C1-C2')
      .length,
  };

  const filteredUnits =
    curriculumScope === 'business'
      ? businessLevelFilter === 'all'
        ? sortedBusinessPool
        : sortedBusinessPool.filter(
            (unit) => getDifficultyBand(unit.level) === businessLevelFilter,
          )
      : units.filter(
          (unit) =>
            unit.domain !== 'banking' &&
            !unit.id.startsWith('biz-a1-') &&
            unit.level === selectedLevel &&
            unit.track === selectedTrack,
        );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8 pb-20">
      {/* Calm Academic Hero + Placement Diagnostic Card */}
      <section className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-semibold tracking-wider text-[#4A7C59] uppercase">
            {t.dashboard.heroEyebrow}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
            {t.dashboard.heroTitle}
          </h1>
          <p className="text-base leading-relaxed text-slate-600 max-w-2xl">
            {t.dashboard.heroSubtitle}
          </p>
        </div>

        {/* 4-Skill CEFR Placement Card */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200/90 bg-white p-5 space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-800">
                {t.placement.bannerEyebrow}
              </p>
              <h2 className="text-sm font-bold text-slate-900 leading-snug">
                {placementResult
                  ? `${t.placement.lastResultPrefix}: ${placementResult.recommendedLevel} · ${
                      placementResult.recommendedTrack === 'continuation'
                        ? t.placement.trackContinuationName
                        : t.placement.trackCoreName
                    }`
                  : t.placement.bannerTitle}
              </h2>
            </div>
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B365D]/8 text-[#1B365D] shrink-0">
              <Award className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
          </div>

          {placementResult ? (
            <div className="space-y-2.5">
              {/* Compact 4-Skill Summary Strip */}
              <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                {SKILL_KEYS.map((skillKey) => {
                  const Icon = SKILL_ICONS[skillKey];
                  const skillResult = placementResult.skills[skillKey];
                  const prev = placementResult.previousSkills?.[skillKey];
                  const improved =
                    prev && CEFR_ORDER[skillResult.level] > CEFR_ORDER[prev];
                  const isWeakest = placementResult.weakestSkill === skillKey;
                  return (
                    <div
                      key={skillKey}
                      className={`rounded-lg border px-2.5 py-1.5 ${
                        isWeakest
                          ? 'border-amber-200 bg-amber-50/70'
                          : 'border-slate-200/80 bg-[#F8F7F2]/80'
                      }`}
                    >
                      <div className="flex items-center gap-1 text-[10px] font-medium text-slate-500">
                        <Icon className="h-3 w-3 text-[#1B365D]" aria-hidden="true" />
                        <span className="truncate">
                          {t.placement.sectionShortLabels[skillKey]}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center justify-between gap-1">
                        <span className="font-mono-tabular text-xs font-bold text-slate-900">
                          {skillResult.level}
                        </span>
                        {improved && (
                          <TrendingUp
                            className="h-3 w-3 text-[#4A7C59]"
                            aria-label={`${t.placement.previousLevelPrefix} ${prev}`}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-xs leading-relaxed text-slate-600">
                {t.placement.focusOnPrefix}{' '}
                <span className="font-semibold text-amber-800">
                  {t.placement.sectionShortLabels[placementResult.weakestSkill]}
                </span>{' '}
                · {uiLang === 'ar' ? placementResult.focusAreaAr : placementResult.focusAreaEn}
              </p>

              {assessmentHistory.length > 1 && (
                <p className="text-[11px] font-medium text-slate-500 tabular-nums">
                  {t.placement.attemptLabel} #{assessmentHistory.length} ({placementResult.recommendedLevel}) ·{' '}
                  {t.placement.attemptPreviousBadge}: {assessmentHistory[1].recommendedLevel}
                </p>
              )}
            </div>
          ) : (
            <p className="text-xs leading-relaxed text-slate-600">
              {t.placement.bannerSubtitle}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              type="button"
              onClick={onOpenPlacementTest}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#152a49] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
              <span>
                {placementResult
                  ? t.placement.retakeTestBtn
                  : t.placement.startTestBtn}
              </span>
            </button>

            {placementResult && (
              <button
                type="button"
                onClick={() =>
                  onStartRecommended(
                    placementResult.targetCefrLevel,
                    placementResult.recommendedTrack,
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8F7F2] px-3.5 py-2 text-xs font-semibold text-[#1B365D] hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>
                  {t.placement.startAtPrefix} {placementResult.recommendedLevel}
                </span>
                <ArrowRight
                  className={`h-3.5 w-3.5 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Collapsible Method Overview Banner */}
      <MethodBanner
        t={t}
        isExpanded={methodExpanded}
        onToggle={() => setMethodExpanded((v) => !v)}
      />

      {/* Curriculum Scope Switcher (General CEFR vs Business & Banking) */}
      <section className="space-y-4 border-b border-slate-200/80 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            className="inline-flex flex-wrap items-center rounded-xl border border-slate-200 bg-white p-1"
            role="group"
            aria-label="Curriculum track selector"
          >
            <button
              type="button"
              onClick={() => {
                onClearSearch();
                onSelectCurriculumScope('general');
              }}
              aria-pressed={curriculumScope === 'general'}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                curriculumScope === 'general'
                  ? 'bg-[#1B365D] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.dashboard.scopeGeneral}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClearSearch();
                onSelectCurriculumScope('business');
              }}
              aria-pressed={curriculumScope === 'business'}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  curriculumScope === 'business'
                    ? 'bg-[#1B365D] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.dashboard.scopeBusiness}</span>
                <span
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    curriculumScope === 'business'
                      ? 'bg-white/15 text-amber-200'
                      : 'bg-[#EDF4EE] text-[#4A7C59]'
                  }`}
                >
                  {t.dashboard.allLevelsBadge}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearSearch();
                  onSelectCurriculumScope('plan');
                }}
                aria-pressed={curriculumScope === 'plan'}
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  curriculumScope === 'plan'
                    ? 'bg-[#1B365D] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.dashboard.scopeStudyPlan}</span>
                {studyPlan && planTotalTasks > 0 && (
                  <span
                    className={`font-mono-tabular rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                      curriculumScope === 'plan'
                        ? 'bg-white/15 text-amber-200'
                        : 'bg-[#EDF4EE] text-[#4A7C59]'
                    }`}
                  >
                    {planCompletedTasks}/{planTotalTasks}
                  </span>
                )}
              </button>
            </div>

          {curriculumScope === 'business' && (
            <div
              className="inline-flex flex-wrap items-center rounded-xl border border-slate-200 bg-[#F8F7F2] p-1"
              role="group"
              aria-label="Business English department filter"
            >
              <button
                type="button"
                onClick={() => {
                  onClearSearch();
                  onSelectBusinessFilter('banking');
                }}
                aria-pressed={businessFilter === 'banking'}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  businessFilter === 'banking'
                    ? 'bg-[#1B365D] text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white hover:text-slate-900'
                }`}
              >
                <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.dashboard.businessSubBanking}</span>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    businessFilter === 'banking' ? 'text-amber-300' : 'text-slate-500'
                  }`}
                >
                  ({bankingUnitsCount})
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearSearch();
                  onSelectBusinessFilter('business');
                }}
                aria-pressed={businessFilter === 'business'}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  businessFilter === 'business'
                    ? 'bg-[#1B365D] text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white hover:text-slate-900'
                }`}
              >
                <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.dashboard.businessSubGeneral}</span>
                <span
                  className={`font-mono-tabular text-[11px] ${
                    businessFilter === 'business' ? 'text-amber-300' : 'text-slate-500'
                  }`}
                >
                  ({businessGeneralCount})
                </span>
              </button>
            </div>
          )}
        </div>

        {curriculumScope === 'general' ? (
          <>
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500">
                  {t.dashboard.selectLevel}
                </span>
                <p className="text-xs text-slate-600">
                  {t.levels[selectedLevel].description}
                </p>
              </div>

              {/* Book / Track Toggle */}
              <div
                className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1 self-start shrink-0"
                role="group"
                aria-label="Curriculum track"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClearSearch();
                    onSelectTrack('core');
                  }}
                  aria-pressed={selectedTrack === 'core'}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedTrack === 'core'
                      ? 'bg-[#1B365D] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.dashboard.trackCore}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearSearch();
                    onSelectTrack('continuation');
                  }}
                  aria-pressed={selectedTrack === 'continuation'}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedTrack === 'continuation'
                      ? 'bg-[#1B365D] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t.dashboard.trackContinuation}
                </button>
              </div>
            </div>

            {/* 6-Level CEFR Grid with Guided Soft-Unlock Badges */}
            <div
              className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6"
              role="group"
              aria-label={t.dashboard.selectLevel}
            >
              {LEVELS.map((level) => {
                const isActive = selectedLevel === level;
                const isCurrentLevel = currentLevel === level;
                const isSoftLocked =
                  CEFR_LEVEL_ORDER[level] > CEFR_LEVEL_ORDER[currentLevel];

                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => {
                      onClearSearch();
                      if (isSoftLocked && selectedLevel !== level) {
                        setPendingExploreLevel(level);
                        return;
                      }
                      onSelectLevel(level);
                    }}
                    aria-pressed={isActive}
                    className={`flex flex-col items-start rounded-xl px-3.5 py-2.5 text-start transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#1B365D] text-white'
                        : isSoftLocked
                        ? 'border border-slate-200/80 bg-[#F8F7F2]/75 text-slate-600 hover:border-slate-300 hover:bg-white hover:text-slate-800'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1.5">
                      <span className="font-mono-tabular text-sm font-bold">
                        {level}
                      </span>

                      {isCurrentLevel ? (
                        <span
                          className={`text-[10px] font-semibold whitespace-nowrap ${
                            isActive ? 'text-amber-300' : 'text-[#4A7C59]'
                          }`}
                        >
                          {t.dashboard.currentLevelBadge}
                        </span>
                      ) : isSoftLocked ? (
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-medium whitespace-nowrap ${
                            isActive ? 'text-amber-200' : 'text-slate-400'
                          }`}
                        >
                          <Lock className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
                          <span>{t.dashboard.recommendedNextBadge}</span>
                        </span>
                      ) : null}
                    </div>
                    <span
                      className={`mt-0.5 text-[11px] font-medium truncate w-full ${
                        isActive
                          ? 'text-slate-200'
                          : isSoftLocked
                          ? 'text-slate-400'
                          : 'text-slate-500'
                      }`}
                    >
                      {t.levels[level].subtitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : curriculumScope === 'business' ? (
          <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200/80 bg-white p-4">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B365D]/8 text-[#1B365D] shrink-0">
                  {businessFilter === 'banking' ? (
                    <Landmark className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Briefcase className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-slate-900">
                      {businessFilter === 'banking'
                        ? t.dashboard.bankingDeptTitle
                        : t.dashboard.businessDeptTitle}
                    </h2>
                    <span className="inline-flex items-center rounded-md bg-[#EDF4EE] px-2 py-0.5 text-[11px] font-semibold text-[#4A7C59]">
                      {t.dashboard.allLevelsBadge}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {businessFilter === 'banking'
                      ? t.dashboard.bankingDeptSubtitle
                      : t.dashboard.businessDeptSubtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Clean Difficulty Level Filter Bar inside Business & Banking */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Business and Banking difficulty filter"
            >
              {(
                [
                  { id: 'all', label: t.dashboard.levelFilterAll },
                  { id: 'A1-A2', label: t.dashboard.levelFilterFoundation },
                  { id: 'B1-B2', label: t.dashboard.levelFilterProfessional },
                  { id: 'C1-C2', label: t.dashboard.levelFilterExecutive },
                ] as const
              ).map((opt) => {
                const isActive = businessLevelFilter === opt.id;
                const count = businessBandCounts[opt.id];
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectBusinessLevelFilter(opt.id)}
                    aria-pressed={isActive}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#1B365D] text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span
                      className={`font-mono-tabular text-[11px] ${
                        isActive ? 'text-amber-300' : 'text-slate-400'
                      }`}
                    >
                      ({count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}
      </section>

      {/* Unit List Cards OR Personalized Study Plan */}
      {curriculumScope === 'plan' ? (
        <StudyPlanView
          t={t}
          uiLang={uiLang}
          units={units}
          studyPlan={studyPlan}
          placementResult={placementResult}
          onSavePlan={onSaveStudyPlan}
          onToggleTask={onToggleStudyPlanTask}
          onStartTask={onStartPlanTask}
          onOpenPlacementTest={onOpenPlacementTest}
        />
      ) : filteredUnits.length === 0 ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <h3 className="font-display text-xl font-semibold text-slate-900">
            {t.dashboard.noUnitsTitle}
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {t.dashboard.noUnitsDesc}
          </p>
          <button
            type="button"
            onClick={() => {
              onClearSearch();
              onSelectCurriculumScope('general');
              onSelectLevel(currentLevel);
              onSelectTrack('core');
            }}
            className="mt-2 inline-flex items-center justify-center rounded-lg bg-[#1B365D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#152a49] transition-colors cursor-pointer"
          >
            {t.dashboard.showAllLevels}
          </button>
        </section>
      ) : (
        <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredUnits.map((unit) => {
            const listens = listenCounts[unit.id] ?? 0;
            const activated = getActivatedCountForUnit(
              unit.id,
              unit.vocabulary.map((v) => v.word),
            );
            const isCompleted = completedUnits.includes(unit.id);
            const hasStarted = listens > 0 || activated > 0;
            const topicText = uiLang === 'ar' ? unit.topicAr : unit.topicEn;
            const grammarText = uiLang === 'ar' ? unit.grammarFocusAr : unit.grammarFocusEn;
            const showFallbackArt = !unit.imageUrl || failedImages[unit.id];
            const band = getDifficultyBand(unit.level);
            const bandLabel =
              band === 'A1-A2'
                ? t.dashboard.bandLabelA1A2
                : band === 'B1-B2'
                ? t.dashboard.bandLabelB1B2
                : t.dashboard.bandLabelC1C2;
            const bandBadgeStyle =
              band === 'A1-A2'
                ? 'border-[#4A7C59]/25 bg-[#EDF4EE] text-[#4A7C59]'
                : band === 'B1-B2'
                ? 'border-[#1B365D]/20 bg-[#1B365D]/8 text-[#1B365D]'
                : 'border-amber-200 bg-amber-50 text-amber-900';
            const isLevelUp =
              curriculumScope === 'business' &&
              CEFR_LEVEL_ORDER[unit.level] > CEFR_LEVEL_ORDER[currentLevel];

            return (
              <article
                key={unit.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-colors hover:border-slate-300"
              >
                {/* Unit Visual Plate */}
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-slate-100 bg-[#F8F7F2]">
                  {showFallbackArt ? (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#F8F7F2] to-[#EAE7DC] text-slate-400">
                      <BookOpen className="h-8 w-8 text-[#1B365D]/40" aria-hidden="true" />
                    </div>
                  ) : (
                    <img
                      src={unit.imageUrl}
                      alt={unit.title}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [unit.id]: true }))
                      }
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  )}
                </div>

                {/* Card Content */}
                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2.5">
                    {/* Colored Difficulty Badge + Topic Kicker */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                      <div className="flex flex-wrap items-center gap-1.5 font-medium">
                        {unit.domain === 'banking' && (
                          <Landmark
                            className="h-3.5 w-3.5 text-[#1B365D] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="font-mono-tabular font-semibold text-[#1B365D]">
                          {t.dashboard.unitLabel} {unit.unitNumber}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${bandBadgeStyle}`}
                        >
                          {bandLabel}
                        </span>
                        {isLevelUp && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 whitespace-nowrap">
                            <TrendingUp className="h-3 w-3" aria-hidden="true" />
                            <span>{t.dashboard.levelUpBadge}</span>
                          </span>
                        )}
                      </div>
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#4A7C59]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.dashboard.completedLabel}</span>
                        </span>
                      )}
                    </div>

                    <p className="text-xs font-semibold text-amber-800">{topicText}</p>

                    {/* English Unit Title (Always LTR) */}
                    <h3
                      dir="ltr"
                      className="font-english-display text-xl font-semibold text-slate-900 leading-snug text-start"
                    >
                      {unit.title}
                    </h3>

                    {/* Grammar Focus */}
                    <p className="text-sm text-slate-600 leading-relaxed">
                      <span className="font-medium text-slate-700">
                        {t.dashboard.grammarFocus}:{' '}
                      </span>
                      {grammarText}
                    </p>
                  </div>

                  {/* Progress & CTA */}
                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                      <span>
                        {listens}/5 {t.dashboard.listensCount} · {activated}/{unit.vocabulary.length}{' '}
                        {t.dashboard.activatedCount}
                      </span>
                      <span>
                        {unit.estimatedMinutes} {t.dashboard.minRead}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpenUnit(unit)}
                      className={`w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        isCompleted
                          ? 'border border-slate-200 bg-[#F8F7F2] text-slate-800 hover:bg-slate-100'
                          : 'bg-[#1B365D] text-white hover:bg-[#152a49]'
                      }`}
                    >
                      <span>
                        {isCompleted
                          ? t.dashboard.reviewUnit
                          : hasStarted
                          ? t.dashboard.continueUnit
                          : t.dashboard.startUnit}
                      </span>
                      <ArrowRight
                        className={`h-4 w-4 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Guided Level Unlocking Confirmation Modal */}
      {pendingExploreLevel && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="unlock-modal-title"
          onClick={() => setPendingExploreLevel(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-800 border border-amber-200 shrink-0">
                  <Compass className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3
                    id="unlock-modal-title"
                    className="text-base font-bold text-slate-900"
                  >
                    {t.dashboard.unlockModalTitlePrefix} {pendingExploreLevel}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {t.levels[pendingExploreLevel].subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingExploreLevel(null)}
                aria-label={t.dashboard.unlockModalCancel}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed text-slate-700">
              {uiLang === 'ar'
                ? `مستواك الحالي هو ${currentLevel}. ننصحك بإكمال وحدات ${currentLevel} أولاً، أو يمكنك تصفح ${pendingExploreLevel} للاطلاع.`
                : `Your current level is ${currentLevel}. We recommend completing ${currentLevel} first, or you can explore ${pendingExploreLevel} to preview it.`}
            </p>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  onSelectLevel(currentLevel);
                  setPendingExploreLevel(null);
                }}
                className="inline-flex items-center justify-center rounded-xl bg-[#1B365D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#152a49] transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.dashboard.unlockModalStayBtnPrefix} {currentLevel}
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectLevel(pendingExploreLevel);
                  setPendingExploreLevel(null);
                }}
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-[#F8F7F2] px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap cursor-pointer"
              >
                {t.dashboard.unlockModalExploreBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
