import React, { useState } from 'react';
import { Trash2, RefreshCw } from 'lucide-react';
import { ModeBadge, NoticeBanner } from '../components/ui.tsx';
import type { HealthResponse, RepositorySummaryItem } from '../../../shared/types.ts';

export function SettingsView({
  health,
  cachedRepos,
  activeRepoId,
  reducedMotion,
  onToggleReducedMotion,
  onRefreshHealth,
  onSelectRepo,
  onDeleteRepo,
  onTestErrorUrl,
}: {
  health: HealthResponse | null;
  cachedRepos: RepositorySummaryItem[];
  activeRepoId: string | null;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  onRefreshHealth: () => void;
  onSelectRepo: (id: string) => void;
  onDeleteRepo: (id: string) => void;
  onTestErrorUrl: (url: string) => void;
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <div className="font-k-eyebrow text-[11px] uppercase tracking-[0.2em] text-[#ef4a23]">
          SETTINGS &amp; BACKEND ADAPTER
        </div>
        <h2 className="font-k-display text-2xl font-bold text-[#141110] sm:text-3xl">
          RepoMind Runtime &amp; Limits Configuration
        </h2>
      </div>

      <div className="k-card space-y-5 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono-code text-xs text-[#141110]/60">LIVE BACKEND STATUS</div>
            <div className="mt-1 flex flex-wrap items-center gap-2 font-mono-code text-sm font-semibold text-[#166534]">
              <span>{health ? `✓ Connected (${health.gitVersion})` : 'Checking backend...'}</span>
              {health && <ModeBadge mode={health.aiMode} model={health.geminiModel} />}
            </div>
          </div>
          <button
            type="button"
            onClick={onRefreshHealth}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#141110]/20 bg-[#ffd46e] px-4 py-2 text-xs font-semibold text-[#141110] transition-colors hover:bg-[#141110] hover:text-[#faf3e4]"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh /health
          </button>
        </div>

        <div className="grid gap-3 font-mono-code sm:grid-cols-3">
          <div className="rounded-xl border border-[#141110]/12 bg-[#faf3e4]/80 p-3">
            <div className="text-[10px] text-[#141110]/60">COMMITS / BRANCH</div>
            <div className="mt-1 text-base font-bold text-[#141110]">
              {health?.limits.maxCommitsPerBranch ?? 100}
            </div>
          </div>
          <div className="rounded-xl border border-[#141110]/12 bg-[#faf3e4]/80 p-3">
            <div className="text-[10px] text-[#141110]/60">MAX BRANCHES</div>
            <div className="mt-1 text-base font-bold text-[#141110]">
              {health?.limits.maxBranches ?? 10}
            </div>
          </div>
          <div className="rounded-xl border border-[#141110]/12 bg-[#faf3e4]/80 p-3">
            <div className="text-[10px] text-[#141110]/60">MAX REPO SIZE</div>
            <div className="mt-1 text-base font-bold text-[#141110]">
              {health?.limits.maxRepoSizeMb ?? 50} MB
            </div>
          </div>
        </div>

        <NoticeBanner
          tone="info"
          title="Security & AI Grounding"
          message={
            health && health.aiMode !== 'deterministic'
              ? `Configured LLM provider (${health.aiProvider || health.aiMode} · ${health.llmModel || health.geminiModel}) runs securely on the backend. Repository data is treated as untrusted data.`
              : 'No external LLM API key is configured on the backend; Deterministic Search fallback is active with zero external API keys exposed.'
          }
        />

        <div className="flex items-center justify-between border-t border-[#141110]/12 pt-3">
          <div>
            <div className="text-sm font-semibold text-[#141110]">Reduced Motion</div>
            <div className="text-xs text-[#141110]/65">Disables entrance, curtain-wipe, and scroll animations.</div>
          </div>
          <button
            type="button"
            onClick={onToggleReducedMotion}
            className={`rounded-full border px-4 py-1.5 font-mono-code text-xs font-semibold ${
              reducedMotion
                ? 'border-[#141110] bg-[#ef4a23] text-[#faf3e4]'
                : 'border-[#141110]/20 bg-[#faf3e4] text-[#141110]/75'
            }`}
          >
            {reducedMotion ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        <div className="border-t border-[#141110]/12 pt-3">
          <div className="mb-2 font-mono-code text-xs text-[#141110]/60">
            CACHED LOCAL REPOSITORIES ({cachedRepos.length})
          </div>
          {cachedRepos.length === 0 ? (
            <p className="text-xs text-[#141110]/60">No cached repositories on disk.</p>
          ) : (
            <div className="space-y-2">
              {cachedRepos.map(r => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#141110]/12 bg-[#faf3e4]/80 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-mono-code font-semibold text-[#141110]">
                      {r.name}{' '}
                      {r.id === activeRepoId && (
                        <span className="ml-1 rounded-full bg-[#ffd46e] px-2 py-0.5 text-[10px] font-semibold text-[#141110]">
                          active
                        </span>
                      )}
                    </div>
                    <div className="font-mono-code text-[11px] text-[#141110]/60">
                      {r.totalCommits} commits · {r.totalBranches} branches · {r.sizeMb.toFixed(1)} MB
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectRepo(r.id)}
                      className="rounded-full border border-[#141110]/20 bg-[#ffffff] px-3 py-1 text-xs font-semibold text-[#141110] hover:bg-[#ffd46e]"
                    >
                      Open
                    </button>
                    {confirmDeleteId === r.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteRepo(r.id);
                            setConfirmDeleteId(null);
                          }}
                          className="rounded-full bg-[#ef4a23] px-3 py-1 text-xs font-semibold text-[#faf3e4]"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-full border border-[#141110]/20 bg-[#ffffff] px-2.5 py-1 text-xs text-[#141110]/70"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(r.id)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#ef4a23]/30 bg-[#ef4a23]/10 px-2.5 py-1 text-xs font-semibold text-[#b91c1c] hover:bg-[#ef4a23]/20"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-[#141110]/12 pt-3">
          <div className="mb-2 font-mono-code text-xs text-[#141110]/60">
            TEST LIVE VALIDATION &amp; ERROR STATES
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'Invalid Protocol (http://)', val: 'http://github.com/owner/repo' },
              { label: 'Non-GitHub Host', val: 'https://gitlab.com/owner/repo' },
              { label: 'Private / 404 Repo', val: 'https://github.com/JosephDoUrden/definitely-does-not-exist-404-test' },
              { label: 'Injection Attempt', val: 'https://github.com/owner/repo;whoami' },
            ].map(err => (
              <button
                key={err.label}
                type="button"
                onClick={() => onTestErrorUrl(err.val)}
                className="rounded-full border border-[#ef4a23]/30 bg-[#ef4a23]/10 px-3 py-1.5 text-xs font-semibold text-[#b91c1c] hover:bg-[#ef4a23]/20"
              >
                {err.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
