import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Volume2,
  VolumeX,
  Wrench,
  BookOpen,
} from 'lucide-react';
import { DossierVendor, HandoverDossier } from '../types/vault';

interface RoleScript {
  id: string;
  roleTitle: string;
  badge: string;
  questions: {
    prompt: string;
    extractTarget: 'vendor' | 'pitfall' | 'secret' | 'wisdom' | 'checklist';
    quickChips: string[];
  }[];
}

const ROLE_SCRIPTS: RoleScript[] = [
  {
    id: 'fest-head',
    roleTitle: 'Fest Head & Sponsorship Lead',
    badge: 'EVENTS & SPONSORSHIP',
    questions: [
      {
        prompt:
          'Welcome! Before you graduate, let’s capture your ungoogleable tribal knowledge. First: Who was the most reliable vendor for stage/sound/printing, and who should incoming juniors blacklist?',
        extractTarget: 'vendor',
        quickChips: [
          'SoundCraft Pro (Rohan Kulkarni, +91 98204-55192) is rock-solid with a 15% alumni discount. Blacklist Apex Audio—they blew our mixer right before the keynote.',
          'PrintForge (orders@printforge.co) handles same-day standee reprints if sent before 11 AM. Avoid FastBanner—colors bled on stage.',
        ],
      },
      {
        prompt:
          'Got it—vendor intelligence logged. Second: Why did a past sponsorship tier or outreach strategy fail, and what exact pitch closed deals this year?',
        extractTarget: 'pitfall',
        quickChips: [
          'Banner-only ₹50k tiers failed completely. Tech CTOs signed ₹80k–₹1.2L packages once we bundled a Top-40 Hackathon GitHub resume shortlist and 45-min workshop booth.',
          'We almost lost ₹80k from DevForge because we forgot their LinkedIn recap tag after the fest. Always ship a 48-hour post-fest SLA deck.',
        ],
      },
      {
        prompt:
          'Crucial lesson captured. Third: Where are your Sponsor CRM sheets, Canva pitch decks, payment dashboards, or personal-email-owned accounts stored right now?',
        extractTarget: 'secret',
        quickChips: [
          'The Sponsor CRM Google Drive is still under my personal email (kabir.festlead@gmail.com) and our Canva Pro brand kit expires when my student email ends in July.',
          'Razorpay Fest dashboard is linked to the Treasurer phone OTP and our Mailchimp API key is inside the rough handoff doc.',
        ],
      },
      {
        prompt:
          'Flagged for the automated Credential Rotation Checklist! Fourth: What is one sneaky campus logistics hack or approval bottleneck juniors always hit too late?',
        extractTarget: 'wisdom',
        quickChips: [
          'Auditorium Phase B trips if stage LEDs and AC run together—call Electrical Officer Mr. Tiwari 24h before fest for a dedicated 3-phase split.',
          'Dean signature for overnight hackathon lab access takes 10 working days—submit the form in Week 2 of semester, not the week before.',
        ],
      },
      {
        prompt:
          'Final question to complete your dossier: What are the top 2 things the incoming lead MUST do in their first 30 days?',
        extractTarget: 'checklist',
        quickChips: [
          'Migrate Sponsor CRM Drive to council@prometheusclub.org and send save-the-date emails to all 6 warm 2025 sponsors before January budgets lock.',
          'Book SoundCraft Pro 6 weeks early and set up the automated 48-hour sponsor deliverable tracker.',
        ],
      },
    ],
  },
  {
    id: 'tech-lead',
    roleTitle: 'Tech & Cloud Infrastructure Lead',
    badge: 'INFRA & CODE',
    questions: [
      {
        prompt:
          'Thanks for starting your Tech Lead exit interview. First: Where are all production API keys, cloud consoles, and domain registrars stored right now?',
        extractTarget: 'secret',
        quickChips: [
          'Production secrets are in Doppler `prometheus-prod`, but GitHub Org `prometheus-campus` only has me as Owner and Namecheap DNS is still on my personal gmail (dev.lead99@gmail.com).',
          'Vercel Team and Supabase Org are active, plus an old AWS IAM key AKIA... still sits in the 2024 repo README that must be revoked.',
        ],
      },
      {
        prompt:
          'Logged for Credential Rotation! Second: What broke in production during your tenure (outages, billing spikes, deployment bugs) and why?',
        extractTarget: 'pitfall',
        quickChips: [
          'Running QR registration on unpooled AWS RDS crashed at 1,400 concurrent logins and billed ₹19,400 to my personal credit card. Switching to Vercel Edge + Supabase Pooler cut cost to ₹0.',
          'Our Discord verification bot leaked rate limits during fest week because we forgot Cloudflare WAF rules on /api/register.',
        ],
      },
      {
        prompt:
          'Linked to Post-Mortem history! Third: Which free student cloud credits, SaaS grants, or dev vendors should juniors renew every year?',
        extractTarget: 'vendor',
        quickChips: [
          'GitHub Campus Program (education.github.com) gives free Copilot + cloud vouchers if you apply in August with Faculty Advisor letterhead.',
          'Cloudflare Free + Supabase Pro student grant covers 2,500+ concurrent fest users without touching AWS billing.',
        ],
      },
      {
        prompt:
          'Fourth: What undocumented codebase quirk, CI/CD gotcha, or load-testing rule will save juniors 20 hours of debugging?',
        extractTarget: 'wisdom',
        quickChips: [
          'Always run `k6 run loadtest.js` simulating 2,500 users 48h before ticket drop and enable Cloudflare Under-Attack mode 2 hours before launch.',
          'Never force-push main on `fest-portal` during event week—the QR scanner PWA caches service workers aggressively.',
        ],
      },
      {
        prompt:
          'Final question: What are the top 2 technical handover steps the incoming Tech Lead must finish in their first 30 days?',
        extractTarget: 'checklist',
        quickChips: [
          'Transfer GitHub Org Owner & Vercel Team Owner with 2FA enabled, and delete legacy AWS IAM keys.',
          'Update Namecheap auto-renew card before March 14 and run a full staging deploy dry-run.',
        ],
      },
    ],
  },
  {
    id: 'design-lead',
    roleTitle: 'Design & Media Director',
    badge: 'BRAND & SOCIAL',
    questions: [
      {
        prompt:
          'Let’s preserve the club’s creative engine! First: Where are the Figma master files, Canva Pro Brand Kits, and Instagram/LinkedIn 2FA backups?',
        extractTarget: 'secret',
        quickChips: [
          'Instagram @prometheus.techclub 2FA is still on my phone authenticator and Canva Pro is tied to rhea.design@student.edu which expires in July.',
          'Master Figma components are in the Education team, and RAW aftermovie footage sits on the 2TB club SSD in Lab 304.',
        ],
      },
      {
        prompt:
          'Access transfer flagged! Second: Which campus photographers, printers, or merch vendors actually deliver on time?',
        extractTarget: 'vendor',
        quickChips: [
          'LensCraft Campus Collective (lenscraft.campus@gmail.com) delivers 40 edited sponsor photos within 12 hours of closing ceremony.',
          'PrintForge (Meera Joshi, +91 97650-22814) prints crisp stage banners—just export sponsor logos as pure white monochrome SVGs.',
        ],
      },
      {
        prompt:
          'Third: What marketing campaign or design format flopped last year, and what actually drove registrations?',
        extractTarget: 'pitfall',
        quickChips: [
          'Static poster carousels barely got 4k reach. 20-second behind-the-scenes builder reels got 3.4x more saves and pushed reach to 47k.',
          'Printing dark PNG sponsor logos on matte vinyl made them unreadable on stage photos—sponsors complained during settlement.',
        ],
      },
      {
        prompt:
          'Fourth: Share one unspoken creative rule or turnaround hack for fest week.',
        extractTarget: 'wisdom',
        quickChips: [
          'Pre-build 10 modular winner-announcement templates in Figma 3 days before fest so results post within 15 minutes of judging.',
          'Collect high-res vector logos from sponsors on the day they sign the MoU, not 48 hours before printing.',
        ],
      },
      {
        prompt:
          'Final check: What must the incoming Design Lead complete in their first 30 days?',
        extractTarget: 'checklist',
        quickChips: [
          'Move Instagram 2FA to shared club password vault and promote incoming lead to Canva & Figma Team Admin.',
          'Archive all 2025 RAW photos onto the club Google Shared Drive and update the sponsor media kit.',
        ],
      },
    ],
  },
];

interface ExitInterviewStudioProps {
  dossiers: HandoverDossier[];
  onPublishDossier: (dossier: HandoverDossier) => void;
  onNotify: (msg: string) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const ExitInterviewStudio: React.FC<ExitInterviewStudioProps> = ({
  dossiers,
  onPublishDossier,
  onNotify,
}) => {
  const [selectedRoleId, setSelectedRoleId] = useState<string>('fest-head');
  const [leadName, setLeadName] = useState<string>('Rohan Verma');
  const [tenure, setTenure] = useState<string>('2025–2026');
  const [sessionActive, setSessionActive] = useState<boolean>(false);
  const [timerPaused, setTimerPaused] = useState<boolean>(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(600);
  const [questionIndex, setQuestionIndex] = useState<number>(0);
  const [inputText, setInputText] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [ttsEnabled, setTtsEnabled] = useState<boolean>(false);
  const [sealedId, setSealedId] = useState<string | null>(null);
  const [selectedArchiveId, setSelectedArchiveId] = useState<string>(
    dossiers[0]?.id ?? ''
  );

  const [transcript, setTranscript] = useState<HandoverDossier['transcript']>([]);
  const [draftWisdom, setDraftWisdom] = useState<string[]>([]);
  const [draftPitfalls, setDraftPitfalls] = useState<string[]>([]);
  const [draftVendors, setDraftVendors] = useState<DossierVendor[]>([]);
  const [draftSecrets, setDraftSecrets] = useState<string[]>([]);
  const [draftChecklist, setDraftChecklist] = useState<string[]>([]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const roleScript = useMemo(
    () => ROLE_SCRIPTS.find((r) => r.id === selectedRoleId) ?? ROLE_SCRIPTS[0],
    [selectedRoleId]
  );

  const totalQuestions = roleScript.questions.length;
  const answersGiven = transcript.filter((t) => t.speaker === 'senior').length;
  const completionPct = Math.min(
    100,
    Math.round((answersGiven / totalQuestions) * 100)
  );

  // Countdown timer
  useEffect(() => {
    if (!sessionActive || timerPaused || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionActive, timerPaused, secondsLeft]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript]);

  const speakText = (text: string) => {
    if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.03;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore if speech synthesis blocked
    }
  };

  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const elapsedStamp = () => formatClock(600 - secondsLeft);

  const handleStartSession = () => {
    if (!leadName.trim()) {
      onNotify('Enter the outgoing lead’s name to start the exit interview.');
      return;
    }
    const firstQ = roleScript.questions[0].prompt;
    setSessionActive(true);
    setTimerPaused(false);
    setSecondsLeft(600);
    setQuestionIndex(0);
    setSealedId(null);
    setDraftWisdom([]);
    setDraftPitfalls([]);
    setDraftVendors([]);
    setDraftSecrets([]);
    setDraftChecklist([]);
    setTranscript([
      {
        speaker: 'bot',
        text: firstQ,
        timestamp: '00:00',
      },
    ]);
    speakText(firstQ);
    onNotify(`Exit-interview tape rolling for ${leadName} (${roleScript.roleTitle}).`);
  };

  const handleResetSession = () => {
    setSessionActive(false);
    setTimerPaused(false);
    setSecondsLeft(600);
    setQuestionIndex(0);
    setTranscript([]);
    setDraftWisdom([]);
    setDraftPitfalls([]);
    setDraftVendors([]);
    setDraftSecrets([]);
    setDraftChecklist([]);
    setSealedId(null);
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  };

  const extractKnowledgeFromAnswer = (
    answer: string,
    target: RoleScript['questions'][number]['extractTarget']
  ): string => {
    const lower = answer.toLowerCase();
    let tag = 'TRIBAL WISDOM';

    // Always detect exposed emails/keys/accounts regardless of question slot
    if (
      lower.includes('@gmail') ||
      lower.includes('@student') ||
      lower.includes('akia') ||
      lower.includes('doppler') ||
      lower.includes('2fa') ||
      lower.includes('github') ||
      lower.includes('canva') ||
      lower.includes('razorpay') ||
      lower.includes('api key') ||
      target === 'secret'
    ) {
      setDraftSecrets((prev) => [...prev, answer]);
      tag = 'ACCESS FLAG';
    }

    if (target === 'vendor') {
      const contactMatch =
        answer.match(/(\+91[\s-]?\d{5}[\s-]?\d{5}|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,})/)?.[0] ??
        'Contact logged in transcript';
      const hasBlacklist =
        lower.includes('blacklist') || lower.includes('avoid') || lower.includes('never');
      const vendorName = answer.split(/[(.–—-]/)[0].trim().slice(0, 42) || 'Verified Club Vendor';

      setDraftVendors((prev) => [
        ...prev,
        {
          name: vendorName,
          category: roleScript.badge,
          contact: contactMatch,
          rating: 'recommended',
          notes: answer,
        },
      ]);
      if (hasBlacklist) {
        setDraftPitfalls((prev) => [...prev, answer]);
      }
      tag = 'VENDOR VERIFIED';
    } else if (target === 'pitfall') {
      setDraftPitfalls((prev) => [...prev, answer]);
      tag = 'POST-MORTEM';
    } else if (target === 'checklist') {
      const parts = answer
        .split(/\band\b|[.;]/i)
        .map((s) => s.trim())
        .filter((s) => s.length > 10);
      setDraftChecklist((prev) => [...prev, ...(parts.length ? parts : [answer])]);
      tag = '30-DAY ACTION';
    } else if (target === 'wisdom') {
      setDraftWisdom((prev) => [...prev, answer]);
      tag = 'PLAYBOOK RULE';
    }

    return tag;
  };

  const handleSubmitAnswer = (overrideText?: string) => {
    const text = (overrideText ?? inputText).trim();
    if (!text || !sessionActive) return;

    const currentQ = roleScript.questions[Math.min(questionIndex, totalQuestions - 1)];
    const extractedTag = extractKnowledgeFromAnswer(text, currentQ.extractTarget);

    const seniorEntry = {
      speaker: 'senior' as const,
      text,
      timestamp: elapsedStamp(),
      extractedTag,
    };

    const nextIdx = questionIndex + 1;
    let botReplyText: string;

    if (nextIdx < totalQuestions) {
      botReplyText = roleScript.questions[nextIdx].prompt;
    } else {
      botReplyText = `Fantastic, ${leadName}! All ${totalQuestions} role-specific probes are complete. Your structured Handover Dossier is compiled on the right—review the extracted vendors, pitfalls, and flagged access pointers, then click "Seal & Publish to Vault" to preserve it permanently.`;
    }

    setTranscript((prev) => [
      ...prev,
      seniorEntry,
      {
        speaker: 'bot',
        text: botReplyText,
        timestamp: elapsedStamp(),
      },
    ]);
    setQuestionIndex(nextIdx);
    setInputText('');
    speakText(botReplyText);
  };

  const toggleVoiceInput = () => {
    if (!sessionActive) {
      onNotify('Start an exit interview first to record voice answers.');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      onNotify(
        'Browser Speech Recognition unavailable here — type or click a quick-answer chip below.'
      );
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = 'en-US';
      rec.interimResults = false;
      rec.continuous = false;
      rec.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript ?? '';
        if (spoken) {
          setInputText((prev) => (prev ? `${prev} ${spoken}` : spoken));
        }
      };
      rec.onerror = () => {
        setIsListening(false);
        onNotify('Microphone input stopped or permission denied.');
      };
      rec.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
      onNotify('Listening via microphone — speak your handover answer clearly.');
    } catch {
      setIsListening(false);
      onNotify('Could not start voice capture. Check microphone permissions.');
    }
  };

  const handleSealAndPublish = () => {
    if (answersGiven === 0) {
      onNotify('Answer at least 1 exit-interview question before sealing the dossier.');
      return;
    }

    const nextNumber = dossiers.length + 1;
    const newId = `dos-${Date.now()}`;
    const newDossier: HandoverDossier = {
      id: newId,
      code: `HV-2026-0${nextNumber}`,
      leadName: leadName.trim(),
      role: roleScript.roleTitle,
      tenure: tenure.trim() || '2025–2026',
      completedAt: new Date().toISOString().slice(0, 10),
      durationMinutes: Math.max(1, Math.ceil((600 - secondsLeft) / 60)),
      verified: true,
      summary: `AI Exit-Interview handover dossier compiled with ${leadName.trim()} (${roleScript.roleTitle}, ${tenure}). Captured ${draftWisdom.length + draftPitfalls.length} institutional lessons, ${draftVendors.length} vendor records, and ${draftSecrets.length} credential rotation flags.`,
      tribalWisdom:
        draftWisdom.length > 0
          ? draftWisdom
          : ['Captured direct role guidance in attached exit-interview transcript.'],
      pitfalls:
        draftPitfalls.length > 0
          ? draftPitfalls
          : ['Review full transcript for nuanced operational risks.'],
      vendors: draftVendors,
      secretPointers:
        draftSecrets.length > 0
          ? draftSecrets
          : ['Verify GitHub, Cloud, and Club Drive ownership transfer on exit.'],
      first30DaysChecklist:
        draftChecklist.length > 0
          ? draftChecklist
          : ['Audit all credentials and confirm vendor booking timelines.'],
      transcript,
    };

    onPublishDossier(newDossier);
    setSealedId(newId);
    setSelectedArchiveId(newId);
    setTimerPaused(true);
  };

  const formatDossierMarkdown = (d: HandoverDossier) => {
    return [
      `# ${d.code} — ${d.role} Handover Dossier`,
      `**Outgoing Lead:** ${d.leadName} | **Tenure:** ${d.tenure} | **Completed:** ${d.completedAt}`,
      ``,
      `## Executive Summary`,
      d.summary,
      ``,
      `## Tribal Wisdom & Playbook Rules`,
      ...d.tribalWisdom.map((w) => `- ${w}`),
      ``,
      `## Pitfalls & Post-Mortem Warnings`,
      ...d.pitfalls.map((p) => `- ${p}`),
      ``,
      `## Verified Vendors`,
      ...(d.vendors.length
        ? d.vendors.map(
            (v) => `- **${v.name}** (${v.rating.toUpperCase()}) — ${v.contact}: ${v.notes}`
          )
        : ['- None recorded']),
      ``,
      `## Flagged Credentials & Access Transfers`,
      ...d.secretPointers.map((s) => `- [ ] ${s}`),
      ``,
      `## Incoming Lead First 30-Day Checklist`,
      ...d.first30DaysChecklist.map((c) => `- [ ] ${c}`),
    ].join('\n');
  };

  const handleDownloadDossier = (d: HandoverDossier) => {
    const md = formatDossierMarkdown(d);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${d.code}-${d.leadName.toLowerCase().replace(/\s+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Downloaded ${d.code} handover dossier (.md).`);
  };

  const handleCopyDossier = async (d: HandoverDossier) => {
    try {
      await navigator.clipboard.writeText(formatDossierMarkdown(d));
      onNotify(`Copied ${d.code} dossier brief to clipboard.`);
    } catch {
      onNotify('Clipboard access blocked by browser.');
    }
  };

  const activeArchiveDossier =
    dossiers.find((d) => d.id === selectedArchiveId) ?? dossiers[0];

  const currentChips =
    questionIndex < totalQuestions ? roleScript.questions[questionIndex].quickChips : [];

  return (
    <div className="space-y-6">
      {/* Studio Header & Tenure Setup Bar */}
      <div className="vault-card-strong p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span
                className="stamp-badge"
                style={{
                  color: sessionActive ? 'var(--accent-vermilion)' : 'var(--accent-cobalt)',
                  backgroundColor: sessionActive
                    ? 'var(--accent-vermilion-soft)'
                    : 'var(--accent-cobalt-soft)',
                }}
              >
                <span
                  className={`w-2 h-2 rounded-full ${sessionActive && !timerPaused ? 'animate-rec' : ''}`}
                  style={{ backgroundColor: 'currentColor' }}
                />
                {sessionActive ? `TAPE ROLLING · ${formatClock(secondsLeft)}` : 'EXIT-INTERVIEW DECK READY'}
              </span>
              <span className="font-mono-tech text-xs" style={{ color: 'var(--ink-muted)' }}>
                VOICE + STRUCTURED EXTRACTION
              </span>
            </div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold">
              AI Exit-Interview Studio
            </h2>
            <p className="text-sm mt-1" style={{ color: 'var(--ink-secondary)' }}>
              Conduct a targeted 10-minute tenure handover interview. Every answer auto-extracts
              vendors, pitfalls, and exposed access pointers into a sealed dossier.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTtsEnabled((v) => !v);
                onNotify(!ttsEnabled ? 'AI Voice Read-Aloud enabled.' : 'AI Voice Read-Aloud muted.');
              }}
              className="vault-btn vault-btn-ghost px-3 py-2 text-xs"
            >
              {ttsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {ttsEnabled ? 'Voice On' : 'Voice Muted'}
            </button>

            {sessionActive && (
              <>
                <button
                  type="button"
                  onClick={() => setTimerPaused((p) => !p)}
                  className="vault-btn vault-btn-ghost px-3 py-2 text-xs"
                >
                  {timerPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                  {timerPaused ? 'Resume Timer' : 'Pause Timer'}
                </button>
                <button
                  type="button"
                  onClick={handleResetSession}
                  className="vault-btn vault-btn-ghost px-3 py-2 text-xs"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset Tape
                </button>
              </>
            )}
          </div>
        </div>

        {/* Role & Outgoing Lead Configuration */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-4 items-end">
          <div className="md:col-span-4">
            <label className="block font-mono-tech text-[11px] uppercase mb-1" style={{ color: 'var(--ink-secondary)' }}>
              Outgoing Club Role
            </label>
            <select
              value={selectedRoleId}
              disabled={sessionActive}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg text-sm font-medium border"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            >
              {ROLE_SCRIPTS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.roleTitle}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <label className="block font-mono-tech text-[11px] uppercase mb-1" style={{ color: 'var(--ink-secondary)' }}>
              Outgoing Senior Name
            </label>
            <input
              type="text"
              value={leadName}
              disabled={sessionActive}
              onChange={(e) => setLeadName(e.target.value)}
              placeholder="e.g., Rohan Verma"
              className="w-full px-3 py-2.5 rounded-lg text-sm border"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            />
          </div>
          <div className="md:col-span-2">
            <label className="block font-mono-tech text-[11px] uppercase mb-1" style={{ color: 'var(--ink-secondary)' }}>
              Tenure
            </label>
            <input
              type="text"
              value={tenure}
              disabled={sessionActive}
              onChange={(e) => setTenure(e.target.value)}
              placeholder="2025–2026"
              className="w-full px-3 py-2.5 rounded-lg text-sm font-mono-tech border"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            />
          </div>
          <div className="md:col-span-3">
            <button
              type="button"
              onClick={handleStartSession}
              disabled={sessionActive}
              className="vault-btn vault-btn-accent w-full py-2.5 px-4 text-sm"
            >
              <Sparkles className="w-4 h-4" />
              {sessionActive ? 'Interview In Progress' : 'Mark Tenure Complete'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Split Deck: Conversational Interviewer (Left) + Live Dossier Compiler (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Left: Chat + Voice Recorder */}
        <div className="xl:col-span-7 vault-card flex flex-col overflow-hidden min-h-[540px]">
          <div
            className="px-4 py-3 border-b flex items-center justify-between gap-3"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-subtle)',
            }}
          >
            <div className="flex items-center gap-2.5">
              <span className="font-mono-tech text-xs font-bold uppercase">
                ARCHIVIST AI · {roleScript.badge}
              </span>
              {isListening && (
                <div className="flex items-center gap-1 h-4" aria-label="Voice waveform active">
                  {[0, 120, 240, 80, 190].map((delay, idx) => (
                    <span
                      key={idx}
                      className="w-1 h-full rounded-full wave-bar"
                      style={{
                        backgroundColor: 'var(--accent-vermilion)',
                        animationDelay: `${delay}ms`,
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
            <span className="font-mono-tech text-xs" style={{ color: 'var(--ink-secondary)' }}>
              Probe {Math.min(questionIndex + 1, totalQuestions)}/{totalQuestions}
            </span>
          </div>

          {/* Messages */}
          <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[400px]">
            {!sessionActive ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-14 px-6">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 border"
                  style={{
                    backgroundColor: 'var(--accent-vermilion-soft)',
                    borderColor: 'var(--accent-vermilion)',
                    color: 'var(--accent-vermilion)',
                  }}
                >
                  <Mic className="w-7 h-7" />
                </div>
                <h3 className="font-editorial text-xl font-semibold">
                  Ready to Interview {leadName || 'Outgoing Lead'}
                </h3>
                <p className="text-sm mt-2 max-w-md" style={{ color: 'var(--ink-secondary)' }}>
                  Click <strong>“Mark Tenure Complete”</strong> above to launch the 10-minute
                  structured interview for <strong>{roleScript.roleTitle}</strong>. You can speak
                  via microphone, type freely, or test with realistic 1-click chips.
                </p>
              </div>
            ) : (
              transcript.map((item, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${
                    item.speaker === 'senior' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono-tech text-[10px] uppercase" style={{ color: 'var(--ink-muted)' }}>
                      {item.speaker === 'bot' ? 'Archivist Bot' : leadName} · {item.timestamp}
                    </span>
                    {item.extractedTag && (
                      <span
                        className="font-mono-tech text-[10px] font-bold px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor: 'var(--accent-emerald-soft)',
                          color: 'var(--accent-emerald)',
                        }}
                      >
                        ✓ {item.extractedTag}
                      </span>
                    )}
                  </div>
                  <div
                    className="max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed border"
                    style={
                      item.speaker === 'senior'
                        ? {
                            backgroundColor: 'var(--ink-primary)',
                            color: 'var(--bg-surface)',
                            borderColor: 'var(--ink-primary)',
                          }
                        : {
                            backgroundColor: 'var(--bg-canvas)',
                            color: 'var(--ink-primary)',
                            borderColor: 'var(--border-hairline)',
                          }
                    }
                  >
                    {item.text}
                  </div>
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick-Answer Simulation Chips */}
          {sessionActive && currentChips.length > 0 && (
            <div
              className="px-4 py-2.5 border-t"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-subtle)',
              }}
            >
              <div className="font-mono-tech text-[10px] uppercase mb-1.5" style={{ color: 'var(--ink-muted)' }}>
                Quick-Fill Authentic Senior Answer (or type / dictate below):
              </div>
              <div className="flex flex-col gap-1.5">
                {currentChips.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSubmitAnswer(chip)}
                    className="text-left text-xs px-3 py-2 rounded-lg border transition-colors cursor-pointer hover:opacity-90"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--ink-primary)',
                    }}
                  >
                    “{chip}”
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmitAnswer();
            }}
            className="p-3 border-t flex items-center gap-2"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <button
              type="button"
              onClick={toggleVoiceInput}
              disabled={!sessionActive}
              title={isListening ? 'Stop voice capture' : 'Dictate answer via microphone'}
              className={`vault-btn px-3 py-2.5 text-xs ${
                isListening ? 'vault-btn-accent' : 'vault-btn-ghost'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span className="hidden sm:inline">{isListening ? 'Stop' : 'Speak'}</span>
            </button>
            <input
              type="text"
              value={inputText}
              disabled={!sessionActive}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                sessionActive
                  ? 'Type or dictate your tribal knowledge answer...'
                  : 'Click “Mark Tenure Complete” above to begin...'
              }
              className="flex-1 px-3 py-2.5 rounded-lg text-sm border"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--ink-primary)',
              }}
            />
            <button
              type="submit"
              disabled={!sessionActive || !inputText.trim()}
              className="vault-btn vault-btn-primary px-4 py-2.5 text-sm"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        </div>

        {/* Right: Live Dossier Compiler */}
        <div className="xl:col-span-5 vault-card flex flex-col overflow-hidden">
          <div
            className="px-4 py-3 border-b flex items-center justify-between"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-subtle)',
            }}
          >
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span className="font-mono-tech text-xs font-bold uppercase">
                LIVE DOSSIER COMPILER
              </span>
            </div>
            <span
              className="font-mono-tech text-xs font-bold"
              style={{ color: completionPct === 100 ? 'var(--accent-emerald)' : 'var(--accent-cobalt)' }}
            >
              {completionPct}% EXTRACTED
            </span>
          </div>

          {/* Progress Bar */}
          <div className="h-1.5 w-full" style={{ backgroundColor: 'var(--bg-inset)' }}>
            <div
              className="h-full transition-all duration-300"
              style={{
                width: `${completionPct}%`,
                backgroundColor:
                  completionPct === 100 ? 'var(--accent-emerald)' : 'var(--accent-vermilion)',
              }}
            />
          </div>

          <div className="p-4 flex-1 space-y-4 overflow-y-auto max-h-[430px] text-sm">
            {/* Vendors */}
            <div>
              <div className="font-mono-tech text-[11px] uppercase font-bold mb-1.5 flex items-center gap-1.5" style={{ color: 'var(--accent-cobalt)' }}>
                <Wrench className="w-3.5 h-3.5" /> Extracted Vendors ({draftVendors.length})
              </div>
              {draftVendors.length === 0 ? (
                <p className="text-xs italic" style={{ color: 'var(--ink-muted)' }}>
                  Waiting for vendor mentions…
                </p>
              ) : (
                <div className="space-y-1.5">
                  {draftVendors.map((v, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg border text-xs"
                      style={{
                        backgroundColor: 'var(--bg-canvas)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      <div className="font-semibold">{v.name}</div>
                      <div className="font-mono-tech text-[11px] mt-0.5" style={{ color: 'var(--accent-cobalt)' }}>
                        {v.contact}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Pitfalls & Wisdom */}
            <div>
              <div className="font-mono-tech text-[11px] uppercase font-bold mb-1.5 flex items-center gap-1.5" style={{ color: 'var(--accent-amber)' }}>
                <BookOpen className="w-3.5 h-3.5" /> Playbook Rules & Pitfalls ({draftWisdom.length + draftPitfalls.length})
              </div>
              {draftWisdom.length + draftPitfalls.length === 0 ? (
                <p className="text-xs italic" style={{ color: 'var(--ink-muted)' }}>
                  Answers automatically compile into verified rules…
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {draftPitfalls.map((p, i) => (
                    <li
                      key={`p-${i}`}
                      className="p-2 rounded-lg border-l-2"
                      style={{
                        backgroundColor: 'var(--accent-vermilion-soft)',
                        borderLeftColor: 'var(--accent-vermilion)',
                      }}
                    >
                      <strong className="font-mono-tech text-[10px] block">PITFALL</strong>
                      {p}
                    </li>
                  ))}
                  {draftWisdom.map((w, i) => (
                    <li
                      key={`w-${i}`}
                      className="p-2 rounded-lg border-l-2"
                      style={{
                        backgroundColor: 'var(--accent-emerald-soft)',
                        borderLeftColor: 'var(--accent-emerald)',
                      }}
                    >
                      <strong className="font-mono-tech text-[10px] block">TRIBAL WISDOM</strong>
                      {w}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Secret / Access Pointers */}
            <div>
              <div className="font-mono-tech text-[11px] uppercase font-bold mb-1.5 flex items-center gap-1.5" style={{ color: 'var(--accent-vermilion)' }}>
                <ShieldAlert className="w-3.5 h-3.5" /> Auto-Flagged Access & Secrets ({draftSecrets.length})
              </div>
              {draftSecrets.length === 0 ? (
                <p className="text-xs italic" style={{ color: 'var(--ink-muted)' }}>
                  Personal emails, API keys, and 2FA accounts will auto-queue for rotation…
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs">
                  {draftSecrets.map((s, i) => (
                    <li
                      key={i}
                      className="p-2 rounded-lg border text-xs"
                      style={{
                        borderColor: 'var(--accent-vermilion)',
                        backgroundColor: 'var(--bg-canvas)',
                      }}
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* 30-day Checklist */}
            {draftChecklist.length > 0 && (
              <div>
                <div className="font-mono-tech text-[11px] uppercase font-bold mb-1.5" style={{ color: 'var(--accent-emerald)' }}>
                  First 30-Day Junior Actions ({draftChecklist.length})
                </div>
                <ul className="space-y-1 text-xs">
                  {draftChecklist.map((c, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--accent-emerald)' }} />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Publish Action Footer */}
          <div
            className="p-4 border-t space-y-2"
            style={{
              borderColor: 'var(--border-hairline)',
              backgroundColor: 'var(--bg-subtle)',
            }}
          >
            <button
              type="button"
              onClick={handleSealAndPublish}
              disabled={answersGiven === 0 || Boolean(sealedId)}
              className="vault-btn vault-btn-primary w-full py-2.5 text-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              {sealedId
                ? 'Sealed & Indexed in Vault!'
                : 'Seal & Publish Dossier to Vault'}
            </button>
            <p className="text-[11px] text-center" style={{ color: 'var(--ink-muted)' }}>
              Publishing auto-indexes into Ask the Alumni, Decision-Graph & Access Checklist.
            </p>
          </div>
        </div>
      </div>

      {/* Sealed Handover Dossiers Archive */}
      <div className="vault-card p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-editorial text-xl font-semibold">
              Sealed Handover Dossier Archive ({dossiers.length})
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--ink-secondary)' }}>
              Every completed senior exit interview is permanently verifiable and exportable.
            </p>
          </div>
          {activeArchiveDossier && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleCopyDossier(activeArchiveDossier)}
                className="vault-btn vault-btn-ghost px-3 py-1.5 text-xs"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Brief
              </button>
              <button
                type="button"
                onClick={() => handleDownloadDossier(activeArchiveDossier)}
                className="vault-btn vault-btn-ghost px-3 py-1.5 text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                Export .MD
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 space-y-2">
            {dossiers.map((d) => {
              const active = d.id === activeArchiveDossier?.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedArchiveId(d.id)}
                  className="w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--bg-subtle)' : 'var(--bg-canvas)',
                    borderColor: active ? 'var(--border-strong)' : 'var(--border-hairline)',
                    boxShadow: active ? 'var(--shadow-card)' : 'none',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] font-bold" style={{ color: 'var(--accent-cobalt)' }}>
                      {d.code}
                    </span>
                    <span className="font-mono-tech text-[10px]" style={{ color: 'var(--accent-emerald)' }}>
                      ● VERIFIED
                    </span>
                  </div>
                  <div className="font-semibold text-sm mt-1">{d.leadName}</div>
                  <div className="text-xs" style={{ color: 'var(--ink-secondary)' }}>
                    {d.role} · {d.tenure}
                  </div>
                </button>
              );
            })}
          </div>

          {activeArchiveDossier && (
            <div
              className="lg:col-span-8 p-4 rounded-xl border space-y-4"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-2 pb-3 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                <div>
                  <span className="font-mono-tech text-xs" style={{ color: 'var(--accent-cobalt)' }}>
                    {activeArchiveDossier.code} · {activeArchiveDossier.completedAt} · {activeArchiveDossier.durationMinutes} min tape
                  </span>
                  <h4 className="font-editorial text-lg font-semibold mt-0.5">
                    {activeArchiveDossier.leadName} — {activeArchiveDossier.role}
                  </h4>
                </div>
                <span
                  className="stamp-badge"
                  style={{
                    color: 'var(--accent-emerald)',
                    backgroundColor: 'var(--accent-emerald-soft)',
                  }}
                >
                  INDEXED IN RAG
                </span>
              </div>

              <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {activeArchiveDossier.summary}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1.5">
                  <div className="font-mono-tech font-bold uppercase" style={{ color: 'var(--accent-emerald)' }}>
                    Tribal Wisdom
                  </div>
                  {activeArchiveDossier.tribalWisdom.map((w, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg border"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      {w}
                    </div>
                  ))}
                </div>
                <div className="space-y-1.5">
                  <div className="font-mono-tech font-bold uppercase" style={{ color: 'var(--accent-vermilion)' }}>
                    Pitfalls & Access Flags
                  </div>
                  {activeArchiveDossier.pitfalls.map((p, i) => (
                    <div
                      key={`pit-${i}`}
                      className="p-2.5 rounded-lg border-l-2"
                      style={{
                        backgroundColor: 'var(--accent-vermilion-soft)',
                        borderLeftColor: 'var(--accent-vermilion)',
                      }}
                    >
                      {p}
                    </div>
                  ))}
                  {activeArchiveDossier.secretPointers.map((s, i) => (
                    <div
                      key={`sec-${i}`}
                      className="p-2.5 rounded-lg border font-mono-tech text-[11px]"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-hairline)',
                      }}
                    >
                      🔑 {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
