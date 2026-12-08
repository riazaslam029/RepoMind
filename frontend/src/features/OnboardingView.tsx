import React, { useEffect, useState } from 'react';
import { Check, Compass, FileCode2, Boxes, Sparkles } from 'lucide-react';
import { api } from '../lib/api.ts';
import { Card, CardHeader, ModeBadge, Skeleton } from '../components/ui.tsx';
import type { OnboardingPath, RepositoryAnalysis } from '../../../shared/types.ts';

export function OnboardingView({
  repo,
  onOpenFile,
  onInspectModule,
  onAskStep,
}: {
  repo: RepositoryAnalysis;
  onOpenFile: (path: string) => void;
  onInspectModule: (moduleId: string) => void;
  onAskStep: (question: string) => void;
}) {
  const [data, setData] = useState<OnboardingPath | null>(null);
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(`repomind_onboard_${repo.id}`);
      return saved ? new Set(JSON.parse(saved) as string[]) : new Set();
    } catch {
      return new Set();
    }
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getOnboarding(repo.id)
      .then(res => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [repo.id]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`repomind_onboard_${repo.id}`);
      setCompleted(saved ? new Set(JSON.parse(saved) as string[]) : new Set());
    } catch {
      setCompleted(new Set());
    }
  }, [repo.id]);

  const toggleStep = (id: string) => {
    const next = new Set(completed);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setCompleted(next);
    try {
      localStorage.setItem(`repomind_onboard_${repo.id}`, JSON.stringify([...next]));
    } catch {
      // ignore storage quota
    }
  };

  const total = data?.steps.length || 0;
  const doneCount = data ? data.steps.filter(s => completed.has(s.id)).length : 0;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader
          title={
            <span className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-electric-400" />
              Smart Developer Onboarding Navigator
            </span>
          }
          subtitle={data?.summary || 'Generating repository-specific learning path...'}
          right={
            <div className="flex items-center gap-3">
              {data && <ModeBadge mode={data.mode} />}
              <span className="font-mono text-xs font-semibold text-electric-400">
                {doneCount}/{total} completed ({pct}%)
              </span>
            </div>
          }
        />
        <div className="px-5 py-4">
          <div className="h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-electric-400 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : (
        <div className="space-y-3">
          {data?.steps.map(step => {
            const isDone = completed.has(step.id);
            return (
              <Card
                key={step.id}
                className={`p-5 transition ${isDone ? 'border-emerald-500/40 opacity-75' : 'hover:border-slate-700'}`}
              >
                <div className="flex items-start gap-4">
                  <button
                    type="button"
                    onClick={() => toggleStep(step.id)}
                    aria-label={`Mark step ${step.order} complete`}
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                      isDone
                        ? 'border-emerald-400 bg-emerald-500 text-navy-950'
                        : 'border-slate-600 bg-navy-950 text-transparent hover:border-electric-400'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[11px] text-electric-400">
                          Step {step.order}
                        </span>
                        <h4 className="text-sm font-bold text-slate-100">{step.title}</h4>
                      </div>
                      <span className="rounded-full border border-slate-700 bg-navy-950 px-2.5 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                        {step.category}
                      </span>
                    </div>

                    <p className="mt-2 text-xs leading-relaxed text-slate-300">{step.explanation}</p>
                    <p className="mt-1 font-mono text-[11px] text-slate-400">{step.reason}</p>

                    {step.files.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {step.files.map(f => (
                          <button
                            key={f}
                            type="button"
                            onClick={() => onOpenFile(f)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-navy-950 px-2.5 py-1 font-mono text-[11px] text-slate-200 hover:border-electric-400 hover:text-electric-300"
                          >
                            <FileCode2 className="h-3 w-3 text-electric-400" />
                            {f}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2">
                      {step.moduleId && (
                        <button
                          type="button"
                          onClick={() => onInspectModule(step.moduleId!)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-electric-400"
                        >
                          <Boxes className="h-3.5 w-3.5 text-electric-400" />
                          Inspect Module
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onAskStep(step.suggestedQuestion)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3 py-1.5 text-xs font-medium text-violet-200 hover:bg-violet-500/25"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Ask AI about this step
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
