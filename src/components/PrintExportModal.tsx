import { useState } from 'react';
import { Check, CheckCircle2, Download, Info, Printer, X } from 'lucide-react';
import type { Translations } from '../data/i18n';
import type { LessonUnit, UiLang } from '../types';
import { downloadPrintableHtml } from '../utils/printableHtml';

interface PrintExportModalProps {
  t: Translations;
  uiLang: UiLang;
  isOpen: boolean;
  unit: LessonUnit;
  mode: 'unit' | 'practice-sheet';
  onClose: () => void;
}

export function PrintExportModal({
  t,
  uiLang,
  isOpen,
  unit,
  mode,
  onClose,
}: PrintExportModalProps) {
  const [downloaded, setDownloaded] = useState(false);

  if (!isOpen) return null;

  const topicText = uiLang === 'ar' ? unit.topicAr : unit.topicEn;
  const includedItems =
    mode === 'practice-sheet'
      ? t.print.includedItemsPractice
      : t.print.includedItemsUnit;

  const handlePrintNow = () => {
    try {
      window.print();
    } catch {
      // Fallback handled cleanly by the visible Download button and iframe note
    }
  };

  const handleDownloadHtml = () => {
    downloadPrintableHtml(unit, uiLang, t, mode);
    setDownloaded(true);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="print-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-[#F8F7F2] px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#1B365D] text-white shrink-0">
              <Printer className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="print-modal-title" className="font-display text-lg font-semibold text-slate-900">
                {mode === 'practice-sheet' ? t.print.modalTitlePractice : t.print.modalTitle}
              </h2>
              <p className="text-xs text-slate-600">{t.print.modalSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.aiPartner.close}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {/* Unit Summary */}
          <div className="rounded-xl border border-slate-200/90 bg-[#F8F7F2]/70 p-4 space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span className="font-mono-tabular font-semibold text-[#1B365D]">
                {unit.level} · {t.dashboard.unitLabel} {unit.unitNumber}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-800 font-semibold">{topicText}</span>
            </div>
            <p dir="ltr" className="font-english-display text-base font-semibold text-slate-900 text-left">
              {unit.title}
            </p>
          </div>

          {/* Included Worksheet Sections */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600">
              {t.print.includedSectionsLabel}
            </p>
            <ul className="space-y-1.5">
              {includedItems.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-slate-700">
                  <Check className="h-4 w-4 text-[#4A7C59] mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Helpful Sandbox / Preview Note */}
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950 leading-relaxed">
            <Info className="h-4 w-4 text-amber-700 mt-0.5 shrink-0" aria-hidden="true" />
            <span>{t.print.iframeNote}</span>
          </div>

          {downloaded && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-[#4A7C59]/30 bg-[#EDF4EE] p-3.5 text-xs font-medium text-[#4A7C59]"
            >
              <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>{t.print.downloadSuccess}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={handlePrintNow}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <Printer className="h-4 w-4 text-[#1B365D]" aria-hidden="true" />
              <span>{t.print.printNowBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B365D] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#152a49] transition-colors cursor-pointer"
            >
              <Download className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span>{t.print.downloadHtmlBtn}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
