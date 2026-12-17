import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Landmark,
  Loader2,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { Translations } from '../data/i18n';
import type { LessonUnit, SpeechEvaluationResult, UiLang } from '../types';
import { evaluateSpeechLocally } from '../utils/localEvaluator';
import { formatSpeechRate, speakShortEnglish } from '../utils/speech';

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

interface AiPartnerModalProps {
  t: Translations;
  uiLang: UiLang;
  isOpen: boolean;
  unit: LessonUnit;
  speechRate: number;
  initialPromptId: string | null;
  onClose: () => void;
  onEvaluated: () => void;
  onLogTargetWords: (unitId: string, words: string[]) => void;
}

export function AiPartnerModal({
  t,
  uiLang,
  isOpen,
  unit,
  speechRate,
  initialPromptId,
  onClose,
  onEvaluated,
  onLogTargetWords,
}: AiPartnerModalProps) {
  const [selectedPromptId, setSelectedPromptId] = useState<string>(
    initialPromptId ?? unit.speakingPrompts[0]?.id ?? 'free',
  );
  const [sentence, setSentence] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [micSupported, setMicSupported] = useState(true);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SpeechEvaluationResult | null>(null);
  const [loggedWordsForResult, setLoggedWordsForResult] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const baseTextRef = useRef('');
  const manualStopRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedPromptId(initialPromptId ?? unit.speakingPrompts[0]?.id ?? 'free');
      setMicNotice(null);
    } else {
      manualStopRef.current = true;
      recognitionRef.current?.stop();
      setIsListening(false);
    }
  }, [isOpen, initialPromptId, unit.id]);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    if (!win.SpeechRecognition && !win.webkitSpeechRecognition) {
      setMicSupported(false);
    }
    return () => {
      manualStopRef.current = true;
      recognitionRef.current?.stop();
    };
  }, []);

  if (!isOpen) return null;

  const activePrompt = unit.speakingPrompts.find((p) => p.id === selectedPromptId) ?? null;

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

  const stopListeningCleanly = () => {
    manualStopRef.current = true;
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors if already stopped
    }
    setIsListening(false);
  };

  const handleToggleMic = async () => {
    if (isListening) {
      stopListeningCleanly();
      return;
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

    setErrorMsg(null);
    setMicNotice(null);

    // Explicitly request microphone permission first so blocked iframe/browser states are caught cleanly
    if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach((track) => track.stop());
      } catch (permErr: unknown) {
        const errName = permErr instanceof Error ? permErr.name : 'not-allowed';
        setMicNotice(mapMicErrorToMessage(errName));
        setIsListening(false);
        return;
      }
    }

    const recognition = new RecognitionCtor();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = true;

    baseTextRef.current = sentence.trim();
    manualStopRef.current = false;

    recognition.onresult = (event) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = 0; i < event.results.length; i++) {
        const transcriptPiece = event.results[i][0]?.transcript ?? '';
        if (event.results[i].isFinal) {
          finalChunk += transcriptPiece + ' ';
        } else {
          interimChunk += transcriptPiece + ' ';
        }
      }
      const spoken = `${finalChunk}${interimChunk}`.replace(/\s+/g, ' ').trim();
      const combined = baseTextRef.current
        ? spoken
          ? `${baseTextRef.current} ${spoken}`
          : baseTextRef.current
        : spoken;
      setSentence(combined);
    };

    recognition.onerror = (event) => {
      if (manualStopRef.current && event.error === 'aborted') {
        setIsListening(false);
        return;
      }
      setMicNotice(mapMicErrorToMessage(event.error));
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch (startErr: unknown) {
      const errName = startErr instanceof Error ? startErr.name : undefined;
      setMicNotice(mapMicErrorToMessage(errName));
      setIsListening(false);
    }
  };

  const handleEvaluate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!sentence.trim() || isEvaluating) return;

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    setIsEvaluating(true);
    setErrorMsg(null);
    setLoggedWordsForResult(false);

    try {
      const response = await fetch('/api/evaluate-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sentence: sentence.trim(),
          promptQuestion: activePrompt?.question ?? '',
          unitTitle: unit.title,
          topicEn: unit.topicEn,
          level: unit.level,
          domain: unit.domain ?? 'general',
          targetWords: unit.vocabulary.map((v) => v.word),
          targetVocabEntries: unit.vocabulary.map((v) => ({
            word: v.word,
            variants: v.variants,
          })),
          uiLang,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Evaluation request failed.');
      }

      setResult(data as SpeechEvaluationResult);
      onEvaluated();
    } catch {
      const localResult = evaluateSpeechLocally(
        sentence.trim(),
        unit.vocabulary,
        uiLang,
        unit.level,
        unit.domain ?? 'general',
      );
      setResult(localResult);
      setErrorMsg(null);
      onEvaluated();
    } finally {
      setIsEvaluating(false);
    }
  };

  const isBankingUnit = unit.domain === 'banking';

  const handleTrySample = () => {
    const firstWord = unit.vocabulary[0]?.word || 'adapt';
    const secondWord = unit.vocabulary[1]?.word || 'steady';
    const bankingSamples: Record<string, string> = {
      'banking-a1-01':
        'Good morning! How can I help you today? Please show your ID card so I can deposit your cash and check your balance.',
      'banking-01':
        'I understand how frustrating that felt, and I can see the bank blocked you over a pending authorization, so let me waive the overdraft fee for this account holder.',
      'banking-02':
        'Your loan is rejected right now, because underwriting reviewed your debt-to-income ratio and needs extra collateral to confirm creditworthiness.',
      'banking-03':
        'To ease seasonal cash flow, our team can structure a revolving line of credit so your firm can manage working capital and issue a letter of credit within the facility limit.',
      'banking-04':
        'We paused this flagged transaction because you are suspicious, so please give proof of money to complete our due diligence.',
      'banking-05':
        'Given recent currency volatility, locking in a forward contract instead of waiting for the spot rate supports disciplined hedging and protects daily liquidity.',
      'banking-06':
        'Following daily reconciliation, we resolved the SWIFT wire transfer delay and verified a complete audit trail before final settlement.',
      'biz-a1-01':
        'Good morning, my name is Tariq. I work in the finance department and I am happy to meet my new colleague at the office.',
      'biz-a1-02':
        'Hello, this is Layla speaking. Could you please confirm if you are available for an appointment tomorrow?',
    };

    const sample =
      bankingSamples[unit.id] ??
      (unit.id === 'b1-core-01'
        ? 'When I faced a setback last year, I did a big mistake at first, but later I learn to adapt and stay steady.'
        : `I did a big mistake yesterday, so I tried to ${firstWord} and keep things ${secondWord}.`);
    setSentence(sample);
    setResult(null);
    setErrorMsg(null);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-3 sm:p-5 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-partner-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl border border-slate-200 bg-[#F8F7F2] shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B365D] text-amber-300 shrink-0">
              {isBankingUnit ? (
                <Landmark className="h-4.5 w-4.5" aria-hidden="true" />
              ) : (
                <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
              )}
            </span>
            <div>
              <h2 id="ai-partner-title" className="text-sm font-bold tracking-wide text-slate-900">
                {isBankingUnit ? t.aiPartner.bankingTrainerTitle : t.aiPartner.badgeTitle}
              </h2>
              <p className="text-xs text-slate-500">
                {isBankingUnit ? t.aiPartner.bankingTrainerSubtitle : t.aiPartner.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.aiPartner.close}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6">
          {/* Central AI Partner Card + Voice Controls */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-5">
            {/* Prompt Selector */}
            <div className="space-y-2">
              <label
                htmlFor="ai-prompt-select"
                className="block text-xs font-semibold text-slate-600"
              >
                {t.aiPartner.choosePrompt}
              </label>
              <select
                id="ai-prompt-select"
                value={selectedPromptId}
                onChange={(e) => setSelectedPromptId(e.target.value)}
                dir="ltr"
                className="w-full rounded-xl border border-slate-200 bg-[#F8F7F2] px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-[#1B365D] focus:bg-white focus:outline-none cursor-pointer text-left"
              >
                {unit.speakingPrompts.map((p, idx) => (
                  <option key={p.id} value={p.id}>
                    0{idx + 1}. {p.question}
                  </option>
                ))}
                <option value="free">{t.aiPartner.freeTalk}</option>
              </select>

              {activePrompt && (
                <div className="space-y-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-500">{t.aiPartner.targetWordsHint}:</span>
                    <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                      {activePrompt.suggestedWords.map((w) => (
                        <span
                          key={w}
                          className="font-english rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900"
                        >
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>

                  {activePrompt.starterHint && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#4A7C59]/25 bg-[#EDF4EE]/60 px-3 py-2 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[#4A7C59]">
                          {t.lesson.starterHintLabel}:
                        </span>
                        <span dir="ltr" className="font-english text-slate-800 italic">
                          “{activePrompt.starterHint}”
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSentence(activePrompt.starterHint ?? '');
                          setResult(null);
                          setErrorMsg(null);
                        }}
                        className="rounded-md bg-white border border-[#4A7C59]/30 px-2.5 py-1 text-[11px] font-semibold text-[#4A7C59] hover:bg-[#EDF4EE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {t.lesson.useStarterBtn}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Central Animated AI Partner Avatar + Voice Mic Button */}
            <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200/80 bg-[#F8F7F2] py-6 px-4 text-center space-y-4">
              <div className="relative flex items-center justify-center">
                {isListening && (
                  <span
                    aria-hidden="true"
                    className="ai-listening-ring absolute h-20 w-20 rounded-full bg-rose-500/30"
                  />
                )}
                {isEvaluating && (
                  <span
                    aria-hidden="true"
                    className="ai-listening-ring absolute h-20 w-20 rounded-full bg-[#1B365D]/20"
                  />
                )}
                <div
                  className={`relative flex h-16 w-16 items-center justify-center rounded-full border-2 transition-colors ${
                    isListening
                      ? 'border-rose-600 bg-rose-600 text-white'
                      : 'border-[#1B365D]/20 bg-white text-[#1B365D]'
                  }`}
                >
                  {isEvaluating ? (
                    <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
                  ) : isListening ? (
                    <Mic className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <Sparkles className="h-6 w-6" aria-hidden="true" />
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold tracking-wider text-[#1B365D]">
                  {isBankingUnit ? t.aiPartner.bankingTrainerTitle : t.aiPartner.badgeTitle}
                </p>
                <p className={`text-xs ${isListening ? 'font-semibold text-rose-700' : 'text-slate-500'}`}>
                  {isListening
                    ? t.aiPartner.listening
                    : isBankingUnit
                    ? t.aiPartner.bankingEmptyHint
                    : t.aiPartner.emptyPromptHint}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <div className="relative inline-flex items-center justify-center">
                  {isListening && (
                    <span
                      aria-hidden="true"
                      className="ai-listening-ring pointer-events-none absolute -inset-1.5 rounded-xl border-2 border-rose-500/70"
                    />
                  )}
                  <button
                    type="button"
                    onClick={handleToggleMic}
                    disabled={isEvaluating}
                    aria-pressed={isListening}
                    className={`relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 ${
                      isListening
                        ? 'bg-rose-700 text-white hover:bg-rose-800 ring-2 ring-rose-300'
                        : 'bg-[#1B365D] text-white hover:bg-[#152a49]'
                    }`}
                  >
                    {isListening ? (
                      <>
                        <MicOff className="h-4 w-4" aria-hidden="true" />
                        <span>{t.aiPartner.listeningButton}</span>
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4" aria-hidden="true" />
                        <span>{t.aiPartner.voiceOn}</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleTrySample}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{t.aiPartner.trySampleBtn}</span>
                </button>
              </div>

              {(!micSupported || micNotice) && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 max-w-xl text-start"
                >
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
                  <span>{micNotice || t.aiPartner.micUnsupported}</span>
                </div>
              )}
            </div>

            {/* Fallback / Editable English Sentence Input */}
            <form onSubmit={handleEvaluate} className="space-y-3">
              <label
                htmlFor="ai-sentence-input"
                className="block text-xs font-semibold text-slate-600"
              >
                {t.aiPartner.inputLabel}
              </label>
              <textarea
                id="ai-sentence-input"
                rows={3}
                dir="ltr"
                value={sentence}
                onChange={(e) => setSentence(e.target.value)}
                placeholder={t.aiPartner.inputPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-white p-3.5 font-english text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1B365D] focus:outline-none focus:ring-1 focus:ring-[#1B365D] text-left"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSentence('');
                    setResult(null);
                    setErrorMsg(null);
                  }}
                  disabled={!sentence && !result}
                  className="rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-40 cursor-pointer"
                >
                  {t.aiPartner.clearBtn}
                </button>

                <button
                  type="submit"
                  disabled={!sentence.trim() || isEvaluating}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#4A7C59] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3d684a] transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isEvaluating && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  <span>{isEvaluating ? t.aiPartner.evaluating : t.aiPartner.evaluateBtn}</span>
                </button>
              </div>
            </form>

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800"
              >
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Two-Card Real-Time Evaluation Output */}
          {result && (
            <div className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {/* Card 1: Grammar Check */}
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-bold text-slate-900">
                      {t.aiPartner.grammarTitle}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
                        result.grammar.isCorrect
                          ? 'bg-[#EDF4EE] text-[#4A7C59]'
                          : 'bg-amber-50 text-amber-900'
                      }`}
                    >
                      {result.grammar.isCorrect ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {result.grammar.isCorrect
                          ? t.aiPartner.grammarCorrect
                          : t.aiPartner.grammarNeedsFix}
                      </span>
                    </span>
                  </div>

                  {/* Error Diff Highlights */}
                  {result.grammar.errorHighlights.length > 0 && (
                    <div dir="ltr" className="flex flex-wrap gap-2 text-xs text-left">
                      {result.grammar.errorHighlights.map((err, i) => (
                        <div
                          key={i}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8F7F2] px-2.5 py-1 font-english"
                        >
                          <span className="line-through text-rose-700">{err.original}</span>
                          <ArrowRight className="h-3 w-3 text-slate-400" aria-hidden="true" />
                          <span className="font-semibold text-[#4A7C59]">{err.correction}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Corrected Sentence (Always LTR) */}
                  <div className="rounded-xl border border-slate-200/80 bg-[#F8F7F2] p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {t.aiPartner.correctedLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakShortEnglish(result.grammar.correctedSentence, speechRate)}
                        aria-label={`${t.lesson.listenPronunciation} (${formatSpeechRate(speechRate)})`}
                        title={`${t.lesson.listenPronunciation} · ${formatSpeechRate(speechRate)}`}
                        className="inline-flex items-center gap-1 text-slate-500 hover:text-[#1B365D] cursor-pointer"
                      >
                        <span className="font-mono-tabular text-[11px] font-medium">
                          {formatSpeechRate(speechRate)}
                        </span>
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p dir="ltr" className="font-english text-sm font-medium text-slate-900 text-left">
                      {result.grammar.correctedSentence}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600">
                    {result.grammar.explanation}
                  </p>
                </section>

                {/* Card 2: Naturalness Check */}
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 space-y-3.5">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <h3 className="text-sm font-bold text-slate-900">
                      {t.aiPartner.naturalnessTitle}
                    </h3>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${
                        result.naturalness.isNatural
                          ? 'bg-[#EDF4EE] text-[#4A7C59]'
                          : 'bg-amber-50 text-amber-900'
                      }`}
                    >
                      {result.naturalness.isNatural ? (
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {result.naturalness.isNatural
                          ? t.aiPartner.naturalnessGood
                          : t.aiPartner.naturalnessImprove}
                      </span>
                    </span>
                  </div>

                  {/* Not natural -> Fixed phrase pairing */}
                  {!result.naturalness.isNatural &&
                    result.naturalness.unnaturalPhrase &&
                    result.naturalness.nativeAlternativePhrase && (
                      <div className="rounded-xl border border-amber-200 bg-[#FEF9EC] p-3 space-y-2">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-semibold text-slate-500">
                            {t.aiPartner.notNaturalLabel}:
                          </span>
                          <span
                            dir="ltr"
                            className="font-english rounded bg-rose-50 px-2 py-0.5 text-rose-800 line-through"
                          >
                            {result.naturalness.unnaturalPhrase}
                          </span>
                          <ArrowRight
                            className={`h-3.5 w-3.5 text-slate-400 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
                            aria-hidden="true"
                          />
                          <span className="font-semibold text-slate-500">
                            {t.aiPartner.fixedLabel}:
                          </span>
                          <span
                            dir="ltr"
                            className="font-english rounded bg-[#EDF4EE] px-2 py-0.5 font-semibold text-[#4A7C59]"
                          >
                            {result.naturalness.nativeAlternativePhrase}
                          </span>
                        </div>
                      </div>
                    )}

                  {/* Full Natural Sentence (Always LTR) */}
                  <div className="rounded-xl border border-slate-200/80 bg-[#F8F7F2] p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        {t.aiPartner.fixedLabel}
                      </span>
                      <button
                        type="button"
                        onClick={() => speakShortEnglish(result.naturalness.fixedSentence, speechRate)}
                        aria-label={`${t.lesson.listenPronunciation} (${formatSpeechRate(speechRate)})`}
                        title={`${t.lesson.listenPronunciation} · ${formatSpeechRate(speechRate)}`}
                        className="inline-flex items-center gap-1 text-slate-500 hover:text-[#1B365D] cursor-pointer"
                      >
                        <span className="font-mono-tabular text-[11px] font-medium">
                          {formatSpeechRate(speechRate)}
                        </span>
                        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <p dir="ltr" className="font-english text-sm font-medium text-slate-900 text-left">
                      {result.naturalness.fixedSentence}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed text-slate-600">
                    {result.naturalness.explanation}
                  </p>
                </section>
              </div>

              {/* Encouragement + Detected Target Words Auto-Log */}
              <div className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {result.encouragement}
                  </p>
                  {result.targetWordsUsed.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-500">
                        {t.aiPartner.targetWordsDetected}:
                      </span>
                      <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                        {result.targetWordsUsed.map((w) => (
                          <span
                            key={w}
                            className="font-english rounded-md bg-[#EDF4EE] px-2 py-0.5 text-xs font-semibold text-[#4A7C59]"
                          >
                            {w}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {result.targetWordsUsed.length > 0 && (
                  <button
                    type="button"
                    disabled={loggedWordsForResult}
                    onClick={() => {
                      onLogTargetWords(unit.id, result.targetWordsUsed);
                      setLoggedWordsForResult(true);
                    }}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      loggedWordsForResult
                        ? 'bg-[#EDF4EE] text-[#4A7C59]'
                        : 'bg-[#1B365D] text-white hover:bg-[#152a49]'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {loggedWordsForResult
                        ? t.aiPartner.wordsTrackedSuccess
                        : t.aiPartner.markWordsTracked}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
