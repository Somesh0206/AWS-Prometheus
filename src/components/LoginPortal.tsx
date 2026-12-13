import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  GraduationCap,
  KeyRound,
  Lock,
  Moon,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import {
  ADMIN_CREDENTIALS,
  SOCIETY_CATEGORIES,
} from '../data/kiitSocieties';
import {
  AuthSession,
  SocietyCategory,
  SocietyProfile,
} from '../types/vault';

interface LoginPortalProps {
  societies: SocietyProfile[];
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLogin: (session: AuthSession) => void;
  initialTab?: 'society' | 'alumni' | 'admin';
}

export const LoginPortal: React.FC<LoginPortalProps> = ({
  societies,
  theme,
  onToggleTheme,
  onLogin,
  initialTab = 'society',
}) => {
  const [authTab, setAuthTab] = useState<'society' | 'alumni' | 'admin'>(initialTab);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | SocietyCategory>('all');
  const [selectedSocietyId, setSelectedSocietyId] = useState<string>(
    societies[0]?.id ?? 'konnexions'
  );

  // Society Member fields
  const [memberName, setMemberName] = useState<string>('Rohan Verma');
  const [memberRole, setMemberRole] = useState<string>('Outgoing Lead / Coordinator');
  const [societyPasscode, setSocietyPasscode] = useState<string>('');

  // Alumni fields
  const [alumniName, setAlumniName] = useState<string>('Ananya Deshmukh');
  const [alumniBatch, setAlumniBatch] = useState<string>('Batch of 2024');
  const [alumniCompany, setAlumniCompany] = useState<string>('SDE II @ Amazon');
  const [alumniFormerRole, setAlumniFormerRole] = useState<string>('Former Society Lead');
  const [alumniPasscode, setAlumniPasscode] = useState<string>('');

  // Admin fields
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [adminPasscode, setAdminPasscode] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredSocieties = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return societies.filter((s) => {
      if (categoryFilter !== 'all' && s.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.shortName.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    });
  }, [societies, searchTerm, categoryFilter]);

  const selectedSociety =
    societies.find((s) => s.id === selectedSocietyId) ?? societies[0];

  const handleSocietySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!selectedSociety) {
      setErrorMsg('Please select a KIIT University society.');
      return;
    }
    if (!memberName.trim()) {
      setErrorMsg('Please enter your name.');
      return;
    }
    const entered = societyPasscode.trim().toUpperCase();
    if (entered !== selectedSociety.passcode.toUpperCase()) {
      setErrorMsg(
        `Invalid passcode for ${selectedSociety.name}. Use "${selectedSociety.passcode}" (or click Fill Demo).`
      );
      return;
    }

    onLogin({
      mode: 'society',
      userName: memberName.trim(),
      userEmail: selectedSociety.coordinatorEmail,
      userTitle: memberRole,
      societyId: selectedSociety.id,
      loggedInAt: new Date().toISOString(),
    });
  };

  const handleAlumniSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!selectedSociety) {
      setErrorMsg('Select the KIIT society you were part of.');
      return;
    }
    if (!alumniName.trim()) {
      setErrorMsg('Enter your full name.');
      return;
    }
    const entered = alumniPasscode.trim().toUpperCase();
    if (entered !== selectedSociety.alumniPasscode.toUpperCase()) {
      setErrorMsg(
        `Invalid Alumni passcode for ${selectedSociety.name}. Use "${selectedSociety.alumniPasscode}" (or click Fill Alumni Demo).`
      );
      return;
    }

    onLogin({
      mode: 'alumni',
      userName: alumniName.trim(),
      userEmail: `${alumniName.toLowerCase().replace(/\s+/g, '.')}@alumni.kiit.ac.in`,
      userTitle: alumniFormerRole.trim() || 'Society Alumni',
      graduationBatch: alumniBatch.trim() || 'Batch of 2024',
      alumniCompany: alumniCompany.trim() || 'KIIT Alumni Mentor',
      societyId: selectedSociety.id,
      loggedInAt: new Date().toISOString(),
    });
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (
      adminEmail.trim().toLowerCase() !== ADMIN_CREDENTIALS.email ||
      adminPasscode.trim().toUpperCase() !== ADMIN_CREDENTIALS.passcode
    ) {
      setErrorMsg(
        `Invalid KSAC Admin credentials. Use ${ADMIN_CREDENTIALS.email} / ${ADMIN_CREDENTIALS.passcode}.`
      );
      return;
    }

    onLogin({
      mode: 'admin',
      userName: ADMIN_CREDENTIALS.displayName,
      userEmail: ADMIN_CREDENTIALS.email,
      userTitle: 'KSAC Super Admin',
      societyId: selectedSociety?.id ?? societies[0].id,
      loggedInAt: new Date().toISOString(),
    });
  };

  const renderSocietyPicker = (mode: 'society' | 'alumni') => (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold">
          {mode === 'alumni'
            ? `Select the KIIT Society You Were Part Of (${filteredSocieties.length})`
            : `Choose Your KIIT Society (${filteredSocieties.length} shown)`}
        </label>
        <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
          {mode === 'alumni' ? 'Alumni Mentor Access' : 'Add society: Admin only'}
        </span>
      </div>

      <div className="relative">
        <Search
          className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
          style={{ color: 'var(--text-muted)' }}
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search Konnexions, KRS, Korus, Kalakaar, FED, MLSA, GDG, Qutopia..."
          className="vault-input w-full pl-10 pr-4 py-2 text-xs sm:text-sm"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className="px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer"
          style={{
            backgroundColor:
              categoryFilter === 'all' ? 'var(--espresso)' : 'var(--bg-warm-card)',
            color:
              categoryFilter === 'all' ? 'var(--bg-surface)' : 'var(--text-secondary)',
            borderColor:
              categoryFilter === 'all' ? 'var(--espresso)' : 'var(--border-subtle)',
          }}
        >
          All ({societies.length})
        </button>
        {SOCIETY_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className="px-2.5 py-1 rounded-full text-[11px] font-medium border cursor-pointer"
            style={{
              backgroundColor:
                categoryFilter === cat ? 'var(--espresso)' : 'var(--bg-warm-card)',
              color:
                categoryFilter === cat ? 'var(--bg-surface)' : 'var(--text-secondary)',
              borderColor:
                categoryFilter === cat ? 'var(--espresso)' : 'var(--border-subtle)',
            }}
          >
            {cat.split(' ')[0]}
          </button>
        ))}
      </div>

      <div
        className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[175px] overflow-y-auto p-2 rounded-xl border"
        style={{
          backgroundColor: 'var(--bg-warm-card)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        {filteredSocieties.map((soc) => {
          const active = soc.id === selectedSociety?.id;
          return (
            <button
              key={soc.id}
              type="button"
              onClick={() => {
                setSelectedSocietyId(soc.id);
                if (mode === 'society') setSocietyPasscode(soc.passcode);
                if (mode === 'alumni') setAlumniPasscode(soc.alumniPasscode);
                setErrorMsg(null);
              }}
              className="text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-2"
              style={{
                backgroundColor: active ? 'var(--espresso)' : 'var(--bg-surface)',
                color: active ? 'var(--bg-surface)' : 'var(--text-primary)',
                borderColor: active ? 'var(--espresso)' : 'var(--border-subtle)',
              }}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded"
                    style={{
                      backgroundColor: active
                        ? 'var(--accent-primary)'
                        : 'var(--accent-tint)',
                      color: active ? '#ffffff' : 'var(--accent-amber-ink)',
                    }}
                  >
                    {soc.shortName}
                  </span>
                  <span className="font-semibold text-xs truncate">{soc.name}</span>
                </div>
                <div
                  className="text-[10.5px] truncate mt-1"
                  style={{
                    color: active ? 'var(--bg-surface)' : 'var(--text-muted)',
                    opacity: active ? 0.78 : 1,
                  }}
                >
                  {soc.events.length} events • {soc.recruitmentDrives.length} drive
                </div>
              </div>
              {active && (
                <CheckCircle2
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: '#F59E0B' }}
                />
              )}
            </button>
          );
        })}
        {filteredSocieties.length === 0 && (
          <div className="col-span-2 py-6 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
            No society matches “{searchTerm}”. Ask a KSAC Admin to register a new society.
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen vault-canvas flex flex-col">
      {/* Top Minimal Auth Bar with Dark Mode Toggle */}
      <header
        className="px-5 sm:px-8 py-4 border-b flex items-center justify-between gap-3"
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-surface)',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center p-1 border"
            style={{
              backgroundColor: 'var(--bg-warm-card)',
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
            <div className="font-editorial text-lg font-bold leading-none">
              Handover Vault
            </div>
            <div className="text-[11px] font-medium mt-0.5" style={{ color: 'var(--accent-primary)' }}>
              KIIT University • KSAC Institutional Memory &amp; Alumni Network
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="vault-btn vault-btn-ghost px-3.5 py-2 text-xs rounded-full"
        >
          {theme === 'light' ? (
            <>
              <Moon className="w-3.5 h-3.5" />
              Dark Mode
            </>
          ) : (
            <>
              <Sun className="w-3.5 h-3.5" style={{ color: 'var(--accent-secondary)' }} />
              Light Mode
            </>
          )}
        </button>
      </header>

      {/* Main Split Portal */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-12 gap-7 items-center animate-page-reveal">
          {/* Left Institutional Showcase */}
          <section className="lg:col-span-5 space-y-5 animate-stagger-1">
            <span className="ai-citation-pill px-3 py-1 text-xs">
              <GraduationCap className="w-3.5 h-3.5" />
              KIIT University Student Activity Centre (KSAC)
            </span>

            <h1 className="font-editorial text-4xl sm:text-[42px] font-bold tracking-tight leading-[1.1]">
              One Living Playbook for every KIIT society &amp; its alumni.
            </h1>

            <p className="text-sm sm:text-[15px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Sign in as a <strong>Society Member</strong>, <strong>Graduated Alumni</strong>, or{' '}
              <strong>KSAC Admin</strong> to access past events, recruitment drives, verified
              official social handles, live Alumni Connect chat, and AI exit playbooks.
            </p>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="vault-card p-4">
                <div className="font-editorial text-2xl font-bold">{societies.length}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  KIIT Societies with Events &amp; Socials
                </div>
              </div>
              <div className="vault-card p-4">
                <div className="font-editorial text-2xl font-bold flex items-center gap-1.5">
                  <Award className="w-5 h-5" style={{ color: 'var(--accent-secondary)' }} />
                  Live
                </div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  Society ↔ Alumni Direct Chat
                </div>
              </div>
            </div>

            <div className="ai-provenance-box p-4 text-xs leading-relaxed">
              <div className="font-mono-tech text-[10px] font-bold uppercase mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                3-Tier Role Access
              </div>
              <p style={{ color: 'var(--text-primary)' }}>
                <strong>Society Leads</strong> manage handovers &amp; chat with alumni.{' '}
                <strong>Alumni</strong> log in under their former society to mentor juniors live.{' '}
                Only <strong>KSAC Admins</strong> can add new societies.
              </p>
            </div>
          </section>

          {/* Right Auth Card — 3 Role Tabs */}
          <section className="lg:col-span-7 vault-card p-6 sm:p-7 animate-stagger-2">
            <div
              className="grid grid-cols-3 p-1 rounded-xl mb-5 border gap-1"
              style={{
                backgroundColor: 'var(--bg-warm-card)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setAuthTab('society');
                  setErrorMsg(null);
                }}
                className="py-2.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                style={{
                  backgroundColor:
                    authTab === 'society' ? 'var(--bg-surface)' : 'transparent',
                  color:
                    authTab === 'society' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: authTab === 'society' ? 'var(--shadow-xs)' : 'none',
                }}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Society</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthTab('alumni');
                  setErrorMsg(null);
                }}
                className="py-2.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                style={{
                  backgroundColor:
                    authTab === 'alumni' ? 'var(--bg-surface)' : 'transparent',
                  color:
                    authTab === 'alumni' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: authTab === 'alumni' ? 'var(--shadow-xs)' : 'none',
                }}
              >
                <Award className="w-3.5 h-3.5" style={{ color: 'var(--accent-secondary)' }} />
                <span>Alumni Login</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthTab('admin');
                  setErrorMsg(null);
                }}
                className="py-2.5 px-2 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                style={{
                  backgroundColor:
                    authTab === 'admin' ? 'var(--bg-surface)' : 'transparent',
                  color:
                    authTab === 'admin' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: authTab === 'admin' ? 'var(--shadow-xs)' : 'none',
                }}
              >
                <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
                <span>KSAC Admin</span>
              </button>
            </div>

            {errorMsg && (
              <div
                className="mb-4 p-3 rounded-xl text-xs font-medium border animate-extract-pop"
                style={{
                  backgroundColor: 'var(--accent-rose-soft)',
                  color: 'var(--accent-rose)',
                  borderColor: 'rgba(190, 18, 60, 0.3)',
                }}
              >
                {errorMsg}
              </div>
            )}

            {/* TAB 1: SOCIETY MEMBER LOGIN */}
            {authTab === 'society' && (
              <form onSubmit={handleSocietySubmit} className="space-y-4">
                {renderSocietyPicker('society')}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={memberName}
                      onChange={(e) => setMemberName(e.target.value)}
                      placeholder="Rohan Verma"
                      className="vault-input w-full px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Your Role</label>
                    <select
                      value={memberRole}
                      onChange={(e) => setMemberRole(e.target.value)}
                      className="vault-input w-full px-3.5 py-2 text-sm"
                    >
                      <option value="Outgoing Lead / Coordinator">
                        Outgoing Lead / Coordinator
                      </option>
                      <option value="Incoming Lead / Junior">Incoming Lead / Junior</option>
                      <option value="Core Society Member">Core Society Member</option>
                    </select>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium flex items-center gap-1.5">
                      <KeyRound className="w-3.5 h-3.5" />
                      Society Access Passcode
                    </label>
                    {selectedSociety && (
                      <button
                        type="button"
                        onClick={() => setSocietyPasscode(selectedSociety.passcode)}
                        className="ai-citation-pill text-[10px] px-2.5 py-0.5"
                      >
                        Fill Demo: {selectedSociety.passcode}
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    value={societyPasscode}
                    onChange={(e) => setSocietyPasscode(e.target.value)}
                    placeholder={
                      selectedSociety
                        ? `Enter ${selectedSociety.shortName} passcode (${selectedSociety.passcode})`
                        : 'Enter society passcode'
                    }
                    className="vault-input w-full px-3.5 py-2.5 text-sm font-mono-tech"
                  />
                </div>

                <button
                  type="submit"
                  className="vault-btn vault-btn-terracotta w-full py-3 text-sm"
                >
                  Enter {selectedSociety?.name ?? 'Society'} Vault
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* TAB 2: ALUMNI LOGIN UNDER SPECIFIC KIIT SOCIETY */}
            {authTab === 'alumni' && (
              <form onSubmit={handleAlumniSubmit} className="space-y-3.5">
                {renderSocietyPicker('alumni')}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Alumni Name *</label>
                    <input
                      type="text"
                      required
                      value={alumniName}
                      onChange={(e) => setAlumniName(e.target.value)}
                      placeholder="Ananya Deshmukh"
                      className="vault-input w-full px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Graduation Batch *</label>
                    <select
                      value={alumniBatch}
                      onChange={(e) => setAlumniBatch(e.target.value)}
                      className="vault-input w-full px-3.5 py-2 text-sm"
                    >
                      <option value="Batch of 2025">Batch of 2025</option>
                      <option value="Batch of 2024">Batch of 2024</option>
                      <option value="Batch of 2023">Batch of 2023</option>
                      <option value="Batch of 2022">Batch of 2022</option>
                      <option value="Batch of 2021">Batch of 2021</option>
                      <option value="Batch of 2020">Batch of 2020</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Former Society Position
                    </label>
                    <input
                      type="text"
                      value={alumniFormerRole}
                      onChange={(e) => setAlumniFormerRole(e.target.value)}
                      placeholder="Former Lead / Coordinator"
                      className="vault-input w-full px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Current Role / Company
                    </label>
                    <input
                      type="text"
                      value={alumniCompany}
                      onChange={(e) => setAlumniCompany(e.target.value)}
                      placeholder="SDE II @ Amazon"
                      className="vault-input w-full px-3.5 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-medium flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5" style={{ color: 'var(--accent-secondary)' }} />
                      Society Alumni Passcode
                    </label>
                    {selectedSociety && (
                      <button
                        type="button"
                        onClick={() => setAlumniPasscode(selectedSociety.alumniPasscode)}
                        className="ai-citation-pill text-[10px] px-2.5 py-0.5"
                      >
                        Fill Alumni Demo: {selectedSociety.alumniPasscode}
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    value={alumniPasscode}
                    onChange={(e) => setAlumniPasscode(e.target.value)}
                    placeholder={
                      selectedSociety
                        ? `Enter ${selectedSociety.alumniPasscode}`
                        : 'Enter alumni passcode'
                    }
                    className="vault-input w-full px-3.5 py-2.5 text-sm font-mono-tech"
                  />
                </div>

                <button
                  type="submit"
                  className="vault-btn vault-btn-terracotta w-full py-3 text-sm"
                >
                  <Award className="w-4 h-4" />
                  Sign In as {selectedSociety?.shortName} Alumni &amp; Open Chat
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}

            {/* TAB 3: KSAC ADMIN LOGIN */}
            {authTab === 'admin' && (
              <form onSubmit={handleAdminSubmit} className="space-y-4">
                <div className="vault-subcard p-4 text-xs space-y-1.5">
                  <div className="font-semibold flex items-center gap-2 text-sm">
                    <Lock className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                    KSAC Administrator Privileges
                  </div>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    Admin accounts can <strong>add &amp; register new KIIT University societies</strong>,
                    manage events/recruitments, and inspect across all {societies.length} societies.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setAdminEmail(ADMIN_CREDENTIALS.email);
                      setAdminPasscode(ADMIN_CREDENTIALS.passcode);
                      setErrorMsg(null);
                    }}
                    className="ai-citation-pill text-[11px] px-3 py-1 mt-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    Autofill KSAC Admin Demo Credentials
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">KSAC Admin Email</label>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="admin@kiit.ac.in"
                    className="vault-input w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Admin Master Passcode</label>
                  <input
                    type="password"
                    required
                    value={adminPasscode}
                    onChange={(e) => setAdminPasscode(e.target.value)}
                    placeholder="KSAC-ADMIN-2026"
                    className="vault-input w-full px-3.5 py-2.5 text-sm font-mono-tech"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    Open Initial Society Workspace
                  </label>
                  <select
                    value={selectedSocietyId}
                    onChange={(e) => setSelectedSocietyId(e.target.value)}
                    className="vault-input w-full px-3.5 py-2.5 text-sm"
                  >
                    {societies.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.category})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  className="vault-btn vault-btn-terracotta w-full py-3 text-sm"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Sign In as KSAC Super Admin
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};
