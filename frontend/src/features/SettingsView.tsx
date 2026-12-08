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
    <div className="anim-fade-up max-w-3xl space-y-6">
      <div>
        <div className="font-mono-code text-xs font-semibold text-[#DB2777]">
          SETTINGS &amp; BACKEND ADAPTER
        </div>
        <h2 className="font-display text-2xl font-bold text-[#1F161B]">
          RepoMind Runtime &amp; Limits Configuration
        </h2>
      </div>

      <div className="rm-card space-y-5 rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono-code text-xs text-[#6B5460]">LIVE BACKEND STATUS</div>
            <div className="mt-1 flex items-center gap-2 font-mono-code text-sm font-semibold text-[#059669]">
              <span>{health ? `✓ Connected (${health.gitVersion})` : 'Checking backend...'}</span>
              {health && <ModeBadge mode={health.aiMode} model={health.geminiModel} />}
            </div>
          </div>
          <button
            type="button"
            onClick={onRefreshHealth}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#FCE4EC] px-4 py-2 text-xs font-semibold text-[#DB2777] transition-colors hover:bg-[#DB2777] hover:text-white"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh /health
          </button>
        </div>

        <div className="grid gap-3 font-mono-code sm:grid-cols-3">
          <div className="rounded-xl border border-[#BE185D]/12 bg-[#FFF7F9] p-3">
            <div className="text-[10px] text-[#6B5460]">COMMITS / BRANCH</div>
            <div className="mt-1 text-base font-bold text-[#1F161B]">
              {health?.limits.maxCommitsPerBranch ?? 100}
            </div>
          </div>
          <div className="rounded-xl border border-[#BE185D]/12 bg-[#FFF7F9] p-3">
            <div className="text-[10px] text-[#6B5460]">MAX BRANCHES</div>
            <div className="mt-1 text-base font-bold text-[#1F161B]">
              {health?.limits.maxBranches ?? 10}
            </div>
          </div>
          <div className="rounded-xl border border-[#BE185D]/12 bg-[#FFF7F9] p-3">
            <div className="text-[10px] text-[#6B5460]">MAX REPO SIZE</div>
            <div className="mt-1 text-base font-bold text-[#1F161B]">
              {health?.limits.maxRepoSizeMb ?? 50} MB
            </div>
          </div>
        </div>

        <NoticeBanner
          tone="info"
          title="Security & AI Grounding"
          message={
            health?.aiMode === 'gemini'
              ? `Google Gemini (${health.geminiModel}) is configured securely on the backend. Repository data is treated as untrusted data.`
              : 'GEMINI_API_KEY is unset on the backend; Deterministic Search fallback is active with zero external API keys exposed.'
          }
        />

        <div className="flex items-center justify-between border-t border-[#BE185D]/12 pt-3">
          <div>
            <div className="text-sm font-semibold text-[#1F161B]">Reduced Motion</div>
            <div className="text-xs text-[#6B5460]">Disables entrance and graph-flow animations.</div>
          </div>
          <button
            type="button"
            onClick={onToggleReducedMotion}
            className={`rounded-lg border px-3.5 py-1.5 font-mono-code text-xs ${
              reducedMotion
                ? 'border-[#DB2777] bg-[#DB2777] text-white'
                : 'border-[#BE185D]/20 bg-[#FFF7F9] text-[#6B5460]'
            }`}
          >
            {reducedMotion ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        <div className="border-t border-[#BE185D]/12 pt-3">
          <div className="mb-2 font-mono-code text-xs text-[#6B5460]">
            CACHED LOCAL REPOSITORIES ({cachedRepos.length})
          </div>
          {cachedRepos.length === 0 ? (
            <p className="text-xs text-[#6B5460]">No cached repositories on disk.</p>
          ) : (
            <div className="space-y-2">
              {cachedRepos.map(r => (
                <div
                  key={r.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#BE185D]/12 bg-[#FFF7F9] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-mono-code font-semibold text-[#1F161B]">
                      {r.name}{' '}
                      {r.id === activeRepoId && (
                        <span className="ml-1 rounded bg-[#FCE4EC] px-1.5 py-0.5 text-[10px] text-[#DB2777]">
                          active
                        </span>
                      )}
                    </div>
                    <div className="font-mono-code text-[11px] text-[#6B5460]">
                      {r.totalCommits} commits · {r.totalBranches} branches · {r.sizeMb.toFixed(1)} MB
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectRepo(r.id)}
                      className="rounded-lg border border-[#BE185D]/20 bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#1F161B] hover:bg-[#FCE4EC]"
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
                          className="rounded-lg bg-[#E11D48] px-2.5 py-1 text-xs font-semibold text-white"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="rounded-lg border border-[#BE185D]/20 bg-[#FFFFFF] px-2 py-1 text-xs text-[#6B5460]"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(r.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E11D48]/25 bg-[#FFF1F2] px-2.5 py-1 text-xs text-[#E11D48]"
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

        <div className="border-t border-[#BE185D]/12 pt-3">
          <div className="mb-2 font-mono-code text-xs text-[#6B5460]">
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
                className="rounded-lg border border-[#E11D48]/25 bg-[#FFF1F2] px-3 py-1.5 text-xs font-medium text-[#E11D48] hover:bg-[#FFE4E6]"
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
