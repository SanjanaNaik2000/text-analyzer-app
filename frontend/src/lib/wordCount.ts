export const MIN_WORDS = 150;
export const MAX_WORDS = 250;
export const REQUIRED_PASSAGES = 10;

export type WordCountStatus = 'valid' | 'under' | 'over';

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function getWordCountStatus(count: number): WordCountStatus {
  if (count < MIN_WORDS) return 'under';
  if (count > MAX_WORDS) return 'over';
  return 'valid';
}

export function formatDateTime(isoString?: string): string {
  if (!isoString) return 'Just now';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}
