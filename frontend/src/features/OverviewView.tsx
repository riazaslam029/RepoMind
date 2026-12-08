import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  GitCommit,
  GitBranch,
  Users,
  FileCode,
  Layers,
  HardDrive,
  ArrowRight,
  Sparkles,
  Folder,
  FolderOpen,
  FileText,
  ChevronRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { MOTION, type AnimeInstance } from '../lib/motion.ts';
import type { FileTreeNode, ModuleNode, RepositoryAnalysis } from '../../../shared/types.ts';
import { AnimatedCounter, NoticeBanner } from '../components/ui.tsx';

function FileTreeItem({
  node,
  depth = 0,
  onOpenFile,
}: {
  node: FileTreeNode;
  depth?: number;
  onOpenFile: (path: string) => void;
}) {
  const [open, setOpen] = useState(depth < 1);

  if (node.type === 'file') {
    return (
      <button
        type="button"
        onClick={() => onOpenFile(node.path)}
        style={{ paddingLeft: `${depth * 14 + 10}px` }}
        className="flex w-full items-center justify-between rounded-lg py-1 pr-3 text-left font-mono-code text-xs text-[#6B5460] hover:bg-[#FCE4EC] hover:text-[#DB2777]"
      >
        <span className="flex items-center gap-2 truncate">
          <FileText className="h-3.5 w-3.5 shrink-0 text-[#6B5460]" />
          <span className="truncate">{node.name}</span>
        </span>
        {node.language && node.language !== 'Other' && (
          <span className="ml-2 shrink-0 text-[10px] text-[#7C3AED]">{node.language}</span>
        )}
      </button>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        style={{ paddingLeft: `${depth * 14 + 6}px` }}
        className="flex w-full items-center gap-1.5 rounded-lg py-1 pr-3 text-left font-mono-code text-xs font-medium text-[#1F161B] hover:bg-[#FDF0F4]"
      >
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#6B5460]" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#6B5460]" />
        )}
        {open ? (
          <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[#DB2777]" />
        ) : (
          <Folder className="h-3.5 w-3.5 shrink-0 text-[#DB2777]" />
        )}
        <span className="truncate">{node.name}</span>
      </button>
      {open &&
        node.children?.map(child => (
          <FileTreeItem key={child.path} node={child} depth={depth + 1} onOpenFile={onOpenFile} />
        ))}
    </div>
  );
}

function LayeredArchitecturePreview({
  modules,
  onSelectModule,
}: {
  modules: ModuleNode[];
  onSelectModule: (id: string) => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const layers = useMemo(() => {
    const groups = new Map<number, ModuleNode[]>();
    modules.slice(0, 16).forEach(m => {
      const l = Math.min(3, m.dependsOn.length);
      const arr = groups.get(l) || [];
      arr.push(m);
      groups.set(l, arr);
    });
    return [...groups.entries()].sort((a, b) => a[0] - b[0]);
  }, [modules]);

  const relatedIds = useMemo(() => {
    if (!hoveredId) return null;
    const set = new Set<string>([hoveredId]);
    const hoveredMod = modules.find(m => m.id === hoveredId);
    hoveredMod?.dependsOn.forEach(d => set.add(d));
    modules.forEach(m => {
      if (m.dependsOn.includes(hoveredId)) set.add(m.id);
    });
    return set;
  }, [hoveredId, modules]);

  const layerNames = ['Foundation', 'Core Logic', 'Services', 'Interface'];

  return (
    <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2 xl:grid-cols-4">
      {layers.map(([layerIdx, mods], colIdx) => (
        <div
          key={layerIdx}
          className="flex flex-col gap-2 rounded-xl border border-[#BE185D]/12 bg-[#FFF7F9] p-3"
        >
          <div className="flex items-center justify-between border-b border-[#BE185D]/10 pb-1.5">
            <span className="font-mono-code text-[10px] font-semibold uppercase tracking-wider text-[#DB2777]">
              L{layerIdx} · {layerNames[colIdx] || `Layer ${layerIdx}`}
            </span>
            <span className="font-mono-code text-[10px] text-[#6B5460]">{mods.length}</span>
          </div>

          {mods.slice(0, 4).map(m => {
            const isDimmed = relatedIds && !relatedIds.has(m.id);
            const isHighlighted = hoveredId === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onMouseEnter={() => setHoveredId(m.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectModule(m.id)}
                style={{ opacity: isDimmed ? 0.35 : 1 }}
                className={`w-full rounded-lg border p-2.5 text-left transition-all ${
                  isHighlighted
                    ? 'border-[#DB2777] bg-[#FCE4EC] shadow-sm'
                    : 'border-[#BE185D]/15 bg-[#FFFFFF] hover:border-[#DB2777]/45'
                }`}
              >
                <div className="truncate font-mono-code text-[11px] font-semibold text-[#1F161B]">
                  {m.name}
                </div>
                <div className="mt-1 flex items-center justify-between font-mono-code text-[10px] text-[#6B5460]">
                  <span>{m.fileCount} files</span>
                  <span className="text-[#7C3AED]">{m.dependsOn.length} deps →</span>
                </div>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export function OverviewView({
  repo,
  reducedMotion,
  animeLib,
  revealKey,
  onSelectCommit,
  onSelectModule,
  onOpenFile,
  onGoCommits,
  onGoDeps,
  onGoOnboarding,
  onGoAi,
}: {
  repo: RepositoryAnalysis;
  reducedMotion: boolean;
  animeLib: AnimeInstance | null;
  revealKey: number;
  onSelectCommit: (hash: string) => void;
  onSelectModule: (moduleId: string) => void;
  onOpenFile: (filePath: string) => void;
  onGoCommits: () => void;
  onGoDeps: () => void;
  onGoOnboarding: () => void;
  onGoAi: () => void;
}) {
  const overviewRef = useRef<HTMLDivElement>(null);
  const [expandedInsightIdx, setExpandedInsightIdx] = useState<number | null>(0);

  useEffect(() => {
    if (reducedMotion || !animeLib || !overviewRef.current) return;
    const root = overviewRef.current;
    const identity = root.querySelector('.ov-identity');
    const kpis = root.querySelectorAll('.ov-kpi');
    const panels = root.querySelectorAll('.ov-panel');
    const insights = root.querySelectorAll('.ov-insight');

    animeLib.remove([identity, kpis, panels, insights]);
    const tl = animeLib.timeline({ autoplay: true });
    tl.add({
      targets: identity,
      translateY: [12, 0],
      opacity: [0, 1],
      duration: MOTION.dur.ui,
      easing: MOTION.ease.silk,
    });
    tl.add(
      {
        targets: kpis,
        translateY: [14, 0],
        opacity: [0, 1],
        duration: MOTION.dur.ui,
        delay: animeLib.stagger(45),
        easing: MOTION.ease.snap,
      },
      '-=160'
    );
    tl.add(
      {
        targets: panels,
        translateY: [16, 0],
        opacity: [0, 1],
        duration: MOTION.dur.panel,
        delay: animeLib.stagger(80),
        easing: MOTION.ease.silk,
      },
      '-=180'
    );
    tl.add(
      {
        targets: insights,
        translateY: [10, 0],
        opacity: [0, 1],
        duration: MOTION.dur.ui,
        delay: animeLib.stagger(55),
        easing: MOTION.ease.snap,
      },
      '-=240'
    );

    return () => {
      animeLib.remove([identity, kpis, panels, insights]);
    };
  }, [revealKey, repo.id, reducedMotion, animeLib]);

  const contributors = useMemo(() => {
    const counts = new Map<string, number>();
    repo.commits.forEach(c => counts.set(c.authorName, (counts.get(c.authorName) || 0) + 1));
    return [...counts.entries()]
      .map(([name, commits]) => ({ name, commits }))
      .sort((a, b) => b.commits - a.commits)
      .slice(0, 8);
  }, [repo.commits]);

  const groundedInsights = useMemo(() => {
    const items: Array<{ title: string; detail: string; ref: string; category: string; severity: 'info' | 'low' | 'medium'; action?: () => void }> = [];
    const zeroDep = repo.dependencies.modules.find(m => m.dependsOn.length === 0 && m.dependedBy.length > 0);
    if (zeroDep) {
      items.push({
        title: 'Zero-Dependency Entry Module',
        detail: `${zeroDep.name} has zero internal imports and is imported by ${zeroDep.dependedBy.length} downstream module(s).`,
        ref: zeroDep.name,
        category: 'Onboarding',
        severity: 'info',
        action: () => onSelectModule(zeroDep.id),
      });
    }
    const unmerged = repo.branches.filter(b => !b.isMerged && !b.isDefault);
    if (unmerged.length > 0) {
      items.push({
        title: `${unmerged.length} Unmerged Branch(es)`,
        detail: `Active work on ${unmerged.map(b => b.name).slice(0, 2).join(', ')} is not yet merged into ${repo.defaultBranch}.`,
        ref: unmerged[0].name,
        category: 'Ownership',
        severity: 'low',
        action: onGoCommits,
      });
    }
    const fileChurn = new Map<string, number>();
    repo.commits.forEach(c => c.files.forEach(f => fileChurn.set(f.path, (fileChurn.get(f.path) || 0) + 1)));
    const topFile = [...fileChurn.entries()].sort((a, b) => b[1] - a[1])[0];
    if (topFile) {
      items.push({
        title: 'Highest Churn File Hotspot',
        detail: `${topFile[0]} was modified in ${topFile[1]} of ${repo.stats.totalCommits} analyzed commits.`,
        ref: topFile[0],
        category: 'Hotspot',
        severity: 'medium',
        action: () => onOpenFile(topFile[0]),
      });
    }
    return items.slice(0, 3);
  }, [repo, onSelectModule, onGoCommits, onOpenFile]);

  return (
    <div ref={overviewRef} className="space-y-6">
      {repo.truncation.isTruncated && (
        <NoticeBanner
          tone="warning"
          title="Partial History Analyzed (Evaluation Limits Applied)"
          message={repo.truncation.reasons.join(' ')}
        />
      )}

      {/* Repository Identity Card */}
      <div className="ov-identity rm-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
        <div>
          <div className="font-mono-code text-xs uppercase text-[#DB2777]">
            Repository Intelligence Summary
          </div>
          <h1 className="mt-0.5 font-display text-2xl font-bold text-[#1F161B]">{repo.name}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-4 font-mono-code text-xs text-[#6B5460]">
          <span>
            Language: <strong className="text-[#1F161B]">{repo.primaryLanguage}</strong>
          </span>
          <span>
            Analyzed: <strong className="text-[#1F161B]">{new Date(repo.analyzedAt).toLocaleString()}</strong>
          </span>
        </div>
      </div>

      {/* 6 Animated KPI Counters */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Total Commits', value: repo.stats.totalCommits, icon: GitCommit, color: 'text-[#DB2777]' },
          { label: 'Branches', value: repo.stats.totalBranches, icon: GitBranch, color: 'text-[#7C3AED]' },
          { label: 'Contributors', value: repo.stats.totalContributors, icon: Users, color: 'text-[#059669]' },
          { label: 'Files Analyzed', value: repo.stats.totalFiles, icon: FileCode, color: 'text-[#0284C7]' },
          { label: 'Modules', value: repo.stats.totalModules, icon: Layers, color: 'text-[#D97706]' },
          { label: 'Repo Size', value: `${repo.sizeMb.toFixed(1)} MB`, icon: HardDrive, color: 'text-[#E11D48]' },
        ].map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div key={i} className="ov-kpi rm-card rounded-2xl p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs text-[#6B5460]">{kpi.label}</span>
                <Icon className={`h-4 w-4 ${kpi.color}`} />
              </div>
              <div className="font-display text-2xl font-bold text-[#1F161B]">
                <AnimatedCounter value={kpi.value} reducedMotion={reducedMotion} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Row: Recent Activity + Layered Module Architecture */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="ov-panel rm-card rounded-2xl p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#1F161B]">Recent Activity</h2>
            <button
              type="button"
              onClick={onGoCommits}
              className="flex items-center gap-1 text-xs font-semibold text-[#DB2777] hover:underline"
            >
              Open Commit Explorer <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-2.5">
            {repo.commits.slice(0, 5).map(c => (
              <button
                key={c.hash}
                type="button"
                onClick={() => onSelectCommit(c.hash)}
                className="flex w-full items-start justify-between gap-3 rounded-xl border border-[#BE185D]/10 bg-[#FFF7F9] p-3 text-left transition-colors hover:bg-[#FCE4EC]/70"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-[#1F161B]">{c.subject}</div>
                  <div className="mt-0.5 font-mono-code text-[11px] text-[#6B5460]">
                    {c.shortHash} · {c.authorName} · {c.date.slice(0, 10)}
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-[#BE185D]/15 bg-[#FFFFFF] px-2 py-0.5 font-mono-code text-[10px] text-[#DB2777]">
                  {c.primaryBranch}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="ov-panel rm-card flex flex-col rounded-2xl p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#1F161B]">
              Layered Module Architecture
            </h2>
            <button
              type="button"
              onClick={onGoDeps}
              className="flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:underline"
            >
              Full Dependency Map <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <LayeredArchitecturePreview
            modules={repo.dependencies.modules}
            onSelectModule={onSelectModule}
          />
        </div>
      </div>

      {/* Bottom Row: Contribution Overview + Expandable Insights + File Tree */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="ov-panel rm-card rounded-2xl p-5 lg:col-span-4">
          <h2 className="mb-4 font-display text-base font-semibold text-[#1F161B]">Contribution Overview</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={contributors} margin={{ top: 6, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(190,24,93,0.1)" />
                <XAxis dataKey="name" tick={{ fill: '#6B5460', fontSize: 11 }} />
                <YAxis tick={{ fill: '#6B5460', fontSize: 11 }} allowDecimals={false} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid rgba(190,24,93,0.2)',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="commits" radius={[8, 8, 0, 0]}>
                  {contributors.map((_, idx) => (
                    <Cell key={idx} fill={['#DB2777', '#7C3AED', '#0284C7'][idx % 3]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ov-panel rm-card rounded-2xl p-5 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[#1F161B]">
              <Sparkles className="h-4 w-4 text-[#DB2777]" /> Repository Insights
            </h2>
            <span className="font-mono-code text-[11px] text-[#6B5460]">Click to expand</span>
          </div>

          <div className="mb-4 space-y-2.5">
            {groundedInsights.map((ins, i) => {
              const isExpanded = expandedInsightIdx === i;
              return (
                <div
                  key={i}
                  className="ov-insight overflow-hidden rounded-xl border border-[#BE185D]/14 bg-[#FDF0F4] transition-colors hover:border-[#DB2777]/35"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedInsightIdx(isExpanded ? null : i)}
                    className="flex w-full items-center justify-between gap-3 p-3.5 text-left"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={`shrink-0 rounded-md border px-2 py-0.5 font-mono-code text-[10px] font-semibold ${
                          ins.severity === 'medium'
                            ? 'border-[#D97706]/30 bg-[#FFFBEB] text-[#D97706]'
                            : ins.severity === 'low'
                              ? 'border-[#059669]/30 bg-[#ECFDF5] text-[#059669]'
                              : 'border-[#0284C7]/25 bg-[#E0F2FE] text-[#0284C7]'
                        }`}
                      >
                        {ins.category}
                      </span>
                      <span className="truncate text-sm font-semibold text-[#1F161B]">{ins.title}</span>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#6B5460]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#6B5460]" />
                    )}
                  </button>
                  <div
                    className="grid transition-all duration-300 ease-out"
                    style={{ gridTemplateRows: isExpanded ? '1fr' : '0fr', opacity: isExpanded ? 1 : 0 }}
                  >
                    <div className="overflow-hidden">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#BE185D]/10 px-3.5 pb-3.5 pt-2 text-xs leading-relaxed text-[#6B5460]">
                        <span>{ins.detail}</span>
                        {ins.action && (
                          <button
                            type="button"
                            onClick={ins.action}
                            className="rounded border border-[#BE185D]/15 bg-[#FFFFFF] px-2 py-0.5 font-mono-code text-[10px] text-[#DB2777] hover:bg-[#FCE4EC]"
                          >
                            ref: {ins.ref}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onGoOnboarding}
              className="rounded-lg bg-[#DB2777] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#BE185D]"
            >
              Start Onboarding →
            </button>
            <button
              type="button"
              onClick={onGoAi}
              className="rounded-lg border border-[#BE185D]/20 bg-[#FFF7F9] px-3 py-1.5 text-xs font-semibold text-[#7C3AED] transition-colors hover:bg-[#FCE4EC]"
            >
              Ask RepoMind AI
            </button>
          </div>
        </div>

        <div className="ov-panel rm-card rounded-2xl p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#1F161B]">File Structure</h2>
            <span className="font-mono-code text-[11px] text-[#6B5460]">{repo.stats.totalFiles} files</span>
          </div>
          <div className="max-h-60 overflow-y-auto rounded-xl border border-[#BE185D]/10 bg-[#FFF7F9] p-2">
            {repo.fileTree.map(node => (
              <FileTreeItem key={node.path} node={node} onOpenFile={onOpenFile} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
