import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Circle, Landmark, Printer } from 'lucide-react';
import type { Translations } from '../data/i18n';
import type { LessonTab, LessonUnit, SpeakingPrompt, UiLang } from '../types';
import { AudioPlayerCard } from './AudioPlayerCard';
import { BottomProgressBar } from './BottomProgressBar';
import { OutputTabs } from './OutputTabs';
import { PrintExportModal } from './PrintExportModal';
import { PrintableWorksheet } from './PrintableWorksheet';
import { ReadingPassageCard } from './ReadingPassageCard';

interface LessonWorkspaceProps {
  t: Translations;
  uiLang: UiLang;
  unit: LessonUnit;
  initialNav?: { tab: LessonTab; highlightWord?: string; seq: number } | null;
  listenCount: number;
  preferredSpeechRate: number | null;
  speechRate: number;
  onChangeSpeechRate: (rate: number | null) => void;
  isCompleted: boolean;
  hasPracticedAi: boolean;
  visitedTabs: LessonTab[];
  onBackToUnits: () => void;
  onIncrementListen: () => void;
  onSetListenCount: (count: number) => void;
  onToggleComplete: () => void;
  onTabVisited: (tab: LessonTab) => void;
  getWordChecks: (unitId: string, word: string) => boolean[];
  onToggleWordCheck: (unitId: string, word: string, index: number) => void;
  onOpenAiPartner: (prompt?: SpeakingPrompt) => void;
}

export function LessonWorkspace({
  t,
  uiLang,
  unit,
  initialNav,
  listenCount,
  preferredSpeechRate,
  speechRate,
  onChangeSpeechRate,
  isCompleted,
  hasPracticedAi,
  visitedTabs,
  onBackToUnits,
  onIncrementListen,
  onSetListenCount,
  onToggleComplete,
  onTabVisited,
  getWordChecks,
  onToggleWordCheck,
  onOpenAiPartner,
}: LessonWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<LessonTab>(
    initialNav?.tab ?? 'vocabulary',
  );
  const [highlightedWord, setHighlightedWord] = useState<string | null>(
    initialNav?.highlightWord ?? null,
  );
  const [activeSentenceIndex, setActiveSentenceIndex] = useState<number | null>(null);
  const [printMode, setPrintMode] = useState<'unit' | 'practice-sheet'>('unit');
  const [printModalOpen, setPrintModalOpen] = useState(false);

  useEffect(() => {
    const targetTab = initialNav?.tab ?? 'vocabulary';
    setActiveTab(targetTab);
    setHighlightedWord(initialNav?.highlightWord ?? null);
    onTabVisited(targetTab);

    if (initialNav?.highlightWord) {
      requestAnimationFrame(() => {
        document.getElementById('lesson-output')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [unit.id, initialNav?.seq]);

  const handleTabChange = (tab: LessonTab) => {
    setActiveTab(tab);
    onTabVisited(tab);
  };

  const triggerPrint = (mode: 'unit' | 'practice-sheet') => {
    setPrintMode(mode);
    setPrintModalOpen(true);
  };

  const scrollToElement = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const anyWordChecked = unit.vocabulary.some((v) =>
    getWordChecks(unit.id, v.word).some(Boolean),
  );

  const topicText = uiLang === 'ar' ? unit.topicAr : unit.topicEn;
  const grammarText = uiLang === 'ar' ? unit.grammarFocusAr : unit.grammarFocusEn;

  return (
    <>
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6 pb-24 print:m-0 print:max-w-none print:p-0 print:space-y-0">
        {/* Breadcrumb & Unit Header Actions */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackToUnits}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft
              className={`h-4 w-4 ${uiLang === 'ar' ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
            <span>{t.nav.backToUnits}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => triggerPrint('unit')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 hover:border-slate-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="h-4 w-4 text-[#1B365D]" aria-hidden="true" />
              <span>{t.lesson.printPdfButton}</span>
            </button>

            <button
              type="button"
              onClick={onToggleComplete}
              aria-pressed={isCompleted}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isCompleted
                  ? 'bg-[#EDF4EE] text-[#4A7C59] border border-[#4A7C59]/30'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {isCompleted ? (
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Circle className="h-4 w-4 text-slate-400" aria-hidden="true" />
              )}
              <span>{isCompleted ? t.lesson.completedStatus : t.lesson.markComplete}</span>
            </button>
          </div>
        </div>

        {/* Unit Title Banner */}
        <section className="no-print rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              {unit.domain === 'banking' && (
                <>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#1B365D]">
                    <Landmark className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.nav.bankingTag}</span>
                  </span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <span className="font-mono-tabular font-semibold text-[#1B365D]">
                {t.dashboard.unitLabel} {unit.unitNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>{unit.level}</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-amber-800">{topicText}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {unit.estimatedMinutes} {t.dashboard.minRead}
              </span>
            </div>

            <h1
              dir="ltr"
              className="font-english-display text-2xl sm:text-3xl font-semibold text-slate-900 text-start"
            >
              {unit.title}
            </h1>

            <p className="text-sm text-slate-600">
              <span className="font-medium text-slate-700">{t.dashboard.grammarFocus}: </span>
              {grammarText}
            </p>
          </div>

          {unit.imageUrl && (
            <div className="hidden md:block w-44 aspect-[16/9] overflow-hidden rounded-xl border border-slate-200/80 shrink-0">
              <img
                src={unit.imageUrl}
                alt={unit.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </section>

        {/* 1. Audio Player Card */}
        <AudioPlayerCard
          t={t}
          unit={unit}
          listenCount={listenCount}
          preferredSpeechRate={preferredSpeechRate}
          onChangeSpeechRate={onChangeSpeechRate}
          onIncrementListen={onIncrementListen}
          onSetListenCount={onSetListenCount}
          onActiveSentenceChange={setActiveSentenceIndex}
          onPrintUnit={() => triggerPrint('unit')}
          onOpenAiPartner={() => onOpenAiPartner()}
        />

        {/* 2. Reading Passage Card (Always LTR) */}
        <ReadingPassageCard
          t={t}
          unit={unit}
          activeSentenceIndex={activeSentenceIndex}
          speechRate={speechRate}
        />

        {/* 3. Tabbed Output Section */}
        <OutputTabs
          t={t}
          uiLang={uiLang}
          unit={unit}
          activeTab={activeTab}
          highlightedWord={highlightedWord}
          speechRate={speechRate}
          onTabChange={(tab) => {
            setHighlightedWord(null);
            handleTabChange(tab);
          }}
          getWordChecks={getWordChecks}
          onToggleWordCheck={onToggleWordCheck}
          onPrintPracticeSheet={() => triggerPrint('practice-sheet')}
          onPracticePromptWithAi={(prompt) => onOpenAiPartner(prompt)}
        />

        {/* Print-only Worksheet View */}
        <PrintableWorksheet
          t={t}
          uiLang={uiLang}
          unit={unit}
          mode={printMode}
        />
      </main>

      <PrintExportModal
        t={t}
        uiLang={uiLang}
        isOpen={printModalOpen}
        unit={unit}
        mode={printMode}
        onClose={() => setPrintModalOpen(false)}
      />

      {/* Persistent Bottom Lesson Progress Bar */}
      <BottomProgressBar
        t={t}
        listenDone={listenCount >= 1}
        readDone={visitedTabs.includes('vocabulary')}
        trackDone={anyWordChecked}
        speakDone={visitedTabs.includes('speaking')}
        aiDone={hasPracticedAi}
        onJumpToAudio={() => scrollToElement('lesson-audio')}
        onJumpToPassage={() => scrollToElement('lesson-passage')}
        onJumpToTab={(tab) => {
          handleTabChange(tab);
          scrollToElement('lesson-output');
        }}
        onOpenAi={() => onOpenAiPartner()}
      />
    </>
  );
}
