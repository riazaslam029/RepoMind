import React, { useEffect, useState } from 'react';
import {
  GitBranch,
  ArrowRight,
  RotateCcw,
  AlertCircle,
  X,
  ShieldCheck,
  Clock,
  FolderGit2,
} from 'lucide-react';
import type { AnalysisJobStatus, AnalysisLimits, RepositorySummaryItem } from '../../../shared/types.ts';

const PRESETS = [
  { label: 'JosephDoUrden/Book-Store-Project', url: 'https://github.com/JosephDoUrden/Book-Store-Project', tag: 'Mandatory Test Repo' },
  { label: 'upstash/jstack', url: 'https://github.com/upstash/jstack/tree/main', tag: 'Optional Monorepo' },
];

export function RepoImportHero({
  initialUrl,
  limits,
  cachedRepos,
  activeJob,
  error,
  onDismissError,
  onAnalyze,
  onSelectCached,
  isModal = false,
  onCloseModal,
}: {
  initialUrl: string;
  limits: AnalysisLimits;
  cachedRepos: RepositorySummaryItem[];
  activeJob: AnalysisJobStatus | null;
  error: { title: string; message: string; retryUrl?: string } | null;
  onDismissError: () => void;
  onAnalyze: (url: string, forceRefresh?: boolean) => void;
  onSelectCached: (repoId: string) => void;
  isModal?: boolean;
  onCloseModal?: () => void;
}) {
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [forceRefresh, setForceRefresh] = useState(false);
  const [pulseIdx, setPulseIdx] = useState(49);

  useEffect(() => {
    setUrlInput(initialUrl);
  }, [initialUrl]);

  useEffect(() => {
    const id = setInterval(() => {
      setPulseIdx(Math.floor(Math.random() * 98));
    }, 3500);
    return () => clearInterval(id);
  }, []);

  const isRunning = activeJob?.status === 'running' || activeJob?.status === 'queued';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim() || isRunning) return;
    onAnalyze(urlInput.trim(), forceRefresh);
  };

  return (
    <div
      className={`relative overflow-hidden ${
        isModal
          ? 'rounded-2xl border border-slate-700/80 bg-navy-950 p-6 sm:p-10 shadow-2xl max-w-4xl w-full'
          : 'min-h-screen flex items-center justify-center bg-navy-950 px-4 py-14 sm:px-8'
      }`}
    >
      {/* Interactive Dot Grid inherited & adapted from original HTML */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 grid grid-cols-14 grid-rows-7 gap-2 p-6 opacity-35"
        style={{ gridTemplateColumns: 'repeat(14, minmax(0, 1fr))' }}
      >
        {Array.from({ length: 98 }).map((_, idx) => (
          <div key={idx} className="ripple-cell flex items-center justify-center">
            <span className={`ripple-dot ${idx === pulseIdx ? 'pulse' : ''}`} />
          </div>
        ))}
      </div>

      {isModal && onCloseModal && (
        <button
          type="button"
          onClick={onCloseModal}
          className="absolute right-4 top-4 z-20 rounded-lg border border-slate-800 bg-navy-900/90 p-2 text-slate-400 hover:text-white"
          aria-label="Close repository importer"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      <div className="relative z-10 mx-auto w-full max-w-3xl text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-electric-500/30 bg-electric-500/10 px-3.5 py-1 font-mono text-xs text-electric-400">
          <GitBranch className="h-3.5 w-3.5" />
          <span>RepoMind · GitHub Repository Intelligence Platform</span>
        </div>

        <h1 className="font-display text-4xl font-extrabold tracking-tight text-slate-50 sm:text-6xl">
          UNDERSTAND ANY REPO{' '}
          <span className="bg-gradient-to-r from-electric-400 to-violet-400 bg-clip-text text-transparent">
            IN MINUTES
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm text-slate-400 sm:text-base">
          Clone real Git history, inspect multi-parent merge graphs, map static module dependencies, and ask evidence-grounded codebase questions.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-8 flex flex-col gap-2 rounded-2xl border border-slate-700/80 bg-navy-900/95 p-2 shadow-2xl shadow-black/50 sm:flex-row sm:items-center focus-within:border-electric-400"
        >
          <input
            type="url"
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            placeholder="https://github.com/owner/repository"
            aria-label="GitHub repository URL"
            className="min-w-0 flex-1 bg-transparent px-4 py-3 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={isRunning}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-electric-500 to-violet-600 px-6 py-3 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-50"
          >
            {isRunning ? 'Analyzing...' : 'Analyze Repository'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <div className="flex flex-wrap items-center gap-2">
            <span>Presets:</span>
            {PRESETS.map(p => (
              <button
                key={p.url}
                type="button"
                onClick={() => {
                  setUrlInput(p.url);
                  onAnalyze(p.url, forceRefresh);
                }}
                disabled={isRunning}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-navy-900/90 px-3 py-1 font-mono text-[11px] text-slate-200 transition hover:border-electric-400 hover:text-electric-400 disabled:opacity-50"
              >
                <span>{p.label}</span>
                <span className="text-[10px] text-violet-400">({p.tag})</span>
              </button>
            ))}
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono text-[11px] text-slate-400">
            <input
              type="checkbox"
              checked={forceRefresh}
              onChange={e => setForceRefresh(e.target.checked)}
              className="rounded border-slate-700 bg-navy-900 text-electric-500"
            />
            Fresh clone (bypass cache)
          </label>
        </div>

        {/* Live Progress */}
        {isRunning && activeJob && (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 rounded-xl border border-electric-500/30 bg-navy-900/95 p-4 text-left"
          >
            <div className="mb-2 flex items-center justify-between font-mono text-xs">
              <span className="text-electric-400">{activeJob.stage}</span>
              <span className="font-semibold text-slate-200">{activeJob.progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-electric-400 to-violet-500 transition-all duration-300"
                style={{ width: `${activeJob.progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Error Banner with Retry */}
        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start justify-between gap-3 rounded-xl border border-red-500/45 bg-red-500/10 p-4 text-left text-xs text-red-100"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <div>
                <div className="font-semibold text-red-200">{error.title}</div>
                <div className="mt-1 text-red-200/85">{error.message}</div>
                {error.retryUrl && (
                  <button
                    type="button"
                    onClick={() => onAnalyze(error.retryUrl!, true)}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border border-red-400/40 bg-red-500/20 px-3 py-1 font-mono text-[11px] font-medium text-red-100 hover:bg-red-500/30"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Retry Analysis
                  </button>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissError}
              aria-label="Dismiss error"
              className="rounded p-1 text-red-300 hover:bg-red-500/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Limits disclosure */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 font-mono text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            Public GitHub HTTPS only
          </span>
          <span>Max {limits.maxCommitsPerBranch} commits/branch</span>
          <span>Max {limits.maxBranches} branches</span>
          <span>Max {limits.maxRepoSizeMb} MB size</span>
        </div>

        {/* Previously Analyzed Repositories */}
        {cachedRepos.length > 0 && (
          <div className="mt-7 rounded-2xl border border-slate-800/80 bg-navy-900/80 p-4 text-left">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                Cached Local Repositories ({cachedRepos.length})
              </span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {cachedRepos.map(r => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => onSelectCached(r.id)}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-navy-950/70 px-3.5 py-2.5 text-left transition hover:border-electric-500/50"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 truncate font-mono text-xs font-semibold text-slate-100">
                      <FolderGit2 className="h-3.5 w-3.5 shrink-0 text-electric-400" />
                      <span className="truncate">{r.name}</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-slate-400">
                      <span>{r.totalCommits} commits</span>
                      <span>·</span>
                      <span>{r.totalBranches} branches</span>
                      <span>·</span>
                      <span>{r.primaryLanguage}</span>
                    </div>
                  </div>
                  <Clock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
