import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GitBranch,
  Layers,
  MessageSquare,
  Compass,
  ArrowRight,
  AlertCircle,
  Sparkles,
  RotateCcw,
  FolderGit2,
  Clock,
} from 'lucide-react';
import { MOTION, type AnimeInstance } from '../lib/motion.ts';
import { MagneticButton, MaskedLine, RepoMindLogo } from './ui.tsx';
import type { AnalysisLimits, RepositorySummaryItem } from '../../../shared/types.ts';

interface PreviewModule {
  id: string;
  name: string;
  filesCount: number;
  dependsOn: string[];
  file: string;
  commitRef: string;
  highlightLines: number[];
  insight: string;
  lines: string[];
}

const PREVIEW_DATASETS: Record<
  string,
  { fullName: string; defaultBranch: string; commitsCount: number; modules: PreviewModule[] }
> = {
  'https://github.com/JosephDoUrden/Book-Store-Project': {
    fullName: 'JosephDoUrden/Book-Store-Project',
    defaultBranch: 'main',
    commitsCount: 33,
    modules: [
      {
        id: 'backend/models',
        name: 'backend/models',
        filesCount: 1,
        dependsOn: [],
        file: 'backend/models/bookModel.js',
        commitRef: 'main',
        highlightLines: [3, 4],
        insight: 'Zero internal dependencies. Foundational Mongoose schema imported by backend & routes.',
        lines: [
          'import mongoose from "mongoose";',
          '',
          'const bookSchema = mongoose.Schema({',
          '  title: { type: String, required: true },',
          '  author: { type: String, required: true },',
          '  publishYear: { type: Number, required: true }',
          '}, { timestamps: true });',
          'export const Book = mongoose.model("Book", bookSchema);',
        ],
      },
      {
        id: 'backend/routes',
        name: 'backend/routes',
        filesCount: 1,
        dependsOn: ['backend/models'],
        file: 'backend/routes/booksRoute.js',
        commitRef: 'router',
        highlightLines: [4, 5],
        insight: 'Exposes REST CRUD routes for books; imports Book model from backend/models.',
        lines: [
          'import express from "express";',
          'import { Book } from "../models/bookModel.js";',
          'const router = express.Router();',
          'router.get("/", async (req, res) => {',
          '  const books = await Book.find({});',
          '  return res.status(200).json({ count: books.length, data: books });',
          '});',
        ],
      },
      {
        id: 'frontend/src/components',
        name: 'frontend/src/components',
        filesCount: 6,
        dependsOn: [],
        file: 'frontend/src/components/home/BookSingleCard.jsx',
        commitRef: 'card',
        highlightLines: [3, 4],
        insight: 'Reusable card & modal UI components consumed by frontend/src/pages.',
        lines: [
          'import { useState } from "react";',
          'const BookSingleCard = ({ book }) => {',
          '  const [showModal, setShowModal] = useState(false);',
          '  return (',
          '    <div className="border-2 rounded-lg px-4 py-2">',
          '      <h2>{book.title}</h2>',
          '    </div>',
          '  );',
          '};',
        ],
      },
      {
        id: 'frontend/src/pages',
        name: 'frontend/src/pages',
        filesCount: 5,
        dependsOn: ['frontend/src/components'],
        file: 'frontend/src/pages/Home.jsx',
        commitRef: 'frontend',
        highlightLines: [3, 4],
        insight: 'High-churn page component coordinating catalog state and BookSingleCard rendering.',
        lines: [
          'import axios from "axios";',
          'import BooksCard from "../components/home/BooksCard";',
          'useEffect(() => {',
          '  axios.get("http://localhost:5555/books")',
          '    .then((res) => setBooks(res.data.data));',
          '}, []);',
        ],
      },
    ],
  },
  'https://github.com/upstash/jstack': {
    fullName: 'upstash/jstack',
    defaultBranch: 'main',
    commitsCount: 102,
    modules: [
      {
        id: 'packages/jstack-shared',
        name: 'packages/jstack-shared',
        filesCount: 4,
        dependsOn: [],
        file: 'packages/jstack-shared/src/types.ts',
        commitRef: 'main',
        highlightLines: [2, 3],
        insight: 'Shared TypeScript utility types and serialization helpers across the monorepo.',
        lines: [
          'export type UnwrapPromise<T> =',
          '  T extends Promise<infer U> ? U : T;',
          'export type InferRouterOutputs<T> = {',
          '  [K in keyof T]: UnwrapPromise<T[K]>;',
          '};',
        ],
      },
      {
        id: 'packages/jstack',
        name: 'packages/jstack',
        filesCount: 18,
        dependsOn: ['packages/jstack-shared'],
        file: 'packages/jstack/src/io.ts',
        commitRef: 'main',
        highlightLines: [3, 4],
        insight: 'Core Hono RPC router & Upstash Redis-backed EdgeSocketAdapter.',
        lines: [
          'export class EdgeSocketAdapter {',
          '  constructor(private redis: RedisClient) {}',
          '  async emit(room: string, data: unknown) {',
          '    await this.redis.publish(room, JSON.stringify(data));',
          '  }',
          '}',
        ],
      },
    ],
  },
};

function HeroRepoPreview({
  repoUrl,
  expanding = false,
  reducedMotion = false,
  animeLib = null,
  onInspectModule,
}: {
  repoUrl: string;
  expanding?: boolean;
  reducedMotion?: boolean;
  animeLib?: AnimeInstance | null;
  onInspectModule: (url: string, modId: string) => void;
}) {
  const previewRef = useRef<HTMLDivElement>(null);

  const matchedKey =
    Object.keys(PREVIEW_DATASETS).find(k => repoUrl.toLowerCase().startsWith(k.toLowerCase())) ||
    'https://github.com/JosephDoUrden/Book-Store-Project';
  const dataset = PREVIEW_DATASETS[matchedKey];

  const [activeModId, setActiveModId] = useState(dataset.modules[1]?.id || dataset.modules[0].id);

  useEffect(() => {
    if (!dataset.modules.some(m => m.id === activeModId)) {
      setActiveModId(dataset.modules[1]?.id || dataset.modules[0].id);
    }
  }, [dataset, activeModId]);

  const activeMod = useMemo(
    () => dataset.modules.find(m => m.id === activeModId) || dataset.modules[0],
    [dataset, activeModId]
  );

  const incomingCount = useMemo(
    () => dataset.modules.filter(m => m.dependsOn.includes(activeMod.id)).length,
    [dataset, activeMod]
  );

  useEffect(() => {
    if (reducedMotion || !animeLib || !previewRef.current) return;
    const root = previewRef.current;
    const explorer = root.querySelector('.hp-explorer');
    const codeLines = root.querySelectorAll('.hp-code-line');
    const insightCard = root.querySelector('.hp-insight-card');
    const connector = root.querySelector('.hp-connector');

    animeLib.remove([explorer, codeLines, insightCard, connector]);

    const tl = animeLib.timeline({ autoplay: true });
    tl.add({
      targets: explorer,
      translateX: [-12, 0],
      opacity: [0.3, 1],
      duration: MOTION.dur.panel,
      easing: MOTION.ease.silk,
    });
    tl.add(
      {
        targets: codeLines,
        translateX: [-8, 0],
        opacity: [0.2, 1],
        duration: MOTION.dur.ui,
        delay: animeLib.stagger(36),
        easing: MOTION.ease.snap,
      },
      '-=340'
    );
    tl.add(
      {
        targets: connector,
        strokeDashoffset: [animeLib.setDashoffset, 0],
        duration: MOTION.dur.panel,
        easing: MOTION.ease.silk,
      },
      '-=240'
    );
    tl.add(
      {
        targets: insightCard,
        translateY: [14, 0],
        opacity: [0.2, 1],
        duration: MOTION.dur.panel,
        easing: MOTION.ease.silk,
      },
      '-=320'
    );

    return () => {
      animeLib.remove([explorer, codeLines, insightCard, connector]);
    };
  }, [animeLib, reducedMotion, activeMod.id, matchedKey]);

  return (
    <div
      ref={previewRef}
      className={`relative w-full overflow-visible rounded-2xl border border-[#BE185D]/18 bg-[#FFFFFF] shadow-[0_22px_54px_-18px_rgba(190,24,93,0.18)] ${
        expanding ? 'hero-preview-expand' : ''
      }`}
    >
      {/* Top IDE Window Chrome */}
      <div className="flex items-center justify-between gap-3 rounded-t-2xl border-b border-[#BE185D]/12 bg-[#FDF0F4]/90 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#DB2777]" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#F472B6]" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#C4B5FD]" />
          </div>
          <span className="ml-1 truncate font-mono-code text-xs font-semibold text-[#1F161B]">
            {dataset.fullName}
          </span>
        </div>
        <span className="shrink-0 rounded-md border border-[#BE185D]/15 bg-[#FFFFFF] px-2 py-0.5 font-mono-code text-[10px] text-[#DB2777]">
          {dataset.defaultBranch} · {dataset.commitsCount} commits
        </span>
      </div>

      {/* Main Rectangular Two-Pane Composition */}
      <div className="grid min-h-[330px] sm:grid-cols-12">
        <div className="hp-explorer space-y-1 border-b border-[#BE185D]/12 bg-[#FFF7F9]/75 p-3 sm:col-span-5 sm:border-b-0 sm:border-r">
          <div className="px-2 py-1 font-mono-code text-[10px] uppercase tracking-wider text-[#6B5460]">
            Repository Modules
          </div>
          {dataset.modules.map(mod => {
            const isSelected = mod.id === activeMod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveModId(mod.id)}
                className={`relative flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                  isSelected
                    ? 'bg-[#FCE4EC] font-semibold text-[#DB2777]'
                    : 'text-[#1F161B] hover:bg-[#FFFFFF]'
                }`}
              >
                {isSelected && (
                  <span className="absolute bottom-1.5 left-0 top-1.5 w-[3px] rounded-r bg-[#DB2777]" />
                )}
                <span className="truncate pl-1 font-mono-code text-[11px]">{mod.name}</span>
                <span className="shrink-0 font-mono-code text-[10px] text-[#6B5460]">
                  {mod.filesCount}f
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative flex flex-col justify-between rounded-br-2xl bg-[#FFFFFF] p-4 sm:col-span-7">
          <div>
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#BE185D]/10 pb-2.5">
              <span className="truncate font-mono-code text-[11px] font-semibold text-[#1F161B]">
                {activeMod.file}
              </span>
              <span className="shrink-0 rounded bg-[#FDF0F4] px-2 py-0.5 font-mono-code text-[10px] text-[#DB2777]">
                branch {activeMod.commitRef}
              </span>
            </div>

            <div className="space-y-0.5 overflow-x-auto pb-16 font-mono-code text-[11px] leading-6 sm:pb-20">
              {activeMod.lines.map((line, idx) => {
                const lineNum = idx + 1;
                const isHighlighted = activeMod.highlightLines.includes(lineNum);
                return (
                  <div
                    key={`${activeMod.id}-${idx}`}
                    className={`hp-code-line flex items-start gap-3 rounded-md px-2 ${
                      isHighlighted
                        ? 'border-l-2 border-[#DB2777] bg-[#FCE4EC]/75 font-medium text-[#1F161B]'
                        : 'text-[#6B5460]'
                    }`}
                  >
                    <span className="w-4 shrink-0 select-none text-right text-[10px] opacity-55">
                      {lineNum}
                    </span>
                    <span className="whitespace-pre">{line || ' '}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <svg
            viewBox="0 0 120 44"
            className="pointer-events-none absolute bottom-[106px] right-10 hidden h-10 w-28 sm:block"
            aria-hidden="true"
          >
            <path
              className="hp-connector"
              d="M 8 4 H 86 V 40"
              fill="none"
              stroke="#DB2777"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <rect x="83" y="37" width="6" height="6" rx="1" fill="#DB2777" />
          </svg>
        </div>
      </div>

      {/* Overlapping Rectangular Analysis Insights Panel */}
      <div className="hp-insight-card z-20 m-3 rounded-xl border border-[#DB2777]/28 bg-[#FFFFFF] p-4 shadow-[0_18px_40px_-14px_rgba(190,24,93,0.22)] sm:absolute sm:-bottom-6 sm:right-5 sm:m-0 sm:w-[320px]">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="font-mono-code text-[10px] font-semibold uppercase tracking-wider text-[#DB2777]">
            Live Module Analysis
          </span>
          <span className="font-mono-code text-[10px] text-[#6B5460]">
            {incomingCount} in · {activeMod.dependsOn.length} out
          </span>
        </div>
        <p className="mb-3 text-xs leading-relaxed text-[#1F161B]">{activeMod.insight}</p>
        <div className="flex items-center justify-between border-t border-[#BE185D]/10 pt-2">
          <span className="font-mono-code text-[10px] text-[#6B5460]">Interactive preview</span>
          <button
            type="button"
            onClick={() => onInspectModule(matchedKey, activeMod.id)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DB2777] hover:text-[#BE185D]"
          >
            Inspect live repo <ArrowRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}

const PRESETS = [
  { label: 'JosephDoUrden/Book-Store-Project', url: 'https://github.com/JosephDoUrden/Book-Store-Project' },
  { label: 'upstash/jstack', url: 'https://github.com/upstash/jstack/tree/main' },
];

export function LandingPage({
  initialUrl,
  limits,
  cachedRepos,
  heroStage,
  error,
  reducedMotion,
  hasActiveRepo,
  animeLib,
  onDismissError,
  onAnalyze,
  onSelectCached,
  onReturnToWorkspace,
}: {
  initialUrl: string;
  limits: AnalysisLimits;
  cachedRepos: RepositorySummaryItem[];
  heroStage: 'idle' | 'button' | 'transform';
  error: { title: string; message: string; retryUrl?: string } | null;
  reducedMotion: boolean;
  hasActiveRepo: boolean;
  animeLib: AnimeInstance | null;
  onDismissError: () => void;
  onAnalyze: (url: string, forceRefresh?: boolean, targetView?: 'overview' | 'dependencies', targetMod?: string) => void;
  onSelectCached: (repoId: string) => void;
  onReturnToWorkspace: () => void;
}) {
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [forceRefresh, setForceRefresh] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setUrlInput(initialUrl);
  }, [initialUrl]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim() || heroStage !== 'idle') return;
    onAnalyze(urlInput.trim(), forceRefresh, 'overview');
  };

  return (
    <div
      className={`relative min-h-screen bg-[#FFF7F9] text-[#1F161B] ${reducedMotion ? 'reduced-motion' : ''}`}
      style={{ backgroundImage: 'linear-gradient(180deg, #FFF7F9 0%, #FDF0F4 100%)' }}
    >
      {/* Minimal Floating Navigation Bar */}
      <header
        className={`fixed left-0 right-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#BE185D]/12 bg-[#FFF7F9]/90 py-3 backdrop-blur-md'
            : 'bg-transparent py-5'
        } ${heroStage === 'transform' ? 'hero-copy-exit' : ''}`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
          <a href="#product" className="flex items-center gap-2.5">
            <RepoMindLogo size={32} />
            <span className="font-display text-lg font-bold tracking-tight text-[#1F161B]">RepoMind</span>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#6B5460] md:flex">
            <a href="#product" className="nav-link-underline transition-colors hover:text-[#1F161B]">Product</a>
            <a href="#features" className="nav-link-underline transition-colors hover:text-[#1F161B]">Features</a>
            <a href="#how-it-works" className="nav-link-underline transition-colors hover:text-[#1F161B]">How It Works</a>
            <a href="#technology" className="nav-link-underline transition-colors hover:text-[#1F161B]">Technology</a>
          </nav>

          <button
            type="button"
            onClick={() => (hasActiveRepo ? onReturnToWorkspace() : onAnalyze(urlInput, forceRefresh, 'overview'))}
            className="inline-flex items-center gap-2 rounded-xl bg-[#DB2777] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#BE185D]"
          >
            {hasActiveRepo ? 'Open Workspace' : 'Launch RepoMind'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section id="product" className="relative mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8 lg:pb-32 lg:pt-36">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className={`lg:col-span-6 ${heroStage === 'transform' ? 'hero-copy-exit' : ''}`}>
            <div className="anim-fade-up mb-6 inline-flex items-center gap-2 rounded-lg border border-[#BE185D]/15 bg-[#FFFFFF] px-3 py-1 font-mono-code text-xs text-[#DB2777] shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Understand Every Commit. Explore Every Connection.
            </div>

            <h1 className="mb-6 font-display text-5xl font-bold leading-[1.04] tracking-tight text-[#1F161B] sm:text-6xl lg:text-[64px]">
              <MaskedLine delay={40}>Your Codebase.</MaskedLine>
              <br />
              <MaskedLine
                delay={170}
                className="bg-gradient-to-r from-[#DB2777] via-[#9333EA] to-[#7C3AED] bg-clip-text text-transparent"
              >
                Understood.
              </MaskedLine>
            </h1>

            <p
              className="anim-fade-up mb-8 max-w-xl text-base leading-relaxed text-[#6B5460] sm:text-lg"
              style={{ animationDelay: '220ms' }}
            >
              Explore Git history, visualize architecture, understand code changes, and ask AI anything about your repository—grounded in real commits and files.
            </p>

            {/* Interactive GitHub Repository Input */}
            <form onSubmit={handleSubmit} className="anim-fade-up" style={{ animationDelay: '290ms' }}>
              <div className="flex flex-col gap-2.5 rounded-2xl border border-[#BE185D]/20 bg-[#FFFFFF] p-2 shadow-[0_14px_34px_-12px_rgba(190,24,93,0.16)] transition-all focus-within:border-[#DB2777] focus-within:shadow-[0_16px_38px_-12px_rgba(219,39,119,0.25)] sm:flex-row">
                <div className="flex flex-1 items-center gap-2.5 px-3">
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
                    className="w-full bg-transparent py-2.5 font-mono-code text-sm text-[#1F161B] placeholder-[#6B5460]/60 outline-none"
                  />
                </div>
                <MagneticButton
                  type="submit"
                  disabled={heroStage !== 'idle'}
                  isActivating={heroStage !== 'idle'}
                  reducedMotion={reducedMotion}
                  className="group inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#DB2777] px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#BE185D]"
                >
                  <span>Inspect Repository</span>
                  <ArrowRight
                    className={`h-4 w-4 transition-transform duration-200 ${
                      heroStage !== 'idle' ? 'translate-x-1.5' : 'group-hover:translate-x-1'
                    }`}
                  />
                </MagneticButton>
              </div>

              {error && (
                <div role="alert" className="mt-3 flex items-start justify-between gap-2.5 rounded-xl border border-[#E11D48]/30 bg-[#FFF1F2] p-3.5 text-xs text-[#9F1239]">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                    <div>
                      <div className="font-semibold">{error.title}</div>
                      <div className="mt-0.5 opacity-90">{error.message}</div>
                      {error.retryUrl && (
                        <button
                          type="button"
                          onClick={() => onAnalyze(error.retryUrl!, true, 'overview')}
                          className="mt-2 inline-flex items-center gap-1 rounded-lg border border-[#E11D48]/35 bg-white px-2.5 py-1 font-mono-code text-[11px] font-semibold text-[#E11D48]"
                        >
                          <RotateCcw className="h-3 w-3" /> Retry
                        </button>
                      )}
                    </div>
                  </div>
                  <button type="button" onClick={onDismissError} className="text-[#9F1239]">
                    ×
                  </button>
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6B5460]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-code">Test repos:</span>
                  {PRESETS.map(sr => (
                    <button
                      key={sr.url}
                      type="button"
                      onClick={() => {
                        setUrlInput(sr.url);
                        if (error) onDismissError();
                      }}
                      className={`rounded-lg border px-2.5 py-1 font-mono-code transition-colors ${
                        urlInput === sr.url
                          ? 'border-[#DB2777]/35 bg-[#FCE4EC] font-semibold text-[#DB2777]'
                          : 'border-[#BE185D]/15 bg-[#FFFFFF] text-[#6B5460] hover:text-[#1F161B]'
                      }`}
                    >
                      {sr.label}
                    </button>
                  ))}
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 font-mono-code text-[11px]">
                  <input
                    type="checkbox"
                    checked={forceRefresh}
                    onChange={e => setForceRefresh(e.target.checked)}
                    className="rounded border-[#BE185D]/30 text-[#DB2777]"
                  />
                  Fresh clone
                </label>
              </div>
            </form>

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

          <div className="anim-clip-panel lg:col-span-6" style={{ animationDelay: '180ms' }}>
            <HeroRepoPreview
              repoUrl={urlInput}
              expanding={heroStage === 'transform'}
              reducedMotion={reducedMotion}
              animeLib={animeLib}
              onInspectModule={(url, modId) => onAnalyze(url, false, 'dependencies', modId)}
            />
          </div>
        </div>
      </section>

      {/* Features Showcase */}
      <section id="features" className="mx-auto max-w-7xl border-t border-[#BE185D]/10 px-5 py-20 sm:px-8">
        <div className="mb-12 max-w-2xl">
          <div className="mb-2 font-mono-code text-xs uppercase tracking-wider text-[#DB2777]">
            Eight Intelligence Modules
          </div>
          <h2 className="font-display text-3xl font-bold text-[#1F161B] sm:text-4xl">
            Built for real engineering onboarding.
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: GitBranch, title: 'Interactive Commit DAG', desc: 'True parent-child lanes, merge commits, range diffs, and branch filtering from real Git data.' },
            { icon: Layers, title: 'Live Dependency Map', desc: 'Explore module imports, incoming consumers, and downstream blast radius interactively.' },
            { icon: MessageSquare, title: 'Grounded Repo AI', desc: 'Every answer cites real commit hashes or files and states honestly when rationale is missing.' },
            { icon: Compass, title: 'Smart Onboarding', desc: 'Topologically ordered learning path from zero-dependency roots up to top-level views.' },
          ].map((f, i) => {
            const Icon = f.icon;
            return (
              <div key={i} className="rm-card rounded-2xl p-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#FCE4EC] text-[#DB2777]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mb-2 font-display text-base font-semibold text-[#1F161B]">{f.title}</h3>
                <p className="text-sm leading-relaxed text-[#6B5460]">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="mx-auto max-w-7xl border-t border-[#BE185D]/10 px-5 py-16 sm:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { step: '01', title: 'Paste any public GitHub URL', desc: `RepoMind validates limits, clones history, and parses branches and merges up to ${limits.maxRepoSizeMb} MB.` },
            { step: '02', title: 'Explore Graph & Dependencies', desc: 'Inspect commits, compare ranges, and trace module imports visually.' },
            { step: '03', title: 'Ask Grounded Questions', desc: 'Query the codebase with clickable commit and file evidence citations.' },
          ].map(item => (
            <div key={item.step} className="rounded-2xl border border-[#BE185D]/12 bg-[#FDF0F4] p-6">
              <span className="font-mono-code text-xs font-bold text-[#DB2777]">{item.step}</span>
              <h3 className="mb-1.5 mt-2 font-display text-lg font-semibold text-[#1F161B]">{item.title}</h3>
              <p className="text-sm leading-relaxed text-[#6B5460]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Technology Footer */}
      <footer id="technology" className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-[#BE185D]/10 px-5 py-12 font-mono-code text-xs text-[#6B5460] sm:px-8">
        <div className="flex items-center gap-2">
          <RepoMindLogo size={22} />
          <span>RepoMind · GitHub Repository Intelligence Platform</span>
        </div>
        <div>
          Supports public repos up to {limits.maxRepoSizeMb} MB · {limits.maxBranches} branches · {limits.maxCommitsPerBranch} commits/branch
        </div>
      </footer>
    </div>
  );
}
