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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F161B]/35 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#BE185D]/20 bg-[#FFFFFF] shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#BE185D]/12 bg-[#FDF0F4] px-5 py-3.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileCode className="h-4 w-4 shrink-0 text-[#DB2777]" />
            <span className="truncate font-mono-code text-xs font-semibold text-[#1F161B]">{filePath}</span>
            {highlightLine && (
              <span className="rounded bg-[#EDE9FE] px-2 py-0.5 font-mono-code text-[11px] text-[#7C3AED]">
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
              className="inline-flex items-center gap-1 rounded-lg border border-[#BE185D]/20 bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#6B5460] hover:text-[#1F161B]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#059669]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Path'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#6B5460] hover:bg-[#FCE4EC] hover:text-[#1F161B]"
              aria-label="Close file viewer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto bg-[#FFF7F9] p-4 font-mono-code text-xs leading-relaxed">
          {loading && (
            <div className="space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          )}
          {error && (
            <div className="rounded-lg border border-[#E11D48]/30 bg-[#FFF1F2] p-3 text-[#9F1239]">
              {error}
            </div>
          )}
          {!loading && !error && (
            <>
              {truncated && (
                <div className="mb-3 rounded border border-[#D97706]/30 bg-[#FFFBEB] px-3 py-1.5 text-[11px] text-[#92400E]">
                  Large file truncated at 60 KB for browser preview.
                </div>
              )}
              <table className="w-full border-collapse">
                <tbody>
                  {lines.map((line, i) => {
                    const lineNum = i + 1;
                    const isHighlighted = highlightLine === lineNum;
                    return (
                      <tr key={lineNum} className={isHighlighted ? 'bg-[#FCE4EC]' : 'hover:bg-[#FDF0F4]'}>
                        <td className="w-12 select-none pr-4 text-right text-[#6B5460]/60">{lineNum}</td>
                        <td className="whitespace-pre text-[#1F161B]">{line || ' '}</td>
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
