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
import type { FileTreeNode, RepositoryAnalysis } from '../../../shared/types.ts';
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

export function OverviewView({
  repo,
  reducedMotion,
  onSelectCommit,
  onSelectModule,
  onOpenFile,
  onGoCommits,
  onGoDeps,
}: {
  repo: RepositoryAnalysis;
  reducedMotion: boolean;
  onSelectCommit: (hash: string) => void;
  onSelectModule: (moduleId: string) => void;
  onOpenFile: (filePath: string) => void;
  onGoCommits: () => void;
  onGoDeps: () => void;
}) {
  const contributors = useMemo(() => {
    const counts = new Map<string, number>();
    repo.commits.forEach(c => counts.set(c.authorName, (counts.get(c.authorName) || 0) + 1));
    return [...counts.entries()]
      .map(([name, commits]) => ({ name, commits }))
      .sort((a, b) => b.commits - a.commits)
      .slice(0, 8);
  }, [repo.commits]);

  const groundedInsights = useMemo(() => {
    const items: Array<{ title: string; detail: string; action?: () => void }> = [];
    const zeroDep = repo.dependencies.modules.find(m => m.dependsOn.length === 0 && m.dependedBy.length > 0);
    if (zeroDep) {
      items.push({
        title: 'Foundational Entry Module',
        detail: `${zeroDep.name} has zero internal imports and is imported by ${zeroDep.dependedBy.length} downstream module(s).`,
        action: () => onSelectModule(zeroDep.id),
      });
    }
    const unmerged = repo.branches.filter(b => !b.isMerged && !b.isDefault);
    if (unmerged.length > 0) {
      items.push({
        title: `${unmerged.length} Unmerged Branch(es)`,
        detail: `Active work on ${unmerged.map(b => b.name).slice(0, 2).join(', ')} is not yet merged into ${repo.defaultBranch}.`,
        action: onGoCommits,
      });
    }
    const fileChurn = new Map<string, number>();
    repo.commits.forEach(c => c.files.forEach(f => fileChurn.set(f.path, (fileChurn.get(f.path) || 0) + 1)));
    const topFile = [...fileChurn.entries()].sort((a, b) => b[1] - a[1])[0];
    if (topFile) {
      items.push({
        title: 'Highest Churn File',
        detail: `${topFile[0]} was modified in ${topFile[1]} of ${repo.stats.totalCommits} analyzed commits.`,
        action: () => onOpenFile(topFile[0]),
      });
    }
    if (items.length === 0) {
      items.push({
        title: 'Repository Indexed',
        detail: `${repo.stats.totalCommits} commits and ${repo.stats.totalModules} modules analyzed from ${repo.defaultBranch}.`,
      });
    }
    return items.slice(0, 3);
  }, [repo, onSelectModule, onGoCommits, onOpenFile]);

  const maxX = Math.max(820, ...repo.dependencies.modules.map(m => m.x + 130));
  const maxY = Math.max(440, ...repo.dependencies.modules.map(m => m.y + 80));
  const modMap = useMemo(
    () => new Map(repo.dependencies.modules.map(m => [m.id, m])),
    [repo.dependencies.modules]
  );

  return (
    <div className="anim-fade-up space-y-6">
      {repo.truncation.isTruncated && (
        <NoticeBanner
          tone="warning"
          title="Partial History Analyzed (Evaluation Limits Applied)"
          message={repo.truncation.reasons.join(' ')}
        />
      )}

      {/* Metadata Bar */}
      <div className="rm-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-4 font-mono-code text-xs text-[#6B5460]">
          <span className="font-semibold text-[#1F161B]">{repo.name}</span>
          <span>
            Lang: <strong className="text-[#7C3AED]">{repo.primaryLanguage}</strong>
          </span>
          <span>
            Branch: <strong className="text-[#DB2777]">{repo.defaultBranch}</strong>
          </span>
          <span>
            Analyzed: <strong className="text-[#1F161B]">{new Date(repo.analyzedAt).toLocaleString()}</strong>
          </span>
        </div>
        <span className="rounded-md border border-[#059669]/30 bg-[#ECFDF5] px-2.5 py-1 font-mono-code text-[11px] font-medium text-[#059669]">
          Live Git + AST Data
        </span>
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
        ].map((kpi, i) => (
          <div key={i} className="rm-card rounded-2xl p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs text-[#6B5460]">{kpi.label}</span>
              <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
            </div>
            <div className="font-display text-2xl font-bold text-[#1F161B]">
              <AnimatedCounter value={kpi.value} reducedMotion={reducedMotion} />
            </div>
          </div>
        ))}
      </div>

      {/* Middle Grid: Recent Activity + Miniature Interactive Dependency Map */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rm-card rounded-2xl p-5 lg:col-span-6">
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
                className="flex w-full items-start justify-between gap-3 rounded-xl border border-[#BE185D]/10 bg-[#FFF7F9] p-3 text-left transition-colors hover:bg-[#FCE4EC]"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-[#1F161B]">{c.subject}</div>
                  <div className="mt-1 font-mono-code text-xs text-[#6B5460]">
                    <span className="font-semibold text-[#0284C7]">{c.shortHash}</span> · {c.authorName} ·{' '}
                    {c.date.slice(0, 10)}
                  </div>
                </div>
                <span className="shrink-0 rounded border border-[#BE185D]/15 bg-[#FFFFFF] px-2 py-0.5 font-mono-code text-[10px] text-[#DB2777]">
                  {c.primaryBranch}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="rm-card flex flex-col rounded-2xl p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#1F161B]">Repository Architecture</h2>
            <button
              type="button"
              onClick={onGoDeps}
              className="flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:underline"
            >
              Full Dependency Map <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="flex-1 overflow-auto rounded-xl border border-[#BE185D]/12 bg-[#FFF7F9] p-2">
            <svg viewBox={`0 0 ${maxX} ${maxY}`} className="h-64 w-full">
              {repo.dependencies.edges.map(edge => {
                const src = modMap.get(edge.source);
                const dst = modMap.get(edge.target);
                if (!src || !dst) return null;
                return (
                  <line
                    key={edge.id}
                    x1={src.x}
                    y1={src.y}
                    x2={dst.x}
                    y2={dst.y}
                    stroke={edge.kind === 'inferred' ? '#D97706' : '#7C3AED'}
                    strokeOpacity={edge.kind === 'inferred' ? 0.35 : 0.45}
                    strokeDasharray={edge.kind === 'inferred' ? '4 4' : undefined}
                    strokeWidth="2"
                  />
                );
              })}
              {repo.dependencies.modules.slice(0, 18).map(m => (
                <g
                  key={m.id}
                  className="cursor-pointer"
                  onClick={() => onSelectModule(m.id)}
                >
                  <rect
                    x={m.x - 82}
                    y={m.y - 22}
                    width="164"
                    height="44"
                    rx="10"
                    fill="#FFFFFF"
                    stroke="#DB2777"
                    strokeOpacity="0.4"
                    strokeWidth="1.5"
                  />
                  <text
                    x={m.x}
                    y={m.y + 4}
                    textAnchor="middle"
                    fill="#1F161B"
                    fontSize="10.5"
                    fontWeight="600"
                    className="font-mono-code"
                  >
                    {m.name.length > 20 ? m.name.slice(0, 20) + '…' : m.name}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Contribution Overview + AI Insights + File Tree */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rm-card rounded-2xl p-5 lg:col-span-4">
          <h2 className="mb-4 font-display text-base font-semibold text-[#1F161B]">Contribution Overview</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={contributors} layout="vertical" margin={{ left: 10, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(190,24,93,0.1)" horizontal={false} />
                <XAxis type="number" stroke="#6B5460" fontSize={11} allowDecimals={false} />
                <YAxis type="category" dataKey="name" stroke="#1F161B" fontSize={11} width={100} />
                <RechartsTooltip
                  contentStyle={{
                    background: '#FFFFFF',
                    border: '1px solid rgba(190,24,93,0.2)',
                    borderRadius: 10,
                    fontSize: 12,
                    color: '#1F161B',
                  }}
                />
                <Bar dataKey="commits" radius={[0, 6, 6, 0]}>
                  {contributors.map((_, idx) => (
                    <Cell key={idx} fill={idx === 0 ? '#DB2777' : idx === 1 ? '#7C3AED' : '#0284C7'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rm-card rounded-2xl p-5 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-[#1F161B]">
              <Sparkles className="h-4 w-4 text-[#DB2777]" /> Repository Highlights
            </h2>
            <span className="font-mono-code text-[11px] text-[#6B5460]">Real Git data</span>
          </div>
          <div className="space-y-3">
            {groundedInsights.map((ins, i) => (
              <button
                key={i}
                type="button"
                onClick={ins.action}
                className="w-full rounded-xl border border-[#BE185D]/12 bg-[#FDF0F4] p-3.5 text-left transition-colors hover:border-[#DB2777]/35"
              >
                <div className="mb-1 text-sm font-semibold text-[#1F161B]">{ins.title}</div>
                <p className="text-xs leading-relaxed text-[#6B5460]">{ins.detail}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="rm-card rounded-2xl p-5 lg:col-span-4">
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
