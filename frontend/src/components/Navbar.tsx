import React from 'react';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DownloadZipButton } from './DownloadZipButton';

export const Navbar: React.FC = () => {
  const { userEmail, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <span className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-slate-900">
          Text Analyzer App
        </span>

        {/* Zone 2: Account Context */}
        <div className="hidden min-w-0 items-center gap-3 text-sm text-slate-600 md:flex">
          {userEmail && (
            <span className="max-w-[280px] truncate font-medium text-slate-700">
              {userEmail}
            </span>
          )}
        </div>

        {/* Zone 3: Actions */}
        <div className="flex shrink-0 items-center gap-2.5">
          {userEmail && (
            <span className="max-w-[130px] truncate text-xs font-medium text-slate-600 md:hidden">
              {userEmail}
            </span>
          )}

          <DownloadZipButton variant="subtle" label="Download ZIP" />

          <button
            type="button"
            onClick={logout}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 sm:text-sm"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
};
