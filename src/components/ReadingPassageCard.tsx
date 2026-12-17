import React, { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Languages, Volume2, X } from 'lucide-react';
import type { Translations } from '../data/i18n';
import type { LessonUnit, VocabItem } from '../types';
import { speakShortEnglish, splitParagraphsIntoSentences } from '../utils/speech';

interface ReadingPassageCardProps {
  t: Translations;
  unit: LessonUnit;
  activeSentenceIndex: number | null;
  speechRate: number;
}

export function ReadingPassageCard({
  t,
  unit,
  activeSentenceIndex,
  speechRate,
}: ReadingPassageCardProps) {
  const [highlightEnabled, setHighlightEnabled] = useState(true);
  const [showArabicPassage, setShowArabicPassage] = useState(false);
  const [selectedVocab, setSelectedVocab] = useState<VocabItem | null>(null);

  useEffect(() => {
    setShowArabicPassage(false);
    setSelectedVocab(null);
  }, [unit.id]);

  const sentenceChunks = useMemo(
    () => splitParagraphsIntoSentences(unit.paragraphs),
    [unit.paragraphs],
  );

  // Build lookup map from lowercase token/variant -> VocabItem
  const vocabLookup = useMemo(() => {
    const map = new Map<string, VocabItem>();
    unit.vocabulary.forEach((item) => {
      map.set(item.word.toLowerCase(), item);
      item.variants?.forEach((variant) => {
        map.set(variant.toLowerCase(), item);
      });
    });
    return map;
  }, [unit.vocabulary]);

  const vocabRegex = useMemo(() => {
    const forms = Array.from(vocabLookup.keys()).sort((a, b) => b.length - a.length);
    if (forms.length === 0) return null;
    const escaped = forms.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
  }, [vocabLookup]);

  const renderHighlightedSentence = (text: string) => {
    if (!highlightEnabled || !vocabRegex) {
      return text;
    }

    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    const regex = new RegExp(vocabRegex.source, 'gi');
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }
      const matchedText = match[0];
      const item = vocabLookup.get(matchedText.toLowerCase());
      if (item) {
        const isSelected = selectedVocab?.word === item.word;
        parts.push(
          <button
            key={`${match.index}-${matchedText}`}
            type="button"
            onClick={() =>
              setSelectedVocab((prev) => (prev?.word === item.word ? null : item))
            }
            onMouseEnter={() => setSelectedVocab(item)}
            className={`inline rounded px-1 py-0.5 font-medium transition-colors border-b-2 cursor-pointer ${
              isSelected
                ? 'bg-amber-200/80 border-amber-700 text-slate-950'
                : 'bg-amber-100/70 border-amber-400/80 text-slate-900 hover:bg-amber-200/70'
            }`}
          >
            {matchedText}
          </button>,
        );
      } else {
        parts.push(matchedText);
      }
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }

    return parts;
  };

  return (
    <section
      id="lesson-passage"
      className="no-print rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 space-y-6"
    >
      {/* Header Row (follows active UI language) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            {t.lesson.readingPassage}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">{t.lesson.readingTip}</p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          {unit.arabicParagraphs && unit.arabicParagraphs.length > 0 && (
            <button
              type="button"
              onClick={() => setShowArabicPassage((v) => !v)}
              aria-pressed={showArabicPassage}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showArabicPassage
                  ? 'border-[#1B365D] bg-[#1B365D] text-white'
                  : 'border-slate-200 bg-[#F8F7F2] text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Languages className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {showArabicPassage
                  ? t.lesson.hidePassageArabic
                  : t.lesson.showPassageArabic}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setHighlightEnabled((v) => !v);
              setSelectedVocab(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8F7F2] px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {highlightEnabled ? (
              <Eye className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            )}
            <span>{t.lesson.highlightVocab}</span>
          </button>
        </div>
      </div>

      {/* Interactive Vocabulary Tooltip Drawer */}
      {selectedVocab && (
        <div
          role="status"
          className="no-print rounded-xl border border-amber-200 bg-[#FEF9EC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="space-y-1">
            <div dir="ltr" className="flex items-center gap-2.5 text-start">
              <span className="font-english-display text-lg font-semibold text-slate-900">
                {selectedVocab.word}
              </span>
              <span className="text-xs font-medium text-amber-900">
                ({t.lesson.posLabels[selectedVocab.partOfSpeech] ?? selectedVocab.partOfSpeech})
              </span>
              <button
                type="button"
                onClick={() => speakShortEnglish(selectedVocab.word, speechRate)}
                aria-label={t.lesson.listenPronunciation}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-white border border-amber-200 text-slate-700 hover:text-[#1B365D] cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <p dir="ltr" className="font-english text-sm text-slate-700 text-start">
              {selectedVocab.englishMeaning}
            </p>
            <p dir="rtl" className="text-sm font-medium text-[#1B365D] text-start">
              {selectedVocab.arabicMeaning}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedVocab(null)}
            aria-label={t.aiPartner.close}
            className="self-start rounded-md p-1 text-slate-400 hover:bg-amber-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Always LTR Immersive English Reading Passage */}
      <article dir="ltr" className="font-english space-y-5 text-left">
        <h3 className="font-english-display text-2xl sm:text-3xl font-semibold text-slate-900 leading-tight">
          {unit.title}
        </h3>

        <div className="space-y-5 text-[17px] leading-[1.85] text-slate-800 max-w-[68ch]">
          {unit.paragraphs.map((_, pIdx) => {
            const pSentences = sentenceChunks.filter((c) => c.paragraphIndex === pIdx);
            return (
              <p key={pIdx}>
                {pSentences.map((chunk, idxInP) => {
                  const isSpokenNow = activeSentenceIndex === chunk.sentenceIndex;
                  return (
                    <span
                      key={chunk.sentenceIndex}
                      className={`rounded transition-colors ${
                        isSpokenNow ? 'bg-[#1B365D]/10 text-slate-950 px-0.5' : ''
                      }`}
                    >
                      {renderHighlightedSentence(chunk.text)}
                      {idxInP < pSentences.length - 1 ? ' ' : ''}
                    </span>
                  );
                })}
              </p>
            );
          })}
        </div>
      </article>

      {/* Toggleable Full Arabic Translation Helper (for A1–A2 Starter Units) */}
      {showArabicPassage && unit.arabicParagraphs && unit.arabicParagraphs.length > 0 && (
        <div
          dir="rtl"
          className="no-print rounded-xl border border-slate-200 bg-[#F8F7F2]/85 p-5 space-y-3 text-right"
        >
          <p className="text-xs font-semibold text-[#1B365D]">
            {t.lesson.arabicHelperLabel}
          </p>
          <div className="space-y-3 text-sm leading-relaxed text-slate-700">
            {unit.arabicParagraphs.map((arParagraph, idx) => (
              <p key={idx}>{arParagraph}</p>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
