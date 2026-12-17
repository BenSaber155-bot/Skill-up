import { BookOpenCheck, ChevronDown, ChevronUp, Headphones, Mic, X } from 'lucide-react';
import type { Translations } from '../data/i18n';

interface MethodGuideContentProps {
  t: Translations;
}

function MethodPhasesGrid({ t }: MethodGuideContentProps) {
  const phases = [
    {
      title: t.method.phase1Title,
      tag: t.method.phase1Tag,
      steps: t.method.phase1Steps,
      desc: t.method.phase1Desc,
      icon: Headphones,
      accentClass: 'text-[#1B365D] bg-[#1B365D]/8',
    },
    {
      title: t.method.phase2Title,
      tag: t.method.phase2Tag,
      steps: t.method.phase2Steps,
      desc: t.method.phase2Desc,
      icon: Mic,
      accentClass: 'text-amber-800 bg-amber-100/70',
    },
    {
      title: t.method.phase3Title,
      tag: t.method.phase3Tag,
      steps: t.method.phase3Steps,
      desc: t.method.phase3Desc,
      icon: BookOpenCheck,
      accentClass: 'text-[#4A7C59] bg-[#EDF4EE]',
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-3 pt-4">
      {phases.map((phase) => {
        const Icon = phase.icon;
        return (
          <div
            key={phase.title}
            className="rounded-xl border border-slate-200/80 bg-[#F8F7F2]/70 p-4 flex flex-col gap-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold tracking-tight text-slate-900">
                {phase.title}
              </span>
              <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${phase.accentClass}`}>
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
            <p className="text-xs font-medium text-slate-500">{phase.tag}</p>
            <p className="text-xs font-semibold text-[#1B365D] pt-1">
              {phase.steps}
            </p>
            <p className="text-sm leading-relaxed text-slate-600">
              {phase.desc}
            </p>
          </div>
        );
      })}
    </div>
  );
}

interface MethodBannerProps {
  t: Translations;
  isExpanded: boolean;
  onToggle: () => void;
}

export function MethodBanner({ t, isExpanded, onToggle }: MethodBannerProps) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {t.method.bannerTitle}
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            {t.method.bannerSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isExpanded}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8F7F2] px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{isExpanded ? t.method.collapseLabel : t.method.expandLabel}</span>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {isExpanded && <MethodPhasesGrid t={t} />}
    </section>
  );
}

interface MethodModalProps {
  t: Translations;
  isOpen: boolean;
  onClose: () => void;
}

export function MethodModal({ t, isOpen, onClose }: MethodModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="method-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h2 id="method-modal-title" className="font-display text-2xl font-semibold text-slate-900">
              {t.method.bannerTitle}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t.method.bannerSubtitle}
            </p>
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

        <MethodPhasesGrid t={t} />
      </div>
    </div>
  );
}
