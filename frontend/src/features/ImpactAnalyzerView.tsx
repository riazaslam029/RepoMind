import React, { useEffect, useMemo, useState } from 'react';
import { ShieldAlert, GitCommit } from 'lucide-react';
import { api } from '../lib/api.ts';
import { ModeBadge, Skeleton } from '../components/ui.tsx';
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

  const graphLayout = useMemo(() => {
    if (!impact) return { nodes: [], edges: [] };
    const center = { x: 115, y: 175 };
    const direct = impact.nodes.filter(n => n.kind === 'direct-dependent');
    const transitive = impact.nodes.filter(n => n.kind === 'transitive-dependent');
    const cochange = impact.nodes.filter(n => n.kind === 'cochange');

    const pos = new Map<string, { x: number; y: number }>();
    const targetNode = impact.nodes.find(n => n.kind === 'target');
    if (targetNode) pos.set(targetNode.id, center);

    direct.forEach((n, i) => {
      const span = Math.max(1, direct.length - 1);
      const y = direct.length === 1 ? 155 : 65 + (i / span) * 195;
      pos.set(n.id, { x: 350, y });
    });

    transitive.forEach((n, i) => {
      const span = Math.max(1, transitive.length - 1);
      const y = transitive.length === 1 ? 155 : 65 + (i / span) * 195;
      pos.set(n.id, { x: 585, y });
    });

    cochange.forEach((n, i) => {
      const span = Math.max(1, cochange.length - 1);
      const x = cochange.length === 1 ? 350 : 125 + (i / span) * 510;
      pos.set(n.id, { x, y: 345 });
    });

    return {
      nodes: impact.nodes.map(n => ({ ...n, ...(pos.get(n.id) || center) })),
      edges: impact.edges
        .map(e => ({ ...e, src: pos.get(e.source), dst: pos.get(e.target) }))
        .filter(e => e.src && e.dst),
    };
  }, [impact]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-k-eyebrow mb-1 text-[11px] uppercase tracking-[0.2em] text-[#ef4a23]">
            CHANGE IMPACT ANALYZER
          </div>
          <h2 className="font-k-display text-2xl font-bold text-[#141110] sm:text-3xl">
            Before you change it, understand what it touches.
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#141110]/15 bg-[#ffffff] p-1">
            <button
              type="button"
              onClick={() => setTargetType('module')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                targetType === 'module' ? 'bg-[#141110] text-[#faf3e4]' : 'text-[#141110]/65'
              }`}
            >
              Module
            </button>
            <button
              type="button"
              onClick={() => setTargetType('file')}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                targetType === 'file' ? 'bg-[#141110] text-[#faf3e4]' : 'text-[#141110]/65'
              }`}
            >
              File
            </button>
          </div>

          <select
            value={target}
            onChange={e => setTarget(e.target.value)}
            aria-label="Select target module or file"
            className="max-w-xs rounded-xl border border-[#141110]/25 bg-[#ffffff] px-4 py-2.5 font-mono-code text-xs text-[#141110] outline-none"
          >
            {targetType === 'module'
              ? repo.dependencies.modules.map(m => (
                  <option key={m.id} value={m.id}>
                    Target: {m.name}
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

      {loading ? (
        <Skeleton className="h-80 w-full" />
      ) : impact ? (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="k-card rounded-2xl p-5 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-4 font-mono-code text-xs">
                <span className="font-semibold text-[#ef4a23]">━━ Confirmed Direct</span>
                <span className="font-semibold text-[#0284c7]">╌╌ Potential Transitive</span>
                <span className="font-semibold text-[#b45309]">○ Historical Co-Change</span>
              </div>
              <ModeBadge mode={impact.mode} />
            </div>

            <svg
              viewBox="0 0 720 400"
              className="h-88 w-full rounded-xl border border-[#141110]/15 bg-[#faf3e4]/60"
              role="img"
              aria-label="Change impact graph"
            >
              {graphLayout.edges.map((e, i) => {
                const col =
                  e.confidence === 'confirmed-static'
                    ? '#ef4a23'
                    : e.confidence === 'potential-transitive'
                      ? '#0284c7'
                      : '#b45309';
                return (
                  <path
                    key={`${e.source}-${e.target}-${i}`}
                    d={`M ${e.src!.x} ${e.src!.y} C ${(e.src!.x + e.dst!.x) / 2} ${e.src!.y}, ${(e.src!.x + e.dst!.x) / 2} ${e.dst!.y}, ${e.dst!.x} ${e.dst!.y}`}
                    fill="none"
                    stroke={col}
                    strokeWidth={e.confidence === 'confirmed-static' ? 2.4 : 1.9}
                    strokeDasharray={e.confidence === 'confirmed-static' ? undefined : '5 4'}
                  />
                );
              })}

              {graphLayout.nodes.map(n => {
                const isTarget = n.kind === 'target';
                const fill = isTarget
                  ? '#ffd46e'
                  : n.kind === 'direct-dependent'
                    ? '#ffffff'
                    : n.kind === 'transitive-dependent'
                      ? '#e0f2fe'
                      : '#faf3e4';
                const stroke = isTarget
                  ? '#141110'
                  : n.kind === 'direct-dependent'
                    ? '#ef4a23'
                    : n.kind === 'transitive-dependent'
                      ? '#0284c7'
                      : '#b45309';
                const label = n.label.length > 20 ? '…' + n.label.slice(-19) : n.label;
                return (
                  <g key={n.id} transform={`translate(${n.x}, ${n.y})`}>
                    <rect
                      x="-80"
                      y="-22"
                      width="160"
                      height="44"
                      rx="10"
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isTarget ? 2.4 : 1.6}
                      strokeDasharray={n.kind === 'transitive-dependent' ? '4 3' : undefined}
                    />
                    <text
                      y="-1"
                      textAnchor="middle"
                      fill="#141110"
                      fontSize="10.5"
                      fontWeight="700"
                      className="font-mono-code"
                    >
                      {label}
                    </text>
                    <text y="13" textAnchor="middle" fill="#5c534a" fontSize="8.5">
                      {isTarget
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

          <div className="k-card space-y-4 rounded-2xl p-5 lg:col-span-5">
            <h3 className="flex items-center gap-2 font-k-display text-lg text-[#141110]">
              <ShieldAlert className="h-4 w-4 text-[#ef4a23]" /> Impact Assessment
            </h3>
            <p className="text-sm leading-relaxed text-[#141110]/75">{impact.explanation}</p>
            <div className="rounded-xl border border-[#141110]/15 bg-[#ffd46e]/40 p-3.5 text-xs leading-relaxed text-[#141110]">
              <strong>Note:</strong> {impact.disclaimer}
            </div>

            {impact.cochangeFiles.length > 0 && (
              <div>
                <div className="mb-1.5 font-mono-code text-[11px] uppercase text-[#141110]/60">
                  Historical Co-Changes
                </div>
                <div className="space-y-1">
                  {impact.cochangeFiles.slice(0, 4).map(c => (
                    <button
                      key={c.file}
                      type="button"
                      onClick={() => onOpenFile(c.file)}
                      className="flex w-full items-center justify-between rounded-lg border border-[#141110]/12 bg-[#faf3e4]/80 px-2.5 py-1.5 font-mono-code text-[11px] text-[#141110] hover:bg-[#ffd46e]/50"
                    >
                      <span className="truncate">{c.file}</span>
                      <span className="ml-2 shrink-0 font-semibold text-[#ef4a23]">{c.percentage}%</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {impact.relevantCommits.length > 0 && (
              <div>
                <div className="mb-1.5 font-mono-code text-[11px] uppercase text-[#141110]/60">
                  Recent Commits Touching Target
                </div>
                <div className="space-y-1">
                  {impact.relevantCommits.slice(0, 4).map(c => (
                    <button
                      key={c.hash}
                      type="button"
                      onClick={() => onSelectCommit(c.hash)}
                      className="flex w-full items-center gap-2 rounded-lg border border-[#141110]/12 bg-[#faf3e4]/80 px-2.5 py-1.5 text-left font-mono-code text-[11px] hover:bg-[#ffd46e]/50"
                    >
                      <GitCommit className="h-3.5 w-3.5 shrink-0 text-[#ef4a23]" />
                      <span className="font-semibold text-[#ef4a23]">{c.shortHash}</span>
                      <span className="truncate text-[#141110]/70">{c.subject}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => onAskImpact(`What could be affected if I modify ${impact.target}?`)}
              className="w-full rounded-full bg-[#141110] py-2.5 text-xs font-semibold text-[#faf3e4] transition-colors hover:bg-[#ef4a23]"
            >
              Investigate with RepoMind AI
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
