import React, { useEffect, useRef, useState } from 'react';
import { GitBranch, ArrowRight, AlertCircle, FolderGit2, Clock, RotateCcw } from 'lucide-react';
import type { AnalysisLimits, RepositorySummaryItem } from '../../../shared/types.ts';

const DRAW_LINE_PATHS = [
  'M5 20.9999C26.7762 16.2245 49.5532 11.5572 71.7979 14.6666C84.9553 16.5057 97.0392 21.8432 109.987 24.3888C116.413 25.6523 123.012 25.5143 129.042 22.6388C135.981 19.3303 142.586 15.1422 150.092 13.3333C156.799 11.7168 161.702 14.6225 167.887 16.8333C181.562 21.7212 194.975 22.6234 209.252 21.3888C224.678 20.0548 239.912 17.991 255.42 18.3055C272.027 18.6422 288.409 18.867 305 17.9999',
  'M5 24.2592C26.233 20.2879 47.7083 16.9968 69.135 13.8421C98.0469 9.5853 128.407 4.02322 158.059 5.14674C172.583 5.69708 187.686 8.66104 201.598 11.9696C207.232 13.3093 215.437 14.9471 220.137 18.3619C224.401 21.4596 220.737 25.6575 217.184 27.6168C208.309 32.5097 197.199 34.281 186.698 34.8486C183.159 35.0399 147.197 36.2657 155.105 26.5837C158.11 22.9053 162.993 20.6229 167.764 18.7924C178.386 14.7164 190.115 12.1115 201.624 10.3984C218.367 7.90626 235.528 7.06127 252.521 7.49276C258.455 7.64343 264.389 7.92791 270.295 8.41825C280.321 9.25056 296 10.8932 305 13.0242',
  'M5 29.5014C9.61174 24.4515 12.9521 17.9873 20.9532 17.5292C23.7742 17.3676 27.0987 17.7897 29.6575 19.0014C33.2644 20.7093 35.6481 24.0004 39.4178 25.5014C48.3911 29.0744 55.7503 25.7731 63.3048 21.0292C67.9902 18.0869 73.7668 16.1366 79.3721 17.8903C85.1682 19.7036 88.2173 26.2464 94.4121 27.2514C102.584 28.5771 107.023 25.5064 113.276 20.6125C119.927 15.4067 128.83 12.3333 137.249 15.0014C141.418 16.3225 143.116 18.7528 146.581 21.0014C149.621 22.9736 152.78 23.6197 156.284 24.2514C165.142 25.8479 172.315 17.5185 179.144 13.5014C184.459 10.3746 191.785 8.74853 195.868 14.5292C199.252 19.3205 205.597 22.9057 211.621 22.5014C215.553 22.2374 220.183 17.8356 222.979 15.5569C225.4 13.5845 227.457 11.1105 230.742 10.5292C232.718 10.1794 234.784 12.9691 236.164 14.0014C238.543 15.7801 240.717 18.4775 243.356 19.8903C249.488 23.1729 255.706 21.2551 261.079 18.0014C266.571 14.6754 270.439 11.5202 277.146 13.6125C280.725 14.7289 283.221 17.209 286.393 19.0014C292.321 22.3517 298.255 22.5014 305 22.5014',
];

function DrawnUnderline({ variant = 0, className = '' }: { variant?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 310 40"
      preserveAspectRatio="none"
      className={`pointer-events-none text-[#ef4a23] ${className}`}
      aria-hidden="true"
    >
      <path
        d={DRAW_LINE_PATHS[variant % DRAW_LINE_PATHS.length]}
        fill="none"
        stroke="currentColor"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="k-draw-path"
      />
    </svg>
  );
}

interface HeadlineSegment {
  text?: string;
  br?: boolean;
  serif?: boolean;
}

function VariableHeadline({
  segments,
  className = '',
  reducedMotion = false,
}: {
  segments: HeadlineSegment[];
  className?: string;
  reducedMotion?: boolean;
}) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const charRefs = useRef<Array<{ el: HTMLSpanElement | null; rest: number; near: number; isSerif: boolean }>>([]);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return;

    const radius = 360;
    let rafId: number | null = null;
    let mouseX = -9999;
    let mouseY = -9999;

    const updateWeights = () => {
      charRefs.current.forEach(entry => {
        if (!entry || !entry.el) return;
        const rect = entry.el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const d = Math.hypot(mouseX - cx, mouseY - cy);
        const f = d >= radius ? 0 : 1 - d / radius;
        const wght = Math.round(entry.rest + (entry.near - entry.rest) * f);
        if (entry.isSerif) {
          entry.el.style.fontVariationSettings = `"wght" ${wght}, "wdth" 87.5, "opsz" 120`;
        } else {
          entry.el.style.fontVariationSettings = `"wght" ${wght}, "wdth" 72`;
        }
      });
      rafId = null;
    };

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(updateWeights);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  charRefs.current = [];
  let idxCounter = 0;

  return (
    <span ref={containerRef} className={className}>
      {segments.map((seg, sIdx) => {
        if (seg.br) return <br key={`br-${sIdx}`} />;
        const rest = seg.serif ? 300 : 700;
        const near = seg.serif ? 800 : 200;
        const text = seg.text || '';
        return (
          <span key={sIdx} className={seg.serif ? 'font-k-serif-alt' : 'font-k-display'}>
            {text.split('').map((ch, cIdx) => {
              const myIdx = idxCounter++;
              if (ch === ' ') return <span key={cIdx}>&nbsp;</span>;
              return (
                <span
                  key={cIdx}
                  className="-mb-[0.06em] inline-block overflow-hidden pb-[0.06em] align-bottom"
                >
                  <span
                    ref={el => {
                      charRefs.current[myIdx] = { el, rest, near, isSerif: !!seg.serif };
                    }}
                    className="k-char-reveal transition-[font-variation-settings] duration-150"
                    style={{
                      animationDelay: `${180 + myIdx * 18}ms`,
                      fontVariationSettings: seg.serif
                        ? `"wght" ${rest}, "wdth" 87.5, "opsz" 120`
                        : `"wght" ${rest}, "wdth" 72`,
                    }}
                  >
                    {ch}
                  </span>
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}

function MarqueeMark({ idx }: { idx: number }) {
  const icons = [
    <svg key="0" viewBox="0 0 64 64" className="h-10 w-10 text-[#ef4a23]" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round"><path d="M32 8v48M11 20l42 24M53 20L11 44" /></svg>,
    <svg key="1" viewBox="0 0 64 64" className="h-10 w-10 text-[#ef4a23]" fill="currentColor"><path d="M10 14h10a18 18 0 0 1 0 36H10V14zm26 0h10a18 18 0 0 1 0 36H36V14z" /></svg>,
    <svg key="2" viewBox="0 0 64 64" className="h-10 w-10 text-[#ef4a23]" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"><path d="M8 20c8-6 16 6 24 0s16 6 24 0M8 32c8-6 16 6 24 0s16 6 24 0M8 44c8-6 16 6 24 0s16 6 24 0" /></svg>,
    <svg key="3" viewBox="0 0 64 64" className="h-10 w-10 text-[#ef4a23]" fill="currentColor"><path d="M32 6l9 12-9 12-9-12zm0 28l9 12-9 12-9-12zM14 20l9 12-9 12-9-12zm36 0l9 12-9 12-9-12z" /></svg>,
    <svg key="4" viewBox="0 0 64 64" className="h-10 w-10 text-[#ef4a23]" fill="currentColor"><path d="M12 32a20 20 0 0 1 40 0H12zM10 38h44v5H10zm4 9h36v5H14z" /></svg>,
    <svg key="5" viewBox="0 0 64 64" className="h-10 w-10 text-[#ef4a23]" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round"><path d="M10 48V32a11 11 0 0 1 22 0v16M32 48V32a11 11 0 0 1 22 0v16" /></svg>,
    <svg key="6" viewBox="0 0 64 64" className="h-10 w-10 text-[#ef4a23]" fill="currentColor"><path d="M32 6c2 16 10 24 26 26-16 2-24 10-26 26-2-16-10-24-26-26 16-2 24-10 26-26z" /></svg>,
    <svg key="7" viewBox="0 0 64 64" className="h-10 w-10 text-[#ef4a23]" fill="none" stroke="currentColor" strokeWidth="5.5"><circle cx="32" cy="32" r="21" /><path d="M32 11v42M11 32h42" /></svg>,
  ];
  return icons[idx % icons.length];
}

const STACK_SLIDES = [
  { id: 'commits', title: 'COMMIT GRAPH', frame: '#ef4a23', badge: 'REAL GIT DAG · MULTI-PARENT MERGES', previewType: 'dag' },
  { id: 'dependencies', title: 'DEPENDENCY MAP', frame: '#8fc6e8', badge: 'AST & IMPORT GRAPH · JS/TS/PY/JAVA', previewType: 'deps' },
  { id: 'ai', title: 'GROUNDED AI', frame: '#ffd46e', badge: 'CITED COMMITS & FILES', previewType: 'ai' },
  { id: 'impact', title: 'CHANGE IMPACT', frame: '#b9c48a', badge: 'DIRECT & TRANSITIVE REACH', previewType: 'impact' },
  { id: 'analytics', title: 'EVOLUTION LAB', frame: '#f6a9c2', badge: 'HOTSPOTS & OWNERSHIP', previewType: 'analytics' },
] as const;

function SlideVisualArt({ type }: { type: string }) {
  if (type === 'dag') {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[#141110] p-5 text-[#faf3e4]">
        <div className="flex items-center justify-between font-mono-code text-[11px] text-[#ffd46e]">
          <span>git log --graph --all</span>
          <span>main · HEAD</span>
        </div>
        <svg viewBox="0 0 420 150" className="h-36 w-full">
          <path d="M40 25 V130" stroke="#ef4a23" strokeWidth="4" />
          <path d="M40 45 C90 45, 90 75, 130 75 V110 C130 120, 80 125, 40 125" fill="none" stroke="#8fc6e8" strokeWidth="3.5" />
          <path d="M40 25 C140 25, 180 55, 220 55" fill="none" stroke="#b9c48a" strokeWidth="3.5" strokeDasharray="6 4" />
          <circle cx="40" cy="25" r="8" fill="#faf3e4" stroke="#ef4a23" strokeWidth="4" />
          <circle cx="40" cy="75" r="7" fill="#ef4a23" />
          <circle cx="130" cy="75" r="7" fill="#8fc6e8" />
          <circle cx="220" cy="55" r="7" fill="#b9c48a" />
          <circle cx="40" cy="125" r="8" fill="#faf3e4" stroke="#ef4a23" strokeWidth="4" />
          <text x="64" y="29" fill="#faf3e4" fontSize="11" className="font-mono-code">Merge pull request</text>
          <text x="150" y="79" fill="#8fc6e8" fontSize="11" className="font-mono-code">feature branch</text>
          <text x="240" y="59" fill="#b9c48a" fontSize="11" className="font-mono-code">side branch</text>
        </svg>
        <div className="h-6" />
      </div>
    );
  }
  if (type === 'deps') {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[#191615] p-5 text-[#faf3e4]">
        <div className="flex items-center justify-between font-mono-code text-[11px] text-[#8fc6e8]">
          <span>module graph</span>
          <span>AST import analysis</span>
        </div>
        <svg viewBox="0 0 420 150" className="h-36 w-full">
          <path d="M110 75 Q175 30 240 50" fill="none" stroke="#8fc6e8" strokeWidth="3" />
          <path d="M110 75 Q175 120 240 105" fill="none" stroke="#ef4a23" strokeWidth="3" />
          <path d="M340 50 L380 75 M340 105 L380 75" stroke="#ffd46e88" strokeWidth="2.5" />
          <rect x="20" y="55" width="95" height="40" rx="8" fill="#ef4a23" />
          <text x="67" y="79" textAnchor="middle" fill="#faf3e4" fontSize="10" className="font-mono-code">models</text>
          <rect x="235" y="30" width="110" height="38" rx="8" fill="#8fc6e8" />
          <text x="290" y="53" textAnchor="middle" fill="#141110" fontSize="10" className="font-mono-code">middleware</text>
          <rect x="235" y="86" width="110" height="38" rx="8" fill="#ffd46e" />
          <text x="290" y="109" textAnchor="middle" fill="#141110" fontSize="10" className="font-mono-code">routes</text>
        </svg>
        <div className="h-6" />
      </div>
    );
  }
  if (type === 'ai') {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[#141110] p-5 text-[#faf3e4]">
        <div className="font-mono-code text-[11px] text-[#ffd46e]">grounded evidence search</div>
        <div className="space-y-2.5">
          <div className="ml-auto max-w-[78%] rounded-xl bg-[#ef4a23] px-3 py-2 text-xs text-white">
            Explain the main architecture
          </div>
          <div className="max-w-[88%] rounded-xl border border-[#faf3e4]/15 bg-[#241f1d] px-3 py-2.5 text-xs text-[#faf3e4]">
            Grounded in real module imports and commit hashes with clickable file citations.
          </div>
        </div>
        <div className="h-6" />
      </div>
    );
  }
  if (type === 'impact') {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[#181514] p-5 text-[#faf3e4]">
        <div className="font-mono-code text-[11px] text-[#b9c48a]">blast radius · static + co-change</div>
        <div className="grid grid-cols-3 items-center gap-2.5">
          <div className="rounded-lg bg-[#ef4a23] p-2.5 text-center font-mono-code text-[10px]">target</div>
          <div className="space-y-2">
            <div className="rounded-lg bg-[#ffd46e] p-2 text-center font-mono-code text-[10px] text-[#141110]">direct</div>
            <div className="rounded-lg bg-[#ffd46e] p-2 text-center font-mono-code text-[10px] text-[#141110]">routes</div>
          </div>
          <div className="rounded-lg bg-[#b9c48a] p-2.5 text-center font-mono-code text-[10px] text-[#141110]">transitive</div>
        </div>
        <div className="h-6" />
      </div>
    );
  }
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#141110] p-5 text-[#faf3e4]">
      <div className="font-mono-code text-[11px] text-[#f6a9c2]">file hotspots · co-change</div>
      <div className="space-y-2.5">
        {[
          { name: 'backend/index.js', w: '92%', col: '#ef4a23' },
          { name: 'Home.jsx', w: '78%', col: '#ffd46e' },
          { name: 'routes', w: '64%', col: '#8fc6e8' },
        ].map(b => (
          <div key={b.name} className="space-y-1">
            <div className="flex justify-between font-mono-code text-[10px] text-[#faf3e4]/80">
              <span>{b.name}</span>
              <span>{b.w}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-[#faf3e4]/10">
              <div className="h-full rounded-full" style={{ width: b.w, background: b.col }} />
            </div>
          </div>
        ))}
      </div>
      <div className="h-6" />
    </div>
  );
}

const ENGINE_CARDS = [
  { side: 'left', offset: '2.5%', top: '3%', w: '14rem', rot: -4, speed: 0.22, kind: 'sticker', label: 'GIT DAG', rotLbl: -7, bg: '#ef4a23', sub: 'Parent-child commit graph' },
  { side: 'left', offset: '20%', top: '18%', w: '11.5rem', rot: 3, speed: 0.12, kind: 'caption', label: 'REAL HISTORY', bg: '#ffd46e', sub: 'Merge commits traced' },
  { side: 'left', offset: '3%', top: '34%', w: '13.5rem', rot: 5, speed: 0.28, kind: 'sticker', label: 'IMPORTS', rotLbl: 4, bg: '#8fc6e8', sub: 'Module dependency edges' },
  { side: 'left', offset: '21%', top: '50%', w: '13rem', rot: -3, speed: 0.16, kind: 'sticker', label: 'CITATIONS', rotLbl: -5, bg: '#f6a9c2', sub: 'Exact hash references' },
  { side: 'left', offset: '2%', top: '66%', w: '11.5rem', rot: -6, speed: 0.24, kind: 'caption', label: 'ZERO GUESSWORK', bg: '#b9c48a', sub: 'Reports missing rationale' },
  { side: 'left', offset: '19%', top: '80%', w: '13.5rem', rot: 4, speed: 0.14, kind: 'sticker', label: 'HOTSPOTS', rotLbl: 6, bg: '#ffd46e', sub: 'High-churn file detection' },
  { side: 'right', offset: '3%', top: '4%', w: '13.5rem', rot: 4, speed: 0.15, kind: 'sticker', label: 'DIFFS', rotLbl: 5, bg: '#8fc6e8', sub: 'Inline file-level changes' },
  { side: 'right', offset: '20%', top: '19%', w: '11.5rem', rot: -5, speed: 0.26, kind: 'caption', label: 'FAST PARSE', bg: '#f6a9c2', sub: 'Up to 50 MB public repos' },
  { side: 'right', offset: '2.5%', top: '35%', w: '14rem', rot: -3, speed: 0.18, kind: 'sticker', label: 'ONBOARD', rotLbl: -6, bg: '#b9c48a', sub: 'Topological reading order' },
  { side: 'right', offset: '21%', top: '51%', w: '13rem', rot: 5, speed: 0.3, kind: 'sticker', label: 'IMPACT', rotLbl: 4, bg: '#ef4a23', sub: 'Direct & transitive reach' },
  { side: 'right', offset: '3%', top: '67%', w: '11.5rem', rot: 6, speed: 0.13, kind: 'caption', label: 'LOCAL FIRST', bg: '#8fc6e8', sub: 'LLM or offline fallback' },
  { side: 'right', offset: '19%', top: '81%', w: '13.5rem', rot: -4, speed: 0.21, kind: 'sticker', label: 'BRANCHES', rotLbl: -4, bg: '#ffd46e', sub: 'Merged & unmerged tips' },
] as const;

const PRESETS = [
  { label: 'JosephDoUrden/Book-Store-Project', url: 'https://github.com/JosephDoUrden/Book-Store-Project' },
  { label: 'upstash/jstack', url: 'https://github.com/upstash/jstack/tree/main' },
];

export function LandingPage({
  initialUrl,
  limits,
  cachedRepos,
  error,
  reducedMotion,
  hasActiveRepo,
  onDismissError,
  onAnalyze,
  onSelectCached,
  onReturnToWorkspace,
}: {
  initialUrl: string;
  limits: AnalysisLimits;
  cachedRepos: RepositorySummaryItem[];
  error: { title: string; message: string; retryUrl?: string } | null;
  reducedMotion: boolean;
  hasActiveRepo: boolean;
  onDismissError: () => void;
  onAnalyze: (url: string, forceRefresh?: boolean, targetView?: string) => void;
  onSelectCached: (repoId: string) => void;
  onReturnToWorkspace: () => void;
}) {
  const [urlInput, setUrlInput] = useState(initialUrl);
  const [forceRefresh, setForceRefresh] = useState(false);
  const [wipeDone, setWipeDone] = useState(false);
  const [darkThemeActive, setDarkThemeActive] = useState(false);
  const [cursorLabel, setCursorLabel] = useState({ active: false, text: 'Open view →', x: 0, y: 0 });
  const [heroCard, setHeroCard] = useState({ visible: false, x: 0, y: 0, rot: -4, idx: 0 });
  const heroTravelRef = useRef({ lastX: 0, lastY: 0, dist: 0, init: false });
  const [activeStackIndex, setActiveStackIndex] = useState(0);
  const [stackTilt, setStackTilt] = useState({ rx: 0, ry: 0 });
  const [engineScrollProgress, setEngineScrollProgress] = useState(0);
  const [flickOffsets, setFlickOffsets] = useState<Record<number, { x: number; y: number; r: number }>>({});

  const stackSectionRef = useRef<HTMLElement>(null);
  const engineSectionRef = useRef<HTMLElement>(null);
  const pointerVelRef = useRef({ lastX: 0, lastY: 0, vx: 0, vy: 0 });

  useEffect(() => {
    setUrlInput(initialUrl);
  }, [initialUrl]);

  useEffect(() => {
    if (reducedMotion) {
      setWipeDone(true);
      return;
    }
    const timer = setTimeout(() => setWipeDone(true), 1550);
    return () => clearTimeout(timer);
  }, [reducedMotion]);

  useEffect(() => {
    const onScroll = () => {
      const vh = window.innerHeight || 800;
      if (stackSectionRef.current) {
        const rect = stackSectionRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
        const idx = Math.min(STACK_SLIDES.length - 1, Math.floor(progress * STACK_SLIDES.length));
        setActiveStackIndex(idx);
      }
      if (engineSectionRef.current) {
        const rect = engineSectionRef.current.getBoundingClientRect();
        const active = rect.top <= vh * 0.55 && rect.bottom >= vh * 0.45;
        setDarkThemeActive(active);
        const totalSpan = rect.height + vh;
        const p = Math.max(0, Math.min(1, (vh - rect.top) / Math.max(1, totalSpan)));
        setEngineScrollProgress(p);
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: MouseEvent) => {
      const pv = pointerVelRef.current;
      pv.vx = e.clientX - pv.lastX;
      pv.vy = e.clientY - pv.lastY;
      pv.lastX = e.clientX;
      pv.lastY = e.clientY;
      setCursorLabel(prev => (prev.active ? { ...prev, x: e.clientX, y: e.clientY } : prev));
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, [reducedMotion]);

  const handleEngineCardEnter = (idx: number) => {
    if (reducedMotion) return;
    const { vx, vy } = pointerVelRef.current;
    const fx = Math.max(-42, Math.min(42, vx * 1.4));
    const fy = Math.max(-42, Math.min(42, vy * 1.4));
    const fr = Math.max(-14, Math.min(14, (vx - vy) * 0.35));
    setFlickOffsets(prev => ({ ...prev, [idx]: { x: fx, y: fy, r: fr } }));
    setTimeout(() => {
      setFlickOffsets(prev => ({ ...prev, [idx]: { x: 0, y: 0, r: 0 } }));
    }, 180);
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-700 ease-[cubic-bezier(0.65,0.05,0,1)] ${
        darkThemeActive ? 'bg-[#141110] text-[#faf3e4]' : 'bg-[#faf3e4] text-[#141110]'
      } ${reducedMotion ? 'reduced-motion' : ''}`}
    >
      {/* Fixed Load Wipe Overlay */}
      {!wipeDone && !reducedMotion && (
        <div className="pointer-events-none fixed inset-0 z-[1000] overflow-clip">
          <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" className="h-full w-full">
            <path
              d="M43 259C296 11.5688 994 -3 922.994 498.259C851.988 999.517 281.229 1004.28 123 767C-35.2287 529.721 179 259 472 259C765 259 792 498.259 659 654C526 809.741 319 755 285 669.001C251 583.001 299 452 496 452C693 452 876.073 639.171 935 937.001"
              fill="none"
              stroke="#ef4a23"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="wipe-path-anim"
            />
          </svg>
        </div>
      )}

      {/* Floating Butter-Yellow Cursor Marquee Label */}
      <div
        className="pointer-events-none fixed left-0 top-0 z-[100] hidden lg:block"
        style={{
          transform: `translate3d(${cursorLabel.x + 14}px, ${cursorLabel.y + 14}px, 0)`,
          transition: 'transform 0.16s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <div
          className="w-40 overflow-hidden bg-[#ffd46e] text-[#141110] shadow-lg"
          style={{
            transform: cursorLabel.active ? 'scale(1)' : 'scale(0)',
            transition: 'transform 0.4s cubic-bezier(0.65, 0.05, 0, 1)',
          }}
        >
          <div className="flex whitespace-nowrap py-1.5 font-k-display text-lg">
            <span className="cursor-marquee-track px-2">{cursorLabel.text}&nbsp;&nbsp;</span>
            <span className="cursor-marquee-track px-2">{cursorLabel.text}&nbsp;&nbsp;</span>
          </div>
        </div>
      </div>

      {/* Fixed Top Navigation */}
      <header className="pointer-events-none fixed left-0 right-0 top-0 z-50 flex items-center justify-between px-5 py-5 sm:px-7">
        <a
          href="#hero"
          className="pointer-events-auto origin-left -rotate-6 font-k-script text-4xl leading-none text-[#ef4a23] transition-transform hover:-rotate-3 sm:text-5xl"
        >
          RepoMind
        </a>

        <nav className="pointer-events-auto hidden h-12 items-center gap-7 border border-[#141110]/10 bg-[#ffffff] px-6 text-[#141110] shadow-sm md:flex">
          {[
            { label: 'Modules', href: '#modules', v: 0 },
            { label: 'Engine', href: '#engine', v: 1 },
            { label: 'Workspace', href: '#hero', v: 2, action: () => (hasActiveRepo ? onReturnToWorkspace() : onAnalyze(urlInput, forceRefresh, 'overview')) },
          ].map(item => (
            <a
              key={item.label}
              href={item.href}
              onClick={e => {
                if (item.action) {
                  e.preventDefault();
                  item.action();
                }
              }}
              className="k-draw-trigger relative py-1 font-k-display text-base tracking-tight"
            >
              {item.label}
              <DrawnUnderline variant={item.v} className="absolute left-0 top-full -mt-0.5 h-2.5 w-full" />
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => (hasActiveRepo ? onReturnToWorkspace() : onAnalyze(urlInput, forceRefresh, 'overview'))}
          className="pointer-events-auto flex h-11 cursor-pointer items-center gap-2.5 border border-[#141110]/10 bg-[#ffffff] px-4 font-k-display text-sm text-[#141110] shadow-sm transition-colors hover:bg-[#ffd46e] sm:h-12 sm:px-5 sm:text-base"
        >
          <span className="h-2 w-2 rounded-full bg-[#ef4a23]" />
          <span>{hasActiveRepo ? 'Open Workspace' : 'Launch App'}</span>
        </button>
      </header>

      {/* Section 1: Golden-Hour Editorial Hero */}
      <section
        id="hero"
        onMouseMove={e => {
          if (reducedMotion || window.innerWidth < 992) return;
          const target = e.target as HTMLElement;
          if (target.closest('a, button, input, form, label')) {
            setHeroCard(prev => ({ ...prev, visible: false }));
            return;
          }
          const rect = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - rect.left - rect.width / 2;
          const y = e.clientY - rect.top - rect.height / 2;
          const ref = heroTravelRef.current;
          if (!ref.init) {
            ref.lastX = x;
            ref.lastY = y;
            ref.init = true;
          }
          const dx = (x - ref.lastX) * 0.5;
          const dy = (y - ref.lastY) * 0.5;
          ref.dist += Math.abs(dx) + Math.abs(dy);
          let nextIdx = heroCard.idx;
          if (ref.dist > 300) {
            ref.dist = 0;
            nextIdx = (heroCard.idx + 1) % STACK_SLIDES.length;
          }
          ref.lastX = x;
          ref.lastY = y;
          setHeroCard({
            visible: true,
            x,
            y,
            rot: Math.max(-12, Math.min(12, dx * 0.45)),
            idx: nextIdx,
          });
        }}
        onMouseLeave={() => {
          setHeroCard(prev => ({ ...prev, visible: false, rot: 0 }));
          heroTravelRef.current.init = false;
        }}
        className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 pb-32 pt-28"
        style={{
          background:
            'radial-gradient(circle at 12% 24%, rgba(255, 212, 110, 0.34), transparent 36%), radial-gradient(circle at 88% 72%, rgba(239, 74, 35, 0.14), transparent 38%), #faf3e4',
        }}
      >
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 z-[1] hidden h-64 w-64 overflow-hidden border-[6px] shadow-2xl lg:block"
          style={{
            borderColor: STACK_SLIDES[heroCard.idx].frame,
            backgroundColor: STACK_SLIDES[heroCard.idx].frame,
            opacity: heroCard.visible ? 1 : 0,
            transform: `translate(-50%, -50%) translate3d(${heroCard.x}px, ${heroCard.y}px, 0) rotate(${heroCard.rot}deg)`,
            transition: 'transform 0.65s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.28s ease',
          }}
        >
          <SlideVisualArt type={STACK_SLIDES[heroCard.idx].previewType} />
          <div className="font-k-card absolute bottom-2 left-3 right-3 text-xl text-[#faf3e4]">
            {STACK_SLIDES[heroCard.idx].title}
          </div>
        </div>

        <div className="relative z-[2] mb-6 h-36 w-36 -rotate-6 overflow-hidden border-4 border-[#ef4a23] bg-[#ef4a23] shadow-xl lg:hidden">
          <SlideVisualArt type="dag" />
        </div>

        <div className="relative z-[2] flex w-full max-w-4xl flex-col items-center gap-6 text-center">
          <h1 className="select-none text-[3.8rem] leading-[0.82] text-[#141110] sm:text-[6.2rem] lg:text-[8.2rem]">
            <VariableHeadline
              reducedMotion={reducedMotion}
              segments={[
                { text: 'CODEBASES THAT' },
                { br: true },
                { text: 'MAKE ' },
                { text: 'SENSE', serif: true },
              ]}
            />
          </h1>

          <p className="font-k-editorial max-w-xl text-lg text-[#141110]/75 sm:text-xl">
            Paste a public GitHub URL. Read the commit graph, trace module dependencies, and ask questions backed by exact files.
          </p>

          <form
            onSubmit={e => {
              e.preventDefault();
              onAnalyze(urlInput, forceRefresh, 'overview');
            }}
            className="w-full max-w-2xl"
          >
            <div className="flex flex-col gap-2 border-2 border-[#141110] bg-[#ffffff] p-2 shadow-[6px_6px_0_#141110] sm:flex-row">
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <GitBranch className="h-4 w-4 shrink-0 text-[#ef4a23]" />
                <input
                  type="url"
                  value={urlInput}
                  onChange={e => {
                    setUrlInput(e.target.value);
                    if (error) onDismissError();
                  }}
                  placeholder="https://github.com/owner/repository"
                  aria-label="GitHub repository URL"
                  className="w-full bg-transparent py-2.5 font-mono-code text-sm text-[#141110] placeholder-[#141110]/45 outline-none"
                />
              </div>
              <button
                type="submit"
                className="flex shrink-0 cursor-pointer items-center justify-center gap-2 bg-[#ef4a23] px-6 py-3 font-k-display text-lg text-[#faf3e4] transition-colors hover:bg-[#141110]"
              >
                <span>Inspect Repo</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div role="alert" className="mt-3 flex items-start justify-between gap-2.5 border border-[#ef4a23] bg-[#fef2f2] p-3.5 text-left text-xs text-[#7f1d1d]">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ef4a23]" />
                  <div>
                    <div className="font-semibold">{error.title}</div>
                    <div className="mt-0.5">{error.message}</div>
                    {error.retryUrl && (
                      <button
                        type="button"
                        onClick={() => onAnalyze(error.retryUrl!, true, 'overview')}
                        className="mt-2 inline-flex items-center gap-1 border border-[#141110]/20 bg-[#ffd46e] px-2.5 py-1 font-mono-code text-[11px] font-semibold text-[#141110]"
                      >
                        <RotateCcw className="h-3 w-3" /> Retry
                      </button>
                    )}
                  </div>
                </div>
                <button type="button" onClick={onDismissError} className="text-[#7f1d1d]">×</button>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-[#141110]/65">
              <span className="font-mono-code">Test repos:</span>
              {PRESETS.map(sr => (
                <button
                  key={sr.url}
                  type="button"
                  onClick={() => {
                    setUrlInput(sr.url);
                    if (error) onDismissError();
                  }}
                  className={`cursor-pointer border px-2.5 py-1 font-mono-code transition-colors ${
                    urlInput === sr.url
                      ? 'border-[#141110] bg-[#ffd46e] font-semibold text-[#141110]'
                      : 'border-[#141110]/20 bg-[#ffffff] text-[#141110]/70 hover:border-[#141110]'
                  }`}
                >
                  {sr.label}
                </button>
              ))}
              <label className="ml-2 inline-flex cursor-pointer items-center gap-1.5 font-mono-code text-[11px]">
                <input
                  type="checkbox"
                  checked={forceRefresh}
                  onChange={e => setForceRefresh(e.target.checked)}
                  className="border-[#141110]/30 accent-[#ef4a23]"
                />
                Fresh clone
              </label>
            </div>
          </form>

          {cachedRepos.length > 0 && (
            <div className="w-full max-w-2xl border border-[#141110]/15 bg-[#ffffff]/85 p-3 text-left">
              <div className="mb-2 font-mono-code text-[10px] font-semibold uppercase tracking-wider text-[#141110]/60">
                Cached Local Repositories ({cachedRepos.length})
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {cachedRepos.map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => onSelectCached(r.id)}
                    className="flex cursor-pointer items-center justify-between border border-[#141110]/15 bg-[#faf3e4] px-3 py-2 text-left transition-colors hover:bg-[#ffd46e]"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 truncate font-mono-code text-xs font-semibold text-[#141110]">
                        <FolderGit2 className="h-3.5 w-3.5 shrink-0 text-[#ef4a23]" />
                        <span className="truncate">{r.name}</span>
                      </div>
                      <div className="mt-0.5 font-mono-code text-[10px] text-[#141110]/65">
                        {r.totalCommits} commits · {r.totalBranches} branches · {r.primaryLanguage}
                      </div>
                    </div>
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[#141110]/60" />
                  </button>
                ))}
              </div>
            </div>
          )}

          <a
            href="#modules"
            className="k-link-cta k-draw-always font-k-eyebrow mt-2 inline-flex items-center gap-3 text-2xl text-[#141110] sm:text-3xl"
          >
            <span className="relative">
              See the modules
              <DrawnUnderline variant={0} className="absolute left-0 top-[108%] h-3.5 w-full" />
            </span>
            <span className="k-arrow-wrap inline-flex h-8 w-8 items-center justify-center bg-[#ef4a23] text-[#ffffff]">
              <svg viewBox="0 0 14 13" className="k-arrow-copy h-3.5 w-3.5 fill-current">
                <path d="M12.94 5.7 9.95 8 6.9 10.37l.84 1.86V0h-2.55v12.23l.85-1.86L3 8 0 5.7V9.05l6.47 4.95 6.47-4.95z" />
              </svg>
              <svg viewBox="0 0 14 13" className="k-arrow-copy absolute -top-full h-3.5 w-3.5 fill-current">
                <path d="M12.94 5.7 9.95 8 6.9 10.37l.84 1.86V0h-2.55v12.23l.85-1.86L3 8 0 5.7V9.05l6.47 4.95 6.47-4.95z" />
              </svg>
            </span>
          </a>
        </div>

        <div className="absolute bottom-4 left-0 right-0 z-[2] overflow-hidden opacity-90">
          <div className="strip-marquee">
            {[...Array(16)].map((_, i) => (
              <div key={i} className="mx-3 flex h-14 w-24 shrink-0 items-center justify-center sm:mx-5 sm:w-32">
                <MarqueeMark idx={i % 8} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 2: Core Modules — Pinned 3D Card Stack */}
      <section id="modules" ref={stackSectionRef} className="relative lg:h-[340vh]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-10 overflow-hidden px-6 py-20 sm:px-10 lg:sticky lg:top-0 lg:h-screen lg:grid-cols-12 lg:px-14 lg:py-0">
          <div className="flex flex-col gap-5 lg:col-span-5">
            <p className="font-k-eyebrow max-w-md text-2xl sm:text-3xl">
              Built for real codebases. Five focused views that turn Git history into clear engineering context.
            </p>

            <h2 className="text-[4.2rem] leading-[0.82] sm:text-[5.8rem] lg:text-[7.2rem]">
              <VariableHeadline
                reducedMotion={reducedMotion}
                segments={[{ text: 'CORE' }, { br: true }, { text: 'MODULES', serif: true }]}
              />
            </h2>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              {STACK_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveStackIndex(idx)}
                  className={`cursor-pointer border px-3 py-1.5 font-mono-code text-xs transition-colors ${
                    activeStackIndex === idx
                      ? 'border-[#141110] bg-[#141110] text-[#ffd46e]'
                      : 'border-[#141110]/20 bg-[#ffffff] text-[#141110] hover:border-[#ef4a23]'
                  }`}
                >
                  0{idx + 1} · {s.title}
                </button>
              ))}
            </div>
          </div>

          <div
            className="relative flex items-center justify-center lg:col-span-7 lg:h-[74vh]"
            style={{ perspective: '1400px' }}
            onMouseMove={e => {
              if (reducedMotion || window.innerWidth < 1024) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const rx = -((e.clientY - rect.top) / rect.height - 0.5) * 6;
              const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 10;
              setStackTilt({ rx, ry });
            }}
            onMouseLeave={() => setStackTilt({ rx: 0, ry: 0 })}
          >
            <div
              className="relative hidden aspect-[1.65] w-full max-w-[660px] lg:block"
              style={{
                transformStyle: 'preserve-3d',
                transform: `rotateX(${stackTilt.rx}deg) rotateY(${stackTilt.ry}deg)`,
                transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {STACK_SLIDES.map((slide, idx) => {
                const rel = idx - activeStackIndex;
                const isDropped = rel < 0;
                const translateZ = isDropped ? 80 : -rel * 110;
                const translateY = isDropped ? 520 : -rel * 34;
                const opacity = isDropped ? 0 : Math.max(0.25, 1 - rel * 0.14);

                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => onAnalyze(urlInput, forceRefresh, slide.id)}
                    onMouseEnter={() => setCursorLabel(p => ({ ...p, active: true, text: 'Open view →' }))}
                    onMouseLeave={() => setCursorLabel(p => ({ ...p, active: false }))}
                    style={{
                      backgroundColor: slide.frame,
                      zIndex: STACK_SLIDES.length - idx,
                      opacity,
                      pointerEvents: rel === 0 ? 'auto' : 'none',
                      transform: `translate3d(0, ${translateY}px, ${translateZ}px)`,
                      transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease',
                    }}
                    className="absolute inset-0 cursor-pointer overflow-hidden p-3.5 text-left shadow-2xl"
                  >
                    <div className="relative h-full w-full overflow-hidden">
                      <SlideVisualArt type={slide.previewType} />
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{ background: 'linear-gradient(rgba(0,0,0,0) 48%, rgba(20,17,16,0.72))' }}
                      />
                      <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                        <div>
                          <div className="mb-1 font-mono-code text-[11px] text-[#ffd46e]">{slide.badge}</div>
                          <div className="font-k-card text-5xl text-[#faf3e4] drop-shadow">{slide.title}</div>
                        </div>
                        <span className="shrink-0 bg-[#faf3e4] px-3 py-1.5 font-k-display text-sm text-[#141110]">
                          Open →
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="w-full space-y-5 lg:hidden">
              {STACK_SLIDES.map(slide => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => onAnalyze(urlInput, forceRefresh, slide.id)}
                  style={{ backgroundColor: slide.frame }}
                  className="block w-full p-3 text-left shadow-lg"
                >
                  <div className="relative aspect-[1.6] overflow-hidden">
                    <SlideVisualArt type={slide.previewType} />
                    <div
                      className="absolute inset-0"
                      style={{ background: 'linear-gradient(rgba(0,0,0,0) 48%, rgba(20,17,16,0.72))' }}
                    />
                    <div className="absolute bottom-3 left-3 right-3">
                      <div className="font-mono-code text-[10px] text-[#ffd46e]">{slide.badge}</div>
                      <div className="font-k-card text-3xl text-[#faf3e4]">{slide.title}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div
              className="pointer-events-none absolute bottom-2 right-0 z-10 hidden h-32 w-32 lg:block"
              style={{
                transform: `rotate(${activeStackIndex * 45}deg)`,
                transition: 'transform 0.55s ease-out',
              }}
            >
              <svg viewBox="0 0 200 200" className="k-badge-spin h-full w-full">
                <circle cx="100" cy="100" r="96" fill="#ef4a23" />
                <defs>
                  <path id="badgeCirclePath" d="M 100, 100 m -70, 0 a 70,70 0 1,1 140,0 a 70,70 0 1,1 -140,0" />
                </defs>
                <text fill="#faf3e4" fontSize="21" className="font-k-card">
                  <textPath href="#badgeCirclePath" textLength="430" lengthAdjust="spacing">
                    SCROLL · INSPECT · TRACE · REPEAT ·
                  </textPath>
                </text>
                <circle cx="100" cy="100" r="16" fill="none" stroke="#faf3e4" strokeWidth="5" />
                {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => (
                  <line
                    key={deg}
                    x1="100"
                    y1="72"
                    x2="100"
                    y2="62"
                    stroke="#faf3e4"
                    strokeWidth="5"
                    strokeLinecap="round"
                    transform={`rotate(${deg} 100 100)`}
                  />
                ))}
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Inside The Engine — Sticky Center + Dark Theme Parallax */}
      <section id="engine" ref={engineSectionRef} className="relative min-h-[220vh] overflow-x-clip lg:h-[290vh]">
        <div className="sticky top-0 z-[1] flex h-screen items-center justify-center px-6">
          <div className="relative flex max-w-2xl flex-col items-center gap-5 text-center">
            <div className="pointer-events-none absolute -left-4 -top-20 w-32 -rotate-12 sm:-left-12 sm:-top-24 sm:w-40">
              <svg viewBox="0 0 240 140" className="h-auto w-full drop-shadow-lg">
                <ellipse cx="120" cy="70" rx="108" ry="58" fill="#faf3e4" stroke="#ef4a23" strokeWidth="10" />
                <text
                  x="120"
                  y="86"
                  textAnchor="middle"
                  fill="#ef4a23"
                  fontSize="48"
                  transform="rotate(-7 120 70)"
                  className="font-k-script"
                >
                  RepoMind
                </text>
              </svg>
            </div>

            <div className="font-k-eyebrow text-2xl sm:text-3xl">How RepoMind reads your repository</div>

            <h2 className="text-[4rem] leading-[0.82] sm:text-[5.5rem] lg:text-[6.8rem]">
              <VariableHeadline
                reducedMotion={reducedMotion}
                segments={[{ text: 'INSIDE ', serif: true }, { text: 'THE ' }, { text: 'ENGINE', serif: true }]}
              />
            </h2>

            <p className="font-k-editorial max-w-md text-lg opacity-80 sm:text-xl">
              Twelve signals from one GitHub URL. RepoMind parses commits, maps imports, and answers with exact file citations.
            </p>

            <button
              type="button"
              onClick={() => (hasActiveRepo ? onReturnToWorkspace() : onAnalyze(urlInput, forceRefresh, 'overview'))}
              className="mt-2 cursor-pointer bg-[#ef4a23] px-7 py-3.5 font-k-display text-xl text-[#faf3e4] transition-colors hover:bg-[#ffd46e] hover:text-[#141110]"
            >
              Open Full Workspace →
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-0 z-[2] hidden md:block">
          {ENGINE_CARDS.map((card, idx) => {
            const parallaxY = reducedMotion ? 0 : (0.5 - engineScrollProgress) * 520 * card.speed;
            const flick = flickOffsets[idx] || { x: 0, y: 0, r: 0 };

            return (
              <div
                key={idx}
                onMouseEnter={() => handleEngineCardEnter(idx)}
                style={{
                  position: 'absolute',
                  top: card.top,
                  [card.side]: card.offset,
                  width: card.w,
                  transform: `translate3d(${flick.x}px, ${parallaxY + flick.y}px, 0) rotate(${card.rot + flick.r}deg)`,
                  transition: 'transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="pointer-events-auto cursor-pointer"
              >
                <div
                  className="relative flex aspect-[4/5] flex-col justify-between border border-[#141110]/20 p-4 shadow-2xl"
                  style={{ backgroundColor: card.bg }}
                >
                  <div className="font-mono-code text-[10px] uppercase tracking-wider text-[#141110]/70">
                    0{(idx % 9) + 1} · SIGNAL
                  </div>

                  <div className="font-k-editorial text-base font-medium leading-snug text-[#141110]">
                    {card.sub}
                  </div>

                  {card.kind === 'sticker' ? (
                    <div
                      className="font-k-sticker -mb-7 select-none text-center text-3xl leading-none"
                      style={{ transform: `rotate(${card.rotLbl}deg)` }}
                    >
                      {card.label}
                    </div>
                  ) : (
                    <div className="inline-block self-start bg-[#faf3e4] px-2.5 py-1 font-k-display text-sm text-[#141110]">
                      {card.label}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="relative z-[2] grid grid-cols-2 gap-4 px-5 pb-16 md:hidden">
          {ENGINE_CARDS.slice(0, 6).map((card, idx) => (
            <div
              key={idx}
              className="flex aspect-[4/5] flex-col justify-between p-3.5 shadow-xl"
              style={{ backgroundColor: card.bg, transform: `rotate(${card.rot * 0.5}deg)` }}
            >
              <div className="font-mono-code text-[10px] text-[#141110]/70">SIGNAL 0{idx + 1}</div>
              <div className="font-k-editorial text-sm text-[#141110]">{card.sub}</div>
              <div className="font-k-display text-lg text-[#141110]">{card.label}</div>
            </div>
          ))}
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-current/15 px-6 py-10 font-mono-code text-xs opacity-80 sm:px-10">
        <div className="flex items-center gap-3">
          <span className="font-k-script text-2xl text-[#ef4a23]">RepoMind</span>
          <span>GitHub Repository Intelligence Platform</span>
        </div>
        <div>
          Public repositories up to {limits.maxRepoSizeMb} MB · {limits.maxBranches} branches · {limits.maxCommitsPerBranch} commits/branch
        </div>
      </footer>
    </div>
  );
}
