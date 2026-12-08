import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
} from 'recharts';
import { api } from '../lib/api.ts';
import { NoticeBanner, Skeleton } from '../components/ui.tsx';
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
  const [authorFilter, setAuthorFilter] = useState('ALL');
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-k-eyebrow text-[11px] uppercase tracking-[0.2em] text-[#ef4a23]">
            EVOLUTION ANALYTICS
          </div>
          <h2 className="font-k-display text-2xl font-bold text-[#141110] sm:text-3xl">
            Codebase Velocity, Hotspots &amp; Ownership
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={dateFrom}
            onChange={e => setDateFrom(e.target.value)}
            aria-label="Filter start date"
            className="rounded-xl border border-[#141110]/20 bg-[#ffffff] px-3 py-2 font-mono-code text-xs text-[#141110]"
          />
          <input
            type="date"
            value={dateTo}
            onChange={e => setDateTo(e.target.value)}
            aria-label="Filter end date"
            className="rounded-xl border border-[#141110]/20 bg-[#ffffff] px-3 py-2 font-mono-code text-xs text-[#141110]"
          />
          <select
            value={authorFilter}
            onChange={e => setAuthorFilter(e.target.value)}
            aria-label="Filter contributor"
            className="rounded-xl border border-[#141110]/20 bg-[#ffffff] px-3 py-2 font-mono-code text-xs text-[#141110]"
          >
            <option value="ALL">All Contributors</option>
            {report?.contributors.map(c => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={moduleId}
            onChange={e => setModuleId(e.target.value)}
            aria-label="Filter module"
            className="rounded-xl border border-[#141110]/20 bg-[#ffffff] px-3 py-2 font-mono-code text-xs text-[#141110]"
          >
            <option value="ALL">All Modules</option>
            {repo.dependencies.modules.map(m => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <NoticeBanner
        tone="info"
        title="Accurate Contribution Metrics"
        message="Metrics below reflect recorded commit counts and line changes in analyzed Git history—commit volume does not imply sole expertise or formal code ownership."
      />

      {loading || !report ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="k-card rounded-2xl p-5 lg:col-span-7">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-k-display text-lg text-[#141110]">Commit Activity Over Time</h3>
                <span className="font-mono-code text-xs text-[#141110]/65">
                  {report.totalCommits} commits · +{report.totalAdditions} / -{report.totalDeletions}
                </span>
              </div>
              <div className="h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={report.activityOverTime}>
                    <defs>
                      <linearGradient id="kolibrieActGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4a23" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#ef4a23" stopOpacity={0.03} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,17,16,0.1)" />
                    <XAxis dataKey="period" stroke="#5c534a" fontSize={11} />
                    <YAxis stroke="#5c534a" fontSize={11} allowDecimals={false} />
                    <RechartsTooltip
                      contentStyle={{
                        background: '#faf3e4',
                        border: '1px solid #141110',
                        borderRadius: 10,
                        fontSize: 12,
                        color: '#141110',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="commits"
                      stroke="#ef4a23"
                      strokeWidth={2.5}
                      fill="url(#kolibrieActGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="k-card rounded-2xl p-5 lg:col-span-5">
              <h3 className="mb-4 font-k-display text-lg text-[#141110]">
                Most Frequently Modified Files
              </h3>
              <div className="space-y-3">
                {report.frequentFiles.length === 0 ? (
                  <p className="text-xs text-[#141110]/65">No file changes match current filters.</p>
                ) : (
                  report.frequentFiles.slice(0, 7).map(h => (
                    <div key={h.path}>
                      <div className="mb-1 flex justify-between font-mono-code text-xs">
                        <button
                          type="button"
                          onClick={() => onOpenFile(h.path)}
                          className="truncate text-left text-[#141110] hover:text-[#ef4a23]"
                        >
                          {h.path}
                        </button>
                        <span className="ml-2 shrink-0 font-semibold text-[#ef4a23]">{h.changes} changes</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#faf3e4]">
                        <div
                          className="h-full bg-gradient-to-r from-[#ffd46e] to-[#ef4a23]"
                          style={{ width: `${(h.changes / maxChurn) * 100}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="k-card rounded-2xl p-5 lg:col-span-6">
              <h3 className="mb-4 font-k-display text-lg text-[#141110]">
                Files Frequently Changed Together
              </h3>
              <div className="space-y-2.5">
                {report.cochanges.length === 0 ? (
                  <p className="text-xs text-[#141110]/65">
                    Insufficient multi-file co-change frequency in the selected history window.
                  </p>
                ) : (
                  report.cochanges.map((cc, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#141110]/12 bg-[#faf3e4]/80 p-3 font-mono-code text-xs"
                    >
                      <span className="truncate text-[#141110]">
                        {cc.fileA} <strong className="text-[#ef4a23]">↔</strong> {cc.fileB}
                      </span>
                      <span className="shrink-0 font-semibold text-[#141110]">
                        {cc.count}x ({cc.percentage}%)
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="k-card rounded-2xl p-5 lg:col-span-6">
              <h3 className="mb-4 font-k-display text-lg text-[#141110]">
                Contributor Activity &amp; Modules Touched
              </h3>
              <div className="space-y-2.5">
                {report.contributors
                  .filter(c => authorFilter === 'ALL' || c.name === authorFilter)
                  .map(c => (
                    <div key={c.name} className="rounded-xl border border-[#141110]/12 bg-[#faf3e4]/80 p-3">
                      <div className="mb-1 flex justify-between text-sm font-semibold text-[#141110]">
                        <span>{c.name}</span>
                        <span className="font-mono-code text-xs text-[#ef4a23]">
                          {c.sharePercent}% ({c.commits} commits)
                        </span>
                      </div>
                      <div className="mb-1.5 font-mono-code text-xs text-[#141110]/70">
                        Modules: {c.modulesTouched.join(', ') || 'None'}
                      </div>
                      <span className="inline-block rounded border border-[#141110]/15 bg-[#ffd46e]/50 px-2 py-0.5 font-mono-code text-[11px] text-[#141110]">
                        {c.note}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
