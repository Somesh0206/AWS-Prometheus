import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookMarked,
  CheckCircle2,
  Copy,
  Database,
  Download,
  KeyRound,
  Send,
  SlidersHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CopilotMessage,
  CredentialAsset,
  DecisionNode,
  HandoverDossier,
  RagCitation,
  VaultTab,
} from '../types/vault';
import {
  buildVaultCorpus,
  generateAlumniRagAnswer,
  GroundingScope,
} from '../utils/ragEngine';
import { ModalDialog } from './ModalDialog';

interface AskAlumniCopilotProps {
  dossiers: HandoverDossier[];
  decisions: DecisionNode[];
  credentials: CredentialAsset[];
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  onJumpToModule: (tab: VaultTab) => void;
  onNotify: (msg: string) => void;
}

const SUGGESTED_PROMPTS = [
  'Draft a sponsorship pitch to local tech companies using the exact metrics and lessons from our 2025 fest',
  'Who was our reliable sound vendor and why did we blacklist Apex Audio?',
  'Where are the production API keys stored and how did we fix the 2025 AWS outage?',
  'What Instagram, Canva, and sponsor SLA mistakes happened last year?',
];

export const AskAlumniCopilot: React.FC<AskAlumniCopilotProps> = ({
  dossiers,
  decisions,
  credentials,
  pendingPrompt,
  onConsumePendingPrompt,
  onJumpToModule,
  onNotify,
}) => {
  const [scope, setScope] = useState<GroundingScope>('all');
  const [query, setQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedCitation, setSelectedCitation] = useState<RagCitation | null>(null);
  const [corpusModalOpen, setCorpusModalOpen] = useState<boolean>(false);
  const [llmModalOpen, setLlmModalOpen] = useState<boolean>(false);
  const [geminiApiKey, setGeminiApiKey] = useState<string>(() => {
    try {
      return localStorage.getItem('hv_gemini_key') ?? '';
    } catch {
      return '';
    }
  });

  const [messages, setMessages] = useState<CopilotMessage[]>([
    {
      id: 'welcome-rag',
      role: 'assistant',
      timestamp: 'Ready',
      content:
        '### Ask the Alumni — Strictly Grounded Institutional Co-Pilot\nAsk me anything about past fests, sponsorship metrics, vendor contacts, cloud outages, or credential handovers. Every claim is cited directly to verified club records—including any new dossiers or post-mortems you publish.',
      citations: [],
    },
  ]);

  const endRef = useRef<HTMLDivElement | null>(null);

  const liveCorpus = useMemo(
    () => buildVaultCorpus(dossiers, decisions, credentials, scope),
    [dossiers, decisions, credentials, scope]
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const executeQuery = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || isLoading) return;

    const userMsg: CopilotMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setQuery('');
    setIsLoading(true);

    // Subtle retrieval latency for realistic telemetry UX
    await new Promise((r) => window.setTimeout(r, 260));

    const result = await generateAlumniRagAnswer({
      query: trimmed,
      dossiers,
      decisions,
      credentials,
      scope,
      geminiApiKey,
    });

    const assistantMsg: CopilotMessage = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: result.content,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      citations: result.citations,
      retrievalMeta: {
        chunksScanned: result.chunksScanned,
        topScore: result.citations[0]?.score ?? 0,
        mode: result.mode,
      },
    };

    setMessages((prev) => [...prev, assistantMsg]);
    if (result.citations[0]) {
      setSelectedCitation(result.citations[0]);
    }
    setIsLoading(false);
  };

  // Auto-run cross-module prompt (e.g. from Decision-Graph "Ask Alumni About This Case")
  useEffect(() => {
    if (pendingPrompt) {
      executeQuery(pendingPrompt);
      onConsumePendingPrompt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (geminiApiKey.trim()) {
        localStorage.setItem('hv_gemini_key', geminiApiKey.trim());
        onNotify('Saved Gemini API key locally for live RAG synthesis.');
      } else {
        localStorage.removeItem('hv_gemini_key');
        onNotify('Cleared API key — using built-in zero-key Vault RAG engine.');
      }
    } catch {
      onNotify('Could not persist key in localStorage.');
    }
    setLlmModalOpen(false);
  };

  const handleCopyMessage = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Copied grounded alumni briefing to clipboard.');
    } catch {
      onNotify('Clipboard access blocked.');
    }
  };

  const handleExportBrief = (msg: CopilotMessage) => {
    const citeSection = (msg.citations ?? [])
      .map((c) => `[${c.index}] ${c.sourceTitle} (${c.author}, ${c.year})`)
      .join('\n');
    const md = `${msg.content}\n\n---\n### Verified Vault Sources\n${citeSection}`;
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `alumni-rag-brief-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Exported grounded playbook note (.md).');
  };

  const renderMarkdownBlock = (
    text: string,
    citations: RagCitation[] = []
  ) => {
    const lines = text.split('\n');
    return (
      <div className="space-y-2 text-sm leading-relaxed">
        {lines.map((line, idx) => {
          if (!line.trim()) return <div key={idx} className="h-1" />;
          if (line.startsWith('### ')) {
            return (
              <h4 key={idx} className="font-editorial text-lg font-semibold pt-1">
                {line.slice(4)}
              </h4>
            );
          }

          const isQuote = line.startsWith('> ');
          const isBullet = line.startsWith('- ') || /^\d+\.\s/.test(line);
          const clean = isQuote ? line.slice(2) : line;

          // Inline bold, code, and clickable [n] citation pills
          const parts = clean.split(/(\[\d+\]|\*\*[^*]+\*\*|`[^`]+`)/g);
          const rendered = parts.map((part, pIdx) => {
            const citeMatch = part.match(/^\[(\d+)\]$/);
            if (citeMatch) {
              const num = Number(citeMatch[1]);
              const found = citations.find((c) => c.index === num);
              return (
                <button
                  key={pIdx}
                  type="button"
                  onClick={() => found && setSelectedCitation(found)}
                  title={found ? `Inspect source: ${found.sourceTitle}` : 'Source'}
                  className="inline-flex items-center justify-center font-mono-tech text-[10px] font-bold px-1.5 py-0.5 mx-0.5 rounded cursor-pointer align-baseline transition-transform hover:scale-105"
                  style={{
                    backgroundColor: 'var(--accent-cobalt-soft)',
                    color: 'var(--accent-cobalt)',
                    border: '1px solid var(--accent-cobalt)',
                  }}
                >
                  [{num}]
                </button>
              );
            }
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={pIdx}>{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith('`') && part.endsWith('`')) {
              return (
                <code
                  key={pIdx}
                  className="font-mono-tech text-xs px-1.5 py-0.5 rounded"
                  style={{ backgroundColor: 'var(--bg-subtle)' }}
                >
                  {part.slice(1, -1)}
                </code>
              );
            }
            return <React.Fragment key={pIdx}>{part}</React.Fragment>;
          });

          if (isQuote) {
            return (
              <div
                key={idx}
                className="pl-3.5 py-0.5 border-l-2 text-xs sm:text-sm"
                style={{
                  borderLeftColor: 'var(--accent-cobalt)',
                  backgroundColor: 'var(--bg-canvas)',
                }}
              >
                {rendered}
              </div>
            );
          }

          return (
            <p key={idx} className={isBullet ? 'pl-2' : undefined}>
              {rendered}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* Header & Grounding Controls */}
      <div className="vault-card-strong p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="stamp-badge"
                style={{
                  color: 'var(--accent-emerald)',
                  backgroundColor: 'var(--accent-emerald-soft)',
                }}
              >
                <CheckCircle2 className="w-3 h-3" />
                ZERO-HALLUCINATION RAG · {liveCorpus.length} CHUNKS INDEXED
              </span>
              {geminiApiKey.trim() && (
                <span
                  className="stamp-badge"
                  style={{
                    color: 'var(--accent-cobalt)',
                    backgroundColor: 'var(--accent-cobalt-soft)',
                  }}
                >
                  LIVE GEMINI CONNECTED
                </span>
              )}
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
              “Ask the Alumni” RAG Co-Pilot
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--ink-secondary)' }}>
              Query the Vault in plain English—strictly grounded in verified senior dossiers,
              post-mortems, budgets, and access records with clickable citations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCorpusModalOpen(true)}
              className="vault-btn vault-btn-ghost px-3 py-2 text-xs"
            >
              <Database className="w-3.5 h-3.5" />
              Inspect Index ({liveCorpus.length})
            </button>
            <button
              type="button"
              onClick={() => setLlmModalOpen(true)}
              className="vault-btn vault-btn-ghost px-3 py-2 text-xs"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              LLM Mode
            </button>
            <button
              type="button"
              onClick={() => {
                setMessages((prev) => [prev[0]]);
                setSelectedCitation(null);
                onNotify('Cleared co-pilot conversation.');
              }}
              className="vault-btn vault-btn-ghost px-3 py-2 text-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
        </div>

        {/* Scope Selector + Suggested Prompts */}
        <div className="pt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-tech text-[11px] uppercase" style={{ color: 'var(--ink-muted)' }}>
              Grounding Scope:
            </span>
            {(
              [
                ['all', 'All Verified Records'],
                ['dossiers', 'Exit Dossiers'],
                ['decisions', 'Decision-Graph'],
                ['credentials', 'Credential Vault'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setScope(val)}
                className="px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer"
                style={{
                  backgroundColor:
                    scope === val ? 'var(--ink-primary)' : 'var(--bg-canvas)',
                  color:
                    scope === val ? 'var(--bg-surface)' : 'var(--ink-secondary)',
                  borderColor:
                    scope === val ? 'var(--ink-primary)' : 'var(--border-hairline)',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {SUGGESTED_PROMPTS.map((sp, i) => (
              <button
                key={i}
                type="button"
                onClick={() => executeQuery(sp)}
                className="text-left text-xs px-3 py-2 rounded-lg border cursor-pointer transition-colors hover:opacity-85"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--ink-primary)',
                }}
              >
                <Sparkles className="w-3 h-3 inline mr-1.5" style={{ color: 'var(--accent-vermilion)' }} />
                {sp}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Split: Grounded Chat (Left) + Source Verification Inspector (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 vault-card flex flex-col overflow-hidden min-h-[520px]">
          <div className="flex-1 p-4 space-y-4 overflow-y-auto max-h-[470px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono-tech text-[10px] uppercase" style={{ color: 'var(--ink-muted)' }}>
                    {msg.role === 'user' ? 'Incoming Junior' : 'Alumni RAG Engine'} · {msg.timestamp}
                  </span>
                  {msg.retrievalMeta && (
                    <span
                      className="font-mono-tech text-[10px] px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: 'var(--accent-emerald-soft)',
                        color: 'var(--accent-emerald)',
                      }}
                    >
                      {msg.retrievalMeta.chunksScanned} chunks · {msg.retrievalMeta.topScore}% match
                    </span>
                  )}
                </div>

                <div
                  className="max-w-[94%] rounded-xl px-4 py-3.5 border"
                  style={
                    msg.role === 'user'
                      ? {
                          backgroundColor: 'var(--ink-primary)',
                          color: 'var(--bg-surface)',
                          borderColor: 'var(--ink-primary)',
                        }
                      : {
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--ink-primary)',
                          borderColor: 'var(--border-hairline)',
                        }
                  }
                >
                  {msg.role === 'user' ? (
                    <p className="text-sm">{msg.content}</p>
                  ) : (
                    <>
                      {renderMarkdownBlock(msg.content, msg.citations)}

                      {/* Citation Chips & Actions */}
                      {msg.citations && msg.citations.length > 0 && (
                        <div
                          className="mt-4 pt-3 border-t space-y-2"
                          style={{ borderColor: 'var(--border-hairline)' }}
                        >
                          <div className="font-mono-tech text-[10px] uppercase font-bold" style={{ color: 'var(--ink-muted)' }}>
                            Verified Source Citations (click to inspect):
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.citations.map((c) => {
                              const active =
                                selectedCitation?.sourceId === c.sourceId &&
                                selectedCitation?.index === c.index;
                              return (
                                <button
                                  key={`${msg.id}-${c.index}`}
                                  type="button"
                                  onClick={() => setSelectedCitation(c)}
                                  className="text-left text-[11px] font-mono-tech px-2.5 py-1 rounded-md border cursor-pointer transition-colors"
                                  style={{
                                    backgroundColor: active
                                      ? 'var(--accent-cobalt)'
                                      : 'var(--bg-canvas)',
                                    color: active ? '#ffffff' : 'var(--ink-primary)',
                                    borderColor: active
                                      ? 'var(--accent-cobalt)'
                                      : 'var(--border-hairline)',
                                  }}
                                >
                                  [{c.index}] {c.sourceTitle}
                                </button>
                              );
                            })}
                          </div>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.content)}
                              className="vault-btn vault-btn-ghost px-2.5 py-1 text-[11px]"
                            >
                              <Copy className="w-3 h-3" />
                              Copy
                            </button>
                            <button
                              type="button"
                              onClick={() => handleExportBrief(msg)}
                              className="vault-btn vault-btn-ghost px-2.5 py-1 text-[11px]"
                            >
                              <Download className="w-3 h-3" />
                              Save Playbook (.MD)
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 font-mono-tech text-xs" style={{ color: 'var(--accent-cobalt)' }}>
                <Sparkles className="w-4 h-4 animate-spin" />
                Retrieving grounded chunks from {liveCorpus.length} verified records…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              executeQuery(query);
            }}
            className="p-3 border-t flex items-center gap-2"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-subtle)',
            }}
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything grounded in past club dossiers, budgets, or post-mortems..."
              className="flex-1 px-3.5 py-2.5 rounded-lg border text-sm"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            />
            <button
              type="submit"
              disabled={!query.trim() || isLoading}
              className="vault-btn vault-btn-primary px-4 py-2.5 text-sm"
            >
              <Send className="w-4 h-4" />
              Ask
            </button>
          </form>
        </div>

        {/* Right: Source Verification Inspector */}
        <div className="xl:col-span-4 vault-card-strong flex flex-col overflow-hidden">
          <div
            className="px-4 py-3 border-b flex items-center justify-between"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-subtle)',
            }}
          >
            <span className="font-mono-tech text-xs font-bold uppercase flex items-center gap-1.5">
              <BookMarked className="w-4 h-4" style={{ color: 'var(--accent-cobalt)' }} />
              SOURCE VERIFICATION INSPECTOR
            </span>
          </div>

          <div className="p-4 flex-1">
            {!selectedCitation ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                <BookMarked className="w-9 h-9 mb-3" style={{ color: 'var(--ink-muted)' }} />
                <h4 className="font-editorial text-lg font-semibold">
                  Click Any Citation [1]
                </h4>
                <p className="text-xs mt-1.5" style={{ color: 'var(--ink-secondary)' }}>
                  Verify the exact primary dossier, post-mortem, or credential record behind
                  every AI answer.
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="stamp-badge"
                    style={{
                      color: 'var(--accent-cobalt)',
                      backgroundColor: 'var(--accent-cobalt-soft)',
                    }}
                  >
                    SOURCE [{selectedCitation.index}] · {selectedCitation.sourceType}
                  </span>
                  <span className="font-mono-tech text-xs font-bold" style={{ color: 'var(--accent-emerald)' }}>
                    {selectedCitation.score}% MATCH
                  </span>
                </div>

                <div>
                  <h4 className="font-editorial text-lg font-semibold leading-snug">
                    {selectedCitation.sourceTitle}
                  </h4>
                  <p className="font-mono-tech text-[11px] mt-1" style={{ color: 'var(--ink-muted)' }}>
                    Recorded by {selectedCitation.author} · {selectedCitation.year}
                  </p>
                </div>

                <div
                  className="p-3.5 rounded-xl border text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <div className="font-mono-tech text-[10px] uppercase font-bold mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                    Verbatim Indexed Record
                  </div>
                  {selectedCitation.snippet}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const targetTab: VaultTab =
                      selectedCitation.sourceType === 'dossier'
                        ? 'interview'
                        : selectedCitation.sourceType === 'decision'
                        ? 'graph'
                        : 'credentials';
                    onJumpToModule(targetTab);
                  }}
                  className="vault-btn vault-btn-primary w-full py-2 text-xs"
                >
                  Open Full Record in{' '}
                  {selectedCitation.sourceType === 'dossier'
                    ? 'Exit Dossiers'
                    : selectedCitation.sourceType === 'decision'
                    ? 'Decision-Graph'
                    : 'Credential Vault'}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Inspect Indexed Corpus Modal */}
      <ModalDialog
        open={corpusModalOpen}
        onClose={() => setCorpusModalOpen(false)}
        title={`Indexed Vault Corpus (${liveCorpus.length} Verified Chunks)`}
        subtitle="Automatically stays in sync whenever you seal a dossier, log a post-mortem, or scan credentials"
      >
        <div className="space-y-2.5 text-xs">
          {liveCorpus.map((chunk, idx) => (
            <div
              key={`${chunk.sourceId}-${idx}`}
              className="p-3 rounded-lg border"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] font-bold">
                <span>{chunk.sourceTitle}</span>
                <span style={{ color: 'var(--accent-cobalt)' }}>
                  {chunk.sourceType.toUpperCase()} · {chunk.year}
                </span>
              </div>
              <p className="mt-1 line-clamp-3" style={{ color: 'var(--ink-secondary)' }}>
                {chunk.text}
              </p>
            </div>
          ))}
        </div>
      </ModalDialog>

      {/* Optional Live Gemini API Key Modal */}
      <ModalDialog
        open={llmModalOpen}
        onClose={() => setLlmModalOpen(false)}
        title="Co-Pilot Synthesis Engine Settings"
        subtitle="Works 100% offline with built-in Vault RAG, or optionally enhance with your own Gemini API key"
      >
        <form onSubmit={handleSaveApiKey} className="space-y-4 text-sm">
          <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            By default, Handover Vault runs a zero-key client-side BM25 retrieval + deterministic
            synthesis engine so every feature works instantly with zero external dependencies. If
            you paste a Gemini API key below, retrieved Vault chunks are sent as strict grounding
            context to Gemini 2.0 Flash. Stored only in your browser’s localStorage.
          </p>
          <div>
            <label className="block font-mono-tech text-[11px] uppercase mb-1 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" /> Optional Gemini API Key
            </label>
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="AIza... (leave empty for built-in zero-key RAG)"
              className="w-full px-3 py-2 rounded-lg border font-mono-tech text-xs"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
              }}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setLlmModalOpen(false)}
              className="vault-btn vault-btn-ghost px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="vault-btn vault-btn-primary px-4 py-2 text-xs">
              Save Preference
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
