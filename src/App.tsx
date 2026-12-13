import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  GitBranch,
  GraduationCap,
  HelpCircle,
  KeyRound,
  Menu,
  MessageSquareText,
  Mic,
  Moon,
  RotateCcw,
  Search,
  Sparkles,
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
  dossiers: 'hv_dossiers_v2',
  decisions: 'hv_decisions_v2',
  credentials: 'hv_credentials_v2',
  activities: 'hv_activities_v2',
  theme: 'hv_theme_v2',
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
  // Default to Exit Interview matching the primary template showcase
  const [activeTab, setActiveTab] = useState<VaultTab>('interview');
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
  const [howItWorksOpen, setHowItWorksOpen] = useState<boolean>(false);
  const [committeeModalOpen, setCommitteeModalOpen] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
    } catch {
      // ignore storage errors
    }
  }, [theme]);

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

  const showToast = (msg: string) => setToast(msg);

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

  const handlePublishDossier = (newDossier: HandoverDossier) => {
    setDossiers((prev) => [newDossier, ...prev]);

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
      whatWasTried: `Conducted guided AI Exit Interview for ${newDossier.role}.`,
      whatHappened: `Compiled playbook ${newDossier.code} with ${newDossier.vendors.length} vendors and ${newDossier.tribalWisdom.length} tips.`,
      whyItHappened: 'Captured senior knowledge before graduation.',
      playbookRule:
        newDossier.tribalWisdom[0] ??
        newDossier.pitfalls[0] ??
        'Follow verified senior playbook checklist.',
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

    if (newDossier.secretPointers.length > 0) {
      const autoCreds: CredentialAsset[] = newDossier.secretPointers.map((ptr, idx) => ({
        id: `cred-exit-${Date.now()}-${idx}`,
        name: `Handover Account Flag (${newDossier.leadName})`,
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
          'Bind 2FA and recovery credentials to official club email',
          'Mark rotated in Shared Accounts to stamp verification hash',
        ],
        lastUpdated: newDossier.completedAt,
      }));
      setCredentials((prev) => [...autoCreds, ...prev]);
    }

    pushActivity(
      newDossier.leadName,
      `sealed playbook ${newDossier.code} (synced across Vault)`,
      'interview'
    );
    showToast(
      `Sealed ${newDossier.code}! Auto-synced to Past Decisions, Shared Accounts & Ask Past Leads.`
    );
  };

  const handleAddDecisionNode = (node: DecisionNode) => {
    setDecisions((prev) => [...prev, node]);
    pushActivity(node.owner, `logged "${node.title}" to Past Decisions`, 'graph');
    showToast(`Added "${node.title}" to Past Decisions & Ask Past Leads.`);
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
        'Shared Accounts',
        nowRotated ? `rotated & verified ${label}` : `reopened rotation for ${label}`,
        'credentials'
      );
      showToast(
        nowRotated
          ? `Rotated & verified ${label} with audit hash!`
          : `Reopened ${label} for transfer verification.`
      );
    }
  };

  const handleAddCredentials = (items: CredentialAsset[]) => {
    setCredentials((prev) => [...items, ...prev]);
    pushActivity(
      'Secret Scanner',
      `queued ${items.length} account transfer${items.length > 1 ? 's' : ''}`,
      'credentials'
    );
  };

  const handleUpdateCredentialOwner = (id: string, incomingOwner: string) => {
    setCredentials((prev) =>
      prev.map((c) => (c.id === id ? { ...c, incomingOwner } : c))
    );
    showToast(`Reassigned incoming owner to ${incomingOwner}.`);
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
    setCommitteeModalOpen(false);
    showToast('Restored clean Cultural Fest Committee 2025–26 demo dataset.');
  };

  const exposedCount = credentials.filter((c) => c.status === 'exposed').length;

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
          title: `${d.code} • ${d.leadName}`,
          subtitle: `${d.role} (${d.tenure})`,
          tab: 'interview',
          badge: 'PLAYBOOK',
        });
      }
    });

    decisions.forEach((n) => {
      const hay = `${n.title} ${n.quarter} ${n.owner} ${n.playbookRule} ${n.whatHappened}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          id: n.id,
          title: `${n.quarter} • ${n.title}`,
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
          subtitle: `${c.platform} • ${c.status.toUpperCase()}`,
          tab: 'credentials',
          badge: 'ACCOUNT',
        });
      }
    });

    return results.slice(0, 10);
  }, [searchQuery, dossiers, decisions, credentials]);

  const navItems: {
    id: VaultTab;
    label: string;
    subtitle: string;
    icon: React.ReactNode;
    badge?: string;
    badgeTone?: 'terracotta' | 'amber' | 'rose';
  }[] = [
    {
      id: 'overview',
      label: 'Playbook Home',
      subtitle: 'Overview & checklist',
      icon: <BookOpen className="w-4 h-4" />,
    },
    {
      id: 'interview',
      label: 'Exit Interview',
      subtitle: '10-min guided handover',
      icon: <Mic className="w-4 h-4" />,
      badge: String(dossiers.length + 1),
      badgeTone: 'terracotta',
    },
    {
      id: 'graph',
      label: 'Past Decisions',
      subtitle: 'What worked & failed',
      icon: <GitBranch className="w-4 h-4" />,
      badge: String(decisions.length),
      badgeTone: 'amber',
    },
    {
      id: 'credentials',
      label: 'Shared Accounts',
      subtitle: 'Logins & ownership',
      icon: <KeyRound className="w-4 h-4" />,
      badge: exposedCount > 0 ? `${exposedCount} due` : 'Safe',
      badgeTone: exposedCount > 0 ? 'rose' : 'amber',
    },
    {
      id: 'copilot',
      label: 'Ask Past Leads',
      subtitle: 'Search alumni advice',
      icon: <MessageSquareText className="w-4 h-4" />,
    },
  ];

  const getBadgeStyle = (
    tone: 'terracotta' | 'amber' | 'rose' | undefined,
    active: boolean
  ): React.CSSProperties => {
    if (tone === 'terracotta') {
      return {
        backgroundColor: 'var(--accent-primary)',
        color: '#ffffff',
      };
    }
    if (tone === 'rose') {
      return {
        backgroundColor: active ? 'rgba(255,255,255,0.18)' : 'var(--accent-rose-soft)',
        color: active ? '#ffffff' : 'var(--accent-rose)',
      };
    }
    return {
      backgroundColor: active ? 'rgba(255,255,255,0.18)' : 'var(--accent-tint)',
      color: active ? '#ffffff' : 'var(--accent-amber-ink)',
    };
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row vault-canvas">
      {/* LEFT SIDEBAR — Matches Uploaded Template */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-64 shrink-0 border-r sticky top-0 h-screen sidebar-surface"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {/* Brand Header */}
        <div className="px-5 pt-5 pb-4">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-3 text-left cursor-pointer w-full group"
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105"
              style={{
                backgroundColor: 'var(--espresso)',
                color: 'var(--bg-surface)',
              }}
            >
              <Archive className="w-4 h-4" />
            </div>
            <div>
              <div className="font-editorial text-[19px] font-bold leading-none">
                Handover Vault
              </div>
              <div
                className="text-[11px] font-medium mt-1"
                style={{ color: 'var(--accent-primary)' }}
              >
                Campus Club Memory
              </div>
            </div>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="px-3 py-2 flex-1 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="w-full text-left px-3.5 py-2.5 rounded-xl transition-all flex items-center justify-between gap-2 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--espresso)' : 'transparent',
                  color: active ? 'var(--bg-surface)' : 'var(--text-primary)',
                  boxShadow: active ? '0 4px 12px rgba(28, 25, 23, 0.14)' : 'none',
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="shrink-0"
                    style={{
                      color: active ? 'var(--bg-surface)' : 'var(--text-secondary)',
                    }}
                  >
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold truncate leading-snug">
                      {item.label}
                    </div>
                    <div
                      className="text-[11px] truncate"
                      style={{
                        color: active ? 'rgba(255,255,255,0.72)' : 'var(--text-muted)',
                      }}
                    >
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                {item.badge && (
                  <span
                    className="text-[11px] font-semibold px-2 py-0.5 rounded-full shrink-0"
                    style={getBadgeStyle(item.badgeTone, active)}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Status + Switch Theme Footer matching template */}
        <div
          className="p-4 border-t space-y-2.5"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2 text-xs px-1" style={{ color: 'var(--text-secondary)' }}>
            <span
              className="w-2 h-2 rounded-full animate-rec"
              style={{ backgroundColor: 'var(--accent-cobalt)' }}
            />
            <span>Auto-saved to AWS Vault</span>
          </div>
          <button
            type="button"
            onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            className="vault-btn vault-btn-ghost w-full py-2 text-xs"
          >
            {theme === 'light' ? (
              <>
                <Moon className="w-3.5 h-3.5" />
                Switch Theme
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5" />
                Light Mode (Projector)
              </>
            )}
          </button>
        </div>
      </aside>

      {/* MAIN SHELL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER BAR — Matches Uploaded Template */}
        <header
          className="sticky top-0 z-20 px-4 sm:px-7 py-3 border-b backdrop-blur-md flex items-center justify-between gap-3"
          style={{
            backgroundColor:
              theme === 'light'
                ? 'rgba(250, 248, 245, 0.88)'
                : 'rgba(20, 18, 16, 0.88)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle menu"
              className="lg:hidden vault-btn vault-btn-ghost p-2"
            >
              {mobileNavOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <span className="lg:hidden font-editorial font-bold text-lg shrink-0">
              Handover Vault
            </span>

            {/* Search Pill matching template */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden sm:flex items-center justify-between gap-3 w-full max-w-md px-4 py-2 rounded-xl border text-xs cursor-pointer transition-colors hover:border-[#D6CEC2]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Search vendors, logins, or past advice...</span>
              </span>
              <kbd
                className="font-mono-tech text-[10px] px-1.5 py-0.5 rounded border shrink-0"
                style={{
                  backgroundColor: 'var(--bg-warm-card)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-secondary)',
                }}
              >
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Right Header Pills matching template */}
          <div className="flex items-center gap-2 shrink-0">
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
              onClick={() => setCommitteeModalOpen(true)}
              className="hidden md:inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-medium cursor-pointer transition-colors hover:opacity-85"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <GraduationCap className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
              <span>Cultural Fest Committee</span>
              <span className="font-mono-tech text-[11px]" style={{ color: 'var(--text-muted)' }}>
                2025–26
              </span>
            </button>

            <button
              type="button"
              onClick={() => setHowItWorksOpen(true)}
              className="vault-btn vault-btn-ghost px-3.5 py-2 text-xs rounded-full"
            >
              <HelpCircle className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
              <span>How It Works</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileNavOpen && (
          <div
            className="lg:hidden p-3 border-b space-y-1.5 animate-page-reveal"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileNavOpen(false);
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm font-semibold cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--espresso)' : 'var(--bg-warm-card)',
                    color: active ? 'var(--bg-surface)' : 'var(--text-primary)',
                  }}
                >
                  <span className="flex items-center gap-2.5">
                    {item.icon}
                    {item.label}
                  </span>
                  {item.badge && (
                    <span
                      className="text-[11px] px-2 py-0.5 rounded-full"
                      style={getBadgeStyle(item.badgeTone, active)}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              className="vault-btn vault-btn-ghost w-full py-2 text-xs mt-1"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              Switch Theme
            </button>
          </div>
        )}

        {/* Active Page Canvas */}
        <main className="flex-1 px-4 sm:px-7 py-6 max-w-[1380px] w-full mx-auto">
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

      {/* GLOBAL QUICK SEARCH MODAL (⌘K) */}
      <ModalDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search Handover Vault"
        subtitle="Instant lookup across senior playbooks, past decisions, vendors, and shared logins"
      >
        <div className="space-y-4">
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Try: SoundCraft, sponsorship, AWS, Instagram, Canva..."
            className="vault-input w-full px-4 py-2.5 text-sm"
          />

          <div className="space-y-2 max-h-[340px] overflow-y-auto">
            {!searchQuery.trim() ? (
              <div className="text-xs space-y-2" style={{ color: 'var(--text-secondary)' }}>
                <p>Popular lookups:</p>
                <div className="flex flex-wrap gap-1.5">
                  {['SoundCraft', 'sponsorship', 'AWS', 'Instagram', 'Canva', 'DevForge'].map(
                    (term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setSearchQuery(term)}
                        className="px-3 py-1 rounded-full border text-xs cursor-pointer"
                        style={{
                          backgroundColor: 'var(--bg-warm-card)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        {term}
                      </button>
                    )
                  )}
                </div>
              </div>
            ) : searchResults.length === 0 ? (
              <div className="py-6 text-center space-y-2.5">
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  No exact match for “{searchQuery}”.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const q = searchQuery;
                    setSearchOpen(false);
                    setSearchQuery('');
                    handleJumpToAskAlumni(q);
                  }}
                  className="vault-btn vault-btn-terracotta px-4 py-2 text-xs"
                >
                  Ask Past Leads Co-Pilot Instead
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
                  className="w-full text-left vault-subcard p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:border-[#D6CEC2]"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{res.title}</div>
                    <div className="text-xs truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {res.subtitle}
                    </div>
                  </div>
                  <span className="ai-citation-pill text-[10px] px-2.5 py-0.5 shrink-0">
                    {res.badge}
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </ModalDialog>

      {/* HOW IT WORKS INTERACTIVE WALKTHROUGH MODAL */}
      <ModalDialog
        open={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
        title="How Handover Vault Works"
        subtitle="AI Institutional Memory & Living Playbook Engine — Designed for Zero Tribal Knowledge Loss"
      >
        <div className="space-y-4 text-sm">
          <div className="ai-provenance-box p-3.5 text-xs leading-relaxed">
            <div className="font-mono-tech text-[10px] font-bold uppercase mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Visual Provenance System
            </div>
            <p style={{ color: 'var(--text-primary)' }}>
              <strong>White cards</strong> show raw senior records &amp; club artifacts.{' '}
              <strong>Soft Amber (#FEF3C7)</strong> highlights AWS Bedrock-synthesized insights
              and clickable citation pills so juniors always know what is AI-distilled vs verbatim.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              {
                step: '01',
                title: 'Guided Exit Interview',
                desc: '10-minute voice or text interview tailored to each club role. Auto-sorts vendors, tips & shared logins.',
                tab: 'interview' as VaultTab,
                cta: 'Open Exit Interview',
              },
              {
                step: '02',
                title: 'Decision-Graph Replay',
                desc: 'Chronological 2023–2026 map linking budgets, sponsor emails, failures, and resulting playbook rules.',
                tab: 'graph' as VaultTab,
                cta: 'Replay Decisions',
              },
              {
                step: '03',
                title: 'Shared Accounts Scanner',
                desc: 'Scans uploaded `.env` & notes for leaked API keys or personal emails and builds 1-click rotation steps.',
                tab: 'credentials' as VaultTab,
                cta: 'Scan Accounts',
              },
              {
                step: '04',
                title: 'Ask Past Leads (RAG)',
                desc: 'Plain-English co-pilot grounded strictly in verified club records with clickable amber source citations.',
                tab: 'copilot' as VaultTab,
                cta: 'Ask Alumni Now',
              },
            ].map((item) => (
              <div key={item.step} className="vault-subcard p-4 flex flex-col justify-between gap-3">
                <div>
                  <span
                    className="font-mono-tech text-[11px] font-bold"
                    style={{ color: 'var(--accent-primary)' }}
                  >
                    STEP {item.step}
                  </span>
                  <h4 className="font-semibold text-sm mt-0.5">{item.title}</h4>
                  <p className="mt-1 leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {item.desc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHowItWorksOpen(false);
                    setActiveTab(item.tab);
                  }}
                  className="text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:underline"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  {item.cta} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </ModalDialog>

      {/* COMMITTEE WORKSPACE & DEMO DATA MODAL */}
      <ModalDialog
        open={committeeModalOpen}
        onClose={() => setCommitteeModalOpen(false)}
        title="Cultural Fest Committee • 2025–26"
        subtitle="Workspace status & demo controls"
      >
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="vault-subcard p-3">
              <div className="font-editorial text-2xl font-bold">{dossiers.length}</div>
              <div style={{ color: 'var(--text-muted)' }}>Sealed Playbooks</div>
            </div>
            <div className="vault-subcard p-3">
              <div className="font-editorial text-2xl font-bold">{decisions.length}</div>
              <div style={{ color: 'var(--text-muted)' }}>Decision Nodes</div>
            </div>
            <div className="vault-subcard p-3">
              <div className="font-editorial text-2xl font-bold">{credentials.length}</div>
              <div style={{ color: 'var(--text-muted)' }}>Tracked Logins</div>
            </div>
          </div>

          <p className="leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            All changes you make during a demo (new exit interviews, logged decisions, scanned
            secrets, rotated accounts) auto-save locally and sync across every module in real time.
          </p>

          <div className="flex justify-between items-center pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={handleResetDemoData}
              className="vault-btn vault-btn-ghost px-3.5 py-2 text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Dataset
            </button>
            <button
              type="button"
              onClick={() => setCommitteeModalOpen(false)}
              className="vault-btn vault-btn-ink px-4 py-2 text-xs"
            >
              Done
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-md px-4 py-3 rounded-xl border flex items-center gap-2.5 text-xs font-medium shadow-xl animate-toast"
          style={{
            backgroundColor: 'var(--espresso)',
            color: 'var(--bg-surface)',
            borderColor: 'rgba(245, 158, 11, 0.45)',
          }}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: '#F59E0B' }} />
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss"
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
