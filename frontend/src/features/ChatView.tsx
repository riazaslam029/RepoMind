import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Send,
  GitCommit,
  Boxes,
  FileCode2,
  AlertTriangle,
  Bot,
  User,
} from 'lucide-react';
import { api } from '../lib/api.ts';
import { Card, CardHeader, ModeBadge } from '../components/ui.tsx';
import type { AIMode, Citation, RepositoryAnalysis } from '../../../shared/types.ts';

interface MessageItem {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode?: AIMode;
  model?: string;
  evidenceSummary?: string;
  insufficientEvidence?: boolean;
  citations?: Citation[];
}

export function ChatView({
  repo,
  selectedCommitHash,
  selectedModuleId,
  prefillQuestion,
  onClearPrefill,
  onNavigateCitation,
}: {
  repo: RepositoryAnalysis;
  selectedCommitHash: string;
  selectedModuleId: string;
  prefillQuestion: string | null;
  onClearPrefill: () => void;
  onNavigateCitation: (citation: Citation) => void;
}) {
  const [scope, setScope] = useState<'global' | 'commit' | 'module'>('global');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Reset welcome message when repository changes
  useEffect(() => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: `RepoMind AI — Your Codebase Expert is ready for ${repo.name}. Indexed ${repo.stats.totalCommits} commits, ${repo.stats.totalBranches} branches, ${repo.stats.totalModules} modules, and ${repo.stats.totalFiles} files. Every answer cites real repository evidence.`,
        mode: 'deterministic',
      },
    ]);
  }, [repo.id, repo.name, repo.stats.totalCommits, repo.stats.totalBranches, repo.stats.totalModules, repo.stats.totalFiles]);

  // Handle prefilled question from Commit / Module / Onboarding buttons
  useEffect(() => {
    if (prefillQuestion) {
      setInput(prefillQuestion);
      onClearPrefill();
    }
  }, [prefillQuestion, onClearPrefill]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const starterPrompts = useMemo(() => {
    const firstMod = repo.dependencies.modules[0]?.name || 'the core module';
    const firstCommit = repo.commits[0];
    return [
      `Explain the architecture of ${repo.name}.`,
      `Which files changed most frequently?`,
      `Which modules depend on ${firstMod}?`,
      firstCommit
        ? `What changed in ${firstCommit.shortHash} and who authored it?`
        : 'Who contributed to this repository?',
      `Why was the primary framework or database chosen over alternatives?`,
    ];
  }, [repo]);

  const sendQuestion = async (qText: string) => {
    const trimmed = qText.trim();
    if (!trimmed || loading) return;

    const userMsg: MessageItem = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.askChat(repo.id, trimmed, {
        type: scope,
        commitHash: scope === 'commit' ? selectedCommitHash : undefined,
        moduleId: scope === 'module' ? selectedModuleId : undefined,
      });

      setMessages(prev => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.answer,
          mode: res.mode,
          model: res.model,
          evidenceSummary: res.evidenceSummary,
          insufficientEvidence: res.insufficientEvidence,
          citations: res.citations,
        },
      ]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: `Unable to query repository assistant: ${err instanceof Error ? err.message : 'Unknown error'}`,
          insufficientEvidence: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Card className="flex h-[calc(100vh-12.5rem)] min-h-[540px] flex-col overflow-hidden">
        <CardHeader
          title="RepoMind AI — Your Codebase Expert"
          subtitle="Grounded RAG assistant · Cites real commits, modules, and source files"
          right={
            <span className="font-mono text-[11px] text-slate-400">
              Active Repo: {repo.name}
            </span>
          }
        />

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map(m => (
            <div
              key={m.id}
              className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {m.role === 'assistant' && (
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/15 text-violet-300">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-gradient-to-r from-electric-600 to-violet-600 text-white'
                    : 'border border-slate-800 bg-navy-950/90 text-slate-100'
                }`}
              >
                {m.role === 'assistant' && m.mode && (
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <ModeBadge mode={m.mode} model={m.model} />
                    {m.insufficientEvidence && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] text-amber-300">
                        <AlertTriangle className="h-3 w-3" />
                        Insufficient Evidence
                      </span>
                    )}
                  </div>
                )}

                <div className="whitespace-pre-wrap text-[13px]">{m.text}</div>

                {m.evidenceSummary && (
                  <div className="mt-2.5 border-t border-slate-800/80 pt-2 font-mono text-[11px] text-slate-400">
                    {m.evidenceSummary}
                  </div>
                )}

                {m.citations && m.citations.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-slate-800/80 pt-2.5">
                    {m.citations.map((c, idx) => {
                      const Icon =
                        c.type === 'commit' ? GitCommit : c.type === 'module' ? Boxes : FileCode2;
                      return (
                        <button
                          key={`${c.type}-${c.id}-${idx}`}
                          type="button"
                          onClick={() => onNavigateCitation(c)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-navy-900 px-2.5 py-1 font-mono text-[11px] text-electric-300 transition hover:border-electric-400 hover:bg-slate-800"
                        >
                          <Icon className="h-3 w-3 shrink-0" />
                          <span className="max-w-[240px] truncate">{c.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {m.role === 'user' && (
                <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-200">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/15 text-violet-300">
                <Bot className="h-4 w-4 animate-pulse" />
              </div>
              <div className="rounded-2xl border border-slate-800 bg-navy-950 px-4 py-3 font-mono text-xs text-slate-400">
                Retrieving commits, diffs, and source evidence...
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="border-t border-slate-800 bg-navy-900/95 p-4">
          <div className="mb-2.5 flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] text-slate-400">Context Scope:</span>
            {[
              { id: 'global', label: 'Entire Repo (Auto-Search)' },
              { id: 'commit', label: `Selected Commit (${selectedCommitHash.slice(0, 7)})` },
              { id: 'module', label: `Selected Module (${selectedModuleId})` },
            ].map(s => (
              <button
                key={s.id}
                type="button"
                onClick={() => setScope(s.id as 'global' | 'commit' | 'module')}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] transition ${
                  scope === s.id
                    ? 'border-electric-400 bg-electric-500/15 text-electric-300'
                    : 'border-slate-700 bg-navy-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="mb-3 flex flex-wrap gap-1.5">
            {starterPrompts.map(p => (
              <button
                key={p}
                type="button"
                onClick={() => sendQuestion(p)}
                disabled={loading}
                className="rounded-full border border-slate-800 bg-navy-950 px-3 py-1 text-[11px] text-slate-300 transition hover:border-violet-400 hover:text-white disabled:opacity-50"
              >
                {p}
              </button>
            ))}
          </div>

          <form
            onSubmit={e => {
              e.preventDefault();
              sendQuestion(input);
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ask who added a feature, what changed between commits, or what depends on a file..."
              className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-navy-950 px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-electric-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric-500 to-violet-600 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              Ask
            </button>
          </form>
        </div>
      </Card>
    </div>
  );
}
