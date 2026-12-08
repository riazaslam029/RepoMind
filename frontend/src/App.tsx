import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  GitCommit,
  Layers,
  MessageSquare,
  Compass,
  Zap,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  GitBranch,
  RefreshCw,
} from 'lucide-react';
import { api } from './lib/api.ts';
import { LandingPage, InspectionTransitionOverlay } from './components/LandingPage.tsx';
import { FileViewerModal } from './components/FileViewerModal.tsx';
import { ModeBadge, RepoMindLogo } from './components/ui.tsx';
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
  | 'ai'
  | 'onboarding'
  | 'impact'
  | 'analytics'
  | 'settings';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'commits', label: 'Commit Explorer', icon: GitCommit },
  { id: 'dependencies', label: 'Dependency Map', icon: Layers },
  { id: 'ai', label: 'AI Assistant', icon: MessageSquare },
  { id: 'onboarding', label: 'Smart Onboarding', icon: Compass },
  { id: 'impact', label: 'Change Impact', icon: Zap },
  { id: 'analytics', label: 'Evolution Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function App() {
  const [experience, setExperience] = useState<'landing' | 'workspace'>('landing');
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [cachedRepos, setCachedRepos] = useState<RepositorySummaryItem[]>([]);
  const [repo, setRepo] = useState<RepositoryAnalysis | null>(null);
  const [activeView, setActiveView] = useState<NavTab>('overview');

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [switchModalOpen, setSwitchModalOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const [inputUrl, setInputUrl] = useState('https://github.com/JosephDoUrden/Book-Store-Project');
  const [activeJob, setActiveJob] = useState<AnalysisJobStatus | null>(null);
  const [importError, setImportError] = useState<{ title: string; message: string; retryUrl?: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [selectedCommitHash, setSelectedCommitHash] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [prefillQuestion, setPrefillQuestion] = useState<string | null>(null);
  const [viewerFile, setViewerFile] = useState<{ path: string; line?: number } | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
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
    (data: RepositoryAnalysis, targetView: NavTab = 'overview') => {
      setRepo(data);
      setSelectedCommitHash(data.commits[0]?.hash || '');
      setSelectedModuleId(data.dependencies.modules[0]?.id || '');
      setSwitchModalOpen(false);
      setExperience('workspace');
      setActiveView(targetView);
      window.scrollTo({ top: 0, behavior: 'auto' });
      refreshMeta();
      notify(`Workspace ready: ${data.name}`);
    },
    [refreshMeta, notify]
  );

  const handleAnalyze = useCallback(
    async (url: string, forceRefresh = false, targetView: NavTab = 'overview') => {
      setImportError(null);
      setInputUrl(url);
      try {
        const res = await api.analyzeRepository(url, forceRefresh);
        if (res.repository) {
          hydrateRepo(res.repository, targetView);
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
                hydrateRepo(loaded, targetView);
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
          title: 'Repository Validation Error',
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
        hydrateRepo(loaded, 'overview');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Unable to open cached repository');
      }
    },
    [hydrateRepo, notify]
  );

  const handleDeleteRepo = useCallback(
    async (repoId: string) => {
      await api.deleteRepository(repoId);
      if (repo?.id === repoId) {
        setRepo(null);
        setExperience('landing');
      }
      refreshMeta();
      notify('Removed cached repository');
    },
    [repo?.id, refreshMeta, notify]
  );

  const handleNavigateCitation = useCallback((c: Citation) => {
    if (c.type === 'commit') {
      setSelectedCommitHash(c.id);
      setActiveView('commits');
    } else if (c.type === 'module') {
      setSelectedModuleId(c.id);
      setActiveView('dependencies');
    } else if (c.type === 'file') {
      setViewerFile({ path: c.id, line: c.line });
    }
  }, []);

  if (experience === 'landing' || !repo) {
    return (
      <>
        <LandingPage
          initialUrl={inputUrl}
          limits={health?.limits || { maxCommitsPerBranch: 100, maxBranches: 10, maxRepoSizeMb: 50 }}
          cachedRepos={cachedRepos}
          activeJob={activeJob}
          error={importError}
          reducedMotion={reducedMotion}
          hasActiveRepo={!!repo}
          onDismissError={() => setImportError(null)}
          onAnalyze={(url, force) => handleAnalyze(url, force, 'overview')}
          onSelectCached={handleSelectCached}
          onReturnToWorkspace={() => setExperience('workspace')}
        />
        {toast && (
          <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1F161B] px-4 py-2 font-mono-code text-xs text-white shadow-xl">
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div
      className={`flex min-h-screen w-full overflow-x-hidden bg-[#FFF7F9] text-[#1F161B] ${
        reducedMotion ? 'reduced-motion' : ''
      }`}
    >
      {activeJob && (activeJob.status === 'running' || activeJob.status === 'queued') && (
        <InspectionTransitionOverlay job={activeJob} repoUrl={inputUrl} />
      )}

      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#1F161B]/30 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileDrawerOpen(false)}
        />
      )}

      {/* Collapsible Pale-Rose Left Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen shrink-0 flex-col border-r border-[#BE185D]/12 bg-[#FDF0F4] transition-all duration-300 lg:sticky ${
          sidebarCollapsed ? 'w-[72px]' : 'w-64'
        } ${mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#BE185D]/12 px-4">
          <button
            type="button"
            onClick={() => setExperience('landing')}
            className="flex items-center gap-2.5 overflow-hidden"
            title="Back to Landing Page"
          >
            <RepoMindLogo size={28} animated={false} />
            {!sidebarCollapsed && (
              <span className="font-display text-base font-bold tracking-tight text-[#1F161B]">
                Repo<span className="text-[#DB2777]">Mind</span>
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed(v => !v)}
            className="hidden rounded-lg p-1.5 text-[#6B5460] hover:bg-[#FCE4EC] hover:text-[#1F161B] lg:flex"
            aria-label="Toggle sidebar"
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            className="p-1.5 text-[#6B5460] lg:hidden"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-3" aria-label="Workspace navigation">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveView(item.id);
                  setMobileDrawerOpen(false);
                }}
                title={sidebarCollapsed ? item.label : undefined}
                className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-[#FCE4EC] font-semibold text-[#DB2777]'
                    : 'text-[#6B5460] hover:bg-[#FFFFFF]/70 hover:text-[#1F161B]'
                }`}
              >
                {active && (
                  <span className="absolute bottom-2 left-0 top-2 w-1 rounded-r-full bg-[#DB2777]" />
                )}
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#DB2777]' : ''}`} />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {!sidebarCollapsed && (
          <div className="border-t border-[#BE185D]/12 p-3">
            <div className="rounded-xl border border-[#BE185D]/12 bg-[#FFFFFF] p-3 text-xs">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[#6B5460]">AI Engine</span>
                {health && <ModeBadge mode={health.aiMode} model={health.geminiModel} />}
              </div>
              <div className="truncate font-mono-code text-[11px] text-[#6B5460]">{repo.name}</div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Workspace Column */}
      <div className="flex min-w-0 w-full flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#BE185D]/12 bg-[#FFFFFF]/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="rounded-lg bg-[#FDF0F4] p-2 text-[#1F161B] lg:hidden"
              aria-label="Open navigation"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="hidden font-mono-code text-xs text-[#6B5460] sm:inline">
                  {repo.owner} /
                </span>
                <span className="truncate font-display text-sm font-bold text-[#1F161B] sm:text-base">
                  {repo.repoName}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md border border-[#DB2777]/20 bg-[#FCE4EC] px-2 py-0.5 font-mono-code text-[11px] text-[#DB2777]">
                  <GitBranch className="h-3 w-3" /> {repo.defaultBranch}
                </span>
                <span className="hidden rounded-md border border-[#7C3AED]/20 bg-[#EDE9FE] px-2 py-0.5 font-mono-code text-[11px] text-[#7C3AED] md:inline">
                  {repo.primaryLanguage}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            {health && (
              <span className="hidden sm:inline-flex">
                <ModeBadge mode={health.aiMode} model={health.geminiModel} />
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setImportError(null);
                setSwitchModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#BE185D]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#1F161B] transition-colors hover:bg-[#FCE4EC]"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#DB2777]" />
              Switch Repo
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1480px] flex-1 p-4 sm:p-6 lg:p-8">
          {activeView === 'overview' && (
            <OverviewView
              repo={repo}
              reducedMotion={reducedMotion}
              onSelectCommit={hash => {
                setSelectedCommitHash(hash);
                setActiveView('commits');
              }}
              onSelectModule={modId => {
                setSelectedModuleId(modId);
                setActiveView('dependencies');
              }}
              onOpenFile={filePath => setViewerFile({ path: filePath })}
              onGoCommits={() => setActiveView('commits')}
              onGoDeps={() => setActiveView('dependencies')}
            />
          )}

          {activeView === 'commits' && (
            <CommitExplorerView
              repo={repo}
              selectedHash={selectedCommitHash}
              onSelectHash={setSelectedCommitHash}
              onSelectModule={modId => {
                setSelectedModuleId(modId);
                setActiveView('dependencies');
              }}
              onAskAboutCommit={hash => {
                setSelectedCommitHash(hash);
                setPrefillQuestion(`Explain commit ${hash.slice(0, 7)} and what files or modules it impacted.`);
                setActiveView('ai');
              }}
              onNotify={notify}
            />
          )}

          {activeView === 'dependencies' && (
            <DependencyMapView
              repo={repo}
              selectedModuleId={selectedModuleId}
              onSelectModule={setSelectedModuleId}
              onOpenFile={(path, line) => setViewerFile({ path, line })}
              onAskAboutModule={modId => {
                setSelectedModuleId(modId);
                setPrefillQuestion(`Explain the responsibilities and dependencies of module ${modId}.`);
                setActiveView('ai');
              }}
            />
          )}

          {activeView === 'ai' && (
            <ChatView
              repo={repo}
              selectedCommitHash={selectedCommitHash}
              selectedModuleId={selectedModuleId}
              prefillQuestion={prefillQuestion}
              onClearPrefill={() => setPrefillQuestion(null)}
              onNavigateCitation={handleNavigateCitation}
              onNotify={notify}
            />
          )}

          {activeView === 'onboarding' && (
            <OnboardingView
              repo={repo}
              onOpenFile={path => setViewerFile({ path })}
              onInspectModule={modId => {
                setSelectedModuleId(modId);
                setActiveView('dependencies');
              }}
              onAskStep={q => {
                setPrefillQuestion(q);
                setActiveView('ai');
              }}
            />
          )}

          {activeView === 'impact' && (
            <ImpactAnalyzerView
              repo={repo}
              onSelectCommit={hash => {
                setSelectedCommitHash(hash);
                setActiveView('commits');
              }}
              onOpenFile={path => setViewerFile({ path })}
              onAskImpact={q => {
                setPrefillQuestion(q);
                setActiveView('ai');
              }}
            />
          )}

          {activeView === 'analytics' && (
            <AnalyticsView repo={repo} onOpenFile={path => setViewerFile({ path })} />
          )}

          {activeView === 'settings' && (
            <SettingsView
              health={health}
              cachedRepos={cachedRepos}
              activeRepoId={repo.id}
              reducedMotion={reducedMotion}
              onToggleReducedMotion={() => setReducedMotion(v => !v)}
              onRefreshHealth={refreshMeta}
              onSelectRepo={handleSelectCached}
              onDeleteRepo={handleDeleteRepo}
              onTestErrorUrl={url => {
                setExperience('landing');
                handleAnalyze(url, true, 'overview');
              }}
            />
          )}
        </main>
      </div>

      {/* Switch Repository Modal */}
      {switchModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F161B]/35 p-4 backdrop-blur-sm"
          onClick={() => setSwitchModalOpen(false)}
        >
          <div
            className="w-full max-w-lg space-y-4 rounded-2xl border border-[#BE185D]/20 bg-[#FFFFFF] p-6 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#1F161B]">Switch Repository</h3>
              <button
                type="button"
                onClick={() => setSwitchModalOpen(false)}
                className="text-[#6B5460] hover:text-[#1F161B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={e => {
                e.preventDefault();
                handleAnalyze(inputUrl, false, activeView);
              }}
              className="flex gap-2"
            >
              <input
                type="url"
                value={inputUrl}
                onChange={e => setInputUrl(e.target.value)}
                placeholder="https://github.com/owner/repository"
                className="flex-1 rounded-xl border border-[#BE185D]/20 bg-[#FFF7F9] px-3.5 py-2.5 font-mono-code text-sm text-[#1F161B] outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-[#DB2777] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#BE185D]"
              >
                Inspect
              </button>
            </form>
            <div className="flex flex-wrap gap-2 pt-1">
              {[
                { label: 'JosephDoUrden/Book-Store-Project', url: 'https://github.com/JosephDoUrden/Book-Store-Project' },
                { label: 'upstash/jstack', url: 'https://github.com/upstash/jstack/tree/main' },
              ].map(s => (
                <button
                  key={s.url}
                  type="button"
                  onClick={() => {
                    setInputUrl(s.url);
                    handleAnalyze(s.url, false, activeView);
                  }}
                  className="rounded-lg border border-[#BE185D]/15 bg-[#FFF7F9] px-3 py-1.5 font-mono-code text-xs text-[#0284C7] hover:bg-[#FCE4EC]"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <FileViewerModal
        repoId={repo.id}
        filePath={viewerFile?.path || null}
        highlightLine={viewerFile?.line}
        onClose={() => setViewerFile(null)}
      />

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#1F161B] px-4 py-2 font-mono-code text-xs text-white shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
