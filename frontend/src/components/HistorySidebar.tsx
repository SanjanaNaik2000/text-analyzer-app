import React from 'react';
import { FileText, RefreshCw } from 'lucide-react';
import type { AnalysisResult } from '../types';
import { formatDateTime } from '../lib/wordCount';

interface HistorySidebarProps {
  history: AnalysisResult[];
  isLoading: boolean;
  error: string | null;
  selectedId: number | string | null;
  onSelect: (submission: AnalysisResult) => void;
  onRefresh: () => void;
}

export const HistorySidebar: React.FC<HistorySidebarProps> = ({
  history,
  isLoading,
  error,
  selectedId,
  onSelect,
  onRefresh,
}) => {
  return (
    <aside className="flex flex-col rounded-xl border border-slate-200 bg-white lg:sticky lg:top-20 lg:max-h-[calc(100vh-6.5rem)]">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
        <div className="flex items-baseline gap-2">
          <h2 className="text-sm font-bold text-slate-900">Past Submissions</h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {history.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          aria-label="Refresh history"
          title="Refresh history"
          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-50"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading && history.length === 0 ? (
          <div className="divide-y divide-slate-100">
            {[1, 2, 3].map((n) => (
              <div key={n} className="p-4">
                <div className="mb-2 flex items-center justify-between">
                  <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-16 animate-pulse rounded bg-slate-200" />
                </div>
                <div className="space-y-1.5">
                  <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-4/5 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-4">
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-center">
              <p className="text-xs font-medium text-red-700">{error}</p>
              <button
                type="button"
                onClick={onRefresh}
                className="mt-3 rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50"
              >
                Retry
              </button>
            </div>
          </div>
        ) : history.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <FileText className="mb-3 h-6 w-6 text-slate-400" />
            <p className="text-sm font-semibold text-slate-800">
              No past submissions yet
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Complete all 10 passages and submit an analysis to populate your
              history.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {history.map((item, idx) => {
              const itemKey = item.id ?? `${item.created_at ?? idx}`;
              const isSelected =
                selectedId !== null &&
                item.id !== undefined &&
                selectedId === item.id;

              return (
                <li key={itemKey}>
                  <button
                    type="button"
                    onClick={() => onSelect(item)}
                    className={`w-full px-4 py-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                      isSelected ? 'bg-slate-100' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-medium text-slate-500">
                        {formatDateTime(item.created_at)}
                      </span>
                      <span className="shrink-0 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700 tabular-nums">
                        {item.analysis_word_count} / 100w
                      </span>
                    </div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-700">
                      {item.analysis_text}
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </aside>
  );
};
