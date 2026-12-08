import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Search,
  Sparkles,
  FileCode2,
  ArrowUpRight,
  ArrowDownLeft,
  AlertCircle,
} from 'lucide-react';
import { api } from '../lib/api.ts';
import { Card, CardHeader, EmptyState, ModeBadge, NoticeBanner, Skeleton } from '../components/ui.tsx';
import type { ModuleNode, RepositoryAnalysis } from '../../../shared/types.ts';

export function DependencyMapView({
  repo,
  selectedModuleId,
  onSelectModule,
  onOpenFile,
  onAskAboutModule,
}: {
  repo: RepositoryAnalysis;
  selectedModuleId: string;
  onSelectModule: (moduleId: string) => void;
  onOpenFile: (path: string, line?: number) => void;
  onAskAboutModule: (moduleId: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [showInferred, setShowInferred] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  const [detail, setDetail] = useState<ModuleNode | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const modules = repo.dependencies.modules;
  const activeMod = useMemo(
    () => modules.find(m => m.id === selectedModuleId) || modules[0],
    [modules, selectedModuleId]
  );

  useEffect(() => {
    if (!activeMod) return;
    let active = true;
    setDetailLoading(true);
    api
      .getModuleDetail(repo.id, activeMod.id)
      .then(res => {
        if (active) setDetail(res);
      })
      .catch(() => {
        if (active) setDetail(activeMod);
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });
    return () => {
      active = false;
    };
  }, [repo.id, activeMod?.id]);

  const filteredSet = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;
    return new Set(
      modules
        .filter(
          m =>
            m.name.toLowerCase().includes(q) ||
            m.files.some(f => f.toLowerCase().includes(q))
        )
        .map(m => m.id)
    );
  }, [modules, search]);

  const modMap = useMemo(() => new Map(modules.map(m => [m.id, m])), [modules]);

  const upstreamSet = useMemo(() => new Set(activeMod?.dependsOn || []), [activeMod]);
  const downstreamSet = useMemo(() => new Set(activeMod?.dependedBy || []), [activeMod]);

  const maxX = Math.max(760, ...modules.map(m => m.x + 150));
  const maxY = Math.max(480, ...modules.map(m => m.y + 90));

  const visibleEdges = useMemo(
    () =>
      repo.dependencies.edges.filter(e => {
        if (!showInferred && e.kind === 'inferred') return false;
        return modMap.has(e.source) && modMap.has(e.target);
      }),
    [repo.dependencies.edges, showInferred, modMap]
  );

  if (modules.length === 0) {
    return (
      <EmptyState
        title="No modules discovered"
        description="This repository did not yield any tracked source folders."
      />
    );
  }

  return (
    <div className="space-y-4">
      {repo.dependencies.usedFolderFallback && (
        <NoticeBanner
          tone="info"
          title="Folder-Based Relationship Fallback Active"
          message="Direct cross-module import statements were sparse or unsupported for this repository's languages; inferred folder relationships are drawn as dashed edges."
        />
      )}

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Filter modules or files..."
            className="w-full rounded-xl border border-slate-800 bg-navy-900 py-2 pl-9 pr-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-electric-400 focus:outline-none"
          />
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-800 bg-navy-900 px-3 py-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={showInferred}
            onChange={e => setShowInferred(e.target.checked)}
            className="rounded border-slate-700 bg-navy-950 text-electric-500"
          />
          Show inferred folder edges
        </label>

        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-navy-900 px-3 py-2 font-mono text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1 text-electric-400">● Upstream Import</span>
          <span className="inline-flex items-center gap-1 text-violet-400">● Downstream Dependent</span>
          <span className="inline-flex items-center gap-1 text-amber-400">┄ Inferred</span>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        {/* Interactive SVG Architecture Graph */}
        <Card className="xl:col-span-7 flex flex-col">
          <CardHeader
            title={`Module Architecture (${modules.length} modules · ${visibleEdges.length} edges)`}
            subtitle={`Default branch: ${repo.dependencies.defaultBranch} · Languages: ${repo.dependencies.supportedLanguages.join(', ') || 'Folder fallback'}`}
            right={
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom(z => Math.min(2, +(z + 0.15).toFixed(2)))}
                  title="Zoom in"
                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-electric-400"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(z => Math.max(0.55, +(z - 0.15).toFixed(2)))}
                  title="Zoom out"
                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-electric-400"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  title="Reset view"
                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-electric-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            }
          />

          <div
            className="relative h-[540px] overflow-auto bg-navy-950/90 select-none cursor-grab active:cursor-grabbing"
            onMouseDown={e => {
              if ((e.target as HTMLElement).closest('.dep-node-hit')) return;
              dragRef.current = {
                active: true,
                startX: e.clientX,
                startY: e.clientY,
                origX: pan.x,
                origY: pan.y,
              };
            }}
            onMouseMove={e => {
              if (!dragRef.current.active) return;
              setPan({
                x: dragRef.current.origX + (e.clientX - dragRef.current.startX),
                y: dragRef.current.origY + (e.clientY - dragRef.current.startY),
              });
            }}
            onMouseUp={() => {
              dragRef.current.active = false;
            }}
            onMouseLeave={() => {
              dragRef.current.active = false;
            }}
          >
            <svg
              width={maxX * zoom}
              height={maxY * zoom}
              viewBox={`0 0 ${maxX} ${maxY}`}
              role="img"
              aria-label="Interactive Module Dependency Graph"
            >
              <defs>
                <marker id="arr-dim" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M0 1 L10 5 L0 9 z" fill="#475569" />
                </marker>
                <marker id="arr-up" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M0 1 L10 5 L0 9 z" fill="#38bdf8" />
                </marker>
                <marker id="arr-down" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M0 1 L10 5 L0 9 z" fill="#a78bfa" />
                </marker>
                <marker id="arr-inf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M0 1 L10 5 L0 9 z" fill="#f59e0b" />
                </marker>
              </defs>

              <g transform={`translate(${pan.x}, ${pan.y})`}>
                {visibleEdges.map(edge => {
                  const src = modMap.get(edge.source)!;
                  const dst = modMap.get(edge.target)!;
                  const isUp = activeMod && edge.source === activeMod.id;
                  const isDown = activeMod && edge.target === activeMod.id;
                  const isActive = isUp || isDown;
                  const isInferred = edge.kind === 'inferred';

                  const stroke = isInferred
                    ? '#f59e0b'
                    : isUp
                      ? '#38bdf8'
                      : isDown
                        ? '#a78bfa'
                        : '#475569';
                  const marker = isInferred
                    ? 'url(#arr-inf)'
                    : isUp
                      ? 'url(#arr-up)'
                      : isDown
                        ? 'url(#arr-down)'
                        : 'url(#arr-dim)';

                  const midX = (src.x + dst.x) / 2;
                  const midY = (src.y + dst.y) / 2 - 26;

                  return (
                    <path
                      key={edge.id}
                      d={`M ${src.x} ${src.y} Q ${midX} ${midY} ${dst.x} ${dst.y}`}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={isActive ? 2.6 : 1.4}
                      strokeDasharray={isInferred ? '4 4' : isActive ? '8 6' : undefined}
                      className={isActive && !isInferred ? 'flow-active' : undefined}
                      opacity={isActive ? 0.95 : 0.25}
                      markerEnd={marker}
                    />
                  );
                })}

                {modules.map(m => {
                  const isSel = activeMod?.id === m.id;
                  const isUp = upstreamSet.has(m.id);
                  const isDown = downstreamSet.has(m.id);
                  const matchesSearch = filteredSet ? filteredSet.has(m.id) : true;
                  const dimmed =
                    (!matchesSearch) ||
                    (activeMod && !isSel && !isUp && !isDown && (upstreamSet.size > 0 || downstreamSet.size > 0));

                  const fill = isSel
                    ? '#0ea5e9'
                    : isUp
                      ? '#102a43'
                      : isDown
                        ? '#2e1a47'
                        : '#111827';
                  const stroke = isSel
                    ? '#ffffff'
                    : isUp
                      ? '#38bdf8'
                      : isDown
                        ? '#a78bfa'
                        : '#334155';

                  const label = m.name.length > 22 ? m.name.slice(0, 22) + '…' : m.name;

                  return (
                    <g
                      key={m.id}
                      className="dep-node-hit cursor-pointer transition-opacity"
                      opacity={dimmed ? 0.28 : 1}
                      onClick={() => onSelectModule(m.id)}
                    >
                      <rect
                        x={m.x - 92}
                        y={m.y - 28}
                        width={184}
                        height={56}
                        rx={12}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={isSel ? 2.4 : 1.4}
                      />
                      <text
                        x={m.x}
                        y={m.y - 3}
                        textAnchor="middle"
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="11"
                        fontWeight="600"
                        fill={isSel ? '#ffffff' : '#f1f5f9'}
                      >
                        {label}
                      </text>
                      <text
                        x={m.x}
                        y={m.y + 14}
                        textAnchor="middle"
                        fontFamily="Inter, sans-serif"
                        fontSize="10"
                        fill={isSel ? '#e0f2fe' : '#94a3b8'}
                      >
                        {m.fileCount} files · {m.primaryLanguage}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </Card>

        {/* Right Panel: Selected Module Inspector */}
        <Card className="xl:col-span-5 p-5">
          {detailLoading && !detail ? (
            <div className="space-y-3">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-28 w-full" />
            </div>
          ) : activeMod ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-mono text-[11px] uppercase text-electric-400">Selected Module</div>
                  <h3 className="mt-0.5 font-mono text-lg font-bold text-slate-50">{activeMod.name}</h3>
                </div>
                {detail?.explanationMode && <ModeBadge mode={detail.explanationMode} />}
              </div>

              <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-3.5 text-xs leading-relaxed text-slate-200">
                {detailLoading ? 'Analyzing module files...' : detail?.aiExplanation || activeMod.responsibility}
              </div>

              <button
                type="button"
                onClick={() => onAskAboutModule(activeMod.id)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/15 px-3 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/25"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Ask RepoMind AI about {activeMod.name}
              </button>

              {/* Upstream Dependencies */}
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] uppercase text-electric-400">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  Depends On ({activeMod.dependsOn.length})
                </div>
                {activeMod.dependsOn.length === 0 ? (
                  <p className="font-mono text-xs text-slate-500">None (foundational / leaf module)</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {activeMod.dependsOn.map(dep => (
                      <button
                        key={dep}
                        type="button"
                        onClick={() => onSelectModule(dep)}
                        className="rounded-full border border-electric-500/35 bg-electric-500/10 px-3 py-1 font-mono text-[11px] text-electric-300 hover:bg-electric-500/20"
                      >
                        {dep}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Downstream Dependents */}
              <div>
                <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] uppercase text-violet-400">
                  <ArrowDownLeft className="h-3.5 w-3.5" />
                  Depended On By ({activeMod.dependedBy.length})
                </div>
                {activeMod.dependedBy.length === 0 ? (
                  <p className="font-mono text-xs text-slate-500">No internal modules import this module</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {activeMod.dependedBy.map(dep => (
                      <button
                        key={dep}
                        type="button"
                        onClick={() => onSelectModule(dep)}
                        className="rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 font-mono text-[11px] text-violet-300 hover:bg-violet-500/25"
                      >
                        {dep}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Files in Module */}
              <div>
                <div className="mb-1.5 font-mono text-[11px] uppercase text-slate-400">
                  Files Inside Module ({activeMod.fileCount})
                </div>
                <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
                  {activeMod.files.map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => onOpenFile(f)}
                      className="flex w-full items-center gap-2 rounded-lg border border-slate-800/80 bg-navy-950/60 px-2.5 py-1.5 text-left font-mono text-[11px] text-slate-300 hover:border-electric-400 hover:text-electric-300"
                    >
                      <FileCode2 className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      <span className="truncate">{f}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Important Imports */}
              {activeMod.importantImports.length > 0 && (
                <div>
                  <div className="mb-1.5 font-mono text-[11px] uppercase text-slate-400">
                    Important Import References
                  </div>
                  <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
                    {activeMod.importantImports
                      .filter(i => i.kind === 'direct')
                      .slice(0, 12)
                      .map((imp, idx) => (
                        <button
                          key={`${imp.sourceFile}-${imp.line}-${idx}`}
                          type="button"
                          onClick={() => onOpenFile(imp.sourceFile, imp.line)}
                          className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-800/70 bg-navy-950/40 px-2.5 py-1.5 text-left font-mono text-[10px] hover:border-electric-400"
                        >
                          <span className="truncate text-slate-300">
                            {imp.sourceFile}:{imp.line} → {imp.resolvedTargetFile}
                          </span>
                          <span className="shrink-0 rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-300">
                            direct
                          </span>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {activeMod.unresolvedImports.length > 0 && (
                <div className="rounded-xl border border-slate-800 bg-navy-950/40 p-3">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-slate-400">
                    <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
                    External / Unresolved Specifiers ({activeMod.unresolvedImports.length})
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {activeMod.unresolvedImports.slice(0, 10).map(spec => (
                      <span
                        key={spec}
                        className="rounded bg-slate-800/80 px-2 py-0.5 font-mono text-[10px] text-slate-400"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
