import React, { useEffect, useState } from 'react';
import { Check, FileCode } from 'lucide-react';
import { api } from '../lib/api.ts';
import { ModeBadge, Skeleton } from '../components/ui.tsx';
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
  const [completed, setCompleted] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(`repomind_onboard_${repo.id}`);
      if (!saved) return {};
      const arr = JSON.parse(saved) as string[];
      return Object.fromEntries(arr.map(id => [id, true]));
    } catch {
      return {};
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
      if (!saved) {
        setCompleted({});
        return;
      }
      const arr = JSON.parse(saved) as string[];
      setCompleted(Object.fromEntries(arr.map(id => [id, true])));
    } catch {
      setCompleted({});
    }
  }, [repo.id]);

  const toggleStep = (id: string) => {
    setCompleted(prev => {
      const next = { ...prev, [id]: !prev[id] };
      const keys = Object.keys(next).filter(k => next[k]);
      try {
        localStorage.setItem(`repomind_onboard_${repo.id}`, JSON.stringify(keys));
      } catch {
        // ignore storage quota
      }
      return next;
    });
  };

  const steps = data?.steps || [];
  const doneCount = steps.filter(s => completed[s.id]).length;
  const pct = steps.length ? (doneCount / steps.length) * 100 : 0;

  return (
    <div className="anim-fade-up mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-1 font-mono-code text-xs font-semibold text-[#DB2777]">
            SMART DEVELOPER ONBOARDING
          </div>
          <h2 className="font-display text-2xl font-bold text-[#1F161B] sm:text-3xl">
            Understand this repository, step by step.
          </h2>
          {data?.summary && <p className="mt-1 text-xs text-[#6B5460]">{data.summary}</p>}
        </div>
        <div className="flex items-center gap-3">
          {data && <ModeBadge mode={data.mode} />}
          <div className="font-mono-code text-sm font-semibold text-[#DB2777]">
            {doneCount} / {steps.length} completed
          </div>
        </div>
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-[#FCE4EC]">
        <div
          className="h-full bg-gradient-to-r from-[#DB2777] to-[#7C3AED] transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : (
        <div className="relative space-y-4 pl-6 before:absolute before:bottom-3 before:left-[11px] before:top-3 before:w-0.5 before:bg-[#DB2777]/25 before:content-['']">
          {steps.map((step, idx) => {
            const done = !!completed[step.id];
            return (
              <div
                key={step.id}
                className={`relative rounded-2xl border p-5 transition-all ${
                  done ? 'border-[#059669]/35 bg-[#ECFDF5]/60' : 'rm-card rm-card-hover'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleStep(step.id)}
                  aria-label={`Mark step ${step.order} complete`}
                  className={`absolute -left-[23px] top-6 flex h-6 w-6 items-center justify-center rounded-full border-2 text-xs font-bold ${
                    done
                      ? 'border-[#059669] bg-[#059669] text-white'
                      : 'border-[#DB2777] bg-[#FFFFFF] text-[#DB2777]'
                  }`}
                >
                  {done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </button>

                <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="font-mono-code text-xs text-[#7C3AED]">
                      Step 0{step.order} · {step.category}
                    </span>
                    <h3 className="font-display text-base font-bold text-[#1F161B]">{step.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    {step.moduleId && (
                      <button
                        type="button"
                        onClick={() => onInspectModule(step.moduleId!)}
                        className="rounded-lg bg-[#FDF0F4] px-3 py-1.5 text-xs font-semibold text-[#1F161B] hover:bg-[#FCE4EC]"
                      >
                        Open Module
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onAskStep(step.suggestedQuestion)}
                      className="rounded-lg border border-[#DB2777]/30 bg-[#FCE4EC] px-3 py-1.5 text-xs font-semibold text-[#DB2777] hover:bg-[#FBCFE8]"
                    >
                      Ask RepoMind AI
                    </button>
                  </div>
                </div>

                <p className="mb-1.5 text-sm text-[#6B5460]">{step.explanation}</p>
                <p className="mb-3 font-mono-code text-[11px] text-[#6B5460]/80">{step.reason}</p>

                <div className="flex flex-wrap gap-1.5">
                  {step.files.map(f => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => onOpenFile(f)}
                      className="inline-flex items-center gap-1 rounded border border-[#BE185D]/15 bg-[#FFF7F9] px-2 py-0.5 font-mono-code text-[11px] text-[#6B5460] hover:border-[#DB2777]/35 hover:text-[#DB2777]"
                    >
                      <FileCode className="h-3 w-3" />
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
