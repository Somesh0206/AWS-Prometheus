import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  GitBranch,
  KeyRound,
  MessageSquareText,
  Mic,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  ActivityEvent,
  CredentialAsset,
  DecisionNode,
  HandoverDossier,
  VaultTab,
} from '../types/vault';

interface VaultOverviewProps {
  dossiers: HandoverDossier[];
  decisions: DecisionNode[];
  credentials: CredentialAsset[];
  activities: ActivityEvent[];
  onNavigate: (tab: VaultTab) => void;
  onQuickAsk: (prompt: string) => void;
}

export const VaultOverview: React.FC<VaultOverviewProps> = ({
  dossiers,
  decisions,
  credentials,
  activities,
  onNavigate,
  onQuickAsk,
}) => {
  const rotatedCount = credentials.filter((c) => c.status === 'rotated').length;
  const exposedCount = credentials.filter((c) => c.status === 'exposed').length;
  const pendingDueCount = credentials.filter((c) => c.status !== 'rotated').length;
  const failedDecisions = decisions.filter((d) => d.outcome === 'failed');

  const readinessScore = Math.min(
    99,
    Math.round(
      (dossiers.length / 4) * 35 +
        (rotatedCount / Math.max(1, credentials.length)) * 35 +
        Math.min(1, decisions.length / 8) * 30
    )
  );

  // SVG Circular Ring Gauge Math
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - readinessScore / 100);

  return (
    <div className="space-y-6 animate-page-reveal">
      {/* Top Hero Card — Clean White + Single Terracotta Primary Action */}
      <section className="vault-card p-6 sm:p-7 animate-stagger-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="ai-citation-pill px-3 py-1 text-[11px]">
                <Sparkles className="w-3.5 h-3.5" />
                AI Institutional Memory • AWS Bedrock Powered
              </span>
              <span style={{ color: 'var(--text-muted)' }}>
                Cultural Fest Committee • 2023–2026 Living Playbook
              </span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl font-bold tracking-tight leading-[1.12]">
              Keep what seniors know, built, broke—and learned.
            </h1>

            <p
              className="text-sm sm:text-[15px] max-w-2xl leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              Instead of forgotten Drive folders, <strong>Handover Vault</strong> interviews
              outgoing leads before graduation, replays past event post-mortems, flags exposed
              shared logins, and lets incoming juniors query verified club advice.
            </p>

            {/* Terracotta strictly reserved for the ONE primary CTA */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('interview')}
                className="vault-btn vault-btn-terracotta px-5 py-2.5 text-sm"
              >
                <Mic className="w-4 h-4" />
                Start Guided Exit Interview
              </button>
              <button
                type="button"
                onClick={() =>
                  onQuickAsk(
                    'Draft a sponsorship pitch to local tech companies using the exact metrics and lessons from our 2025 fest'
                  )
                }
                className="vault-btn vault-btn-ink px-4 py-2.5 text-sm"
              >
                <MessageSquareText className="w-4 h-4" />
                Draft 2026 Sponsor Pitch
              </button>
              <button
                type="button"
                onClick={() => onNavigate('graph')}
                className="vault-btn vault-btn-ghost px-4 py-2.5 text-sm"
              >
                <GitBranch className="w-4 h-4" />
                Replay Past Decisions
              </button>
            </div>
          </div>

          {/* Animated Circular Handover Readiness Ring Gauge */}
          <div className="lg:col-span-4 vault-subcard p-5 flex items-center gap-5">
            <div className="relative w-28 h-28 shrink-0">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="var(--border-subtle)"
                  strokeWidth="9"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke={
                    readinessScore >= 75
                      ? 'var(--accent-emerald)'
                      : 'var(--accent-secondary)'
                  }
                  strokeWidth="9"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  style={{ transition: 'stroke-dashoffset 900ms cubic-bezier(0.22, 1, 0.36, 1)' }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-editorial text-3xl font-bold leading-none">
                  {readinessScore}
                </span>
                <span className="font-mono-tech text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                  / 100
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs flex-1 min-w-0">
              <div className="font-semibold text-sm">Handover Readiness</div>
              <div className="flex justify-between gap-2">
                <span style={{ color: 'var(--text-secondary)' }}>Playbooks</span>
                <span className="font-mono-tech font-semibold">{dossiers.length} sealed</span>
              </div>
              <div className="flex justify-between gap-2">
                <span style={{ color: 'var(--text-secondary)' }}>Logins safe</span>
                <span className="font-mono-tech font-semibold">
                  {rotatedCount}/{credentials.length}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span style={{ color: 'var(--text-secondary)' }}>Due actions</span>
                <span
                  className="font-mono-tech font-semibold"
                  style={{
                    color:
                      exposedCount > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)',
                  }}
                >
                  {pendingDueCount} open
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Core Module Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('interview')}
          className="vault-card vault-card-interactive p-5 text-left cursor-pointer group animate-stagger-1"
        >
          <div className="flex items-center justify-between mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: 'var(--accent-primary-soft)',
                color: 'var(--accent-primary)',
              }}
            >
              <Mic className="w-5 h-5" />
            </div>
            <span className="font-mono-tech text-xs font-semibold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}>
              {dossiers.length} saved
            </span>
          </div>
          <h3 className="font-semibold text-base group-hover:underline">Exit Interview</h3>
          <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            10-min guided voice/text handover that auto-organizes vendors, tips &amp; logins.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('graph')}
          className="vault-card vault-card-interactive p-5 text-left cursor-pointer group animate-stagger-2"
        >
          <div className="flex items-center justify-between mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: 'var(--accent-tint)',
                color: 'var(--accent-amber-ink)',
              }}
            >
              <GitBranch className="w-5 h-5" />
            </div>
            <span className="font-mono-tech text-xs font-semibold px-2.5 py-0.5 rounded-full" style={{ backgroundColor: 'var(--accent-tint)', color: 'var(--accent-amber-ink)' }}>
              {decisions.length} nodes
            </span>
          </div>
          <h3 className="font-semibold text-base group-hover:underline">Past Decisions</h3>
          <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Replay 2023–2026 event budgets, sponsor emails &amp; post-mortem lessons visually.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('credentials')}
          className="vault-card vault-card-interactive p-5 text-left cursor-pointer group animate-stagger-3"
        >
          <div className="flex items-center justify-between mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: 'var(--accent-rose-soft)',
                color: 'var(--accent-rose)',
              }}
            >
              <KeyRound className="w-5 h-5" />
            </div>
            <span
              className="font-mono-tech text-xs font-semibold px-2.5 py-0.5 rounded-full"
              style={{
                backgroundColor:
                  exposedCount > 0
                    ? 'var(--accent-rose-soft)'
                    : 'var(--accent-emerald-soft)',
                color:
                  exposedCount > 0 ? 'var(--accent-rose)' : 'var(--accent-emerald)',
              }}
            >
              {exposedCount > 0 ? `${exposedCount} exposed` : 'All safe'}
            </span>
          </div>
          <h3 className="font-semibold text-base group-hover:underline">Shared Accounts</h3>
          <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Scan handover docs for leaked keys &amp; transfer GitHub, Canva &amp; social logins.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('copilot')}
          className="vault-card vault-card-interactive p-5 text-left cursor-pointer group animate-stagger-4"
        >
          <div className="flex items-center justify-between mb-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{
                backgroundColor: 'var(--accent-cobalt-soft)',
                color: 'var(--accent-cobalt)',
              }}
            >
              <MessageSquareText className="w-5 h-5" />
            </div>
            <span className="ai-citation-pill text-[10px] px-2.5 py-0.5">
              ✦ CITED RAG
            </span>
          </div>
          <h3 className="font-semibold text-base group-hover:underline">Ask Past Leads</h3>
          <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Ask alumni advice in plain English with verified amber citations to real records.
          </p>
        </button>
      </div>

      {/* Bottom Split: Bedrock Synthesized Guardrails + Account Watch & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 vault-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial text-xl font-semibold">
                AI-Synthesized Playbook Guardrails
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Distilled from past failures so incoming juniors never repeat expensive mistakes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('graph')}
              className="text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:underline"
              style={{ color: 'var(--accent-primary)' }}
            >
              View timeline <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {failedDecisions.slice(0, 3).map((node) => (
              <div
                key={node.id}
                className="vault-subcard p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1 text-[11px] font-mono-tech font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: 'var(--accent-rose-soft)',
                        color: 'var(--accent-rose)',
                      }}
                    >
                      <AlertTriangle className="w-3 h-3" />
                      {node.quarter} • {node.budgetActual}
                    </span>
                    <span className="font-semibold text-sm">{node.title}</span>
                  </div>
                  <div className="ai-provenance-box px-3 py-2 text-xs leading-relaxed">
                    <strong className="font-mono-tech text-[10px] mr-1.5">
                      ✦ PLAYBOOK RULE:
                    </strong>
                    <span style={{ color: 'var(--text-primary)' }}>{node.playbookRule}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onQuickAsk(
                      `Summarize the root cause and playbook rule from "${node.title}" (${node.quarter})`
                    )
                  }
                  className="vault-btn vault-btn-ghost px-3 py-1.5 text-xs shrink-0"
                >
                  Ask Alumni
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="lg:col-span-5 space-y-5">
          {/* Shared Accounts Due */}
          <section className="vault-card p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-editorial text-lg font-semibold flex items-center gap-2">
                {exposedCount > 0 ? (
                  <ShieldAlert className="w-4 h-4" style={{ color: 'var(--accent-rose)' }} />
                ) : (
                  <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--accent-emerald)' }} />
                )}
                Shared Accounts Due
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('credentials')}
                className="vault-btn vault-btn-ghost px-3 py-1 text-xs"
              >
                Manage All
              </button>
            </div>

            <div className="space-y-2">
              {credentials
                .filter((c) => c.status !== 'rotated')
                .slice(0, 3)
                .map((c) => (
                  <div
                    key={c.id}
                    className="vault-subcard p-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{c.name}</div>
                      <div className="mt-0.5" style={{ color: 'var(--text-muted)' }}>
                        {c.platform} • {c.currentOwner}
                      </div>
                    </div>
                    <span
                      className="font-mono-tech text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase shrink-0"
                      style={{
                        backgroundColor:
                          c.status === 'exposed'
                            ? 'var(--accent-rose-soft)'
                            : 'var(--accent-tint)',
                        color:
                          c.status === 'exposed'
                            ? 'var(--accent-rose)'
                            : 'var(--accent-amber-ink)',
                      }}
                    >
                      {c.status}
                    </span>
                  </div>
                ))}
              {credentials.every((c) => c.status === 'rotated') && (
                <p className="text-xs py-2" style={{ color: 'var(--accent-emerald)' }}>
                  All club logins and API keys are safely rotated and verified!
                </p>
              )}
            </div>
          </section>

          {/* Recent Vault Activity */}
          <section className="vault-card p-5 space-y-3">
            <h3 className="font-editorial text-lg font-semibold flex items-center gap-2">
              <Clock className="w-4 h-4" style={{ color: 'var(--text-muted)' }} />
              Recent Vault Updates
            </h3>
            <div className="space-y-2">
              {activities.slice(0, 4).map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onNavigate(act.module)}
                  className="w-full text-left vault-subcard p-2.5 flex items-start gap-2.5 text-xs cursor-pointer hover:opacity-85"
                >
                  <span
                    className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                    style={{ backgroundColor: 'var(--accent-secondary)' }}
                  />
                  <div className="flex-1">
                    <div>
                      <strong>{act.actor}</strong> {act.action}
                    </div>
                    <div className="font-mono-tech text-[10px] mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {act.timestamp}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
