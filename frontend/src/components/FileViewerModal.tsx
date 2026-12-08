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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141110]/55 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="anim-modal-pop flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-[#141110] bg-[#faf3e4] shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#141110]/15 bg-[#ffffff] px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileCode className="h-4 w-4 shrink-0 text-[#ef4a23]" />
            <span className="truncate font-mono-code text-xs font-semibold text-[#141110]">{filePath}</span>
            {highlightLine && (
              <span className="rounded bg-[#ffd46e] px-2 py-0.5 font-mono-code text-[11px] font-semibold text-[#141110]">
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
              className="inline-flex items-center gap-1 rounded-lg border border-[#141110]/20 bg-[#faf3e4] px-2.5 py-1 text-xs text-[#141110] hover:bg-[#ffd46e]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#15803d]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Path'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#141110]/70 hover:bg-[#faf3e4] hover:text-[#141110]"
              aria-label="Close file viewer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[#141110] p-4 font-mono-code text-xs leading-relaxed text-[#faf3e4]">
          {loading && (
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4 bg-[#faf3e4]/15" />
              <Skeleton className="h-4 w-full bg-[#faf3e4]/15" />
              <Skeleton className="h-4 w-5/6 bg-[#faf3e4]/15" />
            </div>
          )}
          {error && (
            <div className="rounded-lg border border-[#ef4a23] bg-[#ef4a23]/20 p-3 text-[#fecaca]">
              {error}
            </div>
          )}
          {!loading && !error && (
            <>
              {truncated && (
                <div className="mb-3 rounded border border-[#ffd46e]/40 bg-[#ffd46e]/15 px-3 py-1.5 text-[11px] text-[#ffd46e]">
                  Large file truncated at 60 KB for browser preview.
                </div>
              )}
              <table className="w-full border-collapse">
                <tbody>
                  {lines.map((line, i) => {
                    const lineNum = i + 1;
                    const isHighlighted = highlightLine === lineNum;
                    return (
                      <tr key={lineNum} className={isHighlighted ? 'bg-[#ef4a23]/25' : 'hover:bg-[#faf3e4]/5'}>
                        <td className="w-12 select-none pr-4 text-right text-[#faf3e4]/40">{lineNum}</td>
                        <td className="whitespace-pre text-[#faf3e4]">{line || ' '}</td>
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
