import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookmarkCheck,
  BookmarkPlus,
  Hash,
  MessageSquareHeart,
  Send,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { buildSocietyAlumniMentors } from '../data/kiitSocieties';
import {
  AlumniChatMessage,
  AlumniMentor,
  AuthSession,
  SocietyProfile,
} from '../types/vault';

interface AlumniConnectChatProps {
  society: SocietyProfile;
  session: AuthSession;
  messages: AlumniChatMessage[];
  pendingTopic: string | null;
  onConsumePendingTopic: () => void;
  onSendMessage: (msg: AlumniChatMessage) => void;
  onPinToVault: (msg: AlumniChatMessage) => void;
  onSwitchToAlumniLogin: () => void;
}

const CHANNELS = [
  { id: 'general', label: 'general-mentorship', desc: 'Open Q&A between current leads & alumni' },
  { id: 'recruitment', label: 'recruitment-prep', desc: 'Induction tasks, rubrics & interview panels' },
  { id: 'events', label: 'events-and-sponsors', desc: 'Fest budgets, vendors & sponsor intros' },
];

export const AlumniConnectChat: React.FC<AlumniConnectChatProps> = ({
  society,
  session,
  messages,
  pendingTopic,
  onConsumePendingTopic,
  onSendMessage,
  onPinToVault,
  onSwitchToAlumniLogin,
}) => {
  const [activeChannelId, setActiveChannelId] = useState<string>('general');
  const [draft, setDraft] = useState<string>('');
  const [autoReplyDemo, setAutoReplyDemo] = useState<boolean>(true);
  const [typingMentor, setTypingMentor] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  const mentors = useMemo(() => buildSocietyAlumniMentors(society), [society]);

  const activeMentor: AlumniMentor | undefined = mentors.find(
    (m) => `dm-${m.id}` === activeChannelId
  );
  const activeGroupChannel = CHANNELS.find((c) => c.id === activeChannelId);

  const channelMessages = useMemo(
    () => messages.filter((m) => m.channelId === activeChannelId),
    [messages, activeChannelId]
  );

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channelMessages.length, typingMentor]);

  useEffect(() => {
    if (pendingTopic) {
      setActiveChannelId('general');
      setDraft(pendingTopic);
      onConsumePendingTopic();
    }
  }, [pendingTopic, onConsumePendingTopic]);

  const craftAlumniReply = (userText: string, mentor: AlumniMentor): string => {
    const lower = userText.toLowerCase();
    const topEvent = society.events[0]?.title ?? `${society.shortName} flagship event`;
    const topDrive = society.recruitmentDrives[0];

    if (lower.includes('recruit') || lower.includes('induction') || lower.includes('task') || lower.includes('interview')) {
      return `Great question! When I helped run ${
        topDrive?.title ?? `${society.shortName} recruitments`
      }, keeping the take-home task scoped to a 5-day weekend window and scoring on a 3-point rubric worked wonders. Also publish a 1-page sample portfolio so freshers don't get intimidated!`;
    }

    if (lower.includes('sponsor') || lower.includes('pitch') || lower.includes('budget') || lower.includes('money')) {
      return `For ${topEvent}, don't pitch passive stage banners—pitch a recruiting + workshop bundle! I can warm-intro you to our engineering hiring contacts at ${mentor.company} once your 2026 impact deck is ready.`;
    }

    if (lower.includes('vendor') || lower.includes('sound') || lower.includes('stage') || lower.includes('ksac')) {
      return `Lock KSAC auditorium slots & electrical 3-phase splits at least 3 weeks early, and book SoundCraft Pro with the KIIT alumni reference so you get a backup console included.`;
    }

    return `Happy to help with ${society.shortName}! From my time as ${mentor.formerRole} (${mentor.batch}), the biggest unlock for ${topEvent} was documenting vendor contacts and task rubrics early. Drop your draft doc here and I'll review it after work at ${mentor.company}.`;
  };

  const handleSend = (override?: string) => {
    const text = (override ?? draft).trim();
    if (!text) return;

    const senderRole: AlumniChatMessage['senderRole'] =
      session.mode === 'alumni'
        ? 'alumni'
        : session.mode === 'admin'
        ? 'admin'
        : 'member';

    const senderBadge =
      session.mode === 'alumni'
        ? `ALUMNI • ${session.graduationBatch ?? 'BATCH 2024'} • ${
            session.alumniCompany ?? society.shortName
          }`
        : session.mode === 'admin'
        ? 'KSAC SUPER ADMIN'
        : `${session.userTitle.split('/')[0].trim().toUpperCase()} • ${society.shortName}`;

    const newMsg: AlumniChatMessage = {
      id: `chat-${Date.now()}`,
      channelId: activeChannelId,
      senderName: session.userName,
      senderRole,
      senderBadge,
      text,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    onSendMessage(newMsg);
    setDraft('');

    // If a current society member is messaging & demo auto-reply is enabled, simulate an online alumni response
    if (session.mode !== 'alumni' && autoReplyDemo) {
      const responder = activeMentor ?? mentors[0];
      setTypingMentor(responder.name);
      window.setTimeout(() => {
        setTypingMentor(null);
        onSendMessage({
          id: `chat-reply-${Date.now()}`,
          channelId: activeChannelId,
          senderName: responder.name,
          senderRole: 'alumni',
          senderBadge: `ALUMNI • ${responder.batch} • ${responder.currentRole} @ ${responder.company}`,
          text: craftAlumniReply(text, responder),
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        });
      }, 950);
    }
  };

  const quickPrompts =
    session.mode === 'alumni'
      ? [
          `Happy to review ${society.shortName} resumes & host a mock interview session this weekend!`,
          `For ${society.events[0]?.title ?? 'the flagship event'}, reach out to our ${
            session.alumniCompany ?? 'team'
          } DevRel lead for sponsorship support.`,
          `Pro tip for upcoming recruitments: keep the task round focused on practical problem-solving rather than boilerplate.`,
        ]
      : [
          `Can any ${society.shortName} alumni share tips for our upcoming recruitment task round?`,
          `We're pitching sponsors for ${
            society.events[0]?.title ?? `${society.shortName} Fest`
          } — any warm intros or deck advice?`,
          `Which sound/print vendors and KSAC approval timelines should we lock first?`,
        ];

  return (
    <div className="space-y-6 animate-page-reveal">
      {/* Header Banner */}
      <section className="vault-card p-6 animate-stagger-1">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5 text-xs">
              <span className="ai-citation-pill px-3 py-1 text-[11px]">
                <Award className="w-3.5 h-3.5" />
                {session.mode === 'alumni'
                  ? `Signed In as Verified ${society.shortName} Alumni (${session.graduationBatch})`
                  : `${society.name} ↔ Verified Alumni Mentorship`}
              </span>
              <span style={{ color: 'var(--text-muted)' }}>
                {mentors.filter((m) => m.status === 'online').length} alumni online now
              </span>
            </div>
            <h1 className="font-editorial text-3xl font-bold tracking-tight">
              Alumni Connect Chat
            </h1>
            <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
              Direct real-time chat between current <strong>{society.name}</strong> leads and
              graduated alumni. Pin any helpful alumni reply directly into your Living Playbook!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {session.mode !== 'alumni' && (
              <>
                <button
                  type="button"
                  onClick={() => setAutoReplyDemo((v) => !v)}
                  className="vault-btn vault-btn-ghost px-3 py-2 text-xs"
                >
                  <Sparkles
                    className="w-3.5 h-3.5"
                    style={{
                      color: autoReplyDemo
                        ? 'var(--accent-secondary)'
                        : 'var(--text-muted)',
                    }}
                  />
                  {autoReplyDemo ? 'Demo Auto-Reply: On' : 'Demo Auto-Reply: Off'}
                </button>
                <button
                  type="button"
                  onClick={onSwitchToAlumniLogin}
                  className="vault-btn vault-btn-ink px-3.5 py-2 text-xs"
                >
                  <Award className="w-3.5 h-3.5" />
                  Login as Alumni
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Main Split Chat Desk */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left Sidebar: Channels + Verified Alumni Mentors */}
        <aside className="xl:col-span-4 vault-card p-5 space-y-5 animate-stagger-2">
          {session.mode === 'alumni' && (
            <div className="ai-provenance-box p-3.5 text-xs space-y-1">
              <div className="font-semibold flex items-center gap-1.5">
                <UserCheck className="w-4 h-4" />
                Your Live Alumni Profile
              </div>
              <div className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>
                {session.userName}
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>
                {session.graduationBatch} • {session.alumniCompany}
              </div>
            </div>
          )}

          {/* Group Channels */}
          <div>
            <div
              className="text-[11px] font-semibold uppercase tracking-wide mb-2"
              style={{ color: 'var(--text-muted)' }}
            >
              {society.shortName} Channels
            </div>
            <div className="space-y-1">
              {CHANNELS.map((ch) => {
                const active = activeChannelId === ch.id;
                const count = messages.filter((m) => m.channelId === ch.id).length;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => setActiveChannelId(ch.id)}
                    className="w-full text-left px-3 py-2.5 rounded-xl flex items-center justify-between gap-2 text-xs font-semibold transition-all cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--espresso)' : 'var(--bg-warm-card)',
                      color: active ? 'var(--bg-surface)' : 'var(--text-primary)',
                    }}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <Hash className="w-3.5 h-3.5 shrink-0" />
                      {ch.label}
                    </span>
                    <span
                      className="font-mono-tech text-[10px] px-1.5 py-0.5 rounded-full"
                      style={{
                        backgroundColor: active
                          ? 'var(--accent-primary)'
                          : 'var(--bg-surface)',
                        color: active ? '#ffffff' : 'var(--text-muted)',
                      }}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Direct Message Verified Alumni Mentors */}
          <div>
            <div
              className="text-[11px] font-semibold uppercase tracking-wide mb-2"
              style={{ color: 'var(--text-muted)' }}
            >
              Verified {society.shortName} Alumni ({mentors.length})
            </div>
            <div className="space-y-2">
              {mentors.map((mentor) => {
                const dmId = `dm-${mentor.id}`;
                const active = activeChannelId === dmId;
                return (
                  <button
                    key={mentor.id}
                    type="button"
                    onClick={() => setActiveChannelId(dmId)}
                    className="w-full text-left p-3 rounded-xl border transition-all cursor-pointer space-y-1.5"
                    style={{
                      backgroundColor: active ? 'var(--espresso)' : 'var(--bg-warm-card)',
                      color: active ? 'var(--bg-surface)' : 'var(--text-primary)',
                      borderColor: active ? 'var(--espresso)' : 'var(--border-subtle)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-xs flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{
                            backgroundColor:
                              mentor.status === 'online'
                                ? 'var(--accent-emerald)'
                                : 'var(--accent-secondary)',
                          }}
                        />
                        {mentor.name}
                      </span>
                      <span
                        className="font-mono-tech text-[10px]"
                        style={{
                          color: active ? 'var(--bg-surface)' : 'var(--accent-amber-ink)',
                          opacity: active ? 0.85 : 1,
                        }}
                      >
                        {mentor.batch}
                      </span>
                    </div>
                    <div
                      className="text-[11px]"
                      style={{
                        color: active ? 'var(--bg-surface)' : 'var(--text-secondary)',
                        opacity: active ? 0.8 : 1,
                      }}
                    >
                      {mentor.currentRole} @ {mentor.company}
                    </div>
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {mentor.expertise.slice(0, 2).map((tag, i) => (
                        <span
                          key={i}
                          className="text-[9.5px] px-2 py-0.5 rounded-full"
                          style={{
                            backgroundColor: active
                              ? 'rgba(245, 158, 11, 0.25)'
                              : 'var(--bg-surface)',
                            color: active ? 'var(--bg-surface)' : 'var(--text-muted)',
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Panel: Live Conversation Thread */}
        <section className="xl:col-span-8 vault-card flex flex-col overflow-hidden min-h-[540px] animate-stagger-3">
          {/* Active Channel Header */}
          <div
            className="px-5 py-3.5 border-b flex flex-wrap items-center justify-between gap-2"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-warm-card)',
            }}
          >
            <div>
              <div className="font-semibold text-sm flex items-center gap-1.5">
                {activeMentor ? (
                  <>
                    <MessageSquareHeart
                      className="w-4 h-4"
                      style={{ color: 'var(--accent-primary)' }}
                    />
                    Direct Chat with {activeMentor.name}
                  </>
                ) : (
                  <>
                    <Hash className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                    {activeGroupChannel?.label}
                  </>
                )}
              </div>
              <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {activeMentor
                  ? `${activeMentor.formerRole} • ${activeMentor.currentRole} @ ${activeMentor.company} (${activeMentor.batch})`
                  : activeGroupChannel?.desc}
              </div>
            </div>

            <span className="font-mono-tech text-[11px]" style={{ color: 'var(--text-muted)' }}>
              {channelMessages.length} message{channelMessages.length === 1 ? '' : 's'}
            </span>
          </div>

          {/* Message Feed */}
          <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[400px]">
            {channelMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 px-6">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                  style={{
                    backgroundColor: 'var(--accent-tint)',
                    color: 'var(--accent-amber-ink)',
                  }}
                >
                  <MessageSquareHeart className="w-6 h-6" />
                </div>
                <h3 className="font-editorial text-lg font-semibold">
                  Start the conversation with {activeMentor ? activeMentor.name : `${society.shortName} Alumni`}
                </h3>
                <p className="text-xs mt-1 max-w-md" style={{ color: 'var(--text-secondary)' }}>
                  Messages persist in {society.name}’s workspace — current members and logged-in
                  alumni share this exact live thread.
                </p>
              </div>
            ) : (
              channelMessages.map((msg) => {
                const isOwn = msg.senderName === session.userName;
                const isAlumniMsg = msg.senderRole === 'alumni';

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      isOwn ? 'items-end' : 'items-start'
                    } animate-extract-pop`}
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs font-semibold">{msg.senderName}</span>
                      <span
                        className={
                          isAlumniMsg
                            ? 'ai-citation-pill text-[9.5px] px-2 py-0.5'
                            : 'font-mono-tech text-[9.5px] px-2 py-0.5 rounded-full'
                        }
                        style={
                          isAlumniMsg
                            ? undefined
                            : {
                                backgroundColor: 'var(--bg-subtle)',
                                color: 'var(--text-secondary)',
                              }
                        }
                      >
                        {msg.senderBadge}
                      </span>
                      <span className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                        {msg.timestamp}
                      </span>
                    </div>

                    <div
                      className="max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed border"
                      style={
                        isOwn
                          ? {
                              backgroundColor: 'var(--espresso)',
                              color: 'var(--bg-surface)',
                              borderColor: 'var(--espresso)',
                            }
                          : isAlumniMsg
                          ? {
                              backgroundColor: 'var(--bg-warm-card)',
                              color: 'var(--text-primary)',
                              borderColor: 'rgba(245, 158, 11, 0.4)',
                            }
                          : {
                              backgroundColor: 'var(--bg-surface)',
                              color: 'var(--text-primary)',
                              borderColor: 'var(--border-subtle)',
                            }
                      }
                    >
                      <p>{msg.text}</p>

                      {isAlumniMsg && (
                        <div className="mt-2 pt-2 border-t flex justify-end" style={{ borderColor: 'var(--border-subtle)' }}>
                          <button
                            type="button"
                            disabled={msg.pinnedToVault}
                            onClick={() => onPinToVault(msg)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold cursor-pointer hover:underline disabled:opacity-65"
                            style={{
                              color: msg.pinnedToVault
                                ? 'var(--accent-emerald)'
                                : isOwn
                                ? '#FCD34D'
                                : 'var(--accent-amber-ink)',
                            }}
                          >
                            {msg.pinnedToVault ? (
                              <>
                                <BookmarkCheck className="w-3.5 h-3.5" />
                                Pinned to Playbook Vault
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="w-3.5 h-3.5" />
                                Pin Advice to Handover Vault
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {typingMentor && (
              <div className="ai-provenance-box animate-amber-shimmer inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                {typingMentor} (Alumni) is typing a reply…
              </div>
            )}
            <div ref={endRef} />
          </div>

          {/* Quick Starters */}
          <div
            className="px-4 py-2.5 border-t flex flex-wrap gap-1.5"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-warm-card)',
            }}
          >
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(qp)}
                className="text-left text-[11px] px-3 py-1.5 rounded-full border cursor-pointer transition-colors hover:opacity-85"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              >
                “{qp.length > 72 ? `${qp.slice(0, 72)}…` : qp}”
              </button>
            ))}
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3.5 border-t flex items-center gap-2"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                session.mode === 'alumni'
                  ? `Share advice with current ${society.shortName} members...`
                  : `Message ${activeMentor ? activeMentor.name : `${society.shortName} alumni`}...`
              }
              className="vault-input flex-1 px-4 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              className="vault-btn vault-btn-terracotta px-5 py-2.5 text-sm"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
