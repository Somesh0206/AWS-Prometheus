import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  GitBranch,
  KeyRound,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Mic,
  Moon,
  RotateCcw,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { AskAlumniCopilot } from './components/AskAlumniCopilot';
import { CredentialRotationVault } from './components/CredentialRotationVault';
import { DecisionGraphReplay } from './components/DecisionGraphReplay';
import { ExitInterviewStudio } from './components/ExitInterviewStudio';
import { ModalDialog } from './components/ModalDialog';
import { VaultOverview } from './components/VaultOverview';
import {
  SEED_ACTIVITIES,
  SEED_CREDENTIALS,
  SEED_DECISION_NODES,
  SEED_DOSSIERS,
} from './data/seedData';
import {
  ActivityEvent,
  CredentialAsset,
  DecisionNode,
  HandoverDossier,
  VaultTab,
} from './types/vault';

const STORAGE_KEYS = {
  dossiers: 'hv_dossiers_v1',
  decisions: 'hv_decisions_v1',
  credentials: 'hv_credentials_v1',
  activities: 'hv_activities_v1',
  theme: 'hv_theme_v1',
};

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<VaultTab>('overview');
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    loadState<'light' | 'dark'>(STORAGE_KEYS.theme, 'light')
  );
  const [dossiers, setDossiers] = useState<HandoverDossier[]>(() =>
    loadState(STORAGE_KEYS.dossiers, SEED_DOSSIERS)
  );
  const [decisions, setDecisions] = useState<DecisionNode[]>(() =>
    loadState(STORAGE_KEYS.decisions, SEED_DECISION_NODES)
  );
  const [credentials, setCredentials] = useState<CredentialAsset[]>(() =>
    loadState(STORAGE_KEYS.credentials, SEED_CREDENTIALS)
  );
  const [activities, setActivities] = useState<ActivityEvent[]>(() =>
    loadState(STORAGE_KEYS.activities, SEED_ACTIVITIES)
  );

  const [pendingCopilotPrompt, setPendingCopilotPrompt] = useState<string | null>(
    null
  );
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Sync theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Persist core vault collections
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.dossiers, JSON.stringify(dossiers));
      localStorage.setItem(STORAGE_KEYS.decisions, JSON.stringify(decisions));
      localStorage.setItem(STORAGE_KEYS.credentials, JSON.stringify(credentials));
      localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
    } catch {
      // ignore quota errors
    }
  }, [dossiers, decisions, credentials, activities]);

  // Global Cmd+K / Ctrl+K shortcut for Vault Search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const pushActivity = (actor: string, action: string, module: VaultTab) => {
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        timestamp: 'Just now',
        actor,
        action,
        module,
      },
      ...prev.slice(0, 14),
    ]);
  };

  // Cross-module handler when a new Exit-Interview Dossier is sealed
  const handlePublishDossier = (newDossier: HandoverDossier) => {
    setDossiers((prev) => [newDossier, ...prev]);

    // Auto-create a linked Decision-Graph node
    const linkedNode: DecisionNode = {
      id: `dec-exit-${Date.now()}`,
      title: `${newDossier.leadName} Handover (${newDossier.role.split(' ')[0]})`,
      year: 2026,
      quarter: 'Q2 2026',
      category: newDossier.role.toLowerCase().includes('tech')
        ? 'tech'
        : newDossier.role.toLowerCase().includes('fest')
        ? 'sponsorship'
        : 'events',
      outcome: 'succeeded',
      owner: newDossier.leadName,
      budgetPlanned: 'Exit Handover',
      budgetActual: `${newDossier.durationMinutes}m Sealed`,
      summary: newDossier.summary,
      whatWasTried: `Conducted structured AI Exit-Interview for ${newDossier.role}.`,
      whatHappened: `Compiled dossier ${newDossier.code} with ${newDossier.tribalWisdom.length} wisdom insights and ${newDossier.vendors.length} vendors.`,
      whyItHappened: 'Captured live tribal knowledge before graduation.',
      playbookRule:
        newDossier.tribalWisdom[0] ??
        newDossier.pitfalls[0] ??
        'Follow verified dossier checklist.',
      parentIds: [decisions[decisions.length - 1]?.id ?? 'dec-2026-sla-engine'],
      x: 845,
      y: 195,
      artifacts: [
        {
          id: `art-dos-${Date.now()}`,
          label: `${newDossier.code} Exit Transcript`,
          type: 'retro',
          date: newDossier.completedAt,
          excerpt: newDossier.summary,
        },
      ],
    };
    setDecisions((prev) => [...prev, linkedNode]);

    // Auto-inject any secret pointers into Credential Rotation Checklist
    if (newDossier.secretPointers.length > 0) {
      const autoCreds: CredentialAsset[] = newDossier.secretPointers.map((ptr, idx) => ({
        id: `cred-exit-${Date.now()}-${idx}`,
        name: `Exit-Interview Flag (${newDossier.leadName})`,
        platform: ptr.toLowerCase().includes('github')
          ? 'GitHub Org'
          : ptr.toLowerCase().includes('canva') || ptr.toLowerCase().includes('drive')
          ? 'Canva & Design'
          : ptr.toLowerCase().includes('instagram')
          ? 'Social Handles'
          : 'Cloud & Hosting',
        currentOwner: newDossier.leadName,
        incomingOwner: 'Incoming 2026 Council Lead',
        riskLevel: 'high',
        status: 'pending',
        findingNote: ptr,
        rotationSteps: [
          `Coordinate with ${newDossier.leadName} to transfer access referenced in ${newDossier.code}`,
          'Bind 2FA and recovery credentials to official club role email',
          'Mark rotated in Handover Vault to stamp verification hash',
        ],
        lastUpdated: newDossier.completedAt,
      }));
      setCredentials((prev) => [...autoCreds, ...prev]);
    }

    pushActivity(
      newDossier.leadName,
      `sealed Exit Dossier ${newDossier.code} (synced to Graph, Credentials & RAG)`,
      'interview'
    );
    showToast(
      `Published ${newDossier.code}! Synced to Decision-Graph, Access Checklist & Ask the Alumni.`
    );
  };

  const handleAddDecisionNode = (node: DecisionNode) => {
    setDecisions((prev) => [...prev, node]);
    pushActivity(node.owner, `logged "${node.title}" to Decision-Graph`, 'graph');
    showToast(`Added "${node.title}" to Decision-Graph and indexed into RAG.`);
  };

  const handleToggleRotateCredential = (id: string) => {
    let label = '';
    let nowRotated = false;
    setCredentials((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        label = c.name;
        if (c.status === 'rotated') {
          nowRotated = false;
          return {
            ...c,
            status: 'pending',
            auditHash: undefined,
            lastUpdated: new Date().toISOString().slice(0, 10),
          };
        }
        nowRotated = true;
        const hash = `SHA256:${Math.random().toString(16).slice(2, 6)}...${Math.random()
          .toString(16)
          .slice(2, 6)}`;
        return {
          ...c,
          status: 'rotated',
          auditHash: hash,
          lastUpdated: new Date().toISOString().slice(0, 10),
        };
      })
    );
    if (label) {
      pushActivity(
        'Access Vault',
        nowRotated ? `rotated & verified ${label}` : `reopened rotation for ${label}`,
        'credentials'
      );
      showToast(
        nowRotated
          ? `Verified rotation for ${label} with cryptographic audit stamp.`
          : `Reopened ${label} for transfer verification.`
      );
    }
  };

  const handleAddCredentials = (items: CredentialAsset[]) => {
    setCredentials((prev) => [...items, ...prev]);
    pushActivity(
      'Secret Scanner',
      `added ${items.length} access transfer task${items.length > 1 ? 's' : ''}`,
      'credentials'
    );
  };

  const handleUpdateCredentialOwner = (id: string, incomingOwner: string) => {
    setCredentials((prev) =>
      prev.map((c) => (c.id === id ? { ...c, incomingOwner } : c))
    );
    showToast(`Updated incoming lead to ${incomingOwner}.`);
  };

  const handleJumpToAskAlumni = (prompt: string) => {
    setPendingCopilotPrompt(prompt);
    setActiveTab('copilot');
  };

  const handleResetDemoData = () => {
    setDossiers(SEED_DOSSIERS);
    setDecisions(SEED_DECISION_NODES);
    setCredentials(SEED_CREDENTIALS);
    setActivities(SEED_ACTIVITIES);
    showToast('Restored default Prometheus 2023–2026 Vault dataset.');
  };

  const exposedAlertCount = credentials.filter((c) => c.status === 'exposed').length;

  // Global Quick Search Results
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: {
      id: string;
      title: string;
      subtitle: string;
      tab: VaultTab;
      badge: string;
    }[] = [];

    dossiers.forEach((d) => {
      const hay = `${d.code} ${d.leadName} ${d.role} ${d.summary} ${d.tribalWisdom.join(' ')}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: d.id,
          title: `${d.code} · ${d.leadName}`,
          subtitle: `${d.role} (${d.tenure})`,
          tab: 'interview',
          badge: 'DOSSIER',
        });
      }
    });

    decisions.forEach((n) => {
      const hay = `${n.title} ${n.quarter} ${n.owner} ${n.playbookRule} ${n.whatHappened}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: n.id,
          title: `${n.quarter} · ${n.title}`,
          subtitle: n.playbookRule,
          tab: 'graph',
          badge: n.outcome.toUpperCase(),
        });
      }
    });

    credentials.forEach((c) => {
      const hay = `${c.name} ${c.platform} ${c.currentOwner} ${c.incomingOwner} ${c.findingNote}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: c.id,
          title: c.name,
          subtitle: `${c.platform} · ${c.status.toUpperCase()}`,
          tab: 'credentials',
          badge: 'ACCESS',
        });
      }
    });

    return results.slice(0, 10);
  }, [searchQuery, dossiers, decisions, credentials]);

  const navItems: {
    id: VaultTab;
    label: string;
    shortDesc: string;
    icon: React.ReactNode;
    badge?: string;
    badgeAlert?: boolean;
  }[] = [
    {
      id: 'overview',
      label: 'Command Vault',
      shortDesc: 'Living Playbook Index',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'interview',
      label: 'AI Exit-Interview',
      shortDesc: 'Voice / Chat Dossier Bot',
      icon: <Mic className="w-4 h-4" />,
      badge: String(dossiers.length),
    },
    {
      id: 'graph',
      label: 'Decision-Graph',
      shortDesc: 'Post-Mortem Replay',
      icon: <GitBranch className="w-4 h-4" />,
      badge: String(decisions.length),
    },
    {
      id: 'credentials',
      label: 'Credential Vault',
      shortDesc: 'Scanner & 1-Click Rotation',
      icon: <KeyRound className="w-4 h-4" />,
      badge: exposedAlertCount > 0 ? `${exposedAlertCount}!` : 'OK',
      badgeAlert: exposedAlertCount > 0,
    },
    {
      id: 'copilot',
      label: 'Ask the Alumni',
      shortDesc: 'Cited RAG Co-Pilot',
      icon: <MessageSquareText className="w-4 h-4" />,
      badge: 'RAG',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row archival-grid">
      {/* Left Archival Index Rail (Desktop) */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-72 shrink-0 border-r sticky top-0 h-screen"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {/* Brand Emblem */}
        <div
          className="p-5 border-b"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-3 text-left cursor-pointer w-full"
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center border-2 shrink-0"
              style={{
                backgroundColor: 'var(--ink-primary)',
                color: 'var(--bg-surface)',
                borderColor: 'var(--ink-primary)',
              }}
            >
              <Archive className="w-5 h-5" />
            </div>
            <div>
              <div className="font-editorial text-xl font-bold leading-none">
                Handover Vault
              </div>
              <div
                className="font-mono-tech text-[10px] uppercase mt-1 tracking-wider"
                style={{ color: 'var(--accent-vermilion)' }}
              >
                LIVING PLAYBOOK ENGINE
              </div>
            </div>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="p-3.5 flex-1 space-y-1.5 overflow-y-auto" aria-label="Vault modules">
          <div
            className="font-mono-tech text-[10px] uppercase px-2.5 pb-1"
            style={{ color: 'var(--ink-muted)' }}
          >
            Institutional Engines
          </div>
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="w-full text-left px-3 py-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--ink-primary)' : 'transparent',
                  color: active ? 'var(--bg-surface)' : 'var(--ink-primary)',
                  borderColor: active ? 'var(--ink-primary)' : 'transparent',
                  boxShadow: active ? 'var(--shadow-card)' : 'none',
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="shrink-0">{item.icon}</span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{item.label}</div>
                    <div
                      className="text-[11px] truncate"
                      style={{
                        color: active ? 'rgba(255,255,255,0.72)' : 'var(--ink-muted)',
                      }}
                    >
                      {item.shortDesc}
                    </div>
                  </div>
                </div>
                {item.badge && (
                  <span
                    className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0"
                    style={
                      item.badgeAlert
                        ? {
                            backgroundColor: 'var(--accent-vermilion)',
                            color: '#ffffff',
                          }
                        : active
                        ? {
                            backgroundColor: 'rgba(255,255,255,0.18)',
                            color: 'var(--bg-surface)',
                          }
                        : {
                            backgroundColor: 'var(--bg-subtle)',
                            color: 'var(--ink-secondary)',
                          }
                    }
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Vault Telemetry & Actions */}
        <div
          className="p-4 border-t space-y-2.5"
          style={{
            borderColor: 'var(--border-hairline)',
            backgroundColor: 'var(--bg-subtle)',
          }}
        >
          <div className="flex items-center justify-between text-xs font-mono-tech">
            <span style={{ color: 'var(--ink-muted)' }}>MEMORY SYNC</span>
            <span style={{ color: 'var(--accent-emerald)' }}>● LIVE LOCAL</span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              className="vault-btn vault-btn-ghost flex-1 py-1.5 text-xs"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              {theme === 'light' ? 'Microfiche' : 'Archival'}
            </button>
            <button
              type="button"
              onClick={handleResetDemoData}
              title="Reset to default seeded club dataset"
              className="vault-btn vault-btn-ghost px-2.5 py-1.5 text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Archival Utility Bar */}
        <header
          className="sticky top-0 z-20 px-4 sm:px-6 py-3 border-b backdrop-blur-md flex items-center justify-between gap-3"
          style={{
            backgroundColor:
              theme === 'light'
                ? 'rgba(243, 239, 230, 0.88)'
                : 'rgba(13, 16, 21, 0.88)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden vault-btn vault-btn-ghost p-2"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="lg:hidden font-editorial font-bold text-lg">
              Handover Vault
            </div>

            {/* Quick Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden sm:flex items-center gap-3 px-3.5 py-1.5 rounded-lg border text-xs cursor-pointer transition-colors hover:opacity-90"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-secondary)',
              }}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search dossiers, vendors, post-mortems, keys…</span>
              <kbd
                className="font-mono-tech text-[10px] px-1.5 py-0.5 rounded border"
                style={{
                  backgroundColor: 'var(--bg-subtle)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search vault"
              className="sm:hidden vault-btn vault-btn-ghost p-2"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label="Toggle color theme"
              className="lg:hidden vault-btn vault-btn-ghost p-2"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('interview')}
              className="vault-btn vault-btn-accent px-3 py-1.5 text-xs"
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit Interview</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('copilot')}
              className="vault-btn vault-btn-primary px-3 py-1.5 text-xs"
            >
              <MessageSquareText className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ask Alumni</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer Navigation */}
        {mobileNavOpen && (
          <div
            className="lg:hidden p-3 border-b space-y-1.5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileNavOpen(false);
                }}
                className="w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between text-sm font-semibold cursor-pointer"
                style={{
                  backgroundColor:
                    activeTab === item.id ? 'var(--ink-primary)' : 'var(--bg-canvas)',
                  color:
                    activeTab === item.id ? 'var(--bg-surface)' : 'var(--ink-primary)',
                }}
              >
                <span className="flex items-center gap-2">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge && (
                  <span className="font-mono-tech text-xs">{item.badge}</span>
                )}
              </button>
            ))}
          </div>
        )}

        {/* Active Module Workspace */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {activeTab === 'overview' && (
            <VaultOverview
              dossiers={dossiers}
              decisions={decisions}
              credentials={credentials}
              activities={activities}
              onNavigate={setActiveTab}
              onQuickAsk={handleJumpToAskAlumni}
            />
          )}

          {activeTab === 'interview' && (
            <ExitInterviewStudio
              dossiers={dossiers}
              onPublishDossier={handlePublishDossier}
              onNotify={showToast}
            />
          )}

          {activeTab === 'graph' && (
            <DecisionGraphReplay
              nodes={decisions}
              onAddNode={handleAddDecisionNode}
              onAskAlumniAbout={handleJumpToAskAlumni}
              onNotify={showToast}
            />
          )}

          {activeTab === 'credentials' && (
            <CredentialRotationVault
              credentials={credentials}
              onToggleRotate={handleToggleRotateCredential}
              onAddCredentials={handleAddCredentials}
              onUpdateOwner={handleUpdateCredentialOwner}
              onNotify={showToast}
            />
          )}

          {activeTab === 'copilot' && (
            <AskAlumniCopilot
              dossiers={dossiers}
              decisions={decisions}
              credentials={credentials}
              pendingPrompt={pendingCopilotPrompt}
              onConsumePendingPrompt={() => setPendingCopilotPrompt(null)}
              onJumpToModule={setActiveTab}
              onNotify={showToast}
            />
          )}
        </main>
      </div>

      {/* Global Quick Search Modal */}
      <ModalDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search Handover Vault"
        subtitle="Instant lookup across senior dossiers, post-mortems, vendors, and credentials"
      >
        <div className="space-y-4">
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Type e.g. SoundCraft, AWS, sponsorship, Instagram, Ananya..."
            className="w-full px-3.5 py-2.5 rounded-lg border text-sm"
            style={{
              backgroundColor: 'var(--bg-canvas)',
              borderColor: 'var(--border-strong)',
              color: 'var(--ink-primary)',
            }}
          />

          <div className="space-y-2 max-h-[340px] overflow-y-auto">
            {!searchQuery.trim() ? (
              <div className="text-xs space-y-2" style={{ color: 'var(--ink-secondary)' }}>
                <p>Try searching for:</p>
                <div className="flex flex-wrap gap-1.5">
                  {['SoundCraft', 'sponsorship', 'AWS', 'Instagram', 'Canva', 'DevForge'].map(
                    (term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setSearchQuery(term)}
                        className="px-2.5 py-1 rounded-md border font-mono-tech text-xs cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                        }}
                      >
                        {term}
                      </button>
                    )
                  )}
                </div>
              </div>
            ) : searchResults.length === 0 ? (
              <div className="py-6 text-center space-y-2">
                <p className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                  No exact record found for “{searchQuery}”.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const q = searchQuery;
                    setSearchOpen(false);
                    setSearchQuery('');
                    handleJumpToAskAlumni(q);
                  }}
                  className="vault-btn vault-btn-primary px-3 py-1.5 text-xs"
                >
                  Ask the Alumni Co-Pilot Instead
                </button>
              </div>
            ) : (
              searchResults.map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(res.tab);
                    setSearchOpen(false);
                    setSearchQuery('');
                  }}
                  className="w-full text-left p-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer hover:opacity-90"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{res.title}</div>
                    <div className="text-xs truncate mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
                      {res.subtitle}
                    </div>
                  </div>
                  <span
                    className="font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded shrink-0"
                    style={{
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--accent-cobalt)',
                    }}
                  >
                    {res.badge}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </ModalDialog>

      {/* Live Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-md px-4 py-3 rounded-xl border-2 flex items-center gap-2.5 text-xs font-medium shadow-xl"
          style={{
            backgroundColor: 'var(--ink-primary)',
            color: 'var(--bg-surface)',
            borderColor: 'var(--accent-emerald)',
          }}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-emerald)' }} />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
