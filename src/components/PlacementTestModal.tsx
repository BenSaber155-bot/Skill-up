import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Headphones,
  History,
  Loader2,
  Mic,
  MicOff,
  PenLine,
  RotateCcw,
  Sparkles,
  Square,
  TrendingUp,
  Volume2,
  X,
  XCircle,
} from 'lucide-react';
import type { Translations } from '../data/i18n';
import {
  CEFR_ORDER,
  LISTENING_MAX_REPLAYS,
  LISTENING_QUESTIONS,
  READING_QUESTIONS,
  scoreObjectiveSection,
  SPEAKING_PROMPTS,
  WRITING_PROMPTS,
} from '../data/placementTest';
import type {
  AssessmentSkill,
  CefrLevel,
  PlacementResult,
  TrackType,
  UiLang,
} from '../types';
import { evaluateFourSkillsLocally } from '../utils/localEvaluator';
import { speakWithCallbacks, stopSpeech } from '../utils/speech';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
  message?: string;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface PlacementTestModalProps {
  t: Translations;
  uiLang: UiLang;
  isOpen: boolean;
  isOnboarding?: boolean;
  assessmentHistory: PlacementResult[];
  onClose: () => void;
  onSkipOnboarding?: () => void;
  onCompleteTest: (result: PlacementResult) => void;
  onApplyRecommendation: (level: CefrLevel, track: TrackType) => void;
}

const SECTIONS: AssessmentSkill[] = ['reading', 'listening', 'writing', 'speaking'];

const SKILL_ICONS: Record<AssessmentSkill, typeof BookOpen> = {
  reading: BookOpen,
  listening: Headphones,
  writing: PenLine,
  speaking: Mic,
};

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

function formatShortDate(iso: string, uiLang: UiLang): string {
  try {
    return new Intl.DateTimeFormat(uiLang === 'ar' ? 'ar-EG' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function PlacementTestModal({
  t,
  uiLang,
  isOpen,
  isOnboarding = false,
  assessmentHistory,
  onClose,
  onSkipOnboarding,
  onCompleteTest,
  onApplyRecommendation,
}: PlacementTestModalProps) {
  const latestSaved = assessmentHistory[0] ?? null;

  // In onboarding mode, start on welcome screen; in modal mode, show latest result if history exists, else go straight to Section 1
  const [showWelcome, setShowWelcome] = useState(isOnboarding);
  const [section, setSection] = useState<AssessmentSkill>('reading');
  const [readingIndex, setReadingIndex] = useState(0);
  const [listeningIndex, setListeningIndex] = useState(0);

  const [readingAnswers, setReadingAnswers] = useState<Record<string, number>>({});
  const [listeningAnswers, setListeningAnswers] = useState<Record<string, number>>({});
  const [listeningPlays, setListeningPlays] = useState<Record<string, number>>({});
  const [listeningSpeed, setListeningSpeed] = useState<0.8 | 1.0>(1.0);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const [writingAnswers, setWritingAnswers] = useState<Record<string, string>>({
    w01: '',
    w02: '',
  });
  const [speakingAnswers, setSpeakingAnswers] = useState<Record<string, string>>({
    s01: '',
    s02: '',
  });

  // Web Speech API state for Section 4 (Speaking)
  const [recordingPromptId, setRecordingPromptId] = useState<string | null>(null);
  const [micSupported, setMicSupported] = useState(true);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const baseTextRef = useRef('');
  const manualStopRef = useRef(false);

  const [isEvaluating, setIsEvaluating] = useState(false);
  const [activeResult, setActiveResult] = useState<PlacementResult | null>(null);
  const [showReview, setShowReview] = useState(false);

  const stopMicCleanly = () => {
    manualStopRef.current = true;
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore already stopped
    }
    setRecordingPromptId(null);
  };

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    if (!win.SpeechRecognition && !win.webkitSpeechRecognition) {
      setMicSupported(false);
    }
    return () => {
      stopSpeech();
      stopMicCleanly();
    };
  }, []);

  useEffect(() => {
    const visible = isOnboarding || isOpen;
    if (visible) {
      setShowReview(false);
      setMicNotice(null);

      const hasInProgressAnswers =
        Object.keys(readingAnswers).length > 0 ||
        Object.keys(listeningAnswers).length > 0 ||
        Object.values(writingAnswers).some((v) => v.trim().length > 0) ||
        Object.values(speakingAnswers).some((v) => v.trim().length > 0);

      if (isOnboarding) {
        if (!hasInProgressAnswers && !activeResult) {
          setShowWelcome(true);
        }
      } else {
        setShowWelcome(false);
        if (latestSaved && !hasInProgressAnswers) {
          setActiveResult(latestSaved);
        } else if (!latestSaved && !activeResult) {
          setActiveResult(null);
        }
      }
    } else {
      stopSpeech();
      setIsAudioPlaying(false);
      stopMicCleanly();
    }
  }, [isOpen, isOnboarding, latestSaved]);

  if (!isOpen && !isOnboarding) return null;

  const readingAnsweredCount = Object.keys(readingAnswers).length;
  const readingComplete = readingAnsweredCount === READING_QUESTIONS.length;

  const listeningAnsweredCount = Object.keys(listeningAnswers).length;
  const listeningComplete = listeningAnsweredCount === LISTENING_QUESTIONS.length;

  const writingComplete = WRITING_PROMPTS.every(
    (p) => countWords(writingAnswers[p.id] || '') >= 3,
  );
  const speakingComplete = SPEAKING_PROMPTS.some(
    (p) => countWords(speakingAnswers[p.id] || '') >= 3,
  );

  // Unified sequential progress across all 4 sections (17 total steps)
  const totalSteps =
    READING_QUESTIONS.length +
    LISTENING_QUESTIONS.length +
    WRITING_PROMPTS.length +
    SPEAKING_PROMPTS.length;

  let currentUnifiedStep = 1;
  if (section === 'reading') {
    currentUnifiedStep = readingIndex + 1;
  } else if (section === 'listening') {
    currentUnifiedStep = READING_QUESTIONS.length + listeningIndex + 1;
  } else if (section === 'writing') {
    const filledWriting = WRITING_PROMPTS.filter(
      (p) => countWords(writingAnswers[p.id] || '') >= 3,
    ).length;
    currentUnifiedStep =
      READING_QUESTIONS.length + LISTENING_QUESTIONS.length + Math.max(1, filledWriting);
  } else {
    const filledSpeaking = SPEAKING_PROMPTS.filter(
      (p) => countWords(speakingAnswers[p.id] || '') >= 3,
    ).length;
    currentUnifiedStep =
      READING_QUESTIONS.length +
      LISTENING_QUESTIONS.length +
      WRITING_PROMPTS.length +
      Math.max(1, filledSpeaking);
  }

  const overallProgressPercent = activeResult
    ? 100
    : showWelcome
    ? 0
    : Math.min(98, Math.max(6, Math.round((currentUnifiedStep / totalSteps) * 100)));

  const currentSectionIndex = SECTIONS.indexOf(section);

  const advanceToSection = (nextSection: AssessmentSkill) => {
    stopSpeech();
    setIsAudioPlaying(false);
    stopMicCleanly();
    setSection(nextSection);
  };

  const handleStartFromWelcome = () => {
    setShowWelcome(false);
    setActiveResult(null);
    setSection('reading');
    setReadingIndex(0);
  };

  const handlePlayListeningClip = (questionId: string, script: string) => {
    if (isAudioPlaying) {
      stopSpeech();
      setIsAudioPlaying(false);
      return;
    }

    const used = listeningPlays[questionId] ?? 0;
    if (used >= LISTENING_MAX_REPLAYS) return;

    const started = speakWithCallbacks(script, listeningSpeed, {
      onStart: () => setIsAudioPlaying(true),
      onEnd: () => setIsAudioPlaying(false),
      onError: () => setIsAudioPlaying(false),
    });

    if (started) {
      setListeningPlays((prev) => ({
        ...prev,
        [questionId]: (prev[questionId] ?? 0) + 1,
      }));
    }
  };

  const mapMicErrorToMessage = (code: string | undefined): string => {
    if (
      code === 'not-allowed' ||
      code === 'service-not-allowed' ||
      code === 'NotAllowedError' ||
      code === 'SecurityError'
    ) {
      return t.aiPartner.micPermissionBlocked;
    }
    if (code === 'no-speech') {
      return t.aiPartner.micNoSpeech;
    }
    if (code === 'audio-capture' || code === 'NotFoundError' || code === 'NotReadableError') {
      return t.aiPartner.micNoHardware;
    }
    return t.aiPartner.micGenericError;
  };

  const handleToggleMicForPrompt = async (promptId: string) => {
    if (recordingPromptId === promptId) {
      stopMicCleanly();
      return;
    }

    if (recordingPromptId && recordingPromptId !== promptId) {
      stopMicCleanly();
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const RecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!RecognitionCtor) {
      setMicSupported(false);
      setMicNotice(t.aiPartner.micUnsupported);
      return;
    }

    setMicNotice(null);

    if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch (permErr: unknown) {
        const errName = permErr instanceof Error ? permErr.name : 'not-allowed';
        setMicNotice(mapMicErrorToMessage(errName));
        setRecordingPromptId(null);
        return;
      }
    }

    const recognition = new RecognitionCtor();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = true;

    baseTextRef.current = (speakingAnswers[promptId] || '').trim();
    manualStopRef.current = false;

    recognition.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = 0; i < event.results.length; i++) {
        const piece = event.results[i][0]?.transcript ?? '';
        if (event.results[i].isFinal) {
          finalChunk += piece + ' ';
        } else {
          interimChunk += piece + ' ';
        }
      }
      const spoken = `${finalChunk}${interimChunk}`.replace(/\s+/g, ' ').trim();
      const combined = baseTextRef.current
        ? spoken
          ? `${baseTextRef.current} ${spoken}`
          : baseTextRef.current
        : spoken;
      setSpeakingAnswers((prev) => ({
        ...prev,
        [promptId]: combined,
      }));
    };

    recognition.onerror = (event) => {
      if (manualStopRef.current && event.error === 'aborted') {
        setRecordingPromptId(null);
        return;
      }
      setMicNotice(mapMicErrorToMessage(event.error));
      setRecordingPromptId(null);
    };

    recognition.onend = () => {
      setRecordingPromptId(null);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setRecordingPromptId(promptId);
    } catch (startErr: unknown) {
      const errName = startErr instanceof Error ? startErr.name : undefined;
      setMicNotice(mapMicErrorToMessage(errName));
      setRecordingPromptId(null);
    }
  };

  const handleSubmitAssessment = async () => {
    if (!speakingComplete || isEvaluating) return;

    stopSpeech();
    setIsAudioPlaying(false);
    stopMicCleanly();
    setIsEvaluating(true);

    const readingScore = scoreObjectiveSection(READING_QUESTIONS, readingAnswers);
    const listeningScore = scoreObjectiveSection(LISTENING_QUESTIONS, listeningAnswers);

    const writingPayload = WRITING_PROMPTS.map((p) => ({
      prompt: p.promptEn,
      answer: (writingAnswers[p.id] || '').trim(),
    }));
    const speakingPayload = SPEAKING_PROMPTS.map((p) => ({
      prompt: p.promptEn,
      answer: (speakingAnswers[p.id] || '').trim(),
    }));

    try {
      const response = await fetch('/api/evaluate-placement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reading: readingScore,
          listening: listeningScore,
          writingResponses: writingPayload,
          speakingResponses: speakingPayload,
        }),
      });

      if (!response.ok) {
        throw new Error('Placement evaluation failed');
      }

      const data = (await response.json()) as PlacementResult;
      if (!data?.skills?.reading || !data?.skills?.speaking) {
        throw new Error('Invalid placement evaluation payload');
      }

      const savedRecord: PlacementResult = {
        ...data,
        id: `assess_${Date.now()}`,
      };
      setActiveResult(savedRecord);
      onCompleteTest(savedRecord);
    } catch {
      const fallback = evaluateFourSkillsLocally({
        reading: readingScore,
        listening: listeningScore,
        writingResponses: writingPayload.map((item) => item.answer),
        speakingResponses: speakingPayload.map((item) => item.answer),
      });
      const savedRecord: PlacementResult = {
        ...fallback,
        id: `assess_${Date.now()}`,
      };
      setActiveResult(savedRecord);
      onCompleteTest(savedRecord);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleRetake = () => {
    stopSpeech();
    setIsAudioPlaying(false);
    stopMicCleanly();
    setShowWelcome(false);
    setSection('reading');
    setReadingIndex(0);
    setListeningIndex(0);
    setReadingAnswers({});
    setListeningAnswers({});
    setListeningPlays({});
    setWritingAnswers({ w01: '', w02: '' });
    setSpeakingAnswers({ s01: '', s02: '' });
    setActiveResult(null);
    setShowReview(false);
    setMicNotice(null);
  };

  const currentReadingQ = READING_QUESTIONS[readingIndex];
  const currentListeningQ = LISTENING_QUESTIONS[listeningIndex];
  const currentClipPlays = currentListeningQ
    ? listeningPlays[currentListeningQ.id] ?? 0
    : 0;
  const currentClipRemaining = Math.max(0, LISTENING_MAX_REPLAYS - currentClipPlays);

  // Use the latest saved entry (which preserves previousSkills) if available
  const displayResult =
    activeResult &&
    latestSaved &&
    activeResult.completedAt === latestSaved.completedAt
      ? latestSaved
      : activeResult;

  const cardBody = (
    <>
      {/* Header Bar */}
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B365D] text-amber-300 shrink-0">
            <Award className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2
              id="placement-modal-title"
              className="text-sm sm:text-base font-bold text-slate-900 truncate"
            >
              {t.placement.modalTitle}
            </h2>
            <p className="text-xs text-slate-500 truncate">{t.placement.modalSubtitle}</p>
          </div>
        </div>

        {isOnboarding && onSkipOnboarding && !displayResult ? (
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              stopMicCleanly();
              onSkipOnboarding();
            }}
            className="text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.placement.welcomeSkipBtn}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              stopSpeech();
              stopMicCleanly();
              onClose();
            }}
            aria-label={t.placement.close}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer shrink-0"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Unified Sequential Progress Bar */}
      {!showWelcome && (
        <div className="h-1.5 w-full bg-slate-200">
          <div
            className="h-full bg-[#4A7C59] transition-all duration-300"
            style={{ width: `${overallProgressPercent}%` }}
          />
        </div>
      )}

      {showWelcome ? (
        /* ================= ONBOARDING WELCOME SCREEN ================= */
        <div className="p-6 sm:p-10 space-y-8">
          <div className="max-w-2xl mx-auto text-center space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4A7C59]">
              {t.placement.welcomeEyebrow}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 leading-tight [text-wrap:balance]">
              {t.placement.welcomeTitle}
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600">
              {t.placement.welcomeSubtitle}
            </p>
          </div>

          {/* Read-only 4-stage sequential preview (NO manual picker) */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SECTIONS.map((sec, idx) => {
              const Icon = SKILL_ICONS[sec];
              return (
                <div
                  key={sec}
                  className="rounded-xl border border-slate-200/90 bg-white p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B365D]/8 text-[#1B365D]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-mono-tabular text-xs font-semibold text-slate-400">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    {t.placement.sectionLabels[sec]}
                  </div>
                  <p className="text-xs leading-relaxed text-slate-500">
                    {t.placement.sectionSubtitles[sec]}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="flex flex-col items-center gap-3 text-center pt-1">
            <p className="text-xs text-slate-500">{t.placement.welcomeDurationHint}</p>

            <button
              type="button"
              onClick={handleStartFromWelcome}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1B365D] px-7 py-3 text-sm font-semibold text-white hover:bg-[#152a49] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span>{t.placement.welcomeStartBtn}</span>
              <ArrowRight
                className={`h-4 w-4 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {onSkipOnboarding && (
              <button
                type="button"
                onClick={onSkipOnboarding}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-4 cursor-pointer py-1"
              >
                {t.placement.welcomeSkipBtn}
              </button>
            )}
          </div>
        </div>
      ) : isEvaluating ? (
        /* ================= EVALUATING LOADER ================= */
        <div className="p-10 sm:p-14 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1B365D]/10 text-[#1B365D]">
            <Loader2 className="h-7 w-7 animate-spin" aria-hidden="true" />
          </div>
          <h3 className="font-display text-xl font-semibold text-slate-900">
            {t.placement.evaluatingTitle}
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            {t.placement.evaluatingSubtitle}
          </p>
        </div>
      ) : displayResult ? (
        /* ================= 4-SKILL RESULTS & HISTORY DASHBOARD ================= */
        <div className="p-5 sm:p-6 space-y-6">
          {/* Overall Summary & Recommendation Banner */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#4A7C59]">
                  {t.placement.resultEyebrow}
                </p>
                <h3 className="font-display text-2xl font-semibold text-slate-900">
                  {t.placement.resultTitle}
                </h3>
                <p className="text-sm leading-relaxed text-slate-600">
                  {uiLang === 'ar' ? displayResult.summaryAr : displayResult.summaryEn}
                </p>
              </div>

              <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-[#F8F7F2] px-4 py-3 shrink-0 self-start">
                <div className="text-center">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase">
                    {t.placement.overallScoreLabel}
                  </div>
                  <div className="font-mono-tabular text-xl font-bold text-[#1B365D]">
                    {displayResult.readingCorrect + displayResult.listeningCorrect}/
                    {displayResult.readingTotal + displayResult.listeningTotal}
                  </div>
                </div>
              </div>
            </div>

            {/* Recommendation Cards */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#1B365D]/20 bg-[#1B365D]/[0.04] p-4 space-y-1">
                <span className="text-xs font-semibold text-slate-500">
                  {t.placement.recommendedLevelLabel}
                </span>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono-tabular text-2xl font-bold text-[#1B365D]">
                    {displayResult.recommendedLevel}
                  </span>
                  <span className="text-sm font-semibold text-slate-700">
                    {t.levels[displayResult.recommendedLevel].subtitle}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  {t.placement.focusOnPrefix}{' '}
                  <span className="font-semibold text-amber-800">
                    {t.placement.sectionShortLabels[displayResult.weakestSkill]}
                  </span>
                </p>
              </div>

              <div className="rounded-xl border border-[#4A7C59]/25 bg-[#EDF4EE]/60 p-4 space-y-1">
                <span className="text-xs font-semibold text-slate-500">
                  {t.placement.recommendedTrackLabel}
                </span>
                <div className="text-base font-bold text-[#2F593C]">
                  {displayResult.recommendedTrack === 'continuation'
                    ? t.placement.trackContinuationName
                    : t.placement.trackCoreName}
                </div>
                <p className="text-xs text-slate-600">
                  {t.levels[displayResult.recommendedLevel].description}
                </p>
              </div>
            </div>

            {/* Strength & Weakness Highlight Pair */}
            <div className="grid gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-xl border border-[#4A7C59]/25 bg-[#EDF4EE]/45 p-3.5 space-y-1">
                <span className="font-semibold text-[#2F593C]">
                  {t.placement.strongestSkillLabel} ·{' '}
                  {t.placement.sectionShortLabels[displayResult.strongestSkill]}
                </span>
                <p className="text-slate-700 leading-relaxed">
                  {uiLang === 'ar' ? displayResult.strengthsAr : displayResult.strengthsEn}
                </p>
              </div>
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1">
                <span className="font-semibold text-amber-900">
                  {t.placement.focusAreaLabel} ·{' '}
                  {t.placement.sectionShortLabels[displayResult.weakestSkill]}
                </span>
                <p className="text-slate-700 leading-relaxed">
                  {uiLang === 'ar' ? displayResult.focusAreaAr : displayResult.focusAreaEn}
                </p>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  onApplyRecommendation(
                    displayResult.targetCefrLevel,
                    displayResult.recommendedTrack,
                  )
                }
                className="inline-flex items-center gap-2 rounded-xl bg-[#1B365D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#152a49] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <span>
                  {t.placement.startAtPrefix} {displayResult.recommendedLevel}
                </span>
                <ArrowRight
                  className={`h-4 w-4 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={handleRetake}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.placement.retakeBtn}</span>
              </button>
            </div>
          </section>

          {/* 4-Skill Individual CEFR Breakdown Grid */}
          <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-4">
            <div>
              <h4 className="text-sm font-bold text-slate-900">
                {t.placement.skillsBreakdownTitle}
              </h4>
              <p className="text-xs text-slate-500">{t.placement.skillsBreakdownSubtitle}</p>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              {SECTIONS.map((skillKey) => {
                const skillData = displayResult.skills[skillKey];
                const Icon = SKILL_ICONS[skillKey];
                const prevLevel = displayResult.previousSkills?.[skillKey];
                const improved =
                  prevLevel &&
                  CEFR_ORDER[skillData.level] > CEFR_ORDER[prevLevel];
                const isStrongest = displayResult.strongestSkill === skillKey;
                const isWeakest = displayResult.weakestSkill === skillKey;
                const rankBarPercent = Math.round(
                  ((CEFR_ORDER[skillData.level] + 1) / 7) * 100,
                );

                return (
                  <div
                    key={skillKey}
                    className="rounded-xl border border-slate-200/90 bg-[#F8F7F2]/65 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white border border-slate-200 text-[#1B365D] shrink-0">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <div className="text-sm font-bold text-slate-900">
                            {t.placement.sectionShortLabels[skillKey]}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {t.levels[skillData.level].subtitle}
                          </div>
                        </div>
                      </div>

                      <div className="text-end shrink-0">
                        <span className="font-mono-tabular inline-block rounded-lg bg-[#1B365D] px-2.5 py-1 text-xs font-bold text-white">
                          {skillData.level}
                        </span>
                        {prevLevel && (
                          <div
                            className={`mt-1 inline-flex items-center gap-1 text-[10px] font-semibold ${
                              improved ? 'text-[#4A7C59]' : 'text-slate-500'
                            }`}
                          >
                            {improved && <TrendingUp className="h-3 w-3" aria-hidden="true" />}
                            <span>
                              {t.placement.previousLevelPrefix} {prevLevel}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* CEFR Scale Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                        <span>
                          {isStrongest
                            ? t.placement.strongestSkillLabel
                            : isWeakest
                            ? t.placement.focusAreaLabel
                            : t.levels[skillData.level].label}
                        </span>
                        <span className="font-mono-tabular font-semibold text-slate-700">
                          {skillData.scorePercent}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            isStrongest
                              ? 'bg-[#4A7C59]'
                              : isWeakest
                              ? 'bg-amber-600'
                              : 'bg-[#1B365D]'
                          }`}
                          style={{ width: `${Math.max(12, rankBarPercent)}%` }}
                        />
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-slate-600">
                      {uiLang === 'ar' ? skillData.feedbackAr : skillData.feedbackEn}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Assessment History & Previous vs Latest Comparison */}
          {assessmentHistory.length > 0 && (
            <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-4">
              <div className="flex items-start gap-2.5">
                <History className="h-5 w-5 text-[#1B365D] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    {t.placement.historyTitle}
                  </h4>
                  <p className="text-xs text-slate-500">{t.placement.historySubtitle}</p>
                </div>
              </div>

              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200/80 overflow-hidden">
                {assessmentHistory.map((attempt, idx) => {
                  const attemptNumber = assessmentHistory.length - idx;
                  const isLatest = idx === 0;
                  const isPrevious = idx === 1;

                  return (
                    <div
                      key={attempt.id ?? `${attempt.completedAt}-${idx}`}
                      className={`p-3.5 sm:p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between ${
                        isLatest ? 'bg-[#F8F7F2]/80' : 'bg-white'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono-tabular font-bold text-slate-900">
                            {t.placement.attemptLabel} #{attemptNumber}
                          </span>
                          {isLatest && (
                            <span className="font-semibold text-[#4A7C59]">
                              · {t.placement.attemptLatestBadge}
                            </span>
                          )}
                          {isPrevious && (
                            <span className="font-semibold text-amber-800">
                              · {t.placement.attemptPreviousBadge}
                            </span>
                          )}
                          <span aria-hidden="true" className="text-slate-300">·</span>
                          <span className="font-mono-tabular font-semibold text-[#1B365D]">
                            {attempt.recommendedLevel}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 tabular-nums">
                          {formatShortDate(attempt.completedAt, uiLang)}
                        </p>
                      </div>

                      <div className="grid grid-cols-4 gap-2 text-center">
                        {SECTIONS.map((sk) => (
                          <div
                            key={sk}
                            className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5"
                          >
                            <div className="text-[10px] text-slate-500 truncate">
                              {t.placement.sectionShortLabels[sk]}
                            </div>
                            <div className="font-mono-tabular text-xs font-bold text-slate-900">
                              {attempt.skills[sk].level}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Optional Reading & Listening Answer Key Review (only when answered in current session) */}
          {readingComplete && listeningComplete && (
            <section className="rounded-2xl border border-slate-200/90 bg-white overflow-hidden">
              <button
                type="button"
                onClick={() => setShowReview((v) => !v)}
                className="w-full flex items-center justify-between px-5 py-4 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <span>
                  {showReview
                    ? t.placement.hideAnswersToggle
                    : t.placement.reviewAnswersToggle}
                </span>
                {showReview ? (
                  <ChevronUp className="h-4 w-4 text-slate-500" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-500" />
                )}
              </button>

              {showReview && (
                <div className="divide-y divide-slate-100 border-t border-slate-100 px-5 py-2">
                  {READING_QUESTIONS.map((q, idx) => {
                    const userIdx = readingAnswers[q.id];
                    const isRight = userIdx === q.correctIndex;
                    return (
                      <div key={q.id} className="py-4 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono-tabular font-semibold text-[#1B365D]">
                            {t.placement.sectionShortLabels.reading} #{idx + 1} · {q.band}
                          </span>
                          {isRight ? (
                            <CheckCircle2 className="h-4 w-4 text-[#4A7C59]" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-700" />
                          )}
                        </div>
                        <p dir="ltr" className="font-english text-sm font-medium text-slate-900 text-left">
                          {q.prompt}
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                          <span className={isRight ? 'text-[#4A7C59] font-semibold' : 'text-rose-700'}>
                            {t.placement.yourAnswerLabel}:{' '}
                            <span dir="ltr" className="font-english">
                              {userIdx !== undefined ? q.options[userIdx] : '—'}
                            </span>
                          </span>
                          {!isRight && (
                            <span className="text-[#4A7C59] font-semibold">
                              {t.placement.correctAnswerLabel}:{' '}
                              <span dir="ltr" className="font-english">
                                {q.options[q.correctIndex]}
                              </span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed text-slate-600">
                          {uiLang === 'ar' ? q.explanationAr : q.explanationEn}
                        </p>
                      </div>
                    );
                  })}

                  {LISTENING_QUESTIONS.map((q, idx) => {
                    const userIdx = listeningAnswers[q.id];
                    const isRight = userIdx === q.correctIndex;
                    return (
                      <div key={q.id} className="py-4 space-y-2">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono-tabular font-semibold text-[#1B365D]">
                            {t.placement.sectionShortLabels.listening} #{idx + 1} · {q.band}
                          </span>
                          {isRight ? (
                            <CheckCircle2 className="h-4 w-4 text-[#4A7C59]" />
                          ) : (
                            <XCircle className="h-4 w-4 text-rose-700" />
                          )}
                        </div>
                        <p dir="ltr" className="font-english text-xs italic text-slate-500 text-left bg-[#F8F7F2] rounded-lg px-3 py-2">
                          {t.placement.transcriptLabel}: &ldquo;{q.audioScript}&rdquo;
                        </p>
                        <p dir="ltr" className="font-english text-sm font-medium text-slate-900 text-left">
                          {q.prompt}
                        </p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
                          <span className={isRight ? 'text-[#4A7C59] font-semibold' : 'text-rose-700'}>
                            {t.placement.yourAnswerLabel}:{' '}
                            <span dir="ltr" className="font-english">
                              {userIdx !== undefined ? q.options[userIdx] : '—'}
                            </span>
                          </span>
                          {!isRight && (
                            <span className="text-[#4A7C59] font-semibold">
                              {t.placement.correctAnswerLabel}:{' '}
                              <span dir="ltr" className="font-english">
                                {q.options[q.correctIndex]}
                              </span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed text-slate-600">
                          {uiLang === 'ar' ? q.explanationAr : q.explanationEn}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      ) : (
        /* ================= UNIFIED SEQUENTIAL 4-SECTION RUNNER ================= */
        <div className="p-5 sm:p-6 space-y-5">
          {/* Read-only 4-Skill Progress Indicator (No manual skill selection) */}
          <div
            aria-label="Assessment progress"
            className="grid grid-cols-2 gap-2 sm:grid-cols-4"
          >
            {SECTIONS.map((sec, idx) => {
              const Icon = SKILL_ICONS[sec];
              const isCurrent = section === sec;
              const isPassed = idx < currentSectionIndex;

              return (
                <div
                  key={sec}
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-start ${
                    isCurrent
                      ? 'border-[#1B365D] bg-[#1B365D] text-white'
                      : isPassed
                      ? 'border-[#4A7C59]/35 bg-[#EDF4EE] text-[#2F593C]'
                      : 'border-slate-200 bg-white text-slate-400'
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold shrink-0 ${
                      isCurrent
                        ? 'bg-white/15 text-white'
                        : isPassed
                        ? 'bg-[#4A7C59] text-white'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {isPassed ? (
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="font-mono-tabular text-[10px] opacity-80">
                      0{idx + 1}/04
                    </div>
                    <div className="text-xs font-semibold truncate">
                      {t.placement.sectionShortLabels[sec]}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Section Header + Unified Step Counter */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 pb-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {t.placement.sectionLabels[section]}
              </h3>
              <p className="text-xs text-slate-600">
                {t.placement.sectionSubtitles[section]}
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-semibold text-[#1B365D] shrink-0">
              {t.placement.stepLabel} {currentUnifiedStep}/{totalSteps}
            </span>
          </div>

          {/* ================= SECTION 1: READING & USE OF ENGLISH ================= */}
          {section === 'reading' && currentReadingQ && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono-tabular font-bold text-[#1B365D]">
                  {t.placement.questionProgress} {readingIndex + 1} / {READING_QUESTIONS.length}
                </span>
                <span className="font-semibold text-amber-800">
                  {currentReadingQ.band} ·{' '}
                  {uiLang === 'ar' ? currentReadingQ.skillTagAr : currentReadingQ.skillTagEn}
                </span>
              </div>

              <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-4">
                {currentReadingQ.passage && (
                  <div
                    dir="ltr"
                    className="rounded-xl border border-slate-200 bg-[#F8F7F2] p-4 font-english text-sm sm:text-base leading-relaxed text-slate-800 text-left"
                  >
                    {currentReadingQ.passage}
                  </div>
                )}

                <p
                  dir="ltr"
                  className="font-english text-base sm:text-lg font-medium leading-relaxed text-slate-900 text-left"
                >
                  {currentReadingQ.prompt}
                </p>

                <div dir="ltr" className="grid gap-2.5 text-left">
                  {currentReadingQ.options.map((option, optIdx) => {
                    const isSelected = readingAnswers[currentReadingQ.id] === optIdx;
                    const letter = String.fromCharCode(65 + optIdx);
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setReadingAnswers((prev) => ({
                            ...prev,
                            [currentReadingQ.id]: optIdx,
                          }))
                        }
                        aria-pressed={isSelected}
                        className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-[#1B365D] bg-[#1B365D]/[0.06] text-slate-900 font-semibold'
                            : 'border-slate-200 bg-[#F8F7F2]/70 text-slate-800 hover:border-slate-300 hover:bg-white'
                        }`}
                      >
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono-tabular text-xs font-bold shrink-0 ${
                            isSelected
                              ? 'bg-[#1B365D] text-white'
                              : 'border border-slate-300 bg-white text-slate-600'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="font-english leading-snug">{option}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setReadingIndex((i) => Math.max(0, i - 1))}
                  disabled={readingIndex === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft
                    className={`h-4 w-4 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{t.placement.prevBtn}</span>
                </button>

                {!readingComplete && readingIndex === READING_QUESTIONS.length - 1 && (
                  <span className="text-xs font-medium text-amber-800">
                    {t.placement.completeSectionHint}
                  </span>
                )}

                <div className="flex items-center gap-2.5">
                  {readingIndex < READING_QUESTIONS.length - 1 ? (
                    <button
                      type="button"
                      disabled={readingAnswers[currentReadingQ.id] === undefined}
                      onClick={() =>
                        setReadingIndex((i) => Math.min(READING_QUESTIONS.length - 1, i + 1))
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B365D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#152a49] transition-colors disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{t.placement.nextBtn}</span>
                      <ArrowRight
                        className={`h-4 w-4 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!readingComplete}
                      onClick={() => advanceToSection('listening')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A7C59] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3d684a] transition-colors disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{t.placement.nextSectionBtn}</span>
                      <ArrowRight
                        className={`h-4 w-4 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= SECTION 2: LISTENING (TTS, NO TRANSCRIPT) ================= */}
          {section === 'listening' && currentListeningQ && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono-tabular font-bold text-[#1B365D]">
                  {t.placement.questionProgress} {listeningIndex + 1} / {LISTENING_QUESTIONS.length}
                </span>
                <span className="font-semibold text-amber-800">
                  {currentListeningQ.band} ·{' '}
                  {uiLang === 'ar' ? currentListeningQ.skillTagAr : currentListeningQ.skillTagEn}
                </span>
              </div>

              {/* Audio Player Box (Transcript Hidden!) */}
              <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-5">
                <div className="rounded-xl border border-[#1B365D]/15 bg-[#F8F7F2] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          handlePlayListeningClip(
                            currentListeningQ.id,
                            currentListeningQ.audioScript,
                          )
                        }
                        disabled={!isAudioPlaying && currentClipRemaining === 0}
                        className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 ${
                          isAudioPlaying
                            ? 'bg-rose-700 text-white hover:bg-rose-800'
                            : 'bg-[#1B365D] text-white hover:bg-[#152a49]'
                        }`}
                      >
                        {isAudioPlaying ? (
                          <>
                            <Square className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.placement.listeningStopBtn}</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-4 w-4" aria-hidden="true" />
                            <span>{t.placement.listeningPlayBtn}</span>
                          </>
                        )}
                      </button>

                      {/* 0.8x Slow vs 1.0x Normal Speed Selector */}
                      <div
                        className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5"
                        role="group"
                        aria-label="Audio speed"
                      >
                        <button
                          type="button"
                          onClick={() => setListeningSpeed(0.8)}
                          className={`rounded-md px-2.5 py-1.5 font-mono-tabular text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            listeningSpeed === 0.8
                              ? 'bg-[#1B365D] text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {t.placement.listeningSlowSpeed}
                        </button>
                        <button
                          type="button"
                          onClick={() => setListeningSpeed(1.0)}
                          className={`rounded-md px-2.5 py-1.5 font-mono-tabular text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                            listeningSpeed === 1.0
                              ? 'bg-[#1B365D] text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {t.placement.listeningNormalSpeed}
                        </button>
                      </div>
                    </div>

                    <span
                      className={`font-mono-tabular text-xs font-semibold ${
                        currentClipRemaining === 0 ? 'text-amber-800' : 'text-slate-600'
                      }`}
                    >
                      {currentClipRemaining > 0
                        ? `${t.placement.listeningReplaysLeft}: ${currentClipRemaining}/${LISTENING_MAX_REPLAYS}`
                        : t.placement.listeningNoReplays}
                    </span>
                  </div>

                  <p className="text-xs text-slate-500">
                    {t.placement.listeningHiddenNote}
                  </p>
                </div>

                {/* Comprehension Prompt + Options */}
                <div className="space-y-3">
                  <p className="text-xs font-medium text-slate-500">
                    {t.placement.listeningReadyHint}
                  </p>
                  <p
                    dir="ltr"
                    className="font-english text-base sm:text-lg font-medium leading-relaxed text-slate-900 text-left"
                  >
                    {currentListeningQ.prompt}
                  </p>

                  <div dir="ltr" className="grid gap-2.5 text-left">
                    {currentListeningQ.options.map((option, optIdx) => {
                      const isSelected = listeningAnswers[currentListeningQ.id] === optIdx;
                      const letter = String.fromCharCode(65 + optIdx);
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          onClick={() =>
                            setListeningAnswers((prev) => ({
                              ...prev,
                              [currentListeningQ.id]: optIdx,
                            }))
                          }
                          aria-pressed={isSelected}
                          className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-[#1B365D] bg-[#1B365D]/[0.06] text-slate-900 font-semibold'
                              : 'border-slate-200 bg-[#F8F7F2]/70 text-slate-800 hover:border-slate-300 hover:bg-white'
                          }`}
                        >
                          <span
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-md font-mono-tabular text-xs font-bold shrink-0 ${
                              isSelected
                                ? 'bg-[#1B365D] text-white'
                                : 'border border-slate-300 bg-white text-slate-600'
                            }`}
                          >
                            {letter}
                          </span>
                          <span className="font-english leading-snug">{option}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setIsAudioPlaying(false);
                    if (listeningIndex === 0) {
                      advanceToSection('reading');
                    } else {
                      setListeningIndex((i) => i - 1);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft
                    className={`h-4 w-4 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{t.placement.prevBtn}</span>
                </button>

                {!listeningComplete && listeningIndex === LISTENING_QUESTIONS.length - 1 && (
                  <span className="text-xs font-medium text-amber-800">
                    {t.placement.completeSectionHint}
                  </span>
                )}

                <div className="flex items-center gap-2.5">
                  {listeningIndex < LISTENING_QUESTIONS.length - 1 ? (
                    <button
                      type="button"
                      disabled={listeningAnswers[currentListeningQ.id] === undefined}
                      onClick={() => {
                        stopSpeech();
                        setIsAudioPlaying(false);
                        setListeningIndex((i) =>
                          Math.min(LISTENING_QUESTIONS.length - 1, i + 1),
                        );
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B365D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#152a49] transition-colors disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{t.placement.nextBtn}</span>
                      <ArrowRight
                        className={`h-4 w-4 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={!listeningComplete}
                      onClick={() => advanceToSection('writing')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A7C59] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3d684a] transition-colors disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>{t.placement.nextSectionBtn}</span>
                      <ArrowRight
                        className={`h-4 w-4 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ================= SECTION 3: WRITING ================= */}
          {section === 'writing' && (
            <div className="space-y-4">
              <div className="space-y-4">
                {WRITING_PROMPTS.map((wp) => {
                  const value = writingAnswers[wp.id] || '';
                  const words = countWords(value);
                  return (
                    <section
                      key={wp.id}
                      className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#1B365D]">
                          {uiLang === 'ar' ? wp.titleAr : wp.titleEn}
                        </span>
                        <span className="font-mono-tabular text-xs text-slate-500">
                          {words} {t.placement.writingWordCount}
                        </span>
                      </div>

                      <p
                        dir="ltr"
                        className="font-english text-sm sm:text-base font-medium text-slate-900 text-left leading-relaxed"
                      >
                        {wp.promptEn}
                      </p>
                      <p className="text-xs text-slate-500">
                        {uiLang === 'ar' ? wp.guidanceAr : wp.guidanceEn}
                      </p>

                      <textarea
                        rows={4}
                        dir="ltr"
                        value={value}
                        onChange={(e) =>
                          setWritingAnswers((prev) => ({
                            ...prev,
                            [wp.id]: e.target.value,
                          }))
                        }
                        placeholder={wp.placeholderEn}
                        className="w-full rounded-xl border border-slate-200 bg-[#F8F7F2]/60 p-3.5 font-english text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1B365D] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1B365D] text-left"
                      />
                    </section>
                  );
                })}
              </div>

              {!writingComplete && (
                <p className="text-xs font-medium text-amber-800">
                  {t.placement.writingRequiredHint}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => advanceToSection('listening')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft
                    className={`h-4 w-4 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{t.placement.prevSectionBtn}</span>
                </button>

                <button
                  type="button"
                  disabled={!writingComplete}
                  onClick={() => advanceToSection('speaking')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#4A7C59] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3d684a] transition-colors disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{t.placement.nextSectionBtn}</span>
                  <ArrowRight
                    className={`h-4 w-4 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          )}

          {/* ================= SECTION 4: SPEAKING (WEB SPEECH API + TEXT FALLBACK) ================= */}
          {section === 'speaking' && (
            <div className="space-y-4">
              {(!micSupported || micNotice) && (
                <div
                  role="status"
                  className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900"
                >
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
                  <span>{micNotice || t.aiPartner.micUnsupported}</span>
                </div>
              )}

              <div className="space-y-4">
                {SPEAKING_PROMPTS.map((sp) => {
                  const value = speakingAnswers[sp.id] || '';
                  const words = countWords(value);
                  const isRec = recordingPromptId === sp.id;

                  return (
                    <section
                      key={sp.id}
                      className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-3.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#1B365D]">
                          {uiLang === 'ar' ? sp.titleAr : sp.titleEn}
                        </span>
                        <span className="font-mono-tabular text-xs text-slate-500">
                          {words} {t.placement.writingWordCount}
                        </span>
                      </div>

                      <p
                        dir="ltr"
                        className="font-english text-sm sm:text-base font-medium text-slate-900 text-left leading-relaxed"
                      >
                        {sp.promptEn}
                      </p>
                      <p className="text-xs text-slate-500">
                        {uiLang === 'ar' ? sp.guidanceAr : sp.guidanceEn}
                      </p>

                      {/* Suggested Words + Mic Button */}
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-[#F8F7F2] px-4 py-3">
                        <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                          {sp.suggestedWords.map((w) => (
                            <span
                              key={w}
                              className="font-english rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900"
                            >
                              {w}
                            </span>
                          ))}
                        </div>

                        <div className="relative inline-flex items-center justify-center">
                          {isRec && (
                            <span
                              aria-hidden="true"
                              className="ai-listening-ring pointer-events-none absolute -inset-1.5 rounded-xl border-2 border-rose-500/70"
                            />
                          )}
                          <button
                            type="button"
                            onClick={() => handleToggleMicForPrompt(sp.id)}
                            aria-pressed={isRec}
                            className={`relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              isRec
                                ? 'bg-rose-700 text-white hover:bg-rose-800 ring-2 ring-rose-300'
                                : 'bg-[#1B365D] text-white hover:bg-[#152a49]'
                            }`}
                          >
                            {isRec ? (
                              <>
                                <MicOff className="h-4 w-4" aria-hidden="true" />
                                <span>{t.placement.speakingMicStop}</span>
                              </>
                            ) : (
                              <>
                                <Mic className="h-4 w-4" aria-hidden="true" />
                                <span>{t.placement.speakingMicStart}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Live Transcript / Editable Text Fallback */}
                      <div className="space-y-1.5">
                        <label
                          htmlFor={`speaking-${sp.id}`}
                          className="block text-xs font-semibold text-slate-600"
                        >
                          {t.placement.speakingFallbackLabel}
                        </label>
                        <textarea
                          id={`speaking-${sp.id}`}
                          rows={3}
                          dir="ltr"
                          value={value}
                          onChange={(e) =>
                            setSpeakingAnswers((prev) => ({
                              ...prev,
                              [sp.id]: e.target.value,
                            }))
                          }
                          placeholder={t.placement.speakingFallbackPlaceholder}
                          className="w-full rounded-xl border border-slate-200 bg-white p-3 font-english text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1B365D] focus:outline-none focus:ring-1 focus:ring-[#1B365D] text-left"
                        />
                      </div>
                    </section>
                  );
                })}
              </div>

              {!speakingComplete && (
                <p className="text-xs font-medium text-amber-800">
                  {t.placement.speakingRequiredHint}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => advanceToSection('writing')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <ArrowLeft
                    className={`h-4 w-4 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                  <span>{t.placement.prevSectionBtn}</span>
                </button>

                <button
                  type="button"
                  disabled={!speakingComplete || isEvaluating}
                  onClick={handleSubmitAssessment}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#4A7C59] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3d684a] transition-colors disabled:opacity-45 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Sparkles className="h-4 w-4 text-amber-200" aria-hidden="true" />
                  <span>{t.placement.finishBtn}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );

  if (isOnboarding) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 pb-20">
        <div className="rounded-2xl border border-slate-200 bg-[#F8F7F2] shadow-sm overflow-hidden">
          {cardBody}
        </div>
      </main>
    );
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 sm:p-5 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="placement-modal-title"
      onClick={() => {
        stopSpeech();
        stopMicCleanly();
        onClose();
      }}
    >
      <div
        className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-[#F8F7F2] shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {cardBody}
      </div>
    </div>
  );
}
