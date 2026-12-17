import type { Translations } from '../data/i18n';
import type { LessonUnit, UiLang } from '../types';

interface PrintableWorksheetProps {
  t: Translations;
  uiLang: UiLang;
  unit: LessonUnit;
  mode: 'unit' | 'practice-sheet';
}

export function PrintableWorksheet({
  t,
  uiLang,
  unit,
  mode,
}: PrintableWorksheetProps) {
  const topicText = uiLang === 'ar' ? unit.topicAr : unit.topicEn;
  const grammarText = uiLang === 'ar' ? unit.grammarFocusAr : unit.grammarFocusEn;

  return (
    <div className="hidden print:block space-y-6 text-black bg-white">
      {/* a. Worksheet Header */}
      <header className="border-b-2 border-slate-900 pb-4 space-y-2 print-break-inside-avoid">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-600">
              {mode === 'practice-sheet' ? t.print.practiceSheetTitle : t.print.unitSheetTitle}
            </p>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-800">
              <span className="border border-slate-800 px-2 py-0.5 rounded">
                {unit.level}
              </span>
              <span className="font-mono-tabular">
                {t.dashboard.unitLabel} {unit.unitNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span>{topicText}</span>
            </div>
            <h1 dir="ltr" className="font-english-display text-2xl font-bold text-black pt-0.5 text-left">
              {unit.title}
            </h1>
            <p className="text-xs text-slate-700">
              <span className="font-semibold text-black">{t.dashboard.grammarFocus}: </span>
              {grammarText}
            </p>
          </div>

          <div className="text-xs text-slate-700 space-y-2 text-end shrink-0">
            <p>{t.print.nameLine}: ________________________</p>
            <p>{t.print.dateLine}: ______________</p>
          </div>
        </div>
      </header>

      {mode === 'practice-sheet' ? (
        <section className="space-y-4">
          <p className="text-xs text-slate-700">{t.print.instructionsPractice}</p>
          <table className="w-full border-collapse border border-slate-400 text-xs">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="border border-slate-400 px-3 py-2 text-start font-bold text-black">
                  {t.lesson.trackingColWord}
                </th>
                <th className="border border-slate-400 px-3 py-2 text-start font-bold text-black">
                  {t.lesson.trackingColUses}
                </th>
                <th className="border border-slate-400 px-3 py-2 text-start font-bold text-black w-1/2">
                  {t.print.sentenceNotesHeader}
                </th>
              </tr>
            </thead>
            <tbody>
              {unit.vocabulary.map((item) => (
                <tr key={item.word} className="print-break-inside-avoid">
                  <td dir="ltr" className="border border-slate-400 px-3 py-2.5 align-top text-left">
                    <div className="font-bold text-sm text-black">{item.word}</div>
                    <div className="text-[11px] text-slate-600">{item.partOfSpeech}</div>
                    <div className="text-[11px] text-slate-800 mt-1">{item.englishMeaning}</div>
                    <div dir="rtl" className="text-[11px] text-slate-800 mt-0.5 text-right">
                      {item.arabicMeaning}
                    </div>
                  </td>
                  <td className="border border-slate-400 px-3 py-2.5 align-top">
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2, 3, 4].map((idx) => (
                        <span
                          key={idx}
                          className="inline-block h-4 w-4 border border-slate-800 bg-white"
                        />
                      ))}
                    </div>
                  </td>
                  <td className="border border-slate-400 px-3 py-7" />
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <div className="space-y-6">
          {/* b. Full Reading Passage (Always LTR) */}
          <section className="space-y-3">
            <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
              {t.lesson.readingPassage}
            </h2>
            <div dir="ltr" className="font-english space-y-3 text-[11pt] leading-[1.65] text-black text-left">
              {unit.paragraphs.map((paragraph, idx) => (
                <p key={idx} className="print-break-inside-avoid">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>

          {/* c. Vocabulary Table & Cards (EN LTR + AR RTL) */}
          <section className="space-y-3">
            <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
              {t.lesson.tabVocabulary}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {unit.vocabulary.map((item) => (
                <article
                  key={item.word}
                  className="border border-slate-300 rounded p-3 space-y-1.5 print-break-inside-avoid bg-white"
                >
                  <div dir="ltr" className="flex items-baseline justify-between gap-2 text-left">
                    <span className="font-english-display text-sm font-bold text-black">
                      {item.word}{' '}
                      <span className="font-sans text-[11px] font-normal text-slate-600">
                        ({item.partOfSpeech})
                      </span>
                    </span>
                    <span dir="rtl" className="text-xs font-semibold text-black text-right">
                      {item.arabicMeaning}
                    </span>
                  </div>
                  <p dir="ltr" className="font-english text-xs text-slate-800 leading-snug text-left">
                    {item.englishMeaning}
                  </p>
                  <p dir="ltr" className="font-english text-[11px] italic text-slate-600 leading-snug text-left">
                    “{item.exampleSentence}”
                  </p>
                </article>
              ))}
            </div>
          </section>

          {/* d. Word Tracking Checklist (5 empty printable checkboxes) */}
          <section className="space-y-2.5 print-break-inside-avoid">
            <div>
              <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
                {t.print.trackingSectionTitle}
              </h2>
              <p className="mt-1 text-[11px] text-slate-600">{t.print.trackingSectionHint}</p>
            </div>

            <table className="w-full border-collapse border border-slate-300 text-xs">
              <thead>
                <tr className="border-b border-slate-400">
                  <th className="border border-slate-300 px-3 py-1.5 text-start font-bold text-black">
                    {t.lesson.trackingColWord}
                  </th>
                  <th className="border border-slate-300 px-3 py-1.5 text-start font-bold text-black">
                    {t.lesson.trackingColPos}
                  </th>
                  <th className="border border-slate-300 px-3 py-1.5 text-start font-bold text-black">
                    {t.lesson.trackingColUses}
                  </th>
                </tr>
              </thead>
              <tbody>
                {unit.vocabulary.map((item) => (
                  <tr key={item.word} className="print-break-inside-avoid">
                    <td dir="ltr" className="border border-slate-300 px-3 py-2 font-semibold text-black text-left">
                      {item.word}
                    </td>
                    <td className="border border-slate-300 px-3 py-2 text-slate-700">
                      {t.lesson.posLabels[item.partOfSpeech] ?? item.partOfSpeech}
                    </td>
                    <td className="border border-slate-300 px-3 py-2">
                      <div className="flex items-center gap-2">
                        {[0, 1, 2, 3, 4].map((idx) => (
                          <span
                            key={idx}
                            className="inline-block h-4 w-4 border border-slate-800 bg-white"
                          />
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* e. Speaking Prompts with handwritten note space */}
          <section className="space-y-3">
            <h2 className="border-b border-slate-300 pb-1 text-xs font-bold uppercase tracking-wider text-slate-800">
              {t.lesson.tabSpeaking}
            </h2>
            <div className="space-y-3">
              {unit.speakingPrompts.map((prompt, idx) => (
                <div
                  key={prompt.id}
                  className="border border-slate-300 rounded p-3 space-y-2 print-break-inside-avoid"
                >
                  <div dir="ltr" className="flex items-start gap-2 text-xs text-left">
                    <span className="font-mono-tabular font-bold text-black">
                      0{idx + 1}.
                    </span>
                    <p className="font-english font-medium text-black leading-snug">
                      {prompt.question}
                    </p>
                  </div>
                  <div dir="ltr" className="flex flex-wrap items-center gap-1.5 ps-6 text-[10px] text-slate-700">
                    <span className="font-semibold">{t.lesson.speakingUseWords}</span>
                    <span>{prompt.suggestedWords.join(' · ')}</span>
                  </div>
                  <div className="pt-1 space-y-4">
                    <p className="text-[10px] text-slate-500">{t.print.notesLineLabel}</p>
                    <div className="border-b border-slate-300 h-4" />
                    <div className="border-b border-slate-300 h-4" />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
