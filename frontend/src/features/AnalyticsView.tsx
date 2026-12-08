import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { BarChart3, Users, Flame, GitBranch } from 'lucide-react';
import { api } from '../lib/api.ts';
import { Card, CardHeader, NoticeBanner, Skeleton } from '../components/ui.tsx';
import type { AnalyticsReport, RepositoryAnalysis } from '../../../shared/types.ts';

export function AnalyticsView({
  repo,
  onOpenFile,
}: {
  repo: RepositoryAnalysis;
  onOpenFile: (path: string) => void;
}) {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [moduleId, setModuleId] = useState('ALL');
  const [report, setReport] = useState<AnalyticsReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getAnalytics(repo.id, { dateFrom, dateTo, moduleId })
      .then(res => {
        if (active) setReport(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [repo.id, dateFrom, dateTo, moduleId]);

  const maxChurn = Math.max(1, ...(report?.frequentFiles.map(f => f.changes) || [1]));

  return (
    <div className="space-y-5">
      <NoticeBanner
        tone="info"
        title="Contribution Metrics Grounded in Analyzed Commits"
        message="Metrics below reflect recorded commit counts and line changes within the analyzed repository history. Commit counts indicate contribution volume, not sole expertise or formal code ownership."
      />

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-slate-400">
            <span>From:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
              className="rounded-lg border border-slate-700 bg-navy-950 px-2.5 py-1.5 font-mono text-xs text-slate-200"
            />
          </label>
          <label className="flex items-center gap-2 text-xs text-slate-400">
            <span>To:</span>
            <input
              type="date"
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
              className="rounded-lg border border-slate-700 bg-navy-950 px-2.5 py-1.5 font-mono text-xs text-slate-200"
            />
          </label>
          <select
            value={moduleId}
            onChange={e => setModuleId(e.target.value)}
            aria-label="Filter analytics by module"
            className="rounded-lg border border-slate-700 bg-navy-950 px-3 py-1.5 font-mono text-xs text-slate-200"
          >
            <option value="ALL">All Modules</option>
            {repo.dependencies.modules.map(m => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          {(dateFrom || dateTo || moduleId !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setDateFrom('');
                setDateTo('');
                setModuleId('ALL');
              }}
              className="ml-auto rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:border-slate-500"
            >
              Reset Filters
            </button>
          )}
        </div>
      </Card>

      {loading || !report ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : (
        <>
          {/* Charts Row 1 */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader
                title={
                  <span className="flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-electric-400" />
                    Commit Activity Over Time
                  </span>
                }
                subtitle={`${report.totalCommits} commits · +${report.totalAdditions} / -${report.totalDeletions} lines`}
              />
              <div className="h-64 p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={report.activityOverTime}>
                    <defs>
                      <linearGradient id="commitGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.55} />
                        <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="period" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0b101b',
                        borderColor: '#334155',
                        borderRadius: 10,
                        fontSize: 12,
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="commits"
                      stroke="#38bdf8"
                      fillOpacity={1}
                      fill="url(#commitGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <CardHeader
                title={
                  <span className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-violet-400" />
                    Commit Distribution by Author
                  </span>
                }
                subtitle={`${report.contributors.length} recorded contributor(s)`}
              />
              <div className="h-64 p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.contributors.slice(0, 10)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0b101b',
                        borderColor: '#334155',
                        borderRadius: 10,
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="commits" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {/* Hotspots & Co-change Coupling */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader
                title={
                  <span className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-amber-400" />
                    Frequently Modified Files (Churn Hotspots)
                  </span>
                }
                subtitle="Click any file to view source"
              />
              <div className="space-y-3 p-5">
                {report.frequentFiles.length === 0 ? (
                  <p className="text-xs text-slate-400">No file changes recorded for current filter.</p>
                ) : (
                  report.frequentFiles.map(f => (
                    <div key={f.path}>
                      <div className="mb-1 flex items-center justify-between font-mono text-xs">
                        <button
                          type="button"
                          onClick={() => onOpenFile(f.path)}
                          className="truncate text-left text-slate-200 hover:text-electric-400"
                        >
                          {f.path}
                        </button>
                        <span className="ml-2 shrink-0 text-amber-300">{f.changes} commits</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-400 to-electric-400"
                          style={{ width: `${(f.changes / maxChurn) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Files Frequently Changed Together"
                subtitle="Co-change pairs observed across commits"
              />
              <div className="space-y-2 p-5">
                {report.cochanges.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    Insufficient multi-file co-change frequency in the selected window.
                  </p>
                ) : (
                  report.cochanges.map((c, idx) => (
                    <div
                      key={`${c.fileA}-${c.fileB}-${idx}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-navy-950/70 px-3 py-2 font-mono text-[11px]"
                    >
                      <span className="truncate text-slate-200">
                        {c.fileA} <span className="text-electric-400">↔</span> {c.fileB}
                      </span>
                      <span className="shrink-0 font-semibold text-violet-300">
                        {c.count}x ({c.percentage}%)
                      </span>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Active Modules + Contributor Activity Cards */}
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader title="Most Active Modules & Associated Contributors" />
              <div className="divide-y divide-slate-800/60 px-5 py-2">
                {report.activeModules.map(m => (
                  <div key={m.moduleId} className="py-3 text-xs">
                    <div className="flex items-center justify-between font-mono">
                      <span className="font-semibold text-slate-100">{m.moduleId}</span>
                      <span className="text-electric-400">
                        {m.commits} commits · {m.filesChanged} files
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-[11px] text-slate-400">
                      Contributors: {m.contributors.join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHeader
                title={
                  <span className="flex items-center gap-2">
                    <GitBranch className="h-4 w-4 text-electric-400" />
                    Branch Activity &amp; Contributor Breakdown
                  </span>
                }
              />
              <div className="space-y-3 p-5">
                {report.contributors.map(c => (
                  <div key={c.name} className="rounded-xl border border-slate-800 bg-navy-950/60 p-3.5 text-xs">
                    <div className="flex items-center justify-between">
                      <strong className="text-slate-100">{c.name}</strong>
                      <span className="font-mono text-electric-400">
                        {c.commits} commits ({c.sharePercent}%)
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-electric-400 to-violet-500"
                        style={{ width: `${c.sharePercent}%` }}
                      />
                    </div>
                    <div className="mt-2 font-mono text-[11px] text-slate-400">
                      Modules touched: {c.modulesTouched.join(', ') || 'None'}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">{c.note}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
