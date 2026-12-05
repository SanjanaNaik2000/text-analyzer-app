import React from 'react';
import { ArrowLeft } from 'lucide-react';
import type { AnalysisResult } from '../types';
import { countWords, formatDateTime } from '../lib/wordCount';
import { AnalysisResultCard } from './AnalysisResultCard';

interface HistoryDetailViewProps {
  submission: AnalysisResult;
  onBack: () => void;
}

export const HistoryDetailView: React.FC<HistoryDetailViewProps> = ({
  submission,
  onBack,
}) => {
  const sortedItems = [...(submission.items ?? [])].sort(
    (a, b) => a.position - b.position
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Input Editor</span>
        </button>

        <span className="text-xs font-medium text-slate-500">
          Submitted {formatDateTime(submission.created_at)}
        </span>
      </div>

      <AnalysisResultCard
        result={submission}
        title="Past Submission Analysis"
      />

      <div>
        <h3 className="mb-3 text-base font-bold text-slate-900">
          Original 10 Passages
        </h3>

        {sortedItems.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">
            No passage items were returned for this submission.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {sortedItems.map((item, idx) => {
              const passageText = item.text ?? item.content ?? '';
              const words = item.word_count ?? countWords(passageText);

              return (
                <article
                  key={item.id ?? `${item.position}-${idx}`}
                  className="rounded-xl border border-slate-200 bg-white p-4"
                >
                  <div className="mb-2 flex items-baseline justify-between gap-2 border-b border-slate-100 pb-2">
                    <span className="text-sm font-semibold text-slate-900">
                      Text {idx + 1}
                    </span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {words} words
                    </span>
                  </div>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                    {passageText}
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
