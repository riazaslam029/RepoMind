import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  GitBranch,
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
  Search,
  Command,
} from 'lucide-react';
import { api } from './lib/api.ts';
import { LandingPage } from './components/LandingPage.tsx';
import { InspectionWorkspace } from './components/InspectionWorkspace.tsx';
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
  | 'ai'
  | 'onboarding'
  | 'impact'
  | 'analytics'
  | 'settings';

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: Activity },
  { id: 'commits', label: 'Commit Explorer', icon: GitBranch },
  { id: 'dependencies', label: 'Dependency Map', icon: Layers },
  { id: 'ai', label: 'AI Assistant', icon: MessageSquare },
  { id: 'onboarding', label: 'Smart Onboarding', icon: Compass },
  { id: 'impact', label: 'Change Impact', icon: Zap },
  { id: 'analytics', label: 'Evolution Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function App() {
  const [experience, setExperience] = useState<'landing' | 'workspace'>('landing');
  const [isInspecting, setIsInspecting] = useState(false);

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [cachedRepos, setCachedRepos] = useState<RepositorySummaryItem[]>([]);
  const [repo, setRepo] = useState<RepositoryAnalysis | null>(null);
  const [activeView, setActiveView] = useState<NavTab>('overview');

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [switchModalOpen, setSwitchModalOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [commandIndex, setCommandIndex] = useState(0);

  const [reducedMotion, setReducedMotion] = useState(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const [inputUrl, setInputUrl] = useState('https://github.com/JosephDoUrden/Book-Store-Project');
  const [activeJob, setActiveJob] = useState<AnalysisJobStatus | null>(null);
  const [activityRows, setActivityRows] = useState<Array<{ path: string; tag: string }>>([]);
  const [importError, setImportError] = useState<{ title: string; message: string; retryUrl?: string } | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [selectedCommitHash, setSelectedCommitHash] = useState('');
  const [selectedModuleId, setSelectedModuleId] = useState('');
  const [prefillQuestion, setPrefillQuestion] = useState<string | null>(null);
  const [viewerFile, setViewerFile] = useState<{ path: string; line?: number } | null>(null);

  const navRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [indicatorStyle, setIndicatorStyle] = useState({ top: 8, height: 26 });

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(curr => (curr === msg ? null : curr)), 2400);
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen(v => !v);
        setCommandQuery('');
        setCommandIndex(0);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setSwitchModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (experience !== 'workspace') return;
    const btn = navRefs.current[activeView];
    if (btn) {
      setIndicatorStyle({ top: btn.offsetTop + 8, height: btn.offsetHeight - 16 });
    }
  }, [activeView, experience, sidebarCollapsed]);

  const hydrateRepo = useCallback(
    (data: RepositoryAnalysis, targetView: NavTab = 'overview', targetModId?: string) => {
      setRepo(data);
      setSelectedCommitHash(data.commits[0]?.hash || '');
      setSelectedModuleId(targetModId || data.dependencies.modules[0]?.id || '');
      setSwitchModalOpen(false);
      setIsInspecting(false);
      setExperience('workspace');
      setActiveView(targetView);
      window.scrollTo({ top: 0, behavior: 'auto' });
      refreshMeta();
      notify(`Workspace ready: ${data.name}`);
    },
    [refreshMeta, notify]
  );

  const handleAnalyze = useCallback(
    async (
      url: string,
      forceRefresh = false,
      targetView: NavTab = 'overview',
      targetModId?: string
    ) => {
      const trimmed = url.trim();
      setImportError(null);
      setInputUrl(trimmed);

      if (!/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+/.test(trimmed)) {
        setImportError({
          title: 'Invalid GitHub Repository URL',
          message: 'Enter a public GitHub URL in the format https://github.com/owner/repository.',
        });
        return;
      }

      setSwitchModalOpen(false);

      try {
        const res = await api.analyzeRepository(trimmed, forceRefresh);
        if (res.repository) {
          hydrateRepo(res.repository, targetView, targetModId);
          return;
        }

        setExperience('workspace');
        setIsInspecting(true);
        setActiveJob(res.job);
        setActivityRows([
          { path: trimmed.replace('https://github.com/', ''), tag: 'queued' },
        ]);

        api.streamJob(
          res.job.jobId,
          job => {
            setActiveJob(job);
            setActivityRows(prev => {
              if (prev[prev.length - 1]?.path === job.stage) return prev;
              return [...prev.slice(-6), { path: job.stage, tag: `${job.progress}%` }];
            });
          },
          async finalJob => {
            if (finalJob.status === 'completed' && finalJob.repoId) {
              try {
                const loaded = await api.getRepository(finalJob.repoId);
                hydrateRepo(loaded, targetView, targetModId);
              } catch (err) {
                setImportError({
                  title: 'Failed to Load Result',
                  message: err instanceof Error ? err.message : 'Unable to fetch analyzed repository.',
                  retryUrl: trimmed,
                });
              }
            } else {
              setImportError({
                title: `Analysis Failed (${finalJob.errorCode || 'ERROR'})`,
                message: finalJob.error || 'Repository processing failed.',
                retryUrl: trimmed,
              });
            }
            setActiveJob(null);
          },
          msg => {
            setImportError({ title: 'Connection Interrupted', message: msg, retryUrl: trimmed });
            setActiveJob(null);
          }
        );
      } catch (err) {
        setIsInspecting(false);
        setImportError({
          title: 'Repository Validation Error',
          message: err instanceof Error ? err.message : 'Failed to start analysis.',
          retryUrl: trimmed,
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

  const commandItems = useMemo(() => {
    const items: Array<{ id: string; group: string; label: string; hint: string; action: () => void }> = [
      ...NAV_ITEMS.map(n => ({
        id: `view-${n.id}`,
        group: 'Views',
        label: n.label,
        hint: 'Workspace view',
        action: () => {
          setIsInspecting(false);
          setActiveView(n.id);
        },
      })),
      ...(repo?.dependencies.modules || []).map(m => ({
        id: `mod-${m.id}`,
        group: 'Modules',
        label: m.name,
        hint: `${m.fileCount} files`,
        action: () => {
          setIsInspecting(false);
          setSelectedModuleId(m.id);
          setActiveView('dependencies');
        },
      })),
      ...(repo?.commits.slice(0, 6) || []).map(c => ({
        id: `commit-${c.hash}`,
        group: 'Commits',
        label: `${c.shortHash} · ${c.subject}`,
        hint: c.authorName,
        action: () => {
          setIsInspecting(false);
          setSelectedCommitHash(c.hash);
          setActiveView('commits');
        },
      })),
      {
        id: 'act-switch',
        group: 'Actions',
        label: 'Switch Repository',
        hint: 'Load another GitHub URL',
        action: () => setSwitchModalOpen(true),
      },
      {
        id: 'act-motion',
        group: 'Actions',
        label: reducedMotion ? 'Enable Animations' : 'Enable Reduced Motion',
        hint: 'Accessibility toggle',
        action: () => setReducedMotion(v => !v),
      },
    ];
    const q = commandQuery.trim().toLowerCase();
    return q ? items.filter(i => `${i.label} ${i.group} ${i.hint}`.toLowerCase().includes(q)) : items;
  }, [commandQuery, repo, reducedMotion]);

  if (experience === 'landing') {
    return (
      <>
        <LandingPage
          initialUrl={inputUrl}
          limits={health?.limits || { maxCommitsPerBranch: 100, maxBranches: 10, maxRepoSizeMb: 50 }}
          cachedRepos={cachedRepos}
          error={importError}
          reducedMotion={reducedMotion}
          hasActiveRepo={!!repo}
          onDismissError={() => setImportError(null)}
          onAnalyze={(url, force, view) => handleAnalyze(url, force, (view as NavTab) || 'overview')}
          onSelectCached={handleSelectCached}
          onReturnToWorkspace={() => setExperience('workspace')}
        />
        {toast && (
          <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#ffd46e]/30 bg-[#141110] px-4 py-2 font-mono-code text-xs text-[#faf3e4] shadow-xl">
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div
      className={`flex min-h-screen w-full overflow-x-hidden bg-[#faf3e4] text-[#141110] ${
        reducedMotion ? 'reduced-motion' : ''
      }`}
    >
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#141110]/45 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileDrawerOpen(false)}
        />
      )}

      {/* Dark Editorial Left Sidebar with Script Wordmark */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen shrink-0 flex-col border-r border-[#faf3e4]/10 bg-[#141110] text-[#faf3e4] transition-all duration-300 lg:sticky ${
          sidebarCollapsed ? 'w-[72px]' : 'w-64'
        } ${mobileDrawerOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-[#faf3e4]/12 px-4">
          <button
            type="button"
            onClick={() => {
              setIsInspecting(false);
              setExperience('landing');
            }}
            className="flex min-w-0 items-center gap-2"
            title="Back to Landing Page"
          >
            {sidebarCollapsed ? (
              <span className="font-k-script text-2xl text-[#ffd46e]">R</span>
            ) : (
              <span className="truncate font-k-script text-[26px] leading-none text-[#faf3e4]">
                RepoMind
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSidebarCollapsed(c => !c)}
            className="hidden rounded-lg p-1.5 text-[#faf3e4]/60 hover:bg-[#faf3e4]/10 hover:text-[#faf3e4] lg:flex"
            aria-label="Toggle sidebar"
          >
            {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            className="rounded-lg p-1.5 text-[#faf3e4]/65 lg:hidden"
            aria-label="Close drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="relative flex-1 space-y-1 overflow-y-auto p-3" aria-label="Workspace navigation">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3 z-10 w-1 rounded-r-full bg-[#ef4a23] transition-all duration-300 ease-out"
            style={{ top: indicatorStyle.top, height: indicatorStyle.height }}
          />
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                ref={el => {
                  navRefs.current[item.id] = el;
                }}
                type="button"
                onClick={() => {
                  setIsInspecting(false);
                  setActiveView(item.id);
                  setMobileDrawerOpen(false);
                }}
                title={sidebarCollapsed ? item.label : undefined}
                className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-[#ffd46e] font-semibold text-[#141110]'
                    : 'text-[#faf3e4]/70 hover:bg-[#faf3e4]/10 hover:text-[#faf3e4]'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#ef4a23]' : ''}`} />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {!sidebarCollapsed && repo && (
          <div className="border-t border-[#faf3e4]/12 p-3">
            <div className="rounded-xl border border-[#faf3e4]/15 bg-[#faf3e4]/8 p-3 text-xs">
              <div className="truncate font-mono-code font-semibold text-[#ffd46e]">{repo.repoName}</div>
              <div className="truncate text-[11px] text-[#faf3e4]/65">
                {repo.owner} · {repo.defaultBranch}
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Workspace Column */}
      <div className="flex min-w-0 w-full flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-[#141110]/12 bg-[#faf3e4]/92 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="rounded-lg border border-[#141110]/15 bg-[#ffffff] p-2 text-[#141110] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>
            {repo ? (
              <div className="flex min-w-0 items-center gap-2">
                <span className="truncate font-mono-code text-sm font-semibold text-[#141110]">
                  {repo.name}
                </span>
                <span className="hidden items-center gap-1 rounded-full border border-[#141110]/15 bg-[#ffd46e] px-2.5 py-0.5 font-mono-code text-[11px] font-semibold text-[#141110] sm:inline-flex">
                  <GitBranch className="h-3 w-3 text-[#ef4a23]" /> {repo.defaultBranch}
                </span>
              </div>
            ) : (
              <span className="truncate font-mono-code text-sm font-semibold text-[#141110]">
                {inputUrl.replace('https://github.com/', '')}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setCommandOpen(true);
                setCommandQuery('');
                setCommandIndex(0);
              }}
              className="hidden items-center gap-2 rounded-full border border-[#141110]/15 bg-[#ffffff] px-3 py-1.5 text-xs text-[#141110]/70 transition-colors hover:bg-[#ffd46e]/40 md:inline-flex"
            >
              <Search className="h-3.5 w-3.5 text-[#ef4a23]" />
              <span>Quick Jump...</span>
              <kbd className="rounded border border-[#141110]/15 bg-[#faf3e4] px-1.5 py-0.5 font-mono-code text-[10px] text-[#141110]">
                ⌘K
              </kbd>
            </button>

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
              className="rounded-full bg-[#141110] px-4 py-1.5 text-xs font-semibold text-[#faf3e4] transition-colors hover:bg-[#ef4a23]"
            >
              Switch Repo
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
          {isInspecting || !repo ? (
            <InspectionWorkspace
              repoUrl={inputUrl}
              job={activeJob}
              activityRows={activityRows}
              error={importError}
              onRetry={() => handleAnalyze(inputUrl, true, activeView)}
              onCancelToLanding={() => {
                setIsInspecting(false);
                setExperience('landing');
              }}
            />
          ) : (
            <>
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
                  onGoOnboarding={() => setActiveView('onboarding')}
                  onGoAi={() => setActiveView('ai')}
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
            </>
          )}
        </main>
      </div>

      {/* Switch Repository Modal */}
      {switchModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#141110]/55 p-4 backdrop-blur-sm"
          onClick={() => setSwitchModalOpen(false)}
        >
          <div
            className="anim-modal-pop w-full max-w-lg space-y-4 rounded-2xl border border-[#141110]/20 bg-[#faf3e4] p-6 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-k-display text-xl text-[#141110]">Switch GitHub Repository</h3>
              <button type="button" onClick={() => setSwitchModalOpen(false)} className="text-[#141110]/65 hover:text-[#141110]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              onSubmit={e => {
                e.preventDefault();
                handleAnalyze(inputUrl, false, activeView);
              }}
              className="space-y-3"
            >
              <input
                type="url"
                value={inputUrl}
                onChange={e => setInputUrl(e.target.value)}
                placeholder="https://github.com/owner/repository"
                className="w-full rounded-xl border border-[#141110]/20 bg-[#ffffff] px-3.5 py-2.5 font-mono-code text-xs text-[#141110] outline-none focus:border-[#ef4a23]"
              />
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'JosephDoUrden/Book-Store-Project', url: 'https://github.com/JosephDoUrden/Book-Store-Project' },
                  { label: 'upstash/jstack', url: 'https://github.com/upstash/jstack/tree/main' },
                ].map(sr => (
                  <button
                    key={sr.url}
                    type="button"
                    onClick={() => setInputUrl(sr.url)}
                    className="rounded-full border border-[#141110]/20 bg-[#ffd46e] px-3 py-1 font-mono-code text-[11px] font-semibold text-[#141110]"
                  >
                    {sr.label}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-[#141110] py-2.5 text-sm font-semibold text-[#faf3e4] transition-colors hover:bg-[#ef4a23]"
              >
                Inspect Repository
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Animated Command Palette (Cmd+K / Ctrl+K) */}
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-[#141110]/55 p-4 pt-20 backdrop-blur-sm"
          onClick={() => setCommandOpen(false)}
        >
          <div
            className="anim-modal-pop w-full max-w-xl overflow-hidden rounded-2xl border border-[#141110]/25 bg-[#faf3e4] shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b border-[#141110]/12 bg-[#ffffff] px-4 py-3.5">
              <Command className="h-4 w-4 text-[#ef4a23]" />
              <input
                type="text"
                autoFocus
                value={commandQuery}
                onChange={e => {
                  setCommandQuery(e.target.value);
                  setCommandIndex(0);
                }}
                onKeyDown={e => {
                  if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    setCommandIndex(i => Math.min(commandItems.length - 1, i + 1));
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    setCommandIndex(i => Math.max(0, i - 1));
                  } else if (e.key === 'Enter' && commandItems[commandIndex]) {
                    e.preventDefault();
                    commandItems[commandIndex].action();
                    setCommandOpen(false);
                  }
                }}
                placeholder="Jump to view, module, commit, or action..."
                className="flex-1 bg-transparent text-sm text-[#141110] placeholder-[#141110]/55 outline-none"
              />
              <kbd className="rounded border border-[#141110]/15 bg-[#faf3e4] px-1.5 py-0.5 font-mono-code text-[10px] text-[#141110]/70">
                ESC
              </kbd>
            </div>

            <div className="max-h-80 space-y-1 overflow-y-auto p-2">
              {commandItems.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#141110]/60">
                  No matching views, modules, or commits.
                </div>
              ) : (
                commandItems.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setCommandIndex(idx)}
                    onClick={() => {
                      item.action();
                      setCommandOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      idx === commandIndex
                        ? 'bg-[#ffd46e] text-[#141110]'
                        : 'text-[#141110] hover:bg-[#ffffff]/80'
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="mr-2 font-mono-code text-[10px] uppercase tracking-wider text-[#ef4a23]">
                        {item.group}
                      </span>
                      <span className="truncate text-xs font-semibold">{item.label}</span>
                    </div>
                    <span className="shrink-0 font-mono-code text-[11px] text-[#141110]/60">{item.hint}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <FileViewerModal
        repoId={repo?.id || ''}
        filePath={repo ? viewerFile?.path || null : null}
        highlightLine={viewerFile?.line}
        onClose={() => setViewerFile(null)}
      />

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#ffd46e]/30 bg-[#141110] px-4 py-2 font-mono-code text-xs text-[#faf3e4] shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
