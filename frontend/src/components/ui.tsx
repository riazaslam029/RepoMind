import React from 'react';
import { AlertTriangle, CheckCircle2, Info, Sparkles, Cpu } from 'lucide-react';
import type { AIMode } from '../../../shared/types.ts';

export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-slate-800/80 bg-navy-900/90 shadow-lg shadow-black/20 ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  subtitle,
  right,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  right?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 px-5 py-3.5">
      <div>
        <h3 className="text-sm font-semibold text-slate-100">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>}
      </div>
      {right && <div className="flex items-center gap-2">{right}</div>}
    </div>
  );
}

export function ModeBadge({ mode, model }: { mode: AIMode; model?: string }) {
  if (mode === 'gemini') {
    return (
      <span
        title={`Generated using Google Gemini (${model || 'configured model'})`}
        className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/35 bg-violet-500/15 px-2.5 py-0.5 font-mono text-[11px] font-medium text-violet-300"
      >
        <Sparkles className="h-3 w-3" />
        Gemini AI
      </span>
    );
  }
  return (
    <span
      title="Deterministic analysis & search from real Git data (Gemini API key unavailable or unused)"
      className="inline-flex items-center gap-1.5 rounded-full border border-electric-500/35 bg-electric-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-electric-400"
    >
      <Cpu className="h-3 w-3" />
      Deterministic Search
    </span>
  );
}

export function Skeleton({ className = 'h-6 w-full' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-slate-800/70 ${className}`} />;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-800 bg-navy-900/50 px-6 py-12 text-center">
      <div className="mb-3 rounded-xl bg-slate-800/60 p-3 text-slate-400">
        {icon || <Info className="h-6 w-6" />}
      </div>
      <h4 className="text-sm font-semibold text-slate-200">{title}</h4>
      <p className="mt-1 max-w-md text-xs text-slate-400">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function NoticeBanner({
  tone = 'warning',
  title,
  message,
  action,
}: {
  tone?: 'warning' | 'error' | 'info' | 'success';
  title: string;
  message: string;
  action?: React.ReactNode;
}) {
  const styles = {
    warning: 'border-amber-500/40 bg-amber-500/10 text-amber-200',
    error: 'border-red-500/40 bg-red-500/10 text-red-200',
    info: 'border-electric-500/40 bg-electric-500/10 text-sky-200',
    success: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200',
  }[tone];

  const Icon = tone === 'success' ? CheckCircle2 : tone === 'info' ? Info : AlertTriangle;

  return (
    <div className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${styles}`}>
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <div className="font-semibold">{title}</div>
          <div className="mt-0.5 opacity-90">{message}</div>
        </div>
      </div>
      {action}
    </div>
  );
}
