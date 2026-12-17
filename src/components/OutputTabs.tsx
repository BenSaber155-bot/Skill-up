import { useEffect, useState } from 'react';
import {
  BookMarked,
  Check,
  CheckSquare,
  Languages,
  MessageSquare,
  Printer,
  Sparkles,
  Volume2,
} from 'lucide-react';
import type { Translations } from '../data/i18n';
import type { LessonTab, LessonUnit, SpeakingPrompt, UiLang } from '../types';
import { speakShortEnglish } from '../utils/speech';

interface OutputTabsProps {
  t: Translations;
  uiLang: UiLang;
  unit: LessonUnit;
  activeTab: LessonTab;
  highlightedWord?: string | null;
  speechRate: number;
  onTabChange: (tab: LessonTab) => void;
  getWordChecks: (unitId: string, word: string) => boolean[];
  onToggleWordCheck: (unitId: string, word: string, index: number) => void;
  onPrintPracticeSheet: () => void;
  onPracticePromptWithAi: (prompt: SpeakingPrompt) => void;
}

export function OutputTabs({
  t,
  uiLang,
  unit,
  activeTab,
  highlightedWord,
  speechRate,
  onTabChange,
  getWordChecks,
  onToggleWordCheck,
  onPrintPracticeSheet,
  onPracticePromptWithAi,
}: OutputTabsProps) {
  const [showArabicHelper, setShowArabicHelper] = useState(uiLang === 'ar');

  useEffect(() => {
    setShowArabicHelper(uiLang === 'ar');
  }, [uiLang]);

  const tabs: Array<{ id: LessonTab; label: string; icon: typeof BookMarked }> = [
    { id: 'vocabulary', label: t.lesson.tabVocabulary, icon: BookMarked },
    { id: 'tracking', label: t.lesson.tabTracking, icon: CheckSquare },
    { id: 'speaking', label: t.lesson.tabSpeaking, icon: MessageSquare },
  ];

  return (
    <section
      id="lesson-output"
      className="no-print rounded-2xl border border-slate-200/90 bg-white overflow-hidden"
    >
      {/* Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-[#F8F7F2]/60 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#1B365D] text-white'
                    : 'text-slate-600 hover:bg-white hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'vocabulary' && (
          <button
            type="button"
            onClick={() => setShowArabicHelper((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Languages className="h-3.5 w-3.5 text-[#1B365D]" aria-hidden="true" />
            <span>{showArabicHelper ? t.lesson.hideArabic : t.lesson.showArabic}</span>
          </button>
        )}

        {activeTab === 'tracking' && (
          <button
            type="button"
            onClick={onPrintPracticeSheet}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>{t.lesson.printPracticeSheet}</span>
          </button>
        )}
      </div>

      {/* Tab Content */}
      <div className="p-5 sm:p-6">
        {/* TAB 1: VOCABULARY */}
        {activeTab === 'vocabulary' && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {unit.vocabulary.map((item) => {
              const isHighlighted =
                Boolean(highlightedWord) &&
                item.word.toLowerCase() === highlightedWord?.toLowerCase();
              return (
                <article
                  key={item.word}
                  className={`flex flex-col justify-between rounded-xl border p-4 space-y-3 transition-colors ${
                    isHighlighted
                      ? 'border-[#4A7C59] bg-[#EDF4EE]/55 ring-2 ring-[#4A7C59]/25'
                      : 'border-slate-200/90 bg-[#F8F7F2]/50'
                  }`}
                >
                <div className="space-y-2">
                  {/* Word & Speaker (Always LTR) */}
                  <div dir="ltr" className="flex items-start justify-between gap-2 text-left">
                    <div>
                      <h3 className="font-english-display text-lg font-semibold text-slate-900">
                        {item.word}
                      </h3>
                      <span className="inline-block text-xs font-medium text-amber-800">
                        {t.lesson.posLabels[item.partOfSpeech] ?? item.partOfSpeech}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakShortEnglish(item.word, speechRate)}
                      aria-label={`${t.lesson.listenPronunciation}: ${item.word}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-[#1B365D] hover:border-slate-300 transition-colors shrink-0 cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Simple English Meaning (Always LTR) */}
                  <p dir="ltr" className="font-english text-sm leading-relaxed text-slate-700 text-left">
                    {item.englishMeaning}
                  </p>

                  {/* Optional Arabic Helper Subtitle */}
                  {showArabicHelper && (
                    <p
                      dir="rtl"
                      className="rounded-lg bg-white px-3 py-1.5 text-sm font-medium text-[#1B365D] border border-slate-200/70 text-right"
                    >
                      {item.arabicMeaning}
                    </p>
                  )}
                </div>

                {/* Example Sentence (Always LTR) */}
                <div dir="ltr" className="border-t border-slate-200/70 pt-2.5 text-left space-y-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {t.lesson.vocabExampleLabel}
                  </span>
                  <p className="font-english text-xs leading-relaxed text-slate-600 italic">
                    “{item.exampleSentence}”
                  </p>
                </div>
              </article>
              );
            })}
          </div>
        )}

        {/* TAB 2: WORD TRACKING */}
        {activeTab === 'tracking' && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
              {t.lesson.trackingIntro}
            </p>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F8F7F2] text-xs font-semibold text-slate-600">
                    <th className="px-4 py-3 text-start">{t.lesson.trackingColWord}</th>
                    <th className="px-4 py-3 text-start">{t.lesson.trackingColPos}</th>
                    <th className="px-4 py-3 text-start">{t.lesson.trackingColUses}</th>
                    <th className="px-4 py-3 text-start">{t.lesson.trackingColProgress}</th>
                    <th className="px-4 py-3 text-start">{t.lesson.trackingColStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {unit.vocabulary.map((item) => {
                    const checks = getWordChecks(unit.id, item.word);
                    const count = checks.filter(Boolean).length;
                    const isActivated = count === 5;

                    return (
                      <tr
                        key={item.word}
                        className={isActivated ? 'bg-[#EDF4EE]/40' : 'hover:bg-slate-50/70'}
                      >
                        <td className="px-4 py-3.5">
                          <div dir="ltr" className="inline-flex items-center gap-2">
                            <span className="font-english font-semibold text-slate-900">
                              {item.word}
                            </span>
                            <button
                              type="button"
                              onClick={() => speakShortEnglish(item.word, speechRate)}
                              aria-label={`${t.lesson.listenPronunciation}: ${item.word}`}
                              className="text-slate-400 hover:text-[#1B365D] cursor-pointer"
                            >
                              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-xs font-medium text-slate-500">
                          {t.lesson.posLabels[item.partOfSpeech] ?? item.partOfSpeech}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2">
                            {checks.map((checked, idx) => (
                              <button
                                key={idx}
                                type="button"
                                role="checkbox"
                                aria-checked={checked}
                                aria-label={`${item.word} use ${idx + 1}`}
                                onClick={() => onToggleWordCheck(unit.id, item.word, idx)}
                                className={`flex h-7 w-7 items-center justify-center rounded-md border text-xs font-semibold transition-colors cursor-pointer ${
                                  checked
                                    ? 'border-[#4A7C59] bg-[#4A7C59] text-white'
                                    : 'border-slate-300 bg-white text-transparent hover:border-[#1B365D]'
                                }`}
                              >
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 font-mono-tabular text-xs font-semibold text-slate-700">
                          {count}/5
                        </td>
                        <td className="px-4 py-3.5">
                          {isActivated ? (
                            <span className="inline-flex items-center rounded-md bg-[#EDF4EE] px-2.5 py-1 text-xs font-semibold text-[#4A7C59] whitespace-nowrap">
                              {t.lesson.activatedBadge}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400 whitespace-nowrap">
                              {t.lesson.inProgressStatus}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: SPEAKING PROMPTS */}
        {activeTab === 'speaking' && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
              {t.lesson.speakingIntro}
            </p>

            <div className="space-y-3">
              {unit.speakingPrompts.map((prompt, index) => (
                <div
                  key={prompt.id}
                  className="rounded-xl border border-slate-200/90 bg-[#F8F7F2]/60 p-4 sm:p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-2 flex-1">
                    <div dir="ltr" className="flex items-start gap-3 text-left">
                      <span className="font-mono-tabular text-xs font-semibold text-[#1B365D] mt-1 shrink-0">
                        0{index + 1}.
                      </span>
                      <p className="font-english text-base font-medium text-slate-900 leading-relaxed">
                        {prompt.question}
                      </p>
                    </div>

                    {prompt.starterHint && (
                      <div className="ps-7">
                        <div className="inline-flex flex-wrap items-center gap-2 rounded-lg border border-[#4A7C59]/25 bg-[#EDF4EE]/60 px-3 py-1.5 text-xs">
                          <span className="font-semibold text-[#4A7C59]">
                            {t.lesson.starterHintLabel}:
                          </span>
                          <span dir="ltr" className="font-english text-slate-800 italic">
                            “{prompt.starterHint}”
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 ps-7">
                      <span className="text-xs text-slate-500">
                        {t.lesson.speakingUseWords}
                      </span>
                      <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
                        {prompt.suggestedWords.map((w) => (
                          <span
                            key={w}
                            className="font-english rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900"
                          >
                            {w}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-start sm:self-center">
                    <button
                      type="button"
                      onClick={() => speakShortEnglish(prompt.question, speechRate)}
                      aria-label={t.lesson.speakingListenPrompt}
                      title={t.lesson.speakingListenPrompt}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-[#1B365D] hover:border-slate-300 transition-colors cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onPracticePromptWithAi(prompt)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B365D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#152a49] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
                      <span>{t.lesson.speakingPracticeAi}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
