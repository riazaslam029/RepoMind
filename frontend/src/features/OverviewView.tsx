import React, { useState } from 'react';
import {
  GitCommit,
  GitBranch,
  Users,
  FileCode2,
  Boxes,
  HardDrive,
  Folder,
  FolderOpen,
  FileText,
  ChevronRight,
  ChevronDown,
  GitMerge,
} from 'lucide-react';
import type { FileTreeNode, RepositoryAnalysis } from '../../../shared/types.ts';
import { Card, CardHeader, NoticeBanner } from '../components/ui.tsx';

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
        className="flex w-full items-center justify-between rounded-lg py-1 pr-3 text-left font-mono text-xs text-slate-300 hover:bg-slate-800/60 hover:text-electric-400"
      >
        <span className="flex items-center gap-2 truncate">
          <FileText className="h-3.5 w-3.5 shrink-0 text-slate-500" />
          <span className="truncate">{node.name}</span>
        </span>
        {node.language && node.language !== 'Other' && (
          <span className="ml-2 shrink-0 text-[10px] text-slate-500">{node.language}</span>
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
        className="flex w-full items-center gap-1.5 rounded-lg py-1 pr-3 text-left font-mono text-xs font-medium text-slate-200 hover:bg-slate-800/50"
      >
        {open ? (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
        )}
        {open ? (
          <FolderOpen className="h-3.5 w-3.5 shrink-0 text-electric-400" />
        ) : (
          <Folder className="h-3.5 w-3.5 shrink-0 text-electric-400" />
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

const LANG_COLORS = ['#38bdf8', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#64748b'];

export function OverviewView({
  repo,
  onSelectCommit,
  onSelectModule,
  onOpenFile,
}: {
  repo: RepositoryAnalysis;
  onSelectCommit: (hash: string) => void;
  onSelectModule: (moduleId: string) => void;
  onOpenFile: (filePath: string) => void;
}) {
  const statsCards = [
    { label: 'Total Commits', value: repo.stats.totalCommits, sub: `${repo.stats.mergeCommits} merges`, icon: GitCommit, color: 'text-electric-400' },
    { label: 'Branches', value: repo.stats.totalBranches, sub: `Default: ${repo.defaultBranch}`, icon: GitBranch, color: 'text-violet-400' },
    { label: 'Contributors', value: repo.stats.totalContributors, sub: 'Unique authors', icon: Users, color: 'text-emerald-400' },
    { label: 'Files Analyzed', value: repo.stats.totalFiles, sub: repo.primaryLanguage, icon: FileCode2, color: 'text-sky-300' },
    { label: 'Modules Discovered', value: repo.stats.totalModules, sub: repo.dependencies.usedFolderFallback ? 'Folder fallback' : 'Import graph', icon: Boxes, color: 'text-amber-400' },
    { label: 'Repository Size', value: `${repo.sizeMb.toFixed(1)} MB`, sub: `Limit: ${repo.limits.maxRepoSizeMb} MB`, icon: HardDrive, color: 'text-slate-300' },
  ];

  const importantModules = [...repo.dependencies.modules]
    .sort((a, b) => b.dependedBy.length + b.fileCount - (a.dependedBy.length + a.fileCount))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {repo.truncation.isTruncated && (
        <NoticeBanner
          tone="warning"
          title="Partial History Analyzed (Evaluation Limits Applied)"
          message={repo.truncation.reasons.join(' ')}
        />
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        {statsCards.map(item => {
          const Icon = item.icon;
          return (
            <Card key={item.label} className="p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{item.label}</span>
                <Icon className={`h-4 w-4 ${item.color}`} />
              </div>
              <div className="mt-2 font-display text-2xl font-bold text-slate-50">{item.value}</div>
              <div className="mt-0.5 truncate font-mono text-[11px] text-slate-400">{item.sub}</div>
            </Card>
          );
        })}
      </div>

      {/* Language Breakdown + Branches */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Languages Detected" subtitle="Computed from tracked files on default branch" />
          <div className="p-5">
            {repo.languages.length === 0 ? (
              <p className="text-xs text-slate-400">No recognized source languages detected.</p>
            ) : (
              <>
                <div className="flex h-3 overflow-hidden rounded-full bg-slate-800">
                  {repo.languages.slice(0, 6).map((lang, i) => (
                    <div
                      key={lang.language}
                      style={{ width: `${Math.max(lang.percentage, 2)}%`, backgroundColor: LANG_COLORS[i % LANG_COLORS.length] }}
                      title={`${lang.language}: ${lang.percentage}%`}
                    />
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {repo.languages.slice(0, 9).map((lang, i) => (
                    <div key={lang.language} className="flex items-center justify-between rounded-lg border border-slate-800/80 bg-navy-950/60 px-3 py-2 text-xs">
                      <span className="flex items-center gap-2 truncate text-slate-200">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: LANG_COLORS[i % LANG_COLORS.length] }}
                        />
                        <span className="truncate">{lang.language}</span>
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">{lang.percentage}%</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Branches & Merge State"
            subtitle={`Analyzed ${repo.truncation.branchesAnalyzed} of ${repo.truncation.branchesTotal} branches`}
          />
          <div className="max-h-56 divide-y divide-slate-800/60 overflow-y-auto px-5 py-2">
            {repo.branches.map(b => (
              <div key={b.name} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <GitBranch className="h-3.5 w-3.5 shrink-0 text-electric-400" />
                  <span className="truncate font-mono font-medium text-slate-100">{b.name}</span>
                  {b.isDefault && (
                    <span className="rounded bg-electric-500/15 px-1.5 py-0.5 font-mono text-[10px] text-electric-400">
                      default
                    </span>
                  )}
                  {!b.isMerged && (
                    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] text-amber-300">
                      unmerged
                    </span>
                  )}
                </div>
                <span className="shrink-0 font-mono text-[11px] text-slate-400">
                  {b.commitCount} commits
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Main Grid: Recent Commits + Important Modules + File Structure */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-1">
          <CardHeader title="Recent Commits" subtitle="Click any commit to inspect in graph" />
          <div className="divide-y divide-slate-800/60 px-5 py-2">
            {repo.commits.slice(0, 7).map(c => (
              <button
                key={c.hash}
                type="button"
                onClick={() => onSelectCommit(c.hash)}
                className="flex w-full items-start justify-between gap-3 py-3 text-left transition hover:opacity-90"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-electric-400">
                      {c.shortHash}
                    </span>
                    {c.isMerge && <GitMerge className="h-3.5 w-3.5 text-violet-400" />}
                    <span className="truncate text-xs font-medium text-slate-100">{c.subject}</span>
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-slate-400">
                    {c.authorName} · {c.date.slice(0, 10)} · {c.files.length} files
                  </div>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="xl:col-span-1">
          <CardHeader title="Important Modules" subtitle="Click a module to open Dependency Map" />
          <div className="space-y-2.5 p-4">
            {importantModules.map(mod => (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectModule(mod.id)}
                className="w-full rounded-xl border border-slate-800 bg-navy-950/60 p-3 text-left transition hover:border-electric-500/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono text-xs font-semibold text-slate-100">{mod.name}</span>
                  <span className="shrink-0 font-mono text-[11px] text-slate-400">{mod.fileCount} files</span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-slate-400">{mod.responsibility}</p>
                <div className="mt-2 flex gap-3 font-mono text-[10px]">
                  <span className="text-electric-400">Imports: {mod.dependsOn.length}</span>
                  <span className="text-violet-400">Dependents: {mod.dependedBy.length}</span>
                </div>
              </button>
            ))}
          </div>
        </Card>

        <Card className="xl:col-span-1">
          <CardHeader title="Repository Structure" subtitle="Click any file to view source code" />
          <div className="max-h-[420px] overflow-y-auto p-3">
            {repo.fileTree.map(node => (
              <FileTreeItem key={node.path} node={node} onOpenFile={onOpenFile} />
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
