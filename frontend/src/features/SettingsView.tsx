import React, { useState } from 'react';
import { Server, Shield, Trash2, RefreshCw, AlertTriangle } from 'lucide-react';
import { Card, CardHeader, ModeBadge, NoticeBanner } from '../components/ui.tsx';
import type { HealthResponse, RepositorySummaryItem } from '../../../shared/types.ts';

export function SettingsView({
  health,
  cachedRepos,
  activeRepoId,
  onRefreshHealth,
  onSelectRepo,
  onDeleteRepo,
  onTestErrorUrl,
}: {
  health: HealthResponse | null;
  cachedRepos: RepositorySummaryItem[];
  activeRepoId: string | null;
  onRefreshHealth: () => void;
  onSelectRepo: (id: string) => void;
  onDeleteRepo: (id: string) => void;
  onTestErrorUrl: (url: string) => void;
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Card>
        <CardHeader
          title={
            <span className="flex items-center gap-2">
              <Server className="h-4 w-4 text-electric-400" />
              Backend &amp; AI Runtime Status
            </span>
          }
          subtitle="API keys remain strictly on the backend server"
          right={
            <button
              type="button"
              onClick={onRefreshHealth}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-electric-400"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh Status
            </button>
          }
        />
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-4 text-xs">
            <div className="font-mono text-[11px] uppercase text-slate-400">System Health</div>
            <div className="mt-2 font-mono text-sm font-semibold text-emerald-400">
              {health ? 'Connected · Backend Operational' : 'Checking backend...'}
            </div>
            <div className="mt-1 font-mono text-[11px] text-slate-400">
              Git Engine: {health?.gitVersion || 'unknown'}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-4 text-xs">
            <div className="font-mono text-[11px] uppercase text-slate-400">AI Intelligence Mode</div>
            <div className="mt-2 flex items-center gap-2">
              {health && <ModeBadge mode={health.aiMode} model={health.geminiModel} />}
            </div>
            <div className="mt-1.5 text-[11px] text-slate-400">
              {health?.aiMode === 'gemini'
                ? `Using Google Gemini (${health.geminiModel}) via secure backend environment.`
                : 'GEMINI_API_KEY is not set; deterministic local retrieval & analysis fallback is active.'}
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader
          title={
            <span className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-violet-400" />
              Evaluation Limits &amp; Security Policy
            </span>
          }
          subtitle="Configured via backend environment variables"
        />
        <div className="space-y-3 p-5 text-xs text-slate-300">
          <div className="grid gap-3 sm:grid-cols-3 font-mono">
            <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-3">
              <div className="text-[10px] text-slate-500">COMMITS / BRANCH</div>
              <div className="mt-1 text-base font-bold text-slate-100">
                {health?.limits.maxCommitsPerBranch ?? 100}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-3">
              <div className="text-[10px] text-slate-500">MAX BRANCHES</div>
              <div className="mt-1 text-base font-bold text-slate-100">
                {health?.limits.maxBranches ?? 10}
              </div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-3">
              <div className="text-[10px] text-slate-500">MAX REPO SIZE</div>
              <div className="mt-1 text-base font-bold text-slate-100">
                {health?.limits.maxRepoSizeMb ?? 50} MB
              </div>
            </div>
          </div>
          <NoticeBanner
            tone="info"
            title="Security Hardening Active"
            message="Only public https://github.com repositories are permitted. Git commands run without shell interpolation, cloned code is never executed, and repository content is isolated as untrusted data in AI prompts."
          />
        </div>
      </Card>

      {/* Cached Repositories Management */}
      <Card>
        <CardHeader
          title={`Local Analysis Cache (${cachedRepos.length})`}
          subtitle="Switch between analyzed repositories or remove cached clones"
        />
        <div className="divide-y divide-slate-800/70 px-5 py-2">
          {cachedRepos.length === 0 ? (
            <p className="py-4 text-xs text-slate-400">No cached repositories on disk.</p>
          ) : (
            cachedRepos.map(r => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <div className="font-mono font-semibold text-slate-100">
                    {r.name}{' '}
                    {r.id === activeRepoId && (
                      <span className="ml-1.5 rounded bg-electric-500/15 px-1.5 py-0.5 text-[10px] text-electric-400">
                        active
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                    {r.totalCommits} commits · {r.totalBranches} branches · {r.sizeMb.toFixed(1)} MB
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectRepo(r.id)}
                    className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:border-electric-400"
                  >
                    Open
                  </button>
                  {confirmDeleteId === r.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteRepo(r.id);
                          setConfirmDeleteId(null);
                        }}
                        className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-semibold text-white"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="rounded-lg border border-slate-700 px-2 py-1.5 text-xs text-slate-300"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(r.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 px-2.5 py-1.5 text-xs text-red-300 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </Card>

      {/* Error State Tester preserved from existing HTML */}
      <Card>
        <CardHeader
          title={
            <span className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              Test Live Validation &amp; Error Handling
            </span>
          }
          subtitle="Verify real backend rejection of invalid, private/404, and unsafe URLs"
        />
        <div className="flex flex-wrap gap-2 p-5">
          {[
            { label: 'Invalid Protocol (http://)', url: 'http://github.com/owner/repo' },
            { label: 'Non-GitHub Host (SSRF check)', url: 'https://gitlab.com/owner/repo' },
            { label: 'Nonexistent / Private 404', url: 'https://github.com/JosephDoUrden/definitely-does-not-exist-404-test' },
            { label: 'Injection Attempt', url: 'https://github.com/owner/repo;whoami' },
          ].map(item => (
            <button
              key={item.label}
              type="button"
              onClick={() => onTestErrorUrl(item.url)}
              className="rounded-xl border border-slate-700 bg-navy-950 px-3.5 py-2 font-mono text-xs text-slate-300 hover:border-amber-400 hover:text-amber-200"
            >
              {item.label}
            </button>
          ))}
        </div>
      </Card>
    </div>
  );
}
