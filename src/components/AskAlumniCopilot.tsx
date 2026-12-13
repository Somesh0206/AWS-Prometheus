import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookMarked,
  Copy,
  Database,
  Download,
  FileText,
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
  societyName?: string;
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
  societyName,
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
  const [spotlightKey, setSpotlightKey] = useState<number>(0);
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
        '### Ask Past Leads — Strictly Grounded Institutional Co-Pilot\nAsk me anything about past fests, sponsorship metrics, sound vendors, cloud outages, or shared logins. Every **Bedrock-synthesized answer** is highlighted with **amber citation pills** so you can verify the exact raw senior record on the right.',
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

  const selectCitationWithPulse = (citation: RagCitation) => {
    setSelectedCitation(citation);
    setSpotlightKey((k) => k + 1);
  };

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

    await new Promise((r) => window.setTimeout(r, 320));

    const result = await generateAlumniRagAnswer({
      query: trimmed,
      societyName,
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
        modelId: result.modelId,
      },
    };

    setMessages((prev) => [...prev, assistantMsg]);
    if (result.citations[0]) {
      selectCitationWithPulse(result.citations[0]);
    }
    setIsLoading(false);
  };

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
        onNotify('Saved API key locally for live synthesis.');
      } else {
        localStorage.removeItem('hv_gemini_key');
        onNotify('Cleared API key — using built-in Vault RAG engine.');
      }
    } catch {
      onNotify('Could not persist preference.');
    }
    setLlmModalOpen(false);
  };

  const handleCopyMessage = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onNotify('Copied grounded alumni answer to clipboard.');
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
    a.download = `alumni-advice-${Date.now()}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Saved playbook note (.md).');
  };

  const renderMarkdownBlock = (text: string, citations: RagCitation[] = []) => {
    const lines = text.split('\n');
    return (
      <div className="space-y-2 text-[14px] leading-relaxed">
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
                  onClick={() => found && selectCitationWithPulse(found)}
                  title={found ? `Inspect source: ${found.sourceTitle}` : 'Source'}
                  className="ai-citation-pill text-[10px] px-1.5 py-0.5 mx-0.5 align-baseline"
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
                className="pl-3.5 py-1 border-l-2 rounded-r-lg text-xs sm:text-sm"
                style={{
                  borderLeftColor: 'var(--accent-secondary)',
                  backgroundColor: 'var(--bg-warm-card)',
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
    <div className="space-y-6 animate-page-reveal">
      {/* Header Card */}
      <section className="vault-card p-6 animate-stagger-1">
        <div
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5 text-xs">
              <span className="ai-citation-pill px-3 py-1 text-[11px]">
                <Sparkles className="w-3.5 h-3.5" />
                Amber = AWS Bedrock AI Provenance • {liveCorpus.length} Verified Chunks
              </span>
              {geminiApiKey.trim() && (
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--accent-emerald-soft)',
                    color: 'var(--accent-emerald)',
                  }}
                >
                  Live Synthesis Connected
                </span>
              )}
            </div>
            <h1 className="font-editorial text-3xl font-bold tracking-tight">
              Ask Past Leads
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              Query verified alumni playbooks in plain English—strictly grounded in club records
              with clickable amber source citations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCorpusModalOpen(true)}
              className="vault-btn vault-btn-ghost px-3 py-2 text-xs"
            >
              <Database className="w-3.5 h-3.5" />
              Index ({liveCorpus.length})
            </button>
            <button
              type="button"
              onClick={() => setLlmModalOpen(true)}
              className="vault-btn vault-btn-ghost px-3 py-2 text-xs"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Engine Mode
            </button>
            <button
              type="button"
              onClick={() => {
                setMessages((prev) => [prev[0]]);
                setSelectedCitation(null);
                onNotify('Cleared conversation thread.');
              }}
              className="vault-btn vault-btn-ghost px-3 py-2 text-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          </div>
        </div>

        {/* Scope & Suggested Prompts */}
        <div className="pt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Grounding Scope:
            </span>
            {(
              [
                ['all', 'All Verified Records'],
                ['dossiers', 'Exit Playbooks'],
                ['decisions', 'Past Decisions'],
                ['credentials', 'Shared Accounts'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setScope(val)}
                className="px-3 py-1 rounded-full text-xs font-medium border cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    scope === val ? 'var(--espresso)' : 'var(--bg-warm-card)',
                  color:
                    scope === val ? 'var(--bg-surface)' : 'var(--text-secondary)',
                  borderColor:
                    scope === val ? 'var(--espresso)' : 'var(--border-subtle)',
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
                className="text-left text-xs px-3.5 py-2 rounded-full border cursor-pointer transition-all hover:-translate-y-0.5"
                style={{
                  backgroundColor: 'var(--bg-warm-card)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                <Sparkles
                  className="w-3 h-3 inline mr-1.5"
                  style={{ color: 'var(--accent-secondary)' }}
                />
                {sp}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Split Workspace: Grounded Chat (Left) + Raw Senior Source Verification (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-8 vault-card flex flex-col overflow-hidden min-h-[520px] animate-stagger-2">
          <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[470px]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                } animate-extract-pop`}
              >
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="text-[11px] font-medium" style={{ color: 'var(--text-muted)' }}>
                    {msg.role === 'user' ? 'Incoming Junior' : 'Bedrock Alumni Co-Pilot'} •{' '}
                    {msg.timestamp}
                  </span>
                  {msg.retrievalMeta && (
                    <span className="ai-citation-pill text-[10px] px-2.5 py-0.5">
                      <Sparkles className="w-3 h-3" />
                      {msg.retrievalMeta.chunksScanned} records scanned •{' '}
                      {msg.retrievalMeta.topScore}% match
                    </span>
                  )}
                </div>

                <div
                  className="max-w-[95%] rounded-2xl px-4 py-3.5 border"
                  style={
                    msg.role === 'user'
                      ? {
                          backgroundColor: 'var(--espresso)',
                          color: 'var(--bg-surface)',
                          borderColor: 'var(--espresso)',
                        }
                      : {
                          backgroundColor: 'var(--bg-surface)',
                          color: 'var(--text-primary)',
                          borderColor: 'var(--border-subtle)',
                        }
                  }
                >
                  {msg.role === 'user' ? (
                    <p className="text-sm">{msg.content}</p>
                  ) : (
                    <>
                      {msg.citations && msg.citations.length > 0 && (
                        <div className="ai-provenance-box px-3 py-1.5 mb-3 text-[11px] font-semibold flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          {msg.retrievalMeta?.mode === 'aws-bedrock'
                            ? `Live AWS Bedrock (${msg.retrievalMeta.modelId ?? 'Nova'}) • Grounded in ${msg.citations.length} Verified Club Records`
                            : `Vault RAG Synthesis (Bedrock-Ready) • Grounded in ${msg.citations.length} Verified Club Records`}
                        </div>
                      )}

                      {renderMarkdownBlock(msg.content, msg.citations)}

                      {msg.citations && msg.citations.length > 0 && (
                        <div
                          className="mt-4 pt-3 border-t space-y-2.5"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          <div
                            className="text-[11px] font-semibold"
                            style={{ color: 'var(--accent-amber-ink)' }}
                          >
                            Verified Source Citations (click any pill to inspect raw senior record):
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
                                  onClick={() => selectCitationWithPulse(c)}
                                  className={`ai-citation-pill text-[11px] px-2.5 py-1 ${
                                    active ? 'ai-citation-pill-active' : ''
                                  }`}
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
              <div className="ai-provenance-box animate-amber-shimmer inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                Retrieving &amp; verifying across {liveCorpus.length} senior records…
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              executeQuery(query);
            }}
            className="p-3.5 border-t flex items-center gap-2"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-warm-card)',
            }}
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything grounded in past club playbooks, budgets, or vendors..."
              className="vault-input flex-1 px-4 py-2.5 text-sm"
            />
            {/* Single Primary Terracotta CTA on Ask Past Leads page */}
            <button
              type="submit"
              disabled={!query.trim() || isLoading}
              className="vault-btn vault-btn-terracotta px-5 py-2.5 text-sm"
            >
              <Send className="w-4 h-4" />
              Ask
            </button>
          </form>
        </section>

        {/* Right: Raw Senior Document Source Verification Inspector */}
        <section
          key={spotlightKey}
          className={`xl:col-span-4 vault-card flex flex-col overflow-hidden animate-stagger-3 ${
            selectedCitation ? 'animate-spotlight' : ''
          }`}
        >
          <div
            className="px-5 py-3.5 border-b flex items-center justify-between"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-warm-card)',
            }}
          >
            <span className="text-xs font-semibold flex items-center gap-2">
              <BookMarked className="w-4 h-4" style={{ color: 'var(--accent-amber-ink)' }} />
              Raw Source Verification
            </span>
            <span className="font-mono-tech text-[10px]" style={{ color: 'var(--text-muted)' }}>
              UNEDITED RECORD
            </span>
          </div>

          <div className="p-5 flex-1">
            {!selectedCitation ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                  style={{
                    backgroundColor: 'var(--accent-tint)',
                    color: 'var(--accent-amber-ink)',
                  }}
                >
                  <FileText className="w-6 h-6" />
                </div>
                <h4 className="font-editorial text-lg font-semibold">
                  Click Any Amber Citation [1]
                </h4>
                <p className="text-xs mt-1.5 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  Instantly compare Bedrock-synthesized advice against the verbatim senior document
                  stored in the Vault.
                </p>
              </div>
            ) : (
              <div className="space-y-4 text-sm animate-extract-pop">
                <div className="flex items-center justify-between gap-2">
                  <span className="ai-citation-pill text-[10px] px-2.5 py-1">
                    SOURCE [{selectedCitation.index}] • {selectedCitation.sourceType.toUpperCase()}
                  </span>
                  <span
                    className="font-mono-tech text-xs font-bold"
                    style={{ color: 'var(--accent-emerald)' }}
                  >
                    {selectedCitation.score}% MATCH
                  </span>
                </div>

                <div>
                  <h4 className="font-editorial text-lg font-bold leading-snug">
                    {selectedCitation.sourceTitle}
                  </h4>
                  <p className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                    Authored by <strong>{selectedCitation.author}</strong> •{' '}
                    {selectedCitation.year}
                  </p>
                </div>

                {/* Pure white raw document card contrasting with Amber AI answers */}
                <div
                  className="p-4 rounded-xl border text-xs leading-relaxed"
                  style={{
                    backgroundColor: 'var(--bg-warm-card)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div
                    className="font-mono-tech text-[10px] font-bold uppercase mb-1.5"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Verbatim Senior Record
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
                  className="vault-btn vault-btn-ink w-full py-2.5 text-xs"
                >
                  Open Full Record in{' '}
                  {selectedCitation.sourceType === 'dossier'
                    ? 'Exit Interview'
                    : selectedCitation.sourceType === 'decision'
                    ? 'Past Decisions'
                    : 'Shared Accounts'}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Corpus Inspector Modal */}
      <ModalDialog
        open={corpusModalOpen}
        onClose={() => setCorpusModalOpen(false)}
        title={`Indexed Vault Corpus (${liveCorpus.length} Verified Chunks)`}
        subtitle="Automatically updates when you seal an Exit Interview, log a Past Decision, or add Shared Accounts"
      >
        <div className="space-y-2.5 text-xs">
          {liveCorpus.map((chunk, idx) => (
            <div key={`${chunk.sourceId}-${idx}`} className="vault-subcard p-3.5">
              <div className="flex items-center justify-between gap-2 font-semibold">
                <span>{chunk.sourceTitle}</span>
                <span className="ai-citation-pill text-[10px] px-2 py-0.5">
                  {chunk.sourceType.toUpperCase()} • {chunk.year}
                </span>
              </div>
              <p className="mt-1.5 line-clamp-3" style={{ color: 'var(--text-secondary)' }}>
                {chunk.text}
              </p>
            </div>
          ))}
        </div>
      </ModalDialog>

      {/* Engine Settings Modal */}
      <ModalDialog
        open={llmModalOpen}
        onClose={() => setLlmModalOpen(false)}
        title="Co-Pilot Synthesis Engine"
        subtitle="Built-in zero-key Vault RAG works immediately, or optionally attach a live API key"
      >
        <form onSubmit={handleSaveApiKey} className="space-y-4 text-sm">
          <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Handover Vault runs a zero-key BM25 retrieval + strictly grounded synthesis engine out
            of the box. You can optionally add a Gemini API key below (stored only in your browser)
            for live generative rephrasing over the retrieved club chunks.
          </p>
          <div>
            <label className="block text-xs font-medium mb-1 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" /> Optional Live API Key
            </label>
            <input
              type="password"
              value={geminiApiKey}
              onChange={(e) => setGeminiApiKey(e.target.value)}
              placeholder="AIza... (leave empty for built-in zero-key RAG)"
              className="vault-input w-full px-3 py-2 font-mono-tech text-xs"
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
            <button type="submit" className="vault-btn vault-btn-terracotta px-4 py-2 text-xs">
              Save Preference
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
