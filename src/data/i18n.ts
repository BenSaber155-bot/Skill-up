import type { UiLang } from '../types';

export interface Translations {
  brandName: string;
  brandSubtitle: string;
  nav: {
    library: string;
    methodGuide: string;
    placementTest: string;
    searchPlaceholder: string;
    clearSearch: string;
    wordsActivated: string;
    unitsCompleted: string;
    levelLabel: string;
    allUnits: string;
    backToUnits: string;
    searchUnitsGroup: string;
    searchVocabGroup: string;
    searchNoResultsTitle: string;
    searchNoResultsDesc: string;
    searchOpenVocabHint: string;
    searchMatchedPassage: string;
    searchMatchedGrammar: string;
    searchMatchedTopic: string;
    bankingTag: string;
    businessTag: string;
  };
  levels: Record<'A0/A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2', { label: string; subtitle: string; description: string }>;
  dashboard: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    selectLevel: string;
    scopeGeneral: string;
    scopeBusiness: string;
    scopeStudyPlan: string;
    businessSubBanking: string;
    businessSubGeneral: string;
    bankingDeptTitle: string;
    bankingDeptSubtitle: string;
    businessDeptTitle: string;
    businessDeptSubtitle: string;
    allLevelsBadge: string;
    levelFilterAll: string;
    levelFilterFoundation: string;
    levelFilterProfessional: string;
    levelFilterExecutive: string;
    bandLabelA1A2: string;
    bandLabelB1B2: string;
    bandLabelC1C2: string;
    levelUpBadge: string;
    trackCore: string;
    trackContinuation: string;
    unitLabel: string;
    grammarFocus: string;
    wordsCount: string;
    minRead: string;
    listensCount: string;
    activatedCount: string;
    startUnit: string;
    continueUnit: string;
    completedLabel: string;
    reviewUnit: string;
    noUnitsTitle: string;
    noUnitsDesc: string;
    showAllLevels: string;
    currentLevelBadge: string;
    recommendedNextBadge: string;
    unlockModalTitlePrefix: string;
    unlockModalStayBtnPrefix: string;
    unlockModalExploreBtn: string;
    unlockModalCancel: string;
  };
  method: {
    bannerTitle: string;
    bannerSubtitle: string;
    expandLabel: string;
    collapseLabel: string;
    phase1Title: string;
    phase1Tag: string;
    phase1Steps: string;
    phase1Desc: string;
    phase2Title: string;
    phase2Tag: string;
    phase2Steps: string;
    phase2Desc: string;
    phase3Title: string;
    phase3Tag: string;
    phase3Steps: string;
    phase3Desc: string;
  };
  lesson: {
    markComplete: string;
    completedStatus: string;
    audioTitle: string;
    play: string;
    pause: string;
    stop: string;
    speedLabel: string;
    speedAutoLabel: string;
    speedAutoHint: string;
    speedSavedHint: string;
    repeatGoal: string;
    addListen: string;
    printUnit: string;
    printPdfButton: string;
    practiceWithAi: string;
    readingPassage: string;
    readingTip: string;
    highlightVocab: string;
    listenPronunciation: string;
    arabicHelperLabel: string;
    showArabic: string;
    hideArabic: string;
    tabVocabulary: string;
    tabTracking: string;
    tabSpeaking: string;
    vocabExampleLabel: string;
    trackingIntro: string;
    trackingColWord: string;
    trackingColPos: string;
    trackingColUses: string;
    trackingColProgress: string;
    trackingColStatus: string;
    activatedBadge: string;
    inProgressStatus: string;
    printPracticeSheet: string;
    speakingIntro: string;
    speakingListenPrompt: string;
    speakingUseWords: string;
    speakingPracticeAi: string;
    showPassageArabic: string;
    hidePassageArabic: string;
    starterHintLabel: string;
    useStarterBtn: string;
    posLabels: Record<string, string>;
  };
  aiPartner: {
    badgeTitle: string;
    subtitle: string;
    close: string;
    choosePrompt: string;
    freeTalk: string;
    targetWordsHint: string;
    voiceOn: string;
    listening: string;
    listeningButton: string;
    stopMic: string;
    micUnsupported: string;
    micPermissionBlocked: string;
    micNoSpeech: string;
    micNoHardware: string;
    micGenericError: string;
    inputLabel: string;
    inputPlaceholder: string;
    evaluateBtn: string;
    evaluating: string;
    clearBtn: string;
    grammarTitle: string;
    grammarCorrect: string;
    grammarNeedsFix: string;
    correctedLabel: string;
    naturalnessTitle: string;
    naturalnessGood: string;
    naturalnessImprove: string;
    notNaturalLabel: string;
    fixedLabel: string;
    targetWordsDetected: string;
    markWordsTracked: string;
    wordsTrackedSuccess: string;
    trySampleBtn: string;
    emptyPromptHint: string;
    bankingTrainerTitle: string;
    bankingTrainerSubtitle: string;
    bankingEmptyHint: string;
  };
  bottomBar: {
    inThisLesson: string;
    stepListen: string;
    stepRead: string;
    stepTrack: string;
    stepSpeak: string;
    stepAi: string;
  };
  print: {
    unitSheetTitle: string;
    practiceSheetTitle: string;
    nameLine: string;
    dateLine: string;
    instructionsPractice: string;
    sentenceNotesHeader: string;
    trackingSectionTitle: string;
    trackingSectionHint: string;
    notesLineLabel: string;
    modalTitle: string;
    modalTitlePractice: string;
    modalSubtitle: string;
    printNowBtn: string;
    downloadHtmlBtn: string;
    iframeNote: string;
    downloadSuccess: string;
    includedSectionsLabel: string;
    includedItemsUnit: string[];
    includedItemsPractice: string[];
  };
  placement: {
    bannerEyebrow: string;
    bannerTitle: string;
    bannerSubtitle: string;
    startTestBtn: string;
    retakeTestBtn: string;
    lastResultPrefix: string;
    recommendedBadge: string;
    modalTitle: string;
    modalSubtitle: string;
    close: string;
    sectionLabels: {
      reading: string;
      listening: string;
      writing: string;
      speaking: string;
    };
    sectionShortLabels: {
      reading: string;
      listening: string;
      writing: string;
      speaking: string;
    };
    sectionSubtitles: {
      reading: string;
      listening: string;
      writing: string;
      speaking: string;
    };
    questionProgress: string;
    answeredCount: string;
    prevBtn: string;
    nextBtn: string;
    nextSectionBtn: string;
    prevSectionBtn: string;
    finishBtn: string;
    evaluatingTitle: string;
    evaluatingSubtitle: string;
    completeSectionHint: string;
    listeningPlayBtn: string;
    listeningPlayingBtn: string;
    listeningStopBtn: string;
    listeningReplaysLeft: string;
    listeningNoReplays: string;
    listeningSlowSpeed: string;
    listeningNormalSpeed: string;
    listeningHiddenNote: string;
    listeningReadyHint: string;
    writingPlaceholderHint: string;
    writingWordCount: string;
    writingRequiredHint: string;
    speakingMicStart: string;
    speakingMicStop: string;
    speakingFallbackLabel: string;
    speakingFallbackPlaceholder: string;
    speakingRequiredHint: string;
    resultEyebrow: string;
    resultTitle: string;
    overallScoreLabel: string;
    recommendedLevelLabel: string;
    recommendedTrackLabel: string;
    trackCoreName: string;
    trackContinuationName: string;
    skillsBreakdownTitle: string;
    skillsBreakdownSubtitle: string;
    strongestSkillLabel: string;
    focusAreaLabel: string;
    focusOnPrefix: string;
    previousLevelPrefix: string;
    startAtPrefix: string;
    retakeBtn: string;
    reviewAnswersToggle: string;
    hideAnswersToggle: string;
    yourAnswerLabel: string;
    correctAnswerLabel: string;
    transcriptLabel: string;
    welcomeEyebrow: string;
    welcomeTitle: string;
    welcomeSubtitle: string;
    welcomeDurationHint: string;
    welcomeStartBtn: string;
    welcomeSkipBtn: string;
    historyTitle: string;
    historySubtitle: string;
    attemptLatestBadge: string;
    attemptPreviousBadge: string;
    attemptLabel: string;
    stepLabel: string;
  };
  studyPlan: {
    eyebrow: string;
    title: string;
    subtitle: string;
    detectedProfileTitle: string;
    detectedLevelLabel: string;
    detectedWeakestLabel: string;
    noAssessmentHint: string;
    takeAssessmentLink: string;
    dailyTimeLabel: string;
    time15: string;
    time30: string;
    time45: string;
    goalLabel: string;
    goalGeneral: string;
    goalBusiness: string;
    goalBanking: string;
    goalRisk: string;
    daysPerWeekLabel: string;
    days3: string;
    days5: string;
    days7: string;
    generateBtn: string;
    regenerateBtn: string;
    emptyTitle: string;
    emptySubtitle: string;
    weeklyProgressTitle: string;
    tasksCompletedLabel: string;
    streakLabel: string;
    streakUnitSingular: string;
    streakUnitPlural: string;
    streakInARow: string;
    startNowBtn: string;
    completedDayBadge: string;
    weakestFocusBadge: string;
    minShort: string;
    phaseLabels: {
      input: string;
      vocabulary: string;
      output: string;
      review: string;
    };
    outdatedNotice: string;
  };
}

export const translations: Record<UiLang, Translations> = {
  en: {
    brandName: 'Read to Speak',
    brandSubtitle: 'Input First, Output Second',
    nav: {
      library: 'Curriculum',
      methodGuide: 'How it works',
      placementTest: 'Placement Test',
      searchPlaceholder: 'Search lessons, topics, or words...',
      clearSearch: 'Clear search',
      wordsActivated: 'Activated',
      unitsCompleted: 'Units',
      levelLabel: 'Level',
      allUnits: 'All Units',
      backToUnits: 'All Units',
      searchUnitsGroup: 'Unit & Passage Matches',
      searchVocabGroup: 'Vocabulary Matches',
      searchNoResultsTitle: 'No results found',
      searchNoResultsDesc: 'Try another English or Arabic keyword across titles, passages, or vocabulary.',
      searchOpenVocabHint: 'Opens Vocabulary tab',
      searchMatchedPassage: 'Reading passage',
      searchMatchedGrammar: 'Grammar focus',
      searchMatchedTopic: 'Topic',
      bankingTag: 'Banking & Finance',
      businessTag: 'Business',
    },
    levels: {
      'A0/A1': {
        label: 'A0/A1',
        subtitle: 'Starter',
        description: 'Foundational greetings, everyday nouns, and core present tense.',
      },
      A1: {
        label: 'A1',
        subtitle: 'Beginner',
        description: 'Essential daily phrases, simple sentences, and calm 0.8x pacing.',
      },
      A2: {
        label: 'A2',
        subtitle: 'Elementary',
        description: 'Routines, past events, travel, and everyday storytelling.',
      },
      B1: {
        label: 'B1',
        subtitle: 'Intermediate',
        description: 'Connected ideas, opinions, idioms, and balanced fluency.',
      },
      B2: {
        label: 'B2',
        subtitle: 'Upper-Intermediate',
        description: 'Complex debates, collocations, conditionals, and persuasion.',
      },
      C1: {
        label: 'C1',
        subtitle: 'Advanced',
        description: 'Academic register, cognitive nuance, hedging, and precision.',
      },
      C2: {
        label: 'C2',
        subtitle: 'Mastery',
        description: 'Rhetorical subtlety, literary analysis, and near-native expression.',
      },
    },
    dashboard: {
      heroEyebrow: 'Input First, Output Second',
      heroTitle: 'Build fluent English from calm, deliberate reading',
      heroSubtitle:
        'Absorb natural rhythm through repeated listening and reading before activating target vocabulary in real speech.',
      selectLevel: 'CEFR Level',
      scopeGeneral: 'General CEFR (A1–C2)',
      scopeBusiness: 'Business English',
      scopeStudyPlan: 'My Study Plan',
      businessSubBanking: 'Banking & Finance',
      businessSubGeneral: 'General Business English',
      bankingDeptTitle: 'Banking & Finance Departments',
      bankingDeptSubtitle:
        'All levels welcome (A1–C2): 7 specialized units from everyday bank teller basics to corporate lending, compliance, and executive treasury.',
      businessDeptTitle: 'General Business English',
      businessDeptSubtitle:
        'All levels welcome (A1–C2): start with workplace basics or explore negotiation, leadership, and global economics.',
      allLevelsBadge: 'All Levels',
      levelFilterAll: 'All',
      levelFilterFoundation: 'A1–A2 · Foundation',
      levelFilterProfessional: 'B1–B2 · Professional',
      levelFilterExecutive: 'C1–C2 · Executive',
      bandLabelA1A2: 'A1–A2 · Foundation',
      bandLabelB1B2: 'B1–B2 · Professional',
      bandLabelC1C2: 'C1–C2 · Executive',
      levelUpBadge: 'Level Up',
      trackCore: 'Core (01–12)',
      trackContinuation: 'Continuation (13–24)',
      unitLabel: 'Unit',
      grammarFocus: 'Grammar focus',
      wordsCount: 'words',
      minRead: 'min',
      listensCount: 'listens',
      activatedCount: 'activated',
      startUnit: 'Start Unit',
      continueUnit: 'Continue',
      completedLabel: 'Completed',
      reviewUnit: 'Review Unit',
      noUnitsTitle: 'No matching units in this view',
      noUnitsDesc: 'Try another CEFR level, switch tracks, or clear your search filter.',
      showAllLevels: 'Reset filters',
      currentLevelBadge: 'Current Level',
      recommendedNextBadge: 'Recommended Next',
      unlockModalTitlePrefix: 'Explore Level',
      unlockModalStayBtnPrefix: 'Stay on',
      unlockModalExploreBtn: 'Explore Anyway',
      unlockModalCancel: 'Close',
    },
    method: {
      bannerTitle: 'How to use Read to Speak',
      bannerSubtitle: 'The 3-phase Input First, Output Second methodology',
      expandLabel: 'Show guide',
      collapseLabel: 'Hide guide',
      phase1Title: '1. INPUT',
      phase1Tag: 'Absorb rhythm & meaning',
      phase1Steps: 'Listen (3–5 times) → Shadow (3–5 times) → Read aloud',
      phase1Desc:
        'Play the passage audio repeatedly while following the English text. Echo sentences softly (shadowing) before reading aloud with natural pauses.',
      phase2Title: '2. OUTPUT',
      phase2Tag: 'Activate your vocabulary',
      phase2Steps: 'Build Active Vocabulary → Speak using prompts',
      phase2Desc:
        'Study meanings in context, aim to use each target word 5 separate times in your own sentences, then answer the speaking prompts aloud.',
      phase3Title: '3. REVIEW',
      phase3Tag: 'Consolidate & refine',
      phase3Steps: 'Spaced repetition & tracking',
      phase3Desc:
        'Track activated words across units, print your personal practice sheet, and check grammar and natural phrasing with the AI Study Partner.',
    },
    lesson: {
      markComplete: 'Mark unit complete',
      completedStatus: 'Unit completed',
      audioTitle: 'Lesson Audio · Input Phase',
      play: 'Play passage',
      pause: 'Pause',
      stop: 'Reset',
      speedLabel: 'Speed',
      speedAutoLabel: 'Auto',
      speedAutoHint: 'Level pace active (0.80x A1–A2 · 0.90x B1–B2 · 0.95x C1–C2)',
      speedSavedHint: 'Saved across all audio & AI Listen buttons',
      repeatGoal: 'Repeat 5 times',
      addListen: 'Log listen +1',
      printUnit: 'Print Unit',
      printPdfButton: 'Print / PDF',
      practiceWithAi: 'Practice with AI',
      readingPassage: 'Reading Passage',
      readingTip: 'Click or hover any highlighted word for its meaning.',
      highlightVocab: 'Highlight words',
      listenPronunciation: 'Pronounce word',
      arabicHelperLabel: 'Arabic helper',
      showArabic: 'Show Arabic meanings',
      hideArabic: 'Hide Arabic meanings',
      tabVocabulary: 'Vocabulary',
      tabTracking: 'Word Tracking',
      tabSpeaking: 'Speaking Prompts',
      vocabExampleLabel: 'In context',
      trackingIntro:
        'Check one box each time you speak or write a new sentence using the word naturally. Aim for 5 real uses to activate each word.',
      trackingColWord: 'Target Word',
      trackingColPos: 'Part of Speech',
      trackingColUses: 'Uses — Aim for 5',
      trackingColProgress: 'Progress',
      trackingColStatus: 'Status',
      activatedBadge: '✓ Activated',
      inProgressStatus: 'In progress',
      printPracticeSheet: 'Print My Practice Sheet',
      speakingIntro:
        'Answer each question aloud in full English sentences. Try to weave in the suggested target words naturally.',
      speakingListenPrompt: 'Listen to question',
      speakingUseWords: 'Target words to use:',
      speakingPracticeAi: 'Practice with AI',
      showPassageArabic: 'Show Arabic translation',
      hidePassageArabic: 'Hide Arabic translation',
      starterHintLabel: 'Starter hint',
      useStarterBtn: 'Use starter',
      posLabels: {
        verb: 'verb',
        noun: 'noun',
        adjective: 'adjective',
        adverb: 'adverb',
        phrase: 'phrase',
      },
    },
    aiPartner: {
      badgeTitle: 'AI PARTNER',
      subtitle: 'Speak or type your answer in English for instant grammar and naturalness coaching.',
      close: 'Close',
      choosePrompt: 'Speaking prompt',
      freeTalk: 'Open practice (any sentence using unit words)',
      targetWordsHint: 'Try including',
      voiceOn: 'VOICE ON / MIC',
      listening: 'Listening in English... speak clearly',
      listeningButton: 'Listening... (Click to Stop)',
      stopMic: 'Stop Mic',
      micUnsupported:
        'Voice recognition is not supported in this browser. Please open in Chrome/Edge or type your sentence directly below.',
      micPermissionBlocked:
        'Microphone access was blocked by the browser or preview frame. Try opening this app in a full browser tab and allowing mic access, or type your sentence directly below.',
      micNoSpeech:
        'No speech was detected. Please check your microphone and speak clearly in English, or type below.',
      micNoHardware:
        'No working microphone was detected on your device. Please connect one or type your sentence directly below.',
      micGenericError:
        'Voice capture paused unexpectedly. Your text is preserved below—you can resume or type directly.',
      inputLabel: 'Your English sentence',
      inputPlaceholder: 'Speak using the microphone or type your English sentence here...',
      evaluateBtn: 'Check My English',
      evaluating: 'Evaluating...',
      clearBtn: 'Clear',
      grammarTitle: 'Grammar Check',
      grammarCorrect: 'Grammatically accurate',
      grammarNeedsFix: 'Needs correction',
      correctedLabel: 'Corrected sentence',
      naturalnessTitle: 'Naturalness Check',
      naturalnessGood: 'Sounds natural',
      naturalnessImprove: 'Can sound more natural',
      notNaturalLabel: 'Not natural',
      fixedLabel: 'Fixed',
      targetWordsDetected: 'Target words used',
      markWordsTracked: 'Log +1 use in Word Tracking',
      wordsTrackedSuccess: 'Logged in Word Tracking',
      trySampleBtn: 'Try sample sentence',
      emptyPromptHint: 'Speak or write an answer to receive both a Grammar Check and a Naturalness Check.',
      bankingTrainerTitle: 'SENIOR BANKING TRAINER · AI PARTNER',
      bankingTrainerSubtitle:
        'Checks grammar, banking terminology precision, compliance-safe phrasing, and client empathy.',
      bankingEmptyHint:
        'Speak or type your banking response to check financial terms, compliance-safe phrasing, and professional empathy.',
    },
    bottomBar: {
      inThisLesson: 'IN THIS LESSON',
      stepListen: '1. Listen',
      stepRead: '2. Read & Vocab',
      stepTrack: '3. Track Words',
      stepSpeak: '4. Speak',
      stepAi: '5. AI Partner',
    },
    print: {
      unitSheetTitle: 'Read to Speak — Printable Study Worksheet',
      practiceSheetTitle: 'Read to Speak — Personal Vocabulary Practice Sheet',
      nameLine: 'Learner Name',
      dateLine: 'Date',
      instructionsPractice: 'Write one original sentence for each target word and check off your 5 uses.',
      sentenceNotesHeader: 'My Practice Sentences',
      trackingSectionTitle: 'Word Tracking Checklist (Aim for 5 Uses)',
      trackingSectionHint: 'Check one box with your pen each time you use the word in speech or writing.',
      notesLineLabel: 'Notes / My Answer:',
      modalTitle: 'Print or Save Unit as PDF',
      modalTitlePractice: 'Print or Save Practice Sheet',
      modalSubtitle: 'Export a clean A4 study worksheet for offline reading and pen-and-paper practice.',
      printNowBtn: 'Print Now',
      downloadHtmlBtn: 'Download Printable Sheet (.html)',
      iframeNote:
        'Note: Inside embedded preview frames, the browser print dialog may be blocked. If nothing opens, click "Download Printable Sheet (.html)" and open the file in a browser tab (Ctrl+P / Cmd+P to save as PDF).',
      downloadSuccess: 'Printable worksheet downloaded! Open the .html file in any browser tab and press Ctrl+P (or Cmd+P) to print or save as PDF.',
      includedSectionsLabel: 'Included in this worksheet',
      includedItemsUnit: [
        'Unit header, level, topic & grammar focus',
        'Full English reading passage',
        'Vocabulary cards (English & Arabic meanings)',
        '5-checkbox word tracking table',
        'Speaking prompts with handwritten note lines',
      ],
      includedItemsPractice: [
        'Unit & learner header',
        'Target vocabulary with English & Arabic meanings',
        '5 empty pen checkboxes per word',
        'Space to write original practice sentences',
      ],
    },
    placement: {
      bannerEyebrow: '4-Skill CEFR Assessment · A0/A1 to C2',
      bannerTitle: 'Discover your CEFR level across Reading, Listening, Writing & Speaking',
      bannerSubtitle:
        'A guided 4-section diagnostic that evaluates comprehension, audio listening, writing, and live speech to pinpoint your ideal starting unit.',
      startTestBtn: 'Start 4-Skill Assessment',
      retakeTestBtn: 'Retake Assessment',
      lastResultPrefix: 'Overall',
      recommendedBadge: 'Recommended',
      modalTitle: '4-Skill CEFR English Assessment (A0/A1 – C2)',
      modalSubtitle: 'Reading · Listening · Writing · Speaking — Individual CEFR profile per skill',
      close: 'Close',
      sectionLabels: {
        reading: 'Reading & Use of English',
        listening: 'Listening',
        writing: 'Writing',
        speaking: 'Speaking',
      },
      sectionShortLabels: {
        reading: 'Reading',
        listening: 'Listening',
        writing: 'Writing',
        speaking: 'Speaking',
      },
      sectionSubtitles: {
        reading: '8 progressive questions covering passages, grammar, and natural collocations.',
        listening: 'Listen carefully without a transcript, then answer 5 comprehension questions.',
        writing: 'Write 2–5 English sentences per prompt so AI can evaluate grammar, range, and coherence.',
        speaking: 'Answer aloud with your microphone (or type below if mic is blocked) for fluency coaching.',
      },
      questionProgress: 'Question',
      answeredCount: 'answered',
      prevBtn: 'Previous',
      nextBtn: 'Next',
      nextSectionBtn: 'Continue to Next Skill',
      prevSectionBtn: 'Previous Skill',
      finishBtn: 'Evaluate All 4 Skills',
      evaluatingTitle: 'Evaluating your 4-skill CEFR profile...',
      evaluatingSubtitle: 'Analyzing Reading, Listening, Writing, and Speaking accuracy and fluency.',
      completeSectionHint: 'Answer all questions in this section to continue.',
      listeningPlayBtn: 'Play Audio',
      listeningPlayingBtn: 'Playing Audio...',
      listeningStopBtn: 'Stop',
      listeningReplaysLeft: 'Plays remaining',
      listeningNoReplays: 'Replay limit reached for this clip',
      listeningSlowSpeed: '0.8x Slow',
      listeningNormalSpeed: '1.0x Normal',
      listeningHiddenNote: 'Spoken transcript is hidden during Listening to measure real audio comprehension.',
      listeningReadyHint: 'Press Play Audio, listen closely, and choose the best answer below.',
      writingPlaceholderHint: 'Write 2–5 clear English sentences...',
      writingWordCount: 'words',
      writingRequiredHint: 'Please write a response for both prompts (at least a few words each) before continuing.',
      speakingMicStart: 'Record English Answer',
      speakingMicStop: 'Listening... (Click to Stop)',
      speakingFallbackLabel: 'Your spoken transcript (or typed fallback)',
      speakingFallbackPlaceholder: 'Click Record above to speak in English, or type your answer here if mic access is blocked...',
      speakingRequiredHint: 'Please record or type an answer for at least one speaking prompt to finish.',
      resultEyebrow: '4-Skill Assessment Complete',
      resultTitle: 'Your CEFR Profile Across All 4 Skills',
      overallScoreLabel: 'Reading & Listening',
      recommendedLevelLabel: 'Recommended Starting Point',
      recommendedTrackLabel: 'Suggested Track',
      trackCoreName: 'Core Track (01–12)',
      trackContinuationName: 'Continuation Track (13–24)',
      skillsBreakdownTitle: 'Individual CEFR Level by Skill',
      skillsBreakdownSubtitle: 'Reading, Listening, Writing, and Speaking are scored independently from A0/A1 to C2.',
      strongestSkillLabel: 'Strongest Skill',
      focusAreaLabel: 'Primary Focus Area',
      focusOnPrefix: 'Focus on',
      previousLevelPrefix: 'Previously',
      startAtPrefix: 'Start at',
      retakeBtn: 'Retake Assessment',
      reviewAnswersToggle: 'Review Reading & Listening Answer Key',
      hideAnswersToggle: 'Hide Answer Key',
      yourAnswerLabel: 'Your answer',
      correctAnswerLabel: 'Correct answer',
      transcriptLabel: 'Audio transcript',
      welcomeEyebrow: 'Welcome to Read to Speak · 4-Skill Placement',
      welcomeTitle: 'Let’s find your exact English level across all 4 skills',
      welcomeSubtitle:
        'Before diving into lessons, take a quick unified assessment that automatically guides you through Reading, Listening, Writing, and Speaking—so your starting unit matches you.',
      welcomeDurationHint: 'About 5 minutes · Automatic 4-step sequence · Saved to your progress history',
      welcomeStartBtn: 'Start Placement Test',
      welcomeSkipBtn: 'Skip for now',
      historyTitle: 'Assessment History & Comparison',
      historySubtitle: 'Compare your latest 4-skill CEFR profile with earlier attempts.',
      attemptLatestBadge: 'Latest',
      attemptPreviousBadge: 'Previous',
      attemptLabel: 'Attempt',
      stepLabel: 'Step',
    },
    studyPlan: {
      eyebrow: 'Adaptive Weekly Routine',
      title: 'My Personalized Study Plan',
      subtitle:
        'Built around your latest 4-Skills CEFR profile, daily schedule, and target domain with extra focus on your weakest skill.',
      detectedProfileTitle: 'Synced with your CEFR profile',
      detectedLevelLabel: 'Active level',
      detectedWeakestLabel: 'Extra focus skill',
      noAssessmentHint:
        'Using starter A1 defaults. Take the 4-Skills Assessment anytime to tailor this plan.',
      takeAssessmentLink: 'Assess my 4 skills',
      dailyTimeLabel: 'Daily Time',
      time15: '15 mins',
      time30: '30 mins',
      time45: '45+ mins',
      goalLabel: 'Primary Goal',
      goalGeneral: 'General Fluency (A1–C2)',
      goalBusiness: 'Business English',
      goalBanking: 'Banking & Finance',
      goalRisk: 'Risk Management',
      daysPerWeekLabel: 'Study Days per Week',
      days3: '3 Days / week',
      days5: '5 Days / week',
      days7: '7 Days / week',
      generateBtn: 'Generate My Study Plan',
      regenerateBtn: 'Regenerate / Update Plan',
      emptyTitle: 'Ready to build your weekly routine',
      emptySubtitle:
        'Choose your daily time, primary goal, and weekly study days above, then generate your actionable Day-by-Day checklist.',
      weeklyProgressTitle: 'Weekly Plan Progress',
      tasksCompletedLabel: 'tasks completed',
      streakLabel: 'Study Streak',
      streakUnitSingular: 'day',
      streakUnitPlural: 'days',
      streakInARow: 'in a row',
      startNowBtn: 'Start Now',
      completedDayBadge: 'Day Complete',
      weakestFocusBadge: 'Priority Focus',
      minShort: 'min',
      phaseLabels: {
        input: 'Input',
        vocabulary: 'Vocabulary',
        output: 'Output',
        review: 'Review',
      },
      outdatedNotice:
        'Your assessment level or weakest skill updated—click "Regenerate / Update Plan" to refresh your weekly routine.',
    },
  },
  ar: {
    brandName: 'اقرأ لتتحدث',
    brandSubtitle: 'المدخلات أولاً، المخرجات ثانياً',
    nav: {
      library: 'المنهج الدراسي',
      methodGuide: 'كيف تستخدم المنصة',
      placementTest: 'تحديد المستوى',
      searchPlaceholder: 'ابحث عن درس أو موضوع أو كلمة...',
      clearSearch: 'مسح البحث',
      wordsActivated: 'كلمة مفعّلة',
      unitsCompleted: 'وحدات',
      levelLabel: 'المستوى',
      allUnits: 'جميع الوحدات',
      backToUnits: 'جميع الوحدات',
      searchUnitsGroup: 'مطابقات الوحدات والنصوص',
      searchVocabGroup: 'مطابقات المفردات',
      searchNoResultsTitle: 'لا توجد نتائج',
      searchNoResultsDesc: 'جرّب البحث بكلمة أخرى بالعربية أو الإنجليزية في العناوين أو النصوص أو المفردات.',
      searchOpenVocabHint: 'يفتح تبويب المفردات',
      searchMatchedPassage: 'نص القراءة',
      searchMatchedGrammar: 'التركيز النحوي',
      searchMatchedTopic: 'الموضوع',
      bankingTag: 'البنوك والمصارف',
      businessTag: 'الأعمال',
    },
    levels: {
      'A0/A1': {
        label: 'A0/A1',
        subtitle: 'تمهيدي',
        description: 'التحيات الأساسية، الكلمات اليومية، وأساسيات المضارع البسيط.',
      },
      A1: {
        label: 'A1',
        subtitle: 'مبتدئ',
        description: 'عبارات يومية أساسية، جمل واضحة، وسرعة استماع هادئة 0.8x.',
      },
      A2: {
        label: 'A2',
        subtitle: 'أساسي',
        description: 'الروتين اليومي، الأحداث الماضية، السفر، وبناء القصص البسيطة.',
      },
      B1: {
        label: 'B1',
        subtitle: 'متوسط',
        description: 'ربط الأفكار، التعبير عن الرأي، والتعبيرات الشائعة بطلاقة متوازنة.',
      },
      B2: {
        label: 'B2',
        subtitle: 'فوق المتوسط',
        description: 'نقاشات العمل والمجتمع، المتلازمات اللفظية، والإقناع المتماسك.',
      },
      C1: {
        label: 'C1',
        subtitle: 'متقدم',
        description: 'الأسلوب الأكاديمي الدقيق، التحليل النقدي، والتخفيف التعبيري.',
      },
      C2: {
        label: 'C2',
        subtitle: 'إتقان',
        description: 'البلاغة الرفيعة، القراءة الأدبية العميقة، والدقة القريبة من المتحدث الأصلي.',
      },
    },
    dashboard: {
      heroEyebrow: 'منهجية المدخلات أولاً، المخرجات ثانياً',
      heroTitle: 'ابنِ طلاقتك في الإنجليزية من خلال القراءة الهادئة والمدروسة',
      heroSubtitle:
        'استوعب الإيقاع الطبيعي للغة عبر الاستماع المتكرر والقراءة المركزة قبل تفعيل المفردات في حديثك الفعلي.',
      selectLevel: 'المستوى الأوروبي',
      scopeGeneral: 'المنهج العام (A1–C2)',
      scopeBusiness: 'إنجليزية الأعمال',
      scopeStudyPlan: 'خطة المذاكرة',
      businessSubBanking: 'البنوك والمصارف',
      businessSubGeneral: 'إنجليزية الأعمال العامة',
      bankingDeptTitle: 'أقسام البنوك والمصارف',
      bankingDeptSubtitle:
        'مفتوح لجميع المستويات (A1–C2): ٧ وحدات متخصصة من أساسيات التعامل البنكي اليومي للمبتدئين حتى ائتمان الشركات والالتزام والخزانة التنفيذية.',
      businessDeptTitle: 'إنجليزية الأعمال العامة',
      businessDeptSubtitle:
        'مفتوح لجميع المستويات (A1–C2): ابدأ بأساسيات المكتب أو تصفّح وحدات التفاوض والقيادة والاقتصاد العالمي بحرية.',
      allLevelsBadge: 'جميع المستويات',
      levelFilterAll: 'الكل',
      levelFilterFoundation: 'A1–A2 · أساسيات',
      levelFilterProfessional: 'B1–B2 · مهني',
      levelFilterExecutive: 'C1–C2 · متقدم / تنفيذي',
      bandLabelA1A2: 'A1–A2 · أساسيات',
      bandLabelB1B2: 'B1–B2 · مهني',
      bandLabelC1C2: 'C1–C2 · تنفيذي',
      levelUpBadge: 'تحدٍ أعلى',
      trackCore: 'الأساسي (01–12)',
      trackContinuation: 'التكميلي (13–24)',
      unitLabel: 'الوحدة',
      grammarFocus: 'التركيز النحوي',
      wordsCount: 'كلمات',
      minRead: 'دقائق',
      listensCount: 'مرات استماع',
      activatedCount: 'مفعّلة',
      startUnit: 'ابدأ الوحدة',
      continueUnit: 'تابع التعلم',
      completedLabel: 'مكتملة',
      reviewUnit: 'مراجعة الوحدة',
      noUnitsTitle: 'لا توجد وحدات مطابقة في هذا العرض',
      noUnitsDesc: 'جرّب اختيار مستوى آخر أو التبديل بين المسارين أو مسح مربع البحث.',
      showAllLevels: 'إعادة ضبط البحث',
      currentLevelBadge: 'مستواك الحالي',
      recommendedNextBadge: 'مقترح لاحقاً',
      unlockModalTitlePrefix: 'استكشاف مستوى',
      unlockModalStayBtnPrefix: 'البقاء في',
      unlockModalExploreBtn: 'الدخول على أي حال',
      unlockModalCancel: 'إغلاق',
    },
    method: {
      bannerTitle: 'كيف تستخدم منصة Read to Speak',
      bannerSubtitle: 'دليل المراحل الثلاث وفق منهجية المدخلات أولاً، المخرجات ثانياً',
      expandLabel: 'عرض الدليل',
      collapseLabel: 'إخفاء الدليل',
      phase1Title: '١. المدخلات (INPUT)',
      phase1Tag: 'استيعاب الإيقاع والمعنى',
      phase1Steps: 'استمع (٣-٥ مرات) ← ظلّل الصوت (٣-٥ مرات) ← اقرأ بصوت عالٍ',
      phase1Desc:
        'شغّل المقطع الصوتي عدة مرات أثناء متابعة النص الإنجليزي، ثم ردّد الجمل بهدوء مع الصوت قبل قراءتها بصوت واضح.',
      phase2Title: '٢. المخرجات (OUTPUT)',
      phase2Tag: 'تفعيل المفردات عملياً',
      phase2Steps: 'ابنِ مفرداتك النشطة ← تحدث باستخدام الأسئلة',
      phase2Desc:
        'افهم الكلمات في سياقها، واحرص على استخدام كل كلمة مستهدفة ٥ مرات في جمل من إنشائك، ثم أجب عن أسئلة التحدث شفهياً.',
      phase3Title: '٣. المراجعة (REVIEW)',
      phase3Tag: 'التثبيت والصقل',
      phase3Steps: 'التكرار المتباعد وتتبع التقدم',
      phase3Desc:
        'تابع الكلمات المفعّلة عبر الوحدات، واطبع ورقة التدريب الخاصة بك، وراجع قواعدك وأسلوبك الطبيعي مع شريك الدراسة الذكي.',
    },
    lesson: {
      markComplete: 'تحديد الوحدة كمكتملة',
      completedStatus: 'تم إكمال الوحدة',
      audioTitle: 'صوت الدرس · مرحلة المدخلات',
      play: 'تشغيل النص',
      pause: 'إيقاف مؤقت',
      stop: 'إعادة',
      speedLabel: 'السرعة',
      speedAutoLabel: 'تلقائي',
      speedAutoHint: 'سرعة المستوى تلقائياً (0.80x للمبتدئ · 0.90x للمتوسط · 0.95x للمتقدم)',
      speedSavedHint: 'محفوظة ومطبّقة على جميع أزرار الاستماع والذكاء الاصطناعي',
      repeatGoal: 'كرر ٥ مرات',
      addListen: 'تسجيل استماع +١',
      printUnit: 'طباعة الوحدة',
      printPdfButton: 'طباعة / PDF',
      practiceWithAi: 'تدرّب مع الذكاء الاصطناعي',
      readingPassage: 'نص القراءة',
      readingTip: 'اضغط أو مرّر المؤشر فوق أي كلمة مظللة لعرض معناها.',
      highlightVocab: 'تظليل الكلمات',
      listenPronunciation: 'نطق الكلمة',
      arabicHelperLabel: 'المساعد العربي',
      showArabic: 'إظهار المعاني العربية',
      hideArabic: 'إخفاء المعاني العربية',
      tabVocabulary: 'المفردات',
      tabTracking: 'تتبع الكلمات',
      tabSpeaking: 'أسئلة التحدث',
      vocabExampleLabel: 'مثال في السياق',
      trackingIntro:
        'ضع علامة في مربع واحد في كل مرة تنطق أو تكتب جملة جديدة باستخدام الكلمة بشكل طبيعي. الهدف هو ٥ استخدامات لتفعيل كل كلمة.',
      trackingColWord: 'الكلمة المستهدفة',
      trackingColPos: 'نوع الكلمة',
      trackingColUses: 'الاستخدامات — الهدف ٥',
      trackingColProgress: 'التقدم',
      trackingColStatus: 'الحالة',
      activatedBadge: '✓ تم التفعيل',
      inProgressStatus: 'قيد التدريب',
      printPracticeSheet: 'طباعة ورقة التدريب الخاصة بي',
      speakingIntro:
        'أجب عن كل سؤال بصوت عالٍ بجمل إنجليزية كاملة، وحاول توظيف الكلمات المقترحة بشكل طبيعي.',
      speakingListenPrompt: 'الاستماع للسؤال',
      speakingUseWords: 'كلمات مقترحة للاستخدام:',
      speakingPracticeAi: 'تدرّب مع الذكاء الاصطناعي',
      showPassageArabic: 'إظهار الترجمة العربية',
      hidePassageArabic: 'إخفاء الترجمة العربية',
      starterHintLabel: 'بداية مقترحة للإجابة',
      useStarterBtn: 'استخدم هذه البداية',
      posLabels: {
        verb: 'فعل',
        noun: 'اسم',
        adjective: 'صفة',
        adverb: 'ظرف',
        phrase: 'تعبير',
      },
    },
    aiPartner: {
      badgeTitle: 'شريك الدراسة الذكي',
      subtitle: 'تحدّث أو اكتب إجابتك بالإنجليزية للحصول على تدقيق لغوي وفوري لمدى طبيعية الأسلوب.',
      close: 'إغلاق',
      choosePrompt: 'سؤال التحدث',
      freeTalk: 'تدريب حر (أي جملة باستخدام كلمات الوحدة)',
      targetWordsHint: 'حاول استخدام',
      voiceOn: 'تشغيل الميكروفون',
      listening: 'جارٍ الاستماع بالإنجليزية... تحدّث بوضوح',
      listeningButton: 'جاري الاستماع... (اضغط للإيقاف)',
      stopMic: 'إيقاف الميكروفون',
      micUnsupported:
        'التعرف الصوتي غير مدعوم في هذا المتصفح. جرّب فتح الصفحة في Chrome أو Edge، أو اكتب جملتك مباشرة أدناه.',
      micPermissionBlocked:
        'تم حظر الوصول إلى الميكروفون من قبل المتصفح أو إطار المعاينة. افتح التطبيق في علامة تبويب مستقلة واسمح بالميكروفون، أو اكتب جملتك مباشرة أدناه.',
      micNoSpeech:
        'لم يتم التقاط أي صوت. تأكد من قرب الميكروفون وتحدث بالإنجليزية بوضوح، أو اكتب جملتك أدناه.',
      micNoHardware:
        'لم يتم العثور على ميكروفون متصل بجهازك. يمكنك توصيل ميكروفون أو كتابة جملتك مباشرة أدناه.',
      micGenericError:
        'توقف الالتقاط الصوتي بشكل مفاجئ. تم الاحتفاظ بالنص أدناه ويمكنك المتابعة أو الكتابة مباشرة.',
      inputLabel: 'جملتك باللغة الإنجليزية',
      inputPlaceholder: 'تحدّث عبر الميكروفون أو اكتب جملتك الإنجليزية هنا...',
      evaluateBtn: 'تحقق من إنجليزيتي',
      evaluating: 'جارٍ التقييم...',
      clearBtn: 'مسح',
      grammarTitle: 'التدقيق اللغوي',
      grammarCorrect: 'صحيحة نحوياً',
      grammarNeedsFix: 'تحتاج إلى تصحيح',
      correctedLabel: 'الجملة المصححة',
      naturalnessTitle: 'الأسلوب الطبيعي',
      naturalnessGood: 'تبدو طبيعية جداً',
      naturalnessImprove: 'يمكن جعلها أكثر طبيعية',
      notNaturalLabel: 'غير طبيعي',
      fixedLabel: 'الأسلوب الطبيعي',
      targetWordsDetected: 'كلمات مستهدفة تم استخدامها',
      markWordsTracked: 'تسجيل استخدام +١ في تتبع الكلمات',
      wordsTrackedSuccess: 'تم التسجيل في تتبع الكلمات',
      trySampleBtn: 'جرّب جملة مثال',
      emptyPromptHint: 'تحدث أو اكتب إجابة للحصول على التدقيق اللغوي وفحص الأسلوب الطبيعي معاً.',
      bankingTrainerTitle: 'مدرب مصرفي أول · الشريك الذكي',
      bankingTrainerSubtitle:
        'يدقّق القواعد الإنجليزية، ودقة المصطلحات المصرفية، وصياغات الالتزام غير الاتهامية، واللباقة مع العملاء.',
      bankingEmptyHint:
        'تحدّث أو اكتب ردك المصرفي لتقييم دقة المصطلحات، وأسلوب الالتزام غير الاتهامي، ونبرة التعاطف المهني.',
    },
    bottomBar: {
      inThisLesson: 'في هذا الدرس',
      stepListen: '١. الاستماع',
      stepRead: '٢. القراءة والمفردات',
      stepTrack: '٣. تتبع الكلمات',
      stepSpeak: '٤. التحدث',
      stepAi: '٥. الشريك الذكي',
    },
    print: {
      unitSheetTitle: 'اقرأ لتتحدث — ورقة عمل الدرس للطباعة',
      practiceSheetTitle: 'اقرأ لتتحدث — ورقة تتبع المفردات الشخصية',
      nameLine: 'اسم المتعلم',
      dateLine: 'التاريخ',
      instructionsPractice: 'اكتب جملة أصلية لكل كلمة مستهدفة وضع علامة على استخداماتك الخمسة.',
      sentenceNotesHeader: 'جملي التدريبية',
      trackingSectionTitle: 'قائمة تتبع الكلمات (الهدف ٥ استخدامات)',
      trackingSectionHint: 'ضع علامة بالقلم في مربع واحد في كل مرة تستخدم فيها الكلمة تحدثاً أو كتابة.',
      notesLineLabel: 'ملاحظاتي / إجابتي:',
      modalTitle: 'طباعة الدرس أو حفظه بصيغة PDF',
      modalTitlePractice: 'طباعة أو حفظ ورقة التدريب',
      modalSubtitle: 'صدّر ورقة عمل مرتبة بمقاس A4 للدراسة الورقية والكتابة بالقلم دون اتصال.',
      printNowBtn: 'طباعة الآن',
      downloadHtmlBtn: 'تحميل ورقة قابلة للطباعة (.html)',
      iframeNote:
        'ملاحظة: داخل إطار المعاينة قد يحظر المتصفح نافذة الطباعة المباشرة. إذا لم تفتح النافذة، اضغط على "تحميل ورقة قابلة للطباعة (.html)" ثم افتح الملف في أي تبويب واضغط Ctrl+P للحفظ كـ PDF.',
      downloadSuccess: 'تم تحميل الورقة القابلة للطباعة! افتح ملف .html في أي تبويب متصفح واضغط Ctrl+P للطباعة أو الحفظ كـ PDF.',
      includedSectionsLabel: 'محتويات ورقة العمل',
      includedItemsUnit: [
        'ترويسة الوحدة والمستوى والموضوع والتركيز النحوي',
        'نص القراءة الإنجليزي الكامل',
        'بطاقات المفردات (المعنى الإنجليزي والعربي)',
        'جدول تتبع الكلمات مع ٥ مربعات فارغة للكتابة بالقلم',
        'أسئلة التحدث مع سطور فارغة للملاحظات اليدوية',
      ],
      includedItemsPractice: [
        'ترويسة الوحدة وبيانات المتعلم',
        'المفردات المستهدفة بالمعنيين الإنجليزي والعربي',
        '٥ مربعات فارغة لكل كلمة',
        'مساحة لكتابة جمل التدريب الأصلية',
      ],
    },
    placement: {
      bannerEyebrow: 'تقييم المهارات الأربع (CEFR) · A0/A1 إلى C2',
      bannerTitle: 'اكتشف مستواك الأوروبي في القراءة والاستماع والكتابة والتحدث',
      bannerSubtitle:
        'اختبار شامل من ٤ أقسام يقيس الفهم والاستماع الصوتي والكتابة والتحدث الفعلي لتحديد نقطة البداية الأنسب لك.',
      startTestBtn: 'ابدأ تقييم المهارات الأربع',
      retakeTestBtn: 'إعادة التقييم',
      lastResultPrefix: 'التوصية العامة',
      recommendedBadge: 'موصى به',
      modalTitle: 'تقييم الإنجليزية الشامل للمهارات الأربع (A0/A1 – C2)',
      modalSubtitle: 'القراءة · الاستماع · الكتابة · التحدث — مستوى CEFR مستقل لكل مهارة',
      close: 'إغلاق',
      sectionLabels: {
        reading: 'القراءة والفهم',
        listening: 'الاستماع',
        writing: 'الكتابة',
        speaking: 'التحدث',
      },
      sectionShortLabels: {
        reading: 'القراءة',
        listening: 'الاستماع',
        writing: 'الكتابة',
        speaking: 'التحدث',
      },
      sectionSubtitles: {
        reading: '٨ أسئلة متدرجة تغطي فهم النصوص القصيرة والقواعد والمتلازمات اللغوية.',
        listening: 'استمع بتركيز دون إظهار النص، ثم أجب عن ٥ أسئلة فهم متدرجة.',
        writing: 'اكتب ٢ إلى ٥ جمل إنجليزية لكل مهمة لتقييم القواعد والمفردات والترابط.',
        speaking: 'أجب بصوتك عبر الميكروفون (أو اكتب أدناه إذا كان محظوراً) لتقييم الطلاقة.',
      },
      questionProgress: 'السؤال',
      answeredCount: 'تمت الإجابة',
      prevBtn: 'السابق',
      nextBtn: 'التالي',
      nextSectionBtn: 'الانتقال للمهارة التالية',
      prevSectionBtn: 'المهارة السابقة',
      finishBtn: 'تقييم المهارات الأربع',
      evaluatingTitle: 'جارٍ تحليل مستواك في المهارات الأربع...',
      evaluatingSubtitle: 'يتم الآن تقييم القراءة والاستماع والكتابة والتحدث لإعداد توصيتك.',
      completeSectionHint: 'أجب عن جميع أسئلة هذا القسم للمتابعة.',
      listeningPlayBtn: 'تشغيل الصوت',
      listeningPlayingBtn: 'جارٍ التشغيل...',
      listeningStopBtn: 'إيقاف',
      listeningReplaysLeft: 'مرات التشغيل المتبقية',
      listeningNoReplays: 'استنفدت مرات إعادة التشغيل لهذا المقطع',
      listeningSlowSpeed: '0.8x بطيء',
      listeningNormalSpeed: '1.0x عادي',
      listeningHiddenNote: 'النص المنطوق مخفي أثناء اختبار الاستماع لقياس الفهم السماعي الحقيقي.',
      listeningReadyHint: 'اضغط "تشغيل الصوت"، استمع بانتباه، ثم اختر الإجابة الصحيحة أدناه.',
      writingPlaceholderHint: 'اكتب ٢ إلى ٥ جمل واضحة باللغة الإنجليزية...',
      writingWordCount: 'كلمة',
      writingRequiredHint: 'يرجى كتابة إجابة قصيرة لكل من المهمتين قبل المتابعة.',
      speakingMicStart: 'تسجيل الإجابة بالإنجليزية',
      speakingMicStop: 'جاري الاستماع... (اضغط للإيقاف)',
      speakingFallbackLabel: 'النص الملتقط بصوتك (أو البديل الكتابي)',
      speakingFallbackPlaceholder: 'اضغط زر التسجيل أعلاه للتحدث بالإنجليزية، أو اكتب إجابتك هنا إذا تعذر الميكروفون...',
      speakingRequiredHint: 'يرجى تسجيل أو كتابة إجابة لسؤال تحدث واحد على الأقل لإنهاء التقييم.',
      resultEyebrow: 'اكتمل تقييم المهارات الأربع',
      resultTitle: 'ملف مستواك الأوروبي عبر المهارات الأربع',
      overallScoreLabel: 'القراءة والاستماع',
      recommendedLevelLabel: 'نقطة البداية الموصى بها',
      recommendedTrackLabel: 'المسار المقترح',
      trackCoreName: 'المسار الأساسي (01–12)',
      trackContinuationName: 'المسار التكميلي (13–24)',
      skillsBreakdownTitle: 'مستوى CEFR المستقل لكل مهارة',
      skillsBreakdownSubtitle: 'يتم تقييم القراءة والاستماع والكتابة والتحدث بشكل مستقل من A0/A1 إلى C2.',
      strongestSkillLabel: 'أقوى مهارة',
      focusAreaLabel: 'أهم مهارة للتركيز',
      focusOnPrefix: 'ركّز على',
      previousLevelPrefix: 'سابقاً',
      startAtPrefix: 'ابدأ من مستوى',
      retakeBtn: 'إعادة التقييم',
      reviewAnswersToggle: 'مراجعة إجابات القراءة والاستماع',
      hideAnswersToggle: 'إخفاء مراجعة الإجابات',
      yourAnswerLabel: 'إجابتك',
      correctAnswerLabel: 'الإجابة الصحيحة',
      transcriptLabel: 'النص الصوتي المسموع',
      welcomeEyebrow: 'مرحباً بك في اقرأ لتتحدث · تحديد المستوى الشامل',
      welcomeTitle: 'لنحدّد مستواك الدقيق في الإنجليزية عبر المهارات الأربع',
      welcomeSubtitle:
        'قبل البدء بالوحدات، خُض تقييماً موحداً يقودك تلقائياً عبر القراءة والاستماع والكتابة والتحدث، لنضعك في نقطة البداية الأنسب لمستواك.',
      welcomeDurationHint: 'حوالي ٥ دقائق · ٤ مراحل متسلسلة تلقائياً · محفوظ في سجل التقييمات',
      welcomeStartBtn: 'ابدأ اختبار تحديد المستوى',
      welcomeSkipBtn: 'تخطي الآن',
      historyTitle: 'سجل التقييمات والمقارنة',
      historySubtitle: 'قارن أحدث نتائجك في المهارات الأربع مع محاولاتك السابقة.',
      attemptLatestBadge: 'الأحدث',
      attemptPreviousBadge: 'السابق',
      attemptLabel: 'المحاولة',
      stepLabel: 'الخطوة',
    },
    studyPlan: {
      eyebrow: 'روتين أسبوعي ذكي',
      title: 'خطتي الدراسية المخصصة',
      subtitle:
        'مبنية على أحدث نتائج اختبار المهارات الأربع ووقتك اليومي المتاح، مع تركيز إضافي على أضعف مهارة لديك.',
      detectedProfileTitle: 'متزامنة مع نتائج تحديد المستوى',
      detectedLevelLabel: 'المستوى الحالي',
      detectedWeakestLabel: 'مهارة التركيز الإضافي',
      noAssessmentHint:
        'تستخدم حالياً إعدادات البداية (A1). يمكنك إجراء اختبار المهارات الأربع في أي وقت لتخصيص الخطة بدقة.',
      takeAssessmentLink: 'تحديد مستواي الآن',
      dailyTimeLabel: 'الوقت اليومي المتاح',
      time15: '١٥ دقيقة',
      time30: '٣٠ دقيقة',
      time45: '٤٥+ دقيقة',
      goalLabel: 'الهدف الأساسي',
      goalGeneral: 'الطلاقة العامة (A1–C2)',
      goalBusiness: 'إنجليزية الأعمال',
      goalBanking: 'البنوك والمصارف',
      goalRisk: 'إدارة المخاطر',
      daysPerWeekLabel: 'أيام المذاكرة أسبوعياً',
      days3: '٣ أيام / أسبوع',
      days5: '٥ أيام / أسبوع',
      days7: '٧ أيام / أسبوع',
      generateBtn: 'إنشاء خطتي الدراسية',
      regenerateBtn: 'تحديث وإعادة إنشاء الخطة',
      emptyTitle: 'جاهز لبناء جدولك الأسبوعي',
      emptySubtitle:
        'اختر وقتك اليومي والهدف الأساسي وعدد الأيام أسبوعياً أعلاه، ثم أنشئ جدول المهام اليومية القابل للتنفيذ فوراً.',
      weeklyProgressTitle: 'تقدّم الخطة الأسبوعية',
      tasksCompletedLabel: 'مهام منجزة',
      streakLabel: 'سلسلة الالتزام',
      streakUnitSingular: 'يوم',
      streakUnitPlural: 'أيام',
      streakInARow: 'متتالية',
      startNowBtn: 'ابدأ الآن',
      completedDayBadge: 'يوم مكتمل',
      weakestFocusBadge: 'تركيز أولوي',
      minShort: 'د',
      phaseLabels: {
        input: 'المدخلات',
        vocabulary: 'المفردات',
        output: 'المخرجات',
        review: 'المراجعة',
      },
      outdatedNotice:
        'تم تحديث مستواك أو أضعف مهارة بعد التقييم الأخير — اضغط "تحديث وإعادة إنشاء الخطة" لمزامنة جدولك.',
    },
  },
};
