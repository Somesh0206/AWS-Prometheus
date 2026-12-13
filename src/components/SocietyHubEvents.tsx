import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Calendar,
  CheckCircle2,
  Copy,
  ExternalLink,
  Github,
  Globe,
  Instagram,
  Linkedin,
  MessageCircle,
  Plus,
  Share2,
  Sparkles,
  Users,
  Youtube,
} from 'lucide-react';
import {
  RecruitmentDrive,
  SocietyEvent,
  SocietyProfile,
  SocietySocials,
} from '../types/vault';
import { ModalDialog } from './ModalDialog';

interface SocietyHubEventsProps {
  society: SocietyProfile;
  onAddEvent: (event: SocietyEvent) => void;
  onAddRecruitment: (drive: RecruitmentDrive) => void;
  onUpdateSocials: (socials: SocietySocials) => void;
  onDiscussWithAlumni: (topic: string) => void;
  onNotify: (msg: string) => void;
}

const EVENT_TYPES: SocietyEvent['type'][] = [
  'Hackathon',
  'Competition',
  'Workshop',
  'Fest',
  'Summit',
  'Community Drive',
];

export const SocietyHubEvents: React.FC<SocietyHubEventsProps> = ({
  society,
  onAddEvent,
  onAddRecruitment,
  onUpdateSocials,
  onDiscussWithAlumni,
  onNotify,
}) => {
  const [eventFilter, setEventFilter] = useState<'all' | SocietyEvent['type']>('all');
  const [addEventOpen, setAddEventOpen] = useState(false);
  const [addDriveOpen, setAddDriveOpen] = useState(false);
  const [editSocialsOpen, setEditSocialsOpen] = useState(false);

  // New Event form
  const [evTitle, setEvTitle] = useState('');
  const [evDate, setEvDate] = useState('Feb 2026');
  const [evType, setEvType] = useState<SocietyEvent['type']>('Hackathon');
  const [evFootfall, setEvFootfall] = useState('500+ participants');
  const [evStatus, setEvStatus] = useState<SocietyEvent['status']>('Upcoming');
  const [evHighlights, setEvHighlights] = useState('');

  // New Recruitment Drive form
  const [recTitle, setRecTitle] = useState('');
  const [recCycle, setRecCycle] = useState('Aug – Sep 2026');
  const [recStatus, setRecStatus] = useState<RecruitmentDrive['status']>('Open');
  const [recRoles, setRecRoles] = useState('Web Dev, AI/ML, UI/UX, PR & Sponsorships');
  const [recRounds, setRecRounds] = useState(
    'Orientation, Take-Home Task Round, Technical & HR Interview'
  );
  const [recEligibility, setRecEligibility] = useState('1st & 2nd Year KIIT Students');
  const [recIntake, setRecIntake] = useState('35–45 inductees');
  const [recNotes, setRecNotes] = useState('');

  // Edit Socials form
  const [socInsta, setSocInsta] = useState(society.socials.instagram ?? '');
  const [socLinkedin, setSocLinkedin] = useState(society.socials.linkedin ?? '');
  const [socGithub, setSocGithub] = useState(society.socials.github ?? '');
  const [socYoutube, setSocYoutube] = useState(society.socials.youtube ?? '');
  const [socWeb, setSocWeb] = useState(society.socials.website ?? '');

  const filteredEvents = useMemo(() => {
    if (eventFilter === 'all') return society.events;
    return society.events.filter((e) => e.type === eventFilter);
  }, [society.events, eventFilter]);

  const socialCards = useMemo(() => {
    const items: {
      key: string;
      label: string;
      url: string;
      handle: string;
      icon: React.ReactNode;
    }[] = [];

    if (society.socials.instagram) {
      const handle =
        '@' + society.socials.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '');
      items.push({
        key: 'instagram',
        label: 'Instagram',
        url: society.socials.instagram,
        handle,
        icon: <Instagram className="w-4 h-4" style={{ color: '#E1306C' }} />,
      });
    }
    if (society.socials.linkedin) {
      const handle = society.socials.linkedin
        .replace(/^https?:\/\/(www\.)?linkedin\.com\/company\//, 'in/')
        .replace(/\/$/, '');
      items.push({
        key: 'linkedin',
        label: 'LinkedIn',
        url: society.socials.linkedin,
        handle,
        icon: <Linkedin className="w-4 h-4" style={{ color: '#0A66C2' }} />,
      });
    }
    if (society.socials.github) {
      const handle = society.socials.github
        .replace(/^https?:\/\/(www\.)?github\.com\//, 'github.com/')
        .replace(/\/$/, '');
      items.push({
        key: 'github',
        label: 'GitHub Org',
        url: society.socials.github,
        handle,
        icon: <Github className="w-4 h-4" />,
      });
    }
    if (society.socials.youtube) {
      const handle = society.socials.youtube
        .replace(/^https?:\/\/(www\.)?youtube\.com\//, 'yt/')
        .replace(/\/$/, '');
      items.push({
        key: 'youtube',
        label: 'YouTube',
        url: society.socials.youtube,
        handle,
        icon: <Youtube className="w-4 h-4" style={{ color: '#FF0000' }} />,
      });
    }
    if (society.socials.website) {
      const handle = society.socials.website
        .replace(/^https?:\/\/(www\.)?/, '')
        .replace(/\/$/, '');
      items.push({
        key: 'website',
        label: 'Official Portal',
        url: society.socials.website,
        handle,
        icon: <Globe className="w-4 h-4" style={{ color: 'var(--accent-cobalt)' }} />,
      });
    }
    return items;
  }, [society.socials]);

  const handleCopyLink = async (url: string, label: string) => {
    try {
      await navigator.clipboard.writeText(url);
      onNotify(`Copied ${society.shortName} ${label} link.`);
    } catch {
      onNotify('Clipboard access blocked.');
    }
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    onAddEvent({
      id: `${society.id}-ev-${Date.now()}`,
      title: evTitle.trim(),
      dateOrSeason: evDate.trim() || '2026',
      type: evType,
      footfall: evFootfall.trim() || '300+ attendees',
      status: evStatus,
      highlights:
        evHighlights.trim() ||
        `Event logged in ${society.name} institutional database.`,
    });
    setAddEventOpen(false);
    setEvTitle('');
    setEvHighlights('');
  };

  const handleCreateDrive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recTitle.trim()) return;
    onAddRecruitment({
      id: `${society.id}-rec-${Date.now()}`,
      title: recTitle.trim(),
      cycle: recCycle.trim() || 'Aug – Sep 2026',
      status: recStatus,
      roles: recRoles
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
      rounds: recRounds
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean),
      eligibility: recEligibility.trim() || 'KIIT University students',
      typicalIntake: recIntake.trim() || '30–40 inductees',
      notes: recNotes.trim() || 'Logged in society recruitment archive.',
    });
    setAddDriveOpen(false);
    setRecTitle('');
    setRecNotes('');
  };

  const handleSaveSocials = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSocials({
      instagram: socInsta.trim() || undefined,
      linkedin: socLinkedin.trim() || undefined,
      github: socGithub.trim() || undefined,
      youtube: socYoutube.trim() || undefined,
      website: socWeb.trim() || undefined,
    });
    setEditSocialsOpen(false);
  };

  return (
    <div className="space-y-6 animate-page-reveal">
      {/* Header Banner */}
      <section className="vault-card p-6 animate-stagger-1">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5 text-xs">
              <span className="ai-citation-pill px-3 py-1 text-[11px]">
                <Calendar className="w-3.5 h-3.5" />
                KIIT KSAC Society Database • {society.category}
              </span>
              <span style={{ color: 'var(--text-muted)' }}>
                Est. {society.established} • {society.memberCount}+ active members
              </span>
            </div>
            <h1 className="font-editorial text-3xl font-bold tracking-tight">
              {society.name} — Events, Recruitments &amp; Socials
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              {society.tagline}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAddDriveOpen(true)}
              className="vault-btn vault-btn-ghost px-3.5 py-2 text-xs"
            >
              <Briefcase className="w-3.5 h-3.5" />
              Log Recruitment Drive
            </button>
            <button
              type="button"
              onClick={() => setAddEventOpen(true)}
              className="vault-btn vault-btn-terracotta px-4 py-2 text-xs"
            >
              <Plus className="w-4 h-4" />
              Log Society Event
            </button>
          </div>
        </div>
      </section>

      {/* REGION 1: OFFICIAL SOCIETY SOCIAL MEDIA & CHANNELS */}
      <section className="vault-card p-6 space-y-4 animate-stagger-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-editorial text-xl font-semibold flex items-center gap-2">
              <Share2 className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
              Official Social Media &amp; Channels ({society.shortName})
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Verified public links for {society.name} — synced with your Shared Accounts transfer
              checklist.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSocInsta(society.socials.instagram ?? '');
              setSocLinkedin(society.socials.linkedin ?? '');
              setSocGithub(society.socials.github ?? '');
              setSocYoutube(society.socials.youtube ?? '');
              setSocWeb(society.socials.website ?? '');
              setEditSocialsOpen(true);
            }}
            className="vault-btn vault-btn-ghost px-3 py-1.5 text-xs"
          >
            Edit Social Links
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {socialCards.map((item) => (
            <div
              key={item.key}
              className="vault-subcard p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-semibold text-xs">
                  {item.icon}
                  {item.label}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyLink(item.url, item.label)}
                  title={`Copy ${item.label} URL`}
                  className="p-1 rounded-md hover:opacity-75 cursor-pointer"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="font-mono-tech text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
                {item.handle}
              </div>
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold inline-flex items-center gap-1 hover:underline"
                style={{ color: 'var(--accent-primary)' }}
              >
                Open {item.label} <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* REGION 2: FLAGSHIP EVENTS & WORKSHOPS DATABASE */}
      <section className="vault-card p-6 space-y-4 animate-stagger-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-xl font-semibold">
              Flagship Events, Hackathons &amp; Workshops ({filteredEvents.length})
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Verified event history for {society.name} under KIIT University KSAC.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setEventFilter('all')}
              className="px-3 py-1 rounded-full text-xs font-medium border cursor-pointer"
              style={{
                backgroundColor:
                  eventFilter === 'all' ? 'var(--espresso)' : 'var(--bg-warm-card)',
                color:
                  eventFilter === 'all' ? 'var(--bg-surface)' : 'var(--text-secondary)',
                borderColor:
                  eventFilter === 'all' ? 'var(--espresso)' : 'var(--border-subtle)',
              }}
            >
              All
            </button>
            {EVENT_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setEventFilter(t)}
                className="px-3 py-1 rounded-full text-xs font-medium border cursor-pointer"
                style={{
                  backgroundColor:
                    eventFilter === t ? 'var(--espresso)' : 'var(--bg-warm-card)',
                  color:
                    eventFilter === t ? 'var(--bg-surface)' : 'var(--text-secondary)',
                  borderColor:
                    eventFilter === t ? 'var(--espresso)' : 'var(--border-subtle)',
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEvents.map((ev) => (
            <article
              key={ev.id}
              className="vault-subcard p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="ai-citation-pill text-[10px] px-2.5 py-0.5">
                    {ev.type.toUpperCase()} • {ev.status.toUpperCase()}
                  </span>
                  <span className="font-mono-tech text-[11px]" style={{ color: 'var(--text-muted)' }}>
                    {ev.dateOrSeason}
                  </span>
                </div>

                <h3 className="font-editorial text-lg font-bold leading-snug">{ev.title}</h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {ev.highlights}
                </p>
              </div>

              <div
                className="pt-2.5 border-t flex items-center justify-between gap-2 text-xs"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Users className="w-3.5 h-3.5" style={{ color: 'var(--accent-emerald)' }} />
                  {ev.footfall}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onDiscussWithAlumni(
                      `Hey Alumni! We're planning "${ev.title}" (${ev.dateOrSeason}) for ${society.name}. Any vendor tips, sponsorship lessons, or pitfalls we should watch out for?`
                    )
                  }
                  className="text-xs font-semibold inline-flex items-center gap-1 cursor-pointer hover:underline"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Ask Alumni in Chat
                </button>
              </div>
            </article>
          ))}
          {filteredEvents.length === 0 && (
            <div className="col-span-2 py-8 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
              No {eventFilter} events logged yet for {society.shortName}. Click “Log Society Event”
              to add one.
            </div>
          )}
        </div>
      </section>

      {/* REGION 3: RECRUITMENT & INDUCTION DRIVES DATABASE */}
      <section className="vault-card p-6 space-y-4 animate-stagger-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-editorial text-xl font-semibold flex items-center gap-2">
              <Briefcase className="w-5 h-5" style={{ color: 'var(--accent-secondary)' }} />
              Recruitment &amp; Induction Drives ({society.recruitmentDrives.length})
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Annual KSAC induction pipelines, task rounds, eligibility &amp; senior hiring notes.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {society.recruitmentDrives.map((drive) => (
            <div key={drive.id} className="vault-subcard p-5 space-y-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span
                      className="font-mono-tech text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase"
                      style={{
                        backgroundColor:
                          drive.status === 'Open'
                            ? 'var(--accent-emerald-soft)'
                            : 'var(--accent-tint)',
                        color:
                          drive.status === 'Open'
                            ? 'var(--accent-emerald)'
                            : 'var(--accent-amber-ink)',
                      }}
                    >
                      {drive.status}
                    </span>
                    <span className="font-mono-tech text-xs" style={{ color: 'var(--text-muted)' }}>
                      Cycle: {drive.cycle} • Intake: {drive.typicalIntake}
                    </span>
                  </div>
                  <h3 className="font-editorial text-lg font-bold">{drive.title}</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    Eligibility: <strong>{drive.eligibility}</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onDiscussWithAlumni(
                      `Hi Alumni! For "${drive.title}", what made the Task Round and Personal Interview most effective when you ran recruitments?`
                    )
                  }
                  className="vault-btn vault-btn-ghost px-3 py-1.5 text-xs shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Discuss Drive with Alumni
                </button>
              </div>

              {/* Roles & Selection Pipeline */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="font-semibold uppercase tracking-wide text-[10.5px] mb-1.5" style={{ color: 'var(--text-muted)' }}>
                    Domains / Roles Recruited
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {drive.roles.map((role, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-full border font-medium"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-subtle)',
                        }}
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="font-semibold uppercase tracking-wide text-[10.5px] mb-1.5" style={{ color: 'var(--text-muted)' }}>
                    Selection Pipeline
                  </div>
                  <ol className="space-y-1">
                    {drive.rounds.map((rd, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckCircle2
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: 'var(--accent-emerald)' }}
                        />
                        <span>
                          <strong>Round {idx + 1}:</strong> {rd}
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="ai-provenance-box px-3.5 py-2.5 text-xs leading-relaxed">
                <strong className="font-mono-tech text-[10px] mr-1.5">
                  <Sparkles className="w-3 h-3 inline mr-1" />
                  SENIOR RECRUITMENT TIP:
                </strong>
                <span style={{ color: 'var(--text-primary)' }}>{drive.notes}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ADD EVENT MODAL */}
      <ModalDialog
        open={addEventOpen}
        onClose={() => setAddEventOpen(false)}
        title={`Log Event for ${society.name}`}
        subtitle="Saves directly into this society's institutional events database"
      >
        <form onSubmit={handleCreateEvent} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium mb-1">Event Name *</label>
            <input
              type="text"
              required
              value={evTitle}
              onChange={(e) => setEvTitle(e.target.value)}
              placeholder="e.g., KodeSphere 2026 — National AI Hackathon"
              className="vault-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Type</label>
              <select
                value={evType}
                onChange={(e) => setEvType(e.target.value as SocietyEvent['type'])}
                className="vault-input w-full px-3 py-2 text-sm"
              >
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Date / Season</label>
              <input
                type="text"
                value={evDate}
                onChange={(e) => setEvDate(e.target.value)}
                className="vault-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Status</label>
              <select
                value={evStatus}
                onChange={(e) => setEvStatus(e.target.value as SocietyEvent['status'])}
                className="vault-input w-full px-3 py-2 text-sm"
              >
                <option value="Upcoming">Upcoming</option>
                <option value="Annual Flagship">Annual Flagship</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Expected / Actual Footfall</label>
            <input
              type="text"
              value={evFootfall}
              onChange={(e) => setEvFootfall(e.target.value)}
              className="vault-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Highlights &amp; Outcomes</label>
            <textarea
              rows={3}
              value={evHighlights}
              onChange={(e) => setEvHighlights(e.target.value)}
              placeholder="Tracks, sponsors, prizes, or key takeaways..."
              className="vault-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddEventOpen(false)}
              className="vault-btn vault-btn-ghost px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="vault-btn vault-btn-terracotta px-4 py-2 text-xs">
              Save Event
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* ADD RECRUITMENT DRIVE MODAL */}
      <ModalDialog
        open={addDriveOpen}
        onClose={() => setAddDriveOpen(false)}
        title={`Log Recruitment Drive for ${society.name}`}
        subtitle="Document induction rounds, roles, and tips for future coordinators"
      >
        <form onSubmit={handleCreateDrive} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium mb-1">Drive Title *</label>
            <input
              type="text"
              required
              value={recTitle}
              onChange={(e) => setRecTitle(e.target.value)}
              placeholder="e.g., Spring Lateral Induction Drive 2026"
              className="vault-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Cycle</label>
              <input
                type="text"
                value={recCycle}
                onChange={(e) => setRecCycle(e.target.value)}
                className="vault-input w-full px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Status</label>
              <select
                value={recStatus}
                onChange={(e) => setRecStatus(e.target.value as RecruitmentDrive['status'])}
                className="vault-input w-full px-3 py-2 text-sm"
              >
                <option value="Open">Open</option>
                <option value="Annual (Aug–Sep)">Annual (Aug–Sep)</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Typical Intake</label>
              <input
                type="text"
                value={recIntake}
                onChange={(e) => setRecIntake(e.target.value)}
                className="vault-input w-full px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Roles (comma-separated)</label>
            <input
              type="text"
              value={recRoles}
              onChange={(e) => setRecRoles(e.target.value)}
              className="vault-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">
              Selection Rounds (comma-separated)
            </label>
            <input
              type="text"
              value={recRounds}
              onChange={(e) => setRecRounds(e.target.value)}
              className="vault-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Eligibility</label>
            <input
              type="text"
              value={recEligibility}
              onChange={(e) => setRecEligibility(e.target.value)}
              className="vault-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Hiring Notes for Juniors</label>
            <textarea
              rows={2}
              value={recNotes}
              onChange={(e) => setRecNotes(e.target.value)}
              className="vault-input w-full px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddDriveOpen(false)}
              className="vault-btn vault-btn-ghost px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="vault-btn vault-btn-terracotta px-4 py-2 text-xs">
              Save Drive
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* EDIT OFFICIAL SOCIAL MEDIA LINKS MODAL */}
      <ModalDialog
        open={editSocialsOpen}
        onClose={() => setEditSocialsOpen(false)}
        title={`Official Social Links — ${society.name}`}
        subtitle="Update verified Instagram, LinkedIn, GitHub, YouTube & Website URLs"
      >
        <form onSubmit={handleSaveSocials} className="space-y-3 text-sm">
          <div>
            <label className="block text-xs font-medium mb-1">Instagram URL</label>
            <input
              type="url"
              value={socInsta}
              onChange={(e) => setSocInsta(e.target.value)}
              placeholder="https://instagram.com/..."
              className="vault-input w-full px-3 py-2 text-xs font-mono-tech"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">LinkedIn URL</label>
            <input
              type="url"
              value={socLinkedin}
              onChange={(e) => setSocLinkedin(e.target.value)}
              placeholder="https://linkedin.com/company/..."
              className="vault-input w-full px-3 py-2 text-xs font-mono-tech"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">GitHub Org URL</label>
            <input
              type="url"
              value={socGithub}
              onChange={(e) => setSocGithub(e.target.value)}
              placeholder="https://github.com/..."
              className="vault-input w-full px-3 py-2 text-xs font-mono-tech"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">YouTube URL</label>
            <input
              type="url"
              value={socYoutube}
              onChange={(e) => setSocYoutube(e.target.value)}
              placeholder="https://youtube.com/@..."
              className="vault-input w-full px-3 py-2 text-xs font-mono-tech"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Official Website</label>
            <input
              type="url"
              value={socWeb}
              onChange={(e) => setSocWeb(e.target.value)}
              placeholder="https://..."
              className="vault-input w-full px-3 py-2 text-xs font-mono-tech"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditSocialsOpen(false)}
              className="vault-btn vault-btn-ghost px-4 py-2 text-xs"
            >
              Cancel
            </button>
            <button type="submit" className="vault-btn vault-btn-terracotta px-4 py-2 text-xs">
              Save Social Handles
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
};
