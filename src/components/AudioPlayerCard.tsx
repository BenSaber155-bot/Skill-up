import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Pause,
  Play,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { Translations } from '../data/i18n';
import type { LessonUnit } from '../types';
import {
  formatSpeechRate,
  isSpeechSynthesisSupported,
  resolveSpeechRate,
  selectEnglishVoice,
  SPEECH_SPEED_PRESETS,
  splitParagraphsIntoSentences,
} from '../utils/speech';

interface AudioPlayerCardProps {
  t: Translations;
  unit: LessonUnit;
  listenCount: number;
  preferredSpeechRate: number | null;
  onChangeSpeechRate: (rate: number | null) => void;
  onIncrementListen: () => void;
  onSetListenCount: (count: number) => void;
  onActiveSentenceChange: (sentenceIndex: number | null) => void;
  onPrintUnit: () => void;
  onOpenAiPartner: () => void;
}

export function AudioPlayerCard({
  t,
  unit,
  listenCount,
  preferredSpeechRate,
  onChangeSpeechRate,
  onIncrementListen,
  onSetListenCount,
  onActiveSentenceChange,
  onPrintUnit,
  onOpenAiPartner,
}: AudioPlayerCardProps) {
  const sentences = useMemo(
    () => splitParagraphsIntoSentences(unit.paragraphs),
    [unit.paragraphs],
  );

  const effectiveRate = resolveSpeechRate(preferredSpeechRate, unit.level);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSentenceIdx, setCurrentSentenceIdx] = useState(0);

  const playingRef = useRef(false);
  const speedRef = useRef(effectiveRate);
  const idxRef = useRef(currentSentenceIdx);
  const sessionTokenRef = useRef(0);

  useEffect(() => {
    speedRef.current = effectiveRate;
  }, [effectiveRate]);

  // Cancel speech on unit change or unmount (preserve saved speech rate)
  useEffect(() => {
    sessionTokenRef.current += 1;
    playingRef.current = false;
    setIsPlaying(false);
    setCurrentSentenceIdx(0);
    idxRef.current = 0;
    onActiveSentenceChange(null);
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
    return () => {
      sessionTokenRef.current += 1;
      playingRef.current = false;
      if (isSpeechSynthesisSupported()) {
        window.speechSynthesis.cancel();
      }
    };
  }, [unit.id]);

  const speakSentenceAt = (index: number, token: number) => {
    if (!isSpeechSynthesisSupported()) return;
    if (token !== sessionTokenRef.current || !playingRef.current) return;

    if (index >= sentences.length) {
      playingRef.current = false;
      setIsPlaying(false);
      setCurrentSentenceIdx(0);
      idxRef.current = 0;
      onActiveSentenceChange(null);
      onIncrementListen();
      return;
    }

    idxRef.current = index;
    setCurrentSentenceIdx(index);
    onActiveSentenceChange(index);

    const utterance = new SpeechSynthesisUtterance(sentences[index].text);
    utterance.lang = 'en-US';
    utterance.rate = speedRef.current;
    const voice = selectEnglishVoice();
    if (voice) utterance.voice = voice;

    utterance.onend = () => {
      if (token !== sessionTokenRef.current || !playingRef.current) return;
      speakSentenceAt(index + 1, token);
    };

    utterance.onerror = () => {
      if (token !== sessionTokenRef.current) return;
      playingRef.current = false;
      setIsPlaying(false);
      onActiveSentenceChange(null);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleTogglePlay = () => {
    if (!isSpeechSynthesisSupported()) return;

    if (isPlaying) {
      sessionTokenRef.current += 1;
      playingRef.current = false;
      setIsPlaying(false);
      window.speechSynthesis.cancel();
      return;
    }

    window.speechSynthesis.cancel();
    const token = sessionTokenRef.current + 1;
    sessionTokenRef.current = token;
    playingRef.current = true;
    setIsPlaying(true);
    speakSentenceAt(idxRef.current, token);
  };

  const handleReset = () => {
    sessionTokenRef.current += 1;
    playingRef.current = false;
    setIsPlaying(false);
    setCurrentSentenceIdx(0);
    idxRef.current = 0;
    onActiveSentenceChange(null);
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
  };

  const handleSpeedChange = (newPref: number | null) => {
    onChangeSpeechRate(newPref);
    const nextEffective = resolveSpeechRate(newPref, unit.level);
    speedRef.current = nextEffective;
    if (isPlaying && isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
      const token = sessionTokenRef.current + 1;
      sessionTokenRef.current = token;
      playingRef.current = true;
      speakSentenceAt(idxRef.current, token);
    }
  };

  const handleSeek = (targetIndex: number) => {
    const clamped = Math.max(0, Math.min(sentences.length - 1, targetIndex));
    idxRef.current = clamped;
    setCurrentSentenceIdx(clamped);
    onActiveSentenceChange(isPlaying ? clamped : null);
    if (isPlaying && isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
      const token = sessionTokenRef.current + 1;
      sessionTokenRef.current = token;
      playingRef.current = true;
      speakSentenceAt(clamped, token);
    }
  };

  const progressPercent =
    sentences.length > 0
      ? Math.round(((currentSentenceIdx + (isPlaying ? 0.5 : 0)) / sentences.length) * 100)
      : 0;

  return (
    <section
      id="lesson-audio"
      className="no-print rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 space-y-5"
    >
      {/* Top Row: Title + Repeat 5 times tracker + Action Buttons */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B365D]/8 text-[#1B365D] shrink-0">
            <Volume2 className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              {t.lesson.audioTitle}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2.5">
              <span className="text-xs text-slate-500">{t.lesson.repeatGoal}:</span>
              <div className="flex items-center gap-1" role="group" aria-label={t.lesson.repeatGoal}>
                {[1, 2, 3, 4, 5].map((num) => {
                  const filled = listenCount >= num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => onSetListenCount(filled && listenCount === num ? num - 1 : num)}
                      title={`${num}/5`}
                      className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-xs font-mono-tabular font-semibold transition-colors cursor-pointer ${
                        filled
                          ? 'bg-[#4A7C59] text-white'
                          : 'border border-slate-200 bg-[#F8F7F2] text-slate-500 hover:border-slate-300'
                      }`}
                    >
                      {filled ? <Check className="h-3 w-3" /> : num}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono-tabular text-xs font-semibold text-[#1B365D]">
                {listenCount}/5
              </span>
              <button
                type="button"
                onClick={onIncrementListen}
                disabled={listenCount >= 5}
                className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-[#F8F7F2] px-2 py-0.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                <span>{t.lesson.addListen}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Action Buttons: Print Unit + Practice with AI */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onPrintUnit}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <span>{t.lesson.printUnit}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAiPartner}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#152a49] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <span>{t.lesson.practiceWithAi}</span>
          </button>
        </div>
      </div>

      {/* Player Controls Row */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200/80 bg-[#F8F7F2] p-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#152a49] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                <span>{t.lesson.pause}</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{t.lesson.play}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            title={t.lesson.stop}
            aria-label={t.lesson.stop}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Interactive Progress Bar */}
        <div className="flex-1 flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={Math.max(0, sentences.length - 1)}
            value={currentSentenceIdx}
            onChange={(e) => handleSeek(Number(e.target.value))}
            aria-label="Audio sentence progress"
            className="w-full accent-[#1B365D] cursor-pointer"
          />
          <span className="font-mono-tabular text-xs font-medium text-slate-600 whitespace-nowrap shrink-0">
            {currentSentenceIdx + 1}/{sentences.length} ({progressPercent}%)
          </span>
        </div>

        {/* Speed Controls */}
        <div className="flex flex-col sm:items-end gap-1.5 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 me-0.5">
              {t.lesson.speedLabel}:
            </span>
            <div
              className="inline-flex flex-wrap items-center rounded-lg border border-slate-200 bg-white p-0.5"
              role="group"
              aria-label={t.lesson.speedLabel}
            >
              <button
                type="button"
                onClick={() => handleSpeedChange(null)}
                aria-pressed={preferredSpeechRate === null}
                className={`rounded-md px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  preferredSpeechRate === null
                    ? 'bg-[#1B365D] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.lesson.speedAutoLabel}
                {preferredSpeechRate === null && (
                  <span className="ms-1 font-mono-tabular text-[11px] opacity-90">
                    {formatSpeechRate(effectiveRate)}
                  </span>
                )}
              </button>
              {SPEECH_SPEED_PRESETS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleSpeedChange(s)}
                  aria-pressed={preferredSpeechRate === s}
                  className={`rounded-md px-2 py-1 font-mono-tabular text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    preferredSpeechRate === s
                      ? 'bg-[#1B365D] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {formatSpeechRate(s)}
                </button>
              ))}
            </div>
          </div>
          <span className="text-[11px] text-slate-500">
            {preferredSpeechRate === null ? t.lesson.speedAutoHint : t.lesson.speedSavedHint}
          </span>
        </div>
      </div>
    </section>
  );
}
