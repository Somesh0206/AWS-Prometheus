import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArrowRight,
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
  initialTab?: 'society' | 'admin';
}

export const LoginPortal: React.FC<LoginPortalProps> = ({
  societies,
  theme,
  onToggleTheme,
  onLogin,
  initialTab = 'society',
}) => {
  const [authTab, setAuthTab] = useState<'society' | 'admin'>(initialTab);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | SocietyCategory>('all');
  const [selectedSocietyId, setSelectedSocietyId] = useState<string>(
    societies[0]?.id ?? 'konnexions'
  );
  const [memberName, setMemberName] = useState<string>('Rohan Verma');
  const [memberRole, setMemberRole] = useState<string>('Outgoing Lead / Coordinator');
  const [societyPasscode, setSocietyPasscode] = useState<string>('');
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
        `Invalid passcode for ${selectedSociety.name}. Use "${selectedSociety.passcode}" (or click Fill Demo Passcode).`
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
            className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{
              backgroundColor: 'var(--espresso)',
              color: 'var(--bg-surface)',
            }}
          >
            <Archive className="w-4 h-4" />
          </div>
          <div>
            <div className="font-editorial text-lg font-bold leading-none">
              Handover Vault
            </div>
            <div className="text-[11px] font-medium mt-0.5" style={{ color: 'var(--accent-primary)' }}>
              KIIT University • KSAC Institutional Memory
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
              One Living Playbook for every KIIT society.
            </h1>

            <p className="text-sm sm:text-[15px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Sign in with your society workspace to run 10-minute AI exit interviews, replay past
              fest post-mortems, rotate shared GitHub/Canva/Instagram logins, and query alumni
              records with verified citations.
            </p>

            {/* Directory Highlights */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="vault-card p-4">
                <div className="font-editorial text-2xl font-bold">{societies.length}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  KIIT University Societies Ready
                </div>
              </div>
              <div className="vault-card p-4">
                <div className="font-editorial text-2xl font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-5 h-5" style={{ color: 'var(--accent-emerald)' }} />
                  RBAC
                </div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  Admin-Only Society Provisioning
                </div>
              </div>
            </div>

            <div className="ai-provenance-box p-4 text-xs leading-relaxed">
              <div className="font-mono-tech text-[10px] font-bold uppercase mb-1 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Role-Based Access Control
              </div>
              <p style={{ color: 'var(--text-primary)' }}>
                <strong>Society Leads &amp; Members</strong> log into their dedicated society
                vault. Only <strong>KSAC Admins</strong> can add new societies to the university
                directory or inspect across all society vaults.
              </p>
            </div>
          </section>

          {/* Right Auth Card */}
          <section className="lg:col-span-7 vault-card p-6 sm:p-7 animate-stagger-2">
            {/* Role Tabs */}
            <div
              className="grid grid-cols-2 p-1 rounded-xl mb-5 border"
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
                className="py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                style={{
                  backgroundColor:
                    authTab === 'society' ? 'var(--bg-surface)' : 'transparent',
                  color:
                    authTab === 'society' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: authTab === 'society' ? 'var(--shadow-xs)' : 'none',
                }}
              >
                <Users className="w-4 h-4" />
                Society Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('admin');
                  setErrorMsg(null);
                }}
                className="py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                style={{
                  backgroundColor:
                    authTab === 'admin' ? 'var(--bg-surface)' : 'transparent',
                  color:
                    authTab === 'admin' ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: authTab === 'admin' ? 'var(--shadow-xs)' : 'none',
                }}
              >
                <ShieldCheck className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                KSAC Admin Login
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

            {authTab === 'society' ? (
              <form onSubmit={handleSocietySubmit} className="space-y-4">
                {/* Society Search & Category Pills */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-semibold">
                      Choose Your KIIT Society ({filteredSocieties.length} shown)
                    </label>
                    <span className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      Want to add a new society? Admin only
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

                  {/* Interactive KIIT Society List */}
                  <div
                    className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[195px] overflow-y-auto p-2 rounded-xl border"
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
                            setSocietyPasscode(soc.passcode);
                            setErrorMsg(null);
                          }}
                          className="text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-2"
                          style={{
                            backgroundColor: active
                              ? 'var(--espresso)'
                              : 'var(--bg-surface)',
                            color: active
                              ? 'var(--bg-surface)'
                              : 'var(--text-primary)',
                            borderColor: active
                              ? 'var(--espresso)'
                              : 'var(--border-subtle)',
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
                                  color: active
                                    ? '#ffffff'
                                    : 'var(--accent-amber-ink)',
                                }}
                              >
                                {soc.shortName}
                              </span>
                              <span className="font-semibold text-xs truncate">
                                {soc.name}
                              </span>
                            </div>
                            <div
                              className="text-[10.5px] truncate mt-1"
                              style={{
                                color: active
                                  ? 'var(--bg-surface)'
                                  : 'var(--text-muted)',
                                opacity: active ? 0.78 : 1,
                              }}
                            >
                              {soc.category}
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
                        No society matches “{searchTerm}”. Ask a KSAC Admin to register a new
                        society.
                      </div>
                    )}
                  </div>
                </div>

                {/* Member Details + Passcode */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={memberName}
                      onChange={(e) => setMemberName(e.target.value)}
                      placeholder="e.g., Rohan Verma"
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
                        ? `Enter ${selectedSociety.shortName} passcode (e.g. ${selectedSociety.passcode})`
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
            ) : (
              <form onSubmit={handleAdminSubmit} className="space-y-4">
                <div className="vault-subcard p-4 text-xs space-y-1.5">
                  <div className="font-semibold flex items-center gap-2 text-sm">
                    <Lock className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                    KSAC Administrator Privileges
                  </div>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    Admin accounts can <strong>add &amp; register new KIIT University societies</strong>,
                    manage society passcodes, and inspect handover readiness across all{' '}
                    {societies.length} societies.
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
