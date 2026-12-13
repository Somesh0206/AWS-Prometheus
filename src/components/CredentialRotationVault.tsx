import React, { useMemo, useRef, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  ClipboardCopy,
  Download,
  Eye,
  EyeOff,
  FileSearch,
  KeyRound,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Terminal,
  Upload,
} from 'lucide-react';
import { SAMPLE_SCAN_ARTIFACTS } from '../data/seedData';
import {
  AssetPlatform,
  AssetStatus,
  CredentialAsset,
  SecretFinding,
} from '../types/vault';
import { scanArtifactForSecrets } from '../utils/secretScanner';
import { ModalDialog } from './ModalDialog';

interface CredentialRotationVaultProps {
  credentials: CredentialAsset[];
  onToggleRotate: (id: string) => void;
  onAddCredentials: (items: CredentialAsset[]) => void;
  onUpdateOwner: (id: string, incomingOwner: string) => void;
  onNotify: (msg: string) => void;
}

const PLATFORMS: AssetPlatform[] = [
  'GitHub Org',
  'Cloud & Hosting',
  'Social Handles',
  'Canva & Design',
  'Domain & DNS',
  'Finance & Payments',
];

export const CredentialRotationVault: React.FC<CredentialRotationVaultProps> = ({
  credentials,
  onToggleRotate,
  onAddCredentials,
  onUpdateOwner,
  onNotify,
}) => {
  const [scanText, setScanText] = useState<string>(SAMPLE_SCAN_ARTIFACTS[0].content);
  const [scanFilename, setScanFilename] = useState<string>(SAMPLE_SCAN_ARTIFACTS[0].filename);
  const [findings, setFindings] = useState<SecretFinding[]>(() =>
    scanArtifactForSecrets(SAMPLE_SCAN_ARTIFACTS[0].content)
  );
  const [revealSecrets, setRevealSecrets] = useState<boolean>(false);
  const [platformFilter, setPlatformFilter] = useState<'all' | AssetPlatform>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AssetStatus>('all');
  const [scriptModalAsset, setScriptModalAsset] = useState<CredentialAsset | null>(null);
  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);
  const [editingOwnerId, setEditingOwnerId] = useState<string | null>(null);
  const [editingOwnerValue, setEditingOwnerValue] = useState<string>('');

  // Custom asset form
  const [assetName, setAssetName] = useState('');
  const [assetPlatform, setAssetPlatform] = useState<AssetPlatform>('GitHub Org');
  const [assetCurrentOwner, setAssetCurrentOwner] = useState('');
  const [assetIncomingOwner, setAssetIncomingOwner] = useState('');
  const [assetRisk, setAssetRisk] = useState<CredentialAsset['riskLevel']>('high');
  const [assetNote, setAssetNote] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stats = useMemo(() => {
    const exposed = credentials.filter((c) => c.status === 'exposed').length;
    const pending = credentials.filter((c) => c.status === 'pending').length;
    const rotated = credentials.filter((c) => c.status === 'rotated').length;
    const pct = credentials.length
      ? Math.round((rotated / credentials.length) * 100)
      : 100;
    return { exposed, pending, rotated, pct };
  }, [credentials]);

  const filteredCredentials = useMemo(() => {
    return credentials.filter((c) => {
      if (platformFilter !== 'all' && c.platform !== platformFilter) return false;
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      return true;
    });
  }, [credentials, platformFilter, statusFilter]);

  const handleRunScan = (textOverride?: string, nameOverride?: string) => {
    const targetText = textOverride ?? scanText;
    const targetName = nameOverride ?? scanFilename;
    const results = scanArtifactForSecrets(targetText);
    setFindings(results);
    if (results.length === 0) {
      onNotify(`Scan complete on ${targetName}: zero exposed secrets or personal emails found!`);
    } else {
      onNotify(
        `Scanned ${targetName}: detected ${results.length} exposed secret / ownership risk${
          results.length > 1 ? 's' : ''
        }.`
      );
    }
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      setScanFilename(file.name);
      setScanText(content);
      handleRunScan(content, file.name);
    };
    reader.readAsText(file);
  };

  const handlePushFindingsToChecklist = (subset?: SecretFinding[]) => {
    const list = (subset ?? findings).filter((f) => !f.addedToChecklist);
    if (list.length === 0) {
      onNotify('All detected findings are already in your Ownership Transfer Checklist.');
      return;
    }

    const created: CredentialAsset[] = list.map((f, idx) => ({
      id: `cred-scan-${Date.now()}-${idx}`,
      name: `${f.type} (${f.redactedValue})`,
      platform: f.recommendedPlatform,
      currentOwner: `Detected in ${scanFilename} (Line ${f.lineNumber})`,
      incomingOwner: 'Incoming 2026 Council Lead',
      riskLevel: f.severity,
      status: 'exposed',
      findingNote: `Auto-detected on line ${f.lineNumber} of ${scanFilename}: ${f.recommendation}`,
      rotationSteps: [
        f.recommendation,
        `Scrub secret from ${scanFilename} and git history if committed`,
        'Verify incoming lead has role-based access with 2FA enabled',
      ],
      lastUpdated: new Date().toISOString().slice(0, 10),
    }));

    onAddCredentials(created);
    const addedIds = new Set(list.map((f) => f.id));
    setFindings((prev) =>
      prev.map((f) => (addedIds.has(f.id) ? { ...f, addedToChecklist: true } : f))
    );
    onNotify(
      `Generated ${created.length} ownership transfer task${created.length > 1 ? 's' : ''} in checklist.`
    );
  };

  const handleAddCustomAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetName.trim()) return;
    const created: CredentialAsset = {
      id: `cred-custom-${Date.now()}`,
      name: assetName.trim(),
      platform: assetPlatform,
      currentOwner: assetCurrentOwner.trim() || 'Outgoing Senior Lead',
      incomingOwner: assetIncomingOwner.trim() || 'Incoming Junior Lead',
      riskLevel: assetRisk,
      status: 'pending',
      findingNote:
        assetNote.trim() || 'Added manually to club handover rotation checklist.',
      rotationSteps: [
        `Invite ${assetIncomingOwner.trim() || 'incoming lead'} as Admin/Owner on ${assetPlatform}`,
        'Rotate API tokens / password and bind 2FA to shared club vault',
        'Revoke outgoing senior administrative privileges',
      ],
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    onAddCredentials([created]);
    setAddModalOpen(false);
    setAssetName('');
    setAssetCurrentOwner('');
    setAssetIncomingOwner('');
    setAssetNote('');
    onNotify(`Added "${created.name}" to Ownership Transfer Checklist.`);
  };

  const handleExportAudit = () => {
    const lines = [
      `# Handover Vault — Credential & Access Rotation Audit`,
      `**Generated:** ${new Date().toISOString().slice(0, 10)} | **Rotated:** ${stats.rotated}/${credentials.length} (${stats.pct}%)`,
      ``,
      ...credentials.map(
        (c) =>
          `- [${c.status === 'rotated' ? 'x' : ' '}] **${c.name}** (${c.platform}) | Status: \`${c.status.toUpperCase()}\` | ${c.currentOwner} → ${c.incomingOwner}${
            c.auditHash ? ` | Verified \`${c.auditHash}\`` : ''
          }`
      ),
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `handover-credential-audit-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded Credential Rotation Audit Report (.md).');
  };

  const buildTransferScript = (asset: CredentialAsset) => {
    return [
      `Subject: [Action Required] Handover Vault Transfer — ${asset.name}`,
      ``,
      `Hi ${asset.currentOwner} & ${asset.incomingOwner},`,
      ``,
      `This is an automated ownership transfer checklist generated by Handover Vault for **${asset.name}** (${asset.platform}).`,
      ``,
      `Finding: ${asset.findingNote}`,
      ``,
      `Required Steps:`,
      ...asset.rotationSteps.map((s, idx) => `${idx + 1}. ${s}`),
      ``,
      `Once completed, click "1-Click Rotate & Verify" in Handover Vault to stamp the audit hash.`,
    ].join('\n');
  };

  const copyTransferScript = async (asset: CredentialAsset) => {
    try {
      await navigator.clipboard.writeText(buildTransferScript(asset));
      onNotify(`Copied handoff script for ${asset.name}.`);
    } catch {
      onNotify('Clipboard access blocked.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Security Health Strip */}
      <div className="vault-card-strong p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="stamp-badge"
                style={{
                  color: stats.exposed > 0 ? 'var(--accent-vermilion)' : 'var(--accent-emerald)',
                  backgroundColor:
                    stats.exposed > 0
                      ? 'var(--accent-vermilion-soft)'
                      : 'var(--accent-emerald-soft)',
                }}
              >
                {stats.exposed > 0 ? (
                  <AlertOctagon className="w-3 h-3" />
                ) : (
                  <ShieldCheck className="w-3 h-3" />
                )}
                {stats.exposed > 0
                  ? `${stats.exposed} EXPOSED SECRET ALERTS`
                  : 'ALL EXPOSURES CLEARED'}
              </span>
              <span className="font-mono-tech text-xs" style={{ color: 'var(--ink-muted)' }}>
                {stats.rotated}/{credentials.length} ASSETS ROTATED ({stats.pct}%)
              </span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
              Automated Credential &amp; Access Rotation Vault
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--ink-secondary)' }}>
              Scan chaotic handover docs, `.env` dumps, and repo READMEs for leaked API keys or
              personal Gmail ownership—and generate a 1-click transfer checklist.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="vault-btn vault-btn-ghost px-3.5 py-2 text-xs"
            >
              <Plus className="w-4 h-4" />
              Add Club Asset
            </button>
            <button
              type="button"
              onClick={handleExportAudit}
              className="vault-btn vault-btn-primary px-3.5 py-2 text-xs"
            >
              <Download className="w-4 h-4" />
              Export Audit (.MD)
            </button>
          </div>
        </div>

        {/* Progress Meter */}
        <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 rounded-lg border" style={{ backgroundColor: 'var(--accent-vermilion-soft)', borderColor: 'var(--accent-vermilion)' }}>
            <div className="font-mono-tech text-[10px] uppercase font-bold" style={{ color: 'var(--accent-vermilion)' }}>
              Exposed / Critical
            </div>
            <div className="font-editorial text-2xl font-bold mt-0.5">{stats.exposed}</div>
          </div>
          <div className="p-3 rounded-lg border" style={{ backgroundColor: 'var(--accent-amber-soft)', borderColor: 'var(--accent-amber)' }}>
            <div className="font-mono-tech text-[10px] uppercase font-bold" style={{ color: 'var(--accent-amber)' }}>
              Pending Transfer
            </div>
            <div className="font-editorial text-2xl font-bold mt-0.5">{stats.pending}</div>
          </div>
          <div className="p-3 rounded-lg border" style={{ backgroundColor: 'var(--accent-emerald-soft)', borderColor: 'var(--accent-emerald)' }}>
            <div className="font-mono-tech text-[10px] uppercase font-bold" style={{ color: 'var(--accent-emerald)' }}>
              Rotated &amp; Verified
            </div>
            <div className="font-editorial text-2xl font-bold mt-0.5">{stats.rotated}</div>
          </div>
          <div className="p-3 rounded-lg border" style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}>
            <div className="font-mono-tech text-[10px] uppercase font-bold" style={{ color: 'var(--ink-muted)' }}>
              Rotation Coverage
            </div>
            <div className="font-editorial text-2xl font-bold mt-0.5">{stats.pct}%</div>
          </div>
        </div>
      </div>

      {/* Live Secret & Personal Email Scanner */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6 vault-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-editorial text-xl font-semibold flex items-center gap-2">
                <FileSearch className="w-5 h-5" style={{ color: 'var(--accent-vermilion)' }} />
                Artifact Secret Scanner
              </h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                Runs 100% locally in-browser—no leaked keys ever leave your device.
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,.env,.json,.js,.ts,.py,.yml,.yaml,.csv"
              className="hidden"
              onChange={(e) => handleFileUpload(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="vault-btn vault-btn-ghost px-3 py-1.5 text-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload Doc / .env
            </button>
          </div>

          {/* Sample Artifact Loaders */}
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_SCAN_ARTIFACTS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => {
                  setScanFilename(sample.filename);
                  setScanText(sample.content);
                  handleRunScan(sample.content, sample.filename);
                }}
                className="px-2.5 py-1.5 rounded-md text-xs font-mono-tech border cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    scanFilename === sample.filename
                      ? 'var(--ink-primary)'
                      : 'var(--bg-canvas)',
                  color:
                    scanFilename === sample.filename
                      ? 'var(--bg-surface)'
                      : 'var(--ink-secondary)',
                  borderColor:
                    scanFilename === sample.filename
                      ? 'var(--ink-primary)'
                      : 'var(--border-hairline)',
                }}
              >
                {sample.filename}
              </button>
            ))}
          </div>

          <textarea
            rows={10}
            value={scanText}
            onChange={(e) => setScanText(e.target.value)}
            placeholder="Paste a handover markdown doc, repo README, or .env file here..."
            className="w-full p-3 rounded-xl border font-mono-tech text-xs leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--ink-primary)',
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-tech text-[11px]" style={{ color: 'var(--ink-muted)' }}>
              Target: {scanFilename}
            </span>
            <button
              type="button"
              onClick={() => handleRunScan()}
              className="vault-btn vault-btn-accent px-4 py-2 text-xs"
            >
              <ShieldAlert className="w-4 h-4" />
              Scan for Exposed Secrets
            </button>
          </div>
        </div>

        {/* Scanner Results Pane */}
        <div className="xl:col-span-6 vault-card p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
            <div>
              <h3 className="font-editorial text-xl font-semibold">
                Detected Risks ({findings.length})
              </h3>
              <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                Push findings into the Ownership Transfer Checklist with 1 click.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRevealSecrets((r) => !r)}
                className="vault-btn vault-btn-ghost px-2.5 py-1.5 text-xs"
              >
                {revealSecrets ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {revealSecrets ? 'Mask' : 'Reveal'}
              </button>
              <button
                type="button"
                disabled={findings.length === 0 || findings.every((f) => f.addedToChecklist)}
                onClick={() => handlePushFindingsToChecklist()}
                className="vault-btn vault-btn-primary px-3 py-1.5 text-xs"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Push All to Checklist
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[340px] py-3 space-y-2.5">
            {findings.length === 0 ? (
              <div className="py-14 text-center">
                <ShieldCheck
                  className="w-10 h-10 mx-auto mb-2"
                  style={{ color: 'var(--accent-emerald)' }}
                />
                <div className="font-semibold text-sm">Clean Handover Artifact!</div>
                <p className="text-xs mt-1" style={{ color: 'var(--ink-secondary)' }}>
                  No hardcoded API keys, DB passwords, or personal emails detected in{' '}
                  <span className="font-mono-tech">{scanFilename}</span>.
                </p>
              </div>
            ) : (
              findings.map((f) => (
                <div
                  key={f.id}
                  className="p-3 rounded-xl border text-xs space-y-1.5"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor:
                      f.severity === 'critical'
                        ? 'var(--accent-vermilion)'
                        : 'var(--border-hairline)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded uppercase"
                        style={{
                          backgroundColor:
                            f.severity === 'critical'
                              ? 'var(--accent-vermilion-soft)'
                              : 'var(--accent-amber-soft)',
                          color:
                            f.severity === 'critical'
                              ? 'var(--accent-vermilion)'
                              : 'var(--accent-amber)',
                        }}
                      >
                        {f.severity} · {f.type}
                      </span>
                      <span className="font-mono-tech text-[11px]" style={{ color: 'var(--ink-muted)' }}>
                        Line {f.lineNumber}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={f.addedToChecklist}
                      onClick={() => handlePushFindingsToChecklist([f])}
                      className="vault-btn vault-btn-ghost px-2 py-1 text-[11px]"
                    >
                      {f.addedToChecklist ? '✓ In Checklist' : '+ Add Task'}
                    </button>
                  </div>
                  <div className="font-mono-tech text-[11px] px-2 py-1 rounded break-all" style={{ backgroundColor: 'var(--bg-subtle)' }}>
                    {revealSecrets ? f.matchedValue : f.redactedValue}
                  </div>
                  <p style={{ color: 'var(--ink-secondary)' }}>{f.recommendation}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 1-Click Ownership Transfer Checklist */}
      <div className="vault-card p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="font-editorial text-xl font-semibold">
              1-Click Ownership Transfer Checklist ({filteredCredentials.length})
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
              GitHub orgs, cloud consoles, social handles, Canva teams, DNS &amp; payment gateways.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['all', 'exposed', 'pending', 'rotated'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className="px-2.5 py-1 rounded-md text-xs font-mono-tech uppercase border cursor-pointer"
                style={{
                  backgroundColor:
                    statusFilter === st ? 'var(--ink-primary)' : 'var(--bg-canvas)',
                  color:
                    statusFilter === st ? 'var(--bg-surface)' : 'var(--ink-secondary)',
                  borderColor:
                    statusFilter === st ? 'var(--ink-primary)' : 'var(--border-hairline)',
                }}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Platform Filter Row */}
        <div className="flex flex-wrap gap-1.5 pb-2 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
          <button
            type="button"
            onClick={() => setPlatformFilter('all')}
            className="px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer"
            style={{
              backgroundColor:
                platformFilter === 'all' ? 'var(--bg-subtle)' : 'transparent',
              borderColor:
                platformFilter === 'all' ? 'var(--border-strong)' : 'var(--border-hairline)',
            }}
          >
            All Platforms
          </button>
          {PLATFORMS.map((plat) => (
            <button
              key={plat}
              type="button"
              onClick={() => setPlatformFilter(plat)}
              className="px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer"
              style={{
                backgroundColor:
                  platformFilter === plat ? 'var(--bg-subtle)' : 'transparent',
                borderColor:
                  platformFilter === plat
                    ? 'var(--border-strong)'
                    : 'var(--border-hairline)',
              }}
            >
              {plat}
            </button>
          ))}
        </div>

        {/* Checklist Items */}
        <div className="space-y-3">
          {filteredCredentials.map((asset) => {
            const isRotated = asset.status === 'rotated';
            const isExposed = asset.status === 'exposed';
            const statusColor = isRotated
              ? 'var(--accent-emerald)'
              : isExposed
              ? 'var(--accent-vermilion)'
              : 'var(--accent-amber)';
            const statusSoft = isRotated
              ? 'var(--accent-emerald-soft)'
              : isExposed
              ? 'var(--accent-vermilion-soft)'
              : 'var(--accent-amber-soft)';

            return (
              <div
                key={asset.id}
                className="p-4 rounded-xl border flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: isExposed
                    ? 'var(--accent-vermilion)'
                    : 'var(--border-hairline)',
                }}
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="stamp-badge"
                      style={{ color: statusColor, backgroundColor: statusSoft }}
                    >
                      {asset.status}
                    </span>
                    <span
                      className="font-mono-tech text-[11px] px-2 py-0.5 rounded border"
                      style={{
                        borderColor: 'var(--border-hairline)',
                        backgroundColor: 'var(--bg-surface)',
                      }}
                    >
                      {asset.platform}
                    </span>
                    {asset.auditHash && (
                      <span className="font-mono-tech text-[10px]" style={{ color: 'var(--accent-emerald)' }}>
                        ✓ {asset.auditHash}
                      </span>
                    )}
                  </div>
                  <div className="font-semibold text-sm">{asset.name}</div>
                  <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    {asset.findingNote}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                    <span style={{ color: 'var(--ink-muted)' }}>
                      From: <strong style={{ color: 'var(--ink-primary)' }}>{asset.currentOwner}</strong>
                    </span>
                    <span style={{ color: 'var(--ink-muted)' }}>→</span>
                    {editingOwnerId === asset.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (editingOwnerValue.trim()) {
                            onUpdateOwner(asset.id, editingOwnerValue.trim());
                          }
                          setEditingOwnerId(null);
                        }}
                        className="inline-flex items-center gap-1.5"
                      >
                        <input
                          type="text"
                          value={editingOwnerValue}
                          onChange={(e) => setEditingOwnerValue(e.target.value)}
                          className="px-2 py-0.5 rounded border text-xs"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            borderColor: 'var(--border-strong)',
                          }}
                          autoFocus
                        />
                        <button type="submit" className="vault-btn vault-btn-primary px-2 py-0.5 text-[11px]">
                          Save
                        </button>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingOwnerId(asset.id);
                          setEditingOwnerValue(asset.incomingOwner);
                        }}
                        className="underline decoration-dotted cursor-pointer font-semibold"
                        title="Click to reassign incoming lead"
                      >
                        To: {asset.incomingOwner}
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setScriptModalAsset(asset)}
                    className="vault-btn vault-btn-ghost px-3 py-2 text-xs"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    Transfer Script
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleRotate(asset.id)}
                    className={`vault-btn px-3.5 py-2 text-xs ${
                      isRotated ? 'vault-btn-ghost' : 'vault-btn-primary'
                    }`}
                  >
                    {isRotated ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" />
                        Reopen
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        1-Click Rotate &amp; Verify
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Transfer Script Modal */}
      <ModalDialog
        open={Boolean(scriptModalAsset)}
        onClose={() => setScriptModalAsset(null)}
        title={scriptModalAsset ? `Transfer Protocol: ${scriptModalAsset.name}` : ''}
        subtitle={scriptModalAsset ? `${scriptModalAsset.platform} · Automated Handoff Brief` : ''}
      >
        {scriptModalAsset && (
          <div className="space-y-4 text-sm">
            <div className="space-y-2">
              <div className="font-mono-tech text-[11px] uppercase font-bold" style={{ color: 'var(--accent-cobalt)' }}>
                Step-by-Step Rotation Checklist
              </div>
              <ol className="list-decimal list-inside space-y-1.5 text-xs">
                {scriptModalAsset.rotationSteps.map((step, i) => (
                  <li key={i} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <div className="font-mono-tech text-[11px] uppercase font-bold mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                Ready-to-Send Handoff Email / Slack Notice
              </div>
              <pre
                className="p-3 rounded-xl border font-mono-tech text-xs whitespace-pre-wrap leading-relaxed"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                {buildTransferScript(scriptModalAsset)}
              </pre>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => copyTransferScript(scriptModalAsset)}
                className="vault-btn vault-btn-primary px-4 py-2 text-xs"
              >
                <ClipboardCopy className="w-3.5 h-3.5" />
                Copy Handoff Script
              </button>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* Add Custom Asset Modal */}
      <ModalDialog
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Club Asset to Rotation Checklist"
        subtitle="Track ownership transfer for any repository, cloud account, or social handle"
      >
        <form onSubmit={handleAddCustomAsset} className="space-y-3 text-sm">
          <div>
            <label className="block font-mono-tech text-[11px] uppercase mb-1">
              Asset Name *
            </label>
            <input
              type="text"
              required
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
              placeholder="e.g., LinkedIn Company Page (`Prometheus Society`)"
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
                Platform
              </label>
              <select
                value={assetPlatform}
                onChange={(e) => setAssetPlatform(e.target.value as AssetPlatform)}
                className="w-full px-3 py-2 rounded-lg border text-sm"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase mb-1">
                Risk Level
              </label>
              <select
                value={assetRisk}
                onChange={(e) =>
                  setAssetRisk(e.target.value as CredentialAsset['riskLevel'])
                }
                className="w-full px-3 py-2 rounded-lg border text-sm"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-mono-tech text-[11px] uppercase mb-1">
                Outgoing Owner
              </label>
              <input
                type="text"
                value={assetCurrentOwner}
                onChange={(e) => setAssetCurrentOwner(e.target.value)}
                placeholder="e.g., Vikram Rao (personal email)"
                className="w-full px-3 py-2 rounded-lg border text-sm"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-hairline)',
                }}
              />
            </div>
            <div>
              <label className="block font-mono-tech text-[11px] uppercase mb-1">
                Incoming Owner
              </label>
              <input
                type="text"
                value={assetIncomingOwner}
                onChange={(e) => setAssetIncomingOwner(e.target.value)}
                placeholder="e.g., Meera Nair (2026 Media Lead)"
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
              Finding / Handover Note
            </label>
            <textarea
              rows={2}
              value={assetNote}
              onChange={(e) => setAssetNote(e.target.value)}
              placeholder="Why does this access need to be rotated?"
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
              Add Asset
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
