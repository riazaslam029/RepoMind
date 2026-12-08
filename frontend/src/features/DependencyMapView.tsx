import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, Plus, Minus, FileCode, Sparkles } from 'lucide-react';
import { api } from '../lib/api.ts';
import { EmptyState, ModeBadge, NoticeBanner, Skeleton } from '../components/ui.tsx';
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
  const [depSearch, setDepSearch] = useState('');
  const [depLayout, setDepLayout] = useState<'layered' | 'radial'>('layered');
  const [showInferred, setShowInferred] = useState(true);
  const [depZoom, setDepZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });
  const [hoveredModuleId, setHoveredModuleId] = useState<string | null>(null);
  const [detail, setDetail] = useState<ModuleNode | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const modules = repo.dependencies.modules;
  const selectedModule = useMemo(
    () => modules.find(m => m.id === selectedModuleId) || modules[0],
    [modules, selectedModuleId]
  );

  useEffect(() => {
    if (!selectedModule) return;
    let active = true;
    setDetailLoading(true);
    api
      .getModuleDetail(repo.id, selectedModule.id)
      .then(res => {
        if (active) setDetail(res);
      })
      .catch(() => {
        if (active) setDetail(selectedModule);
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });
    return () => {
      active = false;
    };
  }, [repo.id, selectedModule?.id]);

  const modMap = useMemo(() => new Map(modules.map(m => [m.id, m])), [modules]);
  const focusId = hoveredModuleId || selectedModule?.id || '';
  const focusMod = modMap.get(focusId);
  const outgoing = useMemo(() => new Set(focusMod?.dependsOn || []), [focusMod]);
  const incoming = useMemo(() => new Set(focusMod?.dependedBy || []), [focusMod]);

  const coords = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    modules.forEach((m, i) => {
      if (depLayout === 'radial') {
        const angle = (i / Math.max(1, modules.length)) * Math.PI * 2 - Math.PI / 2;
        map.set(m.id, {
          x: 440 + Math.cos(angle) * 260,
          y: 250 + Math.sin(angle) * 170,
        });
      } else {
        map.set(m.id, { x: m.x, y: m.y });
      }
    });
    return map;
  }, [modules, depLayout]);

  const maxX = Math.max(860, ...[...coords.values()].map(c => c.x + 140));
  const maxY = Math.max(480, ...[...coords.values()].map(c => c.y + 80));

  const visibleEdges = useMemo(
    () =>
      repo.dependencies.edges.filter(e => {
        if (!showInferred && e.kind === 'inferred') return false;
        return coords.has(e.source) && coords.has(e.target);
      }),
    [repo.dependencies.edges, showInferred, coords]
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
          title="Folder-Based Fallback Active"
          message="Direct cross-module import statements were sparse or unsupported for some languages; inferred folder relationships are drawn as amber dashed edges."
        />
      )}

      {/* Toolbar */}
      <div className="k-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5">
        <div className="flex min-w-[200px] max-w-sm flex-1 items-center gap-2 rounded-xl border border-[#141110]/15 bg-[#faf3e4]/80 px-3 py-2">
          <Search className="h-4 w-4 text-[#141110]/55" />
          <input
            type="text"
            value={depSearch}
            onChange={e => setDepSearch(e.target.value)}
            placeholder="Filter modules or files..."
            className="w-full bg-transparent font-mono-code text-xs text-[#141110] outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#141110]/15 bg-[#faf3e4]/80 px-3 py-2 text-xs text-[#141110]/75">
            <input
              type="checkbox"
              checked={showInferred}
              onChange={e => setShowInferred(e.target.checked)}
              className="rounded border-[#141110]/30 text-[#ef4a23]"
            />
            Show inferred edges
          </label>
          <button
            type="button"
            onClick={() => setDepLayout(l => (l === 'layered' ? 'radial' : 'layered'))}
            className="rounded-xl border border-[#141110]/15 bg-[#faf3e4]/80 px-3 py-2 text-xs font-semibold text-[#141110] hover:bg-[#ffd46e]/50"
          >
            Layout: {depLayout === 'layered' ? 'Layered' : 'Radial'}
          </button>
          <button
            type="button"
            onClick={() => setDepZoom(z => Math.max(0.65, +(z - 0.15).toFixed(2)))}
            className="rounded-lg border border-[#141110]/15 bg-[#faf3e4] p-2 text-[#141110]/75"
            title="Zoom out"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setDepZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            className="rounded-lg border border-[#141110]/15 bg-[#faf3e4] px-2.5 py-1.5 font-mono-code text-xs font-semibold text-[#141110]"
          >
            Fit
          </button>
          <button
            type="button"
            onClick={() => setDepZoom(z => Math.min(1.5, +(z + 0.15).toFixed(2)))}
            className="rounded-lg border border-[#141110]/15 bg-[#faf3e4] p-2 text-[#141110]/75"
            title="Zoom in"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="k-card overflow-hidden rounded-2xl lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#141110]/12 bg-[#faf3e4]/80 px-4 py-3 font-mono-code text-xs text-[#141110]/70">
            <span>
              {modules.length} modules · {visibleEdges.length} edges · Hover to inspect, click to lock
            </span>
            <span className="flex items-center gap-3">
              <span className="font-semibold text-[#0284c7]">● Incoming</span>
              <span className="font-semibold text-[#ef4a23]">● Outgoing</span>
            </span>
          </div>

          <div
            className="h-[520px] cursor-grab select-none overflow-auto bg-[#ffffff] active:cursor-grabbing"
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
              viewBox={`0 0 ${maxX} ${maxY}`}
              style={{ width: `${100 * depZoom}%`, height: maxY * depZoom }}
              className="block"
              role="img"
              aria-label="Interactive Module Dependency Graph"
            >
              <defs>
                <marker id="arrVL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M0 1 L10 5 L0 9 z" fill="#ef4a23" />
                </marker>
                <marker id="arrCL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M0 1 L10 5 L0 9 z" fill="#0284c7" />
                </marker>
                <marker id="arrAL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M0 1 L10 5 L0 9 z" fill="#b45309" />
                </marker>
                <marker id="arrML" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M0 1 L10 5 L0 9 z" fill="#cbd5e1" />
                </marker>
              </defs>

              <g transform={`translate(${pan.x}, ${pan.y})`}>
                {visibleEdges.map(edge => {
                  const s = coords.get(edge.source)!;
                  const d = coords.get(edge.target)!;
                  const isOut = edge.source === focusId;
                  const isIn = edge.target === focusId;
                  const isInferred = edge.kind === 'inferred';
                  const dim = !isOut && !isIn;
                  const mx = (s.x + d.x) / 2;
                  const my = (s.y + d.y) / 2 - 24;

                  return (
                    <path
                      key={edge.id}
                      d={`M ${s.x} ${s.y} Q ${mx} ${my} ${d.x} ${d.y}`}
                      fill="none"
                      stroke={isInferred ? '#b45309' : isOut ? '#ef4a23' : isIn ? '#0284c7' : '#cbd5e1'}
                      strokeWidth={dim ? 1.4 : 2.6}
                      strokeDasharray={isInferred ? '4 4' : undefined}
                      opacity={dim ? 0.35 : 1}
                      markerEnd={
                        isInferred
                          ? 'url(#arrAL)'
                          : isOut
                            ? 'url(#arrVL)'
                            : isIn
                              ? 'url(#arrCL)'
                              : 'url(#arrML)'
                      }
                    />
                  );
                })}

                {modules.map(m => {
                  const c = coords.get(m.id)!;
                  const q = depSearch.trim().toLowerCase();
                  const matchesSearch =
                    !q || m.name.toLowerCase().includes(q) || m.files.some(f => f.toLowerCase().includes(q));
                  const isFocus = m.id === focusId;
                  const isOut = outgoing.has(m.id);
                  const isIn = incoming.has(m.id);
                  const dim =
                    !matchesSearch ||
                    (!isFocus && !isOut && !isIn && (outgoing.size > 0 || incoming.size > 0));

                  return (
                    <g
                      key={m.id}
                      className="dep-node-hit cursor-pointer transition-opacity duration-200"
                      style={{ opacity: dim ? 0.34 : 1 }}
                      onMouseEnter={() => setHoveredModuleId(m.id)}
                      onMouseLeave={() => setHoveredModuleId(null)}
                      onClick={() => onSelectModule(m.id)}
                    >
                      <rect
                        x={c.x - 86}
                        y={c.y - 26}
                        width="172"
                        height="52"
                        rx="12"
                        fill={isFocus ? '#ffd46e' : isOut ? '#faf3e4' : isIn ? '#e0f2fe' : '#ffffff'}
                        stroke={
                          isFocus
                            ? '#141110'
                            : isOut
                              ? '#ef4a23'
                              : isIn
                                ? '#0284c7'
                                : 'rgba(20,17,16,0.22)'
                        }
                        strokeWidth={isFocus ? 2.4 : 1.5}
                      />
                      <text
                        x={c.x}
                        y={c.y - 2}
                        textAnchor="middle"
                        fill="#141110"
                        fontSize="11"
                        fontWeight="600"
                        className="font-mono-code"
                      >
                        {m.name.length > 20 ? m.name.slice(0, 20) + '…' : m.name}
                      </text>
                      <text x={c.x} y={c.y + 14} textAnchor="middle" fill="#5c534a" fontSize="9.5">
                        {m.fileCount} files · {m.primaryLanguage}
                      </text>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>
        </div>

        {/* Right Module Details */}
        {selectedModule && (
          <aside className="k-card space-y-4 rounded-2xl p-5 lg:col-span-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="font-k-eyebrow text-[10px] uppercase tracking-[0.2em] text-[#ef4a23]">
                  Selected Module
                </div>
                <h3 className="mt-0.5 font-mono-code text-lg font-bold text-[#141110]">{selectedModule.name}</h3>
              </div>
              {detail?.explanationMode && <ModeBadge mode={detail.explanationMode} />}
            </div>

            {detailLoading && !detail ? (
              <Skeleton className="h-20 w-full" />
            ) : (
              <p className="text-sm leading-relaxed text-[#141110]/75">
                {detail?.aiExplanation || selectedModule.responsibility}
              </p>
            )}

            <button
              type="button"
              onClick={() => onAskAboutModule(selectedModule.id)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#141110] px-4 py-2.5 text-xs font-semibold text-[#faf3e4] transition-colors hover:bg-[#ef4a23]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#ffd46e]" /> Ask RepoMind AI about {selectedModule.name}
            </button>

            <div>
              <div className="mb-1.5 font-mono-code text-[11px] text-[#141110]/60">
                OUTGOING DEPENDENCIES ({selectedModule.dependsOn.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedModule.dependsOn.length === 0 ? (
                  <span className="font-mono-code text-xs text-[#141110]/55">None (foundational)</span>
                ) : (
                  selectedModule.dependsOn.map(d => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onSelectModule(d)}
                      className="rounded-lg border border-[#141110]/20 bg-[#ffd46e]/40 px-2.5 py-1 font-mono-code text-xs font-semibold text-[#141110] hover:bg-[#ffd46e]"
                    >
                      {d}
                    </button>
                  ))
                )}
              </div>
            </div>

            <div>
              <div className="mb-1.5 font-mono-code text-[11px] text-[#141110]/60">
                INCOMING DEPENDENTS ({selectedModule.dependedBy.length})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {selectedModule.dependedBy.length === 0 ? (
                  <span className="font-mono-code text-xs text-[#141110]/55">None</span>
                ) : (
                  selectedModule.dependedBy.map(d => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onSelectModule(d)}
                      className="rounded-lg border border-[#141110]/20 bg-[#8fc6e8]/45 px-2.5 py-1 font-mono-code text-xs font-semibold text-[#141110] hover:bg-[#8fc6e8]"
                    >
                      {d}
                    </button>
                  ))
                )}
              </div>
            </div>

            <div>
              <div className="mb-1.5 font-mono-code text-[11px] text-[#141110]/60">
                FILES ({selectedModule.fileCount})
              </div>
              <div className="max-h-40 space-y-1.5 overflow-y-auto pr-1">
                {selectedModule.files.map(f => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => onOpenFile(f)}
                    className="flex w-full items-center gap-2 rounded-lg border border-[#141110]/12 bg-[#faf3e4]/70 px-3 py-2 text-left font-mono-code text-xs text-[#141110] hover:border-[#141110]/30 hover:bg-[#ffd46e]/40"
                  >
                    <FileCode className="h-3.5 w-3.5 shrink-0 text-[#ef4a23]" />
                    <span className="truncate">{f}</span>
                  </button>
                ))}
              </div>
            </div>

            {selectedModule.importantImports.some(i => i.kind === 'direct') && (
              <div>
                <div className="mb-1.5 font-mono-code text-[11px] text-[#141110]/60">
                  IMPORTANT SOURCE IMPORTS
                </div>
                <div className="max-h-32 space-y-1 overflow-y-auto pr-1">
                  {selectedModule.importantImports
                    .filter(i => i.kind === 'direct')
                    .slice(0, 10)
                    .map((imp, idx) => (
                      <button
                        key={`${imp.sourceFile}-${imp.line}-${idx}`}
                        type="button"
                        onClick={() => onOpenFile(imp.sourceFile, imp.line)}
                        className="flex w-full items-center justify-between rounded-lg border border-[#141110]/12 bg-[#faf3e4]/70 px-2.5 py-1.5 text-left font-mono-code text-[10px] text-[#141110]/70 hover:border-[#141110]/30 hover:text-[#141110]"
                      >
                        <span className="truncate">
                          {imp.sourceFile}:{imp.line} → {imp.resolvedTargetFile}
                        </span>
                      </button>
                    ))}
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
