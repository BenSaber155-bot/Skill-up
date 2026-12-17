import type { LessonUnit, UiLang, VocabItem } from '../types';

export interface UnitSearchMatch {
  unit: LessonUnit;
  matchSource: 'title' | 'topic' | 'grammar' | 'passage';
  snippet: string;
}

export interface VocabSearchMatch {
  unit: LessonUnit;
  vocab: VocabItem;
}

export interface GlobalSearchResults {
  unitMatches: UnitSearchMatch[];
  vocabMatches: VocabSearchMatch[];
}

function buildExcerptAround(text: string, normalizedQuery: string, maxLength = 96): string {
  const lower = text.toLowerCase();
  const idx = lower.indexOf(normalizedQuery);
  if (idx === -1) {
    return text.length > maxLength ? `${text.slice(0, maxLength).trim()}…` : text;
  }

  const padding = Math.floor((maxLength - normalizedQuery.length) / 2);
  const start = Math.max(0, idx - padding);
  const end = Math.min(text.length, idx + normalizedQuery.length + padding);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < text.length ? '…' : '';
  return `${prefix}${text.slice(start, end).trim()}${suffix}`;
}

export function runGlobalSearch(
  units: LessonUnit[],
  rawQuery: string,
  uiLang: UiLang,
): GlobalSearchResults {
  const query = rawQuery.trim().toLowerCase();
  if (!query) {
    return { unitMatches: [], vocabMatches: [] };
  }

  const unitMatches: UnitSearchMatch[] = [];
  const vocabMatches: VocabSearchMatch[] = [];

  for (const unit of units) {
    // 1. Unit-level & Reading Passage matches
    const titleHit =
      unit.title.toLowerCase().includes(query) ||
      `${unit.level} ${unit.unitNumber}`.toLowerCase().includes(query) ||
      `unit ${unit.unitNumber}`.toLowerCase().includes(query);

    const topicText = uiLang === 'ar' ? unit.topicAr : unit.topicEn;
    const topicHit =
      unit.topicEn.toLowerCase().includes(query) ||
      unit.topicAr.toLowerCase().includes(query);

    const grammarText = uiLang === 'ar' ? unit.grammarFocusAr : unit.grammarFocusEn;
    const grammarHit =
      unit.grammarFocusEn.toLowerCase().includes(query) ||
      unit.grammarFocusAr.toLowerCase().includes(query);

    const matchedParagraph = unit.paragraphs.find((p) =>
      p.toLowerCase().includes(query),
    );

    if (titleHit) {
      unitMatches.push({
        unit,
        matchSource: 'title',
        snippet: topicText,
      });
    } else if (topicHit) {
      unitMatches.push({
        unit,
        matchSource: 'topic',
        snippet: unit.topicEn.toLowerCase().includes(query) ? unit.topicEn : unit.topicAr,
      });
    } else if (grammarHit) {
      unitMatches.push({
        unit,
        matchSource: 'grammar',
        snippet: unit.grammarFocusEn.toLowerCase().includes(query)
          ? unit.grammarFocusEn
          : unit.grammarFocusAr,
      });
    } else if (matchedParagraph) {
      unitMatches.push({
        unit,
        matchSource: 'passage',
        snippet: buildExcerptAround(matchedParagraph, query),
      });
    }

    // 2. Vocabulary matches (English word, variants, English meaning, Arabic translation)
    for (const vocab of unit.vocabulary) {
      const vocabHit =
        vocab.word.toLowerCase().includes(query) ||
        (vocab.variants ?? []).some((v) => v.toLowerCase().includes(query)) ||
        vocab.englishMeaning.toLowerCase().includes(query) ||
        vocab.arabicMeaning.toLowerCase().includes(query);

      if (vocabHit) {
        vocabMatches.push({ unit, vocab });
      }
    }
  }

  return {
    unitMatches: unitMatches.slice(0, 12),
    vocabMatches: vocabMatches.slice(0, 18),
  };
}
