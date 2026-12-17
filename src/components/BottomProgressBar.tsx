import { Check } from 'lucide-react';
import type { Translations } from '../data/i18n';
import type { LessonTab } from '../types';

interface BottomProgressBarProps {
  t: Translations;
  listenDone: boolean;
  readDone: boolean;
  trackDone: boolean;
  speakDone: boolean;
  aiDone: boolean;
  onJumpToAudio: () => void;
  onJumpToPassage: () => void;
  onJumpToTab: (tab: LessonTab) => void;
  onOpenAi: () => void;
}

export function BottomProgressBar({
  t,
  listenDone,
  readDone,
  trackDone,
  speakDone,
  aiDone,
  onJumpToAudio,
  onJumpToPassage,
  onJumpToTab,
  onOpenAi,
}: BottomProgressBarProps) {
  const steps = [
    { id: 'listen', label: t.bottomBar.stepListen, done: listenDone, onClick: onJumpToAudio },
    { id: 'read', label: t.bottomBar.stepRead, done: readDone, onClick: onJumpToPassage },
    { id: 'track', label: t.bottomBar.stepTrack, done: trackDone, onClick: () => onJumpToTab('tracking') },
    { id: 'speak', label: t.bottomBar.stepSpeak, done: speakDone, onClick: () => onJumpToTab('speaking') },
    { id: 'ai', label: t.bottomBar.stepAi, done: aiDone, onClick: onOpenAi },
  ];

  const completedCount = steps.filter((s) => s.done).length;

  return (
    <div className="no-print fixed bottom-0 inset-x-0 z-30 border-t border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <span className="text-[11px] font-bold tracking-wider text-slate-500 whitespace-nowrap">
            {t.bottomBar.inThisLesson}
          </span>
          <span className="font-mono-tabular text-xs font-semibold text-[#1B365D]">
            {completedCount}/5
          </span>
        </div>

        <nav
          aria-label={t.bottomBar.inThisLesson}
          className="flex flex-1 items-center justify-start sm:justify-end gap-1.5 overflow-x-auto no-scrollbar"
        >
          {steps.map((step) => (
            <button
              key={step.id}
              type="button"
              onClick={step.onClick}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                step.done
                  ? 'bg-[#EDF4EE] text-[#4A7C59]'
                  : 'bg-[#F8F7F2] text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {step.done && <Check className="h-3 w-3 shrink-0" aria-hidden="true" />}
              <span>{step.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
