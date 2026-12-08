import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Sparkles, Cpu } from 'lucide-react';
import type { AIMode } from '../../../shared/types.ts';

export function AnimatedCounter({
  value,
  suffix = '',
  reducedMotion = false,
}: {
  value: number | string;
  suffix?: string;
  reducedMotion?: boolean;
}) {
  const numeric = typeof value === 'number' ? value : parseFloat(value);
  const isNumber = !Number.isNaN(numeric) && typeof value === 'number';
  const [display, setDisplay] = useState<number | string>(isNumber ? 0 : value);

  useEffect(() => {
    if (!isNumber) {
      setDisplay(value);
      return;
    }
    if (reducedMotion) {
      setDisplay(numeric);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const duration = 640;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(numeric * eased));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, isNumber, numeric, reducedMotion]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

export function Card({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={`rounded-2xl k-card ${className}`}>{children}</div>;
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
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-2xl border-b border-[#141110]/12 bg-[#faf3e4]/60 px-5 py-3.5">
      <div>
        <h3 className="font-k-display text-lg text-[#141110]">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-[#141110]/65">{subtitle}</p>}
      </div>
      {right && <div className="flex items-center gap-2">{right}</div>}
    </div>
  );
}

export function ModeBadge({ mode, model }: { mode: AIMode; model?: string }) {
  if (mode === 'gemini' || mode === 'llm') {
    const label = mode === 'gemini' ? 'Gemini AI' : `LLM (${model || 'configured'})`;
    return (
      <span
        title={`Generated using configured backend LLM (${model || 'configured model'})`}
        className="inline-flex items-center gap-1.5 rounded-full border border-[#141110]/20 bg-[#ffd46e] px-2.5 py-0.5 font-mono-code text-[11px] font-semibold text-[#141110]"
      >
        <Sparkles className="h-3 w-3 text-[#ef4a23]" />
        {label}
      </span>
    );
  }
  return (
    <span
      title="Deterministic analysis & search from real Git data (no external LLM key configured or reachable)"
      className="inline-flex items-center gap-1.5 rounded-full border border-[#141110]/20 bg-[#8fc6e8]/45 px-2.5 py-0.5 font-mono-code text-[11px] font-semibold text-[#141110]"
    >
      <Cpu className="h-3 w-3" />
      Deterministic Search
    </span>
  );
}

export function Skeleton({ className = 'h-6 w-full' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-[#141110]/10 ${className}`} />;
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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#141110]/25 bg-[#faf3e4] px-6 py-12 text-center">
      <div className="mb-3 rounded-xl bg-[#ffd46e] p-3 text-[#141110]">
        {icon || <Info className="h-6 w-6" />}
      </div>
      <h4 className="font-k-display text-xl text-[#141110]">{title}</h4>
      <p className="mt-1 max-w-md text-xs text-[#141110]/70">{description}</p>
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
    warning: 'border-[#141110]/25 bg-[#ffd46e]/45 text-[#141110]',
    error: 'border-[#ef4a23] bg-[#fef2f2] text-[#7f1d1d]',
    info: 'border-[#141110]/20 bg-[#8fc6e8]/30 text-[#141110]',
    success: 'border-[#141110]/20 bg-[#b9c48a]/40 text-[#141110]',
  }[tone];

  const Icon = tone === 'success' ? CheckCircle2 : tone === 'info' ? Info : AlertTriangle;

  return (
    <div className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border px-4 py-3 text-xs ${styles}`}>
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#ef4a23]" />
        <div>
          <div className="font-semibold">{title}</div>
          <div className="mt-0.5 opacity-90">{message}</div>
        </div>
      </div>
      {action}
    </div>
  );
}

export function DiffBlock({ diff }: { diff: string }) {
  const lines = (diff || '').split('\n');
  return (
    <pre className="overflow-x-auto bg-[#141110] p-3 font-mono-code text-[11px] leading-relaxed text-[#faf3e4]">
      {lines.map((line, li) => (
        <div
          key={li}
          className={
            line.startsWith('+') && !line.startsWith('+++')
              ? 'bg-[#b9c48a]/25 px-1 text-[#d9f99d]'
              : line.startsWith('-') && !line.startsWith('---')
                ? 'bg-[#ef4a23]/25 px-1 text-[#fecaca]'
                : 'px-1'
          }
        >
          {line || ' '}
        </div>
      ))}
    </pre>
  );
}
