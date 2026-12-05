import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  MAX_WORDS,
  MIN_WORDS,
  countWords,
  getWordCountStatus,
} from '../lib/wordCount';

interface PassageCardProps {
  index: number;
  value: string;
  onChange: (index: number, nextValue: string) => void;
  disabled?: boolean;
}

export const PassageCard: React.FC<PassageCardProps> = ({
  index,
  value,
  onChange,
  disabled = false,
}) => {
  const wordCount = countWords(value);
  const status = getWordCountStatus(wordCount);

  const counterColorClasses =
    status === 'valid'
      ? 'text-emerald-700'
      : status === 'over'
        ? 'text-red-600'
        : 'text-amber-700';

  const textareaBorderClasses =
    status === 'valid'
      ? 'border-emerald-300 focus:border-emerald-600 focus:ring-emerald-600/15'
      : status === 'over'
        ? 'border-red-300 focus:border-red-600 focus:ring-red-600/15'
        : wordCount > 0
          ? 'border-amber-300 focus:border-amber-600 focus:ring-amber-600/15'
          : 'border-slate-300 focus:border-blue-600 focus:ring-blue-600/15';

  const renderValidationMessage = () => {
    if (status === 'valid') {
      return (
        <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>Valid length — ready for analysis.</span>
        </p>
      );
    }

    if (status === 'over') {
      const excess = wordCount - MAX_WORDS;
      return (
        <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>
            Over limit by {excess} {excess === 1 ? 'word' : 'words'} (max{' '}
            {MAX_WORDS}).
          </span>
        </p>
      );
    }

    const needed = MIN_WORDS - wordCount;
    return (
      <p className="flex items-center gap-1.5 text-xs font-medium text-amber-700">
        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
        <span>
          {wordCount === 0
            ? `Minimum ${MIN_WORDS} words required.`
            : `Add ${needed} more ${needed === 1 ? 'word' : 'words'} to reach ${MIN_WORDS}.`}
        </span>
      </p>
    );
  };

  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-2.5 flex items-baseline justify-between gap-2">
        <label
          htmlFor={`passage-${index}`}
          className="text-sm font-semibold text-slate-900"
        >
          Text {index + 1}
        </label>

        <span
          className={`font-mono text-xs font-semibold tabular-nums ${counterColorClasses}`}
        >
          {wordCount} / {MIN_WORDS}–{MAX_WORDS} words
        </span>
      </div>

      <textarea
        id={`passage-${index}`}
        rows={6}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(index, e.target.value)}
        placeholder={`Enter passage ${index + 1} (${MIN_WORDS}–${MAX_WORDS} words)...`}
        className={`w-full resize-y rounded-lg border bg-slate-50/40 p-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${textareaBorderClasses}`}
      />

      <div className="mt-2 min-h-[18px]">{renderValidationMessage()}</div>
    </div>
  );
};
