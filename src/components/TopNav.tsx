import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookMarked,
  BookOpen,
  ChevronDown,
  FileText,
  HelpCircle,
  Landmark,
  Search,
  X,
} from 'lucide-react';
import type { Translations } from '../data/i18n';
import type { LessonTab, LessonUnit, UiLang } from '../types';
import { runGlobalSearch } from '../utils/globalSearch';

interface TopNavProps {
  t: Translations;
  uiLang: UiLang;
  onToggleLang: (lang: UiLang) => void;
  units: LessonUnit[];
  activeUnit: LessonUnit | null;
  onSelectUnit: (unit: LessonUnit | null) => void;
  onSelectSearchResult: (
    unit: LessonUnit,
    tab?: LessonTab,
    highlightWord?: string,
  ) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenMethodModal: () => void;
  onOpenPlacementTest: () => void;
  totalActivatedWords: number;
  completedCount: number;
}

function renderHighlightedText(text: string, query: string) {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, idx) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark
        key={idx}
        className="rounded bg-amber-100 px-0.5 font-semibold text-slate-900"
      >
        {part}
      </mark>
    ) : (
      <span key={idx}>{part}</span>
    ),
  );
}

export function TopNav({
  t,
  uiLang,
  onToggleLang,
  units,
  activeUnit,
  onSelectUnit,
  onSelectSearchResult,
  searchQuery,
  onSearchChange,
  onOpenMethodModal,
  onOpenPlacementTest,
  totalActivatedWords,
  completedCount,
}: TopNavProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const desktopSearchRef = useRef<HTMLDivElement | null>(null);
  const mobileSearchRef = useRef<HTMLDivElement | null>(null);

  const results = useMemo(
    () => runGlobalSearch(units, searchQuery, uiLang),
    [units, searchQuery, uiLang],
  );

  const hasQuery = searchQuery.trim().length > 0;
  const hasAnyResults =
    results.unitMatches.length > 0 || results.vocabMatches.length > 0;

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      const inDesktop = desktopSearchRef.current?.contains(target);
      const inMobile = mobileSearchRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const handleChooseUnit = (unit: LessonUnit) => {
    setDropdownOpen(false);
    onSearchChange('');
    onSelectSearchResult(unit);
  };

  const handleChooseVocab = (unit: LessonUnit, word: string) => {
    setDropdownOpen(false);
    onSearchChange('');
    onSelectSearchResult(unit, 'vocabulary', word);
  };

  const renderSearchOverlay = () => {
    if (!dropdownOpen || !hasQuery) return null;

    return (
      <div
        role="region"
        aria-label="Global search results"
        className="absolute inset-x-0 top-full mt-2 z-50 rounded-2xl border border-slate-200 bg-white shadow-xl max-h-[70vh] overflow-y-auto divide-y divide-slate-100"
      >
        {!hasAnyResults ? (
          <div className="px-4 py-6 text-center space-y-1">
            <p className="text-sm font-semibold text-slate-800">
              {t.nav.searchNoResultsTitle}
            </p>
            <p className="text-xs text-slate-500">
              {t.nav.searchNoResultsDesc}
            </p>
          </div>
        ) : (
          <>
            {/* Group 1: Unit & Passage Matches */}
            {results.unitMatches.length > 0 && (
              <div className="p-2.5 space-y-1">
                <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-[#1B365D]" aria-hidden="true" />
                    <span>{t.nav.searchUnitsGroup}</span>
                  </span>
                  <span className="font-mono-tabular">{results.unitMatches.length}</span>
                </div>

                {results.unitMatches.map((match) => {
                  const sourceLabel =
                    match.matchSource === 'passage'
                      ? t.nav.searchMatchedPassage
                      : match.matchSource === 'grammar'
                      ? t.nav.searchMatchedGrammar
                      : t.nav.searchMatchedTopic;

                  return (
                    <button
                      key={match.unit.id}
                      type="button"
                      onClick={() => handleChooseUnit(match.unit)}
                      className="w-full rounded-xl px-3 py-2.5 text-start hover:bg-[#F8F7F2] transition-colors cursor-pointer space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                          {match.unit.domain === 'banking' && (
                            <>
                              <span className="inline-flex items-center gap-1 font-semibold text-[#1B365D]">
                                <Landmark className="h-3 w-3" aria-hidden="true" />
                                <span>{t.nav.bankingTag}</span>
                              </span>
                              <span aria-hidden="true">·</span>
                            </>
                          )}
                          <span className="font-mono-tabular font-bold text-[#1B365D]">
                            {match.unit.level}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">
                            {t.dashboard.unitLabel} {match.unit.unitNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-800 font-medium">
                            {sourceLabel}
                          </span>
                        </div>
                      </div>
                      <p
                        dir="ltr"
                        className="font-english text-sm font-semibold text-slate-900 text-left truncate"
                      >
                        {renderHighlightedText(match.unit.title, searchQuery)}
                      </p>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {renderHighlightedText(match.snippet, searchQuery)}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Group 2: Vocabulary Matches */}
            {results.vocabMatches.length > 0 && (
              <div className="p-2.5 space-y-1">
                <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <BookMarked className="h-3.5 w-3.5 text-[#4A7C59]" aria-hidden="true" />
                    <span>{t.nav.searchVocabGroup}</span>
                  </span>
                  <span className="font-mono-tabular">{results.vocabMatches.length}</span>
                </div>

                {results.vocabMatches.map(({ unit, vocab }) => (
                  <button
                    key={`${unit.id}::${vocab.word}`}
                    type="button"
                    onClick={() => handleChooseVocab(unit, vocab.word)}
                    className="w-full rounded-xl px-3 py-2.5 text-start hover:bg-[#F8F7F2] transition-colors cursor-pointer space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div dir="ltr" className="flex items-baseline gap-2 text-left">
                        <span className="font-english text-sm font-bold text-slate-900">
                          {renderHighlightedText(vocab.word, searchQuery)}
                        </span>
                        <span className="text-[11px] font-medium text-amber-800">
                          {t.lesson.posLabels[vocab.partOfSpeech] ?? vocab.partOfSpeech}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                        {unit.domain === 'banking' && (
                          <>
                            <span className="inline-flex items-center gap-1 font-semibold text-[#1B365D]">
                              <Landmark className="h-3 w-3" aria-hidden="true" />
                              <span>{t.nav.bankingTag}</span>
                            </span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span className="font-mono-tabular font-bold text-[#1B365D]">
                          {unit.level}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate max-w-[140px]">{unit.title}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span
                        dir="ltr"
                        className="font-english text-slate-600 text-left line-clamp-1 flex-1 min-w-[140px]"
                      >
                        {renderHighlightedText(vocab.englishMeaning, searchQuery)}
                      </span>
                      <span dir="rtl" className="font-medium text-[#1B365D] shrink-0">
                        {renderHighlightedText(vocab.arabicMeaning, searchQuery)}
                      </span>
                    </div>

                    <div className="text-[11px] font-medium text-[#4A7C59]">
                      {t.nav.searchOpenVocabHint}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Brand Wordmark */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => onSelectUnit(null)}
            className="flex items-center gap-2.5 text-slate-900 hover:text-[#1B365D] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] rounded-lg px-1 py-0.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1B365D] text-white shrink-0">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight whitespace-nowrap">
              {t.brandName}
            </span>
          </button>

          {/* Current Level & Unit Quick Selector */}
          <div className="hidden lg:flex items-center gap-2 border-s border-slate-200 ps-4">
            <label htmlFor="unit-quick-select" className="sr-only">
              {t.nav.levelLabel}
            </label>
            <div className="relative flex items-center">
              <select
                id="unit-quick-select"
                value={activeUnit ? activeUnit.id : ''}
                onChange={(e) => {
                  const id = e.target.value;
                  if (!id) {
                    onSelectUnit(null);
                    return;
                  }
                  const found = units.find((u) => u.id === id);
                  if (found) onSelectUnit(found);
                }}
                className="appearance-none rounded-lg border border-slate-200 bg-[#F8F7F2] py-1.5 ps-3 pe-8 text-xs font-medium text-slate-700 hover:border-slate-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B365D] cursor-pointer max-w-[230px] truncate"
              >
                <option value="">{t.nav.allUnits}</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.domain === 'banking' ? `${t.nav.bankingTag} · ` : `${u.level} · `}
                    {t.dashboard.unitLabel} {u.unitNumber}: {u.title}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute end-2.5 h-3.5 w-3.5 text-slate-500"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              onClick={onOpenMethodModal}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.nav.methodGuide}</span>
            </button>

            <button
              type="button"
              onClick={onOpenPlacementTest}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8F7F2] px-2.5 py-1.5 text-xs font-semibold text-[#1B365D] hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
              <span>{t.nav.placementTest}</span>
            </button>
          </div>
        </div>

        {/* Desktop Global Search Input + Live Results Overlay */}
        <div className="hidden md:flex flex-1 max-w-sm lg:max-w-md" ref={desktopSearchRef}>
          <div className="relative w-full">
            <Search
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setDropdownOpen(true)}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setDropdownOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setDropdownOpen(false);
                }
              }}
              placeholder={t.nav.searchPlaceholder}
              aria-label={t.nav.searchPlaceholder}
              className="w-full rounded-lg border border-slate-200 bg-[#F8F7F2] py-1.5 ps-9 pe-8 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#1B365D] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1B365D]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  setDropdownOpen(false);
                }}
                aria-label={t.nav.clearSearch}
                className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            {renderSearchOverlay()}
          </div>
        </div>

        {/* Right Controls: Progress Summary + EN/AR Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600 tabular-nums whitespace-nowrap shrink-0">
            <span className="font-semibold text-[#4A7C59]">
              {totalActivatedWords} {t.nav.wordsActivated}
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              {completedCount}/{units.length} {t.nav.unitsCompleted}
            </span>
          </div>

          <div
            role="group"
            aria-label="Language toggle"
            className="inline-flex items-center rounded-lg border border-slate-200 bg-[#F8F7F2] p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              aria-pressed={uiLang === 'en'}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                uiLang === 'en'
                  ? 'bg-[#1B365D] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('ar')}
              aria-pressed={uiLang === 'ar'}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                uiLang === 'ar'
                  ? 'bg-[#1B365D] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              عربي
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Global Search Bar + Live Results Overlay */}
      <div
        className="border-t border-slate-100 px-4 py-2 md:hidden flex items-center gap-2"
        ref={mobileSearchRef}
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setDropdownOpen(true)}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setDropdownOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setDropdownOpen(false);
              }
            }}
            placeholder={t.nav.searchPlaceholder}
            aria-label={t.nav.searchPlaceholder}
            className="w-full rounded-lg border border-slate-200 bg-[#F8F7F2] py-1.5 ps-8 pe-7 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#1B365D] focus:bg-white focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                setDropdownOpen(false);
              }}
              aria-label={t.nav.clearSearch}
              className="absolute end-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          {renderSearchOverlay()}
        </div>

        <button
          type="button"
          onClick={onOpenPlacementTest}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-[#F8F7F2] px-2.5 py-1.5 text-xs font-semibold text-[#1B365D] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Award className="h-3.5 w-3.5 text-amber-700" />
          <span>{t.nav.placementTest}</span>
        </button>
        <button
          type="button"
          onClick={onOpenMethodModal}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-[#F8F7F2] px-2.5 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          <span>{t.nav.methodGuide}</span>
        </button>
      </div>
    </header>
  );
}
