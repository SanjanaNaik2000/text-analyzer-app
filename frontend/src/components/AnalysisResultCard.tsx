import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { AnalysisResult } from '../types';
import { formatDateTime } from '../lib/wordCount';

interface AnalysisResultCardProps {
  result: AnalysisResult | null;
  isLoading?: boolean;
  title?: string;
}

export const AnalysisResultCard: React.FC<AnalysisResultCardProps> = ({
  result,
  isLoading = false,
  title = 'AI Combined Analysis',
}) => {
  const [copied, setCopied] = useState(false);

  if (isLoading) {
    return (
      <div
        aria-busy="true"
        className="rounded-xl border border-slate-200 bg-white p-6"
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="h-5 w-44 animate-pulse rounded bg-slate-200" />
          <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="space-y-2.5">
          <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-11/12 animate-pulse rounded bg-slate-100" />
          <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
        </div>
        <p className="mt-4 text-xs font-medium text-slate-500">
          Synthesizing all 10 passages...
        </p>
      </div>
    );
  }

  if (!result) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.analysis_text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <section className="rounded-xl border border-slate-300 bg-white p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            {title}
          </h2>
          {result.created_at && (
            <p className="mt-0.5 text-xs text-slate-500">
              Generated {formatDateTime(result.created_at)}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 tabular-nums">
            {result.analysis_word_count} / 100 words max
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>

      <p className="max-w-[75ch] whitespace-pre-line text-sm leading-relaxed text-slate-800 sm:text-base">
        {result.analysis_text}
      </p>
    </section>
  );
};
