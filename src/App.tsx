import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calendar,
  CheckCircle2,
  GitBranch,
  GraduationCap,
  HelpCircle,
  KeyRound,
  Lock,
  LogOut,
  Menu,
  MessageCircle,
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
import { AlumniConnectChat } from './components/AlumniConnectChat';
import { AskAlumniCopilot } from './components/AskAlumniCopilot';
import { CredentialRotationVault } from './components/CredentialRotationVault';
import { DecisionGraphReplay } from './components/DecisionGraphReplay';
import { ExitInterviewStudio } from './components/ExitInterviewStudio';
import { LoginPortal } from './components/LoginPortal';
import { ModalDialog } from './components/ModalDialog';
import { SocietyHubEvents } from './components/SocietyHubEvents';
import { VaultLoadingWindow } from './components/VaultLoadingWindow';
import { VaultOverview } from './components/VaultOverview';
import {
  buildSocietySeedData,
  KIIT_SOCIETIES,
  SOCIETY_CATEGORIES,
} from './data/kiitSocieties';
import {
  ActivityEvent,
  AlumniChatMessage,
  AuthSession,
  CredentialAsset,
  DecisionNode,
  HandoverDossier,
  RecruitmentDrive,
  SocietyCategory,
  SocietyEvent,
  SocietyProfile,
  SocietySocials,
  VaultTab,
} from './types/vault';
import {
  AWS_API_URL,
  AwsHealthStatus,
  fetchAwsHealth,
  fetchCloudSocieties,
  fetchCloudWorkspace,
  saveCloudSocieties,
  saveCloudWorkspace,
  sendCloudChatMessage,
} from './utils/awsApi';

const GLOBAL_KEYS = {
  theme: 'hv_theme_v4',
  societies: 'hv_kiit_societies_v2',
  session: 'hv_auth_session_v2',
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
  chatMessages: AlumniChatMessage[];
}

function loadSocietyWorkspace(society: SocietyProfile): SocietyWorkspaceData {
  const storageKey = `hv_workspace_${society.id}_v2`;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SocietyWorkspaceData>;
      const fallback = buildSocietySeedData(society);
      return {
        dossiers: parsed.dossiers ?? fallback.dossiers,
        decisions: parsed.decisions ?? fallback.decisions,
        credentials: parsed.credentials ?? fallback.credentials,
        activities: parsed.activities ?? fallback.activities,
        chatMessages: parsed.chatMessages ?? fallback.chatMessages,
      };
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
  const [loginDefaultTab, setLoginDefaultTab] = useState<
    'society' | 'alumni' | 'admin'
  >('society');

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
  const [pendingChatTopic, setPendingChatTopic] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [howItWorksOpen, setHowItWorksOpen] = useState<boolean>(false);
  const [societyDirectoryOpen, setSocietyDirectoryOpen] = useState<boolean>(false);
  const [directorySearch, setDirectorySearch] = useState<string>('');
  const [addSocietyOpen, setAddSocietyOpen] = useState<boolean>(false);
  const [adminLockedModalOpen, setAdminLockedModalOpen] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);
  const [awsHealth, setAwsHealth] = useState<AwsHealthStatus | null>(null);
  const [awsSyncing, setAwsSyncing] = useState<boolean>(false);
  const [awsModalOpen, setAwsModalOpen] = useState<boolean>(false);
  const [loaderState, setLoaderState] = useState<{
    visible: boolean;
    title: string;
    subtitle: string;
    durationMs: number;
  }>({
    visible: true,
    title: 'Synthesizing Senior Handover...',
    subtitle: 'Extracting tribal knowledge & organizing KIIT archive records...',
    durationMs: 1650,
  });

  const triggerLoader = (
    title = 'Synthesizing Senior Handover...',
    subtitle = 'Extracting tribal knowledge & organizing KIIT archive records...',
    durationMs = 1250
  ) => {
    setLoaderState({ visible: true, title, subtitle, durationMs });
  };

  // Add New Society (Admin Only) Form State
  const [newSocName, setNewSocName] = useState('');
  const [newSocShort, setNewSocShort] = useState('');
  const [newSocCategory, setNewSocCategory] = useState<SocietyCategory>(
    'Technical & Innovation'
  );
  const [newSocTagline, setNewSocTagline] = useState('');
  const [newSocEmail, setNewSocEmail] = useState('');
  const [newSocPasscode, setNewSocPasscode] = useState('');
  const [newSocInsta, setNewSocInsta] = useState('');
  const [newSocLinkedin, setNewSocLinkedin] = useState('');
  const [newSocEstablished, setNewSocEstablished] = useState('2026');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(GLOBAL_KEYS.theme, JSON.stringify(theme));
    } catch {
      // ignore
    }
  }, [theme]);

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

  // Initial live AWS health ping + hydrate societies directory from DynamoDB
  useEffect(() => {
    let mounted = true;
    (async () => {
      const health = await fetchAwsHealth();
      if (!mounted) return;
      setAwsHealth(health);
      if (health.status === 'ok') {
        const cloudSocieties = await fetchCloudSocieties();
        if (mounted && cloudSocieties && cloudSocieties.length > 0) {
          setSocieties(cloudSocieties);
        }
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // Load active society workspace from localStorage first, then hydrate live from DynamoDB
  useEffect(() => {
    let cancelled = false;
    setWorkspace(loadSocietyWorkspace(activeSociety));
    (async () => {
      setAwsSyncing(true);
      const remote = await fetchCloudWorkspace(activeSociety.id);
      if (!cancelled && remote) {
        setWorkspace((local) => ({
          dossiers: remote.dossiers?.length ? remote.dossiers : local.dossiers,
          decisions: remote.decisions?.length ? remote.decisions : local.decisions,
          credentials: remote.credentials?.length ? remote.credentials : local.credentials,
          activities: remote.activities?.length ? remote.activities : local.activities,
          chatMessages: remote.chatMessages?.length ? remote.chatMessages : local.chatMessages,
        }));
      }
      if (!cancelled) setAwsSyncing(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [activeSociety.id]);

  // Real-time cross-device polling over AWS DynamoDB while Alumni Chat tab is open
  useEffect(() => {
    if (!session || activeTab !== 'alumniChat') return;
    const poll = window.setInterval(async () => {
      const remote = await fetchCloudWorkspace(activeSociety.id);
      if (remote?.chatMessages && remote.chatMessages.length > 0) {
        setWorkspace((prev) =>
          remote.chatMessages.length !== prev.chatMessages.length
            ? { ...prev, chatMessages: remote.chatMessages }
            : prev
        );
      }
    }, 4500);
    return () => window.clearInterval(poll);
  }, [session, activeTab, activeSociety.id]);

  useEffect(() => {
    try {
      localStorage.setItem(
        `hv_workspace_${activeSociety.id}_v2`,
        JSON.stringify(workspace)
      );
    } catch {
      // ignore
    }
  }, [workspace, activeSociety.id]);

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

  const { dossiers, decisions, credentials, activities, chatMessages } = workspace;
  const isAdmin = session?.mode === 'admin';
  const isAlumni = session?.mode === 'alumni';

  const updateWorkspace = (
    updater: (prev: SocietyWorkspaceData) => SocietyWorkspaceData
  ) => {
    setWorkspace((prev) => {
      const next = updater(prev);
      setAwsSyncing(true);
      void saveCloudWorkspace(activeSociety.id, next).finally(() =>
        setAwsSyncing(false)
      );
      return next;
    });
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
      ...prev,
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

    triggerLoader(
      'Synthesizing Senior Handover...',
      `Compiling ${newDossier.code} into ${activeSociety.name} Decision-Graph & Alumni RAG...`,
      1350
    );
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

  // Society Events, Recruitment Drives & Official Socials Handlers
  const updateSocietiesAndSync = (
    updater: (prev: SocietyProfile[]) => SocietyProfile[]
  ) => {
    setSocieties((prev) => {
      const next = updater(prev);
      setAwsSyncing(true);
      void saveCloudSocieties(next).finally(() => setAwsSyncing(false));
      return next;
    });
  };

  const handleAddSocietyEvent = (event: SocietyEvent) => {
    updateSocietiesAndSync((prev) =>
      prev.map((s) =>
        s.id === activeSociety.id ? { ...s, events: [event, ...s.events] } : s
      )
    );
    pushActivity(
      session?.userName ?? activeSociety.shortName,
      `logged event "${event.title}"`,
      'events'
    );
    showToast(`Saved "${event.title}" to ${activeSociety.name} (synced to AWS DynamoDB).`);
  };

  const handleAddRecruitmentDrive = (drive: RecruitmentDrive) => {
    updateSocietiesAndSync((prev) =>
      prev.map((s) =>
        s.id === activeSociety.id
          ? { ...s, recruitmentDrives: [drive, ...s.recruitmentDrives] }
          : s
      )
    );
    pushActivity(
      session?.userName ?? activeSociety.shortName,
      `logged recruitment drive "${drive.title}"`,
      'events'
    );
    showToast(`Saved "${drive.title}" to AWS DynamoDB.`);
  };

  const handleUpdateSocietySocials = (socials: SocietySocials) => {
    updateSocietiesAndSync((prev) =>
      prev.map((s) => (s.id === activeSociety.id ? { ...s, socials } : s))
    );
    showToast(`Updated official social media links in AWS DynamoDB.`);
  };

  // Alumni Chat Handlers (Cross-Device Live Sync via AWS Lambda + DynamoDB)
  const handleSendChatMessage = (msg: AlumniChatMessage) => {
    const snapshot = workspace;
    setWorkspace((prev) => ({
      ...prev,
      chatMessages: [...prev.chatMessages, msg],
    }));
    setAwsSyncing(true);
    void sendCloudChatMessage(activeSociety.id, msg, snapshot).then((updated) => {
      if (updated) {
        setWorkspace((prev) => ({ ...prev, chatMessages: updated }));
      }
      setAwsSyncing(false);
    });
  };

  const handlePinChatToVault = (msg: AlumniChatMessage) => {
    updateWorkspace((prev) => {
      const updatedChat = prev.chatMessages.map((m) =>
        m.id === msg.id ? { ...m, pinnedToVault: true } : m
      );
      const pinnedDossier: HandoverDossier = {
        id: `dos-chat-${Date.now()}`,
        code: `${activeSociety.shortName}-CHAT-${prev.dossiers.length + 1}`,
        leadName: msg.senderName,
        role: msg.senderBadge,
        tenure: 'Alumni Mentorship Pin',
        completedAt: new Date().toISOString().slice(0, 10),
        durationMinutes: 1,
        verified: true,
        summary: `Pinned live mentorship insight from ${msg.senderName} (${msg.senderBadge}) in ${activeSociety.name} Alumni Connect Chat.`,
        tribalWisdom: [msg.text],
        pitfalls: [],
        vendors: [],
        secretPointers: [],
        first30DaysChecklist: [`Apply alumni tip: ${msg.text.slice(0, 90)}`],
        transcript: [
          {
            speaker: 'senior',
            text: msg.text,
            timestamp: msg.timestamp,
            extractedTag: 'ALUMNI CHAT PIN',
          },
        ],
      };
      return {
        ...prev,
        chatMessages: updatedChat,
        dossiers: [pinnedDossier, ...prev.dossiers],
        activities: [
          {
            id: `act-pin-${Date.now()}`,
            timestamp: 'Just now',
            actor: session?.userName ?? 'Vault',
            action: `pinned ${msg.senderName}'s alumni chat advice into Living Playbook`,
            module: 'alumniChat',
          },
          ...prev.activities.slice(0, 14),
        ],
      };
    });
    showToast(
      `Pinned ${msg.senderName}'s advice to ${activeSociety.shortName} Playbooks & Ask Past Leads RAG!`
    );
  };

  const handleJumpToAskAlumni = (prompt: string) => {
    setPendingCopilotPrompt(prompt);
    setActiveTab('copilot');
  };

  const handleDiscussWithAlumni = (topic: string) => {
    setPendingChatTopic(topic);
    setActiveTab('alumniChat');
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
      alumniPasscode: `${shortCode}-ALUMNI`,
      coordinatorEmail:
        newSocEmail.trim() || `${uniqueId.replace(/-/g, '')}@kiit.ac.in`,
      memberCount: 50,
      established: newSocEstablished.trim() || '2026',
      socials: {
        instagram:
          newSocInsta.trim() ||
          `https://instagram.com/${uniqueId.replace(/-/g, '')}_kiit`,
        linkedin:
          newSocLinkedin.trim() ||
          `https://linkedin.com/company/${uniqueId}-kiit`,
        website: 'https://ksac.kiit.ac.in/',
      },
      events: [
        {
          id: `${uniqueId}-ev-1`,
          title: `${shortCode} Inaugural Showcase & Bootcamp`,
          dateOrSeason: '2026 • KIIT KSAC',
          type: 'Workshop',
          footfall: '200+ students',
          highlights: `Inaugural showcase event for ${cleanName} at KIIT University.`,
          status: 'Upcoming',
        },
      ],
      recruitmentDrives: [
        {
          id: `${uniqueId}-rec-1`,
          title: `${cleanName} Founding Induction Drive`,
          cycle: 'Aug – Sep 2026',
          status: 'Open',
          roles: ['Core Operations', 'Tech / Domain', 'Design & Media', 'PR'],
          rounds: ['Orientation', 'Task Round', 'Personal Interview'],
          eligibility: '1st & 2nd Year KIIT Students',
          typicalIntake: '30–40 founding members',
          notes: 'Provisioned by KSAC Admin via Handover Vault.',
        },
      ],
      isCustom: true,
    };

    updateSocietiesAndSync((prev) => [created, ...prev]);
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
    setNewSocInsta('');
    setNewSocLinkedin('');
    showToast(
      `Admin added "${created.name}" (Member: ${created.passcode} | Alumni: ${created.alumniPasscode})!`
    );
  };

  const handleOpenAddSociety = () => {
    if (isAdmin) {
      setAddSocietyOpen(true);
    } else {
      setAdminLockedModalOpen(true);
    }
  };

  const handleSignOut = (
    defaultTab: 'society' | 'alumni' | 'admin' = 'society'
  ) => {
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

    activeSociety.events.forEach((ev) => {
      if (`${ev.title} ${ev.type} ${ev.highlights}`.toLowerCase().includes(q)) {
        results.push({
          id: ev.id,
          title: ev.title,
          subtitle: `${ev.dateOrSeason} • ${ev.footfall}`,
          tab: 'events',
          badge: 'EVENT',
        });
      }
    });

    activeSociety.recruitmentDrives.forEach((rec) => {
      if (`${rec.title} ${rec.roles.join(' ')} ${rec.notes}`.toLowerCase().includes(q)) {
        results.push({
          id: rec.id,
          title: rec.title,
          subtitle: `${rec.cycle} • ${rec.typicalIntake}`,
          tab: 'events',
          badge: 'DRIVE',
        });
      }
    });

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

    return results.slice(0, 12);
  }, [searchQuery, activeSociety, dossiers, decisions, credentials]);

  // If unauthenticated, show the 3-tab KIIT University Login Portal
  if (!session) {
    return (
      <>
        <VaultLoadingWindow
          visible={loaderState.visible}
          title={loaderState.title}
          subtitle={loaderState.subtitle}
          durationMs={loaderState.durationMs}
          onComplete={() =>
            setLoaderState((prev) => ({ ...prev, visible: false }))
          }
        />
        <LoginPortal
          societies={societies}
          theme={theme}
          onToggleTheme={toggleTheme}
          initialTab={loginDefaultTab}
          onLogin={(newSession) => {
            setSession(newSession);
            const soc = societies.find((s) => s.id === newSession.societyId);
            triggerLoader(
              `Loading ${soc?.shortName ?? 'KIIT'} Handover Vault...`,
              `Extracting tribal knowledge & syncing ${soc?.name ?? 'society'} records...`,
              1200
            );
            // Drop logged-in Alumni straight into Alumni Connect Chat!
            if (newSession.mode === 'alumni') {
              setActiveTab('alumniChat');
              showToast(
                `Welcome back, ${newSession.userName} (${newSession.graduationBatch})! Connected to ${soc?.name} Alumni Chat.`
              );
            } else if (newSession.mode === 'admin') {
              setActiveTab('overview');
              showToast(
                `Signed in as KSAC Super Admin — full society provisioning enabled.`
              );
            } else {
              setActiveTab('interview');
              showToast(
                `Welcome, ${newSession.userName}! Entered ${soc?.name ?? 'Society'} Vault.`
              );
            }
          }}
        />
      </>
    );
  }

  const navItems: {
    id: VaultTab;
    label: string;
    subtitle: string;
    icon: React.ReactNode;
    badge?: string;
    badgeTone?: 'terracotta' | 'amber' | 'rose' | 'emerald';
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
      id: 'events',
      label: 'Events & Drives',
      subtitle: 'Socials, fests & hiring',
      icon: <Calendar className="w-4 h-4" />,
      badge: String(activeSociety.events.length + activeSociety.recruitmentDrives.length),
      badgeTone: 'amber',
    },
    {
      id: 'alumniChat',
      label: 'Alumni Chat',
      subtitle: 'Live society mentorship',
      icon: <MessageCircle className="w-4 h-4" />,
      badge: 'Live',
      badgeTone: 'emerald',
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
      badgeTone: exposedCount > 0 ? 'rose' : 'emerald',
    },
    {
      id: 'copilot',
      label: 'Ask Past Leads',
      subtitle: 'Cited alumni RAG',
      icon: <MessageSquareText className="w-4 h-4" />,
    },
  ];

  const getBadgeStyle = (
    tone: 'terracotta' | 'amber' | 'rose' | 'emerald' | undefined,
    active: boolean
  ): React.CSSProperties => {
    if (tone === 'terracotta') {
      return { backgroundColor: 'var(--accent-primary)', color: '#ffffff' };
    }
    if (tone === 'rose') {
      return {
        backgroundColor: active ? 'var(--accent-rose)' : 'var(--accent-rose-soft)',
        color: active ? '#ffffff' : 'var(--accent-rose)',
      };
    }
    if (tone === 'emerald') {
      return {
        backgroundColor: active ? 'var(--accent-emerald)' : 'var(--accent-emerald-soft)',
        color: active ? '#ffffff' : 'var(--accent-emerald)',
      };
    }
    return {
      backgroundColor: active ? 'var(--accent-secondary)' : 'var(--accent-tint)',
      color: active ? '#1C1917' : 'var(--accent-amber-ink)',
    };
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row vault-canvas">
      <VaultLoadingWindow
        visible={loaderState.visible}
        title={loaderState.title}
        subtitle={loaderState.subtitle}
        durationMs={loaderState.durationMs}
        onComplete={() =>
          setLoaderState((prev) => ({ ...prev, visible: false }))
        }
      />
      {/* LEFT SIDEBAR */}
      <aside
        className="hidden lg:flex lg:flex-col lg:w-64 shrink-0 border-r sticky top-0 h-screen sidebar-surface"
        style={{ borderColor: 'var(--border-subtle)' }}
      >
        <div className="px-5 pt-5 pb-3">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-3 text-left cursor-pointer w-full group"
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center p-1 border shrink-0 transition-transform group-hover:scale-105"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <img
                src="/kiit-handover-logo.png"
                alt="Handover Vault Logo"
                className="w-full h-full object-contain"
              />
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

        {/* Active Signed-In Society / Alumni / Admin Pill */}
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
                      : isAlumni
                      ? 'var(--accent-secondary)'
                      : 'var(--accent-tint)',
                    color: isAdmin
                      ? '#ffffff'
                      : isAlumni
                      ? '#1C1917'
                      : 'var(--accent-amber-ink)',
                  }}
                >
                  {isAdmin ? 'ADMIN' : isAlumni ? 'ALUMNI' : activeSociety.shortName}
                </span>
                <span className="text-xs font-semibold truncate">
                  {activeSociety.name}
                </span>
              </div>
              <div className="text-[10.5px] truncate mt-0.5" style={{ color: 'var(--text-muted)' }}>
                {session.userName} • {isAlumni ? session.graduationBatch : session.userTitle}
              </div>
            </div>
            <Building2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--text-muted)' }} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="px-3 py-1 flex-1 space-y-1 overflow-y-auto" aria-label="Main navigation">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="w-full text-left px-3 py-2 rounded-xl transition-all flex items-center justify-between gap-2 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--espresso)' : 'transparent',
                  color: active ? 'var(--bg-surface)' : 'var(--text-primary)',
                  boxShadow: active ? '0 4px 12px rgba(28, 25, 23, 0.14)' : 'none',
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="shrink-0"
                    style={{
                      color: active ? 'var(--bg-surface)' : 'var(--text-secondary)',
                    }}
                  >
                    {item.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold truncate leading-snug">
                      {item.label}
                    </div>
                    <div
                      className="text-[10.5px] truncate"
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
                    className="text-[10.5px] font-semibold px-2 py-0.5 rounded-full shrink-0"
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
          <button
            type="button"
            onClick={() => setAwsModalOpen(true)}
            className="w-full flex items-center justify-between gap-2 text-xs px-2 py-1.5 rounded-lg cursor-pointer transition-colors hover:opacity-85"
            style={{
              backgroundColor: 'var(--bg-warm-card)',
              color: 'var(--text-secondary)',
            }}
            title="Inspect live AWS serverless architecture"
          >
            <span className="flex items-center gap-2 truncate">
              <span
                className="w-2 h-2 rounded-full shrink-0 animate-rec"
                style={{
                  backgroundColor:
                    awsHealth?.status === 'ok'
                      ? 'var(--kiit-green-bright)'
                      : 'var(--accent-secondary)',
                }}
              />
              <span className="truncate font-medium">
                {awsSyncing
                  ? 'Syncing AWS DynamoDB…'
                  : awsHealth?.status === 'ok'
                  ? 'Live AWS DynamoDB'
                  : 'AWS Vault Local Mode'}
              </span>
            </span>
            <span className="font-mono-tech text-[9.5px]" style={{ color: 'var(--accent-primary)' }}>
              {awsHealth?.region ?? 'ap-south-1'}
            </span>
          </button>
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
                ? 'rgba(244, 250, 246, 0.9)'
                : 'rgba(9, 19, 14, 0.9)',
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

            <span className="lg:hidden inline-flex items-center gap-2 font-editorial font-bold text-lg shrink-0">
              <img
                src="/kiit-handover-logo.png"
                alt="Handover Vault Logo"
                className="w-7 h-7 object-contain"
              />
              Handover Vault
            </span>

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
                  Search {activeSociety.shortName} events, drives, logins, or advice...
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
              {isAlumni ? (
                <Award className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-secondary)' }} />
              ) : (
                <GraduationCap className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
              )}
              <span className="truncate">{activeSociety.name}</span>
              <span className="font-mono-tech text-[10px] shrink-0" style={{ color: 'var(--text-muted)' }}>
                {isAlumni ? 'ALUMNI' : 'KIIT'}
              </span>
            </button>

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
              title="Sign out or switch KIIT society / alumni account"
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
                {activeSociety.name} (
                {isAdmin ? 'KSAC Admin' : isAlumni ? 'Alumni' : session.userName})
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

          {activeTab === 'events' && (
            <SocietyHubEvents
              key={activeSociety.id}
              society={activeSociety}
              onAddEvent={handleAddSocietyEvent}
              onAddRecruitment={handleAddRecruitmentDrive}
              onUpdateSocials={handleUpdateSocietySocials}
              onDiscussWithAlumni={handleDiscussWithAlumni}
              onNotify={showToast}
            />
          )}

          {activeTab === 'alumniChat' && (
            <AlumniConnectChat
              key={activeSociety.id}
              society={activeSociety}
              session={session}
              messages={chatMessages}
              pendingTopic={pendingChatTopic}
              onConsumePendingTopic={() => setPendingChatTopic(null)}
              onSendMessage={handleSendChatMessage}
              onPinToVault={handlePinChatToVault}
              onSwitchToAlumniLogin={() => handleSignOut('alumni')}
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
              societyName={activeSociety.name}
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
                        {soc.events.length} events • {soc.recruitmentDrives.length} drive
                      </span>
                    </div>
                    <div className="font-semibold text-sm mt-1">{soc.name}</div>
                    <div style={{ color: 'var(--text-secondary)' }} className="mt-0.5 line-clamp-2">
                      {soc.tagline}
                    </div>
                  </div>
                  <div
                    className="flex items-center justify-between pt-1.5 border-t"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <span className="font-mono-tech text-[10px]" style={{ color: 'var(--text-muted)' }}>
                      {isAdmin ? `${soc.passcode} / ${soc.alumniPasscode}` : soc.category}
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
                          triggerLoader(
                            `Loading ${soc.shortName} Handover Vault...`,
                            `Indexing ${soc.name} events, recruitments & alumni records...`,
                            1100
                          );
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
              Reset {activeSociety.shortName} Data
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleSignOut('alumni')}
                className="vault-btn vault-btn-ghost px-3 py-1.5 text-xs"
              >
                <Award className="w-3.5 h-3.5" />
                Alumni Login
              </button>
              <button
                type="button"
                onClick={() => handleSignOut(isAdmin ? 'society' : 'admin')}
                className="vault-btn vault-btn-ink px-3.5 py-1.5 text-xs"
              >
                <LogOut className="w-3.5 h-3.5" />
                {isAdmin ? 'Society Login' : 'Admin Login'}
              </button>
            </div>
          </div>
        </div>
      </ModalDialog>

      {/* ADMIN-ONLY: ADD NEW SOCIETY MODAL */}
      <ModalDialog
        open={addSocietyOpen}
        onClose={() => setAddSocietyOpen(false)}
        title="Register New KIIT University Society"
        subtitle="KSAC Admin Exclusive — Provisions society vault, socials, member passcode & alumni passcode"
      >
        <form onSubmit={handleCreateSociety} className="space-y-3 text-sm">
          <div className="ai-provenance-box p-3 text-xs flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              Authenticated as <strong>KSAC Super Admin</strong>. New societies appear immediately
              for both Society &amp; Alumni logins.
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
              <label className="block text-xs font-medium mb-1">Member Passcode *</label>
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
              <label className="block text-xs font-medium mb-1">Instagram URL</label>
              <input
                type="url"
                value={newSocInsta}
                onChange={(e) => setNewSocInsta(e.target.value)}
                placeholder="https://instagram.com/..."
                className="vault-input w-full px-3 py-2 text-xs font-mono-tech"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">LinkedIn URL</label>
              <input
                type="url"
                value={newSocLinkedin}
                onChange={(e) => setNewSocLinkedin(e.target.value)}
                placeholder="https://linkedin.com/company/..."
                className="vault-input w-full px-3 py-2 text-xs font-mono-tech"
              />
            </div>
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

      {/* RBAC GUARD MODAL */}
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
              You are currently signed in as{' '}
              <strong>{isAlumni ? 'Alumni' : 'Society Member'}</strong> of{' '}
              <strong>{activeSociety.name}</strong>. Only verified <strong>KSAC Admins</strong>{' '}
              can register new societies.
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
        subtitle="Instant lookup across events, recruitment drives, playbooks, decisions & logins"
      >
        <div className="space-y-4">
          <input
            type="text"
            autoFocus
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Try: KodeSphere, recruitment, SoundCraft, AWS, Instagram..."
            className="vault-input w-full px-4 py-2.5 text-sm"
          />

          <div className="space-y-2 max-h-[340px] overflow-y-auto">
            {!searchQuery.trim() ? (
              <div className="text-xs space-y-2" style={{ color: 'var(--text-secondary)' }}>
                <p>Popular lookups:</p>
                <div className="flex flex-wrap gap-1.5">
                  {['Induction', 'Hackathon', 'SoundCraft', 'sponsorship', 'AWS', 'Instagram'].map(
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
        subtitle="KIIT University Societies, Alumni Mentorship & Living Institutional Playbook"
      >
        <div className="space-y-4 text-sm">
          <div className="ai-provenance-box p-3.5 text-xs leading-relaxed">
            <div className="font-mono-tech text-[10px] font-bold uppercase mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              39 KIIT Societies + Alumni Connect + Bedrock Provenance
            </div>
            <p style={{ color: 'var(--text-primary)' }}>
              Each society maintains its own isolated events, recruitment drives, verified social
              handles, live Alumni Connect chat, and AI-synthesized handover playbooks.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {[
              {
                step: '01',
                title: 'Guided Exit Interview',
                desc: '10-min voice/text handover auto-organizing vendors, tips & logins.',
                tab: 'interview' as VaultTab,
                cta: 'Open Exit Interview',
              },
              {
                step: '02',
                title: 'Events, Drives & Socials',
                desc: 'Flagship KIIT events, annual KSAC recruitment rounds & verified official links.',
                tab: 'events' as VaultTab,
                cta: 'Explore Events & Socials',
              },
              {
                step: '03',
                title: 'Live Alumni Connect Chat',
                desc: 'Graduated alumni sign in under their former society to chat & pin tips to the Vault.',
                tab: 'alumniChat' as VaultTab,
                cta: 'Open Alumni Chat',
              },
              {
                step: '04',
                title: 'Ask Past Leads (Cited RAG)',
                desc: 'Query club records in plain English with clickable amber citations.',
                tab: 'copilot' as VaultTab,
                cta: 'Ask Past Leads',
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

      {/* LIVE AWS SERVERLESS ARCHITECTURE TELEMETRY MODAL */}
      <ModalDialog
        open={awsModalOpen}
        onClose={() => setAwsModalOpen(false)}
        title="AWS Serverless Architecture Status"
        subtitle={`Live cloud telemetry • Region: ${awsHealth?.region ?? 'ap-south-1'}`}
      >
        <div className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              {
                name: 'Amazon CloudFront',
                detail: 'E344B7YPOHN2Q3 • Global HTTPS CDN + OAC',
                live: true,
              },
              {
                name: 'Amazon S3',
                detail: 'kiit-handover-vault-201531023426 • Private Bucket',
                live: true,
              },
              {
                name: 'Amazon API Gateway',
                detail: AWS_API_URL.replace('https://', ''),
                live: awsHealth?.status === 'ok',
              },
              {
                name: 'AWS Lambda',
                detail: 'handover-vault-api (Python 3.12)',
                live: awsHealth?.status === 'ok',
              },
              {
                name: 'Amazon DynamoDB',
                detail: awsHealth?.dynamodbTable ?? 'handover-vault-store',
                live: awsHealth?.status === 'ok',
              },
              {
                name: 'Amazon Bedrock',
                detail: 'Nova Lite / Micro RAG Runtime (Converse API)',
                live: Boolean(awsHealth?.bedrockEnabled),
              },
            ].map((svc) => (
              <div key={svc.name} className="vault-subcard p-3 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-sm">{svc.name}</div>
                  <div className="font-mono-tech text-[10.5px] truncate mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {svc.detail}
                  </div>
                </div>
                <span
                  className="font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: svc.live
                      ? 'var(--accent-emerald-soft)'
                      : 'var(--accent-tint)',
                    color: svc.live ? 'var(--accent-emerald)' : 'var(--accent-amber-ink)',
                  }}
                >
                  {svc.live ? '● LIVE' : 'STANDBY'}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={async () => {
                setAwsSyncing(true);
                const h = await fetchAwsHealth();
                setAwsHealth(h);
                setAwsSyncing(false);
                showToast(
                  h.status === 'ok'
                    ? `AWS Lambda + DynamoDB healthy in ${h.region}!`
                    : 'Could not reach AWS API Gateway.'
                );
              }}
              className="vault-btn vault-btn-ghost px-3.5 py-2 text-xs"
            >
              Ping AWS /health
            </button>
            <button
              type="button"
              onClick={async () => {
                setAwsSyncing(true);
                const [okSoc, okWs] = await Promise.all([
                  saveCloudSocieties(societies),
                  saveCloudWorkspace(activeSociety.id, workspace),
                ]);
                setAwsSyncing(false);
                showToast(
                  okSoc && okWs
                    ? `Synced ${activeSociety.name} workspace & all ${societies.length} KIIT societies to Amazon DynamoDB!`
                    : 'Cloud sync failed — check network.'
                );
              }}
              className="vault-btn vault-btn-terracotta px-4 py-2 text-xs"
            >
              Sync Now to DynamoDB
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
            borderColor: 'rgba(31, 193, 102, 0.55)',
          }}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: '#1FC166' }} />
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
