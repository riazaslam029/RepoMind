import React, { useCallback, useEffect, useState } from 'react';
import {
  LayoutDashboard,
  GitCommit,
  Network,
  MessageSquareText,
  Compass,
  Radar,
  BarChart3,
  Settings,
  ArrowLeftRight,
  Menu,
  X,
  GitBranch,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { api } from './lib/api.ts';
import { RepoImportHero } from './components/RepoImportHero.tsx';
import { FileViewerModal } from './components/FileViewerModal.tsx';
import { ModeBadge } from './components/ui.tsx';
import { OverviewView } from './features/OverviewView.tsx';
import { CommitExplorerView } from './features/CommitExplorerView.tsx';
import { DependencyMapView } from './features/DependencyMapView.tsx';
import { ChatView } from './features/ChatView.tsx';
import { OnboardingView } from './features/OnboardingView.tsx';
import { ImpactAnalyzerView } from './features/ImpactAnalyzerView.tsx';
import { AnalyticsView } from './features/AnalyticsView.tsx';
import { SettingsView } from './features/SettingsView.tsx';
import type {
  AnalysisJobStatus,
  Citation,
  HealthResponse,
  RepositoryAnalysis,
  RepositorySummaryItem,
} from '../../shared/types.ts';

type NavTab =
  | 'overview'
  | 'commits'
  | 'dependencies'
  | 'chat'
  | 'onboarding'
  | 'impact'
  | 'analytics'
  | 'settings';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'commits', label: 'Commit Explorer', icon: GitCommit },
  { id: 'dependencies', label: 'Dependency Map', icon: Network },
  { id: 'chat', label: 'AI Repository Chat', icon: MessageSquareText },
  { id: 'onboarding', label: 'Smart Onboarding', icon: Compass },
  { id: 'impact', label: 'Change Impact', icon: Radar },
  { id: 'analytics', label: 'Evolution Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [cachedRepos, setCachedRepos] = useState<RepositorySummaryItem[]>([]);
  const [repo, setRepo] = useState<RepositoryAnalysis | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [showImportModal, setShowImportModal] = useState(false);
  const [inputUrl, setInputUrl] = useState('https://github.com/JosephDoUrden/Book-Store-Project');
  const [activeJob, setActiveJob] = useState<AnalysisJobStatus | null>(null);
  const [importError, setImportError] = useState<{ title: string; message: string; retryUrl?: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Cross-view selection state
  const [selectedCommitHash, setSelectedCommitHash] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [prefillQuestion, setPrefillQuestion] = useState<string | null>(null);
  const [viewerFile, setViewerFile] = useState<{ path: string; line?: number } | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }, []);

  const refreshMeta = useCallback(async () => {
    try {
      const [h, list] = await Promise.all([api.health(), api.listRepositories()]);
      setHealth(h);
      setCachedRepos(list.repositories);
    } catch {
      // backend might be booting
    }
  }, []);

  useEffect(() => {
    refreshMeta();
  }, [refreshMeta]);

  const hydrateRepo = useCallback(
    (data: RepositoryAnalysis) => {
      setRepo(data);
      setSelectedCommitHash(data.commits[0]?.hash || '');
      setSelectedModuleId(data.dependencies.modules[0]?.id || '');
      setShowImportModal(false);
      setActiveTab('overview');
      refreshMeta();
      showToast(`Loaded ${data.name}`);
    },
    [refreshMeta, showToast]
  );

  const handleAnalyze = useCallback(
    async (url: string, forceRefresh = false) => {
      setImportError(null);
      setInputUrl(url);
      try {
        const res = await api.analyzeRepository(url, forceRefresh);
        if (res.repository) {
          hydrateRepo(res.repository);
          return;
        }
        setActiveJob(res.job);
        api.streamJob(
          res.job.jobId,
          job => setActiveJob(job),
          async finalJob => {
            if (finalJob.status === 'completed' && finalJob.repoId) {
              try {
                const loaded = await api.getRepository(finalJob.repoId);
                hydrateRepo(loaded);
              } catch (err) {
                setImportError({
                  title: 'Failed to Load Result',
                  message: err instanceof Error ? err.message : 'Unable to fetch analyzed repository.',
                  retryUrl: url,
                });
              }
            } else {
              setImportError({
                title: `Analysis Failed (${finalJob.errorCode || 'ERROR'})`,
                message: finalJob.error || 'Repository processing failed.',
                retryUrl: url,
              });
            }
            setActiveJob(null);
          },
          msg => {
            setImportError({ title: 'Connection Interrupted', message: msg, retryUrl: url });
            setActiveJob(null);
          }
        );
      } catch (err) {
        setImportError({
          title: 'Repository Validation / Request Error',
          message: err instanceof Error ? err.message : 'Failed to start analysis.',
          retryUrl: url,
        });
        setActiveJob(null);
      }
    },
    [hydrateRepo]
  );

  const handleSelectCached = useCallback(
    async (repoId: string) => {
      try {
        const loaded = await api.getRepository(repoId);
        hydrateRepo(loaded);
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to open cached repository');
      }
    },
    [hydrateRepo, showToast]
  );

  const handleDeleteRepo = useCallback(
    async (repoId: string) => {
      await api.deleteRepository(repoId);
      if (repo?.id === repoId) setRepo(null);
      refreshMeta();
      showToast('Removed cached repository');
    },
    [repo?.id, refreshMeta, showToast]
  );

  const handleNavigateCitation = useCallback(
    (c: Citation) => {
      if (c.type === 'commit') {
        setSelectedCommitHash(c.id);
        setActiveTab('commits');
      } else if (c.type === 'module') {
        setSelectedModuleId(c.id);
        setActiveTab('dependencies');
      } else if (c.type === 'file') {
        setViewerFile({ path: c.id, line: c.line });
      }
    },
    []
  );

  // If no repository is loaded yet, render the interactive RepoImportHero landing screen
  if (!repo) {
    return (
      <>
        <RepoImportHero
          initialUrl={inputUrl}
          limits={health?.limits || { maxCommitsPerBranch: 100, maxBranches: 10, maxRepoSizeMb: 50 }}
          cachedRepos={cachedRepos}
          activeJob={activeJob}
          error={importError}
          onDismissError={() => setImportError(null)}
          onAnalyze={handleAnalyze}
          onSelectCached={handleSelectCached}
        />
        {toast && (
          <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-slate-700 bg-navy-900 px-4 py-2 font-mono text-xs text-electric-400 shadow-xl">
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="flex min-h-screen w-full overflow-x-hidden bg-navy-950 text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800/80 bg-navy-900/95 lg:flex">
        <div className="flex items-center gap-2.5 border-b border-slate-800/80 px-5 py-4">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-electric-500 to-violet-600 font-display text-sm font-extrabold text-white">
            RM
          </div>
          <div>
            <div className="font-display text-base font-extrabold tracking-tight text-white">
              RepoMind
            </div>
            <div className="font-mono text-[10px] text-slate-400">Repo Intelligence</div>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Primary sidebar navigation">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium transition ${
                  active
                    ? 'bg-gradient-to-r from-electric-500/20 to-violet-500/15 text-white border border-electric-500/30'
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100 border border-transparent'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-electric-400' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-800/80 p-4">
          {health && (
            <div className="mb-2 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase text-slate-500">AI Engine</span>
              <ModeBadge mode={health.aiMode} model={health.geminiModel} />
            </div>
          )}
          <div className="font-mono text-[10px] text-slate-500">
            Limits: {repo.limits.maxCommitsPerBranch}c/branch · {repo.limits.maxBranches}b · {repo.limits.maxRepoSizeMb}MB
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={() => setMobileNavOpen(false)} />
          <aside className="relative z-10 flex w-64 flex-col border-r border-slate-800 bg-navy-900">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3.5">
              <span className="font-display text-base font-extrabold text-white">RepoMind</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {NAV_ITEMS.map(item => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-medium ${
                      active ? 'bg-electric-500/20 text-white' : 'text-slate-400'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 w-full flex-1 flex-col overflow-x-hidden">
        {/* Persistent Repository Header */}
        <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-navy-900/90 px-4 py-3 backdrop-blur-md sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="rounded-lg border border-slate-800 p-2 text-slate-300 lg:hidden"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-mono text-sm font-bold text-slate-50">
                    {repo.owner}/<span className="text-electric-400">{repo.repoName}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-navy-950 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                    <GitBranch className="h-3 w-3 text-electric-400" />
                    {repo.defaultBranch}
                  </span>
                  <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[10px] text-violet-300">
                    {repo.primaryLanguage}
                  </span>
                  {repo.status === 'partial' ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                      <AlertTriangle className="h-3 w-3" />
                      Partial (Limits Applied)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Ready
                    </span>
                  )}
                </div>
                <div className="mt-0.5 break-words font-mono text-[11px] text-slate-400">
                  Last analyzed: {new Date(repo.analyzedAt).toLocaleString()} · {repo.stats.totalCommits} commits · {repo.stats.totalBranches} branches · {repo.stats.totalModules} modules
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setImportError(null);
                setShowImportModal(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-navy-950 px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:border-electric-400"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-electric-400" />
              Switch Repository
            </button>
          </div>
        </header>

        {/* Workspace Content */}
        <main className="flex-1 p-4 sm:p-6">
          {activeTab === 'overview' && (
            <OverviewView
              repo={repo}
              onSelectCommit={hash => {
                setSelectedCommitHash(hash);
                setActiveTab('commits');
              }}
              onSelectModule={modId => {
                setSelectedModuleId(modId);
                setActiveTab('dependencies');
              }}
              onOpenFile={filePath => setViewerFile({ path: filePath })}
            />
          )}

          {activeTab === 'commits' && (
            <CommitExplorerView
              repo={repo}
              selectedHash={selectedCommitHash}
              onSelectHash={setSelectedCommitHash}
              onSelectModule={modId => {
                setSelectedModuleId(modId);
                setActiveTab('dependencies');
              }}
              onAskAboutCommit={hash => {
                setSelectedCommitHash(hash);
                setPrefillQuestion(`Explain commit ${hash.slice(0, 7)} and what files or modules it impacted.`);
                setActiveTab('chat');
              }}
            />
          )}

          {activeTab === 'dependencies' && (
            <DependencyMapView
              repo={repo}
              selectedModuleId={selectedModuleId}
              onSelectModule={setSelectedModuleId}
              onOpenFile={(path, line) => setViewerFile({ path, line })}
              onAskAboutModule={modId => {
                setSelectedModuleId(modId);
                setPrefillQuestion(`Explain the responsibilities and dependencies of module ${modId}.`);
                setActiveTab('chat');
              }}
            />
          )}

          {activeTab === 'chat' && (
            <ChatView
              repo={repo}
              selectedCommitHash={selectedCommitHash}
              selectedModuleId={selectedModuleId}
              prefillQuestion={prefillQuestion}
              onClearPrefill={() => setPrefillQuestion(null)}
              onNavigateCitation={handleNavigateCitation}
            />
          )}

          {activeTab === 'onboarding' && (
            <OnboardingView
              repo={repo}
              onOpenFile={path => setViewerFile({ path })}
              onInspectModule={modId => {
                setSelectedModuleId(modId);
                setActiveTab('dependencies');
              }}
              onAskStep={q => {
                setPrefillQuestion(q);
                setActiveTab('chat');
              }}
            />
          )}

          {activeTab === 'impact' && (
            <ImpactAnalyzerView
              repo={repo}
              onSelectCommit={hash => {
                setSelectedCommitHash(hash);
                setActiveTab('commits');
              }}
              onOpenFile={path => setViewerFile({ path })}
              onAskImpact={q => {
                setPrefillQuestion(q);
                setActiveTab('chat');
              }}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsView
              repo={repo}
              onOpenFile={path => setViewerFile({ path })}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              health={health}
              cachedRepos={cachedRepos}
              activeRepoId={repo.id}
              onRefreshHealth={refreshMeta}
              onSelectRepo={handleSelectCached}
              onDeleteRepo={handleDeleteRepo}
              onTestErrorUrl={url => {
                setShowImportModal(true);
                handleAnalyze(url, true);
              }}
            />
          )}
        </main>
      </div>

      {/* Switch Repository Modal */}
      {showImportModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto"
          onClick={() => {
            if (!activeJob) setShowImportModal(false);
          }}
        >
          <div onClick={e => e.stopPropagation()} className="w-full max-w-4xl">
            <RepoImportHero
              isModal
              onCloseModal={() => setShowImportModal(false)}
              initialUrl={inputUrl}
              limits={health?.limits || repo.limits}
              cachedRepos={cachedRepos}
              activeJob={activeJob}
              error={importError}
              onDismissError={() => setImportError(null)}
              onAnalyze={handleAnalyze}
              onSelectCached={handleSelectCached}
            />
          </div>
        </div>
      )}

      {/* Source File Viewer Modal */}
      <FileViewerModal
        repoId={repo.id}
        filePath={viewerFile?.path || null}
        highlightLine={viewerFile?.line}
        onClose={() => setViewerFile(null)}
      />

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-slate-700 bg-navy-900 px-4 py-2 font-mono text-xs text-electric-400 shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
