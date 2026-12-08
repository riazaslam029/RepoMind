import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  GitMerge,
  Copy,
  Check,
  Sparkles,
  FileDiff,
  ChevronDown,
  ChevronRight,
  GitCompare,
  SlidersHorizontal,
} from 'lucide-react';
import { api } from '../lib/api.ts';
import { Card, CardHeader, EmptyState, ModeBadge, NoticeBanner, Skeleton } from '../components/ui.tsx';
import type {
  CommitDetailResponse,
  CommitExplanation,
  CommitRecord,
  RangeSummary,
  RepositoryAnalysis,
} from '../../../shared/types.ts';

const LANE_COLORS = ['#38bdf8', '#8b5cf6', '#10b981', '#f59e0b', '#ec4899', '#fb7185', '#22d3ee'];

export function CommitExplorerView({
  repo,
  selectedHash,
  onSelectHash,
  onSelectModule,
  onAskAboutCommit,
}: {
  repo: RepositoryAnalysis;
  selectedHash: string;
  onSelectHash: (hash: string) => void;
  onSelectModule: (moduleId: string) => void;
  onAskAboutCommit: (hash: string) => void;
}) {
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [authorFilter, setAuthorFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [mergesOnly, setMergesOnly] = useState(false);
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  // Range mode
  const [rangeMode, setRangeMode] = useState(false);
  const [rangeFrom, setRangeFrom] = useState<string | null>(null);
  const [rangeTo, setRangeTo] = useState<string | null>(null);
  const [rangeSummary, setRangeSummary] = useState<RangeSummary | null>(null);
  const [rangeLoading, setRangeLoading] = useState(false);

  // Zoom & Pan + Large history pagination
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });
  const [visibleLimit, setVisibleLimit] = useState(80);

  // Inspector state
  const [inspectorTab, setInspectorTab] = useState<'summary' | 'explain' | 'diff'>('summary');
  const [diffDetail, setDiffDetail] = useState<CommitDetailResponse | null>(null);
  const [diffLoading, setDiffLoading] = useState(false);
  const [explanation, setExplanation] = useState<CommitExplanation | null>(null);
  const [explainLoading, setExplainLoading] = useState(false);
  const [explainError, setExplainError] = useState('');
  const [openDiffFiles, setOpenDiffFiles] = useState<Set<string>>(new Set());
  const [copiedHash, setCopiedHash] = useState(false);

  const authors = useMemo(
    () => [...new Set(repo.commits.map(c => c.authorName))].sort(),
    [repo.commits]
  );

  const filteredCommits = useMemo(() => {
    const q = search.trim().toLowerCase();
    const fromTs = dateFrom ? Math.floor(new Date(dateFrom).getTime() / 1000) : null;
    const toTs = dateTo ? Math.floor(new Date(dateTo + 'T23:59:59Z').getTime() / 1000) : null;

    return repo.commits.filter(c => {
      if (branchFilter !== 'ALL' && !c.branches.includes(branchFilter) && c.primaryBranch !== branchFilter) {
        return false;
      }
      if (authorFilter !== 'ALL' && c.authorName !== authorFilter) return false;
      if (mergesOnly && !c.isMerge) return false;
      if (fromTs && !Number.isNaN(fromTs) && c.timestamp < fromTs) return false;
      if (toTs && !Number.isNaN(toTs) && c.timestamp > toTs) return false;
      if (q) {
        const hay = `${c.hash} ${c.message} ${c.authorName} ${c.files.map(f => f.path).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [repo.commits, branchFilter, authorFilter, mergesOnly, dateFrom, dateTo, search]);

  const displayedCommits = useMemo(
    () => filteredCommits.slice(0, visibleLimit),
    [filteredCommits, visibleLimit]
  );

  const selectedCommit: CommitRecord | undefined = useMemo(
    () => repo.commits.find(c => c.hash === selectedHash) || filteredCommits[0] || repo.commits[0],
    [repo.commits, filteredCommits, selectedHash]
  );

  // Highlighted parent-child hashes for selected commit
  const connectedHashes = useMemo(() => {
    if (!selectedCommit) return new Set<string>();
    const set = new Set<string>([selectedCommit.hash, ...selectedCommit.parents]);
    repo.commits.forEach(c => {
      if (c.parents.includes(selectedCommit.hash)) set.add(c.hash);
    });
    return set;
  }, [selectedCommit, repo.commits]);

  // Fetch diff and AI explanation on commit selection
  useEffect(() => {
    if (!selectedCommit || rangeMode) return;
    let active = true;
    setDiffLoading(true);
    setOpenDiffFiles(new Set());
    api
      .getCommitDiff(repo.id, selectedCommit.hash)
      .then(res => {
        if (active) setDiffDetail(res);
      })
      .catch(() => {
        if (active) setDiffDetail(null);
      })
      .finally(() => {
        if (active) setDiffLoading(false);
      });

    setExplainLoading(true);
    setExplainError('');
    api
      .explainCommit(repo.id, selectedCommit.hash)
      .then(res => {
        if (active) setExplanation(res);
      })
      .catch(err => {
        if (active) {
          setExplanation(null);
          setExplainError(err instanceof Error ? err.message : 'Unable to generate explanation');
        }
      })
      .finally(() => {
        if (active) setExplainLoading(false);
      });

    return () => {
      active = false;
    };
  }, [repo.id, selectedCommit?.hash, rangeMode]);

  // Fetch range summary when both range endpoints selected
  useEffect(() => {
    if (!rangeMode || !rangeFrom || !rangeTo) {
      setRangeSummary(null);
      return;
    }
    let active = true;
    setRangeLoading(true);
    api
      .summarizeRange(repo.id, rangeFrom, rangeTo)
      .then(res => {
        if (active) setRangeSummary(res);
      })
      .catch(() => {
        if (active) setRangeSummary(null);
      })
      .finally(() => {
        if (active) setRangeLoading(false);
      });
    return () => {
      active = false;
    };
  }, [repo.id, rangeMode, rangeFrom, rangeTo]);

  // Build SVG DAG coordinates
  const rowH = 56;
  const topPad = 20;
  const laneGap = 24;
  const laneStart = 34;
  const maxLane = Math.max(2, ...displayedCommits.map(c => c.lane));
  const msgX = Math.max(176, laneStart + (maxLane + 1) * laneGap + 24);
  const svgWidth = Math.max(680, msgX + 490);
  const svgHeight = Math.max(260, displayedCommits.length * rowH + topPad * 2);

  const posMap = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    displayedCommits.forEach((c, idx) => {
      map.set(c.hash, {
        x: laneStart + c.lane * laneGap,
        y: topPad + idx * rowH + rowH / 2,
      });
    });
    return map;
  }, [displayedCommits]);

  const rangeSet = useMemo(() => {
    const set = new Set<string>();
    if (rangeFrom) set.add(rangeFrom);
    if (rangeTo) set.add(rangeTo);
    if (rangeFrom && rangeTo) {
      const i1 = displayedCommits.findIndex(c => c.hash === rangeFrom);
      const i2 = displayedCommits.findIndex(c => c.hash === rangeTo);
      if (i1 !== -1 && i2 !== -1) {
        for (let i = Math.min(i1, i2); i <= Math.max(i1, i2); i++) {
          set.add(displayedCommits[i].hash);
        }
      }
    }
    return set;
  }, [displayedCommits, rangeFrom, rangeTo]);

  const handleRowClick = (hash: string) => {
    if (rangeMode) {
      if (!rangeFrom || (rangeFrom && rangeTo)) {
        setRangeFrom(hash);
        setRangeTo(null);
      } else {
        setRangeTo(hash);
      }
    } else {
      onSelectHash(hash);
    }
  };

  const resetAllFilters = () => {
    setBranchFilter('ALL');
    setAuthorFilter('ALL');
    setSearch('');
    setDateFrom('');
    setDateTo('');
    setMergesOnly(false);
    setRangeMode(false);
    setRangeFrom(null);
    setRangeTo(null);
  };

  const branchTipMap = useMemo(() => {
    const map = new Map<string, string[]>();
    repo.branches.forEach(b => {
      const arr = map.get(b.tipHash) || [];
      arr.push(b.name);
      map.set(b.tipHash, arr);
    });
    return map;
  }, [repo.branches]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search commit hash, message, author, or file..."
            className="w-full rounded-xl border border-slate-800 bg-navy-900 py-2 pl-9 pr-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-electric-400 focus:outline-none"
          />
        </div>

        <select
          value={branchFilter}
          onChange={e => setBranchFilter(e.target.value)}
          aria-label="Filter by branch"
          className="rounded-xl border border-slate-800 bg-navy-900 px-3 py-2 text-xs text-slate-200 focus:border-electric-400 focus:outline-none"
        >
          <option value="ALL">All Branches ({repo.branches.length})</option>
          {repo.branches.map(b => (
            <option key={b.name} value={b.name}>
              {b.name}
              {b.isDefault ? ' (default)' : ''}
              {!b.isMerged ? ' (unmerged)' : ''}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            setRangeMode(r => !r);
            setRangeFrom(null);
            setRangeTo(null);
          }}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
            rangeMode
              ? 'border-electric-400 bg-electric-500/15 text-electric-300'
              : 'border-slate-800 bg-navy-900 text-slate-300 hover:border-slate-700'
          }`}
        >
          <GitCompare className="h-3.5 w-3.5" />
          Range Mode
        </button>

        <button
          type="button"
          onClick={() => setShowMoreFilters(s => !s)}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
            showMoreFilters
              ? 'border-violet-400 bg-violet-500/15 text-violet-300'
              : 'border-slate-800 bg-navy-900 text-slate-300 hover:border-slate-700'
          }`}
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          More Filters
        </button>
      </div>

      {showMoreFilters && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-800 bg-navy-900/90 p-3">
          <select
            value={authorFilter}
            onChange={e => setAuthorFilter(e.target.value)}
            aria-label="Filter by author"
            className="rounded-lg border border-slate-700 bg-navy-950 px-3 py-1.5 text-xs text-slate-200"
          >
            <option value="ALL">All Authors ({authors.length})</option>
            {authors.map(a => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>From:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
              className="rounded-lg border border-slate-700 bg-navy-950 px-2.5 py-1 font-mono text-xs text-slate-200"
            />
          </label>

          <label className="flex items-center gap-1.5 text-xs text-slate-400">
            <span>To:</span>
            <input
              type="date"
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
              className="rounded-lg border border-slate-700 bg-navy-950 px-2.5 py-1 font-mono text-xs text-slate-200"
            />
          </label>

          <button
            type="button"
            onClick={() => setMergesOnly(m => !m)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
              mergesOnly
                ? 'border-violet-400 bg-violet-500/20 text-violet-200'
                : 'border-slate-700 bg-navy-950 text-slate-300'
            }`}
          >
            <GitMerge className="h-3.5 w-3.5" />
            Merges Only
          </button>

          <button
            type="button"
            onClick={resetAllFilters}
            className="ml-auto rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500"
          >
            Reset All
          </button>
        </div>
      )}

      {rangeMode && (
        <NoticeBanner
          tone="info"
          title="Commit Range Summary Mode Active"
          message={
            !rangeFrom
              ? 'Click any first commit in the graph to start the range.'
              : !rangeTo
                ? `Start selected (${rangeFrom.slice(0, 7)}). Click a second commit to summarize everything changed between them.`
                : `Summarizing range between ${rangeFrom.slice(0, 7)} and ${rangeTo.slice(0, 7)}. Click any commit to pick a new range.`
          }
        />
      )}

      {/* Main Split: Interactive DAG + Inspector */}
      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-7 flex flex-col">
          <CardHeader
            title={`Commit & Branch DAG (${displayedCommits.length} of ${filteredCommits.length} shown)`}
            subtitle="Merge commits show dual-ring nodes and connect to all parent commits"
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
                  onClick={() => setZoom(z => Math.max(0.6, +(z - 0.15).toFixed(2)))}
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
                  title="Reset zoom & pan"
                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:border-electric-400"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              </div>
            }
          />

          {displayedCommits.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No matching commits"
                description="Try clearing search keywords or branch/author/date filters."
                action={
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="rounded-lg bg-electric-500 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    Reset Filters
                  </button>
                }
              />
            </div>
          ) : (
            <div
              className="relative max-h-[640px] overflow-auto bg-navy-950/80 select-none cursor-grab active:cursor-grabbing"
              onMouseDown={e => {
                if ((e.target as HTMLElement).closest('.commit-row-hit')) return;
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
                width={svgWidth * zoom}
                height={svgHeight * zoom}
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="block"
                role="img"
                aria-label="Interactive Git Commit and Branch Graph"
              >
                <g transform={`translate(${pan.x}, ${pan.y})`}>
                  {/* Row backgrounds */}
                  {displayedCommits.map((c, idx) => {
                    const isSel = !rangeMode && selectedCommit?.hash === c.hash;
                    const inRange = rangeSet.has(c.hash);
                    const isConn = !rangeMode && connectedHashes.has(c.hash);
                    return (
                      <rect
                        key={`row-${c.hash}`}
                        x={0}
                        y={topPad + idx * rowH}
                        width={svgWidth}
                        height={rowH}
                        fill={
                          isSel
                            ? 'rgba(56, 189, 248, 0.14)'
                            : inRange
                              ? 'rgba(139, 92, 246, 0.18)'
                              : isConn
                                ? 'rgba(56, 189, 248, 0.05)'
                                : 'transparent'
                        }
                        className="commit-row-hit cursor-pointer hover:fill-slate-800/40"
                        onClick={() => handleRowClick(c.hash)}
                      />
                    );
                  })}

                  {/* Parent-child bezier edges (supporting ALL merge parents) */}
                  {displayedCommits.map(c => {
                    const p = posMap.get(c.hash);
                    if (!p) return null;
                    const baseCol = LANE_COLORS[c.lane % LANE_COLORS.length];

                    return c.parents.map((pid, pIdx) => {
                      const t = posMap.get(pid);
                      if (!t) {
                        // Draw stub line down if parent is outside visible slice
                        return (
                          <line
                            key={`stub-${c.hash}-${pid}`}
                            x1={p.x}
                            y1={p.y}
                            x2={p.x}
                            y2={p.y + 24}
                            stroke={baseCol}
                            strokeWidth={1.6}
                            strokeDasharray="3 3"
                            opacity={0.45}
                            pointerEvents="none"
                          />
                        );
                      }
                      const midY = (p.y + t.y) / 2;
                      const isMergeParent = pIdx > 0;
                      const isHighlighted =
                        !rangeMode &&
                        selectedCommit &&
                        (c.hash === selectedCommit.hash || pid === selectedCommit.hash);
                      const strokeCol = isMergeParent ? '#a78bfa' : baseCol;

                      return (
                        <path
                          key={`edge-${c.hash}-${pid}`}
                          d={`M ${p.x} ${p.y} C ${p.x} ${midY}, ${t.x} ${midY}, ${t.x} ${t.y}`}
                          fill="none"
                          stroke={strokeCol}
                          strokeWidth={isHighlighted ? 3 : isMergeParent ? 2 : 2.3}
                          strokeDasharray={isMergeParent ? '5 3' : undefined}
                          opacity={isHighlighted ? 1 : 0.72}
                          pointerEvents="none"
                        />
                      );
                    });
                  })}

                  {/* Commit nodes, labels, and branch tip badges */}
                  {displayedCommits.map(c => {
                    const p = posMap.get(c.hash);
                    if (!p) return null;
                    const col = LANE_COLORS[c.lane % LANE_COLORS.length];
                    const isSel = !rangeMode && selectedCommit?.hash === c.hash;
                    const tips = branchTipMap.get(c.hash) || [];
                    const shortSubject =
                      c.subject.length > 52 ? c.subject.slice(0, 52) + '…' : c.subject;

                    return (
                      <g key={`node-${c.hash}`} pointerEvents="none">
                        {c.isMerge ? (
                          <g transform={`translate(${p.x}, ${p.y})`}>
                            <circle
                              r={isSel ? 10 : 8.5}
                              fill="#0b101b"
                              stroke={isSel ? '#ffffff' : '#a78bfa'}
                              strokeWidth={2.4}
                            />
                            <circle r={4.2} fill={col} />
                          </g>
                        ) : (
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={isSel ? 7.5 : 6}
                            fill={col}
                            stroke={isSel ? '#ffffff' : '#0b101b'}
                            strokeWidth={2}
                          />
                        )}

                        <text
                          x={msgX}
                          y={p.y - 4}
                          fontFamily="Inter, sans-serif"
                          fontSize="12"
                          fontWeight={isSel ? '700' : '500'}
                          fill={isSel ? '#f8fafc' : '#e2e8f0'}
                        >
                          {shortSubject}
                        </text>
                        <text
                          x={msgX}
                          y={p.y + 13}
                          fontFamily="JetBrains Mono, monospace"
                          fontSize="10"
                          fill="#94a3b8"
                        >
                          {c.shortHash} · {c.authorName} · {c.date.slice(0, 10)}
                          {c.isMerge ? ` · merge (${c.parents.length} parents)` : ''}
                        </text>

                        {tips.slice(0, 2).map((bName, bIdx) => {
                          const bx = svgWidth - 135 - bIdx * 118;
                          const label = bName.length > 14 ? bName.slice(0, 14) + '…' : bName;
                          return (
                            <g key={`tip-${c.hash}-${bName}`} transform={`translate(${bx}, ${p.y - 10})`}>
                              <rect
                                width={112}
                                height={20}
                                rx={10}
                                fill="rgba(56, 189, 248, 0.16)"
                                stroke={col}
                                strokeWidth={1}
                              />
                              <text
                                x={56}
                                y={13}
                                textAnchor="middle"
                                fontFamily="JetBrains Mono, monospace"
                                fontSize="9.5"
                                fontWeight="600"
                                fill="#e2e8f0"
                              >
                                {label}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    );
                  })}
                </g>
              </svg>

              {filteredCommits.length > displayedCommits.length && (
                <div className="border-t border-slate-800 bg-navy-900 p-3 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit(l => l + 80)}
                    className="rounded-lg border border-slate-700 bg-navy-950 px-4 py-1.5 font-mono text-xs text-slate-200 hover:border-electric-400"
                  >
                    Load more commits ({filteredCommits.length - displayedCommits.length} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Right Sticky Inspector: Range Summary OR Single Commit Details */}
        <Card className="xl:col-span-5 h-fit xl:sticky xl:top-20 p-5">
          {rangeMode ? (
            rangeLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : rangeSummary ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-xs text-electric-400">
                    {rangeSummary.fromHash.slice(0, 7)} .. {rangeSummary.toHash.slice(0, 7)}
                  </span>
                  <ModeBadge mode={rangeSummary.mode} model={rangeSummary.model} />
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-50">
                    {rangeSummary.commitCount} Commits · {rangeSummary.filesChanged.length} Files Changed
                  </h3>
                  <div className="mt-1 font-mono text-xs text-slate-400">
                    <span className="text-emerald-400">+{rangeSummary.totalAdditions}</span>{' '}
                    <span className="text-red-400">-{rangeSummary.totalDeletions}</span>
                  </div>
                </div>

                {!rangeSummary.analysisCoverage.complete && rangeSummary.analysisCoverage.omittedNote && (
                  <NoticeBanner
                    tone="warning"
                    title="Partial Range Summary"
                    message={rangeSummary.analysisCoverage.omittedNote}
                  />
                )}

                <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-3.5 text-xs">
                  <div className="font-mono text-[11px] font-semibold uppercase text-electric-400">
                    Feature Evolution
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-200">{rangeSummary.featureEvolution}</p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-navy-950/70 p-3.5 text-xs">
                  <div className="font-mono text-[11px] font-semibold uppercase text-violet-400">
                    Bug Fixes &amp; Maintenance
                  </div>
                  <p className="mt-1 leading-relaxed text-slate-200">{rangeSummary.bugFixSummary}</p>
                </div>

                <div>
                  <div className="mb-2 font-mono text-[11px] uppercase text-slate-400">
                    Modules Changed ({rangeSummary.moduleChanges.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {rangeSummary.moduleChanges.map(m => (
                      <button
                        key={m.moduleId}
                        type="button"
                        onClick={() => onSelectModule(m.moduleId)}
                        className="rounded-lg border border-slate-700 bg-navy-950 px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-electric-400"
                      >
                        {m.moduleId} ({m.filesChanged})
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 font-mono text-[11px] uppercase text-slate-400">
                    Files Touched ({rangeSummary.filesChanged.length})
                  </div>
                  <div className="max-h-48 space-y-1 overflow-y-auto pr-1">
                    {rangeSummary.filesChanged.map(f => (
                      <div
                        key={f.path}
                        className="flex items-center justify-between rounded-lg border border-slate-800/70 bg-navy-950/50 px-2.5 py-1.5 font-mono text-[11px]"
                      >
                        <span className="truncate text-slate-300">{f.path}</span>
                        <span className="ml-2 shrink-0">
                          <span className="text-emerald-400">+{f.additions}</span>{' '}
                          <span className="text-red-400">-{f.deletions}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <EmptyState
                icon={<GitCompare className="h-5 w-5" />}
                title="Select Two Commits"
                description="Click a start commit and an end commit in the DAG on the left to analyze feature evolution, bug fixes, and module changes across that range."
              />
            )
          ) : selectedCommit ? (
            <div>
              {/* Commit Header */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(selectedCommit.hash);
                    setCopiedHash(true);
                    setTimeout(() => setCopiedHash(false), 1500);
                  }}
                  title="Copy full commit hash"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1 font-mono text-xs font-semibold text-electric-400 hover:bg-slate-700"
                >
                  {selectedCommit.shortHash}
                  {copiedHash ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                </button>
                <span className="rounded-full border border-slate-700 bg-navy-950 px-2.5 py-0.5 font-mono text-[11px] text-slate-300">
                  {selectedCommit.primaryBranch}
                </span>
                {selectedCommit.isMerge && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-violet-500/40 bg-violet-500/15 px-2.5 py-0.5 font-mono text-[11px] text-violet-300">
                    <GitMerge className="h-3 w-3" />
                    Merge ({selectedCommit.parents.length} parents)
                  </span>
                )}
              </div>

              <h3 className="mt-3 text-base font-bold leading-snug text-slate-50">
                {selectedCommit.subject}
              </h3>
              {selectedCommit.body && (
                <p className="mt-1.5 whitespace-pre-wrap rounded-lg bg-navy-950/70 p-2.5 font-mono text-[11px] text-slate-300">
                  {selectedCommit.body}
                </p>
              )}
              <div className="mt-2 font-mono text-[11px] text-slate-400">
                {selectedCommit.authorName}
                {selectedCommit.authorEmail ? ` <${selectedCommit.authorEmail}>` : ''} · {selectedCommit.date}
              </div>
              <div className="mt-1 font-mono text-[10px] text-slate-500">
                Full hash: {selectedCommit.hash}
              </div>

              {/* Inspector Sub-tabs */}
              <div className="mt-4 flex gap-4 border-b border-slate-800">
                {[
                  { id: 'summary', label: 'Summary' },
                  { id: 'explain', label: 'AI Explanation' },
                  { id: 'diff', label: `Files & Diff (${selectedCommit.files.length})` },
                ].map(t => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setInspectorTab(t.id as 'summary' | 'explain' | 'diff')}
                    className={`border-b-2 pb-2 text-xs font-semibold transition ${
                      inspectorTab === t.id
                        ? 'border-electric-400 text-electric-400'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Sub-tab Content */}
              <div className="mt-4 space-y-4">
                {inspectorTab === 'summary' && (
                  <>
                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-800 bg-navy-950/60 p-3 font-mono text-xs">
                      <div>
                        <div className="text-[10px] text-slate-500">FILES</div>
                        <div className="font-semibold text-slate-100">{selectedCommit.files.length}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500">ADDITIONS</div>
                        <div className="font-semibold text-emerald-400">+{selectedCommit.totalAdditions}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-slate-500">DELETIONS</div>
                        <div className="font-semibold text-red-400">-{selectedCommit.totalDeletions}</div>
                      </div>
                    </div>

                    <div>
                      <div className="mb-1.5 font-mono text-[11px] uppercase text-slate-400">
                        Parent Commits ({selectedCommit.parents.length})
                      </div>
                      {selectedCommit.parents.length === 0 ? (
                        <span className="font-mono text-xs text-slate-500">Root commit (no parents)</span>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {selectedCommit.parents.map((pid, idx) => (
                            <button
                              key={pid}
                              type="button"
                              onClick={() => onSelectHash(pid)}
                              className="rounded-lg border border-slate-700 bg-navy-950 px-2.5 py-1 font-mono text-xs text-electric-400 hover:border-electric-400"
                            >
                              Parent {idx + 1}: {pid.slice(0, 7)}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <div className="mb-1.5 font-mono text-[11px] uppercase text-slate-400">
                        Branches Containing Commit
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedCommit.branches.map(b => (
                          <span
                            key={b}
                            className="rounded-full border border-slate-700 bg-navy-950 px-2.5 py-0.5 font-mono text-[11px] text-slate-300"
                          >
                            {b}
                          </span>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAskAboutCommit(selectedCommit.hash)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-500/40 bg-violet-500/15 px-4 py-2 text-xs font-semibold text-violet-200 hover:bg-violet-500/25"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Ask RepoMind AI about {selectedCommit.shortHash}
                    </button>
                  </>
                )}

                {inspectorTab === 'explain' && (
                  <>
                    {explainLoading && (
                      <div className="space-y-3">
                        <Skeleton className="h-5 w-36" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                      </div>
                    )}
                    {explainError && (
                      <NoticeBanner tone="error" title="Explanation Failed" message={explainError} />
                    )}
                    {!explainLoading && explanation && (
                      <div className="space-y-3 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] text-slate-400">Evidence-Grounded Analysis</span>
                          <ModeBadge mode={explanation.mode} model={explanation.model} />
                        </div>

                        {!explanation.analysisCoverage.complete && explanation.analysisCoverage.note && (
                          <NoticeBanner
                            tone="warning"
                            title="Partial Diff Analysis"
                            message={explanation.analysisCoverage.note}
                          />
                        )}

                        <div className="rounded-xl border border-slate-800 bg-navy-950/60 p-3">
                          <div className="font-mono text-[11px] font-semibold uppercase text-electric-400">
                            What changed?
                          </div>
                          <p className="mt-1 leading-relaxed text-slate-200">{explanation.whatChanged}</p>
                        </div>

                        <div
                          className={`rounded-xl border p-3 ${
                            explanation.whyExplicitlyStated
                              ? 'border-emerald-500/30 bg-emerald-500/5'
                              : 'border-amber-500/30 bg-amber-500/5'
                          }`}
                        >
                          <div className="font-mono text-[11px] font-semibold uppercase text-amber-300">
                            Why did it change?
                          </div>
                          <p className="mt-1 leading-relaxed text-slate-200">{explanation.whyChanged}</p>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-navy-950/60 p-3">
                          <div className="font-mono text-[11px] font-semibold uppercase text-violet-400">
                            Technical impact
                          </div>
                          <p className="mt-1 leading-relaxed text-slate-200">{explanation.technicalImpact}</p>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-navy-950/60 p-3">
                          <div className="font-mono text-[11px] font-semibold uppercase text-sky-300">
                            Potential impact on connected modules
                          </div>
                          <p className="mt-1 leading-relaxed text-slate-200">
                            {explanation.potentialImpact.summary}
                          </p>
                          {explanation.potentialImpact.affectedModules.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {explanation.potentialImpact.affectedModules.map(m => (
                                <button
                                  key={m}
                                  type="button"
                                  onClick={() => onSelectModule(m)}
                                  className="rounded border border-slate-700 bg-navy-900 px-2 py-0.5 font-mono text-[10px] text-electric-400 hover:border-electric-400"
                                >
                                  {m}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>

                        <div>
                          <div className="mb-1.5 font-mono text-[11px] uppercase text-slate-400">
                            Files Affected ({explanation.filesAffected.length})
                          </div>
                          <div className="max-h-40 space-y-1 overflow-y-auto">
                            {explanation.filesAffected.map(f => (
                              <div
                                key={f.path}
                                className="flex items-center justify-between rounded-lg border border-slate-800/70 bg-navy-950/40 px-2.5 py-1.5 font-mono text-[11px]"
                              >
                                <span className="truncate text-slate-200">{f.path}</span>
                                <span className="ml-2 shrink-0 text-[10px] text-slate-400">{f.role}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {inspectorTab === 'diff' && (
                  <div className="space-y-2">
                    {diffLoading && <Skeleton className="h-32 w-full" />}
                    {!diffLoading && diffDetail?.diffTruncated && (
                      <NoticeBanner
                        tone="warning"
                        title="Large Diff Truncated"
                        message={`Showing up to 60 files (max 12 KB/file). ${diffDetail.omittedFiles.length} file(s) omitted.`}
                      />
                    )}
                    {!diffLoading &&
                      (diffDetail?.files || []).map(f => {
                        const isOpen = openDiffFiles.has(f.path);
                        return (
                          <div key={f.path} className="overflow-hidden rounded-xl border border-slate-800 bg-navy-950">
                            <button
                              type="button"
                              onClick={() => {
                                const next = new Set(openDiffFiles);
                                if (next.has(f.path)) next.delete(f.path);
                                else next.add(f.path);
                                setOpenDiffFiles(next);
                              }}
                              className="flex w-full items-center justify-between gap-2 bg-navy-900/70 px-3 py-2 text-left font-mono text-[11px] hover:bg-slate-800/60"
                            >
                              <span className="flex items-center gap-1.5 truncate text-slate-200">
                                {isOpen ? (
                                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                ) : (
                                  <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                                )}
                                <FileDiff className="h-3.5 w-3.5 shrink-0 text-electric-400" />
                                <span className="truncate">{f.path}</span>
                              </span>
                              <span className="shrink-0">
                                <span className="text-emerald-400">+{f.additions}</span>{' '}
                                <span className="text-red-400">-{f.deletions}</span>
                              </span>
                            </button>
                            {isOpen && (
                              <pre className="max-h-72 overflow-auto border-t border-slate-800 p-3 font-mono text-[11px] leading-relaxed text-slate-300">
                                {f.diff}
                              </pre>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}
