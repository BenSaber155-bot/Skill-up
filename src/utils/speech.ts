import type { CefrLevel } from '../types';

export const SPEECH_SPEED_PRESETS = [0.6, 0.75, 0.85, 1.0, 1.2] as const;

export function getDefaultSpeechRateForLevel(level?: CefrLevel): number {
  if (level === 'A1' || level === 'A2') return 0.8;
  if (level === 'B1' || level === 'B2') return 0.9;
  if (level === 'C1' || level === 'C2') return 0.95;
  return 0.85;
}

export function resolveSpeechRate(
  preferredRate: number | null | undefined,
  level?: CefrLevel,
): number {
  if (
    typeof preferredRate === 'number' &&
    Number.isFinite(preferredRate) &&
    preferredRate >= 0.5 &&
    preferredRate <= 1.5
  ) {
    return preferredRate;
  }
  return getDefaultSpeechRateForLevel(level);
}

export function formatSpeechRate(rate: number): string {
  if (rate === 1 || rate === 1.2 || rate === 0.6) {
    return `${rate.toFixed(1)}x`;
  }
  return `${rate.toFixed(2).replace(/0$/, '')}x`;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function selectEnglishVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const preferred =
    voices.find((v) => v.lang.startsWith('en-GB') && v.localService) ||
    voices.find((v) => v.lang.startsWith('en-US') && v.localService) ||
    voices.find((v) => v.lang.startsWith('en-')) ||
    voices[0];

  return preferred ?? null;
}

export function stopSpeech(): void {
  if (!isSpeechSynthesisSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakShortEnglish(text: string, rate = 0.85): void {
  if (!isSpeechSynthesisSupported() || !text.trim()) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = rate;
  const voice = selectEnglishVoice();
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

export function speakWithCallbacks(
  text: string,
  rate = 0.9,
  callbacks?: {
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  },
): boolean {
  if (!isSpeechSynthesisSupported() || !text.trim()) {
    callbacks?.onError?.();
    return false;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = rate;
  const voice = selectEnglishVoice();
  if (voice) utterance.voice = voice;
  utterance.onstart = () => callbacks?.onStart?.();
  utterance.onend = () => callbacks?.onEnd?.();
  utterance.onerror = () => callbacks?.onError?.();
  window.speechSynthesis.speak(utterance);
  callbacks?.onStart?.();
  return true;
}

export interface SentenceChunk {
  paragraphIndex: number;
  sentenceIndex: number;
  text: string;
}

export function splitParagraphsIntoSentences(paragraphs: string[]): SentenceChunk[] {
  const chunks: SentenceChunk[] = [];
  paragraphs.forEach((paragraph, pIdx) => {
    const matches = paragraph.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g);
    const sentences = matches ? matches.map((s) => s.trim()).filter(Boolean) : [paragraph];
    sentences.forEach((sentence) => {
      chunks.push({
        paragraphIndex: pIdx,
        sentenceIndex: chunks.length,
        text: sentence,
      });
    });
  });
  return chunks;
}
