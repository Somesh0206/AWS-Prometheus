import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  GitBranch,
  GraduationCap,
  HelpCircle,
  KeyRound,
  Lock,
  LogOut,
  Menu,
  MessageSquareText,
  Mic,
  Moon,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { AskAlumniCopilot } from './components/AskAlumniCopilot';
import { CredentialRotationVault } from './components/CredentialRotationVault';
import { DecisionGraphReplay } from './components/DecisionGraphReplay';
import { ExitInterviewStudio } from './components/ExitInterviewStudio';
import { LoginPortal } from './components/LoginPortal';
import { ModalDialog } from './components/ModalDialog';
import { VaultOverview } from './components/VaultOverview';
import {
  buildSocietySeedData,
  KIIT_SOCIETIES,
  SOCIETY_CATEGORIES,
} from './data/kiitSocieties';
import {
  ActivityEvent,
  AuthSession,
  CredentialAsset,
  DecisionNode,
  HandoverDossier,
  SocietyCategory,
  SocietyProfile,
  VaultTab,
} from './types/vault';

const GLOBAL_KEYS = {
  theme: 'hv_theme_v3',
  societies: 'hv_kiit_societies_v1',
  session: 'hv_auth_session_v1',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface SocietyWorkspaceData {
  dossiers: HandoverDossier[];
  decisions: DecisionNode[];
  credentials: CredentialAsset[];
  activities: ActivityEvent[];
}

function loadSocietyWorkspace(society: SocietyProfile): SocietyWorkspaceData {
  const storageKey = `hv_workspace_${society.id}_v1`;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      return JSON.parse(raw) as SocietyWorkspaceData;
    }
  } catch {
    // fall through to seed
  }
  return buildSocietySeedData(society);
}

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    loadJson<'light' | 'dark'>(GLOBAL_KEYS.theme, 'light')
  );
  const [societies, setSocieties] = useState<SocietyProfile[]>(() =>
    loadJson<SocietyProfile[]>(GLOBAL_KEYS.societies, KIIT_SOCIETIES)
  );
  const [session, setSession] = useState<AuthSession | null>(() =>
    loadJson<AuthSession | null>(GLOBAL_KEYS.session, null)
  );
  const [loginDefaultTab, setLoginDefaultTab] = useState<'society' | 'admin'>(
    'society'
  );

  const activeSociety = useMemo(() => {
    const id = session?.societyId ?? societies[0]?.id ?? 'konnexions';
    return societies.find((s) => s.id === id) ?? societies[0];
  }, [societies, session?.societyId]);

  const [activeTab, setActiveTab] = useState<VaultTab>('interview');
  const [workspace, setWorkspace] = useState<SocietyWorkspaceData>(() =>
    loadSocietyWorkspace(activeSociety)
  );

  const [pendingCopilotPrompt, setPendingCopilotPrompt] = useState<string | null>(
    null
  );
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [howItWorksOpen, setHowItWorksOpen] = useState<boolean>(false);
  const [societyDirectoryOpen, setSocietyDirectoryOpen] = useState<boolean>(false);
  const [directorySearch, setDirectorySearch] = useState<string>('');
  const [addSocietyOpen, setAddSocietyOpen] = useState<boolean>(false);
  const [adminLockedModalOpen, setAdminLockedModalOpen] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Add New Society (Admin Only) Form State
  const [newSocName, setNewSocName] = useState('');
  const [newSocShort, setNewSocShort] = useState('');
  const [newSocCategory, setNewSocCategory] = useState<SocietyCategory>(
    'Technical & Innovation'
  );
  const [newSocTagline, setNewSocTagline] = useState('');
  const [newSocEmail, setNewSocEmail] = useState('');
  const [newSocPasscode, setNewSocPasscode] = useState('');
  const [newSocEstablished, setNewSocEstablished] = useState('2026');

  // Sync theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(GLOBAL_KEYS.theme, JSON.stringify(theme));
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist societies list & auth session
  useEffect(() => {
    try {
      localStorage.setItem(GLOBAL_KEYS.societies, JSON.stringify(societies));
    } catch {
      // ignore
    }
  }, [societies]);

  useEffect(() => {
    try {
      if (session) {
        localStorage.setItem(GLOBAL_KEYS.session, JSON.stringify(session));
      } else {
        localStorage.removeItem(GLOBAL_KEYS.session);
      }
    } catch {
      // ignore
    }
  }, [session]);

  // Reload society workspace whenever activeSociety changes
  useEffect(() => {
    setWorkspace(loadSocietyWorkspace(activeSociety));
  }, [activeSociety.id]);

  // Persist active society workspace
  useEffect(() => {
    try {
      localStorage.setItem(
        `hv_workspace_${activeSociety.id}_v1`,
        JSON.stringify(workspace)
      );
    } catch {
      // ignore
    }
  }, [workspace, activeSociety.id]);

  // Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!session) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [session]);

  const showToast = (msg: string) => setToast(msg);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      showToast(
        next === 'dark'
          ? 'Switched to Dark Mode.'
          : 'Switched to Warm Light Mode (Projector-Ready).'
      );
      return next;
    });
  };

  const { dossiers, decisions, credentials, activities } = workspace;
  const isAdmin = session?.mode === 'admin';

  const updateWorkspace = (
    updater: (prev: SocietyWorkspaceData) => SocietyWorkspaceData
  ) => {
    setWorkspace((prev) => updater(prev));
  };

  const pushActivity = (actor: string, action: string, module: VaultTab) => {
    updateWorkspace((prev) => ({
      ...prev,
      activities: [
        {
          id: `act-${Date.now()}`,
          timestamp: 'Just now',
          actor,
          action,
          module,
        },
        ...prev.activities.slice(0, 14),
      ],
    }));
  };

  const handlePublishDossier = (newDossier: HandoverDossier) => {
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
      owner: `${newDossier.leadName} (${activeSociety.shortName})`,
      budgetPlanned: 'Exit Handover',
      budgetActual: `${newDossier.durationMinutes}m Sealed`,
      summary: newDossier.summary,
      whatWasTried: `Conducted guided AI Exit Interview for ${activeSociety.name}.`,
      whatHappened: `Compiled playbook ${newDossier.code} with ${newDossier.vendors.length} vendors and ${newDossier.tribalWisdom.length} tips.`,
      whyItHappened: 'Captured senior knowledge before graduation.',
      playbookRule:
        newDossier.tribalWisdom[0] ??
        newDossier.pitfalls[0] ??
        'Follow verified senior playbook checklist.',
      parentIds: [decisions[decisions.length - 1]?.id ?? ''],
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

    const autoCreds: CredentialAsset[] = newDossier.secretPointers.map(
      (ptr, idx) => ({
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
        incomingOwner: `Incoming ${activeSociety.shortName} Lead`,
        riskLevel: 'high',
        status: 'pending',
        findingNote: ptr,
        rotationSteps: [
          `Coordinate with ${newDossier.leadName} to transfer access referenced in ${newDossier.code}`,
          `Bind 2FA and recovery credentials to ${activeSociety.coordinatorEmail}`,
          'Mark rotated in Shared Accounts to stamp verification hash',
        ],
        lastUpdated: newDossier.completedAt,
      })
    );

    updateWorkspace((prev) => ({
      dossiers: [newDossier, ...prev.dossiers],
      decisions: [...prev.decisions, linkedNode],
      credentials: [...autoCreds, ...prev.credentials],
      activities: [
        {
          id: `act-${Date.now()}`,
          timestamp: 'Just now',
          actor: newDossier.leadName,
          action: `sealed ${newDossier.code} into ${activeSociety.shortName} Vault`,
          module: 'interview',
        },
        ...prev.activities.slice(0, 14),
      ],
    }));

    showToast(
      `Sealed ${newDossier.code} for ${activeSociety.name}! Synced across Graph, Accounts & Alumni RAG.`
    );
  };

  const handleAddDecisionNode = (node: DecisionNode) => {
    updateWorkspace((prev) => ({
      ...prev,
      decisions: [...prev.decisions, node],
    }));
    pushActivity(node.owner, `logged "${node.title}" to Past Decisions`, 'graph');
    showToast(`Added "${node.title}" to ${activeSociety.shortName} Past Decisions.`);
  };

  const handleToggleRotateCredential = (id: string) => {
    let label = '';
    let nowRotated = false;
    updateWorkspace((prev) => ({
      ...prev,
      credentials: prev.credentials.map((c) => {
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
      }),
    }));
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
    updateWorkspace((prev) => ({
      ...prev,
      credentials: [...items, ...prev.credentials],
    }));
    pushActivity(
      'Secret Scanner',
      `queued ${items.length} account transfer${items.length > 1 ? 's' : ''}`,
      'credentials'
    );
  };

  const handleUpdateCredentialOwner = (id: string, incomingOwner: string) => {
    updateWorkspace((prev) => ({
      ...prev,
      credentials: prev.credentials.map((c) =>
        c.id === id ? { ...c, incomingOwner } : c
      ),
    }));
    showToast(`Reassigned incoming owner to ${incomingOwner}.`);
  };

  const handleJumpToAskAlumni = (prompt: string) => {
    setPendingCopilotPrompt(prompt);
    setActiveTab('copilot');
  };

  const handleResetSocietyData = () => {
    const fresh = buildSocietySeedData(activeSociety);
    setWorkspace(fresh);
    setSocietyDirectoryOpen(false);
    showToast(`Restored clean demo dataset for ${activeSociety.name}.`);
  };

  // ADMIN-ONLY: Create & Register New KIIT University Society
  const handleCreateSociety = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      setAddSocietyOpen(false);
      setAdminLockedModalOpen(true);
      return;
    }

    const cleanName = newSocName.trim();
    if (!cleanName) return;

    const slug = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const uniqueId = societies.some((s) => s.id === slug)
      ? `${slug}-${Date.now().toString().slice(-3)}`
      : slug;
    const shortCode =
      newSocShort.trim().toUpperCase() ||
      cleanName
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 5);
    const passcode =
      newSocPasscode.trim().toUpperCase() || `${shortCode}-2026`;

    const created: SocietyProfile = {
      id: uniqueId,
      name: cleanName,
      shortName: shortCode,
      category: newSocCategory,
      tagline:
        newSocTagline.trim() ||
        `Official ${newSocCategory} Society at KIIT University`,
      passcode,
      coordinatorEmail:
        newSocEmail.trim() || `${uniqueId.replace(/-/g, '')}@kiit.ac.in`,
      memberCount: 50,
      established: newSocEstablished.trim() || '2026',
      isCustom: true,
    };

    setSocieties((prev) => [created, ...prev]);
    if (session) {
      setSession({ ...session, societyId: created.id });
    }
    setAddSocietyOpen(false);
    setSocietyDirectoryOpen(false);
    setNewSocName('');
    setNewSocShort('');
    setNewSocTagline('');
    setNewSocEmail('');
    setNewSocPasscode('');
    showToast(
      `Admin added "${created.name}" (${created.passcode}) to KIIT University Directory!`
    );
  };

  const handleOpenAddSociety = () => {
    if (isAdmin) {
      setAddSocietyOpen(true);
    } else {
      setAdminLockedModalOpen(true);
    }
  };

  const handleSignOut = (defaultTab: 'society' | 'admin' = 'society') => {
    setLoginDefaultTab(defaultTab);
    setSession(null);
    setSocietyDirectoryOpen(false);
    setAdminLockedModalOpen(false);
    setMobileNavOpen(false);
  };

  const exposedCount = credentials.filter((c) => c.status === 'exposed').length;

  const filteredDirectory = useMemo(() => {
    const q = directorySearch.trim().toLowerCase();
    if (!q) return societies;
    return societies.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.shortName.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q)
    );
  }, [societies, directorySearch]);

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

  // If unauthenticated, show the KIIT University Society & Admin Login Portal
  if (!session) {
    return (
      <LoginPortal
        societies={societies}
        theme={theme}
        onToggleTheme={toggleTheme}
        initialTab={loginDefaultTab}
        onLogin={(newSession) => {
          setSession(newSession);
          const soc = societies.find((s) => s.id === newSession.societyId);
          showToast(
            newSession.mode === 'admin'
              ? `Signed in as KSAC Super Admin — full society provisioning enabled.`
              : `Welcome, ${newSession.userName}! Entered ${soc?.name ?? 'Society'} Vault.`
          );
        }}
      />
    );
  }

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
        backgroundColor: active ? 'var(--accent-rose)' : 'var(--accent-rose-soft)',
        color: active ? '#ffffff' : 'var(--accent-rose)',
      };
    }
    return {
      backgroundColor: active ? 'var(--accent-secondary)' : 'var(--accent-tint)',
      color: active ? '#1C1917' : 'var(--accent-amber-ink)',
    };
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row vault-canvas">
      {/* LEFT SIDEBAR */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-64 shrink-0 border-r sticky top-0 h-screen sidebar-surface"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        {/* Brand Header */}
        <div className="px-5 pt-5 pb-3">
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
                KIIT Campus Memory
              </div>
            </div>
          </button>
        </div>

        {/* Active Signed-In Society Identity Pill */}
        <div className="px-3 pb-2">
          <button
            type="button"
            onClick={() => setSocietyDirectoryOpen(true)}
            className="w-full text-left vault-subcard p-2.5 flex items-center justify-between gap-2 cursor-pointer hover:opacity-90"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span
                  className="font-mono-tech text-[9.5px] font-bold px-1.5 py-0.5 rounded"
                  style={{
                    backgroundColor: isAdmin
                      ? 'var(--accent-primary)'
                      : 'var(--accent-tint)',
                    color: isAdmin ? '#ffffff' : 'var(--accent-amber-ink)',
                  }}
                >
                  {isAdmin ? 'ADMIN' : activeSociety.shortName}
                </span>
                <span className="text-xs font-semibold truncate">
                  {activeSociety.name}
                </span>
              </div>
              <div className="text-[10.5px] truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {session.userName} • {session.userTitle}
              </div>
            </div>
            <Building2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="px-3 py-1.5 flex-1 space-y-1 overflow-y-auto" aria-label="Main navigation">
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
                        color: active ? 'var(--bg-surface)' : 'var(--text-muted)',
                        opacity: active ? 0.78 : 1,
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

          {/* Admin-Only Add New Society Action */}
          <div className="pt-2 mt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={handleOpenAddSociety}
              className="w-full text-left px-3 py-2 rounded-xl border transition-all flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: isAdmin ? 'var(--accent-tint)' : 'var(--bg-warm-card)',
                borderColor: isAdmin
                  ? 'rgba(245, 158, 11, 0.45)'
                  : 'var(--border-subtle)',
                color: isAdmin ? 'var(--accent-amber-ink)' : 'var(--text-muted)',
              }}
            >
              <span className="flex items-center gap-2">
                {isAdmin ? <Plus className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                Add New Society
              </span>
              <span className="font-mono-tech text-[9.5px] uppercase">
                {isAdmin ? 'Admin' : 'Locked'}
              </span>
            </button>
          </div>
        </nav>

        {/* Bottom Status + Dark Mode + Sign Out Footer */}
        <div
          className="p-3.5 border-t space-y-2"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2 text-xs px-1" style={{ color: 'var(--text-secondary)' }}>
            <span
              className="w-2 h-2 rounded-full animate-rec"
              style={{ backgroundColor: 'var(--accent-cobalt)' }}
            />
            <span>Auto-saved to AWS Vault</span>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              className="vault-btn vault-btn-ghost py-2 text-xs"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  Dark
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" style={{ color: 'var(--accent-secondary)' }} />
                  Light
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleSignOut('society')}
              className="vault-btn vault-btn-ghost py-2 text-xs"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN SHELL */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HEADER BAR */}
        <header
          className="sticky top-0 z-20 px-4 sm:px-7 py-3 border-b backdrop-blur-md flex items-center justify-between gap-3"
          style={{
            backgroundColor:
              theme === 'light'
                ? 'rgba(250, 248, 245, 0.9)'
                : 'rgba(18, 16, 14, 0.9)',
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

            {/* Search Pill */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden sm:flex items-center justify-between gap-3 w-full max-w-md px-4 py-2 rounded-xl border text-xs cursor-pointer transition-colors hover:opacity-90"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-muted)',
              }}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Search className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  Search {activeSociety.shortName} vendors, logins, or past advice...
                </span>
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

          {/* Right Header Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search vault"
              className="sm:hidden vault-btn vault-btn-ghost p-2"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Active KIIT Society Workspace Pill */}
            <button
              type="button"
              onClick={() => setSocietyDirectoryOpen(true)}
              className="hidden md:inline-flex items-center gap-2 px-3.5 py-2 rounded-full border text-xs font-medium cursor-pointer transition-colors hover:opacity-85 max-w-[260px]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            >
              <GraduationCap className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
              <span className="truncate">{activeSociety.name}</span>
              <span className="font-mono-tech text-[10px] shrink-0" style={{ color: 'var(--text-muted)' }}>
                KIIT
              </span>
            </button>

            {/* Dedicated Dark / Light Mode Toggle in Top Bar */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="vault-btn vault-btn-ghost px-3 py-2 text-xs rounded-full"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Dark</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" style={{ color: 'var(--accent-secondary)' }} />
                  <span className="hidden xl:inline">Light</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setHowItWorksOpen(true)}
              className="hidden sm:inline-flex vault-btn vault-btn-ghost px-3.5 py-2 text-xs rounded-full"
            >
              <HelpCircle className="w-3.5 h-3.5" style={{ color: 'var(--text-secondary)' }} />
              <span>How It Works</span>
            </button>

            <button
              type="button"
              onClick={() => handleSignOut('society')}
              title="Sign out or switch KIIT society"
              className="vault-btn vault-btn-ghost px-3 py-2 text-xs rounded-full"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Switch</span>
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
            <button
              type="button"
              onClick={() => {
                setSocietyDirectoryOpen(true);
                setMobileNavOpen(false);
              }}
              className="w-full text-left vault-subcard p-3 flex items-center justify-between text-xs font-semibold mb-1"
            >
              <span>
                {activeSociety.name} ({isAdmin ? 'KSAC Admin' : session.userName})
              </span>
              <span style={{ color: 'var(--accent-primary)' }}>Directory</span>
            </button>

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

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  handleOpenAddSociety();
                }}
                className="vault-btn vault-btn-ghost py-2 text-xs"
              >
                {isAdmin ? <Plus className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                Add Society
              </button>
              <button
                type="button"
                onClick={() => handleSignOut('society')}
                className="vault-btn vault-btn-ghost py-2 text-xs"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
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
              key={activeSociety.id}
              dossiers={dossiers}
              onPublishDossier={handlePublishDossier}
              onNotify={showToast}
            />
          )}

          {activeTab === 'graph' && (
            <DecisionGraphReplay
              key={activeSociety.id}
              nodes={decisions}
              onAddNode={handleAddDecisionNode}
              onAskAlumniAbout={handleJumpToAskAlumni}
              onNotify={showToast}
            />
          )}

          {activeTab === 'credentials' && (
            <CredentialRotationVault
              key={activeSociety.id}
              credentials={credentials}
              onToggleRotate={handleToggleRotateCredential}
              onAddCredentials={handleAddCredentials}
              onUpdateOwner={handleUpdateCredentialOwner}
              onNotify={showToast}
            />
          )}

          {activeTab === 'copilot' && (
            <AskAlumniCopilot
              key={activeSociety.id}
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

      {/* KIIT UNIVERSITY SOCIETY DIRECTORY & SWITCHER MODAL */}
      <ModalDialog
        open={societyDirectoryOpen}
        onClose={() => setSocietyDirectoryOpen(false)}
        title={`KIIT University Societies (${societies.length})`}
        subtitle={
          isAdmin
            ? 'KSAC Super Admin — Switch into any society vault or register a new KIIT society'
            : `Signed in to ${activeSociety.name} • Only KSAC Admins can add new societies`
        }
      >
        <div className="space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <input
              type="text"
              value={directorySearch}
              onChange={(e) => setDirectorySearch(e.target.value)}
              placeholder="Filter KIIT societies (e.g. Konnexions, KRS, Korus, FED, MLSA)..."
              className="vault-input flex-1 min-w-[200px] px-3.5 py-2 text-xs"
            />
            <button
              type="button"
              onClick={handleOpenAddSociety}
              className={`vault-btn px-3.5 py-2 text-xs ${
                isAdmin ? 'vault-btn-terracotta' : 'vault-btn-ghost'
              }`}
            >
              {isAdmin ? <Plus className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              {isAdmin ? 'Add New Society' : 'Add Society (Admin Only)'}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[330px] overflow-y-auto pr-1">
            {filteredDirectory.map((soc) => {
              const isCurrent = soc.id === activeSociety.id;
              return (
                <div
                  key={soc.id}
                  className="vault-subcard p-3 flex flex-col justify-between gap-2"
                  style={{
                    borderColor: isCurrent
                      ? 'var(--accent-primary)'
                      : 'var(--border-subtle)',
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="ai-citation-pill text-[9.5px] px-2 py-0.5">
                        {soc.shortName}
                      </span>
                      <span style={{ color: 'var(--text-muted)' }}>
                        Est. {soc.established}
                      </span>
                    </div>
                    <div className="font-semibold text-sm mt-1">{soc.name}</div>
                    <div style={{ color: 'var(--text-secondary)' }} className="mt-0.5 line-clamp-2">
                      {soc.tagline}
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1.5 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                    <span className="font-mono-tech text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {isAdmin ? `Code: ${soc.passcode}` : soc.category}
                    </span>
                    {isCurrent ? (
                      <span className="font-semibold" style={{ color: 'var(--accent-emerald)' }}>
                        ● Active
                      </span>
                    ) : isAdmin ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSession({ ...session, societyId: soc.id });
                          setSocietyDirectoryOpen(false);
                          showToast(`Switched Admin view to ${soc.name} Vault.`);
                        }}
                        className="font-semibold cursor-pointer hover:underline"
                        style={{ color: 'var(--accent-primary)' }}
                      >
                        Open Vault →
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSignOut('society')}
                        className="font-semibold cursor-pointer hover:underline"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        Login →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <button
              type="button"
              onClick={handleResetSocietyData}
              className="vault-btn vault-btn-ghost px-3 py-1.5 text-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset {activeSociety.shortName} Demo Data
            </button>
            <button
              type="button"
              onClick={() => handleSignOut(isAdmin ? 'society' : 'admin')}
              className="vault-btn vault-btn-ink px-3.5 py-1.5 text-xs"
            >
              <LogOut className="w-3.5 h-3.5" />
              {isAdmin ? 'Switch to Society Login' : 'Switch to Admin Login'}
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* ADMIN-ONLY: ADD NEW SOCIETY MODAL */}
      <ModalDialog
        open={addSocietyOpen}
        onClose={() => setAddSocietyOpen(false)}
        title="Register New KIIT University Society"
        subtitle="KSAC Admin Exclusive — Instantly provisions a dedicated Handover Vault workspace & passcode"
      >
        <form onSubmit={handleCreateSociety} className="space-y-3.5 text-sm">
          <div className="ai-provenance-box p-3 text-xs flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              Authenticated as <strong>KSAC Super Admin</strong>. New societies appear immediately
              on the KIIT Login Portal.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">Society Full Name *</label>
              <input
                type="text"
                required
                value={newSocName}
                onChange={(e) => setNewSocName(e.target.value)}
                placeholder="e.g., KIIT Quantum Computing Society"
                className="vault-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Short Code *</label>
              <input
                type="text"
                required
                maxLength={6}
                value={newSocShort}
                onChange={(e) => setNewSocShort(e.target.value.toUpperCase())}
                placeholder="KQCS"
                className="vault-input w-full px-3 py-2 text-sm font-mono-tech uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">KSAC Category</label>
              <select
                value={newSocCategory}
                onChange={(e) => setNewSocCategory(e.target.value as SocietyCategory)}
                className="vault-input w-full px-3 py-2 text-sm"
              >
                {SOCIETY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Access Passcode *</label>
              <input
                type="text"
                required
                value={newSocPasscode}
                onChange={(e) => setNewSocPasscode(e.target.value.toUpperCase())}
                placeholder="KQCS-2026"
                className="vault-input w-full px-3 py-2 text-sm font-mono-tech uppercase"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Society Tagline / Focus</label>
            <input
              type="text"
              value={newSocTagline}
              onChange={(e) => setNewSocTagline(e.target.value)}
              placeholder="e.g., Quantum Algorithms, Qiskit Workshops & Research"
              className="vault-input w-full px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Coordinator Email</label>
              <input
                type="email"
                value={newSocEmail}
                onChange={(e) => setNewSocEmail(e.target.value)}
                placeholder="quantum@kiit.ac.in"
                className="vault-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Established Year</label>
              <input
                type="text"
                value={newSocEstablished}
                onChange={(e) => setNewSocEstablished(e.target.value)}
                placeholder="2026"
                className="vault-input w-full px-3 py-2 text-sm font-mono-tech"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddSocietyOpen(false)}
              className="vault-btn vault-btn-ghost px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="vault-btn vault-btn-terracotta px-4 py-2 text-xs">
              <Plus className="w-3.5 h-3.5" />
              Register Society &amp; Open Vault
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* RBAC GUARD MODAL FOR NON-ADMIN USERS */}
      <ModalDialog
        open={adminLockedModalOpen}
        onClose={() => setAdminLockedModalOpen(false)}
        title="KSAC Admin Access Required"
        subtitle="Adding a new KIIT University society is restricted to KSAC Administrators"
      >
        <div className="space-y-4 text-sm">
          <div
            className="p-4 rounded-xl border text-xs leading-relaxed flex items-start gap-3"
            style={{
              backgroundColor: 'var(--accent-rose-soft)',
              borderColor: 'rgba(190, 18, 60, 0.25)',
              color: 'var(--accent-rose)',
            }}
          >
            <Lock className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              You are currently signed in as a <strong>Society Member</strong> of{' '}
              <strong>{activeSociety.name}</strong>. To prevent unauthorized duplicate clubs, only
              verified <strong>KSAC Admins</strong> can register new societies.
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdminLockedModalOpen(false)}
              className="vault-btn vault-btn-ghost px-4 py-2 text-xs"
            >
              Stay in {activeSociety.shortName}
            </button>
            <button
              type="button"
              onClick={() => handleSignOut('admin')}
              className="vault-btn vault-btn-terracotta px-4 py-2 text-xs"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Switch to KSAC Admin Login
            </button>
          </div>
        </div>
      </ModalDialog>

      {/* GLOBAL QUICK SEARCH MODAL (⌘K) */}
      <ModalDialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title={`Search ${activeSociety.name} Vault`}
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
                  className="w-full text-left vault-subcard p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:opacity-90"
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

      {/* HOW IT WORKS MODAL */}
      <ModalDialog
        open={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
        title="How Handover Vault Works"
        subtitle="AI Institutional Memory & Living Playbook for KIIT University Societies"
      >
        <div className="space-y-4 text-sm">
          <div className="ai-provenance-box p-3.5 text-xs leading-relaxed">
            <div className="font-mono-tech text-[10px] font-bold uppercase mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Visual Provenance &amp; KIIT Society Isolation
            </div>
            <p style={{ color: 'var(--text-primary)' }}>
              Each of KIIT University’s <strong>{societies.length} societies</strong> has its own
              isolated vault. <strong>White cards</strong> show raw senior records while{' '}
              <strong>Soft Amber (#FEF3C7)</strong> highlights AWS Bedrock-synthesized insights and
              verifiable source citations.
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
