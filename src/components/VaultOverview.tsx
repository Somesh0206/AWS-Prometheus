import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  GitBranch,
  KeyRound,
  MessageSquareText,
  Mic,
  ShieldAlert,
  Sparkles,
  TrendingUp,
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
  const failedDecisions = decisions.filter((d) => d.outcome === 'failed');
  const readinessScore = Math.min(
    99,
    Math.round(
      ((dossiers.length / 4) * 35) +
        ((rotatedCount / Math.max(1, credentials.length)) * 35) +
        (Math.min(1, decisions.length / 8) * 30)
    )
  );

  return (
    <div className="space-y-6">
      {/* Editorial Hero — Living Playbook Command Center */}
      <div className="vault-card-strong p-6 sm:p-7 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="stamp-badge"
                style={{
                  color: 'var(--accent-vermilion)',
                  backgroundColor: 'var(--accent-vermilion-soft)',
                }}
              >
                <Sparkles className="w-3 h-3" />
                AI INSTITUTIONAL MEMORY &amp; LIVING PLAYBOOK
              </span>
              <span className="font-mono-tech text-xs" style={{ color: 'var(--ink-muted)' }}>
                PROMETHEUS SOCIETY · COHORT 2023–2026
              </span>
            </div>

            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-[1.08] tracking-tight">
              Keep what seniors know, built, broke—and learned.
            </h1>

            <p className="text-sm sm:text-base max-w-2xl leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              Static folders die the week seniors graduate. <strong>Handover Vault</strong>{' '}
              interviews outgoing leads, maps causal post-mortems, flags leaked credentials before
              accounts vanish, and lets incoming juniors interrogate verified institutional history.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('interview')}
                className="vault-btn vault-btn-accent px-4 py-2.5 text-sm"
              >
                <Mic className="w-4 h-4" />
                Launch Exit Interview
              </button>
              <button
                type="button"
                onClick={() =>
                  onQuickAsk(
                    'Draft a sponsorship pitch to local tech companies using the exact metrics and lessons from our 2025 fest'
                  )
                }
                className="vault-btn vault-btn-primary px-4 py-2.5 text-sm"
              >
                <MessageSquareText className="w-4 h-4" />
                Try “Ask the Alumni” Pitch
              </button>
              <button
                type="button"
                onClick={() => onNavigate('graph')}
                className="vault-btn vault-btn-ghost px-4 py-2.5 text-sm"
              >
                <GitBranch className="w-4 h-4" />
                Replay Post-Mortems
              </button>
            </div>
          </div>

          {/* Handover Readiness Gauge Card */}
          <div
            className="lg:col-span-4 p-5 rounded-xl border space-y-3"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono-tech text-[11px] font-bold uppercase" style={{ color: 'var(--ink-muted)' }}>
                HANDOVER READINESS INDEX
              </span>
              <TrendingUp className="w-4 h-4" style={{ color: 'var(--accent-emerald)' }} />
            </div>

            <div className="flex items-baseline gap-2">
              <span className="font-editorial text-5xl font-bold">{readinessScore}</span>
              <span className="font-mono-tech text-sm" style={{ color: 'var(--ink-muted)' }}>
                / 100
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-inset)' }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${readinessScore}%`,
                  backgroundColor:
                    readinessScore >= 75
                      ? 'var(--accent-emerald)'
                      : 'var(--accent-amber)',
                }}
              />
            </div>

            <div className="space-y-1.5 text-xs pt-1">
              <div className="flex justify-between">
                <span style={{ color: 'var(--ink-secondary)' }}>Sealed Senior Dossiers</span>
                <span className="font-mono-tech font-bold">{dossiers.length} verified</span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--ink-secondary)' }}>Credentials Rotated</span>
                <span className="font-mono-tech font-bold">
                  {rotatedCount}/{credentials.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span style={{ color: 'var(--ink-secondary)' }}>Exposed Secret Alerts</span>
                <span
                  className="font-mono-tech font-bold"
                  style={{
                    color:
                      exposedCount > 0
                        ? 'var(--accent-vermilion)'
                        : 'var(--accent-emerald)',
                  }}
                >
                  {exposedCount} open
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Core Engine Launch Cards (Every Card is Clickable!) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('interview')}
          className="vault-card p-4 text-left transition-transform hover:-translate-y-0.5 cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center border"
              style={{
                backgroundColor: 'var(--accent-vermilion-soft)',
                borderColor: 'var(--accent-vermilion)',
                color: 'var(--accent-vermilion)',
              }}
            >
              <Mic className="w-5 h-5" />
            </div>
            <span className="font-mono-tech text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              {dossiers.length} TAPES
            </span>
          </div>
          <h3 className="font-editorial text-lg font-semibold group-hover:underline">
            AI Exit-Interview Bot
          </h3>
          <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            10-min voice/chat probes tailored by role that compile structured handover dossiers.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('graph')}
          className="vault-card p-4 text-left transition-transform hover:-translate-y-0.5 cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center border"
              style={{
                backgroundColor: 'var(--accent-cobalt-soft)',
                borderColor: 'var(--accent-cobalt)',
                color: 'var(--accent-cobalt)',
              }}
            >
              <GitBranch className="w-5 h-5" />
            </div>
            <span className="font-mono-tech text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
              {decisions.length} NODES
            </span>
          </div>
          <h3 className="font-editorial text-lg font-semibold group-hover:underline">
            Decision-Graph Replay
          </h3>
          <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Interactive 2023–2026 timeline showing what was tried, what failed, and why.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('credentials')}
          className="vault-card p-4 text-left transition-transform hover:-translate-y-0.5 cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center border"
              style={{
                backgroundColor: 'var(--accent-amber-soft)',
                borderColor: 'var(--accent-amber)',
                color: 'var(--accent-amber)',
              }}
            >
              <KeyRound className="w-5 h-5" />
            </div>
            <span
              className="font-mono-tech text-xs font-bold"
              style={{
                color:
                  exposedCount > 0
                    ? 'var(--accent-vermilion)'
                    : 'var(--accent-emerald)',
              }}
            >
              {exposedCount} ALERTS
            </span>
          </div>
          <h3 className="font-editorial text-lg font-semibold group-hover:underline">
            Credential Rotation
          </h3>
          <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Scans handover docs for leaked keys &amp; personal emails with 1-click transfer steps.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('copilot')}
          className="vault-card p-4 text-left transition-transform hover:-translate-y-0.5 cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center border"
              style={{
                backgroundColor: 'var(--accent-emerald-soft)',
                borderColor: 'var(--accent-emerald)',
                color: 'var(--accent-emerald)',
              }}
            >
              <MessageSquareText className="w-5 h-5" />
            </div>
            <span className="font-mono-tech text-xs font-bold" style={{ color: 'var(--accent-emerald)' }}>
              CITED RAG
            </span>
          </div>
          <h3 className="font-editorial text-lg font-semibold group-hover:underline">
            “Ask the Alumni” Co-Pilot
          </h3>
          <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
            Query club memory in plain English with strictly grounded citations &amp; pitch drafts.
          </p>
        </button>
      </div>

      {/* Bottom Asymmetric Living Playbook Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Urgent Handover Actions & Failed Post-Mortem Guardrails */}
        <div className="lg:col-span-7 vault-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl font-semibold">
              High-Impact Institutional Guardrails
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('graph')}
              className="font-mono-tech text-xs font-bold flex items-center gap-1 cursor-pointer hover:underline"
              style={{ color: 'var(--accent-cobalt)' }}
            >
              Full Graph <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {failedDecisions.slice(0, 3).map((node) => (
              <div
                key={node.id}
                className="p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-vermilion)' }} />
                    <span className="font-mono-tech text-[10px] font-bold uppercase" style={{ color: 'var(--accent-vermilion)' }}>
                      {node.quarter} LESSON · {node.budgetActual}
                    </span>
                  </div>
                  <div className="font-semibold text-sm">{node.title}</div>
                  <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    <strong>Playbook Rule:</strong> {node.playbookRule}
                  </p>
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
                  Brief Me
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Security Alerts + Live Vault Telemetry */}
        <div className="lg:col-span-5 space-y-5">
          {/* Open Security Alert Box */}
          <div
            className="vault-card p-5 space-y-3"
            style={{
              borderColor:
                exposedCount > 0 ? 'var(--accent-vermilion)' : 'var(--accent-emerald)',
            }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-semibold flex items-center gap-2">
                {exposedCount > 0 ? (
                  <ShieldAlert className="w-5 h-5" style={{ color: 'var(--accent-vermilion)' }} />
                ) : (
                  <CheckCircle2 className="w-5 h-5" style={{ color: 'var(--accent-emerald)' }} />
                )}
                Access Rotation Watch
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('credentials')}
                className="vault-btn vault-btn-ghost px-2.5 py-1 text-xs"
              >
                Resolve Now
              </button>
            </div>
            <div className="space-y-2">
              {credentials
                .filter((c) => c.status !== 'rotated')
                .slice(0, 3)
                .map((c) => (
                  <div
                    key={c.id}
                    className="p-2.5 rounded-lg border text-xs flex items-center justify-between gap-2"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{c.name}</div>
                      <div className="font-mono-tech text-[10px]" style={{ color: 'var(--ink-muted)' }}>
                        {c.platform} · {c.status.toUpperCase()}
                      </div>
                    </div>
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          c.status === 'exposed'
                            ? 'var(--accent-vermilion)'
                            : 'var(--accent-amber)',
                      }}
                    />
                  </div>
                ))}
              {credentials.every((c) => c.status === 'rotated') && (
                <p className="text-xs" style={{ color: 'var(--accent-emerald)' }}>
                  Every tracked club account has been rotated and verified with an audit hash!
                </p>
              )}
            </div>
          </div>

          {/* Live Vault Activity Tape */}
          <div className="vault-card p-5 space-y-3">
            <h3 className="font-editorial text-lg font-semibold flex items-center gap-2">
              <FileText className="w-4 h-4" style={{ color: 'var(--accent-cobalt)' }} />
              Recent Vault Activity
            </h3>
            <div className="space-y-2.5">
              {activities.slice(0, 4).map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onNavigate(act.module)}
                  className="w-full text-left flex items-start gap-2.5 text-xs p-2 rounded-lg transition-colors cursor-pointer hover:opacity-85"
                  style={{ backgroundColor: 'var(--bg-canvas)' }}
                >
                  <span
                    className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                    style={{ backgroundColor: 'var(--accent-cobalt)' }}
                  />
                  <div className="flex-1">
                    <div>
                      <strong>{act.actor}</strong> {act.action}
                    </div>
                    <div className="font-mono-tech text-[10px] mt-0.5" style={{ color: 'var(--ink-muted)' }}>
                      {act.timestamp}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
