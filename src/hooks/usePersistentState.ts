import { useEffect, useState } from 'react';
import type {
  LearningProgressState,
  LessonTab,
  PersonalizedStudyPlan,
  PlacementResult,
  UiLang,
} from '../types';
import { computeStudyStreak, getLocalDateKey } from '../utils/studyPlanGenerator';

const STORAGE_KEY = 'read_to_speak_state_v1';

const DEFAULT_STATE: LearningProgressState = {
  uiLang: 'en',
  listenCounts: {},
  vocabChecks: {},
  completedUnits: [],
  aiPracticedUnits: [],
  visitedTabs: {},
  placementResult: null,
  assessmentHistory: [],
  onboardingSkipped: false,
  preferredSpeechRate: null,
  studyPlan: null,
};

function isValidPlacementResult(item: unknown): item is PlacementResult {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Partial<PlacementResult>;
  return Boolean(
    candidate.version === 2 &&
      candidate.skills &&
      candidate.skills.reading &&
      candidate.skills.listening &&
      candidate.skills.writing &&
      candidate.skills.speaking,
  );
}

function loadState(): LearningProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    const validSpeechRate =
      typeof parsed.preferredSpeechRate === 'number' &&
      Number.isFinite(parsed.preferredSpeechRate) &&
      parsed.preferredSpeechRate >= 0.5 &&
      parsed.preferredSpeechRate <= 1.5
        ? parsed.preferredSpeechRate
        : null;

    const validSingle = isValidPlacementResult(parsed.placementResult)
      ? parsed.placementResult
      : null;

    const rawHistory = Array.isArray(parsed.assessmentHistory)
      ? parsed.assessmentHistory.filter(isValidPlacementResult)
      : [];

    const assessmentHistory =
      rawHistory.length > 0
        ? rawHistory
        : validSingle
        ? [validSingle]
        : [];

    const latestResult = assessmentHistory[0] ?? validSingle ?? null;

    const rawPlan = parsed.studyPlan as Partial<PersonalizedStudyPlan> | null | undefined;
    const validStudyPlan: PersonalizedStudyPlan | null =
      rawPlan &&
      typeof rawPlan === 'object' &&
      Array.isArray(rawPlan.days) &&
      rawPlan.days.length > 0
        ? {
            id: typeof rawPlan.id === 'string' ? rawPlan.id : 'plan_saved',
            createdAt:
              typeof rawPlan.createdAt === 'string'
                ? rawPlan.createdAt
                : new Date().toISOString(),
            dailyMinutes:
              rawPlan.dailyMinutes === 15 ||
              rawPlan.dailyMinutes === 30 ||
              rawPlan.dailyMinutes === 45
                ? rawPlan.dailyMinutes
                : 30,
            goal:
              rawPlan.goal === 'general' ||
              rawPlan.goal === 'business' ||
              rawPlan.goal === 'banking' ||
              rawPlan.goal === 'risk'
                ? rawPlan.goal
                : 'general',
            daysPerWeek:
              rawPlan.daysPerWeek === 3 ||
              rawPlan.daysPerWeek === 5 ||
              rawPlan.daysPerWeek === 7
                ? rawPlan.daysPerWeek
                : 5,
            cefrLevel: rawPlan.cefrLevel ?? 'A1',
            weakestSkill: rawPlan.weakestSkill ?? 'speaking',
            days: rawPlan.days,
            activeDates: Array.isArray(rawPlan.activeDates) ? rawPlan.activeDates : [],
            lastActivityDate:
              typeof rawPlan.lastActivityDate === 'string' ? rawPlan.lastActivityDate : null,
            streakDays: computeStudyStreak(
              Array.isArray(rawPlan.activeDates) ? rawPlan.activeDates : [],
            ),
          }
        : null;

    return {
      uiLang: parsed.uiLang === 'ar' ? 'ar' : 'en',
      listenCounts: parsed.listenCounts && typeof parsed.listenCounts === 'object' ? parsed.listenCounts : {},
      vocabChecks: parsed.vocabChecks && typeof parsed.vocabChecks === 'object' ? parsed.vocabChecks : {},
      completedUnits: Array.isArray(parsed.completedUnits) ? parsed.completedUnits : [],
      aiPracticedUnits: Array.isArray(parsed.aiPracticedUnits) ? parsed.aiPracticedUnits : [],
      visitedTabs: parsed.visitedTabs && typeof parsed.visitedTabs === 'object' ? parsed.visitedTabs : {},
      placementResult: latestResult,
      assessmentHistory,
      onboardingSkipped: Boolean(parsed.onboardingSkipped),
      preferredSpeechRate: validSpeechRate,
      studyPlan: validStudyPlan,
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function useLearningProgress() {
  const [state, setState] = useState<LearningProgressState>(loadState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.dir = state.uiLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = state.uiLang;
  }, [state.uiLang]);

  const setUiLang = (uiLang: UiLang) => {
    setState((prev) => ({ ...prev, uiLang }));
  };

  const incrementListenCount = (unitId: string) => {
    setState((prev) => {
      const current = prev.listenCounts[unitId] ?? 0;
      const next = current >= 5 ? 5 : current + 1;
      return {
        ...prev,
        listenCounts: { ...prev.listenCounts, [unitId]: next },
      };
    });
  };

  const setListenCount = (unitId: string, count: number) => {
    const clamped = Math.max(0, Math.min(5, count));
    setState((prev) => ({
      ...prev,
      listenCounts: { ...prev.listenCounts, [unitId]: clamped },
    }));
  };

  const getWordChecks = (unitId: string, word: string): boolean[] => {
    const key = `${unitId}::${word.toLowerCase()}`;
    const existing = state.vocabChecks[key];
    if (Array.isArray(existing) && existing.length === 5) {
      return existing;
    }
    return [false, false, false, false, false];
  };

  const toggleWordCheck = (unitId: string, word: string, index: number) => {
    const key = `${unitId}::${word.toLowerCase()}`;
    setState((prev) => {
      const current = prev.vocabChecks[key]?.length === 5
        ? [...prev.vocabChecks[key]]
        : [false, false, false, false, false];
      current[index] = !current[index];
      return {
        ...prev,
        vocabChecks: { ...prev.vocabChecks, [key]: current },
      };
    });
  };

  const logWordUseFromAi = (unitId: string, words: string[]) => {
    if (words.length === 0) return;
    setState((prev) => {
      const updatedChecks = { ...prev.vocabChecks };
      for (const word of words) {
        const key = `${unitId}::${word.toLowerCase()}`;
        const current = updatedChecks[key]?.length === 5
          ? [...updatedChecks[key]]
          : [false, false, false, false, false];
        const firstUnchecked = current.findIndex((checked) => !checked);
        if (firstUnchecked !== -1) {
          current[firstUnchecked] = true;
          updatedChecks[key] = current;
        }
      }
      return {
        ...prev,
        vocabChecks: updatedChecks,
      };
    });
  };

  const toggleUnitCompleted = (unitId: string) => {
    setState((prev) => {
      const exists = prev.completedUnits.includes(unitId);
      const completedUnits = exists
        ? prev.completedUnits.filter((id) => id !== unitId)
        : [...prev.completedUnits, unitId];
      return { ...prev, completedUnits };
    });
  };

  const markAiPracticed = (unitId: string) => {
    setState((prev) => {
      if (prev.aiPracticedUnits.includes(unitId)) return prev;
      return {
        ...prev,
        aiPracticedUnits: [...prev.aiPracticedUnits, unitId],
      };
    });
  };

  const markTabVisited = (unitId: string, tab: LessonTab) => {
    setState((prev) => {
      const existing = prev.visitedTabs[unitId] ?? [];
      if (existing.includes(tab)) return prev;
      return {
        ...prev,
        visitedTabs: {
          ...prev.visitedTabs,
          [unitId]: [...existing, tab],
        },
      };
    });
  };

  const savePlacementResult = (placementResult: PlacementResult) => {
    setState((prev) => {
      const prior = prev.assessmentHistory[0] ?? prev.placementResult;
      const previousSkills =
        prior && prior.version === 2 && prior.skills
          ? {
              reading: prior.skills.reading.level,
              listening: prior.skills.listening.level,
              writing: prior.skills.writing.level,
              speaking: prior.skills.speaking.level,
            }
          : placementResult.previousSkills ?? null;

      const entry: PlacementResult = {
        ...placementResult,
        id: placementResult.id ?? `assess_${Date.now()}`,
        previousSkills,
      };

      const assessmentHistory = [entry, ...prev.assessmentHistory];

      return {
        ...prev,
        placementResult: entry,
        assessmentHistory,
        onboardingSkipped: true,
      };
    });
  };

  const skipOnboarding = () => {
    setState((prev) => ({
      ...prev,
      onboardingSkipped: true,
    }));
  };

  const clearPlacementResult = () => {
    setState((prev) => ({
      ...prev,
      placementResult: null,
    }));
  };

  const setPreferredSpeechRate = (preferredSpeechRate: number | null) => {
    setState((prev) => ({
      ...prev,
      preferredSpeechRate,
    }));
  };

  const saveStudyPlan = (studyPlan: PersonalizedStudyPlan) => {
    setState((prev) => ({
      ...prev,
      studyPlan,
    }));
  };

  const toggleStudyPlanTask = (dayNumber: number, taskId: string) => {
    setState((prev) => {
      const currentPlan = prev.studyPlan;
      if (!currentPlan) return prev;

      let toggledToDone = false;
      const updatedDays = currentPlan.days.map((day) => {
        if (day.dayNumber !== dayNumber) return day;
        return {
          ...day,
          tasks: day.tasks.map((task) => {
            if (task.id !== taskId) return task;
            toggledToDone = !task.completed;
            return { ...task, completed: !task.completed };
          }),
        };
      });

      const todayKey = getLocalDateKey();
      const anyTaskCompletedTodayOrEver = updatedDays.some((d) =>
        d.tasks.some((t) => t.completed),
      );
      let nextActiveDates = [...currentPlan.activeDates];
      if (toggledToDone && !nextActiveDates.includes(todayKey)) {
        nextActiveDates.push(todayKey);
      } else if (!toggledToDone && !anyTaskCompletedTodayOrEver) {
        nextActiveDates = nextActiveDates.filter((d) => d !== todayKey);
      }

      const nextStreak = computeStudyStreak(nextActiveDates);

      return {
        ...prev,
        studyPlan: {
          ...currentPlan,
          days: updatedDays,
          activeDates: nextActiveDates,
          lastActivityDate: toggledToDone ? todayKey : currentPlan.lastActivityDate,
          streakDays: nextStreak,
        },
      };
    });
  };

  const getActivatedCountForUnit = (unitId: string, words: string[]): number => {
    return words.filter((word) => {
      const checks = getWordChecks(unitId, word);
      return checks.every(Boolean);
    }).length;
  };

  const totalActivatedWords = Object.values(state.vocabChecks).filter(
    (checks) => Array.isArray(checks) && checks.length === 5 && checks.every(Boolean),
  ).length;

  return {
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
    clearPlacementResult,
    setPreferredSpeechRate,
    saveStudyPlan,
    toggleStudyPlanTask,
    getActivatedCountForUnit,
    totalActivatedWords,
  };
}
