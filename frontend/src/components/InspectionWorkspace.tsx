import React from 'react';
import { Check, X } from 'lucide-react';
import type { AnalysisJobStatus } from '../../../shared/types.ts';

export type StageState = 'waiting' | 'processing' | 'completed' | 'failed';

const INSPECTION_STAGE_DEFS = [
  { id: 'connect', label: 'Connecting to GitHub repository', detail: 'Validating public URL and size limits' },
  { id: 'history', label: 'Parsing Git commit history and branches', detail: 'Extracting parent-child DAG and merge commits' },
  { id: 'deps', label: 'Mapping module and import dependencies', detail: 'Reading package boundaries and folder layout' },
  { id: 'insights', label: 'Preparing repository summary', detail: 'Indexing files, hotspots, and reading order' },
];

export function deriveStageStatuses(job: AnalysisJobStatus | null): StageState[] {
  if (!job) return ['processing', 'waiting', 'waiting', 'waiting'];
  if (job.status === 'failed') return ['failed', 'waiting', 'waiting', 'waiting'];
  if (job.status === 'completed') return ['completed', 'completed', 'completed', 'completed'];
  const p = job.progress || 0;
  if (p < 30) return ['processing', 'waiting', 'waiting', 'waiting'];
  if (p < 65) return ['completed', 'processing', 'waiting', 'waiting'];
  if (p < 90) return ['completed', 'completed', 'processing', 'waiting'];
  return ['completed', 'completed', 'completed', 'processing'];
}

export function InspectionWorkspace({
  repoUrl,
  job,
  activityRows,
  error,
  onRetry,
  onCancelToLanding,
}: {
  repoUrl: string;
  job: AnalysisJobStatus | null;
  activityRows: Array<{ path: string; tag: string }>;
  error: { title: string; message: string; retryUrl?: string } | null;
  onRetry: () => void;
  onCancelToLanding: () => void;
}) {
  const stageStatuses = deriveStageStatuses(
    error
      ? { ...(job || { jobId: '', repoUrl, stage: 'Failed', progress: 0, status: 'failed' }), status: 'failed' }
      : job
  );
  const completedCount = stageStatuses.filter(s => s === 'completed').length;
  const hasFailed = stageStatuses.includes('failed');

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      <div className="rounded-2xl border border-[#141110]/15 bg-[#ffffff] p-6 shadow-sm">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-1 inline-flex items-center gap-2 font-mono-code text-[11px] uppercase tracking-wider text-[#ef4a23]">
              <span className="h-2 w-2 rounded-[2px] bg-[#ef4a23]" />
              Live Repository Inspection Pipeline
            </div>
            <h1 className="truncate font-k-display text-3xl text-[#141110] sm:text-4xl">
              {repoUrl.replace('https://github.com/', '')}
            </h1>
            {job?.stage && !hasFailed && (
              <p className="mt-1 font-mono-code text-xs text-[#141110]/70">{job.stage}</p>
            )}
          </div>

          <span
            className={`rounded-lg border px-3 py-1 font-mono-code text-xs font-semibold ${
              hasFailed
                ? 'border-[#ef4444]/40 bg-[#fee2e2] text-[#b91c1c]'
                : completedCount === INSPECTION_STAGE_DEFS.length
                  ? 'border-[#141110]/20 bg-[#b9c48a]/40 text-[#141110]'
                  : 'border-[#141110]/20 bg-[#ffd46e] text-[#141110]'
            }`}
          >
            {hasFailed ? 'Failed' : job ? `${job.progress}%` : 'Processing'}
          </span>
        </div>

        <div className="relative h-2.5 w-full overflow-hidden rounded-full border border-[#141110]/10 bg-[#faf3e4]">
          {!hasFailed && (!job || job.progress < 15) ? (
            <div className="progress-indeterminate h-full rounded-full bg-[#ef4a23]" />
          ) : (
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${hasFailed ? 100 : job?.progress || 100}%`,
                background: hasFailed ? '#b91c1c' : '#ef4a23',
              }}
            />
          )}
        </div>

        {error && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#ef4a23]/40 bg-[#fef2f2] p-4">
            <div className="text-xs text-[#7f1d1d]">
              <div className="font-semibold">{error.title}</div>
              <div className="mt-0.5">{error.message}</div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onCancelToLanding}
                className="rounded-lg border border-[#141110]/20 bg-[#ffffff] px-3 py-1.5 text-xs font-semibold text-[#141110]"
              >
                Back to Landing
              </button>
              <button
                type="button"
                onClick={onRetry}
                className="rounded-lg bg-[#ef4a23] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Retry
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-[#141110]/12 bg-[#ffffff] p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#141110]/10 pb-2">
            <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[#141110]/65">
              Inspection Stages
            </span>
            <span className="font-mono-code text-[11px] text-[#141110]/65">
              {completedCount} / {INSPECTION_STAGE_DEFS.length} stages
            </span>
          </div>

          <div className="space-y-2.5">
            {INSPECTION_STAGE_DEFS.map((stage, idx) => {
              const status = stageStatuses[idx];
              return (
                <div
                  key={stage.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-all ${
                    status === 'processing'
                      ? 'border-[#141110]/30 bg-[#ffd46e]/30'
                      : status === 'completed'
                        ? 'border-[#141110]/15 bg-[#ffffff]'
                        : status === 'failed'
                          ? 'border-[#ef4a23]/50 bg-[#fef2f2]'
                          : 'border-[#141110]/10 bg-[#faf3e4]/60 opacity-70'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                        status === 'completed'
                          ? 'border-[#141110] bg-[#141110] text-[#ffd46e]'
                          : status === 'processing'
                            ? 'border-[#ef4a23] bg-[#ef4a23] text-white'
                            : status === 'failed'
                              ? 'border-[#b91c1c] bg-[#b91c1c] text-white'
                              : 'border-[#141110]/20 bg-[#ffffff] text-[#141110]/60'
                      }`}
                    >
                      {status === 'completed' ? (
                        <Check className="h-3.5 w-3.5" />
                      ) : status === 'failed' ? (
                        <X className="h-3.5 w-3.5" />
                      ) : (
                        <span className="font-mono-code text-[10px] font-bold">{idx + 1}</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[#141110]">{stage.label}</div>
                      <div className="truncate text-xs text-[#141110]/65">{stage.detail}</div>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-md px-2.5 py-0.5 font-mono-code text-[10px] font-semibold uppercase ${
                      status === 'completed'
                        ? 'bg-[#b9c48a]/45 text-[#141110]'
                        : status === 'processing'
                          ? 'bg-[#ef4a23] text-white'
                          : status === 'failed'
                            ? 'bg-[#fee2e2] text-[#b91c1c]'
                            : 'bg-[#faf3e4] text-[#141110]/60'
                    }`}
                  >
                    {status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#141110]/12 bg-[#ffffff] p-5 lg:col-span-5">
          <div className="space-y-3">
            <div className="border-b border-[#141110]/10 pb-2">
              <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[#141110]/65">
                Live Pipeline Events
              </span>
            </div>

            <div className="max-h-56 space-y-2 overflow-y-auto">
              {activityRows.map((row, i) => (
                <div
                  key={`${row.path}-${i}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#141110]/10 bg-[#faf3e4] px-3 py-2 font-mono-code text-xs"
                >
                  <span className="truncate text-[#141110]">{row.path}</span>
                  <span className="shrink-0 text-[10px] text-[#ef4a23]">{row.tag}</span>
                </div>
              ))}
              {activityRows.length === 0 && (
                <div className="py-4 font-mono-code text-xs text-[#141110]/60">
                  Streaming repository updates...
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
