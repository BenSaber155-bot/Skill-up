import type {
  AssessmentSkill,
  CefrLevel,
  LessonUnit,
  PersonalizedStudyPlan,
  StudyPlanDailyTime,
  StudyPlanDay,
  StudyPlanDaysPerWeek,
  StudyPlanGoal,
  StudyPlanTask,
} from '../types';

const LEVEL_RANK: Record<CefrLevel, number> = {
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function computeStudyStreak(activeDates: string[], today = new Date()): number {
  if (!activeDates.length) return 0;
  const set = new Set(activeDates);
  const todayKey = getLocalDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayKey = getLocalDateKey(yesterday);

  // Anchor streak at today if active today, otherwise at yesterday if still alive
  const initialCursor = set.has(todayKey)
    ? new Date(today)
    : set.has(yesterdayKey)
    ? yesterday
    : null;

  if (!initialCursor) return 0;

  let cursor: Date = initialCursor;
  let streak = 0;
  while (set.has(getLocalDateKey(cursor))) {
    streak += 1;
    const prev = new Date(cursor);
    prev.setDate(cursor.getDate() - 1);
    cursor = prev;
  }
  return streak;
}

function selectUnitsForGoal(
  allUnits: LessonUnit[],
  goal: StudyPlanGoal,
  cefrLevel: CefrLevel,
  countNeeded: number,
): LessonUnit[] {
  const userRank = LEVEL_RANK[cefrLevel];

  let pool: LessonUnit[];
  if (goal === 'banking') {
    pool = allUnits.filter((u) => u.domain === 'banking');
  } else if (goal === 'risk') {
    const riskPriorityIds = [
      'banking-04', // Compliance, Risk & KYC / AML
      'banking-05', // Treasury, FX & Investment Banking
      'banking-02', // Credit & Lending / Underwriting
      'banking-06', // Banking Operations, Audit & Digital Banking
      'c1-core-02', // Supply-chain fragility & resilience
      'c1-cont-13', // Cognitive Bias & Decision-Making
      'banking-03', // Corporate Banking & Covenants
      'banking-a1-01', // Everyday bank teller essentials (for A1/A2 starters)
    ];
    const rankMap = new Map(riskPriorityIds.map((id, i) => [id, i]));
    pool = allUnits
      .filter((u) => rankMap.has(u.id))
      .sort((a, b) => {
        const aDist = Math.abs(LEVEL_RANK[a.level] - userRank);
        const bDist = Math.abs(LEVEL_RANK[b.level] - userRank);
        // For A1/A2 learners, keep A1 banking starter first, then risk priority
        if (userRank <= 2 && (a.level === 'A1' || b.level === 'A1')) {
          return LEVEL_RANK[a.level] - LEVEL_RANK[b.level];
        }
        return (rankMap.get(a.id) ?? 99) - (rankMap.get(b.id) ?? 99) || aDist - bDist;
      });
  } else if (goal === 'business') {
    const biz = allUnits.filter((u) => u.domain === 'business');
    const bankExtras = allUnits.filter((u) => u.domain === 'banking');
    pool = [...biz, ...bankExtras];
  } else {
    pool = allUnits.filter(
      (u) => u.domain !== 'banking' && !u.id.startsWith('biz-a1-'),
    );
  }

  if (goal !== 'risk') {
    pool = [...pool].sort((a, b) => {
      const aDiff = Math.abs(LEVEL_RANK[a.level] - userRank);
      const bDiff = Math.abs(LEVEL_RANK[b.level] - userRank);
      if (aDiff !== bDiff) return aDiff - bDiff;
      // Prefer exact or slightly higher over lower, Core before Continuation
      const aOrder = LEVEL_RANK[a.level] >= userRank ? 0 : 1;
      const bOrder = LEVEL_RANK[b.level] >= userRank ? 0 : 1;
      if (aOrder !== bOrder) return aOrder - bOrder;
      return a.unitNumber.localeCompare(b.unitNumber);
    });
  }

  if (pool.length === 0) return allUnits.slice(0, countNeeded);

  const chosen: LessonUnit[] = [];
  for (let i = 0; i < countNeeded; i++) {
    chosen.push(pool[i % pool.length]);
  }
  return chosen;
}

function getMinuteSplit(
  dailyMinutes: StudyPlanDailyTime,
  weakestSkill: AssessmentSkill,
): { input: number; vocab: number; output: number } {
  // Allocate extra time specifically to the learner's weakest skill
  if (dailyMinutes === 15) {
    if (weakestSkill === 'listening' || weakestSkill === 'reading') {
      return { input: 7, vocab: 4, output: 4 };
    }
    return { input: 4, vocab: 4, output: 7 };
  }
  if (dailyMinutes === 30) {
    if (weakestSkill === 'listening' || weakestSkill === 'reading') {
      return { input: 14, vocab: 7, output: 9 };
    }
    return { input: 9, vocab: 7, output: 14 };
  }
  // 45+ mins
  if (weakestSkill === 'listening' || weakestSkill === 'reading') {
    return { input: 20, vocab: 10, output: 15 };
  }
  return { input: 14, vocab: 11, output: 20 };
}

function buildOutputTask(
  dayNumber: number,
  unit: LessonUnit,
  weakestSkill: AssessmentSkill,
  minutes: number,
): StudyPlanTask {
  if (weakestSkill === 'speaking') {
    return {
      id: `d${dayNumber}-output`,
      phase: 'output',
      titleEn: 'Speaking Roleplay with AI Study Partner',
      titleAr: 'تدريب التحدث مع الشريك الذكي',
      detailEn: `Priority focus on Speaking: record 2–3 spoken answers for "${unit.title}" using target words.`,
      detailAr: `تركيز أولوي على التحدث: سجّل ٢ إلى ٣ إجابات صوتية لوحدة "${unit.topicAr}" مع تقييم فوري.`,
      minutes,
      completed: false,
      isWeakestSkillFocus: true,
      actionType: 'unit',
      unitId: unit.id,
      targetTab: 'speaking',
      openAiPartner: true,
    };
  }
  if (weakestSkill === 'writing') {
    return {
      id: `d${dayNumber}-output`,
      phase: 'output',
      titleEn: 'Short Writing Prompt in AI Study Partner',
      titleAr: 'كتابة إجابة قصيرة ومراجعتها مع الشريك الذكي',
      detailEn: `Priority focus on Writing: type 2–4 full English sentences for "${unit.title}" to sharpen grammar & tone.`,
      detailAr: `تركيز أولوي على الكتابة: اكتب ٢ إلى ٤ جمل إنجليزية في الشريك الذكي لضبط القواعد والأسلوب.`,
      minutes,
      completed: false,
      isWeakestSkillFocus: true,
      actionType: 'unit',
      unitId: unit.id,
      targetTab: 'speaking',
      openAiPartner: true,
    };
  }
  if (weakestSkill === 'listening') {
    return {
      id: `d${dayNumber}-output`,
      phase: 'output',
      titleEn: 'Echo & Spoken Recall from Audio',
      titleAr: 'الترديد الصوتي واسترجاع الجمل شفهياً',
      detailEn: `Speak 1–2 prompts aloud in AI Partner after shadowing the passage audio at 0.8x–1.0x.`,
      detailAr: `أجب شفهياً عن سؤال واحد أو اثنين في الشريك الذكي بعد ترديد المقطع الصوتي.`,
      minutes,
      completed: false,
      isWeakestSkillFocus: false,
      actionType: 'unit',
      unitId: unit.id,
      targetTab: 'speaking',
      openAiPartner: true,
    };
  }
  // reading weakest
  return {
    id: `d${dayNumber}-output`,
    phase: 'output',
    titleEn: 'Summarize Key Ideas in AI Partner',
    titleAr: 'تلخيص أفكار النص مع الشريك الذكي',
    detailEn: `Summarize the main idea of "${unit.title}" in 2 own sentences to lock in reading comprehension.`,
    detailAr: `لخّص الفكرة الرئيسة لدرس "${unit.topicAr}" في جملتين من إنشائك لتثبيت الفهم القرائي.`,
    minutes,
    completed: false,
    isWeakestSkillFocus: false,
    actionType: 'unit',
    unitId: unit.id,
    targetTab: 'speaking',
    openAiPartner: true,
  };
}

export interface GenerateStudyPlanInput {
  units: LessonUnit[];
  dailyMinutes: StudyPlanDailyTime;
  goal: StudyPlanGoal;
  daysPerWeek: StudyPlanDaysPerWeek;
  cefrLevel: CefrLevel;
  weakestSkill: AssessmentSkill;
  previousPlan?: PersonalizedStudyPlan | null;
}

export function generatePersonalizedStudyPlan({
  units,
  dailyMinutes,
  goal,
  daysPerWeek,
  cefrLevel,
  weakestSkill,
  previousPlan,
}: GenerateStudyPlanInput): PersonalizedStudyPlan {
  const studyDaysCount = daysPerWeek;
  const chosenUnits = selectUnitsForGoal(units, goal, cefrLevel, studyDaysCount);
  const split = getMinuteSplit(dailyMinutes, weakestSkill);
  const vocabTarget = dailyMinutes === 15 ? 5 : dailyMinutes === 30 ? 6 : 8;
  const paceHint = cefrLevel === 'A1' || cefrLevel === 'A2' || weakestSkill === 'listening' ? '0.8x' : '1.0x';

  const days: StudyPlanDay[] = chosenUnits.map((unit, idx) => {
    const dayNumber = idx + 1;
    const isReviewDay = dayNumber === studyDaysCount;

    if (isReviewDay) {
      const reviewInputMin = Math.max(5, Math.round(dailyMinutes * 0.35));
      const reviewCheckMin = Math.max(5, Math.round(dailyMinutes * 0.3));
      const assessmentMin = Math.max(5, dailyMinutes - reviewInputMin - reviewCheckMin);

      return {
        dayNumber,
        labelEn: `Day ${dayNumber} · Weekly Review`,
        labelAr: `اليوم ${dayNumber} · المراجعة الأسبوعية`,
        focusEn: 'Consolidate vocabulary & measure 4-Skill growth',
        focusAr: 'تثبيت المفردات وقياس تطوّر المهارات الأربع',
        unitId: chosenUnits[0].id,
        unitTitle: chosenUnits[0].title,
        unitLevel: chosenUnits[0].level,
        totalMinutes: dailyMinutes,
        tasks: [
          {
            id: `d${dayNumber}-input`,
            phase: 'input',
            titleEn: `Re-listen & Shadow at ${paceHint}`,
            titleAr: `إعادة الاستماع والتظليل بسرعة ${paceHint}`,
            detailEn: `Replay "${chosenUnits[0].title}" with Word Highlighting on to verify natural rhythm.`,
            detailAr: `أعد الاستماع لوحدة "${chosenUnits[0].topicAr}" مع تظليل الكلمات لتثبيت النطق والإيقاع.`,
            minutes: reviewInputMin,
            completed: false,
            isWeakestSkillFocus: weakestSkill === 'listening' || weakestSkill === 'reading',
            actionType: 'unit',
            unitId: chosenUnits[0].id,
            targetTab: 'vocabulary',
          },
          {
            id: `d${dayNumber}-vocab`,
            phase: 'vocabulary',
            titleEn: 'Weekly Word Tracking Check-in',
            titleAr: 'مراجعة جدول تتبع الكلمات الأسبوعي',
            detailEn: `Review your ${vocabTarget}+ tracked words and speak one fresh sentence per incomplete word.`,
            detailAr: `راجع كلماتك المفعّلة وأضف جملة جديدة لكل كلمة لم تكمل ٥ استخدامات بعد.`,
            minutes: reviewCheckMin,
            completed: false,
            actionType: 'unit',
            unitId: chosenUnits[0].id,
            targetTab: 'tracking',
          },
          {
            id: `d${dayNumber}-review`,
            phase: 'review',
            titleEn: 'Weekly Mini-Review / 4-Skills Assessment',
            titleAr: 'مراجعة ختامية أو إعادة تقييم المهارات الأربع',
            detailEn:
              'Retake the 4-Skills Assessment (or test one weak-skill prompt) to track CEFR gains across your history.',
            detailAr:
              'أعِد اختبار المهارات الأربع لمقارنة تقدّمك في القراءة والاستماع والكتابة والتحدث عبر السجل.',
            minutes: assessmentMin,
            completed: false,
            isWeakestSkillFocus: true,
            actionType: 'placement',
          },
        ],
      };
    }

    const inputIsPriority = weakestSkill === 'reading' || weakestSkill === 'listening';
    const wordCap = Math.min(unit.vocabulary.length, vocabTarget);

    const tasks: StudyPlanTask[] = [
      {
        id: `d${dayNumber}-input`,
        phase: 'input',
        titleEn:
          weakestSkill === 'listening'
            ? `Audio Immersion (${paceHint}) + Word Highlighting`
            : weakestSkill === 'reading'
            ? `Close Reading + Audio (${paceHint})`
            : `Read Passage + Listen at ${paceHint}`,
        titleAr:
          weakestSkill === 'listening'
            ? `استماع مركّز (${paceHint}) + تظليل الكلمات`
            : weakestSkill === 'reading'
            ? `قراءة عميقة + استماع (${paceHint})`
            : `قراءة النص + الاستماع بسرعة ${paceHint}`,
        detailEn:
          weakestSkill === 'listening'
            ? `Priority focus on Listening: listen 3 times at ${paceHint} while following highlighted words in "${unit.title}".`
            : weakestSkill === 'reading'
            ? `Priority focus on Reading: read "${unit.title}" carefully, inspect highlighted words, then shadow the audio.`
            : `Read "${unit.title}" and play passage audio at ${paceHint} with Word Highlighting enabled.`,
        detailAr:
          weakestSkill === 'listening'
            ? `تركيز أولوي على الاستماع: استمع ٣ مرات بسرعة ${paceHint} مع متابعة الكلمات المظللة.`
            : weakestSkill === 'reading'
            ? `تركيز أولوي على القراءة: اقرأ النص بتأنٍ وافتح معاني الكلمات المظللة ثم استمع للنطق.`
            : `اقرأ نص "${unit.topicAr}" واستمع للتسجيل بسرعة ${paceHint} مع تفعيل تظليل الكلمات.`,
        minutes: split.input,
        completed: false,
        isWeakestSkillFocus: inputIsPriority,
        actionType: 'unit',
        unitId: unit.id,
        targetTab: 'vocabulary',
      },
      {
        id: `d${dayNumber}-vocab`,
        phase: 'vocabulary',
        titleEn: `Track ${wordCap} Target Words`,
        titleAr: `تفعيل وتتبع ${wordCap} كلمات مستهدفة`,
        detailEn: `Study meanings & check off ${wordCap} target words inside the Word Tracking table.`,
        detailAr: `ادرس معاني ${wordCap} كلمات جديدة وضع علامة على استخداماتك في جدول تتبع الكلمات.`,
        minutes: split.vocab,
        completed: false,
        actionType: 'unit',
        unitId: unit.id,
        targetTab: 'tracking',
      },
      buildOutputTask(dayNumber, unit, weakestSkill, split.output),
    ];

    return {
      dayNumber,
      labelEn: `Day ${dayNumber}`,
      labelAr: `اليوم ${dayNumber}`,
      focusEn: unit.topicEn,
      focusAr: unit.topicAr,
      unitId: unit.id,
      unitTitle: unit.title,
      unitLevel: unit.level,
      totalMinutes: dailyMinutes,
      tasks,
    };
  });

  const activeDates = previousPlan?.activeDates ?? [];
  const streakDays = computeStudyStreak(activeDates);

  return {
    id: `plan_${Date.now()}`,
    createdAt: new Date().toISOString(),
    dailyMinutes,
    goal,
    daysPerWeek,
    cefrLevel,
    weakestSkill,
    days,
    streakDays,
    lastActivityDate: previousPlan?.lastActivityDate ?? null,
    activeDates,
  };
}
