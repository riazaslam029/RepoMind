import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Plus,
  Sparkles,
  ExternalLink,
  Copy,
  RefreshCw,
  Send,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../lib/api.ts';
import { ModeBadge } from '../components/ui.tsx';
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

interface ConversationItem {
  id: string;
  title: string;
  messages: MessageItem[];
}

export function ChatView({
  repo,
  selectedCommitHash,
  selectedModuleId,
  prefillQuestion,
  onClearPrefill,
  onNavigateCitation,
  onNotify,
}: {
  repo: RepositoryAnalysis;
  selectedCommitHash: string;
  selectedModuleId: string;
  prefillQuestion: string | null;
  onClearPrefill: () => void;
  onNavigateCitation: (citation: Citation) => void;
  onNotify: (msg: string) => void;
}) {
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeConvId, setActiveConvId] = useState('conv-1');
  const [chatInput, setChatInput] = useState('');
  const [chatScope, setChatScope] = useState<'global' | 'commit' | 'module'>('global');
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setConversations([
      {
        id: 'conv-1',
        title: `${repo.repoName} Investigation`,
        messages: [
          {
            id: 'm-welcome',
            role: 'assistant',
            text: `Indexed ${repo.stats.totalCommits} commits, ${repo.stats.totalBranches} branches, and ${repo.stats.totalModules} modules in ${repo.name}. Ask any question—every answer cites real commits or files, and explicitly states when information is missing.`,
            mode: 'deterministic',
            citations: [],
          },
        ],
      },
    ]);
    setActiveConvId('conv-1');
  }, [repo.id, repo.name, repo.repoName, repo.stats.totalCommits, repo.stats.totalBranches, repo.stats.totalModules]);

  const activeConversation =
    conversations.find(c => c.id === activeConvId) || conversations[0];

  const suggestedQuestions = useMemo(() => {
    const firstMod = repo.dependencies.modules[0]?.name || 'the core module';
    return [
      `Explain the architecture of ${repo.name}.`,
      `Which files changed most frequently?`,
      `Which modules depend on ${firstMod}?`,
      `Why did the developer choose the current stack over alternatives?`,
    ];
  }, [repo]);

  const sendChatMessage = async (textToSend?: string) => {
    const trimmed = (textToSend ?? chatInput).trim();
    if (!trimmed || isStreaming) return;

    const userMsg: MessageItem = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    setConversations(prev =>
      prev.map(c =>
        c.id === activeConvId
          ? {
              ...c,
              title: c.messages.length <= 1 ? trimmed.slice(0, 30) : c.title,
              messages: [...c.messages, userMsg],
            }
          : c
      )
    );
    if (!textToSend) setChatInput('');
    setIsStreaming(true);

    try {
      const res = await api.askChat(repo.id, trimmed, {
        type: chatScope,
        commitHash: chatScope === 'commit' ? selectedCommitHash : undefined,
        moduleId: chatScope === 'module' ? selectedModuleId : undefined,
      });

      const botMsg: MessageItem = {
        id: `b-${Date.now()}`,
        role: 'assistant',
        text: res.answer,
        mode: res.mode,
        model: res.model,
        evidenceSummary: res.evidenceSummary,
        insufficientEvidence: res.insufficientEvidence,
        citations: res.citations,
      };
      setConversations(prev =>
        prev.map(c => (c.id === activeConvId ? { ...c, messages: [...c.messages, botMsg] } : c))
      );
    } catch (err) {
      const errMsg: MessageItem = {
        id: `e-${Date.now()}`,
        role: 'assistant',
        text: `Unable to query repository assistant: ${err instanceof Error ? err.message : 'Unknown error'}`,
        insufficientEvidence: true,
      };
      setConversations(prev =>
        prev.map(c => (c.id === activeConvId ? { ...c, messages: [...c.messages, errMsg] } : c))
      );
    } finally {
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    if (prefillQuestion) {
      setChatInput(prefillQuestion);
      onClearPrefill();
    }
  }, [prefillQuestion, onClearPrefill]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [activeConversation?.messages.length, isStreaming]);

  return (
    <div className="anim-fade-up grid gap-5 lg:grid-cols-12">
      {/* Left: Conversations & Suggested Questions */}
      <div className="rm-card flex flex-col gap-4 rounded-2xl p-4 lg:col-span-3">
        <button
          type="button"
          onClick={() => {
            const id = `conv-${Date.now()}`;
            setConversations(prev => [{ id, title: 'New Investigation', messages: [] }, ...prev]);
            setActiveConvId(id);
          }}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#DB2777] px-3 py-2.5 text-xs font-semibold text-white hover:bg-[#BE185D]"
        >
          <Plus className="h-3.5 w-3.5" /> New Conversation
        </button>

        <div>
          <div className="mb-2 font-mono-code text-[11px] text-[#6B5460]">CONVERSATIONS</div>
          <div className="space-y-1">
            {conversations.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveConvId(c.id)}
                className={`w-full truncate rounded-lg px-3 py-2 text-left text-xs ${
                  c.id === activeConvId
                    ? 'bg-[#FCE4EC] font-semibold text-[#DB2777]'
                    : 'text-[#6B5460] hover:bg-[#FFF7F9]'
                }`}
              >
                {c.title}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-[#BE185D]/12 pt-3">
          <div className="mb-2 font-mono-code text-[11px] text-[#6B5460]">SUGGESTED QUESTIONS</div>
          <div className="space-y-1.5">
            {suggestedQuestions.map(q => (
              <button
                key={q}
                type="button"
                onClick={() => sendChatMessage(q)}
                disabled={isStreaming}
                className="w-full rounded-lg border border-[#BE185D]/12 bg-[#FFF7F9] p-2.5 text-left text-xs text-[#6B5460] transition-colors hover:bg-[#FCE4EC] hover:text-[#1F161B] disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Center: Chat Stream */}
      <div className="rm-card flex h-[640px] flex-col rounded-2xl lg:col-span-6">
        <div className="flex items-center justify-between rounded-t-2xl border-b border-[#BE185D]/12 bg-[#FDF0F4]/60 px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#DB2777]" />
            <span className="font-display text-sm font-semibold text-[#1F161B]">
              RepoMind AI — Your Codebase Expert
            </span>
          </div>
          {activeConversation?.messages[activeConversation.messages.length - 1]?.mode && (
            <ModeBadge
              mode={activeConversation.messages[activeConversation.messages.length - 1].mode!}
              model={activeConversation.messages[activeConversation.messages.length - 1].model}
            />
          )}
        </div>

        <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4">
          {activeConversation?.messages.map(m => (
            <div key={m.id} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'rounded-br-sm bg-[#DB2777] text-white'
                    : 'rounded-bl-sm border border-[#BE185D]/15 bg-[#FFF7F9] text-[#1F161B]'
                }`}
              >
                {m.role === 'assistant' && m.mode && (
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <ModeBadge mode={m.mode} model={m.model} />
                    {m.insufficientEvidence && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#D97706]/35 bg-[#FFFBEB] px-2 py-0.5 font-mono-code text-[10px] text-[#D97706]">
                        <AlertTriangle className="h-3 w-3" /> Insufficient Evidence
                      </span>
                    )}
                  </div>
                )}

                <p className="whitespace-pre-line">{m.text}</p>

                {m.evidenceSummary && (
                  <div className="mt-2 border-t border-[#BE185D]/10 pt-2 font-mono-code text-[11px] text-[#6B5460]">
                    {m.evidenceSummary}
                  </div>
                )}

                {m.citations && m.citations.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#BE185D]/12 pt-2.5">
                    {m.citations.map((ev, idx) => (
                      <button
                        key={`${ev.type}-${ev.id}-${idx}`}
                        type="button"
                        onClick={() => onNavigateCitation(ev)}
                        className="inline-flex items-center gap-1 rounded-md border border-[#0284C7]/30 bg-[#E0F2FE] px-2 py-1 font-mono-code text-[11px] text-[#0284C7] hover:bg-[#BAE6FD]"
                      >
                        <ExternalLink className="h-3 w-3 shrink-0" />
                        <span className="max-w-[220px] truncate">{ev.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {m.role === 'assistant' && (
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(m.text).catch(() => {});
                    onNotify('Answer copied');
                  }}
                  className="mt-1 inline-flex items-center gap-1 px-1 text-[11px] text-[#6B5460] hover:text-[#1F161B]"
                >
                  <Copy className="h-3 w-3" /> Copy
                </button>
              )}
            </div>
          ))}
          {isStreaming && (
            <div className="flex items-center gap-2 font-mono-code text-xs text-[#DB2777]">
              <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Searching commits, diffs &amp; module graph...
            </div>
          )}
        </div>

        <div className="rounded-b-2xl border-t border-[#BE185D]/12 bg-[#FDF0F4]/60 p-3.5">
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] text-[#6B5460]">Scope:</span>
            {[
              { id: 'global', label: 'Entire Repo' },
              { id: 'commit', label: `Commit (${selectedCommitHash.slice(0, 7) || 'none'})` },
              { id: 'module', label: `Module (${selectedModuleId || 'none'})` },
            ].map(s => (
              <button
                key={s.id}
                type="button"
                onClick={() => setChatScope(s.id as 'global' | 'commit' | 'module')}
                className={`rounded-md px-2.5 py-1 font-mono-code text-[11px] ${
                  chatScope === s.id
                    ? 'bg-[#DB2777] text-white'
                    : 'border border-[#BE185D]/15 bg-[#FFFFFF] text-[#6B5460]'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <form
            onSubmit={e => {
              e.preventDefault();
              sendChatMessage();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              placeholder="Ask about commits, dependencies, or files..."
              className="flex-1 rounded-xl border border-[#BE185D]/20 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1F161B] outline-none focus:border-[#DB2777]"
            />
            <button
              type="submit"
              disabled={isStreaming || !chatInput.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#DB2777] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#BE185D] disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {/* Right: Repository Context Panel */}
      <div className="rm-card space-y-4 rounded-2xl p-4 lg:col-span-3">
        <h3 className="font-display text-sm font-semibold text-[#1F161B]">Repository Context</h3>
        <div>
          <div className="mb-2 font-mono-code text-[11px] text-[#6B5460]">ACTIVE MODULES</div>
          <div className="space-y-1.5">
            {repo.dependencies.modules.slice(0, 5).map(m => (
              <button
                key={m.id}
                type="button"
                onClick={() => onNavigateCitation({ type: 'module', id: m.id, label: m.name })}
                className="w-full truncate rounded-lg bg-[#FFF7F9] px-2.5 py-2 text-left font-mono-code text-xs text-[#0284C7] hover:bg-[#FCE4EC]"
              >
                {m.name}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-2 font-mono-code text-[11px] text-[#6B5460]">RECENT COMMITS</div>
          <div className="space-y-1.5">
            {repo.commits.slice(0, 5).map(c => (
              <button
                key={c.hash}
                type="button"
                onClick={() => onNavigateCitation({ type: 'commit', id: c.hash, label: c.shortHash })}
                className="w-full truncate rounded-lg bg-[#FFF7F9] px-2.5 py-2 text-left text-xs hover:bg-[#FCE4EC]"
              >
                <span className="font-mono-code font-semibold text-[#DB2777]">{c.shortHash}</span>{' '}
                <span className="text-[#6B5460]">{c.subject}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
