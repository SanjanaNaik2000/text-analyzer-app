import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Loader2, RotateCcw, Send, Wand2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SAMPLE_PASSAGES } from '../data/samplePassages';
import { ApiError, analyzeTexts, fetchHistory } from '../lib/api';
import {
  MAX_WORDS,
  MIN_WORDS,
  REQUIRED_PASSAGES,
  countWords,
} from '../lib/wordCount';
import type { AnalysisResult } from '../types';
import { AnalysisResultCard } from './AnalysisResultCard';
import { HistoryDetailView } from './HistoryDetailView';
import { HistorySidebar } from './HistorySidebar';
import { Navbar } from './Navbar';
import { PassageCard } from './PassageCard';

const createEmptyPassages = (): string[] =>
  Array.from({ length: REQUIRED_PASSAGES }, () => '');

export const DashboardView: React.FC = () => {
  const { token, logout } = useAuth();
  const [passages, setPassages] = useState<string[]>(createEmptyPassages);

  // Active analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<AnalysisResult | null>(null);

  // History state
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [selectedHistoryItem, setSelectedHistoryItem] =
    useState<AnalysisResult | null>(null);

  const resultSectionRef = useRef<HTMLDivElement | null>(null);

  const loadHistory = useCallback(async () => {
    if (!token) return;
    setIsLoadingHistory(true);
    setHistoryError(null);

    try {
      const items = await fetchHistory(token);
      setHistory(items);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        return;
      }
      setHistoryError(
        err instanceof ApiError
          ? err.message
          : 'Failed to load past submissions.'
      );
    } finally {
      setIsLoadingHistory(false);
    }
  }, [token, logout]);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  const validCount = useMemo(() => {
    return passages.filter((text) => {
      const words = countWords(text);
      return words >= MIN_WORDS && words <= MAX_WORDS;
    }).length;
  }, [passages]);

  const hasAnyText = useMemo(
    () => passages.some((text) => text.trim().length > 0),
    [passages]
  );

  const allPassagesValid = validCount === REQUIRED_PASSAGES;

  const handlePassageChange = (index: number, nextValue: string) => {
    setPassages((prev) => {
      const updated = [...prev];
      updated[index] = nextValue;
      return updated;
    });
  };

  const handleFillSampleText = () => {
    setPassages([...SAMPLE_PASSAGES]);
    setSelectedHistoryItem(null);
    setAnalyzeError(null);
  };

  const handleClearAll = () => {
    setPassages(createEmptyPassages());
    setAnalyzeError(null);
    setLatestResult(null);
  };

  const handleGenerateAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !allPassagesValid || isAnalyzing) return;

    setSelectedHistoryItem(null);
    setIsAnalyzing(true);
    setAnalyzeError(null);

    setTimeout(() => {
      resultSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 50);

    try {
      const result = await analyzeTexts(
        passages.map((p) => p.trim()),
        token
      );
      setLatestResult(result);
      await loadHistory();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        return;
      }
      setAnalyzeError(
        err instanceof ApiError
          ? err.message
          : 'Failed to generate analysis. Please try again.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Main Column */}
          <div className="lg:col-span-8 xl:col-span-9">
            {selectedHistoryItem ? (
              <HistoryDetailView
                submission={selectedHistoryItem}
                onBack={() => setSelectedHistoryItem(null)}
              />
            ) : (
              <form onSubmit={handleGenerateAnalysis} className="space-y-6">
                {/* Instruction & Action Header */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h1 className="text-lg font-bold text-slate-900 sm:text-xl">
                        Combined Passage Analysis
                      </h1>
                      <p className="mt-1 text-sm text-slate-600">
                        Enter 10 text passages (150–250 words each) for combined
                        AI analysis.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleFillSampleText}
                        disabled={isAnalyzing}
                        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-50 sm:text-sm"
                      >
                        <Wand2 className="h-4 w-4" />
                        <span>Fill Sample Text</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleClearAll}
                        disabled={!hasAnyText || isAnalyzing}
                        className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-40 sm:text-sm"
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span>Clear All</span>
                      </button>

                      <button
                        type="submit"
                        disabled={!allPassagesValid || isAnalyzing}
                        className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:text-sm"
                      >
                        {isAnalyzing ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                        <span>
                          {isAnalyzing ? 'Analyzing...' : 'Generate Analysis'}
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Completion Progress Bar */}
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-600">
                        Passage Completion Progress
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          allPassagesValid
                            ? 'text-emerald-700'
                            : 'text-slate-700'
                        }`}
                      >
                        {validCount} / {REQUIRED_PASSAGES} valid
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full transition-all duration-200 ${
                          allPassagesValid ? 'bg-emerald-600' : 'bg-slate-900'
                        }`}
                        style={{
                          width: `${(validCount / REQUIRED_PASSAGES) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </section>

                {/* Error & Result Display */}
                <div ref={resultSectionRef} className="space-y-4">
                  {analyzeError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{analyzeError}</span>
                    </div>
                  )}

                  {(isAnalyzing || latestResult) && (
                    <AnalysisResultCard
                      result={latestResult}
                      isLoading={isAnalyzing}
                    />
                  )}
                </div>

                {/* 10 Passage Cards Grid */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {passages.map((value, index) => (
                    <PassageCard
                      key={index}
                      index={index}
                      value={value}
                      onChange={handlePassageChange}
                      disabled={isAnalyzing}
                    />
                  ))}
                </div>

                {/* Bottom Submit Bar */}
                <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
                  <p className="text-xs text-slate-600 sm:text-sm">
                    {allPassagesValid
                      ? 'All 10 passages meet the 150–250 word requirement.'
                      : `${REQUIRED_PASSAGES - validCount} passage(s) still need adjustment to enable submission.`}
                  </p>

                  <button
                    type="submit"
                    disabled={!allPassagesValid || isAnalyzing}
                    className="inline-flex w-full shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 sm:w-auto"
                  >
                    {isAnalyzing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    <span>
                      {isAnalyzing ? 'Analyzing...' : 'Generate Analysis'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Past Submissions Sidebar */}
          <div className="lg:col-span-4 xl:col-span-3">
            <HistorySidebar
              history={history}
              isLoading={isLoadingHistory}
              error={historyError}
              selectedId={selectedHistoryItem?.id ?? null}
              onSelect={(submission) => setSelectedHistoryItem(submission)}
              onRefresh={() => void loadHistory()}
            />
          </div>
        </div>
      </main>
    </div>
  );
};
