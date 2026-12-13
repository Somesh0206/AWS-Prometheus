import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Filter,
  GitBranch,
  Mail,
  MessageSquareText,
  Pause,
  Play,
  Plus,
  RefreshCw,
  SkipBack,
  SkipForward,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { DecisionNode, NodeCategory, NodeOutcome } from '../types/vault';
import { ModalDialog } from './ModalDialog';

interface DecisionGraphReplayProps {
  nodes: DecisionNode[];
  onAddNode: (node: DecisionNode) => void;
  onAskAlumniAbout: (prompt: string) => void;
  onNotify: (msg: string) => void;
}

const OUTCOME_META: Record<
  NodeOutcome,
  { label: string; stroke: string; pillBg: string; pillInk: string }
> = {
  succeeded: {
    label: 'WORKED WELL',
    stroke: '#15803D',
    pillBg: 'var(--accent-emerald-soft)',
    pillInk: 'var(--accent-emerald)',
  },
  failed: {
    label: 'FAILED • POST-MORTEM',
    stroke: '#BE123C',
    pillBg: 'var(--accent-rose-soft)',
    pillInk: 'var(--accent-rose)',
  },
  pivoted: {
    label: 'PIVOTED',
    stroke: '#F59E0B',
    pillBg: 'var(--accent-tint)',
    pillInk: 'var(--accent-amber-ink)',
  },
};

const CATEGORY_LABELS: Record<NodeCategory, string> = {
  sponsorship: 'Sponsorships',
  tech: 'Tech & Infra',
  events: 'Events & Ops',
  finance: 'Finance & SLA',
};

export const DecisionGraphReplay: React.FC<DecisionGraphReplayProps> = ({
  nodes,
  onAddNode,
  onAskAlumniAbout,
  onNotify,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'all' | NodeCategory>('all');
  const [outcomeFilter, setOutcomeFilter] = useState<'all' | NodeOutcome>('all');
  const [selectedId, setSelectedId] = useState<string>(nodes[3]?.id ?? nodes[0]?.id ?? '');
  const [isReplaying, setIsReplaying] = useState<boolean>(false);
  const [replayIndex, setReplayIndex] = useState<number>(nodes.length - 1);
  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);

  // Add Node form state
  const [newTitle, setNewTitle] = useState('');
  const [newQuarter, setNewQuarter] = useState('Q2 2026');
  const [newCategory, setNewCategory] = useState<NodeCategory>('events');
  const [newOutcome, setNewOutcome] = useState<NodeOutcome>('succeeded');
  const [newOwner, setNewOwner] = useState('');
  const [newBudgetPlanned, setNewBudgetPlanned] = useState('₹40,000');
  const [newBudgetActual, setNewBudgetActual] = useState('₹36,500');
  const [newParentId, setNewParentId] = useState<string>(nodes[nodes.length - 1]?.id ?? '');
  const [newTried, setNewTried] = useState('');
  const [newHappened, setNewHappened] = useState('');
  const [newWhy, setNewWhy] = useState('');
  const [newRule, setNewRule] = useState('');

  const chronological = useMemo(() => {
    return [...nodes].sort((a, b) => {
      if (a.year !== b.year) return a.year - b.year;
      return a.quarter.localeCompare(b.quarter);
    });
  }, [nodes]);

  const filteredNodes = useMemo(() => {
    return chronological.filter((n) => {
      if (categoryFilter !== 'all' && n.category !== categoryFilter) return false;
      if (outcomeFilter !== 'all' && n.outcome !== outcomeFilter) return false;
      return true;
    });
  }, [chronological, categoryFilter, outcomeFilter]);

  const visibleIdSet = useMemo(() => {
    const allowedByReplay = new Set(
      chronological.slice(0, replayIndex + 1).map((n) => n.id)
    );
    return new Set(
      filteredNodes.filter((n) => allowedByReplay.has(n.id)).map((n) => n.id)
    );
  }, [chronological, filteredNodes, replayIndex]);

  useEffect(() => {
    setReplayIndex(chronological.length - 1);
  }, [chronological.length]);

  useEffect(() => {
    if (!isReplaying) return;
    const timer = window.setInterval(() => {
      setReplayIndex((prev) => {
        const next = prev + 1;
        if (next >= chronological.length) {
          setIsReplaying(false);
          return chronological.length - 1;
        }
        const targetNode = chronological[next];
        if (targetNode) setSelectedId(targetNode.id);
        return next;
      });
    }, 1550);
    return () => window.clearInterval(timer);
  }, [isReplaying, chronological]);

  const selectedNode =
    nodes.find((n) => n.id === selectedId) ?? filteredNodes[0] ?? nodes[0];

  const handleToggleReplay = () => {
    if (isReplaying) {
      setIsReplaying(false);
      return;
    }
    if (replayIndex >= chronological.length - 1) {
      setReplayIndex(0);
      if (chronological[0]) setSelectedId(chronological[0].id);
    }
    setIsReplaying(true);
    onNotify('Replaying club decision history chronologically…');
  };

  const handleStep = (delta: number) => {
    setIsReplaying(false);
    setReplayIndex((prev) => {
      const next = Math.max(0, Math.min(chronological.length - 1, prev + delta));
      if (chronological[next]) setSelectedId(chronological[next].id);
      return next;
    });
  };

  const handleCreateNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newRule.trim()) {
      onNotify('Enter an initiative title and playbook rule to save.');
      return;
    }
    const parsedYear = Number(newQuarter.match(/\d{4}/)?.[0] ?? 2026);
    const colIndex = nodes.length % 3;
    const created: DecisionNode = {
      id: `dec-custom-${Date.now()}`,
      title: newTitle.trim(),
      year: parsedYear,
      quarter: newQuarter.trim() || 'Q2 2026',
      category: newCategory,
      outcome: newOutcome,
      owner: newOwner.trim() || '2026 Core Council',
      budgetPlanned: newBudgetPlanned.trim() || '₹0',
      budgetActual: newBudgetActual.trim() || '₹0',
      summary: newHappened.trim() || newTried.trim() || newRule.trim(),
      whatWasTried: newTried.trim() || 'Logged new initiative experiment.',
      whatHappened: newHappened.trim() || 'Outcome recorded in Vault.',
      whyItHappened: newWhy.trim() || 'Captured from post-event retrospective.',
      playbookRule: newRule.trim(),
      parentIds: newParentId ? [newParentId] : [],
      x: 845,
      y: colIndex === 0 ? 155 : colIndex === 1 ? 435 : 225,
      artifacts: [
        {
          id: `art-${Date.now()}`,
          label: 'Post-Mortem Entry.md',
          type: 'retro',
          date: new Date().toISOString().slice(0, 10),
          excerpt: newRule.trim(),
        },
      ],
    };

    onAddNode(created);
    setSelectedId(created.id);
    setAddModalOpen(false);
    setNewTitle('');
    setNewOwner('');
    setNewTried('');
    setNewHappened('');
    setNewWhy('');
    setNewRule('');
  };

  const edges = useMemo(() => {
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const list: { from: DecisionNode; to: DecisionNode; active: boolean }[] = [];
    for (const node of nodes) {
      for (const pid of node.parentIds) {
        const parent = byId.get(pid);
        if (!parent) continue;
        const active =
          visibleIdSet.has(parent.id) &&
          visibleIdSet.has(node.id) &&
          (selectedId === node.id || selectedId === parent.id);
        list.push({ from: parent, to: node, active });
      }
    }
    return list;
  }, [nodes, visibleIdSet, selectedId]);

  const currentReplayNode = chronological[replayIndex];

  return (
    <div className="space-y-6 animate-page-reveal">
      {/* Header Card — Single Terracotta CTA for Replay History */}
      <section className="vault-card p-6 animate-stagger-1">
        <div
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5 text-xs">
              <span
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold"
                style={{
                  backgroundColor: 'var(--accent-tint)',
                  color: 'var(--accent-amber-ink)',
                }}
              >
                <GitBranch className="w-3.5 h-3.5" />
                Decision-Graph &amp; Post-Mortem Replay
              </span>
              <span style={{ color: 'var(--text-muted)' }}>
                {nodes.length} linked initiatives • 2023–2026
              </span>
            </div>
            <h1 className="font-editorial text-3xl font-bold tracking-tight">
              Past Decisions
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              Click any past initiative to inspect budgets, sponsor emails, what failed, and the
              Bedrock-synthesized playbook rule it created.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="vault-btn vault-btn-ghost px-4 py-2 text-xs shrink-0"
          >
            <Plus className="w-4 h-4" />
            Log New Decision
          </button>
        </div>

        {/* Replay Transport + Filters */}
        <div className="pt-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              disabled={replayIndex <= 0}
              aria-label="Step back"
              className="vault-btn vault-btn-ghost p-2"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            {/* Primary Terracotta CTA on this page */}
            <button
              type="button"
              onClick={handleToggleReplay}
              className="vault-btn vault-btn-terracotta px-4 py-2 text-xs"
            >
              {isReplaying ? (
                <Pause className="w-3.5 h-3.5" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              {isReplaying ? 'Pause Replay' : 'Replay History'}
            </button>

            <button
              type="button"
              onClick={() => handleStep(1)}
              disabled={replayIndex >= chronological.length - 1}
              aria-label="Step forward"
              className="vault-btn vault-btn-ghost p-2"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5 ml-1">
              <input
                type="range"
                min={0}
                max={Math.max(0, chronological.length - 1)}
                value={replayIndex}
                onChange={(e) => {
                  const idx = Number(e.target.value);
                  setIsReplaying(false);
                  setReplayIndex(idx);
                  if (chronological[idx]) setSelectedId(chronological[idx].id);
                }}
                aria-label="Timeline scrubber"
                className="w-28 sm:w-40 cursor-pointer accent-[#0F9D4F]"
              />
              <span
                className="font-mono-tech text-xs px-2.5 py-1 rounded-lg border"
                style={{
                  backgroundColor: 'var(--bg-warm-card)',
                  borderColor: 'var(--border-subtle)',
                }}
              >
                {currentReplayNode?.quarter ?? '2026'} ({replayIndex + 1}/{chronological.length})
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 mr-1" style={{ color: 'var(--text-muted)' }} />
            {(['all', 'sponsorship', 'tech', 'events', 'finance'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className="px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    categoryFilter === cat ? 'var(--espresso)' : 'var(--bg-warm-card)',
                  color:
                    categoryFilter === cat ? 'var(--bg-surface)' : 'var(--text-secondary)',
                  borderColor:
                    categoryFilter === cat ? 'var(--espresso)' : 'var(--border-subtle)',
                }}
              >
                {cat === 'all' ? 'All Areas' : CATEGORY_LABELS[cat]}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                setOutcomeFilter((prev) => (prev === 'failed' ? 'all' : 'failed'))
              }
              className="px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors"
              style={{
                backgroundColor:
                  outcomeFilter === 'failed'
                    ? 'var(--accent-rose)'
                    : 'var(--accent-rose-soft)',
                color: outcomeFilter === 'failed' ? '#ffffff' : 'var(--accent-rose)',
                borderColor: 'rgba(190, 18, 60, 0.28)',
              }}
            >
              {outcomeFilter === 'failed' ? '✓ Failures Only' : 'Failures Only'}
            </button>
          </div>
        </div>
      </section>

      {/* Visual Causal Graph + Case File Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-7 vault-card overflow-hidden flex flex-col animate-stagger-2">
          <div
            className="px-5 py-3 border-b flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-warm-card)',
            }}
          >
            <span className="font-semibold">Interactive Causal Timeline</span>
            <div className="flex items-center gap-3 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#15803D' }} />
                Worked
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#BE123C' }} />
                Failed
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#F59E0B' }} />
                Pivoted
              </span>
            </div>
          </div>

          <div className="overflow-x-auto p-3 flex-1" style={{ backgroundColor: 'var(--bg-surface)' }}>
            <svg
              viewBox="0 0 1060 520"
              className="w-full min-w-[680px] h-[460px] select-none"
              role="img"
              aria-label="Causal club decision graph from 2023 to 2026"
            >
              {[
                { year: '2023', x: 115 },
                { year: '2024', x: 365 },
                { year: '2025', x: 615 },
                { year: '2026', x: 865 },
              ].map((col) => (
                <g key={col.year}>
                  <line
                    x1={col.x}
                    y1={36}
                    x2={col.x}
                    y2={505}
                    stroke="var(--border-subtle)"
                    strokeDasharray="4 6"
                  />
                  <text
                    x={col.x}
                    y={24}
                    textAnchor="middle"
                    className="font-mono-tech"
                    style={{
                      fill: 'var(--text-muted)',
                      fontSize: '11px',
                      fontWeight: 600,
                    }}
                  >
                    {col.year}
                  </text>
                </g>
              ))}

              {/* Flowing Bezier Causal Edges */}
              {edges.map(({ from, to, active }, idx) => {
                const startX = from.x + 178;
                const startY = from.y + 34;
                const endX = to.x;
                const endY = to.y + 34;
                const midX = (startX + endX) / 2;
                const d = `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`;
                const visible = visibleIdSet.has(from.id) && visibleIdSet.has(to.id);
                return (
                  <path
                    key={idx}
                    d={d}
                    fill="none"
                    stroke={active ? '#1FC166' : 'var(--border-strong)'}
                    strokeWidth={active ? 3 : 1.6}
                    strokeOpacity={visible ? (active ? 0.95 : 0.7) : 0.14}
                    strokeDasharray={active ? '8 6' : undefined}
                    className={active ? 'animate-dash-flow' : undefined}
                  />
                );
              })}

              {/* Interactive Nodes with Active Beacon Animation */}
              {nodes.map((node) => {
                const isSelected = selectedNode?.id === node.id;
                const isVisible = visibleIdSet.has(node.id);
                const meta = OUTCOME_META[node.outcome];
                const titleLine =
                  node.title.length > 22 ? `${node.title.slice(0, 21)}…` : node.title;
                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onClick={() => {
                      setSelectedId(node.id);
                      const idx = chronological.findIndex((c) => c.id === node.id);
                      if (idx > replayIndex) setReplayIndex(idx);
                    }}
                    style={{
                      cursor: 'pointer',
                      opacity: isVisible ? 1 : 0.2,
                      transition: 'opacity 280ms ease',
                    }}
                  >
                    {isSelected && (
                      <rect
                        x={-5}
                        y={-5}
                        width={188}
                        height={78}
                        rx={14}
                        fill="none"
                        stroke={meta.stroke}
                        strokeWidth={2}
                        className="animate-node-beacon"
                      />
                    )}
                    <rect
                      x={0}
                      y={0}
                      width={178}
                      height={68}
                      rx={12}
                      fill={isSelected ? 'var(--bg-warm-card)' : 'var(--bg-surface)'}
                      stroke={isSelected ? meta.stroke : 'var(--border-subtle)'}
                      strokeWidth={isSelected ? 2 : 1.2}
                    />
                    <rect
                      x={0}
                      y={10}
                      width={4.5}
                      height={48}
                      rx={2.5}
                      fill={meta.stroke}
                    />
                    <text
                      x={14}
                      y={21}
                      className="font-mono-tech"
                      style={{
                        fill: meta.stroke,
                        fontSize: '9.5px',
                        fontWeight: 700,
                      }}
                    >
                      {node.quarter} • {node.outcome.toUpperCase()}
                    </text>
                    <text
                      x={14}
                      y={39}
                      style={{
                        fill: 'var(--text-primary)',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                    >
                      {titleLine}
                    </text>
                    <text
                      x={14}
                      y={56}
                      className="font-mono-tech"
                      style={{
                        fill: 'var(--text-muted)',
                        fontSize: '10px',
                      }}
                    >
                      {node.budgetActual}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* Right: Case File Drawer (Raw Artifacts White vs AI Playbook Rule Amber) */}
        {selectedNode && (
          <section
            key={selectedNode.id}
            className="xl:col-span-5 vault-card overflow-hidden flex flex-col animate-extract-pop"
          >
            <div
              className="p-5 border-b"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-warm-card)',
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-bold px-2.5 py-1 rounded-full"
                  style={{
                    backgroundColor: OUTCOME_META[selectedNode.outcome].pillBg,
                    color: OUTCOME_META[selectedNode.outcome].pillInk,
                  }}
                >
                  {selectedNode.outcome === 'succeeded' && <CheckCircle2 className="w-3 h-3" />}
                  {selectedNode.outcome === 'failed' && <AlertTriangle className="w-3 h-3" />}
                  {selectedNode.outcome === 'pivoted' && <RefreshCw className="w-3 h-3" />}
                  {OUTCOME_META[selectedNode.outcome].label}
                </span>
                <span className="font-mono-tech text-xs" style={{ color: 'var(--text-muted)' }}>
                  {selectedNode.quarter} • {CATEGORY_LABELS[selectedNode.category]}
                </span>
              </div>
              <h2 className="font-editorial text-xl font-bold leading-snug">
                {selectedNode.title}
              </h2>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                Led by <strong>{selectedNode.owner}</strong>
              </p>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto max-h-[450px] text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div className="vault-subcard p-3">
                  <div className="text-[11px] flex items-center gap-1" style={{ color: 'var(--text-muted)' }}>
                    <Wallet className="w-3 h-3" /> Planned
                  </div>
                  <div className="font-mono-tech font-bold text-sm mt-0.5">
                    {selectedNode.budgetPlanned}
                  </div>
                </div>
                <div className="vault-subcard p-3">
                  <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    Actual Outcome
                  </div>
                  <div
                    className="font-mono-tech font-bold text-sm mt-0.5"
                    style={{ color: OUTCOME_META[selectedNode.outcome].pillInk }}
                  >
                    {selectedNode.budgetActual}
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 text-xs leading-relaxed">
                <div>
                  <span className="font-semibold uppercase tracking-wide block mb-0.5" style={{ color: 'var(--text-muted)' }}>
                    What Was Tried
                  </span>
                  <p>{selectedNode.whatWasTried}</p>
                </div>
                <div>
                  <span className="font-semibold uppercase tracking-wide block mb-0.5" style={{ color: 'var(--text-muted)' }}>
                    What Happened
                  </span>
                  <p>{selectedNode.whatHappened}</p>
                </div>
                <div>
                  <span className="font-semibold uppercase tracking-wide block mb-0.5" style={{ color: 'var(--text-muted)' }}>
                    Root Cause (Why)
                  </span>
                  <p>{selectedNode.whyItHappened}</p>
                </div>
              </div>

              {/* Amber AI-Synthesized Playbook Rule */}
              <div className="ai-provenance-box p-3.5 text-xs leading-relaxed">
                <div className="font-mono-tech text-[10px] font-bold uppercase mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  AWS Bedrock Synthesized Playbook Rule
                </div>
                <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                  {selectedNode.playbookRule}
                </p>
              </div>

              {/* Raw Senior Artifacts (Pure White Surface) */}
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--text-muted)' }}>
                  Raw Club Artifacts ({selectedNode.artifacts.length})
                </div>
                <div className="space-y-2">
                  {selectedNode.artifacts.map((art) => (
                    <div
                      key={art.id}
                      className="p-3 rounded-xl border text-xs"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] font-semibold">
                        <span className="flex items-center gap-1.5">
                          {art.type === 'email' ? (
                            <Mail className="w-3.5 h-3.5" style={{ color: 'var(--accent-cobalt)' }} />
                          ) : (
                            <FileText className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
                          )}
                          {art.label}
                        </span>
                        <span style={{ color: 'var(--text-muted)' }}>{art.date}</span>
                      </div>
                      <p className="mt-1.5 italic" style={{ color: 'var(--text-secondary)' }}>
                        {art.excerpt}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div
              className="p-4 border-t"
              style={{
                borderColor: 'var(--border-subtle)',
                backgroundColor: 'var(--bg-warm-card)',
              }}
            >
              <button
                type="button"
                onClick={() =>
                  onAskAlumniAbout(
                    `What lessons and playbook guardrails should we apply from "${selectedNode.title}" (${selectedNode.quarter})?`
                  )
                }
                className="vault-btn vault-btn-ink w-full py-2.5 text-xs"
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                Ask Past Leads About This Case
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>
        )}
      </div>

      {/* Add Decision Modal */}
      <ModalDialog
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Log New Past Decision or Post-Mortem"
        subtitle="Adds a causal node to the timeline and indexes it into Ask Past Leads"
      >
        <form onSubmit={handleCreateNode} className="space-y-3.5 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Initiative Title *</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Campus Shuttle Tie-Up for Night Hackathon"
                className="vault-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Quarter &amp; Year</label>
              <input
                type="text"
                value={newQuarter}
                onChange={(e) => setNewQuarter(e.target.value)}
                className="vault-input w-full px-3 py-2 text-sm font-mono-tech"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as NodeCategory)}
                className="vault-input w-full px-3 py-2 text-sm"
              >
                <option value="sponsorship">Sponsorships</option>
                <option value="tech">Tech &amp; Infra</option>
                <option value="events">Events &amp; Ops</option>
                <option value="finance">Finance &amp; SLA</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Outcome</label>
              <select
                value={newOutcome}
                onChange={(e) => setNewOutcome(e.target.value as NodeOutcome)}
                className="vault-input w-full px-3 py-2 text-sm"
              >
                <option value="succeeded">Worked Well</option>
                <option value="failed">Failed / Post-Mortem</option>
                <option value="pivoted">Pivoted</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Linked Parent</label>
              <select
                value={newParentId}
                onChange={(e) => setNewParentId(e.target.value)}
                className="vault-input w-full px-3 py-2 text-sm"
              >
                <option value="">No parent</option>
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.quarter} • {n.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Lead / Owner</label>
              <input
                type="text"
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
                placeholder="Priya Verma"
                className="vault-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Planned Budget</label>
              <input
                type="text"
                value={newBudgetPlanned}
                onChange={(e) => setNewBudgetPlanned(e.target.value)}
                className="vault-input w-full px-3 py-2 text-sm font-mono-tech"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Actual Outcome</label>
              <input
                type="text"
                value={newBudgetActual}
                onChange={(e) => setNewBudgetActual(e.target.value)}
                className="vault-input w-full px-3 py-2 text-sm font-mono-tech"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">What Was Tried</label>
            <textarea
              rows={2}
              value={newTried}
              onChange={(e) => setNewTried(e.target.value)}
              className="vault-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">What Happened</label>
              <textarea
                rows={2}
                value={newHappened}
                onChange={(e) => setNewHappened(e.target.value)}
                className="vault-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Why (Root Cause)</label>
              <textarea
                rows={2}
                value={newWhy}
                onChange={(e) => setNewWhy(e.target.value)}
                className="vault-input w-full px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Permanent Playbook Rule for Future Batches *
            </label>
            <input
              type="text"
              required
              value={newRule}
              onChange={(e) => setNewRule(e.target.value)}
              placeholder="e.g., Lock campus shuttle 14 days early with Warden sign-off."
              className="vault-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="vault-btn vault-btn-ghost px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="vault-btn vault-btn-terracotta px-4 py-2 text-xs">
              Save to Timeline
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
