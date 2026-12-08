import { useEffect, useState } from 'react';

export const MOTION = {
  ease: {
    expoOut: 'easeOutExpo',
    silk: 'cubicBezier(0.22, 1, 0.36, 1)',
    snap: 'cubicBezier(0.16, 1, 0.3, 1)',
  },
  dur: {
    micro: 200,
    ui: 340,
    panel: 520,
    draw: 800,
    morph: 900,
  },
};

export interface AnimeInstance {
  (params: Record<string, unknown>): unknown;
  timeline: (params?: Record<string, unknown>) => {
    add: (params: Record<string, unknown>, offset?: string) => unknown;
  };
  remove: (targets: unknown) => void;
  stagger: (val: number) => unknown;
  setDashoffset: unknown;
}

declare global {
  interface Window {
    anime?: AnimeInstance;
  }
}

export function useAnimeLoader(): AnimeInstance | null {
  const [ready, setReady] = useState(
    () => typeof window !== 'undefined' && typeof window.anime === 'function'
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (typeof window.anime === 'function') {
      setReady(true);
      return;
    }
    const existing = document.querySelector('script[data-animejs="3.2.2"]');
    if (existing) {
      const onLoad = () => setReady(true);
      existing.addEventListener('load', onLoad);
      return () => existing.removeEventListener('load', onLoad);
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.2/anime.min.js';
    script.async = true;
    script.dataset.animejs = '3.2.2';
    script.onload = () => setReady(true);
    document.head.appendChild(script);
  }, []);

  return ready && typeof window !== 'undefined' ? window.anime || null : null;
}
