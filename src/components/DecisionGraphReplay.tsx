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
import {
  DecisionNode,
  NodeCategory,
  NodeOutcome,
} from '../types/vault';
import { ModalDialog } from './ModalDialog';

interface DecisionGraphReplayProps {
  nodes: DecisionNode[];
  onAddNode: (node: DecisionNode) => void;
  onAskAlumniAbout: (prompt: string) => void;
  onNotify: (msg: string) => void;
}

const OUTCOME_META: Record<
  NodeOutcome,
  { label: string; colorVar: string; softVar: string }
> = {
  succeeded: {
    label: 'SUCCEEDED',
    colorVar: 'var(--accent-emerald)',
    softVar: 'var(--accent-emerald-soft)',
  },
  failed: {
    label: 'FAILED / POST-MORTEM',
    colorVar: 'var(--accent-vermilion)',
    softVar: 'var(--accent-vermilion-soft)',
  },
  pivoted: {
    label: 'PIVOTED',
    colorVar: 'var(--accent-amber)',
    softVar: 'var(--accent-amber-soft)',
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

  // Chronologically sorted nodes for replay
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

  // Keep replayIndex clamped when nodes change
  useEffect(() => {
    setReplayIndex(chronological.length - 1);
  }, [chronological.length]);

  // Replay timer loop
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
    }, 1700);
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
    onNotify('Replaying institutional decision history chronologically…');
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
      onNotify('Please provide at least a title and a resulting playbook rule.');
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
      whyItHappened: newWhy.trim() || 'Captured from team retrospective.',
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

  // Compute edges between visible nodes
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
    <div className="space-y-5">
      {/* Header & Replay Controls */}
      <div className="vault-card-strong p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="stamp-badge"
                style={{
                  color: 'var(--accent-cobalt)',
                  backgroundColor: 'var(--accent-cobalt-soft)',
                }}
              >
                <GitBranch className="w-3 h-3" />
                CAUSAL DECISION GRAPH · 2023–2026
              </span>
              <span className="font-mono-tech text-xs" style={{ color: 'var(--ink-muted)' }}>
                {nodes.length} LINKED INITIATIVES
              </span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
              Decision-Graph &amp; “Post-Mortem” Replay
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--ink-secondary)' }}>
              Click any past club initiative to trace budgets, sponsor emails, failures, and how
              each post-mortem forged a permanent playbook rule.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="vault-btn vault-btn-primary px-3.5 py-2 text-xs"
            >
              <Plus className="w-4 h-4" />
              Log Decision / Post-Mortem
            </button>
          </div>
        </div>

        {/* Replay Scrubber + Filters */}
        <div className="pt-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Post-Mortem Replay Transport */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              disabled={replayIndex <= 0}
              aria-label="Step back in timeline"
              className="vault-btn vault-btn-ghost p-2"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleToggleReplay}
              className={`vault-btn px-3.5 py-2 text-xs ${
                isReplaying ? 'vault-btn-accent' : 'vault-btn-primary'
              }`}
            >
              {isReplaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isReplaying ? 'Pause Replay' : 'Replay History'}
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              disabled={replayIndex >= chronological.length - 1}
              aria-label="Step forward in timeline"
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
                aria-label="Post-mortem replay timeline scrubber"
                className="w-28 sm:w-40 accent-current cursor-pointer"
              />
              <span
                className="font-mono-tech text-xs px-2 py-1 rounded border"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                {currentReplayNode?.quarter ?? '2026'} ({replayIndex + 1}/{chronological.length})
              </span>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 mr-1" style={{ color: 'var(--ink-muted)' }} />
            {(['all', 'sponsorship', 'tech', 'events', 'finance'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className="px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    categoryFilter === cat ? 'var(--ink-primary)' : 'var(--bg-canvas)',
                  color:
                    categoryFilter === cat ? 'var(--bg-surface)' : 'var(--ink-secondary)',
                  borderColor:
                    categoryFilter === cat
                      ? 'var(--ink-primary)'
                      : 'var(--border-hairline)',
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
              className="px-2.5 py-1 rounded-md text-xs font-mono-tech font-bold border cursor-pointer transition-colors"
              style={{
                backgroundColor:
                  outcomeFilter === 'failed'
                    ? 'var(--accent-vermilion)'
                    : 'var(--accent-vermilion-soft)',
                color:
                  outcomeFilter === 'failed' ? '#ffffff' : 'var(--accent-vermilion)',
                borderColor: 'var(--accent-vermilion)',
              }}
            >
              {outcomeFilter === 'failed' ? '✓ Failures Only' : 'Show Failures Only'}
            </button>
          </div>
        </div>
      </div>

      {/* Interactive SVG Causal Graph + Case File Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Visual Graph Canvas */}
        <div className="xl:col-span-7 vault-card overflow-hidden flex flex-col">
          <div
            className="px-4 py-2.5 border-b flex items-center justify-between text-xs font-mono-tech"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-subtle)',
            }}
          >
            <span>INTERACTIVE CAUSAL TIMELINE (CLICK ANY NODE)</span>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: 'var(--accent-emerald)' }} />
                Succeeded
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: 'var(--accent-vermilion)' }} />
                Failed
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: 'var(--accent-amber)' }} />
                Pivoted
              </span>
            </div>
          </div>

          <div className="overflow-x-auto archival-grid p-3 flex-1">
            <svg
              viewBox="0 0 1060 520"
              className="w-full min-w-[680px] h-[460px] select-none"
              role="img"
              aria-label="Interactive club decision graph from 2023 to 2026"
            >
              {/* Year Column Guides */}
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
                    stroke="var(--border-hairline)"
                    strokeDasharray="4 5"
                  />
                  <text
                    x={col.x}
                    y={24}
                    textAnchor="middle"
                    className="font-mono-tech"
                    style={{
                      fill: 'var(--ink-muted)',
                      fontSize: '12px',
                      fontWeight: 700,
                    }}
                  >
                    YEAR {col.year}
                  </text>
                </g>
              ))}

              {/* Curved Causal Edges */}
              {edges.map(({ from, to, active }, idx) => {
                const startX = from.x + 175;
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
                    stroke={active ? 'var(--accent-cobalt)' : 'var(--ink-muted)'}
                    strokeWidth={active ? 2.8 : 1.6}
                    strokeOpacity={visible ? (active ? 0.95 : 0.45) : 0.1}
                    strokeDasharray={active ? '8 6' : undefined}
                    className={active ? 'animate-dash-flow' : undefined}
                  />
                );
              })}

              {/* Decision Nodes */}
              {nodes.map((node) => {
                const isSelected = selectedNode?.id === node.id;
                const isVisible = visibleIdSet.has(node.id);
                const meta = OUTCOME_META[node.outcome];
                const titleLine1 =
                  node.title.length > 23 ? `${node.title.slice(0, 22)}…` : node.title;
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
                      opacity: isVisible ? 1 : 0.22,
                      transition: 'opacity 250ms ease',
                    }}
                  >
                    {/* Tactile Offset Shadow */}
                    <rect
                      x={isSelected ? 4 : 2}
                      y={isSelected ? 4 : 2}
                      width={178}
                      height={68}
                      rx={10}
                      fill={isSelected ? 'var(--ink-primary)' : 'rgba(20,23,26,0.14)'}
                    />
                    {/* Card Body */}
                    <rect
                      x={0}
                      y={0}
                      width={178}
                      height={68}
                      rx={10}
                      fill="var(--bg-surface)"
                      stroke={isSelected ? meta.colorVar : 'var(--border-strong)'}
                      strokeWidth={isSelected ? 2.4 : 1.3}
                    />
                    {/* Left Outcome Stripe */}
                    <rect
                      x={0}
                      y={0}
                      width={7}
                      height={68}
                      rx={3}
                      fill={meta.colorVar}
                    />
                    {/* Quarter + Outcome Badge */}
                    <text
                      x={16}
                      y={20}
                      className="font-mono-tech"
                      style={{
                        fill: meta.colorVar,
                        fontSize: '10px',
                        fontWeight: 700,
                      }}
                    >
                      {node.quarter} · {node.outcome.toUpperCase()}
                    </text>
                    {/* Title */}
                    <text
                      x={16}
                      y={39}
                      style={{
                        fill: 'var(--ink-primary)',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {titleLine1}
                    </text>
                    {/* Budget Delta */}
                    <text
                      x={16}
                      y={56}
                      className="font-mono-tech"
                      style={{
                        fill: 'var(--ink-secondary)',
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
        </div>

        {/* Right: Archival Post-Mortem Case File Inspector */}
        {selectedNode && (
          <div className="xl:col-span-5 vault-card-strong flex flex-col overflow-hidden">
            <div
              className="p-4 border-b"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-subtle)',
              }}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className="stamp-badge"
                  style={{
                    color: OUTCOME_META[selectedNode.outcome].colorVar,
                    backgroundColor: OUTCOME_META[selectedNode.outcome].softVar,
                  }}
                >
                  {selectedNode.outcome === 'succeeded' && <CheckCircle2 className="w-3 h-3" />}
                  {selectedNode.outcome === 'failed' && <AlertTriangle className="w-3 h-3" />}
                  {selectedNode.outcome === 'pivoted' && <RefreshCw className="w-3 h-3" />}
                  {OUTCOME_META[selectedNode.outcome].label}
                </span>
                <span className="font-mono-tech text-xs" style={{ color: 'var(--ink-muted)' }}>
                  {selectedNode.quarter} · {CATEGORY_LABELS[selectedNode.category]}
                </span>
              </div>
              <h3 className="font-editorial text-xl font-semibold leading-snug">
                {selectedNode.title}
              </h3>
              <p className="text-xs mt-1" style={{ color: 'var(--ink-secondary)' }}>
                Owner: <strong>{selectedNode.owner}</strong>
              </p>
            </div>

            <div className="p-4 space-y-4 overflow-y-auto max-h-[460px] text-sm">
              {/* Budget Comparison */}
              <div className="grid grid-cols-2 gap-2.5">
                <div
                  className="p-2.5 rounded-lg border"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <div className="font-mono-tech text-[10px] uppercase flex items-center gap-1" style={{ color: 'var(--ink-muted)' }}>
                    <Wallet className="w-3 h-3" /> Planned
                  </div>
                  <div className="font-mono-tech font-bold text-sm mt-0.5">
                    {selectedNode.budgetPlanned}
                  </div>
                </div>
                <div
                  className="p-2.5 rounded-lg border"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <div className="font-mono-tech text-[10px] uppercase" style={{ color: 'var(--ink-muted)' }}>
                    Actual Outcome
                  </div>
                  <div
                    className="font-mono-tech font-bold text-sm mt-0.5"
                    style={{ color: OUTCOME_META[selectedNode.outcome].colorVar }}
                  >
                    {selectedNode.budgetActual}
                  </div>
                </div>
              </div>

              {/* Structured Post-Mortem Breakdown */}
              <div className="space-y-2.5 text-xs leading-relaxed">
                <div>
                  <span className="font-mono-tech uppercase font-bold block mb-0.5" style={{ color: 'var(--ink-muted)' }}>
                    1. What Was Tried
                  </span>
                  <p>{selectedNode.whatWasTried}</p>
                </div>
                <div>
                  <span className="font-mono-tech uppercase font-bold block mb-0.5" style={{ color: 'var(--ink-muted)' }}>
                    2. What Happened
                  </span>
                  <p>{selectedNode.whatHappened}</p>
                </div>
                <div>
                  <span className="font-mono-tech uppercase font-bold block mb-0.5" style={{ color: 'var(--ink-muted)' }}>
                    3. Root Cause (Why)
                  </span>
                  <p>{selectedNode.whyItHappened}</p>
                </div>
              </div>

              {/* Playbook Rule Callout */}
              <div
                className="p-3 rounded-xl border-l-4 text-xs"
                style={{
                  backgroundColor: 'var(--accent-cobalt-soft)',
                  borderLeftColor: 'var(--accent-cobalt)',
                }}
              >
                <div className="font-mono-tech text-[10px] font-bold uppercase mb-1 flex items-center gap-1" style={{ color: 'var(--accent-cobalt)' }}>
                  <Sparkles className="w-3 h-3" /> Living Playbook Rule
                </div>
                <p className="font-medium leading-relaxed">{selectedNode.playbookRule}</p>
              </div>

              {/* Linked Club Artifacts */}
              <div>
                <div className="font-mono-tech text-[10px] font-bold uppercase mb-2" style={{ color: 'var(--ink-muted)' }}>
                  Linked Primary Artifacts ({selectedNode.artifacts.length})
                </div>
                <div className="space-y-2">
                  {selectedNode.artifacts.map((art) => (
                    <div
                      key={art.id}
                      className="p-2.5 rounded-lg border text-xs"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono-tech text-[11px] font-semibold">
                        <span className="flex items-center gap-1.5">
                          {art.type === 'email' ? (
                            <Mail className="w-3.5 h-3.5" style={{ color: 'var(--accent-cobalt)' }} />
                          ) : (
                            <FileText className="w-3.5 h-3.5" style={{ color: 'var(--accent-amber)' }} />
                          )}
                          {art.label}
                        </span>
                        <span style={{ color: 'var(--ink-muted)' }}>{art.date}</span>
                      </div>
                      <p className="mt-1.5 italic" style={{ color: 'var(--ink-secondary)' }}>
                        {art.excerpt}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Action Footer */}
            <div
              className="p-3.5 border-t flex items-center gap-2"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-subtle)',
              }}
            >
              <button
                type="button"
                onClick={() =>
                  onAskAlumniAbout(
                    `What lessons and playbook guardrails should we apply from "${selectedNode.title}" (${selectedNode.quarter})?`
                  )
                }
                className="vault-btn vault-btn-primary flex-1 py-2 text-xs"
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                Ask Alumni About This Case
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Decision / Post-Mortem Native Modal Dialog */}
      <ModalDialog
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Log New Decision or Post-Mortem"
        subtitle="Adds a causal node to the Decision-Graph and immediately indexes it into Ask the Alumni"
      >
        <form onSubmit={handleCreateNode} className="space-y-3.5 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono-tech text-[11px] uppercase mb-1">
                Initiative / Decision Title *
              </label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g., Campus Shuttle Tie-Up for Night Hackathon"
                className="w-full px-3 py-2 rounded-lg border text-sm"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase mb-1">
                Quarter &amp; Year
              </label>
              <input
                type="text"
                value={newQuarter}
                onChange={(e) => setNewQuarter(e.target.value)}
                placeholder="Q2 2026"
                className="w-full px-3 py-2 rounded-lg border text-sm font-mono-tech"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-mono-tech text-[11px] uppercase mb-1">
                Category
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value as NodeCategory)}
                className="w-full px-3 py-2 rounded-lg border text-sm"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <option value="sponsorship">Sponsorships</option>
                <option value="tech">Tech &amp; Infra</option>
                <option value="events">Events &amp; Ops</option>
                <option value="finance">Finance &amp; SLA</option>
              </select>
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase mb-1">
                Outcome
              </label>
              <select
                value={newOutcome}
                onChange={(e) => setNewOutcome(e.target.value as NodeOutcome)}
                className="w-full px-3 py-2 rounded-lg border text-sm"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <option value="succeeded">Succeeded</option>
                <option value="failed">Failed / Post-Mortem</option>
                <option value="pivoted">Pivoted</option>
              </select>
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase mb-1">
                Link Parent Node
              </label>
              <select
                value={newParentId}
                onChange={(e) => setNewParentId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border text-sm"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <option value="">No parent (root)</option>
                {nodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.quarter} · {n.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-mono-tech text-[11px] uppercase mb-1">
                Lead / Owner
              </label>
              <input
                type="text"
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value)}
                placeholder="e.g., Priya Verma"
                className="w-full px-3 py-2 rounded-lg border text-sm"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase mb-1">
                Planned Budget
              </label>
              <input
                type="text"
                value={newBudgetPlanned}
                onChange={(e) => setNewBudgetPlanned(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border text-sm font-mono-tech"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase mb-1">
                Actual Outcome
              </label>
              <input
                type="text"
                value={newBudgetActual}
                onChange={(e) => setNewBudgetActual(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border text-sm font-mono-tech"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              />
            </div>
          </div>

          <div>
            <label className="block font-mono-tech text-[11px] uppercase mb-1">
              What Was Tried &amp; What Happened
            </label>
            <textarea
              rows={2}
              value={newTried}
              onChange={(e) => setNewTried(e.target.value)}
              placeholder="Describe the experiment, vendor, or strategy attempted..."
              className="w-full px-3 py-2 rounded-lg border text-sm"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
              }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono-tech text-[11px] uppercase mb-1">
                Observed Outcome
              </label>
              <textarea
                rows={2}
                value={newHappened}
                onChange={(e) => setNewHappened(e.target.value)}
                placeholder="Metrics, delays, savings, or incident details..."
                className="w-full px-3 py-2 rounded-lg border text-sm"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase mb-1">
                Root Cause (Why)
              </label>
              <textarea
                rows={2}
                value={newWhy}
                onChange={(e) => setNewWhy(e.target.value)}
                placeholder="Why did it succeed or fail?"
                className="w-full px-3 py-2 rounded-lg border text-sm"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              />
            </div>
          </div>

          <div>
            <label className="block font-mono-tech text-[11px] uppercase mb-1">
              Permanent Playbook Rule for Future Batches *
            </label>
            <input
              type="text"
              required
              value={newRule}
              onChange={(e) => setNewRule(e.target.value)}
              placeholder="e.g., Book campus shuttle 14 days prior with written Warden approval."
              className="w-full px-3 py-2 rounded-lg border text-sm"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
              }}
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
            <button type="submit" className="vault-btn vault-btn-primary px-4 py-2 text-xs">
              Save Node to Graph
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
