import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Sparkles, Cpu } from 'lucide-react';
import type { AIMode } from '../../../shared/types.ts';

export function RepoMindLogo({ size = 28, animated = true }: { size?: number; animated?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true" className="shrink-0">
      <rect
        x="1.5"
        y="1.5"
        width="33"
        height="33"
        rx="9"
        fill="#FFFFFF"
        stroke="rgba(219,39,119,0.28)"
        strokeWidth="1.5"
      />
      <path
        d="M11 25 C11 18, 18 18, 18 11 M18 11 C18 18, 25 18, 25 25 M11 25 L25 25"
        stroke="url(#rmLightGrad)"
        strokeWidth="2.1"
        strokeLinecap="round"
        className={animated ? 'anim-draw' : ''}
      />
      <circle cx="18" cy="11" r="3.2" fill="#DB2777" />
      <circle cx="11" cy="25" r="3" fill="#7C3AED" />
      <circle cx="25" cy="25" r="3" fill="#0284C7" />
      <defs>
        <linearGradient id="rmLightGrad" x1="11" y1="11" x2="25" y2="25" gradientUnits="userSpaceOnUse">
          <stop stopColor="#DB2777" />
          <stop offset="1" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
    </svg>
  );
}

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
  const isNum = !Number.isNaN(numeric) && typeof value === 'number';
  const [display, setDisplay] = useState<number | string>(isNum && !reducedMotion ? 0 : value);

  useEffect(() => {
    if (!isNum || reducedMotion) {
      setDisplay(value);
      return;
    }
    let start: number | null = null;
    const duration = 650;
    let raf = 0;
    const step = (ts: number) => {
      if (start === null) start = ts;
      const p = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const cur = numeric % 1 !== 0 ? Number((numeric * eased).toFixed(1)) : Math.round(numeric * eased);
      setDisplay(cur);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, isNum, numeric, reducedMotion]);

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
  hover = false,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}) {
  return (
    <div className={`rounded-2xl rm-card ${hover ? 'rm-card-hover transition-all' : ''} ${className}`}>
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
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#BE185D]/12 bg-[#FDF0F4]/60 px-5 py-3.5 rounded-t-2xl">
      <div>
        <h3 className="font-display text-sm font-semibold text-[#1F161B]">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-[#6B5460]">{subtitle}</p>}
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
        className="inline-flex items-center gap-1.5 rounded-full border border-[#7C3AED]/30 bg-[#EDE9FE] px-2.5 py-0.5 font-mono-code text-[11px] font-medium text-[#7C3AED]"
      >
        <Sparkles className="h-3 w-3" />
        Gemini AI
      </span>
    );
  }
  return (
    <span
      title="Deterministic analysis & search from real Git data (Gemini API key unavailable or unused)"
      className="inline-flex items-center gap-1.5 rounded-full border border-[#0284C7]/25 bg-[#E0F2FE] px-2.5 py-0.5 font-mono-code text-[11px] font-medium text-[#0284C7]"
    >
      <Cpu className="h-3 w-3" />
      Deterministic Search
    </span>
  );
}

export function Skeleton({ className = 'h-6 w-full' }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-[#FCE4EC]/70 ${className}`} />;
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
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#BE185D]/20 bg-[#FFF7F9] px-6 py-12 text-center">
      <div className="mb-3 rounded-xl bg-[#FCE4EC] p-3 text-[#DB2777]">
        {icon || <Info className="h-6 w-6" />}
      </div>
      <h4 className="font-display text-sm font-semibold text-[#1F161B]">{title}</h4>
      <p className="mt-1 max-w-md text-xs text-[#6B5460]">{description}</p>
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
    warning: 'border-[#D97706]/35 bg-[#FFFBEB] text-[#92400E]',
    error: 'border-[#E11D48]/35 bg-[#FFF1F2] text-[#9F1239]',
    info: 'border-[#0284C7]/30 bg-[#F0F9FF] text-[#075985]',
    success: 'border-[#059669]/35 bg-[#ECFDF5] text-[#065F46]',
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

export function DiffBlock({ diff }: { diff: string }) {
  const lines = (diff || '').split('\n');
  return (
    <div className="space-y-0.5 overflow-x-auto border-t border-[#BE185D]/12 bg-[#FFF7F9] p-2.5 font-mono-code text-[11px]">
      {lines.map((line, idx) => {
        const isAdd = line.startsWith('+') && !line.startsWith('+++');
        const isDel = line.startsWith('-') && !line.startsWith('---');
        return (
          <div
            key={idx}
            className={`whitespace-pre rounded px-2 py-0.5 ${
              isAdd
                ? 'bg-[#ECFDF5] text-[#059669]'
                : isDel
                  ? 'bg-[#FFF1F2] text-[#E11D48]'
                  : 'text-[#6B5460]'
            }`}
          >
            {line || ' '}
          </div>
        );
      })}
    </div>
  );
}
