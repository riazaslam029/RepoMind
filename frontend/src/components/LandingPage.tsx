import React, { useEffect, useRef, useState } from 'react';
import {
  GitBranch,
  GitCommit,
  Layers,
  MessageSquare,
  Zap,
  ArrowRight,
  Play,
  RefreshCw,
  AlertTriangle,
  Sparkles,
  X,
  RotateCcw,
  FolderGit2,
  Clock,
} from 'lucide-react';
import { RepoMindLogo } from './ui.tsx';
import type { AnalysisJobStatus, AnalysisLimits, RepositorySummaryItem } from '../../../shared/types.ts';

function SplitHeadline({ lines }: { lines: string[] }) {
  let charIndex = 0;
  return (
    <>
      {lines.map((line, li) => (
        <span key={li} className={`block ${li === 1 ? 'text-[#DB2777]' : 'text-[#1F161B]'}`}>
          {line.split('').map((ch, ci) => {
            const delay = charIndex++ * 26;
            return (
              <span
                key={ci}
                className={`anim-char ${
                  li === 1
                    ? 'bg-gradient-to-r from-[#DB2777] via-[#9333EA] to-[#7C3AED] bg-clip-text text-transparent'
                    : ''
                }`}
                style={{ animationDelay: `${delay}ms` }}
              >
                {ch === ' ' ? '\u00A0' : ch}
              </span>
            );
          })}
        </span>
      ))}
    </>
  );
}

function HeroArchitectureVisual() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x: nx * 16, y: ny * 12 });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMove}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
      className="relative h-[380px] w-full overflow-hidden rounded-2xl border border-[#BE185D]/15 bg-[#FFFFFF] shadow-[0_18px_45px_-15px_rgba(190,24,93,0.14)] sm:h-[440px] lg:h-[500px]"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage: 'radial-gradient(rgba(219,39,119,0.18) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <svg
        viewBox="0 0 600 440"
        className="relative z-10 h-full w-full transition-transform duration-300 ease-out"
        style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
        role="img"
        aria-label="Live interactive repository graph visualization"
      >
        <defs>
          <radialGradient id="lightCoreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#DB2777" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#DB2777" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="300" cy="220" r="150" fill="url(#lightCoreGlow)" />

        <path d="M 85 220 C 155 220, 170 115, 295 115" fill="none" stroke="#7C3AED" strokeWidth="2.2" className="anim-draw" />
        <path d="M 85 220 C 165 220, 195 220, 300 220" fill="none" stroke="#DB2777" strokeWidth="2.6" className="anim-draw" />
        <path d="M 85 220 C 155 220, 175 325, 295 325" fill="none" stroke="#059669" strokeWidth="2.2" className="anim-draw" />

        <path d="M 300 115 C 390 115, 420 170, 515 170" fill="none" stroke="#7C3AED" strokeWidth="1.9" className="anim-dash-flow" />
        <path d="M 300 220 C 390 220, 420 170, 515 170" fill="none" stroke="#DB2777" strokeWidth="2.1" className="anim-dash-flow" />
        <path d="M 300 220 C 390 220, 420 295, 515 295" fill="none" stroke="#0284C7" strokeWidth="1.9" className="anim-dash-flow" />
        <path d="M 300 325 C 390 325, 420 295, 515 295" fill="none" stroke="#059669" strokeWidth="1.9" className="anim-dash-flow" />

        <g transform="translate(85, 220)">
          <circle r="18" fill="#FFFFFF" stroke="#DB2777" strokeWidth="2.2" />
          <circle r="6" fill="#DB2777" />
          <text y="34" textAnchor="middle" fill="#6B5460" fontSize="10" className="font-mono-code">
            1a2b3c4 · main
          </text>
        </g>

        <g transform="translate(300, 220)">
          <circle r="34" fill="#DB2777" opacity="0.16" className="anim-pulse-ring" />
          <rect x="-58" y="-22" width="116" height="44" rx="12" fill="#FFFFFF" stroke="#DB2777" strokeWidth="2.2" />
          <text y="-2" textAnchor="middle" fill="#1F161B" fontSize="11" fontWeight="700" className="font-mono-code">
            RepoMind Core
          </text>
          <text y="13" textAnchor="middle" fill="#DB2777" fontSize="9.5" className="font-mono-code">
            DAG + AST Graph
          </text>
        </g>

        <g transform="translate(295, 115)">
          <rect x="-58" y="-18" width="116" height="36" rx="10" fill="#FDF0F4" stroke="#7C3AED" strokeWidth="1.6" />
          <text y="4" textAnchor="middle" fill="#1F161B" fontSize="10.5" fontWeight="600" className="font-mono-code">
            feature/auth-jwt
          </text>
        </g>

        <g transform="translate(295, 325)">
          <rect x="-64" y="-18" width="128" height="36" rx="10" fill="#ECFDF5" stroke="#059669" strokeWidth="1.6" />
          <text y="4" textAnchor="middle" fill="#1F161B" fontSize="10.5" fontWeight="600" className="font-mono-code">
            feature/checkout
          </text>
        </g>

        <g transform="translate(515, 170)">
          <rect x="-54" y="-19" width="108" height="38" rx="10" fill="#FFFFFF" stroke="rgba(190,24,93,0.25)" strokeWidth="1.5" />
          <text y="-2" textAnchor="middle" fill="#1F161B" fontSize="10" fontWeight="600" className="font-mono-code">
            server/routes
          </text>
          <text y="11" textAnchor="middle" fill="#6B5460" fontSize="8.5" className="font-mono-code">
            3 files · 2 deps
          </text>
        </g>

        <g transform="translate(515, 295)">
          <rect x="-54" y="-19" width="108" height="38" rx="10" fill="#FFFFFF" stroke="rgba(2,132,199,0.3)" strokeWidth="1.5" />
          <text y="-2" textAnchor="middle" fill="#1F161B" fontSize="10" fontWeight="600" className="font-mono-code">
            client/pages
          </text>
          <text y="11" textAnchor="middle" fill="#6B5460" fontSize="8.5" className="font-mono-code">
            3 files · 2 deps
          </text>
        </g>
      </svg>

      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between rounded-lg border border-[#BE185D]/12 bg-[#FFF7F9]/90 px-3 py-2 font-mono-code text-[11px] text-[#6B5460]">
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#DB2777]" />
          Live Architecture Preview
        </span>
        <span>Move cursor to tilt graph</span>
      </div>
    </div>
  );
}

export function InspectionTransitionOverlay({
  job,
  repoUrl,
}: {
  job: AnalysisJobStatus;
  repoUrl: string;
}) {
  const pct = Math.max(5, Math.min(100, job.progress || 10));
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFF7F9]/95 p-6 backdrop-blur-md"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#BE185D]/20 bg-[#FFFFFF] p-8 text-center shadow-[0_20px_50px_-15px_rgba(190,24,93,0.18)]">
        <div className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center">
          <span className="anim-pulse-ring absolute inset-0 rounded-full bg-[#DB2777]/15" />
          <RepoMindLogo size={52} animated />
        </div>
        <div className="mb-2 font-mono-code text-xs uppercase tracking-widest text-[#DB2777]">
          Initializing Workspace
        </div>
        <h2 className="mb-1 truncate font-display text-xl font-bold text-[#1F161B]">
          {repoUrl.replace('https://github.com/', '')}
        </h2>
        <p className="mb-6 h-5 text-sm text-[#6B5460]">{job.stage || 'Analyzing repository...'}</p>

        <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-[#FDF0F4]">
          <div
            className="h-full bg-gradient-to-r from-[#DB2777] to-[#7C3AED] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between font-mono-code text-[11px] text-[#6B5460]">
          <span>Real-time Git + AST Pipeline</span>
          <span className="font-semibold text-[#DB2777]">{pct}%</span>
        </div>
      </div>
    </div>
  );
}

const PRESETS = [
  { label: 'JosephDoUrden/Book-Store-Project', url: 'https://github.com/JosephDoUrden/Book-Store-Project', tag: 'Mandatory Repo' },
  { label: 'upstash/jstack', url: 'https://github.com/upstash/jstack/tree/main', tag: 'Monorepo' },
];

export function LandingPage({
  initialUrl,
  limits,
  cachedRepos,
  activeJob,
  error,
  reducedMotion,
  hasActiveRepo,
  onDismissError,
  onAnalyze,
  onSelectCached,
  onReturnToWorkspace,
}: {
  initialUrl: string;
  limits: AnalysisLimits;
  cachedRepos: RepositorySummaryItem[];
  activeJob: AnalysisJobStatus | null;
  error: { title: string; message: string; retryUrl?: string } | null;
  reducedMotion: boolean;
  hasActiveRepo: boolean;
  onDismissError: () => void;
  onAnalyze: (url: string, forceRefresh?: boolean) => void;
  onSelectCached: (repoId: string) => void;
  onReturnToWorkspace: () => void;
}) {
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [forceRefresh, setForceRefresh] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('product');
  const [signInOpen, setSignInOpen] = useState(false);

  useEffect(() => {
    setUrlInput(initialUrl);
  }, [initialUrl]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      const ids = ['product', 'features', 'how-it-works', 'technology'];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 160 && rect.bottom >= 160) {
            setActiveSection(id);
            break;
          }
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isRunning = activeJob?.status === 'running' || activeJob?.status === 'queued';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim() || isRunning) return;
    onAnalyze(urlInput.trim(), forceRefresh);
  };

  return (
    <div
      className={`relative min-h-screen bg-[#FFF7F9] text-[#1F161B] ${reducedMotion ? 'reduced-motion' : ''}`}
      style={{
        backgroundImage:
          'radial-gradient(circle at 12% 10%, rgba(252, 228, 236, 0.85) 0%, transparent 42%), radial-gradient(circle at 88% 18%, rgba(237, 233, 254, 0.65) 0%, transparent 40%)',
      }}
    >
      {isRunning && activeJob && <InspectionTransitionOverlay job={activeJob} repoUrl={urlInput} />}

      {/* Minimal Floating Navigation Bar */}
      <header
        className={`fixed left-0 right-0 top-0 z-40 transition-all duration-300 ${
          scrolled ? 'border-b border-[#BE185D]/12 bg-[#FFF7F9]/85 py-3 backdrop-blur-md' : 'bg-transparent py-5'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="#product" className="flex items-center gap-2.5">
            <RepoMindLogo size={32} animated={!reducedMotion} />
            <span className="font-display text-lg font-bold tracking-tight text-[#1F161B]">
              Repo<span className="text-[#DB2777]">Mind</span>
            </span>
          </a>

          <nav className="hidden items-center gap-1 rounded-full border border-[#BE185D]/12 bg-[#FFFFFF]/85 px-2 py-1 shadow-sm md:flex">
            {[
              { id: 'product', label: 'Product' },
              { id: 'features', label: 'Features' },
              { id: 'how-it-works', label: 'How It Works' },
              { id: 'technology', label: 'Technology' },
            ].map(item => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  activeSection === item.id
                    ? 'bg-[#FCE4EC] font-semibold text-[#DB2777]'
                    : 'text-[#6B5460] hover:text-[#1F161B]'
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href="https://github.com/JosephDoUrden/Book-Store-Project"
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#6B5460] hover:text-[#1F161B] sm:inline-flex"
            >
              <GitBranch className="h-3.5 w-3.5" /> GitHub
            </a>
            <button
              type="button"
              onClick={() => setSignInOpen(true)}
              className="hidden px-3 py-2 text-xs font-medium text-[#6B5460] hover:text-[#1F161B] sm:inline-flex"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => (hasActiveRepo ? onReturnToWorkspace() : onAnalyze(urlInput, forceRefresh))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#DB2777] px-4 py-2 text-xs font-semibold text-white shadow-md shadow-[#DB2777]/20 transition-all hover:bg-[#BE185D]"
            >
              {hasActiveRepo ? 'Open Workspace' : 'Launch RepoMind'} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section id="product" className="relative mx-auto max-w-7xl px-5 pb-20 pt-28 sm:px-8 lg:pb-28 lg:pt-36">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="anim-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-[#BE185D]/15 bg-[#FFFFFF] px-3 py-1 font-mono-code text-xs text-[#DB2777] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#7C3AED]" />
              GitHub Repository Intelligence
            </div>

            <h1 className="mb-6 font-display text-4xl font-extrabold leading-[1.04] tracking-tight sm:text-6xl lg:text-[64px]">
              <SplitHeadline lines={['Your Codebase.', 'Understood.']} />
            </h1>

            <p className="anim-fade-up mb-8 max-w-xl text-base leading-relaxed text-[#6B5460] sm:text-lg" style={{ animationDelay: '220ms' }}>
              Explore Git history, visualize architecture, understand code changes, and ask AI anything about your repository.
            </p>

            {/* Interactive GitHub URL Input */}
            <form onSubmit={handleSubmit} className="anim-fade-up" style={{ animationDelay: '300ms' }}>
              <div className="flex flex-col gap-2 rounded-xl border border-[#BE185D]/20 bg-[#FFFFFF] p-2 shadow-[0_12px_32px_-12px_rgba(190,24,93,0.16)] transition-colors focus-within:border-[#DB2777] sm:flex-row">
                <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                  <GitBranch className="h-4 w-4 shrink-0 text-[#DB2777]" />
                  <input
                    type="url"
                    value={urlInput}
                    onChange={e => {
                      setUrlInput(e.target.value);
                      if (error) onDismissError();
                    }}
                    placeholder="https://github.com/username/repository"
                    aria-label="GitHub repository URL"
                    className="w-full bg-transparent font-mono-code text-sm text-[#1F161B] placeholder-[#6B5460]/60 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isRunning}
                  className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#DB2777] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#BE185D] disabled:opacity-50"
                >
                  {isRunning ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4 fill-current" />}
                  Inspect Repository
                </button>
              </div>

              {error && (
                <div role="alert" className="mt-3 flex items-start justify-between gap-2.5 rounded-xl border border-[#E11D48]/30 bg-[#FFF1F2] p-3.5 text-xs text-[#9F1239]">
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                    <div>
                      <strong className="block text-[#E11D48]">{error.title}</strong>
                      <span>{error.message}</span>
                      {error.retryUrl && (
                        <button
                          type="button"
                          onClick={() => onAnalyze(error.retryUrl!, true)}
                          className="mt-2 inline-flex items-center gap-1 rounded-lg border border-[#E11D48]/35 bg-white px-2.5 py-1 font-mono-code text-[11px] font-semibold text-[#E11D48] hover:bg-[#FFE4E6]"
                        >
                          <RotateCcw className="h-3 w-3" /> Retry Analysis
                        </button>
                      )}
                    </div>
                  </div>
                  <button type="button" onClick={onDismissError} className="rounded p-1 text-[#9F1239] hover:bg-[#FFE4E6]" aria-label="Dismiss error">
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </form>

            {/* Preset Pills + Fresh Clone Option */}
            <div className="anim-fade-up mt-5 flex flex-wrap items-center justify-between gap-3 text-xs" style={{ animationDelay: '380ms' }}>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[#6B5460]">Try live repo:</span>
                {PRESETS.map(p => (
                  <button
                    key={p.url}
                    type="button"
                    disabled={isRunning}
                    onClick={() => {
                      setUrlInput(p.url);
                      onAnalyze(p.url, forceRefresh);
                    }}
                    className="rounded-lg border border-[#BE185D]/15 bg-[#FFFFFF] px-3 py-1.5 font-mono-code text-[#1F161B] shadow-xs transition-colors hover:border-[#DB2777]/35 hover:bg-[#FCE4EC]"
                  >
                    {p.label} <span className="text-[#0284C7]">({p.tag})</span>
                  </button>
                ))}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono-code text-[11px] text-[#6B5460]">
                <input
                  type="checkbox"
                  checked={forceRefresh}
                  onChange={e => setForceRefresh(e.target.checked)}
                  className="rounded border-[#BE185D]/30 text-[#DB2777]"
                />
                Fresh clone
              </label>
            </div>

            <div className="mt-3 font-mono-code text-[11px] text-[#6B5460]">
              Limits: max {limits.maxCommitsPerBranch} commits/branch · {limits.maxBranches} branches · {limits.maxRepoSizeMb} MB · Public HTTPS GitHub only
            </div>

            {cachedRepos.length > 0 && (
              <div className="mt-6 rounded-2xl border border-[#BE185D]/12 bg-[#FFFFFF]/90 p-3.5 shadow-sm">
                <div className="mb-2 font-mono-code text-[10px] font-semibold uppercase tracking-wider text-[#6B5460]">
                  Cached Local Repositories ({cachedRepos.length})
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  {cachedRepos.map(r => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => onSelectCached(r.id)}
                      className="flex items-center justify-between rounded-xl border border-[#BE185D]/12 bg-[#FFF7F9] px-3 py-2 text-left transition-colors hover:border-[#DB2777]/35 hover:bg-[#FCE4EC]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 truncate font-mono-code text-xs font-semibold text-[#1F161B]">
                          <FolderGit2 className="h-3.5 w-3.5 shrink-0 text-[#DB2777]" />
                          <span className="truncate">{r.name}</span>
                        </div>
                        <div className="mt-0.5 font-mono-code text-[10px] text-[#6B5460]">
                          {r.totalCommits} commits · {r.totalBranches} branches · {r.primaryLanguage}
                        </div>
                      </div>
                      <Clock className="h-3.5 w-3.5 shrink-0 text-[#6B5460]" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="anim-fade-up lg:col-span-6" style={{ animationDelay: '220ms' }}>
            <HeroArchitectureVisual />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl border-t border-[#BE185D]/12 px-5 py-20 sm:px-8">
        <div className="mb-12 max-w-2xl">
          <div className="mb-2 font-mono-code text-xs uppercase tracking-widest text-[#DB2777]">Capabilities</div>
          <h2 className="mb-3 font-display text-3xl font-bold text-[#1F161B] sm:text-4xl">
            Understand Every Commit. Explore Every Connection.
          </h2>
          <p className="text-[#6B5460]">
            Built from real Git history and static module imports—never fabricated graphs or ungrounded guesses.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: GitCommit, color: 'bg-[#FCE4EC] text-[#DB2777]', title: 'Commit & Branch DAG', desc: 'True parent-child graph with merge commits, branch lanes, range summaries, and inline diffs.' },
            { icon: Layers, color: 'bg-[#EDE9FE] text-[#7C3AED]', title: 'Dependency Map', desc: 'Interactive architecture graph highlighting incoming sky-blue and outgoing violet links.' },
            { icon: MessageSquare, color: 'bg-[#E0F2FE] text-[#0284C7]', title: 'Grounded AI Assistant', desc: 'Answers with clickable commit hashes and file citations, refusing to invent unstated reasons.' },
            { icon: Zap, color: 'bg-[#ECFDF5] text-[#059669]', title: 'Impact & Onboarding', desc: 'Step-by-step topological learning paths, change impact graphs, and ownership analytics.' },
          ].map((f, i) => (
            <div key={i} className="rm-card rm-card-hover rounded-2xl p-6 transition-all">
              <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${f.color}`}>
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mb-2 font-display text-base font-semibold text-[#1F161B]">{f.title}</h3>
              <p className="text-sm leading-relaxed text-[#6B5460]">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl border-t border-[#BE185D]/12 px-5 py-20 sm:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { step: '01', title: 'Paste Any Public Repo', desc: 'RepoMind clones Git metadata, branches, and source files up to 50 MB and 100 commits/branch.' },
            { step: '02', title: 'Build Deterministic Graphs', desc: 'Commit DAGs and module dependency maps are constructed directly from Git objects and import statements.' },
            { step: '03', title: 'Investigate With Evidence', desc: 'Inspect commits, trace change impact, and ask RepoMind AI with clickable hash & file citations.' },
          ].map(s => (
            <div key={s.step} className="rounded-2xl border border-[#BE185D]/12 bg-[#FDF0F4] p-6">
              <span className="font-mono-code text-xs font-semibold text-[#DB2777]">{s.step}</span>
              <h3 className="mb-2 mt-2 font-display text-lg font-semibold text-[#1F161B]">{s.title}</h3>
              <p className="text-sm leading-relaxed text-[#6B5460]">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Technology Footer CTA */}
      <section id="technology" className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 border-t border-[#BE185D]/12 px-5 py-16 sm:flex-row sm:px-8">
        <div>
          <div className="mb-1 font-mono-code text-xs font-semibold text-[#7C3AED]">CONNECTED TO REPOMIND ENGINE</div>
          <p className="text-sm text-[#6B5460]">
            Powered by real <code className="rounded bg-[#FDF0F4] px-1.5 py-0.5 font-mono-code text-[#1F161B]">git</code> history, TypeScript/Python/Java AST parsing, and grounded Gemini/deterministic RAG.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (hasActiveRepo ? onReturnToWorkspace() : onAnalyze(urlInput, forceRefresh))}
          className="inline-flex items-center gap-2 rounded-xl bg-[#DB2777] px-5 py-3 text-sm font-semibold text-white shadow-md shadow-[#DB2777]/20 transition-colors hover:bg-[#BE185D]"
        >
          Enter Workspace <ArrowRight className="h-4 w-4" />
        </button>
      </section>

      {signInOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F161B]/35 p-4 backdrop-blur-sm"
          onClick={() => setSignInOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#BE185D]/15 bg-[#FFFFFF] p-6 shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#1F161B]">Sign In to RepoMind</h3>
              <button type="button" onClick={() => setSignInOpen(false)} className="text-[#6B5460] hover:text-[#1F161B]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-5 text-xs leading-relaxed text-[#6B5460]">
              Public GitHub repositories require no account. Onboarding checklist progress is saved locally in your browser.
            </p>
            <button
              type="button"
              onClick={() => {
                setSignInOpen(false);
                if (hasActiveRepo) onReturnToWorkspace();
                else onAnalyze(urlInput, forceRefresh);
              }}
              className="w-full rounded-lg bg-[#DB2777] py-2.5 text-sm font-semibold text-white hover:bg-[#BE185D]"
            >
              Continue as Guest Developer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
