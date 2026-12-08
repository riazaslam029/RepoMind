import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Plus,
  Minus,
  Copy,
  Sparkles,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import { api } from '../lib/api.ts';
import { DiffBlock, EmptyState, ModeBadge, NoticeBanner, Skeleton } from '../components/ui.tsx';
import type {
  CommitDetailResponse,
  CommitExplanation,
  CommitRecord,
  RangeSummary,
  RepositoryAnalysis,
} from '../../../shared/types.ts';

const LANE_COLORS = ['#DB2777', '#7C3AED', '#059669', '#0284C7', '#D97706', '#E11D48'];

export function CommitExplorerView({
  repo,
  selectedHash,
  onSelectHash,
  onSelectModule,
  onAskAboutCommit,
  onNotify,
}: {
  repo: RepositoryAnalysis;
  selectedHash: string;
  onSelectHash: (hash: string) => void;
  onSelectModule: (moduleId: string) => void;
  onAskAboutCommit: (hash: string) => void;
  onNotify: (msg: string) => void;
}) {
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [authorFilter, setAuthorFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [commitSearch, setCommitSearch] = useState('');
  const [mergesOnly, setMergesOnly] = useState(false);

  const [rangeMode, setRangeMode] = useState(false);
  const [rangeStart, setRangeStart] = useState<string | null>(null);
  const [rangeEnd, setRangeEnd] = useState<string | null>(null);
  const [rangeSummary, setRangeSummary] = useState<RangeSummary | null>(null);
  const [rangeLoading, setRangeLoading] = useState(false);

  const [dagZoom, setDagZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });
  const [visibleLimit, setVisibleLimit] = useState(80);

  const [diffDetail, setDiffDetail] = useState<CommitDetailResponse | null>(null);
  const [diffLoading, setDiffLoading] = useState(false);
  const [explanation, setExplanation] = useState<CommitExplanation | null>(null);
  const [explainLoading, setExplainLoading] = useState(false);
  const [expandedDiffs, setExpandedDiffs] = useState<Record<string, boolean>>({});

  const uniqueAuthors = useMemo(
    () => [...new Set(repo.commits.map(c => c.authorName))].sort(),
    [repo.commits]
  );
  const uniqueDates = useMemo(
    () => [...new Set(repo.commits.map(c => c.date.slice(0, 10)))],
    [repo.commits]
  );

  const filteredCommits = useMemo(() => {
    const q = commitSearch.trim().toLowerCase();
    return repo.commits.filter(c => {
      if (branchFilter !== 'ALL' && !c.branches.includes(branchFilter) && c.primaryBranch !== branchFilter) {
        return false;
      }
      if (authorFilter !== 'ALL' && c.authorName !== authorFilter) return false;
      if (dateFilter !== 'ALL' && c.date.slice(0, 10) !== dateFilter) return false;
      if (mergesOnly && !c.isMerge) return false;
      if (q) {
        const hay = `${c.hash} ${c.message} ${c.authorName} ${c.files.map(f => f.path).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [repo.commits, branchFilter, authorFilter, dateFilter, mergesOnly, commitSearch]);

  const displayedCommits = useMemo(
    () => filteredCommits.slice(0, visibleLimit),
    [filteredCommits, visibleLimit]
  );

  const selectedCommit: CommitRecord | undefined = useMemo(
    () => repo.commits.find(c => c.hash === selectedHash) || filteredCommits[0] || repo.commits[0],
    [repo.commits, filteredCommits, selectedHash]
  );

  useEffect(() => {
    if (!selectedCommit || rangeMode) return;
    let active = true;
    setDiffLoading(true);
    setExpandedDiffs({});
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
    api
      .explainCommit(repo.id, selectedCommit.hash)
      .then(res => {
        if (active) setExplanation(res);
      })
      .catch(() => {
        if (active) setExplanation(null);
      })
      .finally(() => {
        if (active) setExplainLoading(false);
      });

    return () => {
      active = false;
    };
  }, [repo.id, selectedCommit?.hash, rangeMode]);

  useEffect(() => {
    if (!rangeMode || !rangeStart || !rangeEnd) {
      setRangeSummary(null);
      return;
    }
    let active = true;
    setRangeLoading(true);
    api
      .summarizeRange(repo.id, rangeStart, rangeEnd)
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
  }, [repo.id, rangeMode, rangeStart, rangeEnd]);

  const branchTipMap = useMemo(() => {
    const map = new Map<string, string[]>();
    repo.branches.forEach(b => {
      const arr = map.get(b.tipHash) || [];
      arr.push(b.name);
      map.set(b.tipHash, arr);
    });
    return map;
  }, [repo.branches]);

  const rowH = 58;
  const topPad = 16;
  const maxLane = Math.max(2, ...displayedCommits.map(c => c.lane));
  const msgX = Math.max(165, 34 + (maxLane + 1) * 26 + 18);
  const svgWidth = Math.max(660, msgX + 495);
  const svgH = Math.max(240, displayedCommits.length * rowH + topPad * 2);

  const posMap = useMemo(() => {
    const map = new Map<string, { x: number; y: number }>();
    displayedCommits.forEach((c, idx) => {
      map.set(c.hash, { x: 28 + c.lane * 26, y: topPad + idx * rowH + rowH / 2 });
    });
    return map;
  }, [displayedCommits]);

  const relatedIds = useMemo(() => {
    const set = new Set<string>();
    if (!rangeMode && selectedCommit) {
      set.add(selectedCommit.hash);
      selectedCommit.parents.forEach(p => set.add(p));
      repo.commits.forEach(c => {
        if (c.parents.includes(selectedCommit.hash)) set.add(c.hash);
      });
    }
    return set;
  }, [rangeMode, selectedCommit, repo.commits]);

  const rangeHighlightSet = useMemo(() => {
    const set = new Set<string>();
    if (rangeStart) set.add(rangeStart);
    if (rangeEnd) set.add(rangeEnd);
    if (rangeStart && rangeEnd) {
      const i1 = displayedCommits.findIndex(c => c.hash === rangeStart);
      const i2 = displayedCommits.findIndex(c => c.hash === rangeEnd);
      if (i1 !== -1 && i2 !== -1) {
        for (let i = Math.min(i1, i2); i <= Math.max(i1, i2); i++) {
          set.add(displayedCommits[i].hash);
        }
      }
    }
    return set;
  }, [displayedCommits, rangeStart, rangeEnd]);

  return (
    <div className="anim-fade-up space-y-4">
      {/* Filter Toolbar */}
      <div className="rm-card flex flex-wrap items-center gap-2.5 rounded-2xl p-3.5">
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-[#BE185D]/15 bg-[#FFF7F9] px-3 py-2">
          <Search className="h-4 w-4 text-[#6B5460]" />
          <input
            type="text"
            value={commitSearch}
            onChange={e => setCommitSearch(e.target.value)}
            placeholder="Search hash, message, or file..."
            className="w-full bg-transparent font-mono-code text-xs text-[#1F161B] placeholder-[#6B5460]/60 outline-none"
          />
        </div>

        <select
          value={branchFilter}
          onChange={e => setBranchFilter(e.target.value)}
          aria-label="Filter by branch"
          className="rounded-xl border border-[#BE185D]/15 bg-[#FFF7F9] px-3 py-2 font-mono-code text-xs text-[#1F161B] outline-none"
        >
          <option value="ALL">All Branches ({repo.branches.length})</option>
          {repo.branches.map(b => (
            <option key={b.name} value={b.name}>
              {b.name}
              {b.isMerged ? '' : ' (unmerged)'}
            </option>
          ))}
        </select>

        <select
          value={authorFilter}
          onChange={e => setAuthorFilter(e.target.value)}
          aria-label="Filter by author"
          className="rounded-xl border border-[#BE185D]/15 bg-[#FFF7F9] px-3 py-2 font-mono-code text-xs text-[#1F161B] outline-none"
        >
          <option value="ALL">All Authors</option>
          {uniqueAuthors.map(a => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>

        <select
          value={dateFilter}
          onChange={e => setDateFilter(e.target.value)}
          aria-label="Filter by date"
          className="rounded-xl border border-[#BE185D]/15 bg-[#FFF7F9] px-3 py-2 font-mono-code text-xs text-[#1F161B] outline-none"
        >
          <option value="ALL">All Dates</option>
          {uniqueDates.map(d => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setMergesOnly(v => !v)}
          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
            mergesOnly
              ? 'border-[#DB2777] bg-[#DB2777] text-white'
              : 'border-[#BE185D]/15 bg-[#FFF7F9] text-[#6B5460]'
          }`}
        >
          Merges Only
        </button>

        <button
          type="button"
          onClick={() => {
            const next = !rangeMode;
            setRangeMode(next);
            setRangeStart(null);
            setRangeEnd(null);
            if (next) onNotify('Range Mode: click two commits to summarize changes');
          }}
          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
            rangeMode
              ? 'border-[#0284C7] bg-[#0284C7] text-white'
              : 'border-[#BE185D]/15 bg-[#FFF7F9] text-[#6B5460]'
          }`}
        >
          Range Mode
        </button>

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setDagZoom(z => Math.max(0.75, +(z - 0.15).toFixed(2)))}
            className="rounded-lg border border-[#BE185D]/15 bg-[#FFF7F9] p-2 text-[#6B5460] hover:text-[#1F161B]"
            title="Zoom out"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setDagZoom(1);
              setPan({ x: 0, y: 0 });
            }}
            className="rounded-lg border border-[#BE185D]/15 bg-[#FFF7F9] px-2 py-1.5 font-mono-code text-[11px] text-[#6B5460]"
            title="Reset zoom and pan"
          >
            {Math.round(dagZoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setDagZoom(z => Math.min(1.4, +(z + 0.15).toFixed(2)))}
            className="rounded-lg border border-[#BE185D]/15 bg-[#FFF7F9] p-2 text-[#6B5460] hover:text-[#1F161B]"
            title="Zoom in"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Split: DAG + Inspector */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="rm-card overflow-hidden rounded-2xl lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#BE185D]/12 bg-[#FDF0F4]/60 px-4 py-3 font-mono-code text-xs text-[#6B5460]">
            <span>
              {displayedCommits.length} of {filteredCommits.length} commits shown
            </span>
            <span>Merge nodes connect to all parents</span>
          </div>

          {displayedCommits.length === 0 ? (
            <div className="p-6">
              <EmptyState
                title="No matching commits"
                description="Try clearing search keywords or branch/author/date filters."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setBranchFilter('ALL');
                      setAuthorFilter('ALL');
                      setDateFilter('ALL');
                      setCommitSearch('');
                      setMergesOnly(false);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#DB2777] px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset Filters
                  </button>
                }
              />
            </div>
          ) : (
            <div
              className="max-h-[640px] cursor-grab select-none overflow-auto bg-[#FFFFFF] p-2 active:cursor-grabbing"
              style={{
                backgroundImage: 'radial-gradient(rgba(219,39,119,0.12) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
              onMouseDown={e => {
                if ((e.target as HTMLElement).closest('.dag-commit-hit')) return;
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
                viewBox={`0 0 ${svgWidth} ${svgH}`}
                style={{ width: `${100 * dagZoom}%`, minWidth: 560, height: svgH * dagZoom }}
                className="block"
                role="img"
                aria-label="Interactive Git Commit and Branch Graph"
              >
                <g transform={`translate(${pan.x}, ${pan.y})`}>
                  {displayedCommits.map((c, idx) => {
                    const p = posMap.get(c.hash)!;
                    const col = LANE_COLORS[c.lane % LANE_COLORS.length];
                    const isSel = !rangeMode && selectedCommit?.hash === c.hash;
                    const isRangeSel = rangeMode && rangeHighlightSet.has(c.hash);
                    const dimmed = !rangeMode && selectedCommit && !relatedIds.has(c.hash);
                    const tips = branchTipMap.get(c.hash) || [];

                    return (
                      <g
                        key={c.hash}
                        className="dag-commit-hit cursor-pointer transition-opacity duration-200"
                        style={{ opacity: dimmed ? 0.38 : 1 }}
                        onClick={() => {
                          if (rangeMode) {
                            if (!rangeStart || (rangeStart && rangeEnd)) {
                              setRangeStart(c.hash);
                              setRangeEnd(null);
                            } else {
                              setRangeEnd(c.hash);
                            }
                          } else {
                            onSelectHash(c.hash);
                          }
                        }}
                      >
                        <rect
                          x="0"
                          y={topPad + idx * rowH}
                          width={svgWidth}
                          height={rowH}
                          rx="8"
                          fill={isSel ? '#FCE4EC' : isRangeSel ? '#E0F2FE' : 'transparent'}
                        />

                        {c.parents.map((pid, pIdx) => {
                          const t = posMap.get(pid);
                          if (!t) return null;
                          const edgeCol = pIdx > 0 ? '#7C3AED' : col;
                          const midY = (p.y + t.y) / 2;
                          return (
                            <path
                              key={`${c.hash}-${pid}`}
                              d={`M ${p.x} ${p.y} C ${p.x} ${midY}, ${t.x} ${midY}, ${t.x} ${t.y}`}
                              fill="none"
                              stroke={edgeCol}
                              strokeWidth={isSel ? 3 : 2.3}
                              strokeDasharray={pIdx > 0 ? '5 3' : undefined}
                            />
                          );
                        })}

                        {c.isMerge ? (
                          <g transform={`translate(${p.x}, ${p.y})`}>
                            <circle r={isSel ? 10 : 8} fill="#FFFFFF" stroke={col} strokeWidth="2.6" />
                            <circle r="4" fill={col} />
                          </g>
                        ) : (
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r={isSel ? 8.5 : 6}
                            fill={col}
                            stroke="#FFFFFF"
                            strokeWidth="2"
                          />
                        )}

                        <text x={msgX} y={p.y - 4} fill="#1F161B" fontSize="12.5" fontWeight="600">
                          {c.subject.length > 48 ? c.subject.slice(0, 48) + '…' : c.subject}
                        </text>
                        <text x={msgX} y={p.y + 13} fill="#6B5460" fontSize="10.5" className="font-mono-code">
                          {c.shortHash} · {c.authorName} · {c.date.slice(0, 10)}
                          {c.isMerge ? ` · merge (${c.parents.length} parents)` : ''}
                        </text>

                        {tips.slice(0, 2).map((bName, bIdx) => (
                          <g key={`${c.hash}-${bName}`} transform={`translate(${svgWidth - 132 - bIdx * 124}, ${p.y - 10})`}>
                            <rect width="118" height="20" rx="6" fill="#FFFFFF" stroke={col} strokeWidth="1.2" />
                            <text
                              x="59"
                              y="13.5"
                              textAnchor="middle"
                              fill={col}
                              fontSize="9.5"
                              fontWeight="600"
                              className="font-mono-code"
                            >
                              {bName.slice(0, 16)}
                            </text>
                          </g>
                        ))}
                      </g>
                    );
                  })}
                </g>
              </svg>

              {filteredCommits.length > displayedCommits.length && (
                <div className="border-t border-[#BE185D]/12 bg-[#FDF0F4]/60 p-3 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit(l => l + 80)}
                    className="rounded-lg border border-[#BE185D]/20 bg-[#FFFFFF] px-4 py-1.5 font-mono-code text-xs font-semibold text-[#DB2777] hover:bg-[#FCE4EC]"
                  >
                    Load more commits ({filteredCommits.length - displayedCommits.length} remaining)
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Sticky Commit Inspector */}
        <aside className="rm-card anim-slide-right sticky top-20 rounded-2xl p-5 lg:col-span-5">
          {rangeMode ? (
            rangeLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : rangeSummary ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded bg-[#E0F2FE] px-2.5 py-1 font-mono-code text-xs font-semibold text-[#0284C7]">
                    Range Summary ({rangeSummary.commitCount} commits)
                  </span>
                  <ModeBadge mode={rangeSummary.mode} model={rangeSummary.model} />
                </div>
                <div className="font-mono-code text-xs text-[#6B5460]">
                  {rangeSummary.fromHash.slice(0, 7)} .. {rangeSummary.toHash.slice(0, 7)} ·{' '}
                  <span className="text-[#059669]">+{rangeSummary.totalAdditions}</span>{' '}
                  <span className="text-[#E11D48]">-{rangeSummary.totalDeletions}</span>
                </div>
                {!rangeSummary.analysisCoverage.complete && rangeSummary.analysisCoverage.omittedNote && (
                  <NoticeBanner
                    tone="warning"
                    title="Partial Range Summary"
                    message={rangeSummary.analysisCoverage.omittedNote}
                  />
                )}
                <div className="space-y-2 rounded-xl border border-[#BE185D]/12 bg-[#FDF0F4] p-3.5 text-xs">
                  <p>
                    <strong className="text-[#DB2777]">Feature Evolution:</strong>{' '}
                    <span className="text-[#1F161B]">{rangeSummary.featureEvolution}</span>
                  </p>
                  <p>
                    <strong className="text-[#7C3AED]">Bug Fixes:</strong>{' '}
                    <span className="text-[#1F161B]">{rangeSummary.bugFixSummary}</span>
                  </p>
                </div>
                <div>
                  <div className="mb-1.5 font-mono-code text-[11px] uppercase text-[#6B5460]">
                    Modules Changed ({rangeSummary.moduleChanges.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {rangeSummary.moduleChanges.map(m => (
                      <button
                        key={m.moduleId}
                        type="button"
                        onClick={() => onSelectModule(m.moduleId)}
                        className="rounded-lg border border-[#BE185D]/15 bg-[#FFF7F9] px-2.5 py-1 font-mono-code text-[11px] text-[#1F161B] hover:bg-[#FCE4EC]"
                      >
                        {m.moduleId} ({m.filesChanged})
                      </button>
                    ))}
                  </div>
                </div>
                <div className="max-h-48 space-y-1.5 overflow-y-auto">
                  {rangeSummary.filesChanged.map(f => (
                    <div
                      key={f.path}
                      className="flex items-center justify-between rounded-lg border border-[#BE185D]/12 bg-[#FFF7F9] px-2.5 py-1.5 font-mono-code text-[11px]"
                    >
                      <span className="truncate text-[#1F161B]">{f.path}</span>
                      <span className="ml-2 shrink-0">
                        <span className="text-[#059669]">+{f.additions}</span>{' '}
                        <span className="text-[#E11D48]">-{f.deletions}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <EmptyState
                title="Range Mode Active"
                description="Click two commits in the graph on the left to summarize feature evolution, bug fixes, and files changed between them."
              />
            )
          ) : selectedCommit ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(selectedCommit.hash).catch(() => {});
                    onNotify(`Full hash copied: ${selectedCommit.shortHash}`);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#DB2777]/30 bg-[#FCE4EC] px-2.5 py-1 font-mono-code text-xs font-semibold text-[#DB2777] hover:bg-[#FBCFE8]"
                >
                  {selectedCommit.shortHash} <Copy className="h-3 w-3" />
                </button>
                <span className="rounded-md border border-[#0284C7]/25 bg-[#E0F2FE] px-2.5 py-1 font-mono-code text-xs text-[#0284C7]">
                  {selectedCommit.primaryBranch}
                </span>
                {selectedCommit.isMerge && (
                  <span className="rounded-md border border-[#7C3AED]/25 bg-[#EDE9FE] px-2.5 py-1 font-mono-code text-xs text-[#7C3AED]">
                    Merge ({selectedCommit.parents.length} parents)
                  </span>
                )}
              </div>

              <div>
                <h3 className="mb-1 font-display text-base font-bold leading-snug text-[#1F161B]">
                  {selectedCommit.subject}
                </h3>
                {selectedCommit.body && (
                  <p className="mb-1.5 whitespace-pre-wrap rounded-lg bg-[#FFF7F9] p-2 font-mono-code text-[11px] text-[#6B5460]">
                    {selectedCommit.body}
                  </p>
                )}
                <p className="font-mono-code text-xs text-[#6B5460]">
                  {selectedCommit.authorName}
                  {selectedCommit.authorEmail ? ` <${selectedCommit.authorEmail}>` : ''} · {selectedCommit.date}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-[#6B5460]">Parents:</span>
                {selectedCommit.parents.length === 0 ? (
                  <span className="font-mono-code text-xs text-[#6B5460]">Root commit</span>
                ) : (
                  selectedCommit.parents.map((pid, idx) => (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => onSelectHash(pid)}
                      className="rounded border border-[#BE185D]/20 bg-[#FFF7F9] px-2 py-1 font-mono-code text-[11px] text-[#1F161B] hover:bg-[#FCE4EC]"
                    >
                      P{idx + 1}: {pid.slice(0, 7)}
                    </button>
                  ))
                )}
              </div>

              {/* Grounded Change Explanation */}
              <div className="space-y-2.5 rounded-xl border border-[#DB2777]/20 bg-[#FDF0F4] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-mono-code text-xs font-semibold text-[#DB2777]">
                    <Sparkles className="h-3.5 w-3.5" /> Grounded Change Explanation
                  </div>
                  {explanation && <ModeBadge mode={explanation.mode} model={explanation.model} />}
                </div>
                {explainLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                ) : explanation ? (
                  <div className="space-y-2 text-xs">
                    <p>
                      <strong className="text-[#1F161B]">What changed:</strong>{' '}
                      <span className="text-[#6B5460]">{explanation.whatChanged}</span>
                    </p>
                    <p>
                      <strong className="text-[#1F161B]">Technical impact:</strong>{' '}
                      <span className="text-[#6B5460]">{explanation.technicalImpact}</span>
                    </p>
                    <p>
                      <strong className="text-[#1F161B]">Potential impact:</strong>{' '}
                      <span className="text-[#6B5460]">{explanation.potentialImpact.summary}</span>
                    </p>
                    <div className="rounded-lg border-l-2 border-[#0284C7] bg-[#FFFFFF] p-2.5 text-[#6B5460]">
                      <strong className="text-[#1F161B]">Why:</strong> {explanation.whyChanged}
                    </div>
                    {!explanation.analysisCoverage.complete && explanation.analysisCoverage.note && (
                      <div className="rounded-lg border border-[#D97706]/30 bg-[#FFFBEB] p-2 font-mono-code text-[11px] text-[#D97706]">
                        ⚠ {explanation.analysisCoverage.note}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => onAskAboutCommit(selectedCommit.hash)}
                className="w-full rounded-xl border border-[#DB2777]/30 bg-[#FCE4EC] px-3 py-2 text-xs font-semibold text-[#DB2777] hover:bg-[#FBCFE8]"
              >
                Ask RepoMind AI about {selectedCommit.shortHash}
              </button>

              {/* Changed Files & Unified Diff */}
              <div>
                <div className="mb-2 font-mono-code text-xs text-[#6B5460]">
                  CHANGED FILES ({selectedCommit.files.length}) ·{' '}
                  <span className="text-[#059669]">+{selectedCommit.totalAdditions}</span>{' '}
                  <span className="text-[#E11D48]">-{selectedCommit.totalDeletions}</span>
                </div>
                {diffLoading ? (
                  <Skeleton className="h-24 w-full" />
                ) : (
                  <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                    {(diffDetail?.files || []).map(f => {
                      const key = `${selectedCommit.hash}-${f.path}`;
                      const open = !!expandedDiffs[key];
                      return (
                        <div key={f.path} className="overflow-hidden rounded-xl border border-[#BE185D]/15 bg-[#FFFFFF]">
                          <button
                            type="button"
                            onClick={() => setExpandedDiffs(prev => ({ ...prev, [key]: !prev[key] }))}
                            className="flex w-full items-center justify-between px-3 py-2 font-mono-code text-xs hover:bg-[#FFF7F9]"
                          >
                            <span className="truncate text-[#1F161B]">{f.path}</span>
                            <span className="ml-2 flex shrink-0 items-center gap-2">
                              <span className="font-semibold text-[#059669]">+{f.additions}</span>
                              <span className="font-semibold text-[#E11D48]">-{f.deletions}</span>
                              {open ? (
                                <ChevronUp className="h-3.5 w-3.5 text-[#6B5460]" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5 text-[#6B5460]" />
                              )}
                            </span>
                          </button>
                          {open && <DiffBlock diff={f.diff} />}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
