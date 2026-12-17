import type {
  AssessmentSkill,
  CurriculumDomain,
  PlacementLevel,
  PlacementResult,
  SkillAssessmentResult,
  SpeechEvaluationResult,
  UiLang,
} from '../types';

interface RuleMatch {
  pattern: RegExp;
  replacement: string | ((match: string, ...groups: string[]) => string);
  explanationEn: string;
  explanationAr: string;
}

const GRAMMAR_RULES: RuleMatch[] = [
  {
    pattern: /\bi\b/g,
    replacement: 'I',
    explanationEn: 'Always capitalize the pronoun "I".',
    explanationAr: 'يُكتب الضمير "I" (أنا) دائماً بحرف كبير.',
  },
  {
    pattern: /\b(yesterday|last\s+(?:year|month|week|night)|ago)\b([^.!?]*?)\bI\s+learn\b/gi,
    replacement: (_m, timeWord, middle) => `${timeWord}${middle}I learned`,
    explanationEn: 'Use past tense ("learned") when referring to a completed past time.',
    explanationAr: 'استخدم زمن الماضي ("learned") عند الحديث عن وقت منتهٍ في الماضي.',
  },
  {
    pattern: /\b(yesterday|last\s+(?:year|month|week|night)|ago)\b([^.!?]*?)\bI\s+go\b/gi,
    replacement: (_m, timeWord, middle) => `${timeWord}${middle}I went`,
    explanationEn: 'Use the irregular past tense "went" for past events.',
    explanationAr: 'استخدم صيغة الماضي غير المنتظمة "went" للأحداث الماضية.',
  },
  {
    pattern: /\bdidn't\s+went\b/gi,
    replacement: "didn't go",
    explanationEn: 'After "didn’t", use the base form of the verb ("go", not "went").',
    explanationAr: 'بعد "didn’t" نستخدم الفعل في صيغته الأساسية ("go" وليس "went").',
  },
  {
    pattern: /\bdidn't\s+had\b/gi,
    replacement: "didn't have",
    explanationEn: 'After "didn’t", use the base form "have".',
    explanationAr: 'بعد "didn’t" نستخدم الفعل الأساسي "have".',
  },
  {
    pattern: /\bI\s+am\s+agree\b/gi,
    replacement: 'I agree',
    explanationEn: '"Agree" is a verb, so say "I agree" without "am".',
    explanationAr: 'كلمة "agree" فعل وليست صفة، لذا نقول "I agree" بدون "am".',
  },
  {
    pattern: /\bmore\s+better\b/gi,
    replacement: 'much better',
    explanationEn: '"Better" is already comparative; use "much better" instead of "more better".',
    explanationAr: 'كلمة "better" صيغة تفضيل بالفعل؛ نستخدم "much better" بدلاً من "more better".',
  },
  {
    pattern: /\bmore\s+easier\b/gi,
    replacement: 'much easier',
    explanationEn: '"Easier" is already comparative; avoid adding "more".',
    explanationAr: 'كلمة "easier" صيغة مقارنة بالفعل؛ لا نضيف قبلها "more".',
  },
  {
    pattern: /\b(he|she|it)\s+have\b/gi,
    replacement: (_m, subj) => `${subj} has`,
    explanationEn: 'Use "has" with third-person singular subjects (he, she, it).',
    explanationAr: 'نستخدم "has" مع المفرد الغائب (he, she, it).',
  },
  {
    pattern: /\b(I|you|we|they)\s+has\b/gi,
    replacement: (_m, subj) => `${subj} have`,
    explanationEn: 'Use "have" with I, you, we, and they.',
    explanationAr: 'نستخدم "have" مع الضمائر I و you و we و they.',
  },
  {
    pattern: /\bthere\s+is\s+(many|several|two|three|four|five|a lot of)\b/gi,
    replacement: (_m, quant) => `there are ${quant}`,
    explanationEn: 'Use "there are" before plural nouns and quantifiers.',
    explanationAr: 'استخدم "there are" مع الأسماء والكميات بصيغة الجمع.',
  },
  {
    pattern: /\bdiscuss\s+about\b/gi,
    replacement: 'discuss',
    explanationEn: '"Discuss" does not need "about" after it (e.g., "discuss the issue").',
    explanationAr: 'الفعل "discuss" لا يتبعه حرف الجر "about".',
  },
  {
    pattern: /\bexplain\s+me\b/gi,
    replacement: 'explain to me',
    explanationEn: 'Use "explain [something] to me" rather than "explain me".',
    explanationAr: 'نقول "explain to me" وليس "explain me".',
  },
  {
    pattern: /\binformation(s)\b/gi,
    replacement: 'information',
    explanationEn: '"Information" is an uncountable noun in English (never plural "informations").',
    explanationAr: 'كلمة "information" غير معدودة في الإنجليزية ولا تُجمع بإضافة s.',
  },
  {
    pattern: /\badvices\b/gi,
    replacement: 'advice',
    explanationEn: '"Advice" is uncountable; say "advice" or "pieces of advice".',
    explanationAr: 'كلمة "advice" غير معدودة؛ نستخدم "advice" أو "pieces of advice".',
  },
];

interface NaturalnessRule {
  pattern: RegExp;
  replacement: string;
  explanationEn: string;
  explanationAr: string;
}

const NATURALNESS_RULES: NaturalnessRule[] = [
  {
    pattern: /\bdid\s+a\s+(big|huge|terrible|serious|small|silly)?\s*mistake\b/i,
    replacement: 'made a $1 mistake',
    explanationEn: 'In English, we collocate "make" with "mistake" (e.g., "made a big mistake"), not "do".',
    explanationAr: 'في الإنجليزية نستخدم الفعل "make" مع كلمة "mistake" فنقول "made a big mistake" وليس "did".',
  },
  {
    pattern: /\bdo\s+a\s+(big|huge|terrible|serious|small|silly)?\s*mistake\b/i,
    replacement: 'make a $1 mistake',
    explanationEn: 'Native speakers say "make a mistake" instead of "do a mistake".',
    explanationAr: 'المتحدثون الأصليون يقولون "make a mistake" بدلاً من "do a mistake".',
  },
  {
    pattern: /\bopen\s+the\s+(light|lights|tv|television|ac|air conditioner|fan)\b/i,
    replacement: 'turn on the $1',
    explanationEn: 'Use "turn on" for lights and electronics rather than "open".',
    explanationAr: 'نستخدم "turn on" لتشغيل الإضاءة والأجهزة الكهربائية بدلاً من "open".',
  },
  {
    pattern: /\bclose\s+the\s+(light|lights|tv|television|ac|air conditioner|fan)\b/i,
    replacement: 'turn off the $1',
    explanationEn: 'Use "turn off" for lights and electronics rather than "close".',
    explanationAr: 'نستخدم "turn off" لإطفاء الإضاءة والأجهزة الكهربائية بدلاً من "close".',
  },
  {
    pattern: /\baccording\s+to\s+my\s+opinion\b/i,
    replacement: 'in my opinion',
    explanationEn: 'Say "in my opinion" or "from my perspective" instead of "according to my opinion".',
    explanationAr: 'الأكثر طبيعية هو قول "in my opinion" بدلاً من "according to my opinion".',
  },
  {
    pattern: /\bstrong\s+rain\b/i,
    replacement: 'heavy rain',
    explanationEn: 'Native speakers describe intense rain as "heavy rain", not "strong rain".',
    explanationAr: 'يصف المتحدثون الأصليون المطر الغزير بـ "heavy rain" وليس "strong rain".',
  },
  {
    pattern: /\btake\s+a\s+decision\b/i,
    replacement: 'make a decision',
    explanationEn: '"Make a decision" sounds much more natural in everyday English than "take a decision".',
    explanationAr: 'تعبير "make a decision" أكثر شيوعاً وطبيعية في الإنجليزية اليومية.',
  },
  {
    pattern: /\bdo\s+an\s+effort\b/i,
    replacement: 'make an effort',
    explanationEn: 'Use "make an effort" instead of "do an effort".',
    explanationAr: 'نستخدم "make an effort" بدلاً من "do an effort".',
  },
  {
    pattern: /\btold\s+to\s+me\b/i,
    replacement: 'told me',
    explanationEn: '"Tell/told" takes a direct person object: say "told me" without "to".',
    explanationAr: 'الفعل "told" يأخذ المفعول مباشرة: نقول "told me" بدون "to".',
  },
  {
    pattern: /\bmake\s+sport\b/i,
    replacement: 'exercise',
    explanationEn: 'Native speakers say "exercise" or "play sports" rather than "make sport".',
    explanationAr: 'نقول "exercise" أو "play sports" بدلاً من الترجمة الحرفية "make sport".',
  },
];

const ADVANCED_REGISTER_RULES: NaturalnessRule[] = [
  {
    pattern: /\bin\s+my\s+personal\s+opinion\b/i,
    replacement: 'in my view',
    explanationEn: 'At C1/C2 level, "in my view" or "arguably" is more concise and polished than "in my personal opinion".',
    explanationAr: 'في مستويي C1 و C2، يُعد تعبير "in my view" أكثر إيجازاً ورصانة من "in my personal opinion".',
  },
  {
    pattern: /\ba\s+lot\s+of\s+people\s+think\b/i,
    replacement: 'many observers contend',
    explanationEn: 'At advanced register, prefer precise academic framing such as "many observers contend" or "it is widely argued".',
    explanationAr: 'في الأسلوب المتقدم، يُفضّل استخدام صياغة دقيقة مثل "many observers contend" بدلاً من "a lot of people think".',
  },
  {
    pattern: /\bvery\s+important\b/i,
    replacement: 'indispensable',
    explanationEn: 'Replacing "very + adjective" with a precise C1/C2 word like "indispensable" or "pivotal" elevates your register.',
    explanationAr: 'استبدال "very + صفة" بكلمة دقيقة مثل "indispensable" أو "pivotal" يرفع مستوى التعبير الأكاديمي.',
  },
  {
    pattern: /\bvery\s+big\b/i,
    replacement: 'substantial',
    explanationEn: 'At C1/C2, "substantial" or "profound" sounds far more formal and natural than "very big".',
    explanationAr: 'في المستويات المتقدمة، تبدو كلمة "substantial" أو "profound" أكثر رصانة من "very big".',
  },
];

const BANKING_COACH_RULES: NaturalnessRule[] = [
  {
    pattern: /\byou\s+(?:are|look)\s+suspicious\b/i,
    replacement: 'we are conducting a routine regulatory verification',
    explanationEn:
      'In KYC/AML compliance, avoid accusatory words like "suspicious." Frame reviews neutrally as a "routine regulatory verification" across all accounts.',
    explanationAr:
      'في تواصل الالتزام (KYC/AML)، تجنّب الألفاظ الاتهامية مثل "suspicious" واستخدم صياغة محايدة مثل "routine regulatory verification".',
  },
  {
    pattern: /\byour\s+loan\s+(?:is|was)\s+rejected\b/i,
    replacement: 'we are unable to approve your loan application at this stage',
    explanationEn:
      'When declining credit, soften abrupt phrasing ("loan rejected") into empathetic banking language: "we are unable to approve your loan application at this stage."',
    explanationAr:
      'عند رفض طلب قرض، استبدل العبارة الحادة "loan rejected" بصياغة مصرفية لبقة: "we are unable to approve your loan application at this stage".',
  },
  {
    pattern: /\bgive\s+(?:me\s+)?proof\s+of\s+(?:your\s+)?money\b/i,
    replacement: 'provide source-of-funds documentation',
    explanationEn:
      'Use standard banking compliance terminology ("provide source-of-funds documentation") instead of informal wording like "proof of money."',
    explanationAr:
      'استخدم المصطلح المصرفي الدقيق "provide source-of-funds documentation" بدلاً من العبارة غير الرسمية "proof of money".',
  },
  {
    pattern: /\b(?:the\s+)?bank\s+blocked\s+you\b/i,
    replacement: 'our security team placed a temporary hold on the card',
    explanationEn:
      'To de-escalate fraud alerts or card blocks, avoid blaming language ("blocked you") and explain neutrally that "our security team placed a temporary hold on the card."',
    explanationAr:
      'لتهدئة العميل عند إيقاف البطاقة، تجنّب صيغة اللوم "blocked you" وأوضح بهدوء أن الفريق وضع قيداً مؤقتاً لحماية الحساب.',
  },
  {
    pattern: /\bopen\s+a\s+loan\b/i,
    replacement: 'apply for a credit facility',
    explanationEn:
      'In banking English, clients "apply for a loan" or "apply for a credit facility" rather than "open a loan."',
    explanationAr:
      'في الإنجليزية المصرفية نقول "apply for a loan" أو "apply for a credit facility" وليس "open a loan".',
  },
  {
    pattern: /\bdo\s+a\s+(?:bank\s+)?transfer\b/i,
    replacement: 'initiate a wire transfer',
    explanationEn:
      'Prefer precise banking collocations such as "initiate a wire transfer" or "process a transfer" instead of "do a transfer."',
    explanationAr:
      'الأدق مهنياً استخدام "initiate a wire transfer" أو "process a transfer" بدلاً من "do a transfer".',
  },
  {
    pattern: /\btake\s+a\s+loan\b/i,
    replacement: 'obtain a loan',
    explanationEn:
      'In client-facing banking conversations, "obtain a loan" or "apply for financing" sounds more professional than "take a loan."',
    explanationAr:
      'في خطاب العملاء المصرفي، تبدو صيغة "obtain a loan" أو "apply for financing" أكثر مهنية من "take a loan".',
  },
];

function cleanSpaces(text: string): string {
  return text.replace(/\s{2,}/g, ' ').trim();
}

export function evaluateSpeechLocally(
  rawSentence: string,
  vocabulary: Array<{ word: string; variants?: string[] } | string>,
  uiLang: UiLang,
  level: string = 'B1',
  domain: CurriculumDomain = 'general',
): SpeechEvaluationResult {
  const original = rawSentence.trim();
  let corrected = original;
  const errorHighlights: Array<{ original: string; correction: string }> = [];
  const grammarExplanations: string[] = [];
  const isBeginner = level === 'A1' || level === 'A2';
  const isAdvanced = level === 'C1' || level === 'C2';
  const isBanking = domain === 'banking';

  for (const rule of GRAMMAR_RULES) {
    const matches = corrected.match(rule.pattern);
    if (matches && matches.length > 0) {
      const before = corrected;
      corrected = corrected.replace(rule.pattern, rule.replacement as string);
      if (before !== corrected) {
        const sampleBefore = matches[0];
        const sampleAfter = sampleBefore.replace(rule.pattern, rule.replacement as string);
        if (sampleBefore !== sampleAfter) {
          errorHighlights.push({ original: sampleBefore, correction: sampleAfter });
        }
        grammarExplanations.push(uiLang === 'ar' ? rule.explanationAr : rule.explanationEn);
      }
    }
  }

  // Ensure initial capitalization and ending punctuation
  if (corrected.length > 0 && /^[a-z]/.test(corrected)) {
    const firstChar = corrected[0];
    corrected = firstChar.toUpperCase() + corrected.slice(1);
    if (errorHighlights.length === 0 && original[0] === firstChar) {
      grammarExplanations.push(
        uiLang === 'ar'
          ? 'تأكد من بدء الجملة الإنجليزية بحرف كبير.'
          : 'Remember to start your English sentence with a capital letter.',
      );
    }
  }

  if (corrected.length > 0 && !/[.!?]$/.test(corrected)) {
    corrected = `${corrected}.`;
  }

  const grammarIsCorrect = errorHighlights.length === 0 && corrected === original;

  // Naturalness check runs against the grammatically cleaned sentence
  let fixedSentence = corrected;
  let unnaturalPhrase = '';
  let nativeAlternativePhrase = '';
  let naturalExplanation = '';

  const activeNaturalRules = isBanking
    ? [...BANKING_COACH_RULES, ...NATURALNESS_RULES]
    : isAdvanced
    ? [...NATURALNESS_RULES, ...ADVANCED_REGISTER_RULES]
    : NATURALNESS_RULES;

  for (const rule of activeNaturalRules) {
    const match = fixedSentence.match(rule.pattern);
    if (match) {
      unnaturalPhrase = cleanSpaces(match[0]);
      nativeAlternativePhrase = cleanSpaces(
        match[0].replace(rule.pattern, rule.replacement),
      );
      fixedSentence = cleanSpaces(
        fixedSentence.replace(rule.pattern, rule.replacement),
      );
      naturalExplanation = uiLang === 'ar' ? rule.explanationAr : rule.explanationEn;
      break;
    }
  }

  const isNatural = !unnaturalPhrase;

  // Detect target vocabulary words (base + inflected variants)
  const lowerSentence = original.toLowerCase();
  const targetWordsUsed = vocabulary
    .filter((entry) => {
      const candidates =
        typeof entry === 'string' ? [entry] : [entry.word, ...(entry.variants ?? [])];
      return candidates.some((form) => {
        const escaped = form.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        return new RegExp(`\\b${escaped}\\b`, 'i').test(lowerSentence);
      });
    })
    .map((entry) => (typeof entry === 'string' ? entry : entry.word));

  const grammarExplanation =
    grammarExplanations.length > 0
      ? grammarExplanations.join(' ')
      : uiLang === 'ar'
      ? isAdvanced
        ? `تركيب الجملة متماسك ودقيق نحوياً بما يلائم مستوى ${level}.`
        : 'تركيب الجملة صحيح نحوياً وزمن الأفعال متناسق.'
      : isAdvanced
      ? `Your syntax and clause control are grammatically sound for ${level} level.`
      : 'Your sentence structure and verb forms look grammatically solid.';

  const finalNaturalExplanation = isNatural
    ? uiLang === 'ar'
      ? isBanking
        ? isBeginner
          ? `أسلوب مهذب وبسيط وواضح لمستوى ${level}! صياغتك مناسبة جداً للترحيب بالعميل ومساعدته في البنك.`
          : isAdvanced
          ? `صياغة تنفيذية دقيقة ومقنعة لمستوى ${level}، مع نبرة مهنية متزنة ومصطلحات مالية محكمة.`
          : 'نبرة الصياغة المصرفية مهنية ومتعاطفة وخالية من العبارات الاتهامية، مع توظيف سليم للمصطلحات.'
        : isAdvanced
        ? `الصياغة طبيعية وتحمل نبرة متزنة؛ وللوصول إلى إتقان ${level} جرّب دائماً استخدام المتلازمات الدقيقة وأسلوب التحفظ العلمي عند الطرح.`
        : 'صياغتك تبدو سلسة وطبيعية لقارئ أو متحدث الإنجليزية.'
      : isBanking
      ? isBeginner
        ? `Warm, polite, and crystal clear for ${level}! Your phrasing works great for everyday bank desk communication.`
        : isAdvanced
        ? `Polished executive finance phrasing for ${level}, balancing precision, hedging, and client confidence.`
        : 'Your banking phrasing is professional, client-safe, and non-accusatory, with accurate financial terminology.'
      : isAdvanced
      ? `Your phrasing reads smoothly; at ${level}, continue sharpening precision with tight collocations, conciseness, and calibrated hedging.`
      : 'Your phrasing sounds natural and idiomatic.'
    : naturalExplanation;

  const encouragement =
    targetWordsUsed.length > 0
      ? uiLang === 'ar'
        ? isBanking
          ? isBeginner
            ? `بداية رائعة في المصرفية على مستوى ${level}! استخدمت ${targetWordsUsed.length} من كلمات البنك الأساسية بنجاح.`
            : `أداء مصرفي احترافي! وظّفت ${targetWordsUsed.length} من مصطلحات القسم بدقة ووضوح.`
          : isBeginner
          ? `بداية رائعة على مستوى ${level}! استخدمت ${targetWordsUsed.length} من كلمات الوحدة بنجاح.`
          : isAdvanced
          ? `توظيف متقن! أدخلت ${targetWordsUsed.length} من مفردات ${level} بسلاسة في سياقك.`
          : `عمل رائع! لقد وظّفت ${targetWordsUsed.length} من مفردات الوحدة في جملتك.`
        : isBanking
        ? isBeginner
          ? `Great start in Banking English at ${level}! You clearly used ${targetWordsUsed.length} everyday bank word${targetWordsUsed.length > 1 ? 's' : ''}.`
          : `Strong banking communication! You applied ${targetWordsUsed.length} department term${targetWordsUsed.length > 1 ? 's' : ''} accurately.`
        : isBeginner
        ? `Great progress at ${level}! You clearly used ${targetWordsUsed.length} unit word${targetWordsUsed.length > 1 ? 's' : ''}.`
        : isAdvanced
        ? `Articulate response! You integrated ${targetWordsUsed.length} ${level} target expression${targetWordsUsed.length > 1 ? 's' : ''} naturally.`
        : `Well done! You actively used ${targetWordsUsed.length} target word${targetWordsUsed.length > 1 ? 's' : ''} from this unit.`
      : uiLang === 'ar'
      ? isBanking
        ? isBeginner
          ? 'جملة ممتازة وبسيطة! جرّب إضافة كلمة أو كلمتين من كلمات البنك مثل balance أو deposit أو receipt.'
          : 'صياغة جيدة؛ جرّب الآن تضمين مصطلح أو مصطلحين من مفردات هذا القسم المصرفي لتعزيز الدقة المهنية.'
        : isAdvanced
        ? `جملة جيدة لمستوى ${level}؛ حاول الآن إعادة صياغتها بتوظيف كلمة أو متلازمة من مفردات الوحدة.`
        : 'بداية موفقة! حاول في المرة القادمة إدخال كلمة أو كلمتين من مفردات الوحدة.'
      : isBanking
      ? isBeginner
        ? 'Great simple response! Next time try adding one everyday bank word from this lesson.'
        : 'Good response—try weaving one or two exact department terms from this unit into your client explanation.'
      : isAdvanced
      ? `Solid ${level} effort—try revising once more to weave in one or two target collocations from this unit.`
      : 'Good effort! Try weaving one or two target words from this unit into your next sentence.';

  return {
    grammar: {
      isCorrect: grammarIsCorrect,
      correctedSentence: corrected,
      errorHighlights,
      explanation: grammarExplanation,
    },
    naturalness: {
      isNatural,
      unnaturalPhrase,
      nativeAlternativePhrase,
      fixedSentence,
      explanation: finalNaturalExplanation,
    },
    targetWordsUsed,
    encouragement,
  };
}

const LOCAL_PLACEMENT_BANDS: PlacementLevel[] = [
  'A0/A1',
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
  'C2',
];

const LOCAL_CEFR_ORDER: Record<PlacementLevel, number> = {
  'A0/A1': 0,
  A1: 1,
  A2: 2,
  B1: 3,
  B2: 4,
  C1: 5,
  C2: 6,
};

const SKILL_NAMES: Record<AssessmentSkill, { en: string; ar: string }> = {
  reading: { en: 'Reading', ar: 'القراءة' },
  listening: { en: 'Listening', ar: 'الاستماع' },
  writing: { en: 'Writing', ar: 'الكتابة' },
  speaking: { en: 'Speaking', ar: 'التحدث' },
};

const ADVANCED_CONNECTORS =
  /\b(however|although|moreover|nevertheless|furthermore|consequently|whereas|despite|in contrast|nonetheless|therefore|meanwhile)\b/gi;
const INTERMEDIATE_CONNECTORS =
  /\b(because|since|while|when|if|so|for example|such as|actually|usually|especially|although)\b/gi;
const UPPER_VOCAB =
  /\b(perspective|consistent|habit|gradually|benefit|challenge|focus|strategy|reflect|balance|adapt|effective|crucial|substantial|nuance|insight|deliberate|confident|comprehension|meaningful)\b/gi;

function evaluateProductiveResponses(
  responses: string[],
  mode: 'writing' | 'speaking',
): {
  level: PlacementLevel;
  scorePercent: number;
  feedbackEn: string;
  feedbackAr: string;
} {
  const combined = responses.map((r) => r.trim()).filter(Boolean).join(' ');
  const words = combined ? combined.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;

  if (wordCount === 0) {
    return {
      level: 'A0/A1',
      scorePercent: 20,
      feedbackEn:
        mode === 'writing'
          ? 'No written response was provided, so start with short everyday sentences at A0/A1.'
          : 'No spoken response was captured, so start with calm guided speaking at A0/A1.',
      feedbackAr:
        mode === 'writing'
          ? 'لم تُكتب إجابة هنا، لذا ننصح بالبدء بجمل يومية قصيرة في مستوى A0/A1.'
          : 'لم تُسجّل إجابة شفهية، لذا ننصح بالبدء بالتدريب الموجه الهادئ في مستوى A0/A1.',
    };
  }

  const uniqueRatio =
    new Set(words.map((w) => w.toLowerCase().replace(/[^a-z']/g, ''))).size /
    Math.max(1, wordCount);
  const sentenceCount = Math.max(
    1,
    combined.split(/[.!?]+/).filter((s) => s.trim().length > 2).length,
  );
  const avgWordsPerSentence = wordCount / sentenceCount;
  const advConnectors = (combined.match(ADVANCED_CONNECTORS) || []).length;
  const midConnectors = (combined.match(INTERMEDIATE_CONNECTORS) || []).length;
  const upperVocabHits = (combined.match(UPPER_VOCAB) || []).length;

  let grammarPenalty = 0;
  for (const rule of GRAMMAR_RULES) {
    if (rule.pattern.test(combined)) {
      grammarPenalty += 1;
    }
    rule.pattern.lastIndex = 0;
  }
  for (const rule of NATURALNESS_RULES) {
    if (rule.pattern.test(combined)) {
      grammarPenalty += 1;
    }
    rule.pattern.lastIndex = 0;
  }

  let points = 0;
  if (wordCount >= 12) points += 1;
  if (wordCount >= 28) points += 1;
  if (wordCount >= 48) points += 1;
  if (sentenceCount >= 3) points += 1;
  if (avgWordsPerSentence >= 10) points += 1;
  if (midConnectors >= 1) points += 1;
  if (advConnectors >= 1 || upperVocabHits >= 2) points += 1.5;
  if (advConnectors >= 2 && upperVocabHits >= 3 && uniqueRatio >= 0.62) points += 1.5;
  points = Math.max(0.5, points - Math.min(2, grammarPenalty * 0.65));

  let level: PlacementLevel = 'A1';
  if (points >= 7.8) level = 'C2';
  else if (points >= 6.4) level = 'C1';
  else if (points >= 4.9) level = 'B2';
  else if (points >= 3.4) level = 'B1';
  else if (points >= 2.0) level = 'A2';
  else if (wordCount >= 6) level = 'A1';
  else level = 'A0/A1';

  const bandRank = LOCAL_CEFR_ORDER[level];
  const scorePercent = Math.max(
    28,
    Math.min(96, Math.round(30 + bandRank * 10 + (grammarPenalty === 0 ? 6 : 0))),
  );

  const feedbackEn =
    mode === 'writing'
      ? `Your writing demonstrates ${level} control (${wordCount} words across ${sentenceCount} sentence${sentenceCount > 1 ? 's' : ''})${
          grammarPenalty > 0
            ? '; tightening verb forms and natural collocations will lift clarity further.'
            : ', with clear sentence flow and solid vocabulary choice.'
        }`
      : `Your spoken expression aligns with ${level} (${wordCount} words)${
          advConnectors + midConnectors > 0
            ? ' with helpful linking words to connect ideas smoothly.'
            : '; adding longer connected reasons ("because", "however") will strengthen fluency.'
        }`;

  const feedbackAr =
    mode === 'writing'
      ? `تعكس كتابتك مستوى ${level} (${wordCount} كلمة في ${sentenceCount} جمل)${
          grammarPenalty > 0
            ? '، وسيساعد ضبط الأزمنة والمتلازمات اللفظية على رفع الدقة أكثر.'
            : ' مع ترابط واضح واختيار جيد للمفردات.'
        }`
      : `يعكس أداؤك في التحدث مستوى ${level} (${wordCount} كلمة)${
          advConnectors + midConnectors > 0
            ? ' مع استخدام موفق لروابط الأفكار بسلاسة.'
            : '، وإضافة روابط تعليل أطول مثل "because" و"however" سيرفع الطلاقة.'
        }`;

  return { level, scorePercent, feedbackEn, feedbackAr };
}

export interface LocalFourSkillsInput {
  reading: { correct: number; total: number; scorePercent: number; level: PlacementLevel };
  listening: { correct: number; total: number; scorePercent: number; level: PlacementLevel };
  writingResponses: string[];
  speakingResponses: string[];
}

export function evaluateFourSkillsLocally(input: LocalFourSkillsInput): PlacementResult {
  const readingSkill: SkillAssessmentResult = {
    skill: 'reading',
    level: input.reading.level,
    scorePercent: input.reading.scorePercent,
    feedbackEn: `Answered ${input.reading.correct} of ${input.reading.total} progressive reading and grammar questions accurately (${input.reading.level}).`,
    feedbackAr: `أجبت بدقة عن ${input.reading.correct} من أصل ${input.reading.total} أسئلة متدرجة في القراءة والقواعد (${input.reading.level}).`,
  };

  const listeningSkill: SkillAssessmentResult = {
    skill: 'listening',
    level: input.listening.level,
    scorePercent: input.listening.scorePercent,
    feedbackEn: `Understood ${input.listening.correct} of ${input.listening.total} spoken audio passages accurately (${input.listening.level}).`,
    feedbackAr: `فهمت ${input.listening.correct} من أصل ${input.listening.total} مقاطع استماع متدرجة بدقة (${input.listening.level}).`,
  };

  const writingEval = evaluateProductiveResponses(input.writingResponses, 'writing');
  const writingSkill: SkillAssessmentResult = {
    skill: 'writing',
    ...writingEval,
  };

  const speakingEval = evaluateProductiveResponses(input.speakingResponses, 'speaking');
  const speakingSkill: SkillAssessmentResult = {
    skill: 'speaking',
    ...speakingEval,
  };

  const skills: Record<AssessmentSkill, SkillAssessmentResult> = {
    reading: readingSkill,
    listening: listeningSkill,
    writing: writingSkill,
    speaking: speakingSkill,
  };

  const orderedSkills: AssessmentSkill[] = ['reading', 'listening', 'writing', 'speaking'];
  let strongestSkill: AssessmentSkill = 'reading';
  let weakestSkill: AssessmentSkill = 'speaking';

  for (const sk of orderedSkills) {
    const currScore = LOCAL_CEFR_ORDER[skills[sk].level] * 100 + skills[sk].scorePercent;
    const bestScore =
      LOCAL_CEFR_ORDER[skills[strongestSkill].level] * 100 +
      skills[strongestSkill].scorePercent;
    const lowScore =
      LOCAL_CEFR_ORDER[skills[weakestSkill].level] * 100 +
      skills[weakestSkill].scorePercent;
    if (currScore > bestScore) strongestSkill = sk;
    if (currScore < lowScore) weakestSkill = sk;
  }

  const avgRank =
    (LOCAL_CEFR_ORDER[readingSkill.level] +
      LOCAL_CEFR_ORDER[listeningSkill.level] +
      LOCAL_CEFR_ORDER[writingSkill.level] +
      LOCAL_CEFR_ORDER[speakingSkill.level]) /
    4;
  const weakestRank = LOCAL_CEFR_ORDER[skills[weakestSkill].level];
  const balancedRank = Math.min(avgRank, weakestRank + 1.0);
  const roundedRank = Math.max(0, Math.min(6, Math.round(balancedRank)));
  const recommendedLevel = LOCAL_PLACEMENT_BANDS[roundedRank];
  const targetCefrLevel = recommendedLevel === 'A0/A1' ? 'A1' : recommendedLevel;
  const recommendedTrack =
    balancedRank - Math.floor(balancedRank) >= 0.45 ||
    skills[weakestSkill].scorePercent >= 70
      ? 'continuation'
      : 'core';

  const trackNameEn = recommendedTrack === 'continuation' ? 'Continuation Track' : 'Core Track';
  const trackNameAr = recommendedTrack === 'continuation' ? 'المسار التكميلي' : 'المسار الأساسي';

  const strongestName = SKILL_NAMES[strongestSkill];
  const weakestName = SKILL_NAMES[weakestSkill];

  return {
    version: 2,
    completedAt: new Date().toISOString(),
    readingCorrect: input.reading.correct,
    readingTotal: input.reading.total,
    listeningCorrect: input.listening.correct,
    listeningTotal: input.listening.total,
    skills,
    previousSkills: null,
    strongestSkill,
    weakestSkill,
    recommendedLevel,
    targetCefrLevel,
    recommendedTrack,
    strengthsEn: `${strongestName.en} (${skills[strongestSkill].level}) is currently your strongest pillar.`,
    strengthsAr: `تُعد مهارة ${strongestName.ar} (${skills[strongestSkill].level}) نقطة قوتك الأبرز حالياً.`,
    focusAreaEn: `Focus on ${weakestName.en} (${skills[weakestSkill].level}) through repeated audio shadowing and spoken sentences.`,
    focusAreaAr: `ركّز على تطوير ${weakestName.ar} (${skills[weakestSkill].level}) عبر تكرار الاستماع والتحدث بجمل كاملة.`,
    summaryEn: `Your strongest skill is ${strongestName.en} (${skills[strongestSkill].level}), while ${weakestName.en} (${skills[weakestSkill].level}) needs the most practice. Start in ${recommendedLevel} ${trackNameEn} to build balanced fluency.`,
    summaryAr: `نقطة قوتك الأبرز هي ${strongestName.ar} (${skills[strongestSkill].level})، بينما تحتاج مهارة ${weakestName.ar} (${skills[weakestSkill].level}) إلى أكبر قدر من التدريب. ننصح بالبدء في ${recommendedLevel} (${trackNameAr}).`,
    evaluatedBy: 'local',
  };
}

