import React from 'react';
import { Check, X } from 'lucide-react';
import type { AnalysisJobStatus } from '../../../shared/types.ts';

export type StageState = 'waiting' | 'processing' | 'completed' | 'failed';

const INSPECTION_STAGE_DEFS = [
  { id: 'connect', label: 'Connecting to GitHub repository', detail: 'Validating public URL and repository limits' },
  { id: 'history', label: 'Parsing Git commit history & branches', detail: 'Extracting parent-child DAG and merge commits' },
  { id: 'deps', label: 'Mapping module & import dependencies', detail: 'Analyzing package boundaries and folder structure' },
  { id: 'insights', label: 'Preparing repository intelligence', detail: 'Indexing files, hotspots, and onboarding order' },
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
  const stageStatuses = deriveStageStatuses(error ? { ...(job || { jobId: '', repoUrl, stage: 'Failed', progress: 0, status: 'failed' }), status: 'failed' } : job);
  const completedCount = stageStatuses.filter(s => s === 'completed').length;
  const hasFailed = stageStatuses.includes('failed');

  return (
    <div className="anim-clip-panel mx-auto max-w-5xl space-y-5">
      {/* Top Rectangular Repository Status Header */}
      <div className="rounded-2xl border border-[#BE185D]/18 bg-[#FFFFFF] p-6 shadow-[0_14px_38px_-14px_rgba(190,24,93,0.14)]">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="mb-1 inline-flex items-center gap-2 font-mono-code text-[11px] uppercase tracking-wider text-[#DB2777]">
              <span className="h-2 w-2 rounded-[2px] bg-[#DB2777]" />
              Live Repository Inspection
            </div>
            <h1 className="truncate font-display text-2xl font-bold text-[#1F161B] sm:text-3xl">
              {repoUrl.replace('https://github.com/', '')}
            </h1>
            {job?.stage && !hasFailed && (
              <p className="mt-1 font-mono-code text-xs text-[#6B5460]">{job.stage}</p>
            )}
          </div>

          <span
            className={`rounded-lg border px-3 py-1 font-mono-code text-xs font-semibold ${
              hasFailed
                ? 'border-[#E11D48]/30 bg-[#FFF1F2] text-[#E11D48]'
                : completedCount === INSPECTION_STAGE_DEFS.length
                  ? 'border-[#059669]/30 bg-[#ECFDF5] text-[#059669]'
                  : 'border-[#DB2777]/25 bg-[#FCE4EC] text-[#DB2777]'
            }`}
          >
            {hasFailed ? 'Failed' : job ? `${job.progress}%` : 'Processing'}
          </span>
        </div>

        <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#FCE4EC]">
          {!hasFailed && (!job || job.progress < 15) ? (
            <div
              className="progress-indeterminate h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #DB2777 0%, #7C3AED 100%)' }}
            />
          ) : (
            <div
              className="h-full rounded-full transition-all duration-300 ease-out"
              style={{
                width: `${hasFailed ? 100 : job?.progress || 100}%`,
                background: hasFailed
                  ? '#E11D48'
                  : 'linear-gradient(90deg, #DB2777 0%, #7C3AED 100%)',
              }}
            />
          )}
        </div>

        {error && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E11D48]/30 bg-[#FFF1F2] p-4">
            <div className="text-xs text-[#9F1239]">
              <div className="font-semibold">{error.title}</div>
              <div className="mt-0.5 opacity-90">{error.message}</div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onCancelToLanding}
                className="rounded-lg border border-[#BE185D]/20 bg-[#FFFFFF] px-3 py-1.5 text-xs font-semibold text-[#1F161B]"
              >
                Back to Landing
              </button>
              <button
                type="button"
                onClick={onRetry}
                className="rounded-lg bg-[#DB2777] px-3 py-1.5 text-xs font-semibold text-white"
              >
                Retry
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Two-Column Rectangular Inspection Body */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-3 rounded-2xl border border-[#BE185D]/14 bg-[#FFFFFF] p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#BE185D]/10 pb-2">
            <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[#6B5460]">
              Inspection Stages
            </span>
            <span className="font-mono-code text-[11px] text-[#6B5460]">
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
                      ? 'border-[#DB2777]/35 bg-[#FDF0F4]'
                      : status === 'completed'
                        ? 'border-[#059669]/25 bg-[#FFFFFF]'
                        : status === 'failed'
                          ? 'border-[#E11D48]/35 bg-[#FFF1F2]'
                          : 'border-[#BE185D]/10 bg-[#FFF7F9]/55 opacity-70'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                        status === 'completed'
                          ? 'border-[#059669] bg-[#059669] text-white'
                          : status === 'processing'
                            ? 'border-[#DB2777] bg-[#FCE4EC] text-[#DB2777]'
                            : status === 'failed'
                              ? 'border-[#E11D48] bg-[#E11D48] text-white'
                              : 'border-[#BE185D]/20 bg-[#FFFFFF] text-[#6B5460]'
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
                      <div className="truncate text-sm font-semibold text-[#1F161B]">{stage.label}</div>
                      <div className="truncate text-xs text-[#6B5460]">{stage.detail}</div>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-md px-2.5 py-0.5 font-mono-code text-[10px] font-semibold uppercase ${
                      status === 'completed'
                        ? 'bg-[#ECFDF5] text-[#059669]'
                        : status === 'processing'
                          ? 'bg-[#FCE4EC] text-[#DB2777]'
                          : status === 'failed'
                            ? 'bg-[#FFF1F2] text-[#E11D48]'
                            : 'bg-[#FFF7F9] text-[#6B5460]'
                    }`}
                  >
                    {status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#BE185D]/14 bg-[#FFFFFF] p-5 lg:col-span-5">
          <div className="space-y-3">
            <div className="border-b border-[#BE185D]/10 pb-2">
              <span className="font-mono-code text-xs font-semibold uppercase tracking-wider text-[#6B5460]">
                Live Pipeline Events
              </span>
            </div>

            <div className="max-h-56 space-y-2 overflow-y-auto">
              {activityRows.map((row, i) => (
                <div
                  key={`${row.path}-${i}`}
                  className="anim-fade-up flex items-center justify-between gap-2 rounded-lg border border-[#BE185D]/12 bg-[#FFF7F9] px-3 py-2 font-mono-code text-xs"
                >
                  <span className="truncate text-[#1F161B]">{row.path}</span>
                  <span className="shrink-0 text-[10px] text-[#DB2777]">{row.tag}</span>
                </div>
              ))}
              {activityRows.length === 0 && (
                <div className="py-4 font-mono-code text-xs text-[#6B5460]">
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
