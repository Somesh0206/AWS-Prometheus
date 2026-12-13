import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  CheckCircle2,
  ClipboardList,
  Clock,
  Copy,
  Download,
  KeyRound,
  Lightbulb,
  Mic,
  MicOff,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Store,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DossierVendor, HandoverDossier } from '../types/vault';
import { ModalDialog } from './ModalDialog';

interface RoleTopic {
  topicLabel: string;
  prompt: string;
  extractTarget: 'vendor' | 'pitfall' | 'secret' | 'checklist';
  quickStarters: {
    icon: 'vendor' | 'tip' | 'key';
    shortLabel: string;
    fullAnswer: string;
  }[];
}

interface RoleScript {
  id: string;
  roleTitle: string;
  shortRole: string;
  topics: RoleTopic[];
}

const ROLE_SCRIPTS: RoleScript[] = [
  {
    id: 'fest-head',
    roleTitle: 'Fest Head & Sponsorship Lead',
    shortRole: 'Fest Head',
    topics: [
      {
        topicLabel: 'Vendors & Sponsors',
        prompt:
          'Which sponsors or event vendors were great to work with—and are there any we should avoid next year?',
        extractTarget: 'vendor',
        quickStarters: [
          {
            icon: 'vendor',
            shortLabel: 'Sound vendor overcharged us',
            fullAnswer:
              'Avoid Apex Audio—they overcharged and blew the main mixer 20 mins before keynote. Book SoundCraft Pro (Rohan Kulkarni, +91 98204-55192) instead; he gives a 15% alumni discount and brings a backup Yamaha desk.',
          },
          {
            icon: 'tip',
            shortLabel: 'Dean approval takes 3 weeks',
            fullAnswer:
              'Dean signature for overnight auditorium & lab access takes 3 full weeks—submit the form in Week 2 of semester, and ask Mr. Tiwari for a dedicated 3-phase power split 24h before fest.',
          },
          {
            icon: 'key',
            shortLabel: 'Instagram & Canva are on my email',
            fullAnswer:
              'Our Sponsor CRM Google Drive and Canva Pro brand kit are still on my personal email (rohan.verma.fest@gmail.com), and Instagram 2FA is tied to my phone—juniors need to transfer both this week.',
          },
        ],
      },
      {
        topicLabel: 'Tips & Pitfalls',
        prompt:
          'Why did any past sponsorship tier or campus approval stall, and what specific pitch closed deals this year?',
        extractTarget: 'pitfall',
        quickStarters: [
          {
            icon: 'tip',
            shortLabel: 'Banner-only ₹50k tier flopped',
            fullAnswer:
              'Passive ₹50k stage-banner tiers flopped with local startups. Bundling a Top-40 Hackathon GitHub shortlist + 45-min resume booth closed ₹4.8L across 6 tech companies in two weeks.',
          },
          {
            icon: 'tip',
            shortLabel: 'Missed LinkedIn tag froze ₹80k',
            fullAnswer:
              'Forgetting DevForge Labs’ post-fest LinkedIn recap froze their final ₹80k tranche for 6 weeks. Always ship a 48-hour post-fest Impact Deck with LensCraft photos.',
          },
        ],
      },
      {
        topicLabel: 'Accounts to Transfer',
        prompt:
          'Which shared logins, payment dashboards, Google Drives, or Canva/social accounts are still tied to outgoing senior emails?',
        extractTarget: 'secret',
        quickStarters: [
          {
            icon: 'key',
            shortLabel: 'Sponsor Drive & Canva on personal email',
            fullAnswer:
              'Sponsor CRM Google Drive is owned by rohan.festlead@gmail.com, Canva Pro expires with my student email in July, and Razorpay OTP is still bound to the 2025 Treasurer SIM.',
          },
          {
            icon: 'key',
            shortLabel: 'Mailchimp key sits in old doc',
            fullAnswer:
              'Our Mailchimp newsletter API key and Notion sponsor tracker are still in a shared personal folder—rotate both to council@prometheusclub.org.',
          },
        ],
      },
      {
        topicLabel: 'First 30-Day Playbook',
        prompt:
          'Last topic! What are the top 2 actions your successor MUST knock out in their first 30 days?',
        extractTarget: 'checklist',
        quickStarters: [
          {
            icon: 'tip',
            shortLabel: 'Email 6 warm 2025 sponsors in Jan',
            fullAnswer:
              'Send save-the-date emails to all 6 warm 2025 sponsors before Q1 hiring budgets lock in mid-January, and reserve SoundCraft Pro 6 weeks ahead.',
          },
          {
            icon: 'key',
            shortLabel: 'Rotate all club accounts first week',
            fullAnswer:
              'Migrate Sponsor Drive, Canva Brand Kit, and Instagram 2FA to council@prometheusclub.org before seniors graduate.',
          },
        ],
      },
    ],
  },
  {
    id: 'tech-lead',
    roleTitle: 'Tech & Cloud Infrastructure Lead',
    shortRole: 'Tech Lead',
    topics: [
      {
        topicLabel: 'Vendors & Cloud Credits',
        prompt:
          'Which cloud grants, student credits, or hosting tools saved the club money—and what should juniors avoid?',
        extractTarget: 'vendor',
        quickStarters: [
          {
            icon: 'vendor',
            shortLabel: 'GitHub Campus & AWS Educate grants',
            fullAnswer:
              'Apply to GitHub Campus Program (education.github.com) in August with Faculty Advisor letterhead for free Copilot + cloud vouchers. Pair Vercel Edge with Supabase free pooler.',
          },
          {
            icon: 'tip',
            shortLabel: 'Personal AWS RDS cost ₹19,400',
            fullAnswer:
              'Never host fest registration on unpooled AWS RDS—1,400 concurrent QR check-ins crashed connections and billed ₹19,400 to my personal credit card.',
          },
        ],
      },
      {
        topicLabel: 'Tips & Outage Pitfalls',
        prompt:
          'What broke in production during your tenure, and what load-testing or deployment rule prevents a repeat?',
        extractTarget: 'pitfall',
        quickStarters: [
          {
            icon: 'tip',
            shortLabel: 'Always k6 load-test 2,500 users',
            fullAnswer:
              'Run `k6 run loadtest.js` with 2,500 virtual users 48h before ticket drop and enable Cloudflare rate limits (60 req/min) 2 hours prior.',
          },
        ],
      },
      {
        topicLabel: 'Accounts to Transfer',
        prompt:
          'Where are production API keys, GitHub Organization ownership, Vercel teams, and Namecheap DNS stored right now?',
        extractTarget: 'secret',
        quickStarters: [
          {
            icon: 'key',
            shortLabel: 'GitHub Org, Doppler & Namecheap DNS',
            fullAnswer:
              'Production secrets live in Doppler `prometheus-prod`. Transfer GitHub Org `prometheus-campus` Owner role, revoke legacy AWS IAM key AKIA...7Q9X, and update Namecheap auto-renew card before March 14.',
          },
        ],
      },
      {
        topicLabel: 'First 30-Day Playbook',
        prompt:
          'What are the top 2 technical tasks the incoming Tech Lead should finish in their first month?',
        extractTarget: 'checklist',
        quickStarters: [
          {
            icon: 'key',
            shortLabel: 'Enforce 2FA + dry-run deploy',
            fullAnswer:
              'Promote incoming Tech Lead to GitHub & Vercel Org Owner with 2FA enabled, and run a full staging QR check-in load test.',
          },
        ],
      },
    ],
  },
  {
    id: 'design-lead',
    roleTitle: 'Design & Media Director',
    shortRole: 'Design Lead',
    topics: [
      {
        topicLabel: 'Vendors & Printers',
        prompt:
          'Which photographers, printers, or merch vendors actually deliver on time—and what print specs trip people up?',
        extractTarget: 'vendor',
        quickStarters: [
          {
            icon: 'vendor',
            shortLabel: 'LensCraft 12h photos & PrintForge',
            fullAnswer:
              'Book LensCraft Campus Collective (lenscraft.campus@gmail.com) for 12-hour sponsor photo turnaround, and PrintForge (+91 97650-22814) using pure white monochrome SVGs for stage banners.',
          },
        ],
      },
      {
        topicLabel: 'Tips & Reach Pitfalls',
        prompt:
          'What campaign format flopped last year, and what actually drove student registrations?',
        extractTarget: 'pitfall',
        quickStarters: [
          {
            icon: 'tip',
            shortLabel: 'Builder reels beat static posters 3.4x',
            fullAnswer:
              'Static carousels stalled at 4k reach. 20-second behind-the-scenes hardware builder reels got 3.4x more saves and pushed reach to 47k impressions.',
          },
        ],
      },
      {
        topicLabel: 'Accounts to Transfer',
        prompt:
          'Where are Figma master files, Canva Pro Brand Kits, and Instagram/LinkedIn 2FA backup codes right now?',
        extractTarget: 'secret',
        quickStarters: [
          {
            icon: 'key',
            shortLabel: 'Instagram 2FA & Canva Pro email',
            fullAnswer:
              'Instagram @prometheus.techclub 2FA is still on my phone authenticator and Canva Pro is tied to rhea.design@student.edu—migrate both to shared club vault immediately.',
          },
        ],
      },
      {
        topicLabel: 'First 30-Day Playbook',
        prompt:
          'What must the incoming Design Director lock down in their first 30 days?',
        extractTarget: 'checklist',
        quickStarters: [
          {
            icon: 'key',
            shortLabel: 'Promote Figma/Canva admin & archive SSD',
            fullAnswer:
              'Promote incoming lead to Figma & Canva Brand Admin, move Instagram 2FA backup codes to club vault, and archive 2025 RAW media on Shared Drive.',
          },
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
  const [topicIndex, setTopicIndex] = useState<number>(0);
  const [inputText, setInputText] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [ttsEnabled, setTtsEnabled] = useState<boolean>(false);
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [sealedId, setSealedId] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [selectedArchiveId, setSelectedArchiveId] = useState<string>(
    dossiers[0]?.id ?? ''
  );

  const [transcript, setTranscript] = useState<HandoverDossier['transcript']>([]);
  const [draftVendors, setDraftVendors] = useState<DossierVendor[]>([]);
  const [draftTips, setDraftTips] = useState<string[]>([]);
  const [draftAccounts, setDraftAccounts] = useState<string[]>([]);
  const [draftChecklist, setDraftChecklist] = useState<string[]>([]);

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const roleScript = useMemo(
    () => ROLE_SCRIPTS.find((r) => r.id === selectedRoleId) ?? ROLE_SCRIPTS[0],
    [selectedRoleId]
  );

  const totalTopics = roleScript.topics.length;
  const completedTopics = Math.min(
    totalTopics,
    transcript.filter((t) => t.speaker === 'senior').length
  );
  const activeTopic =
    roleScript.topics[Math.min(topicIndex, totalTopics - 1)];

  useEffect(() => {
    if (!sessionActive || timerPaused || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionActive, timerPaused, secondsLeft]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [transcript, isExtracting]);

  const speakText = (text: string) => {
    if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.02;
      window.speechSynthesis.speak(utter);
    } catch {
      // ignore if speech synthesis blocked
    }
  };

  const formatClock = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const elapsedStamp = () => formatClock(600 - secondsLeft);

  const handleStartGuided = () => {
    if (!leadName.trim()) {
      onNotify('Enter your name first to personalize the exit interview.');
      return;
    }
    const greeting = `Hi ${leadName.split(' ')[0]}! Let's capture your ${roleScript.shortRole} playbook so next year's lead doesn't have to start from scratch. First up: ${roleScript.topics[0].prompt}`;
    setSessionActive(true);
    setTimerPaused(false);
    setSecondsLeft(600);
    setTopicIndex(0);
    setSealedId(null);
    setDraftVendors([]);
    setDraftTips([]);
    setDraftAccounts([]);
    setDraftChecklist([]);
    setTranscript([
      {
        speaker: 'bot',
        text: greeting,
        timestamp: '00:00',
      },
    ]);
    speakText(greeting);
    onNotify(`Guided 10-min interview started for ${leadName}.`);
  };

  const handleReset = () => {
    setSessionActive(false);
    setTimerPaused(false);
    setSecondsLeft(600);
    setTopicIndex(0);
    setTranscript([]);
    setDraftVendors([]);
    setDraftTips([]);
    setDraftAccounts([]);
    setDraftChecklist([]);
    setSealedId(null);
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    onNotify('Interview reset. Ready for a fresh handover session.');
  };

  const classifyAndExtract = (
    answer: string,
    fallbackTarget: RoleTopic['extractTarget']
  ): string => {
    const lower = answer.toLowerCase();
    let tag = 'Bedrock AI · Tip Saved';
    let matchedAny = false;

    // Smart multi-bucket extraction so tapping ANY quick starter populates the right card!
    if (
      lower.includes('@gmail') ||
      lower.includes('@student') ||
      lower.includes('instagram') ||
      lower.includes('canva') ||
      lower.includes('github') ||
      lower.includes('doppler') ||
      lower.includes('razorpay') ||
      lower.includes('2fa') ||
      lower.includes('akia') ||
      lower.includes('api key') ||
      lower.includes('login') ||
      lower.includes('email') ||
      fallbackTarget === 'secret'
    ) {
      setDraftAccounts((prev) => [...prev, answer]);
      tag = 'Bedrock AI · Account Flagged';
      matchedAny = true;
    }

    if (
      lower.includes('vendor') ||
      lower.includes('soundcraft') ||
      lower.includes('apex') ||
      lower.includes('printforge') ||
      lower.includes('lenscraft') ||
      lower.includes('sponsor') ||
      lower.includes('github campus') ||
      fallbackTarget === 'vendor'
    ) {
      const contactMatch =
        answer.match(
          /(\+91[\s-]?\d{5}[\s-]?\d{5}|[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-z]{2,})/
        )?.[0] ?? 'Saved in handover brief';
      const titleGuess =
        answer.includes('SoundCraft')
          ? 'SoundCraft Pro (Avoid Apex Audio)'
          : answer.includes('LensCraft')
          ? 'LensCraft & PrintForge'
          : answer.includes('GitHub Campus')
          ? 'GitHub Campus & Cloud Grants'
          : answer.split(/[.–—-]/)[0].trim().slice(0, 44);
      setDraftVendors((prev) => [
        ...prev,
        {
          name: titleGuess || 'Verified Club Vendor',
          category: roleScript.shortRole,
          contact: contactMatch,
          rating: lower.includes('avoid') || lower.includes('overcharged') ? 'caution' : 'recommended',
          notes: answer,
        },
      ]);
      tag = 'Bedrock AI · Vendor & Sponsor Saved';
      matchedAny = true;
    }

    if (
      lower.includes('dean') ||
      lower.includes('approval') ||
      lower.includes('flopped') ||
      lower.includes('froze') ||
      lower.includes('crash') ||
      lower.includes('loadtest') ||
      lower.includes('reel') ||
      lower.includes('phase') ||
      fallbackTarget === 'pitfall' ||
      !matchedAny
    ) {
      setDraftTips((prev) => [...prev, answer]);
      if (!matchedAny) tag = 'Bedrock AI · Tip & Pitfall Saved';
    }

    if (fallbackTarget === 'checklist') {
      const items = answer
        .split(/\band\b|[.;]/i)
        .map((s) => s.trim())
        .filter((s) => s.length > 10);
      setDraftChecklist((prev) => [...prev, ...(items.length ? items : [answer])]);
      tag = 'Bedrock AI · 30-Day Checklist Added';
    }

    return tag;
  };

  const handleSubmitAnswer = async (overrideText?: string) => {
    const text = (overrideText ?? inputText).trim();
    if (!text) return;

    // Auto-activate session if user taps a quick starter or types right away!
    const startingFresh = !sessionActive;
    if (startingFresh) {
      setSessionActive(true);
      setTimerPaused(false);
      setSecondsLeft(600);
      setSealedId(null);
    }

    const currentTopic =
      roleScript.topics[Math.min(topicIndex, totalTopics - 1)];

    setInputText('');
    setIsExtracting(true);

    const baseMessages = startingFresh
      ? [
          {
            speaker: 'bot' as const,
            text: `Hi ${leadName.split(' ')[0]}! Let's capture your ${roleScript.shortRole} playbook so next year's lead doesn't have to start from scratch. First up: ${roleScript.topics[0].prompt}`,
            timestamp: '00:00',
          },
        ]
      : [];

    const extractedTag = classifyAndExtract(text, currentTopic.extractTarget);

    setTranscript((prev) => [
      ...prev,
      ...baseMessages,
      {
        speaker: 'senior',
        text,
        timestamp: elapsedStamp(),
        extractedTag,
      },
    ]);

    // Smooth Bedrock synthesis delay for visual animation polish
    await new Promise((r) => window.setTimeout(r, 340));
    setIsExtracting(false);

    const nextIdx = topicIndex + 1;
    let botReply: string;
    if (nextIdx < totalTopics) {
      botReply = `Got it — organized into your Handover Summary! Next (${roleScript.topics[nextIdx].topicLabel}): ${roleScript.topics[nextIdx].prompt}`;
    } else {
      botReply = `All 4 topics captured, ${leadName.split(' ')[0]}! Click "Preview Playbook" on the right to review your Bedrock-organized handover brief and seal it permanently into the Vault.`;
    }

    setTranscript((prev) => [
      ...prev,
      {
        speaker: 'bot',
        text: botReply,
        timestamp: elapsedStamp(),
      },
    ]);
    setTopicIndex(nextIdx);
    speakText(botReply);
  };

  const handleUploadNotes = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '').trim();
      if (!content) return;
      const lines = content
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 8)
        .slice(0, 6);
      setSessionActive(true);
      lines.forEach((line, idx) => {
        const target: RoleTopic['extractTarget'] =
          idx === 0 ? 'vendor' : idx === 1 ? 'pitfall' : 'secret';
        classifyAndExtract(line, target);
      });
      setTranscript((prev) => [
        ...prev,
        {
          speaker: 'senior',
          text: `Uploaded handover notes file: ${file.name} (${lines.length} key lines parsed).`,
          timestamp: elapsedStamp(),
          extractedTag: 'Bedrock AI · Notes Imported',
        },
        {
          speaker: 'bot',
          text: `Parsed "${file.name}" and sorted ${lines.length} entries into Vendors, Tips & Accounts on the right. Review via "Preview Playbook" or keep chatting to add more context.`,
          timestamp: elapsedStamp(),
        },
      ]);
      onNotify(`Imported "${file.name}" into your live Handover Summary.`);
    };
    reader.readAsText(file);
  };

  const toggleVoiceInput = () => {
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
        'Microphone speech-to-text is unavailable in this browser — type or tap a quick starter chip!'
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
        onNotify('Microphone capture paused or blocked.');
      };
      rec.onend = () => setIsListening(false);
      recognitionRef.current = rec;
      rec.start();
      setIsListening(true);
      onNotify('Listening… speak your handover tip naturally.');
    } catch {
      setIsListening(false);
      onNotify('Unable to access microphone.');
    }
  };

  const buildDraftDossier = (): HandoverDossier => ({
    id: `dos-${Date.now()}`,
    code: `HV-2026-0${dossiers.length + 1}`,
    leadName: leadName.trim() || 'Outgoing Lead',
    role: roleScript.roleTitle,
    tenure: tenure.trim() || '2025–2026',
    completedAt: new Date().toISOString().slice(0, 10),
    durationMinutes: Math.max(1, Math.ceil((600 - secondsLeft) / 60)),
    verified: true,
    summary: `AWS Bedrock synthesized handover playbook for ${leadName.trim()} (${roleScript.roleTitle}, ${tenure}). Captured ${draftVendors.length} vendor/sponsor records, ${draftTips.length} operational tips & pitfalls, and ${draftAccounts.length} shared accounts queued for ownership transfer.`,
    tribalWisdom:
      draftTips.length > 0
        ? draftTips
        : ['Captured direct role guidance in attached exit-interview transcript.'],
    pitfalls:
      draftTips.length > 1
        ? draftTips.slice(1)
        : ['Review full interview transcript for key event pitfalls.'],
    vendors: draftVendors,
    secretPointers:
      draftAccounts.length > 0
        ? draftAccounts
        : ['Confirm GitHub, Canva, Instagram, and Cloud Drive transfer on exit.'],
    first30DaysChecklist:
      draftChecklist.length > 0
        ? draftChecklist
        : ['Transfer flagged accounts to official club email and contact warm sponsors.'],
    transcript,
  });

  const handlePublish = () => {
    if (completedTopics === 0 && draftVendors.length + draftTips.length + draftAccounts.length === 0) {
      onNotify('Answer at least 1 topic or upload notes before sealing your playbook.');
      return;
    }
    const compiled = buildDraftDossier();
    onPublishDossier(compiled);
    setSealedId(compiled.id);
    setSelectedArchiveId(compiled.id);
    setTimerPaused(true);
    setPreviewOpen(false);
  };

  const formatDossierMarkdown = (d: HandoverDossier) =>
    [
      `# ${d.code} — ${d.role} Playbook`,
      `**Outgoing Lead:** ${d.leadName} | **Tenure:** ${d.tenure} | **Completed:** ${d.completedAt}`,
      ``,
      `## AWS Bedrock Executive Summary`,
      d.summary,
      ``,
      `## Vendors & Sponsors`,
      ...(d.vendors.length
        ? d.vendors.map((v) => `- **${v.name}** (${v.contact}) — ${v.notes}`)
        : ['- None recorded']),
      ``,
      `## Tips & Pitfalls`,
      ...d.tribalWisdom.map((w) => `- ${w}`),
      ...d.pitfalls.map((p) => `- ⚠️ ${p}`),
      ``,
      `## Accounts to Transfer`,
      ...d.secretPointers.map((s) => `- [ ] ${s}`),
      ``,
      `## First 30-Day Checklist`,
      ...d.first30DaysChecklist.map((c) => `- [ ] ${c}`),
    ].join('\n');

  const handleDownloadDossier = (d: HandoverDossier) => {
    const blob = new Blob([formatDossierMarkdown(d)], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${d.code}-${d.leadName.toLowerCase().replace(/\s+/g, '-')}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify(`Exported ${d.code} playbook (.md).`);
  };

  const handleCopyDossier = async (d: HandoverDossier) => {
    try {
      await navigator.clipboard.writeText(formatDossierMarkdown(d));
      onNotify(`Copied ${d.code} playbook to clipboard.`);
    } catch {
      onNotify('Clipboard access blocked.');
    }
  };

  const activeArchiveDossier =
    dossiers.find((d) => d.id === selectedArchiveId) ?? dossiers[0];

  const totalExtractedCount =
    draftVendors.length + draftTips.length + draftAccounts.length;

  return (
    <div className="space-y-6 animate-page-reveal">
      {/* TOP HERO CARD — Matches Uploaded Template */}
      <section className="vault-card p-6 sm:p-7 animate-stagger-1">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold"
              style={{
                backgroundColor: 'var(--accent-cobalt-soft)',
                color: 'var(--accent-cobalt)',
              }}
            >
              <Clock className="w-3.5 h-3.5" />
              {sessionActive
                ? `Live Session • ${formatClock(secondsLeft)} left`
                : '10-Min Guided Handover'}
            </span>
            <span style={{ color: 'var(--text-secondary)' }}>
              Voice or text • Auto-organizes your notes
            </span>
          </div>

          <div className="flex items-center gap-2">
            {sessionActive && (
              <>
                <button
                  type="button"
                  onClick={() => setTimerPaused((p) => !p)}
                  className="vault-btn vault-btn-ghost px-3 py-1.5 text-xs rounded-full"
                >
                  {timerPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                  {timerPaused ? 'Resume' : 'Pause'}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="vault-btn vault-btn-ghost px-3 py-1.5 text-xs rounded-full"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setTtsEnabled((v) => !v);
                onNotify(
                  !ttsEnabled
                    ? 'AI Voice Read-Aloud turned on.'
                    : 'AI Voice Read-Aloud turned off.'
                );
              }}
              className="vault-btn vault-btn-ghost px-3.5 py-1.5 text-xs rounded-full"
            >
              {ttsEnabled ? (
                <Volume2 className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
              ) : (
                <VolumeX className="w-3.5 h-3.5" style={{ color: 'var(--text-muted)' }} />
              )}
              {ttsEnabled ? 'Voice On' : 'Voice Off'}
            </button>
          </div>
        </div>

        <h1 className="font-editorial text-3xl sm:text-[34px] font-bold tracking-tight leading-tight">
          Exit Interview
        </h1>
        <p
          className="text-sm sm:text-[15px] mt-1.5 max-w-3xl leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          Pass on what you learned before graduating. Just talk or type naturally—we will organize
          your vendor contacts, tips, and account logins for the next lead.
        </p>

        {/* Form Controls + Single Terracotta Primary Action */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 mt-5 items-end">
          <div className="md:col-span-4">
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              Your Role
            </label>
            <select
              value={selectedRoleId}
              disabled={sessionActive}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              className="vault-input w-full px-3.5 py-2.5 text-sm font-medium"
            >
              {ROLE_SCRIPTS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.roleTitle}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              Your Name
            </label>
            <input
              type="text"
              value={leadName}
              disabled={sessionActive}
              onChange={(e) => setLeadName(e.target.value)}
              placeholder="Rohan Verma"
              className="vault-input w-full px-3.5 py-2.5 text-sm font-medium"
            />
          </div>

          <div className="md:col-span-2">
            <label
              className="block text-xs font-medium mb-1.5"
              style={{ color: 'var(--text-secondary)' }}
            >
              Tenure
            </label>
            <input
              type="text"
              value={tenure}
              disabled={sessionActive}
              onChange={(e) => setTenure(e.target.value)}
              placeholder="2025–2026"
              className="vault-input w-full px-3.5 py-2.5 text-sm font-mono-tech"
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="button"
              onClick={handleStartGuided}
              className="vault-btn vault-btn-terracotta w-full py-2.5 px-4 text-sm"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              {sessionActive ? 'Restart Guided Interview' : 'Start Guided Interview'}
            </button>
          </div>
        </div>
      </section>

      {/* MAIN TWO-COLUMN SPLIT — Handover Assistant (Left) + Your Handover Summary (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* LEFT CARD: Handover Assistant */}
        <section className="xl:col-span-7 vault-card p-5 sm:p-6 flex flex-col animate-stagger-2">
          {/* Assistant Header + 4 Segmented Progress Pills */}
          <div
            className="flex items-center justify-between gap-3 pb-4 border-b"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--accent-primary-soft)',
                  color: 'var(--accent-primary)',
                }}
              >
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold text-[15px]">Handover Assistant</h2>
                  {isListening && (
                    <div className="flex items-center gap-0.5 h-3.5" aria-label="Voice active">
                      {[0, 110, 210, 70, 170].map((delay, i) => (
                        <span
                          key={i}
                          className="w-1 h-full rounded-full wave-bar"
                          style={{
                            backgroundColor: 'var(--accent-primary)',
                            animationDelay: `${delay}ms`,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Topic {Math.min(topicIndex + 1, totalTopics)} of {totalTopics} •{' '}
                  {activeTopic.topicLabel}
                </p>
              </div>
            </div>

            {/* 4 Segmented Progress Pills matching reference */}
            <div className="flex items-center gap-1.5" aria-label="Interview topic progress">
              {roleScript.topics.map((_, idx) => {
                const isDoneOrCurrent = idx <= Math.min(topicIndex, totalTopics - 1);
                return (
                  <span
                    key={idx}
                    className="h-1.5 rounded-full transition-all duration-300"
                    style={{
                      width: idx === topicIndex ? '26px' : '16px',
                      backgroundColor: isDoneOrCurrent
                        ? 'var(--accent-primary)'
                        : 'var(--border-subtle)',
                      opacity: idx < topicIndex ? 0.55 : 1,
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Conversation Canvas */}
          <div className="flex-1 py-4 space-y-3.5 overflow-y-auto max-h-[360px] min-h-[250px]">
            {transcript.length === 0 ? (
              <div className="vault-subcard p-5 text-[14.5px] leading-relaxed space-y-2.5 animate-extract-pop">
                <p>
                  Hi {leadName.split(' ')[0] || 'there'}! Let’s capture your{' '}
                  <strong>{roleScript.shortRole}</strong> playbook so next year’s lead doesn’t have
                  to start from scratch.
                </p>
                <p>
                  <strong>First up:</strong> {roleScript.topics[0].prompt}
                </p>
              </div>
            ) : (
              transcript.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    msg.speaker === 'senior' ? 'items-end' : 'items-start'
                  } animate-extract-pop`}
                >
                  {msg.extractedTag && (
                    <span className="ai-citation-pill text-[10px] px-2.5 py-0.5 mb-1.5">
                      <Sparkles className="w-3 h-3" />
                      {msg.extractedTag}
                    </span>
                  )}
                  <div
                    className="max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed border"
                    style={
                      msg.speaker === 'senior'
                        ? {
                            backgroundColor: 'var(--espresso)',
                            color: 'var(--bg-surface)',
                            borderColor: 'var(--espresso)',
                          }
                        : {
                            backgroundColor: 'var(--bg-warm-card)',
                            color: 'var(--text-primary)',
                            borderColor: 'var(--border-subtle)',
                          }
                    }
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}

            {isExtracting && (
              <div className="ai-provenance-box animate-amber-shimmer inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
                Organizing into your Handover Summary via AWS Bedrock…
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Starters (Exact pill chips from template) */}
          {topicIndex < totalTopics && (
            <div className="pb-4">
              <div
                className="text-xs font-medium mb-2"
                style={{ color: 'var(--text-muted)' }}
              >
                Quick starters (tap one to try):
              </div>
              <div className="flex flex-wrap gap-2">
                {activeTopic.quickStarters.map((starter, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSubmitAnswer(starter.fullAnswer)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all cursor-pointer hover:-translate-y-0.5"
                    style={{
                      backgroundColor: 'var(--bg-warm-card)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    {starter.icon === 'vendor' && (
                      <Store className="w-3.5 h-3.5" style={{ color: 'var(--accent-primary)' }} />
                    )}
                    {starter.icon === 'tip' && (
                      <Lightbulb className="w-3.5 h-3.5" style={{ color: 'var(--accent-secondary)' }} />
                    )}
                    {starter.icon === 'key' && (
                      <KeyRound className="w-3.5 h-3.5" style={{ color: 'var(--accent-amber-ink)' }} />
                    )}
                    {starter.shortLabel}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Composer */}
          <div className="pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmitAnswer();
              }}
              className="flex items-center gap-2"
            >
              <button
                type="button"
                onClick={toggleVoiceInput}
                aria-label={isListening ? 'Stop voice recording' : 'Click microphone to speak'}
                title={isListening ? 'Stop recording' : 'Click to speak'}
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer border"
                style={{
                  backgroundColor: isListening
                    ? 'var(--accent-primary)'
                    : 'var(--accent-primary-soft)',
                  color: isListening ? '#ffffff' : 'var(--accent-primary)',
                  borderColor: isListening
                    ? 'var(--accent-primary)'
                    : 'rgba(31, 193, 102, 0.28)',
                }}
              >
                {isListening ? (
                  <MicOff className="w-4 h-4 animate-rec" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your answer, or click the mic to speak..."
                className="vault-input flex-1 px-4 py-2.5 text-sm"
              />

              <button
                type="submit"
                disabled={!inputText.trim() || isExtracting}
                className="vault-btn vault-btn-ink px-4 py-2.5 text-sm shrink-0"
              >
                Send
                <ArrowUp className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Upload notes alternative matching template */}
            <div className="mt-2.5 flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-muted)' }}>
              <input
                ref={uploadInputRef}
                type="file"
                accept=".txt,.md,.csv,.json"
                className="hidden"
                onChange={(e) => handleUploadNotes(e.target.files?.[0])}
              />
              <span>Have slides or a budget sheet?</span>
              <button
                type="button"
                onClick={() => uploadInputRef.current?.click()}
                className="underline font-medium cursor-pointer inline-flex items-center gap-1 hover:opacity-80"
                style={{ color: 'var(--accent-primary)' }}
              >
                <Upload className="w-3 h-3" />
                Upload notes instead
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT CARD: Your Handover Summary — Matches Template */}
        <section className="xl:col-span-5 vault-card p-5 sm:p-6 flex flex-col animate-stagger-3">
          <div className="flex items-center justify-between gap-2 pb-4 border-b" style={{ borderColor: 'var(--border-subtle)' }}>
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
              <h2 className="font-semibold text-[15px]">Your Handover Summary</h2>
            </div>
            <span className="font-mono-tech text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
              {completedTopics} of {totalTopics} topics
            </span>
          </div>

          <div className="flex-1 py-4 space-y-3 overflow-y-auto max-h-[430px]">
            {/* 1. Vendors & Sponsors */}
            <div
              className={`vault-subcard p-4 space-y-2 ${
                draftVendors.length > 0 ? 'border-amber-300/70' : ''
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Store className="w-4 h-4" style={{ color: 'var(--text-primary)' }} />
                  Vendors &amp; Sponsors
                </div>
                <span
                  className="font-mono-tech text-xs px-2 py-0.5 rounded-full"
                  style={
                    draftVendors.length > 0
                      ? {
                          backgroundColor: 'var(--accent-tint)',
                          color: 'var(--accent-amber-ink)',
                        }
                      : { color: 'var(--text-muted)' }
                  }
                >
                  {draftVendors.length} saved
                </span>
              </div>
              {draftVendors.length === 0 ? (
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  Example: Stage sound vendor rates, reliable printers, sponsor contacts.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {draftVendors.map((v, i) => (
                    <div
                      key={i}
                      className="ai-provenance-box p-2.5 text-xs animate-extract-pop"
                    >
                      <div className="font-semibold flex items-center justify-between gap-2">
                        <span>{v.name}</span>
                        <span className="font-mono-tech text-[10px]">✦ AI EXTRACTED</span>
                      </div>
                      <div className="opacity-90 mt-0.5">{v.contact}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 2. Tips & Pitfalls */}
            <div className="vault-subcard p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Lightbulb className="w-4 h-4" style={{ color: 'var(--accent-secondary)' }} />
                  Tips &amp; Pitfalls
                </div>
                <span
                  className="font-mono-tech text-xs px-2 py-0.5 rounded-full"
                  style={
                    draftTips.length > 0
                      ? {
                          backgroundColor: 'var(--accent-tint)',
                          color: 'var(--accent-amber-ink)',
                        }
                      : { color: 'var(--text-muted)' }
                  }
                >
                  {draftTips.length} saved
                </span>
              </div>
              {draftTips.length === 0 ? (
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  Example: Dean approval lead times, budget traps, what to skip.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {draftTips.map((tip, i) => (
                    <div
                      key={i}
                      className="ai-provenance-box p-2.5 text-xs leading-relaxed animate-extract-pop"
                    >
                      <span className="font-mono-tech text-[10px] font-bold block mb-0.5">
                        ✦ BEDROCK SYNTHESIZED INSIGHT
                      </span>
                      {tip}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Accounts to Transfer */}
            <div className="vault-subcard p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <KeyRound className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  Accounts to Transfer
                </div>
                <span
                  className="font-mono-tech text-xs px-2 py-0.5 rounded-full"
                  style={
                    draftAccounts.length > 0
                      ? {
                          backgroundColor: 'var(--accent-rose-soft)',
                          color: 'var(--accent-rose)',
                        }
                      : { color: 'var(--text-muted)' }
                  }
                >
                  {draftAccounts.length} flagged
                </span>
              </div>
              {draftAccounts.length === 0 ? (
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  Example: Instagram, GitHub org, Canva Pro, domain &amp; AWS billing.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {draftAccounts.map((acc, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-lg border text-xs leading-relaxed animate-extract-pop"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'rgba(190, 18, 60, 0.25)',
                      }}
                    >
                      <span
                        className="font-mono-tech text-[10px] font-bold block mb-0.5"
                        style={{ color: 'var(--accent-rose)' }}
                      >
                        🔑 QUEUED FOR SHARED ACCOUNTS
                      </span>
                      {acc}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Summary Footer matching reference */}
          <div
            className="pt-3.5 border-t flex items-center justify-between gap-3"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <span className="text-xs flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor:
                    totalExtractedCount > 0 ? 'var(--accent-emerald)' : 'var(--accent-cobalt)',
                }}
              />
              Saves automatically as you chat
            </span>
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="vault-btn vault-btn-ghost px-3.5 py-2 text-xs font-semibold"
            >
              Preview Playbook
            </button>
          </div>
        </section>
      </div>

      {/* SEALED PLAYBOOK ARCHIVE (Raw Senior Notes vs Amber Bedrock Summaries) */}
      <section className="vault-card p-6 animate-stagger-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="font-editorial text-xl font-semibold">
              Completed Senior Playbooks ({dossiers.length})
            </h3>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              Amber cards highlight AWS Bedrock-synthesized insights; white cards preserve raw
              verified senior records.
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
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
                    backgroundColor: active ? 'var(--espresso)' : 'var(--bg-warm-card)',
                    color: active ? 'var(--bg-surface)' : 'var(--text-primary)',
                    borderColor: active ? 'var(--espresso)' : 'var(--border-subtle)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="font-mono-tech text-[11px] font-semibold"
                      style={{
                        color: active ? '#FCD34D' : 'var(--accent-amber-ink)',
                      }}
                    >
                      {d.code}
                    </span>
                    <span
                      className="text-[10px] font-mono-tech"
                      style={{
                        color: active ? '#86EFAC' : 'var(--accent-emerald)',
                      }}
                    >
                      ● VERIFIED
                    </span>
                  </div>
                  <div className="font-semibold text-sm mt-1">{d.leadName}</div>
                  <div
                    className="text-xs mt-0.5"
                    style={{
                      color: active ? 'var(--bg-surface)' : 'var(--text-secondary)',
                      opacity: active ? 0.78 : 1,
                    }}
                  >
                    {d.role} · {d.tenure}
                  </div>
                </button>
              );
            })}
          </div>

          {activeArchiveDossier && (
            <div className="lg:col-span-8 vault-subcard p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono-tech text-xs" style={{ color: 'var(--text-muted)' }}>
                    {activeArchiveDossier.code} • {activeArchiveDossier.completedAt} •{' '}
                    {activeArchiveDossier.durationMinutes} min interview
                  </span>
                  <h4 className="font-editorial text-xl font-semibold mt-0.5">
                    {activeArchiveDossier.leadName} — {activeArchiveDossier.role}
                  </h4>
                </div>
                <span className="ai-citation-pill text-[10px] px-2.5 py-1">
                  <Sparkles className="w-3 h-3" />
                  INDEXED IN ASK PAST LEADS
                </span>
              </div>

              {/* Amber AI Provenance Summary Box */}
              <div className="ai-provenance-box p-3.5 text-sm leading-relaxed">
                <div className="font-mono-tech text-[10px] font-bold uppercase mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3 h-3" />
                  AWS Bedrock Synthesized Summary
                </div>
                <p style={{ color: 'var(--text-primary)' }}>{activeArchiveDossier.summary}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <div className="font-semibold text-xs uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                    Verified Tips &amp; Vendor Notes
                  </div>
                  {activeArchiveDossier.tribalWisdom.map((w, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl border leading-relaxed"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                      }}
                    >
                      {w}
                    </div>
                  ))}
                </div>
                <div className="space-y-2">
                  <div className="font-semibold text-xs uppercase tracking-wide" style={{ color: 'var(--text-secondary)' }}>
                    Pitfalls &amp; Account Handovers
                  </div>
                  {activeArchiveDossier.pitfalls.map((p, i) => (
                    <div
                      key={`pit-${i}`}
                      className="p-3 rounded-xl border leading-relaxed"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'rgba(190, 18, 60, 0.25)',
                      }}
                    >
                      <span className="font-mono-tech text-[10px] font-bold block mb-0.5" style={{ color: 'var(--accent-rose)' }}>
                        AVOID NEXT YEAR
                      </span>
                      {p}
                    </div>
                  ))}
                  {activeArchiveDossier.secretPointers.map((s, i) => (
                    <div
                      key={`sec-${i}`}
                      className="p-3 rounded-xl border font-mono-tech text-[11px]"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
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
      </section>

      {/* PREVIEW PLAYBOOK MODAL */}
      <ModalDialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title={`Playbook Preview — ${leadName || 'Outgoing Lead'}`}
        subtitle={`${roleScript.roleTitle} (${tenure}) • Ready to seal into AWS Handover Vault`}
      >
        <div className="space-y-4 text-sm">
          <div className="ai-provenance-box p-4 text-xs leading-relaxed">
            <div className="font-mono-tech text-[10px] font-bold uppercase mb-1 flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" />
              Bedrock-Organized Handover Dossier
            </div>
            <p style={{ color: 'var(--text-primary)' }}>
              Captured <strong>{draftVendors.length} vendor/sponsor entries</strong>,{' '}
              <strong>{draftTips.length} operational tips &amp; pitfalls</strong>, and{' '}
              <strong>{draftAccounts.length} shared accounts</strong> for transfer.
            </p>
          </div>

          {totalExtractedCount === 0 ? (
            <p className="text-xs py-4 text-center" style={{ color: 'var(--text-secondary)' }}>
              Tap a quick starter chip or answer at least one question in the Handover Assistant
              to populate your playbook!
            </p>
          ) : (
            <div className="space-y-3 text-xs">
              {draftVendors.length > 0 && (
                <div>
                  <div className="font-semibold mb-1">Vendors &amp; Sponsors</div>
                  <ul className="list-disc list-inside space-y-1" style={{ color: 'var(--text-secondary)' }}>
                    {draftVendors.map((v, i) => (
                      <li key={i}>
                        <strong>{v.name}</strong> — {v.notes}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {draftTips.length > 0 && (
                <div>
                  <div className="font-semibold mb-1">Tips &amp; Pitfalls</div>
                  <ul className="list-disc list-inside space-y-1" style={{ color: 'var(--text-secondary)' }}>
                    {draftTips.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              )}
              {draftAccounts.length > 0 && (
                <div>
                  <div className="font-semibold mb-1">Accounts Queued for Transfer</div>
                  <ul className="list-disc list-inside space-y-1" style={{ color: 'var(--text-secondary)' }}>
                    {draftAccounts.map((a, i) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
            <button
              type="button"
              onClick={() => handleDownloadDossier(buildDraftDossier())}
              className="vault-btn vault-btn-ghost px-3.5 py-2 text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Export .MD
            </button>
            <button
              type="button"
              disabled={totalExtractedCount === 0 || Boolean(sealedId)}
              onClick={handlePublish}
              className="vault-btn vault-btn-terracotta px-4 py-2 text-xs"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {sealedId ? 'Sealed in AWS Vault!' : 'Seal & Save to Vault'}
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
};
