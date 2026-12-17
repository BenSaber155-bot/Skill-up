import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarCheck,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import type { Translations } from '../data/i18n';
import type {
  AssessmentSkill,
  CefrLevel,
  LessonUnit,
  PersonalizedStudyPlan,
  PlacementResult,
  StudyPlanDailyTime,
  StudyPlanDaysPerWeek,
  StudyPlanGoal,
  StudyPlanPhase,
  StudyPlanTask,
  UiLang,
} from '../types';
import { generatePersonalizedStudyPlan } from '../utils/studyPlanGenerator';

interface StudyPlanViewProps {
  t: Translations;
  uiLang: UiLang;
  units: LessonUnit[];
  studyPlan: PersonalizedStudyPlan | null | undefined;
  placementResult: PlacementResult | null | undefined;
  onSavePlan: (plan: PersonalizedStudyPlan) => void;
  onToggleTask: (dayNumber: number, taskId: string) => void;
  onStartTask: (task: StudyPlanTask) => void;
  onOpenPlacementTest: () => void;
}

const DAILY_TIME_OPTIONS: Array<{ value: StudyPlanDailyTime; key: 'time15' | 'time30' | 'time45' }> = [
  { value: 15, key: 'time15' },
  { value: 30, key: 'time30' },
  { value: 45, key: 'time45' },
];

const GOAL_OPTIONS: Array<{
  value: StudyPlanGoal;
  key: 'goalGeneral' | 'goalBusiness' | 'goalBanking' | 'goalRisk';
}> = [
  { value: 'general', key: 'goalGeneral' },
  { value: 'business', key: 'goalBusiness' },
  { value: 'banking', key: 'goalBanking' },
  { value: 'risk', key: 'goalRisk' },
];

const DAYS_OPTIONS: Array<{ value: StudyPlanDaysPerWeek; key: 'days3' | 'days5' | 'days7' }> = [
  { value: 3, key: 'days3' },
  { value: 5, key: 'days5' },
  { value: 7, key: 'days7' },
];

const PHASE_STYLES: Record<StudyPlanPhase, string> = {
  input: 'border-[#1B365D]/20 bg-[#1B365D]/8 text-[#1B365D]',
  vocabulary: 'border-[#4A7C59]/25 bg-[#EDF4EE] text-[#4A7C59]',
  output: 'border-amber-200 bg-amber-50 text-amber-900',
  review: 'border-slate-300 bg-slate-100 text-slate-800',
};

export function StudyPlanView({
  t,
  uiLang,
  units,
  studyPlan,
  placementResult,
  onSavePlan,
  onToggleTask,
  onStartTask,
  onOpenPlacementTest,
}: StudyPlanViewProps) {
  const latestCefr: CefrLevel = placementResult?.targetCefrLevel ?? 'A1';
  const latestWeakest: AssessmentSkill = placementResult?.weakestSkill ?? 'speaking';

  const [dailyMinutes, setDailyMinutes] = useState<StudyPlanDailyTime>(
    studyPlan?.dailyMinutes ?? 30,
  );
  const [goal, setGoal] = useState<StudyPlanGoal>(studyPlan?.goal ?? 'general');
  const [daysPerWeek, setDaysPerWeek] = useState<StudyPlanDaysPerWeek>(
    studyPlan?.daysPerWeek ?? 5,
  );

  useEffect(() => {
    if (studyPlan) {
      setDailyMinutes(studyPlan.dailyMinutes);
      setGoal(studyPlan.goal);
      setDaysPerWeek(studyPlan.daysPerWeek);
    }
  }, [studyPlan?.id]);

  const handleGenerate = () => {
    const generated = generatePersonalizedStudyPlan({
      units,
      dailyMinutes,
      goal,
      daysPerWeek,
      cefrLevel: latestCefr,
      weakestSkill: latestWeakest,
      previousPlan: studyPlan,
    });
    onSavePlan(generated);
  };

  const totalTasksCount = studyPlan
    ? studyPlan.days.reduce((sum, day) => sum + day.tasks.length, 0)
    : 0;
  const completedTasksCount = studyPlan
    ? studyPlan.days.reduce(
        (sum, day) => sum + day.tasks.filter((task) => task.completed).length,
        0,
      )
    : 0;
  const progressPercent =
    totalTasksCount > 0 ? Math.round((completedTasksCount / totalTasksCount) * 100) : 0;

  const isPlanOutdated = Boolean(
    studyPlan &&
      (studyPlan.cefrLevel !== latestCefr || studyPlan.weakestSkill !== latestWeakest),
  );

  const streakDays = studyPlan?.streakDays ?? 0;
  const streakUnit =
    streakDays === 1 ? t.studyPlan.streakUnitSingular : t.studyPlan.streakUnitPlural;

  return (
    <div className="space-y-6">
      {/* Quick Setup Card */}
      <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#4A7C59]">
              {t.studyPlan.eyebrow}
            </p>
            <h2 className="font-display text-2xl font-semibold text-slate-900">
              {t.studyPlan.title}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              {t.studyPlan.subtitle}
            </p>
          </div>

          {/* Synced 4-Skill Profile Strip */}
          <div className="rounded-xl border border-slate-200/80 bg-[#F8F7F2] px-4 py-3 space-y-2 lg:min-w-[290px]">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
              <Award className="h-4 w-4 text-[#1B365D] shrink-0" aria-hidden="true" />
              <span>{t.studyPlan.detectedProfileTitle}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">{t.studyPlan.detectedLevelLabel}:</span>
                <span className="font-mono-tabular rounded-md bg-[#1B365D] px-2 py-0.5 font-bold text-white">
                  {latestCefr}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500">{t.studyPlan.detectedWeakestLabel}:</span>
                <span className="rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 font-semibold text-amber-900">
                  {t.placement.sectionShortLabels[latestWeakest]}
                </span>
              </div>
            </div>
            {!placementResult && (
              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] text-slate-600">
                <span>{t.studyPlan.noAssessmentHint}</span>
                <button
                  type="button"
                  onClick={onOpenPlacementTest}
                  className="font-semibold text-[#1B365D] underline underline-offset-2 hover:text-[#152a49] cursor-pointer"
                >
                  {t.studyPlan.takeAssessmentLink}
                </button>
              </div>
            )}
          </div>
        </div>

        {isPlanOutdated && (
          <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-2.5 text-xs font-medium text-amber-900">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>{t.studyPlan.outdatedNotice}</span>
          </div>
        )}

        {/* 3 Clean Setup Inputs */}
        <div className="grid gap-5 border-t border-slate-100 pt-5 lg:grid-cols-12">
          {/* Input 1: Daily Time */}
          <div className="lg:col-span-3 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Clock className="h-3.5 w-3.5 text-[#1B365D]" aria-hidden="true" />
              <span>{t.studyPlan.dailyTimeLabel}</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t.studyPlan.dailyTimeLabel}>
              {DAILY_TIME_OPTIONS.map((opt) => {
                const active = dailyMinutes === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDailyMinutes(opt.value)}
                    aria-pressed={active}
                    className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#1B365D] text-white'
                        : 'border border-slate-200 bg-[#F8F7F2] text-slate-700 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    {t.studyPlan[opt.key]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Input 2: Primary Goal */}
          <div className="lg:col-span-6 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <Target className="h-3.5 w-3.5 text-[#1B365D]" aria-hidden="true" />
              <span>{t.studyPlan.goalLabel}</span>
            </label>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label={t.studyPlan.goalLabel}>
              {GOAL_OPTIONS.map((opt) => {
                const active = goal === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setGoal(opt.value)}
                    aria-pressed={active}
                    className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors text-center cursor-pointer ${
                      active
                        ? 'bg-[#1B365D] text-white'
                        : 'border border-slate-200 bg-[#F8F7F2] text-slate-700 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    {t.studyPlan[opt.key]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Input 3: Study Days per Week */}
          <div className="lg:col-span-3 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
              <CalendarCheck className="h-3.5 w-3.5 text-[#1B365D]" aria-hidden="true" />
              <span>{t.studyPlan.daysPerWeekLabel}</span>
            </label>
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label={t.studyPlan.daysPerWeekLabel}>
              {DAYS_OPTIONS.map((opt) => {
                const active = daysPerWeek === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDaysPerWeek(opt.value)}
                    aria-pressed={active}
                    className={`rounded-lg px-2 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#1B365D] text-white'
                        : 'border border-slate-200 bg-[#F8F7F2] text-slate-700 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    {t.studyPlan[opt.key]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Generate / Regenerate CTA */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={handleGenerate}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1B365D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#152a49] transition-colors cursor-pointer"
          >
            {studyPlan ? (
              <RefreshCw className="h-4 w-4 text-amber-300" aria-hidden="true" />
            ) : (
              <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
            )}
            <span>
              {studyPlan ? t.studyPlan.regenerateBtn : t.studyPlan.generateBtn}
            </span>
          </button>

          {studyPlan && (
            <span className="text-xs text-slate-500 tabular-nums">
              {studyPlan.cefrLevel} · {t.studyPlan[
                GOAL_OPTIONS.find((g) => g.value === studyPlan.goal)?.key ?? 'goalGeneral'
              ]}{' '}
              · {studyPlan.dailyMinutes} {t.studyPlan.minShort}
            </span>
          )}
        </div>
      </section>

      {/* Weekly Progress & Streak Summary Strip OR Empty Callout */}
      {!studyPlan ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white/75 p-10 text-center space-y-2.5">
          <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#1B365D]/8 text-[#1B365D]">
            <CalendarCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="font-display text-xl font-semibold text-slate-900">
            {t.studyPlan.emptyTitle}
          </h3>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            {t.studyPlan.emptySubtitle}
          </p>
        </section>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-12">
            {/* Weekly Progress Bar */}
            <div className="sm:col-span-8 rounded-2xl border border-slate-200/90 bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900">
                  {t.studyPlan.weeklyProgressTitle}
                </h3>
                <div className="flex items-center gap-2 font-mono-tabular text-xs font-semibold text-slate-700">
                  <span>
                    {completedTasksCount} / {totalTasksCount} {t.studyPlan.tasksCompletedLabel}
                  </span>
                  <span className="rounded-md bg-[#EDF4EE] px-2 py-0.5 text-[#4A7C59]">
                    {progressPercent}%
                  </span>
                </div>
              </div>
              <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100"
                role="progressbar"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-[#4A7C59] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Streak Counter */}
            <div className="sm:col-span-4 rounded-2xl border border-slate-200/90 bg-white p-5 flex items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-500">
                  {t.studyPlan.streakLabel}
                </p>
                <p className="font-mono-tabular text-xl font-bold text-slate-900">
                  {streakDays} {streakUnit}{' '}
                  <span className="text-sm font-semibold text-slate-600">
                    {t.studyPlan.streakInARow}
                  </span>
                </p>
              </div>
              <span
                className={`inline-flex h-11 w-11 items-center justify-center rounded-xl shrink-0 ${
                  streakDays > 0
                    ? 'bg-amber-50 text-amber-600 border border-amber-200'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                <Flame className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          </section>

          {/* Day-by-Day Weekly Checklist */}
          <section className="space-y-4">
            {studyPlan.days.map((day) => {
              const dayCompletedCount = day.tasks.filter((tk) => tk.completed).length;
              const isDayDone =
                day.tasks.length > 0 && dayCompletedCount === day.tasks.length;
              const dayLabel = uiLang === 'ar' ? day.labelAr : day.labelEn;
              const dayFocus = uiLang === 'ar' ? day.focusAr : day.focusEn;

              return (
                <article
                  key={day.dayNumber}
                  className={`rounded-2xl border bg-white p-5 space-y-4 transition-colors ${
                    isDayDone ? 'border-[#4A7C59]/40 bg-[#EDF4EE]/20' : 'border-slate-200/90'
                  }`}
                >
                  {/* Day Header */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-3.5">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-tabular rounded-lg bg-[#1B365D] px-2.5 py-1 text-xs font-bold text-white">
                          {dayLabel}
                        </span>
                        <span className="font-mono-tabular rounded-md border border-slate-200 bg-[#F8F7F2] px-2 py-0.5 text-[11px] font-bold text-slate-700">
                          {day.unitLevel}
                        </span>
                        <span
                          dir="ltr"
                          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-900"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-[#1B365D]" aria-hidden="true" />
                          <span>{day.unitTitle}</span>
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">{dayFocus}</p>
                    </div>

                    <div className="flex items-center gap-2.5 self-start sm:self-center">
                      {isDayDone && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#EDF4EE] px-2.5 py-1 text-xs font-semibold text-[#4A7C59]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.studyPlan.completedDayBadge}</span>
                        </span>
                      )}
                      <span className="font-mono-tabular text-xs font-medium text-slate-500 whitespace-nowrap">
                        {dayCompletedCount}/{day.tasks.length} · {day.totalMinutes}{' '}
                        {t.studyPlan.minShort}
                      </span>
                    </div>
                  </div>

                  {/* Tasks List */}
                  <div className="space-y-2.5">
                    {day.tasks.map((task) => {
                      const taskTitle = uiLang === 'ar' ? task.titleAr : task.titleEn;
                      const taskDetail = uiLang === 'ar' ? task.detailAr : task.detailEn;
                      const phaseLabel = t.studyPlan.phaseLabels[task.phase];

                      return (
                        <div
                          key={task.id}
                          className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-xl border p-3.5 transition-colors ${
                            task.completed
                              ? 'border-[#4A7C59]/30 bg-[#EDF4EE]/45'
                              : 'border-slate-200/80 bg-[#F8F7F2]/60 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={task.completed}
                              aria-label={taskTitle}
                              onClick={() => onToggleTask(day.dayNumber, task.id)}
                              className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors cursor-pointer ${
                                task.completed
                                  ? 'border-[#4A7C59] bg-[#4A7C59] text-white'
                                  : 'border-slate-300 bg-white hover:border-[#1B365D]'
                              }`}
                            >
                              {task.completed && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                            </button>

                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-semibold ${PHASE_STYLES[task.phase]}`}
                                >
                                  {phaseLabel}
                                </span>
                                {task.isWeakestSkillFocus && (
                                  <span className="inline-flex items-center rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">
                                    {t.studyPlan.weakestFocusBadge}
                                  </span>
                                )}
                                <span className="font-mono-tabular text-[11px] font-medium text-slate-500">
                                  {task.minutes} {t.studyPlan.minShort}
                                </span>
                              </div>

                              <h4
                                className={`text-sm font-semibold ${
                                  task.completed ? 'line-through text-slate-500' : 'text-slate-900'
                                }`}
                              >
                                {taskTitle}
                              </h4>
                              <p className="text-xs leading-relaxed text-slate-600">
                                {taskDetail}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => onStartTask(task)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#1B365D] hover:bg-[#1B365D] hover:text-white hover:border-[#1B365D] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                          >
                            <span>{t.studyPlan.startNowBtn}</span>
                            <ArrowRight
                              className={`h-3.5 w-3.5 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                              aria-hidden="true"
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </section>
        </>
      )}
    </div>
  );
}
