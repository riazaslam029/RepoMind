import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, Sparkles, Cpu } from 'lucide-react';
import type { AIMode } from '../../../shared/types.ts';

export function RepoMindLogo({ size = 28 }: { size?: number; animated?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true" className="shrink-0">
      <rect x="2" y="2" width="32" height="32" rx="9" fill="#FCE4EC" stroke="#DB2777" strokeWidth="1.5" />
      <rect x="8" y="9" width="9" height="7" rx="2" fill="#DB2777" />
      <rect x="19" y="9" width="9" height="7" rx="2" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="1.4" />
      <rect x="8" y="20" width="20" height="7" rx="2" fill="#FFFFFF" stroke="#DB2777" strokeWidth="1.4" />
      <path d="M12.5 16 V20 M23.5 16 V20" stroke="#7C3AED" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}

export function MaskedLine({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span className="inline-block overflow-hidden align-bottom">
      <span className={`anim-mask-line ${className}`} style={{ animationDelay: `${delay}ms` }}>
        {children}
      </span>
    </span>
  );
}

export function MagneticButton({
  children,
  className = '',
  reducedMotion = false,
  isActivating = false,
  onClick,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  reducedMotion?: boolean;
  isActivating?: boolean;
}) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [pressed, setPressed] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (reducedMotion || !btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
    setOffset({
      x: Math.max(-5, Math.min(5, dx)),
      y: Math.max(-4, Math.min(4, dy)),
    });
  };

  return (
    <button
      ref={btnRef}
      onMouseMove={handleMove}
      onMouseLeave={() => {
        setOffset({ x: 0, y: 0 });
        setPressed(false);
      }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onClick={onClick}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${pressed || isActivating ? 0.97 : 1})`,
        transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.2s ease',
      }}
      className={`btn-sheen ${isActivating ? 'btn-sheen-active bg-[#BE185D]' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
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
    const start = performance.now();
    const duration = 680;
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const cur = numeric % 1 !== 0 ? Number((numeric * eased).toFixed(1)) : Math.round(numeric * eased);
      setDisplay(cur);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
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
    <div className={`rounded-2xl rm-card ${hover ? 'rm-card-elevate' : ''} ${className}`}>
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
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-2xl border-b border-[#BE185D]/12 bg-[#FDF0F4]/60 px-5 py-3.5">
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
    <pre className="overflow-x-auto bg-[#1F161B] p-3 font-mono-code text-[11px] leading-relaxed text-[#FFF7F9]">
      {lines.map((line, li) => (
        <div
          key={li}
          className={
            line.startsWith('+') && !line.startsWith('+++')
              ? 'bg-[#059669]/20 px-1 text-[#A7F3D0]'
              : line.startsWith('-') && !line.startsWith('---')
                ? 'bg-[#E11D48]/25 px-1 text-[#FECDD3]'
                : 'px-1'
          }
        >
          {line || ' '}
        </div>
      ))}
    </pre>
  );
}
