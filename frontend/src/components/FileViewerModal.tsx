import React, { useEffect, useState } from 'react';
import { X, FileCode, Copy, Check } from 'lucide-react';
import { api } from '../lib/api.ts';
import { Skeleton } from './ui.tsx';

export function FileViewerModal({
  repoId,
  filePath,
  highlightLine,
  onClose,
}: {
  repoId: string;
  filePath: string | null;
  highlightLine?: number;
  onClose: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState('');
  const [error, setError] = useState('');
  const [truncated, setTruncated] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!filePath) return;
    let active = true;
    setLoading(true);
    setError('');
    api
      .getFileContent(repoId, filePath)
      .then(res => {
        if (!active) return;
        setContent(res.content);
        setTruncated(res.truncated);
      })
      .catch(err => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to read file');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [repoId, filePath]);

  if (!filePath) return null;

  const lines = content.split(/\r?\n/);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-navy-900 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileCode className="h-4 w-4 shrink-0 text-electric-400" />
            <span className="truncate font-mono text-xs font-semibold text-slate-100">{filePath}</span>
            {highlightLine && (
              <span className="rounded bg-violet-500/20 px-2 py-0.5 font-mono text-[11px] text-violet-300">
                Line {highlightLine}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(filePath);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:border-slate-500"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Path'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              aria-label="Close file viewer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-navy-950 p-4 font-mono text-xs leading-relaxed">
          {loading && (
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          )}
          {error && <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-red-200">{error}</div>}
          {!loading && !error && (
            <>
              {truncated && (
                <div className="mb-3 rounded border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-[11px] text-amber-200">
                  Large file truncated at 60 KB for browser preview.
                </div>
              )}
              <table className="w-full border-collapse">
                <tbody>
                  {lines.map((line, i) => {
                    const lineNum = i + 1;
                    const isHighlighted = highlightLine === lineNum;
                    return (
                      <tr key={lineNum} className={isHighlighted ? 'bg-violet-500/20' : 'hover:bg-slate-900/60'}>
                        <td className="w-12 select-none pr-4 text-right text-slate-600">{lineNum}</td>
                        <td className="whitespace-pre text-slate-200">{line || ' '}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
