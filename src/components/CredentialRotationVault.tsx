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
  const [isScanningAnim, setIsScanningAnim] = useState<boolean>(false);
  const [justRotatedId, setJustRotatedId] = useState<string | null>(null);
  const [revealSecrets, setRevealSecrets] = useState<boolean>(false);
  const [platformFilter, setPlatformFilter] = useState<'all' | AssetPlatform>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | AssetStatus>('all');
  const [scriptModalAsset, setScriptModalAsset] = useState<CredentialAsset | null>(null);
  const [addModalOpen, setAddModalOpen] = useState<boolean>(false);
  const [editingOwnerId, setEditingOwnerId] = useState<string | null>(null);
  const [editingOwnerValue, setEditingOwnerValue] = useState<string>('');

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
    setIsScanningAnim(true);
    window.setTimeout(() => {
      const results = scanArtifactForSecrets(targetText);
      setFindings(results);
      setIsScanningAnim(false);
      if (results.length === 0) {
        onNotify(`Clean scan on ${targetName}: zero exposed secrets or personal emails.`);
      } else {
        onNotify(
          `Scanned ${targetName}: flagged ${results.length} exposed secret / personal email risk${
            results.length > 1 ? 's' : ''
          }.`
        );
      }
    }, 680);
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
      onNotify('All detected findings are already queued in Shared Accounts.');
      return;
    }

    const created: CredentialAsset[] = list.map((f, idx) => ({
      id: `cred-scan-${Date.now()}-${idx}`,
      name: `${f.type} (${f.redactedValue})`,
      platform: f.recommendedPlatform,
      currentOwner: `Found in ${scanFilename} (Line ${f.lineNumber})`,
      incomingOwner: 'Incoming 2026 Council Lead',
      riskLevel: f.severity,
      status: 'exposed',
      findingNote: `Auto-detected on line ${f.lineNumber} of ${scanFilename}: ${f.recommendation}`,
      rotationSteps: [
        f.recommendation,
        `Remove secret from ${scanFilename} and git history if committed`,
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
      `Added ${created.length} ownership transfer task${created.length > 1 ? 's' : ''} to checklist.`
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
        assetNote.trim() || 'Added to club handover rotation checklist.',
      rotationSteps: [
        `Invite ${assetIncomingOwner.trim() || 'incoming lead'} as Owner on ${assetPlatform}`,
        'Rotate password / API keys and store 2FA codes in shared club vault',
        'Remove outgoing senior administrative privileges',
      ],
      lastUpdated: new Date().toISOString().slice(0, 10),
    };
    onAddCredentials([created]);
    setAddModalOpen(false);
    setAssetName('');
    setAssetCurrentOwner('');
    setAssetIncomingOwner('');
    setAssetNote('');
    onNotify(`Added "${created.name}" to Shared Accounts.`);
  };

  const handleExportAudit = () => {
    const lines = [
      `# Handover Vault — Shared Accounts & Rotation Audit`,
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
    a.download = `shared-accounts-audit-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Downloaded Shared Accounts Audit Report (.md).');
  };

  const buildTransferScript = (asset: CredentialAsset) =>
    [
      `Subject: [Action Required] Handover Vault Transfer — ${asset.name}`,
      ``,
      `Hi ${asset.currentOwner} & ${asset.incomingOwner},`,
      ``,
      `Automated ownership transfer checklist for **${asset.name}** (${asset.platform}):`,
      `Finding: ${asset.findingNote}`,
      ``,
      `Steps:`,
      ...asset.rotationSteps.map((s, idx) => `${idx + 1}. ${s}`),
      ``,
      `Once done, click "1-Click Rotate & Verify" in Handover Vault to stamp the audit hash.`,
    ].join('\n');

  const copyTransferScript = async (asset: CredentialAsset) => {
    try {
      await navigator.clipboard.writeText(buildTransferScript(asset));
      onNotify(`Copied handoff script for ${asset.name}.`);
    } catch {
      onNotify('Clipboard access blocked.');
    }
  };

  return (
    <div className="space-y-6 animate-page-reveal">
      {/* Header Summary Card */}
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
                  backgroundColor:
                    stats.exposed > 0
                      ? 'var(--accent-rose-soft)'
                      : 'var(--accent-emerald-soft)',
                  color:
                    stats.exposed > 0
                      ? 'var(--accent-rose)'
                      : 'var(--accent-emerald)',
                }}
              >
                {stats.exposed > 0 ? (
                  <AlertOctagon className="w-3.5 h-3.5" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5" />
                )}
                {stats.exposed > 0
                  ? `${stats.exposed} Exposed Secret Alerts`
                  : 'All Accounts Safe'}
              </span>
              <span style={{ color: 'var(--text-muted)' }}>
                {stats.rotated} of {credentials.length} verified ({stats.pct}%)
              </span>
            </div>
            <h1 className="font-editorial text-3xl font-bold tracking-tight">
              Shared Accounts &amp; Logins
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              Scan handover docs and `.env` files for leaked keys or personal emails, then rotate
              GitHub, AWS, Instagram &amp; Canva ownership in 1 click.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="vault-btn vault-btn-ghost px-3.5 py-2 text-xs"
            >
              <Plus className="w-4 h-4" />
              Add Account
            </button>
            <button
              type="button"
              onClick={handleExportAudit}
              className="vault-btn vault-btn-ink px-3.5 py-2 text-xs"
            >
              <Download className="w-4 h-4" />
              Export Audit (.MD)
            </button>
          </div>
        </div>

        <div className="pt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="vault-subcard p-3.5">
            <div className="text-xs font-medium" style={{ color: 'var(--accent-rose)' }}>
              Exposed Secrets
            </div>
            <div className="font-editorial text-2xl font-bold mt-0.5">{stats.exposed}</div>
          </div>
          <div className="vault-subcard p-3.5">
            <div className="text-xs font-medium" style={{ color: 'var(--accent-amber-ink)' }}>
              Pending Transfer
            </div>
            <div className="font-editorial text-2xl font-bold mt-0.5">{stats.pending}</div>
          </div>
          <div className="vault-subcard p-3.5">
            <div className="text-xs font-medium" style={{ color: 'var(--accent-emerald)' }}>
              Rotated &amp; Safe
            </div>
            <div className="font-editorial text-2xl font-bold mt-0.5">{stats.rotated}</div>
          </div>
          <div className="vault-subcard p-3.5">
            <div className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              Handover Coverage
            </div>
            <div className="font-editorial text-2xl font-bold mt-0.5">{stats.pct}%</div>
          </div>
        </div>
      </section>

      {/* Live Secret Scanner with Laser Sweep Animation */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <section className="xl:col-span-6 vault-card p-6 space-y-4 animate-stagger-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-editorial text-xl font-semibold flex items-center gap-2">
                <FileSearch className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                Artifact Secret Scanner
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                Runs locally in your browser—leaked keys never leave your device.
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
              Upload File
            </button>
          </div>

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
                className="px-3 py-1.5 rounded-full text-xs font-mono-tech border cursor-pointer transition-colors"
                style={{
                  backgroundColor:
                    scanFilename === sample.filename
                      ? 'var(--espresso)'
                      : 'var(--bg-warm-card)',
                  color:
                    scanFilename === sample.filename
                      ? 'var(--bg-surface)'
                      : 'var(--text-secondary)',
                  borderColor:
                    scanFilename === sample.filename
                      ? 'var(--espresso)'
                      : 'var(--border-subtle)',
                }}
              >
                {sample.filename}
              </button>
            ))}
          </div>

          {/* Code Textarea with Terracotta Laser Scan Beam Overlay */}
          <div className="relative rounded-xl overflow-hidden">
            <textarea
              rows={9}
              value={scanText}
              onChange={(e) => setScanText(e.target.value)}
              placeholder="Paste a handover doc, repo README, or .env file..."
              className="vault-input w-full p-3.5 font-mono-tech text-xs leading-relaxed"
            />
            {isScanningAnim && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 h-1.5 animate-scan-beam"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, #1FC166, #17D059, #1FC166, transparent)',
                  boxShadow: '0 0 18px 4px rgba(31, 193, 102, 0.45)',
                }}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-tech text-[11px]" style={{ color: 'var(--text-muted)' }}>
              File: {scanFilename}
            </span>
            {/* Single Primary Terracotta CTA on Shared Accounts page */}
            <button
              type="button"
              disabled={isScanningAnim}
              onClick={() => handleRunScan()}
              className="vault-btn vault-btn-terracotta px-4 py-2 text-xs"
            >
              <ShieldAlert className="w-4 h-4" />
              {isScanningAnim ? 'Scanning Artifact…' : 'Scan for Exposed Secrets'}
            </button>
          </div>
        </section>

        {/* Detected Risks Panel */}
        <section className="xl:col-span-6 vault-card p-6 flex flex-col animate-stagger-3">
          <div
            className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div>
              <h2 className="font-editorial text-xl font-semibold">
                Detected Risks ({findings.length})
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Auto-generates transfer tasks in your checklist below.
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
                className="vault-btn vault-btn-ink px-3 py-1.5 text-xs"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Push All to Checklist
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[340px] py-3 space-y-2.5">
            {findings.length === 0 ? (
              <div className="py-12 text-center">
                <ShieldCheck
                  className="w-10 h-10 mx-auto mb-2"
                  style={{ color: 'var(--accent-emerald)' }}
                />
                <div className="font-semibold text-sm">Clean Handover File!</div>
                <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                  No exposed API tokens, passwords, or personal emails found in {scanFilename}.
                </p>
              </div>
            ) : (
              findings.map((f) => (
                <div
                  key={f.id}
                  className="vault-subcard p-3.5 text-xs space-y-1.5 animate-extract-pop"
                  style={{
                    borderColor:
                      f.severity === 'critical'
                        ? 'rgba(190, 18, 60, 0.35)'
                        : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-full uppercase"
                        style={{
                          backgroundColor:
                            f.severity === 'critical'
                              ? 'var(--accent-rose-soft)'
                              : 'var(--accent-tint)',
                          color:
                            f.severity === 'critical'
                              ? 'var(--accent-rose)'
                              : 'var(--accent-amber-ink)',
                        }}
                      >
                        {f.severity} • {f.type}
                      </span>
                      <span className="font-mono-tech text-[11px]" style={{ color: 'var(--text-muted)' }}>
                        Line {f.lineNumber}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={f.addedToChecklist}
                      onClick={() => handlePushFindingsToChecklist([f])}
                      className="vault-btn vault-btn-ghost px-2.5 py-1 text-[11px]"
                    >
                      {f.addedToChecklist ? '✓ Queued' : '+ Add Task'}
                    </button>
                  </div>
                  <div
                    className="font-mono-tech text-[11px] px-2.5 py-1.5 rounded-lg break-all border"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-subtle)',
                    }}
                  >
                    {revealSecrets ? f.matchedValue : f.redactedValue}
                  </div>
                  <p style={{ color: 'var(--text-secondary)' }}>{f.recommendation}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* 1-Click Ownership Transfer Checklist */}
      <section className="vault-card p-6 space-y-4 animate-stagger-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-xl font-semibold">
              1-Click Ownership Transfer Checklist ({filteredCredentials.length})
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              GitHub orgs, cloud consoles, Instagram/LinkedIn, Canva Teams, DNS &amp; payments.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['all', 'exposed', 'pending', 'rotated'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className="px-3 py-1 rounded-full text-xs font-mono-tech uppercase border cursor-pointer"
                style={{
                  backgroundColor:
                    statusFilter === st ? 'var(--espresso)' : 'var(--bg-warm-card)',
                  color:
                    statusFilter === st ? 'var(--bg-surface)' : 'var(--text-secondary)',
                  borderColor:
                    statusFilter === st ? 'var(--espresso)' : 'var(--border-subtle)',
                }}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div
          className="flex flex-wrap gap-1.5 pb-3 border-b"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button
            type="button"
            onClick={() => setPlatformFilter('all')}
            className="px-3 py-1 rounded-full text-xs font-medium border cursor-pointer"
            style={{
              backgroundColor:
                platformFilter === 'all' ? 'var(--bg-subtle)' : 'transparent',
              borderColor:
                platformFilter === 'all' ? 'var(--border-strong)' : 'var(--border-subtle)',
            }}
          >
            All Platforms
          </button>
          {PLATFORMS.map((plat) => (
            <button
              key={plat}
              type="button"
              onClick={() => setPlatformFilter(plat)}
              className="px-3 py-1 rounded-full text-xs font-medium border cursor-pointer"
              style={{
                backgroundColor:
                  platformFilter === plat ? 'var(--bg-subtle)' : 'transparent',
                borderColor:
                  platformFilter === plat ? 'var(--border-strong)' : 'var(--border-subtle)',
              }}
            >
              {plat}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filteredCredentials.map((asset) => {
            const isRotated = asset.status === 'rotated';
            const isExposed = asset.status === 'exposed';
            return (
              <div
                key={asset.id}
                className="vault-subcard p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                style={{
                  borderColor: isExposed
                    ? 'rgba(190, 18, 60, 0.35)'
                    : 'var(--border-subtle)',
                }}
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`font-mono-tech text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                        justRotatedId === asset.id ? 'animate-check-pop' : ''
                      }`}
                      style={{
                        backgroundColor: isRotated
                          ? 'var(--accent-emerald-soft)'
                          : isExposed
                          ? 'var(--accent-rose-soft)'
                          : 'var(--accent-tint)',
                        color: isRotated
                          ? 'var(--accent-emerald)'
                          : isExposed
                          ? 'var(--accent-rose)'
                          : 'var(--accent-amber-ink)',
                      }}
                    >
                      {asset.status}
                    </span>
                    <span
                      className="text-xs px-2.5 py-0.5 rounded-full border"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {asset.platform}
                    </span>
                    {asset.auditHash && (
                      <span
                        className="font-mono-tech text-[10px]"
                        style={{ color: 'var(--accent-emerald)' }}
                      >
                        ✓ {asset.auditHash}
                      </span>
                    )}
                  </div>

                  <div className="font-semibold text-sm">{asset.name}</div>
                  <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                    {asset.findingNote}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-xs pt-0.5">
                    <span style={{ color: 'var(--text-muted)' }}>
                      From: <strong style={{ color: 'var(--text-primary)' }}>{asset.currentOwner}</strong>
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>→</span>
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
                          className="vault-input px-2 py-0.5 text-xs"
                          autoFocus
                        />
                        <button type="submit" className="vault-btn vault-btn-ink px-2 py-0.5 text-[11px]">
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
                    onClick={() => {
                      setJustRotatedId(asset.id);
                      onToggleRotate(asset.id);
                      window.setTimeout(() => setJustRotatedId(null), 600);
                    }}
                    className={`vault-btn px-3.5 py-2 text-xs ${
                      isRotated ? 'vault-btn-ghost' : 'vault-btn-ink'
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
      </section>

      {/* Transfer Script Modal */}
      <ModalDialog
        open={Boolean(scriptModalAsset)}
        onClose={() => setScriptModalAsset(null)}
        title={scriptModalAsset ? `Transfer Protocol: ${scriptModalAsset.name}` : ''}
        subtitle={scriptModalAsset ? `${scriptModalAsset.platform} • Ready-to-send handoff brief` : ''}
      >
        {scriptModalAsset && (
          <div className="space-y-4 text-sm">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--text-muted)' }}>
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
              <div className="text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: 'var(--text-muted)' }}>
                Copyable Handoff Email / Slack Notice
              </div>
              <pre
                className="vault-subcard p-3.5 font-mono-tech text-xs whitespace-pre-wrap leading-relaxed"
              >
                {buildTransferScript(scriptModalAsset)}
              </pre>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => copyTransferScript(scriptModalAsset)}
                className="vault-btn vault-btn-terracotta px-4 py-2 text-xs"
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
        title="Add Shared Club Account"
        subtitle="Track ownership transfer for any GitHub org, cloud login, or social handle"
      >
        <form onSubmit={handleAddCustomAsset} className="space-y-3.5 text-sm">
          <div>
            <label className="block text-xs font-medium mb-1">Account / Asset Name *</label>
            <input
              type="text"
              required
              value={assetName}
              onChange={(e) => setAssetName(e.target.value)}
              placeholder="e.g., LinkedIn Company Page"
              className="vault-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Platform</label>
              <select
                value={assetPlatform}
                onChange={(e) => setAssetPlatform(e.target.value as AssetPlatform)}
                className="vault-input w-full px-3 py-2 text-sm"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Risk Level</label>
              <select
                value={assetRisk}
                onChange={(e) =>
                  setAssetRisk(e.target.value as CredentialAsset['riskLevel'])
                }
                className="vault-input w-full px-3 py-2 text-sm"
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
              <label className="block text-xs font-medium mb-1">Outgoing Owner</label>
              <input
                type="text"
                value={assetCurrentOwner}
                onChange={(e) => setAssetCurrentOwner(e.target.value)}
                placeholder="Vikram Rao"
                className="vault-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Incoming Owner</label>
              <input
                type="text"
                value={assetIncomingOwner}
                onChange={(e) => setAssetIncomingOwner(e.target.value)}
                placeholder="Meera Nair"
                className="vault-input w-full px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Handover Note</label>
            <textarea
              rows={2}
              value={assetNote}
              onChange={(e) => setAssetNote(e.target.value)}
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
              Add Account
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
