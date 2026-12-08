import React, { useMemo, useState } from 'react';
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
        className="flex w-full items-center justify-between rounded-lg py-1 pr-3 text-left font-mono-code text-xs text-[#141110]/70 transition-colors hover:bg-[#ffd46e]/40 hover:text-[#141110]"
      >
        <span className="flex items-center gap-2 truncate">
          <FileText className="h-3.5 w-3.5 shrink-0 text-[#141110]/45" />
          <span className="truncate">{node.name}</span>
        </span>
        {node.language && node.language !== 'Other' && (
          <span className="ml-2 shrink-0 text-[10px] font-semibold text-[#ef4a23]">{node.language}</span>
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
        className="flex w-full items-center gap-1.5 rounded-lg py-1 pr-3 text-left font-mono-code text-xs font-medium text-[#141110] hover:bg-[#141110]/5"
      >
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#141110]/55" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#141110]/55" />
        )}
        {open ? (
          <FolderOpen className="h-3.5 w-3.5 shrink-0 text-[#ef4a23]" />
        ) : (
          <Folder className="h-3.5 w-3.5 shrink-0 text-[#ef4a23]" />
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
          className="flex flex-col gap-2 rounded-xl border border-[#141110]/12 bg-[#faf3e4]/70 p-3"
        >
          <div className="flex items-center justify-between border-b border-[#141110]/12 pb-1.5">
            <span className="font-mono-code text-[10px] font-semibold uppercase tracking-wider text-[#ef4a23]">
              L{layerIdx} · {layerNames[colIdx] || `Layer ${layerIdx}`}
            </span>
            <span className="font-mono-code text-[10px] text-[#141110]/55">{mods.length}</span>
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
                    ? 'border-[#141110] bg-[#ffd46e] shadow-sm'
                    : 'border-[#141110]/15 bg-[#ffffff] hover:border-[#141110]/45'
                }`}
              >
                <div className="truncate font-mono-code text-[11px] font-semibold text-[#141110]">
                  {m.name}
                </div>
                <div className="mt-1 flex items-center justify-between font-mono-code text-[10px] text-[#141110]/60">
                  <span>{m.fileCount} files</span>
                  <span className="text-[#ef4a23]">{m.dependsOn.length} deps →</span>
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
  onSelectCommit: (hash: string) => void;
  onSelectModule: (moduleId: string) => void;
  onOpenFile: (filePath: string) => void;
  onGoCommits: () => void;
  onGoDeps: () => void;
  onGoOnboarding: () => void;
  onGoAi: () => void;
}) {
  const [expandedInsightIdx, setExpandedInsightIdx] = useState<number | null>(0);

  const contributors = useMemo(() => {
    const counts = new Map<string, number>();
    repo.commits.forEach(c => counts.set(c.authorName, (counts.get(c.authorName) || 0) + 1));
    return [...counts.entries()]
      .map(([name, commits]) => ({ name, commits }))
      .sort((a, b) => b.commits - a.commits)
      .slice(0, 8);
  }, [repo.commits]);

  const groundedInsights = useMemo(() => {
    const items: Array<{
      title: string;
      detail: string;
      ref: string;
      category: string;
      severity: 'info' | 'low' | 'medium';
      action?: () => void;
    }> = [];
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
    <div className="space-y-6">
      {repo.truncation.isTruncated && (
        <NoticeBanner
          tone="warning"
          title="Partial History Analyzed (Evaluation Limits Applied)"
          message={repo.truncation.reasons.join(' ')}
        />
      )}

      {/* Repository Identity Card */}
      <div className="k-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <div className="font-k-eyebrow text-[11px] uppercase tracking-[0.2em] text-[#ef4a23]">
            Repository Intelligence Summary
          </div>
          <h1 className="mt-1 font-k-display text-2xl font-bold text-[#141110] md:text-3xl">{repo.name}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-4 font-mono-code text-xs text-[#141110]/65">
          <span className="rounded-full border border-[#141110]/15 bg-[#faf3e4] px-3 py-1">
            Language: <strong className="text-[#141110]">{repo.primaryLanguage}</strong>
          </span>
          <span className="rounded-full border border-[#141110]/15 bg-[#faf3e4] px-3 py-1">
            Analyzed: <strong className="text-[#141110]">{new Date(repo.analyzedAt).toLocaleString()}</strong>
          </span>
        </div>
      </div>

      {/* 6 Animated KPI Counters */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {[
          { label: 'Total Commits', value: repo.stats.totalCommits, icon: GitCommit, bg: '#ffd46e' },
          { label: 'Branches', value: repo.stats.totalBranches, icon: GitBranch, bg: '#8fc6e8' },
          { label: 'Contributors', value: repo.stats.totalContributors, icon: Users, bg: '#b9c48a' },
          { label: 'Files Analyzed', value: repo.stats.totalFiles, icon: FileCode, bg: '#f6a9c2' },
          { label: 'Modules', value: repo.stats.totalModules, icon: Layers, bg: '#faf3e4' },
          { label: 'Repo Size', value: `${repo.sizeMb.toFixed(1)} MB`, icon: HardDrive, bg: '#ffd46e' },
        ].map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div key={i} className="k-card rounded-2xl p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono-code text-[11px] text-[#141110]/65">{kpi.label}</span>
                <span
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[#141110]/15 text-[#141110]"
                  style={{ backgroundColor: kpi.bg }}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="font-k-display text-2xl font-bold text-[#141110]">
                <AnimatedCounter value={kpi.value} reducedMotion={reducedMotion} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Middle Row: Recent Activity + Layered Module Architecture */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="k-card rounded-2xl p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-k-display text-lg text-[#141110]">Recent Activity</h2>
            <button
              type="button"
              onClick={onGoCommits}
              className="flex items-center gap-1 font-mono-code text-xs font-semibold text-[#ef4a23] hover:underline"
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
                className="flex w-full items-start justify-between gap-3 rounded-xl border border-[#141110]/12 bg-[#faf3e4]/70 p-3 text-left transition-colors hover:border-[#141110]/30 hover:bg-[#ffd46e]/35"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-[#141110]">{c.subject}</div>
                  <div className="mt-0.5 font-mono-code text-[11px] text-[#141110]/60">
                    {c.shortHash} · {c.authorName} · {c.date.slice(0, 10)}
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-[#141110]/20 bg-[#ffffff] px-2.5 py-0.5 font-mono-code text-[10px] font-semibold text-[#ef4a23]">
                  {c.primaryBranch}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="k-card flex flex-col rounded-2xl p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-k-display text-lg text-[#141110]">Layered Module Architecture</h2>
            <button
              type="button"
              onClick={onGoDeps}
              className="flex items-center gap-1 font-mono-code text-xs font-semibold text-[#141110] hover:text-[#ef4a23] hover:underline"
            >
              Full Dependency Map <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <LayeredArchitecturePreview modules={repo.dependencies.modules} onSelectModule={onSelectModule} />
        </div>
      </div>

      {/* Bottom Row: Contribution Overview + Expandable Insights + File Tree */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="k-card rounded-2xl p-5 lg:col-span-4">
          <h2 className="mb-4 font-k-display text-lg text-[#141110]">Contribution Overview</h2>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={contributors} margin={{ top: 6, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,17,16,0.1)" />
                <XAxis dataKey="name" tick={{ fill: '#141110', fontSize: 11 }} />
                <YAxis tick={{ fill: '#141110', fontSize: 11 }} allowDecimals={false} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: '#faf3e4',
                    border: '1px solid #141110',
                    borderRadius: '10px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="commits" radius={[8, 8, 0, 0]}>
                  {contributors.map((_, idx) => (
                    <Cell key={idx} fill={['#ef4a23', '#ffd46e', '#8fc6e8', '#b9c48a'][idx % 4]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="k-card rounded-2xl p-5 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-k-display text-lg text-[#141110]">
              <Sparkles className="h-4 w-4 text-[#ef4a23]" /> Repository Insights
            </h2>
            <span className="font-mono-code text-[11px] text-[#141110]/55">Click to expand</span>
          </div>

          <div className="mb-4 space-y-2.5">
            {groundedInsights.map((ins, i) => {
              const isExpanded = expandedInsightIdx === i;
              return (
                <div
                  key={i}
                  className="overflow-hidden rounded-xl border border-[#141110]/14 bg-[#faf3e4]/80 transition-colors hover:border-[#141110]/35"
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
                            ? 'border-[#141110]/20 bg-[#ffd46e] text-[#141110]'
                            : ins.severity === 'low'
                              ? 'border-[#141110]/20 bg-[#b9c48a] text-[#141110]'
                              : 'border-[#141110]/20 bg-[#8fc6e8] text-[#141110]'
                        }`}
                      >
                        {ins.category}
                      </span>
                      <span className="truncate text-sm font-semibold text-[#141110]">{ins.title}</span>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 shrink-0 text-[#141110]/60" />
                    ) : (
                      <ChevronDown className="h-4 w-4 shrink-0 text-[#141110]/60" />
                    )}
                  </button>
                  <div
                    className="grid transition-all duration-300 ease-out"
                    style={{ gridTemplateRows: isExpanded ? '1fr' : '0fr', opacity: isExpanded ? 1 : 0 }}
                  >
                    <div className="overflow-hidden">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#141110]/10 px-3.5 pb-3.5 pt-2 text-xs leading-relaxed text-[#141110]/75">
                        <span>{ins.detail}</span>
                        {ins.action && (
                          <button
                            type="button"
                            onClick={ins.action}
                            className="rounded border border-[#141110]/20 bg-[#ffffff] px-2 py-0.5 font-mono-code text-[10px] font-semibold text-[#ef4a23] hover:bg-[#ffd46e]"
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
              className="rounded-full bg-[#141110] px-4 py-2 text-xs font-semibold text-[#faf3e4] transition-colors hover:bg-[#ef4a23]"
            >
              Start Onboarding →
            </button>
            <button
              type="button"
              onClick={onGoAi}
              className="rounded-full border border-[#141110]/20 bg-[#faf3e4] px-4 py-2 text-xs font-semibold text-[#141110] transition-colors hover:bg-[#ffd46e]"
            >
              Ask RepoMind AI
            </button>
          </div>
        </div>

        <div className="k-card rounded-2xl p-5 lg:col-span-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-k-display text-lg text-[#141110]">File Structure</h2>
            <span className="font-mono-code text-[11px] text-[#141110]/60">{repo.stats.totalFiles} files</span>
          </div>
          <div className="max-h-60 overflow-y-auto rounded-xl border border-[#141110]/12 bg-[#faf3e4]/70 p-2">
            {repo.fileTree.map(node => (
              <FileTreeItem key={node.path} node={node} onOpenFile={onOpenFile} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
