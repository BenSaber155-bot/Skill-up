import type {
  AssessmentSkill,
  CefrLevel,
  ListeningAssessmentQuestion,
  PlacementLevel,
  ReadingAssessmentQuestion,
  SkillAssessmentResult,
  SpeakingAssessmentPrompt,
  TrackType,
  WritingAssessmentPrompt,
} from '../types';

export const PLACEMENT_BANDS: PlacementLevel[] = [
  'A0/A1',
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
  'C2',
];

export const CEFR_ORDER: Record<PlacementLevel, number> = {
  'A0/A1': 0,
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

export function rankToPlacementLevel(rank: number): PlacementLevel {
  const clamped = Math.max(0, Math.min(6, Math.round(rank)));
  return PLACEMENT_BANDS[clamped];
}

export function placementToCefrLevel(level: PlacementLevel): CefrLevel {
  return level === 'A0/A1' ? 'A1' : level;
}

export const LISTENING_MAX_REPLAYS = 3;

// ==========================================
// SECTION 1: READING & USE OF ENGLISH (8 Questions, A0/A1 -> C2)
// ==========================================
export const READING_QUESTIONS: ReadingAssessmentQuestion[] = [
  {
    id: 'r01',
    band: 'A0/A1',
    skillTagEn: 'Present Simple & Essentials',
    skillTagAr: 'المضارع البسيط والأساسيات',
    prompt: 'Every morning, my father ___ tea before he goes to work.',
    options: ['drink', 'drinks', 'drinking', 'to drink'],
    correctIndex: 1,
    explanationEn: 'Add "-s" to regular verbs with singular third-person subjects like "my father" in the present simple.',
    explanationAr: 'نضيف حرف "s" للفعل في المضارع البسيط مع المفرد الغائب مثل "my father".',
  },
  {
    id: 'r02',
    band: 'A1',
    skillTagEn: 'Short Passage · Everyday Schedule',
    skillTagAr: 'فهم نص قصير · الروتين اليومي',
    passage:
      'Layla works in a neighborhood library. She arrives at 8:30 a.m., turns on the lights, and arranges new books on the front table before visitors walk in at nine.',
    prompt: 'What does Layla do first after arriving at the library?',
    options: [
      'She reads a book with visitors.',
      'She turns on the lights and arranges new books.',
      'She closes the library at nine o’clock.',
      'She leaves the front table empty.',
    ],
    correctIndex: 1,
    explanationEn: 'The passage states she arrives at 8:30, turns on the lights, and arranges new books before visitors arrive at nine.',
    explanationAr: 'يذكر النص أنها تصل الساعة 8:30 ثم تشغّل الإضاءة وترتب الكتب الجديدة قبل دخول الزوار.',
  },
  {
    id: 'r03',
    band: 'A2',
    skillTagEn: 'Past Simple & Future Plans',
    skillTagAr: 'الماضي البسيط والخطط',
    prompt: 'Last Friday, we ___ to the train station early, so we did not miss the morning train.',
    options: ['go', 'went', 'gone', 'going'],
    correctIndex: 1,
    explanationEn: '"Last Friday" marks a finished past event, so we use the irregular past tense "went".',
    explanationAr: 'عبارة "Last Friday" تشير إلى حدث منتهٍ في الماضي، فنستخدم الصيغة الماضية "went".',
  },
  {
    id: 'r04',
    band: 'B1',
    skillTagEn: 'Natural Collocations',
    skillTagAr: 'المتلازمات الطبيعية',
    prompt: 'I realized I had ___ a serious mistake in the schedule as soon as the meeting ended.',
    options: ['done', 'made', 'took', 'worked'],
    correctIndex: 1,
    explanationEn: 'In natural English, "mistake" collocates with "make" ("made a mistake"), never "do".',
    explanationAr: 'في الإنجليزية الطبيعية نستخدم "make" مع كلمة "mistake" فنقول "made a mistake" وليس "do".',
  },
  {
    id: 'r05',
    band: 'B1',
    skillTagEn: 'Reading Comprehension · Learning Strategy',
    skillTagAr: 'فهم المقروء · استراتيجية التعلم',
    passage:
      'Many learners memorize long lists of isolated words, yet they still hesitate in conversation. When words are heard repeatedly inside calm, meaningful sentences, the brain stores both grammar and natural rhythm together.',
    prompt: 'According to the passage, why does reading and listening in sentences help speaking?',
    options: [
      'It replaces the need to learn any new vocabulary.',
      'It helps the brain store grammar and natural rhythm together with meaning.',
      'It forces learners to memorize five hundred nouns every week.',
      'It works only if learners speak before listening.',
    ],
    correctIndex: 1,
    explanationEn: 'The passage explains that hearing words inside meaningful sentences lets the brain store grammar and natural rhythm together.',
    explanationAr: 'يوضح النص أن سماع الكلمات داخل جمل ذات معنى يساعد الدماغ على تخزين القواعد والإيقاع الطبيعي معاً.',
  },
  {
    id: 'r06',
    band: 'B2',
    skillTagEn: 'Mixed Conditionals',
    skillTagAr: 'الجمل الشرطية المختلطة',
    prompt: 'Had the project team reviewed the data earlier, they ___ facing this costly delay today.',
    options: [
      'would not be',
      'will not be',
      'would not have been',
      'are not',
    ],
    correctIndex: 0,
    explanationEn: 'This mixed conditional pairs a past unreal condition ("Had the team reviewed...") with a present result ("would not be facing... today").',
    explanationAr: 'هذا الشرط المختلط يربط بين شرط غير متحقق في الماضي ونتيجته المستمرة الآن ("today").',
  },
  {
    id: 'r07',
    band: 'C1',
    skillTagEn: 'Negative Inversion & Academic Register',
    skillTagAr: 'القلب النحوي والأسلوب الأكاديمي',
    prompt: 'Seldom ___ such composed restraint during a tense policy negotiation.',
    options: [
      'have observers witnessed',
      'observers have witnessed',
      'did observers witnessed',
      'witnessed observers',
    ],
    correctIndex: 0,
    explanationEn: 'Initial restrictive adverbs like "Seldom" require subject-auxiliary inversion: "Seldom have observers witnessed".',
    explanationAr: 'الظروف الدالة على الندرة في بداية الجملة مثل "Seldom" تستوجب تقديم الفعل المساعد على الفاعل.',
  },
  {
    id: 'r08',
    band: 'C2',
    skillTagEn: 'Subtext, Irony & Rhetorical Precision',
    skillTagAr: 'البلاغة والقراءة ما بين السطور',
    passage:
      'In praising the committee’s "tireless devotion to procedural perfection," the critic delivered a verdict sharper than any open rebuke, noting that months of polished formatting had yielded not a single practical reform.',
    prompt: 'How did the critic actually judge the committee?',
    options: [
      'With genuine admiration for their rapid practical results.',
      'With veiled irony, suggesting obsession with procedure replaced meaningful action.',
      'With total indifference to both formatting and policy.',
      'With appreciation for resolving the issue ahead of schedule.',
    ],
    correctIndex: 1,
    explanationEn: 'The scare quotes and contrast between "polished formatting" and "not a single practical reform" reveal biting irony.',
    explanationAr: 'تشير علامات التنصيص والتناقض مع غياب الإصلاح الفعلي إلى سخرية بليغة تنتقد الانشغال بالشكليات.',
  },
];

// ==========================================
// SECTION 2: LISTENING (5 Progressive Audio Questions, A1 -> C1/C2)
// Note: audioScript stays hidden from learner during assessment!
// ==========================================
export const LISTENING_QUESTIONS: ListeningAssessmentQuestion[] = [
  {
    id: 'l01',
    band: 'A1',
    skillTagEn: 'Everyday Announcements',
    skillTagAr: 'المعلومات اليومية الواضحة',
    audioScript:
      'Good morning. Today the small café next to the park opens at nine o’clock instead of eight, because the baker is bringing fresh warm bread from the market.',
    prompt: 'Why does the café open at nine o’clock today?',
    options: [
      'Because the park is closed all morning.',
      'Because the baker is bringing fresh bread from the market.',
      'Because nobody works there on Tuesdays.',
      'Because coffee machines are broken.',
    ],
    correctIndex: 1,
    explanationEn: 'The speaker clearly says the café opens at nine because the baker is bringing fresh warm bread from the market.',
    explanationAr: 'يذكر المتحدث أن المقهى يفتح الساعة التاسعة لأن الخباز يحضر خبزاً طازجاً من السوق.',
  },
  {
    id: 'l02',
    band: 'A2',
    skillTagEn: 'Plans & Weekend Details',
    skillTagAr: 'تفاصيل الخطط والمواعيد',
    audioScript:
      'Hi Sami, it’s Kareem. I checked the weather for Saturday morning and heavy rain is expected until noon. Let’s visit the history museum at ten first, and then walk by the river in the afternoon when the sky clears.',
    prompt: 'What does Kareem suggest doing first on Saturday?',
    options: [
      'Walking by the river at ten o’clock.',
      'Canceling their Saturday plans completely.',
      'Visiting the history museum in the morning.',
      'Meeting at noon at the train station.',
    ],
    correctIndex: 2,
    explanationEn: 'Because of morning rain, Kareem suggests visiting the history museum at ten first and walking by the river in the afternoon.',
    explanationAr: 'بسبب المطر الصباحي، يقترح كريم زيارة متحف التاريخ أولاً في الصباح ثم المشي بجانب النهر بعد الظهر.',
  },
  {
    id: 'l03',
    band: 'B1',
    skillTagEn: 'Work & Study Habits',
    skillTagAr: 'فهم المحادثات والتجارب',
    audioScript:
      'When I started studying English, I tried to read difficult novels right away and felt discouraged after two pages. Everything changed when a friend advised me to read short essays aloud for fifteen minutes a day and write down five useful expressions in a notebook.',
    prompt: 'What helped the speaker feel more confident learning English?',
    options: [
      'Reading longer novels faster every evening.',
      'Reading short essays aloud daily and noting five useful expressions.',
      'Stopping reading altogether and only watching films.',
      'Memorizing an entire dictionary before speaking.',
    ],
    correctIndex: 1,
    explanationEn: 'The speaker improved by switching to short essays read aloud for 15 minutes daily and recording five useful expressions.',
    explanationAr: 'تحسن المتحدث عندما انتقل لقراءة مقالات قصيرة بصوت عالٍ يومياً وتدوين خمس عبارات مفيدة.',
  },
  {
    id: 'l04',
    band: 'B2',
    skillTagEn: 'Opinion & Cause-Effect',
    skillTagAr: 'فهم الآراء والأسباب',
    audioScript:
      'Remote work gives employees welcome flexibility, yet teams often underestimate how much informal trust is built during brief, unplanned hallway conversations. Without intentional check-ins, misunderstandings can linger quietly for weeks.',
    prompt: 'What concern does the speaker raise about remote work?',
    options: [
      'Employees dislike having flexible schedules.',
      'Brief, unplanned moments that build trust happen less naturally, so misunderstandings can persist.',
      'Office buildings are too noisy for quiet focus.',
      'Technology makes video calls completely impossible.',
    ],
    correctIndex: 1,
    explanationEn: 'The speaker notes that missing casual hallway conversations can weaken informal trust and allow misunderstandings to linger.',
    explanationAr: 'يشير المتحدث إلى أن غياب الأحاديث العفوية قد يقلل الثقة التلقائية ويُبقي سوء الفهم عالقاً دون حل.',
  },
  {
    id: 'l05',
    band: 'C1',
    skillTagEn: 'Nuanced Argument & Tone',
    skillTagAr: 'التحليل الدقيق والنبرة',
    audioScript:
      'While public metrics often reward rapid, visible output, lasting innovation almost always depends on unhurried periods of quiet reflection—moments that look unproductive on a weekly spreadsheet, yet prevent teams from scaling flawed assumptions.',
    prompt: 'What is the speaker’s main argument about quiet reflection?',
    options: [
      'It is incompatible with any form of workplace innovation.',
      'Though it looks unproductive on short-term metrics, it prevents costly strategic errors.',
      'Weekly spreadsheets are the best measure of creative thinking.',
      'Teams should prioritize speed over accuracy in every project.',
    ],
    correctIndex: 1,
    explanationEn: 'The speaker argues that unhurried reflection may look unproductive on weekly metrics, yet protects teams from scaling flawed assumptions.',
    explanationAr: 'يرى المتحدث أن التأمل الهادئ قد يبدو غير منتج في التقارير الأسبوعية، لكنه يحمي الفرق من تعميم افتراضات خاطئة.',
  },
];

// ==========================================
// SECTION 3: WRITING PROMPTS (2 Prompts)
// ==========================================
export const WRITING_PROMPTS: WritingAssessmentPrompt[] = [
  {
    id: 'w01',
    tier: 'everyday',
    titleEn: 'Task 1 · Everyday Routine & Background',
    titleAr: 'المهمة ١ · الروتين اليومي والتعريف بالنفس',
    promptEn:
      'Introduce yourself briefly and describe a typical morning or a memorable recent day (write 2–5 sentences in English).',
    guidanceEn:
      'Write naturally at your own pace—simple clear sentences are great for beginners, or add richer details and time connectors if you feel comfortable.',
    guidanceAr:
      'اكتب بطبيعية وفق مستواك: تكفي جمل بسيطة وواضحة للمبتدئين، أو أضف تفاصيل وروابط زمنية أدق إذا أردت.',
    placeholderEn: 'Example: My name is ... Every morning I usually ...',
  },
  {
    id: 'w02',
    tier: 'opinion',
    titleEn: 'Task 2 · Opinion & Reasoning',
    titleAr: 'المهمة ٢ · التعبير عن الرأي والتعليل',
    promptEn:
      'Do you think reading slowly and calmly helps people learn better than scrolling quick posts online? Explain your view with at least one reason or example (2–5 sentences).',
    guidanceEn:
      'Aim to express a clear stance and support it with "because", "for example", or contrasting ideas ("however", "while").',
    guidanceAr:
      'عبّر عن موقف واضح وادعمه بسبب أو مثال باستخدام روابط مثل "because" أو "for example" أو "however".',
    placeholderEn: 'In my view, calm reading ... because ...',
  },
];

// ==========================================
// SECTION 4: SPEAKING PROMPTS (2 Prompts)
// ==========================================
export const SPEAKING_PROMPTS: SpeakingAssessmentPrompt[] = [
  {
    id: 's01',
    tier: 'everyday',
    titleEn: 'Prompt 1 · Personal Habit or Learning Goal',
    titleAr: 'السؤال ١ · عادة يومية أو هدف شخصي',
    promptEn:
      'Tell us about a daily habit you enjoy or one English goal you are working toward this month.',
    guidanceEn:
      'Click the microphone and speak for 15–30 seconds in English (or type your spoken response below if microphone access is unavailable).',
    guidanceAr:
      'اضغط على زر الميكروفون وتحدث بالإنجليزية لمدة ١٥ إلى ٣٠ ثانية (أو اكتب إجابتك بالأسفل إذا كان الميكروفون محظوراً في إطار المعاينة).',
    suggestedWords: ['habit', 'focus', 'daily', 'improve', 'steady'],
  },
  {
    id: 's02',
    tier: 'reflection',
    titleEn: 'Prompt 2 · Adapting to a Challenge',
    titleAr: 'السؤال ٢ · التعامل مع التحديات',
    promptEn:
      'Describe a time you made a small mistake or faced a difficult task—what did you learn from it?',
    guidanceEn:
      'Speak naturally in full sentences. We evaluate fluency, vocabulary range, and grammatical accuracy.',
    guidanceAr:
      'تحدث بشكل طبيعي بجمل كاملة؛ سيتم تقييم الطلاقة وتنوع المفردات ودقة القواعد.',
    suggestedWords: ['challenge', 'mistake', 'adapt', 'patience', 'solution'],
  },
];

// ==========================================
// DETERMINISTIC SCORING FOR READING & LISTENING
// ==========================================
export function scoreObjectiveSection(
  questions: Array<{ id: string; band: PlacementLevel; correctIndex: number }>,
  answers: Record<string, number>,
): { correct: number; total: number; scorePercent: number; level: PlacementLevel } {
  const total = questions.length;
  let correct = 0;
  let weightedEarned = 0;
  let weightedPossible = 0;

  for (const q of questions) {
    const bandWeight = CEFR_ORDER[q.band] + 1;
    weightedPossible += bandWeight;
    if (answers[q.id] === q.correctIndex) {
      correct += 1;
      weightedEarned += bandWeight;
    }
  }

  const scorePercent = total > 0 ? Math.round((correct / total) * 100) : 0;

  // Map both count and difficulty-weighted accuracy cleanly across A0/A1 -> C2
  const weightedRatio = weightedPossible > 0 ? weightedEarned / weightedPossible : 0;
  const combinedRatio = (correct / Math.max(1, total)) * 0.55 + weightedRatio * 0.45;

  let level: PlacementLevel = 'A0/A1';
  if (combinedRatio >= 0.91 && correct === total) {
    level = 'C2';
  } else if (combinedRatio >= 0.78) {
    level = 'C1';
  } else if (combinedRatio >= 0.62) {
    level = 'B2';
  } else if (combinedRatio >= 0.44) {
    level = 'B1';
  } else if (combinedRatio >= 0.28) {
    level = 'A2';
  } else if (correct >= 1) {
    level = 'A1';
  } else {
    level = 'A0/A1';
  }

  return { correct, total, scorePercent, level };
}

export function computeOverallRecommendation(
  skills: Record<AssessmentSkill, SkillAssessmentResult>,
): {
  strongestSkill: AssessmentSkill;
  weakestSkill: AssessmentSkill;
  recommendedLevel: PlacementLevel;
  targetCefrLevel: CefrLevel;
  recommendedTrack: TrackType;
} {
  const orderedSkills: AssessmentSkill[] = ['reading', 'listening', 'writing', 'speaking'];

  let strongestSkill: AssessmentSkill = 'reading';
  let weakestSkill: AssessmentSkill = 'speaking';

  for (const skill of orderedSkills) {
    const current = skills[skill];
    const strongest = skills[strongestSkill];
    const weakest = skills[weakestSkill];

    const currentScore = CEFR_ORDER[current.level] * 100 + current.scorePercent;
    const strongestScore = CEFR_ORDER[strongest.level] * 100 + strongest.scorePercent;
    const weakestScore = CEFR_ORDER[weakest.level] * 100 + weakest.scorePercent;

    if (currentScore > strongestScore) strongestSkill = skill;
    if (currentScore < weakestScore) weakestSkill = skill;
  }

  // Weighted average slightly favors Reading + Listening + productive control, anchored safely near weakest skill
  const avgRank =
    (CEFR_ORDER[skills.reading.level] +
      CEFR_ORDER[skills.listening.level] +
      CEFR_ORDER[skills.writing.level] +
      CEFR_ORDER[skills.speaking.level]) /
    4;

  const weakestRank = CEFR_ORDER[skills[weakestSkill].level];
  // Never recommend skipping more than 1 band above the learner's weakest active skill
  const balancedRank = Math.min(avgRank, weakestRank + 1.0);
  const roundedRank = Math.max(0, Math.min(6, Math.round(balancedRank)));
  const recommendedLevel = rankToPlacementLevel(roundedRank);
  const targetCefrLevel = placementToCefrLevel(recommendedLevel);

  // If fractional rank sits in upper half of the band (or weakest skill matches band with >= 65%), place in Continuation
  const recommendedTrack: TrackType =
    balancedRank - Math.floor(balancedRank) >= 0.45 ||
    skills[weakestSkill].scorePercent >= 70
      ? 'continuation'
      : 'core';

  return {
    strongestSkill,
    weakestSkill,
    recommendedLevel,
    targetCefrLevel,
    recommendedTrack,
  };
}
