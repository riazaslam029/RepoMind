import React, { useEffect, useMemo, useState } from 'react';
import { Radar, Sparkles, GitCommit, AlertTriangle, FileCode2, Boxes } from 'lucide-react';
import { api } from '../lib/api.ts';
import { Card, CardHeader, ModeBadge, NoticeBanner, Skeleton } from '../components/ui.tsx';
import type { ImpactAnalysis, RepositoryAnalysis } from '../../../shared/types.ts';

export function ImpactAnalyzerView({
  repo,
  onSelectCommit,
  onOpenFile,
  onAskImpact,
}: {
  repo: RepositoryAnalysis;
  onSelectCommit: (hash: string) => void;
  onOpenFile: (path: string) => void;
  onAskImpact: (question: string) => void;
}) {
  const allFiles = useMemo(
    () => repo.dependencies.modules.flatMap(m => m.files).sort(),
    [repo.dependencies.modules]
  );

  const [targetType, setTargetType] = useState<'module' | 'file'>('module');
  const [target, setTarget] = useState<string>(repo.dependencies.modules[0]?.id || '');
  const [impact, setImpact] = useState<ImpactAnalysis | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (targetType === 'module') {
      setTarget(repo.dependencies.modules[0]?.id || '');
    } else {
      setTarget(allFiles[0] || '');
    }
  }, [repo.id, targetType, repo.dependencies.modules, allFiles]);

  useEffect(() => {
    if (!target) return;
    let active = true;
    setLoading(true);
    api
      .getImpact(repo.id, target, targetType)
      .then(res => {
        if (active) setImpact(res);
      })
      .catch(() => {
        if (active) setImpact(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [repo.id, target, targetType]);

  // Compute radial / layered positions for the visual impact graph
  const graphLayout = useMemo(() => {
    if (!impact) return { nodes: [], edges: [] };
    const center = { x: 130, y: 200 };
    const direct = impact.nodes.filter(n => n.kind === 'direct-dependent');
    const transitive = impact.nodes.filter(n => n.kind === 'transitive-dependent');
    const cochange = impact.nodes.filter(n => n.kind === 'cochange');

    const pos = new Map<string, { x: number; y: number }>();
    const targetNode = impact.nodes.find(n => n.kind === 'target');
    if (targetNode) pos.set(targetNode.id, center);

    direct.forEach((n, i) => {
      const span = Math.max(1, direct.length - 1);
      const y = direct.length === 1 ? 180 : 60 + (i / span) * 240;
      pos.set(n.id, { x: 370, y });
    });

    transitive.forEach((n, i) => {
      const span = Math.max(1, transitive.length - 1);
      const y = transitive.length === 1 ? 160 : 50 + (i / span) * 230;
      pos.set(n.id, { x: 610, y });
    });

    cochange.forEach((n, i) => {
      const span = Math.max(1, cochange.length - 1);
      const x = cochange.length === 1 ? 370 : 120 + (i / span) * 520;
      pos.set(n.id, { x, y: 365 });
    });

    return {
      nodes: impact.nodes.map(n => ({ ...n, ...(pos.get(n.id) || center) })),
      edges: impact.edges
        .map(e => ({ ...e, src: pos.get(e.source), dst: pos.get(e.target) }))
        .filter(e => e.src && e.dst),
    };
  }, [impact]);

  return (
    <div className="space-y-5">
      <Card className="p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="mb-1 block font-mono text-[11px] uppercase text-slate-400">
                Analysis Scope
              </label>
              <div className="inline-flex rounded-xl border border-slate-800 bg-navy-950 p-1">
                <button
                  type="button"
                  onClick={() => setTargetType('module')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                    targetType === 'module'
                      ? 'bg-electric-500 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Boxes className="h-3.5 w-3.5" />
                  Module
                </button>
                <button
                  type="button"
                  onClick={() => setTargetType('file')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                    targetType === 'file'
                      ? 'bg-electric-500 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  File
                </button>
              </div>
            </div>

            <div className="min-w-[260px]">
              <label
                htmlFor="impactTargetSelect"
                className="mb-1 block font-mono text-[11px] uppercase text-slate-400"
              >
                Select {targetType === 'module' ? 'Module' : 'Source File'}
              </label>
              <select
                id="impactTargetSelect"
                value={target}
                onChange={e => setTarget(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-navy-950 px-3 py-2 font-mono text-xs text-slate-100 focus:border-electric-400 focus:outline-none"
              >
                {targetType === 'module'
                  ? repo.dependencies.modules.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({m.fileCount} files)
                      </option>
                    ))
                  : allFiles.map(f => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAskImpact(`What could be affected if I modify ${target}?`)}
            disabled={!target}
            className="inline-flex items-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/25"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Ask AI: What could be affected if I modify this?
          </button>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : impact ? (
        <>
          <NoticeBanner
            tone="warning"
            title="Confirmed Static Dependencies vs. Potential Impact"
            message={impact.disclaimer}
          />

          <div className="grid gap-5 xl:grid-cols-12">
            {/* Visual Impact Graph */}
            <Card className="xl:col-span-7">
              <CardHeader
                title={
                  <span className="flex items-center gap-2">
                    <Radar className="h-4 w-4 text-electric-400" />
                    Blast Radius Graph for {impact.target}
                  </span>
                }
                subtitle="Solid electric-blue = confirmed static dependent · Dashed purple = potential transitive · Amber = historical co-change"
                right={<ModeBadge mode={impact.mode} />}
              />
              <div className="overflow-auto bg-navy-950/90 p-3">
                <svg viewBox="0 0 760 420" className="h-[390px] w-full min-w-[600px]" role="img" aria-label="Change impact graph">
                  <defs>
                    <marker id="imp-conf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M0 1 L10 5 L0 9 z" fill="#38bdf8" />
                    </marker>
                    <marker id="imp-pot" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M0 1 L10 5 L0 9 z" fill="#a78bfa" />
                    </marker>
                    <marker id="imp-co" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                      <path d="M0 1 L10 5 L0 9 z" fill="#f59e0b" />
                    </marker>
                  </defs>

                  {graphLayout.edges.map((e, i) => {
                    const col =
                      e.confidence === 'confirmed-static'
                        ? '#38bdf8'
                        : e.confidence === 'potential-transitive'
                          ? '#a78bfa'
                          : '#f59e0b';
                    const marker =
                      e.confidence === 'confirmed-static'
                        ? 'url(#imp-conf)'
                        : e.confidence === 'potential-transitive'
                          ? 'url(#imp-pot)'
                          : 'url(#imp-co)';
                    return (
                      <line
                        key={`${e.source}-${e.target}-${i}`}
                        x1={e.src!.x}
                        y1={e.src!.y}
                        x2={e.dst!.x}
                        y2={e.dst!.y}
                        stroke={col}
                        strokeWidth={2}
                        strokeDasharray={e.confidence === 'confirmed-static' ? undefined : '5 4'}
                        markerEnd={marker}
                      />
                    );
                  })}

                  {graphLayout.nodes.map(n => {
                    const fill =
                      n.kind === 'target'
                        ? '#0ea5e9'
                        : n.kind === 'direct-dependent'
                          ? '#102a43'
                          : n.kind === 'transitive-dependent'
                            ? '#2e1a47'
                            : '#2b2109';
                    const stroke =
                      n.kind === 'target'
                        ? '#ffffff'
                        : n.kind === 'direct-dependent'
                          ? '#38bdf8'
                          : n.kind === 'transitive-dependent'
                            ? '#a78bfa'
                            : '#f59e0b';
                    const label = n.label.length > 21 ? '…' + n.label.slice(-20) : n.label;
                    return (
                      <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
                        <rect
                          x={-84}
                          y={-22}
                          width={168}
                          height={44}
                          rx={10}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={n.kind === 'target' ? 2.2 : 1.4}
                        />
                        <text
                          y={-1}
                          textAnchor="middle"
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="10"
                          fontWeight="600"
                          fill="#f8fafc"
                        >
                          {label}
                        </text>
                        <text
                          y={13}
                          textAnchor="middle"
                          fontFamily="Inter, sans-serif"
                          fontSize="9"
                          fill="#cbd5e1"
                        >
                          {n.kind === 'target'
                            ? 'Target'
                            : n.confidence === 'confirmed-static'
                              ? 'Confirmed Direct'
                              : n.confidence === 'potential-transitive'
                                ? 'Potential Transitive'
                                : 'Co-change History'}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="border-t border-slate-800 p-4 text-xs leading-relaxed text-slate-200">
                {impact.explanation}
              </div>
            </Card>

            {/* Detailed Lists */}
            <div className="space-y-4 xl:col-span-5">
              <Card className="p-4">
                <h4 className="font-mono text-xs font-semibold uppercase text-electric-400">
                  Confirmed Direct Dependents ({impact.directDependents.length})
                </h4>
                {impact.directDependents.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">No direct static dependents detected.</p>
                ) : (
                  <div className="mt-2.5 space-y-2">
                    {impact.directDependents.map(d => (
                      <div key={d.id} className="rounded-lg border border-slate-800 bg-navy-950/70 p-2.5 text-xs">
                        <div className="font-mono font-semibold text-slate-100">{d.id}</div>
                        {d.imports.length > 0 && (
                          <div className="mt-1 font-mono text-[10px] text-slate-400">
                            Imports via {d.imports[0].sourceFile}:{d.imports[0].line} ({d.imports[0].rawSpecifier})
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="p-4">
                <h4 className="font-mono text-xs font-semibold uppercase text-violet-400">
                  Potential Transitive Dependents ({impact.transitiveDependents.length})
                </h4>
                {impact.transitiveDependents.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-400">No transitive downstream modules detected.</p>
                ) : (
                  <div className="mt-2.5 space-y-1.5">
                    {impact.transitiveDependents.map(t => (
                      <div key={t.id} className="rounded-lg border border-slate-800 bg-navy-950/70 px-3 py-2 font-mono text-[11px] text-slate-200">
                        <div>{t.id}</div>
                        <div className="text-[10px] text-slate-400">Path: {t.path.join(' → ')}</div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="p-4">
                <h4 className="font-mono text-xs font-semibold uppercase text-amber-400">
                  Historical Co-Change &amp; Recent Commits
                </h4>
                {impact.cochangeFiles.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {impact.cochangeFiles.map(c => (
                      <button
                        key={c.file}
                        type="button"
                        onClick={() => onOpenFile(c.file)}
                        className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-navy-950/60 px-2.5 py-1.5 font-mono text-[11px] text-slate-300 hover:border-amber-400"
                      >
                        <span className="truncate">{c.file}</span>
                        <span className="ml-2 shrink-0 text-amber-300">
                          {c.cochangeCount}x ({c.percentage}%)
                        </span>
                      </button>
                    ))}
                  </div>
                )}
                <div className="mt-3 space-y-1.5">
                  {impact.relevantCommits.slice(0, 5).map(c => (
                    <button
                      key={c.hash}
                      type="button"
                      onClick={() => onSelectCommit(c.hash)}
                      className="flex w-full items-center gap-2 rounded-lg border border-slate-800 bg-navy-950/50 px-2.5 py-1.5 text-left font-mono text-[11px] hover:border-electric-400"
                    >
                      <GitCommit className="h-3.5 w-3.5 shrink-0 text-electric-400" />
                      <span className="text-electric-400">{c.shortHash}</span>
                      <span className="truncate text-slate-200">{c.subject}</span>
                    </button>
                  ))}
                  {impact.relevantCommits.length === 0 && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-400">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      No commits in the analyzed window modified this target.
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
