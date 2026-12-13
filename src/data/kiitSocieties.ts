import {
  ActivityEvent,
  AlumniChatMessage,
  AlumniMentor,
  CredentialAsset,
  DecisionNode,
  HandoverDossier,
  RecruitmentDrive,
  SocietyCategory,
  SocietyEvent,
  SocietyProfile,
  SocietySocials,
} from '../types/vault';
import {
  SEED_ACTIVITIES,
  SEED_CREDENTIALS,
  SEED_DECISION_NODES,
  SEED_DOSSIERS,
} from './seedData';

export const ADMIN_CREDENTIALS = {
  email: 'admin@kiit.ac.in',
  passcode: 'KSAC-ADMIN-2026',
  displayName: 'KSAC Super Admin',
};

export const SOCIETY_CATEGORIES: SocietyCategory[] = [
  'Technical & Innovation',
  'Cultural & Performing Arts',
  'Literary & Debating',
  'Social & Global Impact',
  'Entrepreneurship & Finance',
  'Fest & Campus Chapters',
];

interface RawSocietySeed {
  id: string;
  name: string;
  shortName: string;
  category: SocietyCategory;
  tagline: string;
  passcode: string;
  coordinatorEmail: string;
  memberCount: number;
  established: string;
  socials?: SocietySocials;
  events?: SocietyEvent[];
  recruitmentDrives?: RecruitmentDrive[];
}

function defaultSocialsFor(raw: RawSocietySeed): SocietySocials {
  const handle = raw.id.replace(/[^a-z0-9]/g, '');
  const base: SocietySocials = {
    instagram: `https://instagram.com/${handle}_kiit`,
    linkedin: `https://linkedin.com/company/${raw.id}-kiit`,
    website: 'https://ksac.kiit.ac.in/',
  };
  if (raw.category === 'Technical & Innovation') {
    base.github = `https://github.com/kiit-${raw.id}`;
  }
  return { ...base, ...raw.socials };
}

function defaultEventsFor(raw: RawSocietySeed): SocietyEvent[] {
  if (raw.events && raw.events.length > 0) return raw.events;

  if (raw.category === 'Technical & Innovation') {
    return [
      {
        id: `${raw.id}-ev-1`,
        title: `${raw.shortName} Annual Tech Hackathon & Build Sprint`,
        dateOrSeason: 'Feb 2025 • KIIT FEST',
        type: 'Hackathon',
        footfall: '600+ builders',
        highlights: `Flagship 24-hour domain challenge hosted by ${raw.name} with industry jury & project showcase.`,
        status: 'Annual Flagship',
      },
      {
        id: `${raw.id}-ev-2`,
        title: `${raw.shortName} Hands-On Skill Bootcamp`,
        dateOrSeason: 'Oct 2025',
        type: 'Workshop',
        footfall: '350+ freshers',
        highlights: `Multi-day guided peer bootcamp introducing freshers to ${raw.tagline.toLowerCase()}.`,
        status: 'Completed',
      },
    ];
  }

  if (raw.category === 'Cultural & Performing Arts') {
    return [
      {
        id: `${raw.id}-ev-1`,
        title: `${raw.name} Annual Stage Showcase (KIIT FEST)`,
        dateOrSeason: 'Feb 2025 • KIIT FEST',
        type: 'Fest',
        footfall: '2,200+ audience',
        highlights: `Signature inter-university stage showcase and flagship performance wing under KSAC.`,
        status: 'Annual Flagship',
      },
      {
        id: `${raw.id}-ev-2`,
        title: `${raw.shortName} Fresher Spotlight & Workshop`,
        dateOrSeason: 'Sep 2025',
        type: 'Workshop',
        footfall: '400+ attendees',
        highlights: `Open-campus showcase introducing incoming batches to ${raw.name}'s training sessions.`,
        status: 'Completed',
      },
    ];
  }

  if (raw.category === 'Literary & Debating') {
    return [
      {
        id: `${raw.id}-ev-1`,
        title: `${raw.name} Annual Inter-Varsity Invitational`,
        dateOrSeason: 'Nov 2025',
        type: 'Competition',
        footfall: '450+ delegates',
        highlights: `National-level debating, literary & quizzing championship hosted at Campus 6 Auditorium.`,
        status: 'Annual Flagship',
      },
      {
        id: `${raw.id}-ev-2`,
        title: `${raw.shortName} Open Floor & Fresher Mic`,
        dateOrSeason: 'Aug 2025',
        type: 'Workshop',
        footfall: '300+ participants',
        highlights: `Interactive icebreaker session for 1st-year KIIT students ahead of induction drives.`,
        status: 'Completed',
      },
    ];
  }

  if (raw.category === 'Social & Global Impact') {
    return [
      {
        id: `${raw.id}-ev-1`,
        title: `${raw.name} Annual Bhubaneswar Impact Drive`,
        dateOrSeason: 'Jan 2025',
        type: 'Community Drive',
        footfall: '800+ beneficiaries',
        highlights: `Flagship Art of Giving & community empowerment drive led by ${raw.name} volunteers.`,
        status: 'Annual Flagship',
      },
      {
        id: `${raw.id}-ev-2`,
        title: `Campus Awareness & Sustainability Week`,
        dateOrSeason: 'Oct 2025',
        type: 'Community Drive',
        footfall: '1,100+ students',
        highlights: `Cross-campus outreach campaign across KIIT campuses & KISS partner communities.`,
        status: 'Completed',
      },
    ];
  }

  return [
    {
      id: `${raw.id}-ev-1`,
      title: `${raw.name} Flagship Summit & Case Challenge`,
      dateOrSeason: 'Feb 2025',
      type: 'Summit',
      footfall: '1,200+ participants',
      highlights: `Annual founder talks, pitching tracks & national competitions powered by ${raw.name}.`,
      status: 'Annual Flagship',
    },
  ];
}

function defaultRecruitmentsFor(raw: RawSocietySeed): RecruitmentDrive[] {
  if (raw.recruitmentDrives && raw.recruitmentDrives.length > 0) {
    return raw.recruitmentDrives;
  }

  if (raw.category === 'Technical & Innovation') {
    return [
      {
        id: `${raw.id}-rec-1`,
        title: `${raw.shortName} Annual Induction Drive (KSAC Cycle)`,
        cycle: 'Aug – Sep (Annual)',
        status: 'Annual (Aug–Sep)',
        roles: ['Web / App Dev', 'AI / ML & Systems', 'UI/UX Design', 'Content & PR'],
        rounds: [
          'Orientation & Tech Stack Showcase',
          'Take-Home Domain Task / GitHub Assignment',
          'Technical & HR Personal Interview (PI)',
        ],
        eligibility: '1st & 2nd Year KIIT B.Tech / MCA students',
        typicalIntake: '35–50 new inductees',
        notes: 'Tracked via KSAC portal & KIIT Nexus. GitHub portfolio or prototype strongly preferred.',
      },
    ];
  }

  if (raw.category === 'Cultural & Performing Arts') {
    return [
      {
        id: `${raw.id}-rec-1`,
        title: `${raw.name} Live Audition & Induction Drive`,
        cycle: 'Aug – Sep (Annual)',
        status: 'Annual (Aug–Sep)',
        roles: ['Performers / Artists', 'Stage Production', 'Media & Reels', 'Event Ops'],
        rounds: [
          'KSAC Orientation Showcase',
          'Live Practical Audition / Portfolio Review',
          'Callback Workshop & Final Panel Selection',
        ],
        eligibility: 'Open to all KIIT undergraduate & postgraduate batches',
        typicalIntake: '30–45 inductees',
        notes: 'Held at KSAC Student Activity Centre studios; bring prepared 90-second piece or portfolio.',
      },
    ];
  }

  return [
    {
      id: `${raw.id}-rec-1`,
      title: `${raw.name} Annual KSAC Recruitment Drive`,
      cycle: 'Aug – Sep (Annual)',
      status: 'Annual (Aug–Sep)',
      roles: ['Core Operations', 'Research & Strategy', 'Marketing & PR', 'Design & Media'],
      rounds: [
        'Club Orientation Session',
        'Task / Case Submission or Group Discussion',
        'Personal Interview (Domain + Culture Fit)',
      ],
      eligibility: '1st & 2nd Year KIIT students across all schools',
      typicalIntake: '25–40 inductees',
      notes: 'Mid-year lateral drives also open in January before KIIT FEST.',
    },
  ];
}

const RAW_KIIT_SOCIETIES: RawSocietySeed[] = [
  // 1. Technical & Innovation Societies
  {
    id: 'konnexions',
    name: 'Konnexions',
    shortName: 'KNX',
    category: 'Technical & Innovation',
    tagline: 'The Official IT, Web & Software Development Society of KIIT',
    passcode: 'KNX-2026',
    coordinatorEmail: 'konnexions@kiit.ac.in',
    memberCount: 240,
    established: '2014',
    socials: {
      instagram: 'https://instagram.com/konnexions_kiit',
      linkedin: 'https://linkedin.com/company/kiit-konnexions',
      github: 'https://github.com/kiit-konnexions',
      website: 'https://ksac.kiit.ac.in/',
    },
    events: [
      {
        id: 'knx-ev-1',
        title: 'KodeSphere — Flagship 24-Hr National Hackathon',
        dateOrSeason: 'Mar 2025 • Annual',
        type: 'Hackathon',
        footfall: '900+ developers',
        highlights: 'KIIT’s flagship student-led software hackathon covering Web3, Full-Stack, Cloud & GenAI tracks with sponsor hiring booths.',
        status: 'Annual Flagship',
      },
      {
        id: 'knx-ev-2',
        title: 'Konnexions Full-Stack & ML Winter Bootcamp',
        dateOrSeason: 'Nov 2025',
        type: 'Workshop',
        footfall: '520+ students',
        highlights: '4-week hands-on React, Node.js, Git/GitHub & Python ML bootcamp culminating in live demo day.',
        status: 'Completed',
      },
      {
        id: 'knx-ev-3',
        title: 'CodeRush Competitive Programming League',
        dateOrSeason: 'Jan 2026',
        type: 'Competition',
        footfall: '410+ coders',
        highlights: 'Rated DSA & algorithmic problem-solving contest preparing juniors for ICPC & placements.',
        status: 'Upcoming',
      },
    ],
    recruitmentDrives: [
      {
        id: 'knx-rec-1',
        title: 'Konnexions Annual Induction Drive 2025–26',
        cycle: 'Aug – Sep 2025',
        status: 'Annual (Aug–Sep)',
        roles: ['Web Dev', 'App Dev', 'AI / ML', 'UI/UX Design', 'Competitive Programming', 'PR & Content'],
        rounds: [
          'School of Computer Engineering Orientation',
          '7-Day GitHub Project / Figma Design Task Round',
          'Technical Code Review & HR Personal Interview',
        ],
        eligibility: '1st & 2nd Year B.Tech / MCA students',
        typicalIntake: '45–60 inductees (from 1,200+ applicants)',
        notes: 'Deployed PRs or live Vercel links during the Task Round boost shortlist odds by 3x.',
      },
      {
        id: 'knx-rec-2',
        title: 'KodeSphere Organizing Core & Sponsorship Lateral Drive',
        cycle: 'Jan 2026',
        status: 'Open',
        roles: ['DevOps / Cloud', 'Sponsorship Outreach', 'Design & Reels'],
        rounds: ['Portfolio Screening', '15-Min Rapid Core Panel'],
        eligibility: '2nd & 3rd Year KIIT students',
        typicalIntake: '12–15 lateral leads',
        notes: 'Focused on delivering KodeSphere 2026 portal, sponsor outreach & media.',
      },
    ],
  },
  {
    id: 'krs',
    name: 'KIIT Robotics Society (KRS)',
    shortName: 'KRS',
    category: 'Technical & Innovation',
    tagline: 'Robotics, Autonomous Hardware & Embedded Prototyping',
    passcode: 'KRS-2026',
    coordinatorEmail: 'krs@kiit.ac.in',
    memberCount: 210,
    established: '2012',
    socials: {
      instagram: 'https://instagram.com/krs_kiit',
      linkedin: 'https://linkedin.com/company/kiit-robotics-society',
      github: 'https://github.com/kiit-robotics-society',
      youtube: 'https://youtube.com/@KIITRoboticsSociety',
    },
    events: [
      {
        id: 'krs-ev-1',
        title: 'KIIT FEST Robotics Arena (RoboWars, RoboSoccer & Line Follower)',
        dateOrSeason: 'Feb 2025 • KIIT FEST',
        type: 'Competition',
        footfall: '1,400+ spectators & 85 bot teams',
        highlights: 'National inter-college combat robotics and autonomous maze-solver arena managed by KRS.',
        status: 'Annual Flagship',
      },
      {
        id: 'krs-ev-2',
        title: 'ABU Robocon National Prototype & ROS2 Workshop',
        dateOrSeason: 'Oct 2025',
        type: 'Workshop',
        footfall: '320+ engineering students',
        highlights: 'Hands-on Arduino, STM32, SolidWorks CAD & ROS2 autonomous navigation sprint.',
        status: 'Completed',
      },
    ],
    recruitmentDrives: [
      {
        id: 'krs-rec-1',
        title: 'KRS Annual Hardware & Embedded Induction Drive',
        cycle: 'Aug – Sep 2025',
        status: 'Annual (Aug–Sep)',
        roles: ['Embedded Systems', 'Mechanical / CAD', 'ROS & Computer Vision', 'Web & Sponsorships'],
        rounds: [
          'KRS Lab Demo & Bot Orientation',
          'Circuit / CAD / Code Aptitude Screening',
          'Hands-on Component Triage & Technical PI',
        ],
        eligibility: '1st & 2nd Year students (all engineering schools)',
        typicalIntake: '40–50 inductees',
        notes: 'No prior hardware kit required—KRS provides lab kits during the 2-week fresher bootcamp.',
      },
    ],
  },
  {
    id: 'iot-lab',
    name: 'IoT Lab KIIT',
    shortName: 'IOT',
    category: 'Technical & Innovation',
    tagline: 'Internet of Things, Edge AI & Smart Campus Systems',
    passcode: 'IOT-2026',
    coordinatorEmail: 'iotlab@kiit.ac.in',
    memberCount: 185,
    established: '2017',
    socials: {
      instagram: 'https://instagram.com/iotlab.kiit',
      linkedin: 'https://linkedin.com/company/iot-lab-kiit',
      github: 'https://github.com/iot-lab-kiit',
      website: 'https://iotkiit.in/',
    },
    events: [
      {
        id: 'iot-ev-1',
        title: 'Hack the IoT — KIIT FEST Hardware-Cloud Hackathon',
        dateOrSeason: 'Feb 2025 • KIIT FEST',
        type: 'Hackathon',
        footfall: '550+ participants',
        highlights: 'ESP32, MQTT, Blynk/AWS IoT Core & Edge AI prototyping hackathon under School of Computer Engineering.',
        status: 'Annual Flagship',
      },
      {
        id: 'iot-ev-2',
        title: 'Innovance — Annual Tech Symposium & Project Expo',
        dateOrSeason: 'Nov 2025',
        type: 'Summit',
        footfall: '700+ attendees',
        highlights: 'Live smart-campus hardware demos, PCB design clinics & research paper mentoring.',
        status: 'Completed',
      },
    ],
    recruitmentDrives: [
      {
        id: 'iot-rec-1',
        title: 'IoT Lab Annual Recruitment Drive',
        cycle: 'Aug – Sep 2025',
        status: 'Annual (Aug–Sep)',
        roles: ['IoT & Embedded', 'Full-Stack Web/App', 'AI/ML & Edge Vision', 'UI/UX & Content'],
        rounds: [
          'Orientation at IoT Lab Center of Excellence',
          'Domain-Specific Project Task (7 days)',
          'Technical + Culture Interview',
        ],
        eligibility: '1st & 2nd Year KIIT students',
        typicalIntake: '35–45 inductees',
        notes: 'Includes dedicated research paper & patent mentorship tracks for selected members.',
      },
    ],
  },
  {
    id: 'cybervault',
    name: 'CyberVault KIIT',
    shortName: 'CYB',
    category: 'Technical & Innovation',
    tagline: 'Cybersecurity, CTF Competitions & Ethical Hacking',
    passcode: 'CYB-2026',
    coordinatorEmail: 'cybervault@kiit.ac.in',
    memberCount: 160,
    established: '2019',
    socials: {
      instagram: 'https://instagram.com/cybervault_kiit',
      linkedin: 'https://linkedin.com/company/cybervault-kiit',
      github: 'https://github.com/cybervault-kiit',
    },
    events: [
      {
        id: 'cyb-ev-1',
        title: 'VaultCTF — Inter-College Capture The Flag',
        dateOrSeason: 'Oct 2025',
        type: 'Competition',
        footfall: '480+ players (140 teams)',
        highlights: 'Jeopardy-style CTF spanning Web Exploitation, Forensics, Cryptography, OSINT & Binary Pwn.',
        status: 'Annual Flagship',
      },
      {
        id: 'cyb-ev-2',
        title: 'OWASP Top 10 & Bug Bounty Hands-On Lab',
        dateOrSeason: 'Jan 2026',
        type: 'Workshop',
        footfall: '290+ students',
        highlights: 'Live Burp Suite, Kali Linux & responsible disclosure training session.',
        status: 'Upcoming',
      },
    ],
    recruitmentDrives: [
      {
        id: 'cyb-rec-1',
        title: 'CyberVault Induction & Mini-CTF Drive',
        cycle: 'Sep 2025',
        status: 'Annual (Aug–Sep)',
        roles: ['Red Team / WebSec', 'Forensics & OSINT', 'DevSecOps', 'Design & Community'],
        rounds: ['Beginner-Friendly 24h Mini-CTF', 'Write-up Review & Technical PI'],
        eligibility: '1st, 2nd & 3rd Year KIIT students',
        typicalIntake: '30–35 members',
        notes: 'Clear write-ups explaining your thought process matter more than solving every flag.',
      },
    ],
  },
  {
    id: 'kgds',
    name: 'KIIT Game Development Society (KGDS)',
    shortName: 'KGDS',
    category: 'Technical & Innovation',
    tagline: 'Unity, Unreal Engine, 3D Art & Game Jams',
    passcode: 'KGDS-2026',
    coordinatorEmail: 'kgds@kiit.ac.in',
    memberCount: 120,
    established: '2020',
  },
  {
    id: 'kiit-electrical',
    name: 'KIIT Electrical Society',
    shortName: 'KES',
    category: 'Technical & Innovation',
    tagline: 'Core Electrical Systems, EV Powertrains & Smart Grids',
    passcode: 'KES-2026',
    coordinatorEmail: 'electrical.soc@kiit.ac.in',
    memberCount: 135,
    established: '2015',
  },
  {
    id: 'kiit-automobile',
    name: 'KIIT Automobile Society',
    shortName: 'KAS',
    category: 'Technical & Innovation',
    tagline: 'Formula Student, BAJA SAE & Automotive Engineering',
    passcode: 'KAS-2026',
    coordinatorEmail: 'automobile.soc@kiit.ac.in',
    memberCount: 150,
    established: '2013',
  },
  {
    id: 'apogeio',
    name: 'Apogeio',
    shortName: 'APO',
    category: 'Technical & Innovation',
    tagline: 'The Aeronautical, UAV & Aeromodelling Society',
    passcode: 'APO-2026',
    coordinatorEmail: 'apogeio@kiit.ac.in',
    memberCount: 110,
    established: '2016',
  },
  {
    id: 'kiit-civil',
    name: 'KIIT Society For Civil Engineers',
    shortName: 'KSCE',
    category: 'Technical & Innovation',
    tagline: 'Structural Design, Urban Infrastructure & Surveying',
    passcode: 'KSCE-2026',
    coordinatorEmail: 'civil.soc@kiit.ac.in',
    memberCount: 130,
    established: '2015',
  },
  {
    id: 'mlsa-kiit',
    name: 'Microsoft Learn Student Ambassadors (MLSA KIIT)',
    shortName: 'MLSA',
    category: 'Technical & Innovation',
    tagline: 'Cloud Computing, Azure, AI Hackathons & Tech Bootcamps',
    passcode: 'MLSA-2026',
    coordinatorEmail: 'mlsa@kiit.ac.in',
    memberCount: 220,
    established: '2019',
    socials: {
      instagram: 'https://instagram.com/mlsakiit',
      linkedin: 'https://linkedin.com/company/msackiit',
      github: 'https://github.com/MLSAKIIT',
      website: 'https://mlsakiit.com/',
    },
    events: [
      {
        id: 'mlsa-ev-1',
        title: 'EyeSpy / StarkExpo — Flagship Cloud & AI Hackathon',
        dateOrSeason: 'Feb 2025 • Annual',
        type: 'Hackathon',
        footfall: '850+ developers',
        highlights: 'Azure OpenAI, GitHub Copilot & full-stack innovation sprint judged by Microsoft engineers.',
        status: 'Annual Flagship',
      },
      {
        id: 'mlsa-ev-2',
        title: 'Git & Open-Source Hacktoberfest Study Jam',
        dateOrSeason: 'Oct 2025',
        type: 'Workshop',
        footfall: '600+ freshers',
        highlights: 'Guided first PR workshop & Microsoft Cloud Skills Challenge cohort.',
        status: 'Completed',
      },
    ],
    recruitmentDrives: [
      {
        id: 'mlsa-rec-1',
        title: 'MLSA KIIT Annual Core & Associate Recruitment',
        cycle: 'Aug – Sep 2025',
        status: 'Annual (Aug–Sep)',
        roles: ['Cloud & Dev', 'AI / ML', 'UI/UX & Graphic Design', 'Broadcast & Video', 'PR & Sponsorship'],
        rounds: ['Application Form', 'Domain Practical Task', 'Panel Interview'],
        eligibility: '1st & 2nd Year KIIT students',
        typicalIntake: '40–50 associates',
        notes: 'Active open-source contributions and strong design/video reels stand out.',
      },
    ],
  },
  {
    id: 'gdg-kiit',
    name: 'GDG on Campus KIIT (GDSC)',
    shortName: 'GDG',
    category: 'Technical & Innovation',
    tagline: 'Google Developer Technologies, Android, Cloud & Solution Challenge',
    passcode: 'GDG-2026',
    coordinatorEmail: 'gdg@kiit.ac.in',
    memberCount: 260,
    established: '2018',
    socials: {
      instagram: 'https://instagram.com/gdg_kiit',
      linkedin: 'https://linkedin.com/company/gdsc-kiit',
      github: 'https://github.com/GDSC-KIIT',
    },
    events: [
      {
        id: 'gdg-ev-1',
        title: 'Android Droid Days & GenAI Study Jams',
        dateOrSeason: 'Oct – Nov 2025',
        type: 'Workshop',
        footfall: '780+ students',
        highlights: 'Kotlin/Jetpack Compose, Firebase, Flutter & Google Cloud GenAI certification sprint.',
        status: 'Annual Flagship',
      },
      {
        id: 'gdg-ev-2',
        title: 'Google Solution Challenge KIIT Demo Day',
        dateOrSeason: 'Mar 2025',
        type: 'Hackathon',
        footfall: '420+ builders',
        highlights: 'UN SDG-aligned student startups mentored by GDEs and alumni engineers.',
        status: 'Completed',
      },
    ],
  },
  {
    id: 'aisoc-kiit',
    name: 'AISoC — KIIT AI Society',
    shortName: 'AISOC',
    category: 'Technical & Innovation',
    tagline: 'Machine Learning, Generative AI & Research Reading Groups',
    passcode: 'AISOC-2026',
    coordinatorEmail: 'aisoc@kiit.ac.in',
    memberCount: 195,
    established: '2022',
  },
  {
    id: 'acm-kiit',
    name: 'ACM KIIT Student Chapter',
    shortName: 'ACM',
    category: 'Technical & Innovation',
    tagline: 'Competitive Programming, ICPC Prep & Computing Research',
    passcode: 'ACM-2026',
    coordinatorEmail: 'acm@kiit.ac.in',
    memberCount: 175,
    established: '2016',
  },
  {
    id: 'ieee-kiit',
    name: 'IEEE KIIT Student Branch',
    shortName: 'IEEE',
    category: 'Technical & Innovation',
    tagline: 'IEEE Technical Publications, Robotics & Signal Processing',
    passcode: 'IEEE-2026',
    coordinatorEmail: 'ieee@kiit.ac.in',
    memberCount: 190,
    established: '2014',
  },

  // 2. Cultural & Performing Arts Societies
  {
    id: 'korus',
    name: 'Korus',
    shortName: 'KOR',
    category: 'Cultural & Performing Arts',
    tagline: 'The Official Music & Dance Society of KIIT University',
    passcode: 'KOR-2026',
    coordinatorEmail: 'korus@kiit.ac.in',
    memberCount: 230,
    established: '2011',
    socials: {
      instagram: 'https://instagram.com/korus_kiit',
      linkedin: 'https://linkedin.com/company/korus-kiit',
      youtube: 'https://youtube.com/@KorusKIIT',
    },
    events: [
      {
        id: 'kor-ev-1',
        title: 'KIIT FEST Battle of Bands & Do-U Crew Dance Finale',
        dateOrSeason: 'Feb 2025 • KIIT FEST',
        type: 'Fest',
        footfall: '5,000+ live audience',
        highlights: 'Flagship cultural concert, classical fusion, hip-hop choreography (Do-U Crew) & inter-university wins.',
        status: 'Annual Flagship',
      },
      {
        id: 'kor-ev-2',
        title: 'Unplugged Acoustic Night @ KSAC Lawn',
        dateOrSeason: 'Nov 2025',
        type: 'Fest',
        footfall: '1,200+ students',
        highlights: 'Open-air vocal & instrumental jam evening celebrating fresh inductees.',
        status: 'Completed',
      },
    ],
    recruitmentDrives: [
      {
        id: 'kor-rec-1',
        title: 'Korus Annual Music & Dance Auditions',
        cycle: 'Aug – Sep 2025',
        status: 'Annual (Aug–Sep)',
        roles: ['Vocalists (Classical/Western)', 'Instrumentalists', 'Hip-Hop / Contemporary Dance', 'Sound & Production'],
        rounds: ['Open Audition Slot (2 mins)', 'Group Sync / Jam Callback', 'Final KSAC Panel'],
        eligibility: 'All KIIT batches',
        typicalIntake: '40–55 performers',
        notes: 'Auditions run across 3 evenings at KSAC Campus 13; bring backing track on USB/phone.',
      },
    ],
  },
  {
    id: 'kalakaar',
    name: 'Kalakaar',
    shortName: 'KAL',
    category: 'Cultural & Performing Arts',
    tagline: 'The Dramatic Society — Stage Plays, Nukkad Natak & Acting',
    passcode: 'KAL-2026',
    coordinatorEmail: 'kalakaar@kiit.ac.in',
    memberCount: 170,
    established: '2011',
    socials: {
      instagram: 'https://instagram.com/kalakaar_kiit',
      linkedin: 'https://linkedin.com/company/kalakaar-kiit',
      youtube: 'https://youtube.com/@KalakaarKIIT',
    },
    events: [
      {
        id: 'kal-ev-1',
        title: 'Rangmanch & National Nukkad Natak Showcase',
        dateOrSeason: 'Feb 2025 • KIIT FEST',
        type: 'Competition',
        footfall: '1,800+ audience',
        highlights: 'High-impact street theatre & proscenium plays competing at IIT/NIT cultural circuits.',
        status: 'Annual Flagship',
      },
    ],
  },
  {
    id: 'kreative-eye',
    name: 'Kreative Eye',
    shortName: 'KE',
    category: 'Cultural & Performing Arts',
    tagline: 'The Official Photography, Cinematography & Visual Arts Society',
    passcode: 'KE-2026',
    coordinatorEmail: 'kreativeeye@kiit.ac.in',
    memberCount: 190,
    established: '2012',
    socials: {
      instagram: 'https://instagram.com/kreative_eye_kiit',
      linkedin: 'https://linkedin.com/company/kreative-eye-kiit',
      youtube: 'https://youtube.com/@KreativeEyeKIIT',
    },
    events: [
      {
        id: 'ke-ev-1',
        title: 'FrameShift — Annual Photography Exhibition & Old-Town Photowalk',
        dateOrSeason: 'Nov 2025',
        type: 'Fest',
        footfall: '950+ visitors',
        highlights: 'Curated photo gallery, documentary reels & official KIIT FEST aftermovie production.',
        status: 'Annual Flagship',
      },
    ],
  },
  {
    id: 'kzarshion',
    name: 'Kzarshion',
    shortName: 'KZR',
    category: 'Cultural & Performing Arts',
    tagline: 'The Fashion, Styling & Runway Choreography Society',
    passcode: 'KZR-2026',
    coordinatorEmail: 'kzarshion@kiit.ac.in',
    memberCount: 145,
    established: '2014',
  },
  {
    id: 'keurig',
    name: 'Keurig',
    shortName: 'KEU',
    category: 'Cultural & Performing Arts',
    tagline: 'The Culinary Arts, Food Culture & Campus Gastronomy Society',
    passcode: 'KEU-2026',
    coordinatorEmail: 'keurig@kiit.ac.in',
    memberCount: 115,
    established: '2016',
  },
  {
    id: 'kiit-film-society',
    name: 'KIIT Film Society',
    shortName: 'KFS',
    category: 'Cultural & Performing Arts',
    tagline: 'Short Films, Screenwriting, Direction & Cinema Appreciation',
    passcode: 'KFS-2026',
    coordinatorEmail: 'filmsociety@kiit.ac.in',
    memberCount: 140,
    established: '2015',
  },
  {
    id: 'kraftovity',
    name: 'Kraftovity',
    shortName: 'KRF',
    category: 'Cultural & Performing Arts',
    tagline: 'The Fine Arts, Sketching, Installations & Craft Society',
    passcode: 'KRF-2026',
    coordinatorEmail: 'kraftovity@kiit.ac.in',
    memberCount: 130,
    established: '2014',
  },
  {
    id: 'spic-macay',
    name: 'SPIC MACAY KIIT',
    shortName: 'SPIC',
    category: 'Cultural & Performing Arts',
    tagline: 'Promoting Indian Classical Music, Dance & Cultural Heritage',
    passcode: 'SPIC-2026',
    coordinatorEmail: 'spicmacay@kiit.ac.in',
    memberCount: 110,
    established: '2012',
  },

  // 3. Literary, Debating & Intellectual Societies
  {
    id: 'qutopia',
    name: 'Qutopia',
    shortName: 'QUT',
    category: 'Literary & Debating',
    tagline: 'The Official Quizzing Society of KIIT University',
    passcode: 'QUT-2026',
    coordinatorEmail: 'qutopia@kiit.ac.in',
    memberCount: 165,
    established: '2011',
    socials: {
      instagram: 'https://instagram.com/qutopia_kiit',
      linkedin: 'https://linkedin.com/company/qutopia-kiit',
    },
    events: [
      {
        id: 'qut-ev-1',
        title: 'Launchpad — Flagship Fresher Quizzing Carnival',
        dateOrSeason: 'Sep 2025',
        type: 'Competition',
        footfall: '650+ quizzers',
        highlights: 'Qutopia’s signature induction trivia fest featuring MELA, BizTech & General quiz finals.',
        status: 'Annual Flagship',
      },
      {
        id: 'qut-ev-2',
        title: 'Udghosh National Open Quiz (KIIT FEST)',
        dateOrSeason: 'Feb 2025',
        type: 'Competition',
        footfall: '500+ teams',
        highlights: 'Flagship inter-college quizzing tournament hosted by renowned national quizmasters.',
        status: 'Completed',
      },
    ],
  },
  {
    id: 'kronicle',
    name: 'Kronicle',
    shortName: 'KRN',
    category: 'Literary & Debating',
    tagline: 'The Debating, Public Speaking & Literary Society',
    passcode: 'KRN-2026',
    coordinatorEmail: 'kronicle@kiit.ac.in',
    memberCount: 160,
    established: '2012',
    socials: {
      instagram: 'https://instagram.com/kronicle_kiit',
      linkedin: 'https://linkedin.com/company/kronicle-kiit',
    },
    events: [
      {
        id: 'krn-ev-1',
        title: 'Pratijja — National Asian Parliamentary Debate',
        dateOrSeason: 'Nov 2025',
        type: 'Competition',
        footfall: '480+ debaters & adjudicators',
        highlights: 'One of Eastern India’s premier parliamentary debating tournaments hosted annually by Kronicle.',
        status: 'Annual Flagship',
      },
    ],
  },
  {
    id: 'kalliope',
    name: 'Kalliope',
    shortName: 'KLP',
    category: 'Literary & Debating',
    tagline: 'The Anchoring, Oratory & Stage Emceeing Society',
    passcode: 'KLP-2026',
    coordinatorEmail: 'kalliope@kiit.ac.in',
    memberCount: 125,
    established: '2014',
  },
  {
    id: 'kiit-wordsmith',
    name: 'KIIT Wordsmith',
    shortName: 'WRD',
    category: 'Literary & Debating',
    tagline: 'The Official Creative Writing, Poetry & Editorial Society',
    passcode: 'WRD-2026',
    coordinatorEmail: 'wordsmith@kiit.ac.in',
    memberCount: 140,
    established: '2015',
  },
  {
    id: 'khwahishein',
    name: 'Khwahishein',
    shortName: 'KHW',
    category: 'Literary & Debating',
    tagline: 'The Hindi Literary, Shayari & Cultural Expression Society',
    passcode: 'KHW-2026',
    coordinatorEmail: 'khwahishein@kiit.ac.in',
    memberCount: 135,
    established: '2016',
  },
  {
    id: 'tedx-kiit',
    name: 'TEDxKIITUniversity',
    shortName: 'TEDX',
    category: 'Literary & Debating',
    tagline: 'Independently Organized TEDx Talks & Ideas Worth Spreading',
    passcode: 'TEDX-2026',
    coordinatorEmail: 'tedx@kiit.ac.in',
    memberCount: 120,
    established: '2016',
    socials: {
      instagram: 'https://instagram.com/tedxkiituniversity',
      linkedin: 'https://linkedin.com/company/tedxkiituniversity',
      youtube: 'https://youtube.com/@TEDx',
      website: 'https://tedxkiituniversity.in/',
    },
    events: [
      {
        id: 'tedx-ev-1',
        title: 'TEDxKIITUniversity Annual Mainstage Edition',
        dateOrSeason: 'Feb 2025 • Annual',
        type: 'Summit',
        footfall: '1,000+ attendees',
        highlights: 'Licensed TEDx conference hosting founders, artists, scientists & changemakers with globally published talks.',
        status: 'Annual Flagship',
      },
    ],
  },
  {
    id: 'mun-soc',
    name: 'KIIT MUN Society (MUN-SOC)',
    shortName: 'MUN',
    category: 'Literary & Debating',
    tagline: 'Model United Nations, Diplomacy & International Affairs',
    passcode: 'MUN-2026',
    coordinatorEmail: 'munsoc@kiit.ac.in',
    memberCount: 210,
    established: '2013',
    socials: {
      instagram: 'https://instagram.com/kiitmun',
      linkedin: 'https://linkedin.com/company/kiit-international-mun',
      website: 'https://kiitmun.org/',
    },
    events: [
      {
        id: 'mun-ev-1',
        title: 'KIIT International Model United Nations (KIIT MUN)',
        dateOrSeason: 'Oct 2025 • Annual',
        type: 'Summit',
        footfall: '2,000+ international & national delegates',
        highlights: 'One of the world’s largest student-run MUN conferences featuring 18+ UN committees & global executive board.',
        status: 'Annual Flagship',
      },
    ],
  },

  // 4. Social Service & Global Communities
  {
    id: 'khwaab',
    name: 'Khwaab',
    shortName: 'KWB',
    category: 'Social & Global Impact',
    tagline: 'The Social Service Society Inspired by the Art of Giving',
    passcode: 'KWB-2026',
    coordinatorEmail: 'khwaab@kiit.ac.in',
    memberCount: 250,
    established: '2013',
    socials: {
      instagram: 'https://instagram.com/khwaab_kiit',
      linkedin: 'https://linkedin.com/company/khwaab-kiit',
    },
    events: [
      {
        id: 'kwb-ev-1',
        title: 'Art of Giving Education & Winter Warmth Drive',
        dateOrSeason: 'Dec 2025',
        type: 'Community Drive',
        footfall: '1,200+ children & families',
        highlights: 'Weekend teaching drives, health camps & SIH-winning community innovation initiatives.',
        status: 'Annual Flagship',
      },
    ],
  },
  {
    id: 'kamakshi-heforshe',
    name: 'Kamakshi & HeForShe',
    shortName: 'KAM',
    category: 'Social & Global Impact',
    tagline: 'Gender Equality, Leadership & Social Advocacy Forum',
    passcode: 'KAM-2026',
    coordinatorEmail: 'kamakshi@kiit.ac.in',
    memberCount: 155,
    established: '2016',
  },
  {
    id: 'kiit-intl',
    name: 'KIIT International Student Society',
    shortName: 'KISS-I',
    category: 'Social & Global Impact',
    tagline: 'Cross-Cultural Exchange & Global Student Community',
    passcode: 'INTL-2026',
    coordinatorEmail: 'international.soc@kiit.ac.in',
    memberCount: 180,
    established: '2015',
  },
  {
    id: 'kiit-animal-env',
    name: 'KIIT Animal & Environment Welfare Society',
    shortName: 'KAEWS',
    category: 'Social & Global Impact',
    tagline: 'Campus Animal Care, Sustainability & Green Initiatives',
    passcode: 'KAEWS-2026',
    coordinatorEmail: 'kaews@kiit.ac.in',
    memberCount: 145,
    established: '2017',
  },
  {
    id: 'enactus-kiit',
    name: 'Enactus KIIT-KISS',
    shortName: 'ENAC',
    category: 'Social & Global Impact',
    tagline: 'Social Entrepreneurship & Community Livelihood Projects',
    passcode: 'ENAC-2026',
    coordinatorEmail: 'enactus@kiit.ac.in',
    memberCount: 160,
    established: '2015',
    socials: {
      instagram: 'https://instagram.com/enactus_kiitkiss',
      linkedin: 'https://linkedin.com/company/enactus-kiit-kiss',
    },
    events: [
      {
        id: 'enac-ev-1',
        title: 'Project Siddhi & Enactus National Showcase',
        dateOrSeason: 'Jul 2025 • Annual',
        type: 'Community Drive',
        footfall: '500+ community artisans & partners',
        highlights: 'Sustainable micro-enterprise initiatives empowering local artisans around Bhubaneswar & KISS.',
        status: 'Annual Flagship',
      },
    ],
  },
  {
    id: 'kshitij',
    name: 'KSHITIJ',
    shortName: 'KSH',
    category: 'Social & Global Impact',
    tagline: 'Mindfulness, Self-Development & Holistic Wellbeing Society',
    passcode: 'KSH-2026',
    coordinatorEmail: 'kshitij@kiit.ac.in',
    memberCount: 130,
    established: '2017',
  },

  // 5. Entrepreneurship, Marketing & Finance
  {
    id: 'fed-kiit',
    name: 'FED — Federation of Entrepreneurship Development',
    shortName: 'FED',
    category: 'Entrepreneurship & Finance',
    tagline: 'Startup Ecosystem, Founder Summits & Venture Incubation',
    passcode: 'FED-2026',
    coordinatorEmail: 'fed@kiit.ac.in',
    memberCount: 225,
    established: '2018',
    socials: {
      instagram: 'https://instagram.com/fedkiit',
      linkedin: 'https://linkedin.com/company/fedkiit/',
      website: 'https://fedkiit.com/',
    },
    events: [
      {
        id: 'fed-ev-1',
        title: 'Omega — Flagship Startup Pitch & Innovation Conclave',
        dateOrSeason: 'Feb 2025 • Annual',
        type: 'Summit',
        footfall: '1,400+ founders & students',
        highlights: 'Flagship venture competition partnered with KIIT-TBI featuring VC office hours & seed mentorship.',
        status: 'Annual Flagship',
      },
      {
        id: 'fed-ev-2',
        title: 'SkillHunt — Product, Marketing & Tech Sprint',
        dateOrSeason: 'Oct 2025',
        type: 'Workshop',
        footfall: '580+ students',
        highlights: 'Hands-on MVP building, GTM strategy & pitch-deck teardown bootcamp.',
        status: 'Completed',
      },
    ],
    recruitmentDrives: [
      {
        id: 'fed-rec-1',
        title: 'FED Annual Multi-Domain Recruitment Drive',
        cycle: 'Aug – Sep 2025',
        status: 'Annual (Aug–Sep)',
        roles: ['Tech & Product', 'Creative & UI/UX', 'Marketing & PR', 'Operations & Sponsorships'],
        rounds: ['Online Form + Task Submission', 'Group Discussion / Case Pitch', 'Executive Panel PI'],
        eligibility: '1st & 2nd Year KIIT students',
        typicalIntake: '40–50 members',
        notes: 'High ownership culture working directly alongside KIIT-TBI startups.',
      },
    ],
  },
  {
    id: 'kraya-kuber',
    name: 'Kraya & Kuber',
    shortName: 'KK',
    category: 'Entrepreneurship & Finance',
    tagline: 'The Marketing, Consulting & Finance Society of KIIT',
    passcode: 'KK-2026',
    coordinatorEmail: 'krayakuber@kiit.ac.in',
    memberCount: 190,
    established: '2016',
    socials: {
      instagram: 'https://instagram.com/krayakuber_kiit',
      linkedin: 'https://linkedin.com/company/kraya-and-kuber-kiit',
    },
    events: [
      {
        id: 'kk-ev-1',
        title: 'Brand Wars & Dalal Street Mock Stock Arena',
        dateOrSeason: 'Nov 2025',
        type: 'Competition',
        footfall: '720+ participants',
        highlights: 'Live simulated equity trading & real-world brand turnaround case competition.',
        status: 'Annual Flagship',
      },
    ],
  },
  {
    id: 'kiit-ecell',
    name: 'KIIT E-Cell',
    shortName: 'ECELL',
    category: 'Entrepreneurship & Finance',
    tagline: 'Entrepreneurship Cell, E-Summit & Hult Prize KIIT',
    passcode: 'ECELL-2026',
    coordinatorEmail: 'ecell@kiit.ac.in',
    memberCount: 235,
    established: '2013',
    socials: {
      instagram: 'https://instagram.com/ecell_kiit',
      linkedin: 'https://linkedin.com/company/kiit-e-cell',
      website: 'https://kiitecell.org/',
    },
    events: [
      {
        id: 'ecell-ev-1',
        title: 'KIIT E-Summit — Flagship Annual Entrepreneurship Summit',
        dateOrSeason: 'Mar 2025 • Annual',
        type: 'Summit',
        footfall: '3,000+ attendees & 60+ startups',
        highlights: 'Eastern India’s flagship student startup summit featuring keynotes, I-Camp (Internship Camp) & pitch funding.',
        status: 'Annual Flagship',
      },
      {
        id: 'ecell-ev-2',
        title: 'Hult Prize KIIT On-Campus Qualifier',
        dateOrSeason: 'Jan 2026',
        type: 'Competition',
        footfall: '450+ social entrepreneurs',
        highlights: 'Official KIIT qualifier for the global $1M Hult Prize social venture challenge.',
        status: 'Upcoming',
      },
    ],
    recruitmentDrives: [
      {
        id: 'ecell-rec-1',
        title: 'KIIT E-Cell Annual Induction & I-Camp Core Drive',
        cycle: 'Aug – Sep 2025',
        status: 'Annual (Aug–Sep)',
        roles: ['Corporate Relations', 'Tech & Web', 'Design & Media', 'Research & Content', 'Event Ops'],
        rounds: ['Orientation Session', 'Case / Portfolio Assignment', 'Personal Interview'],
        eligibility: '1st & 2nd Year KIIT students',
        typicalIntake: '45–55 members',
        notes: 'Corporate Relations wing manages 50+ startup recruiters for Internship Camp.',
      },
    ],
  },

  // 6. Flagship Fest & Activity Centre
  {
    id: 'kiit-fest',
    name: 'KIIT Fest & Cultural Committee',
    shortName: 'KFEST',
    category: 'Fest & Campus Chapters',
    tagline: 'Flagship Annual Techno-Cultural Fest Operations & Sponsorships',
    passcode: 'KFEST-2026',
    coordinatorEmail: 'kiitfest@kiit.ac.in',
    memberCount: 320,
    established: '2010',
    socials: {
      instagram: 'https://instagram.com/ksac.kiit',
      linkedin: 'https://linkedin.com/company/kiit-student-activity-centre',
      website: 'https://ksac.kiit.ac.in/',
    },
    events: [
      {
        id: 'kfest-ev-1',
        title: 'KIIT FEST — National Techno-Cultural & Sports Festival',
        dateOrSeason: 'Feb 2025 • Annual',
        type: 'Fest',
        footfall: '25,000+ attendees across 3 days',
        highlights: '50+ technical, cultural, robotics, literary & pro-show events coordinated across all KSAC societies.',
        status: 'Annual Flagship',
      },
    ],
  },
];

export const KIIT_SOCIETIES: SocietyProfile[] = RAW_KIIT_SOCIETIES.map((raw) => ({
  ...raw,
  alumniPasscode: `${raw.shortName.toUpperCase()}-ALUMNI`,
  socials: defaultSocialsFor(raw),
  events: defaultEventsFor(raw),
  recruitmentDrives: defaultRecruitmentsFor(raw),
}));

/**
 * Generates realistic verified Alumni Mentors for each KIIT Society
 */
export function buildSocietyAlumniMentors(society: SocietyProfile): AlumniMentor[] {
  const isTech = society.category === 'Technical & Innovation';
  const isBiz = society.category === 'Entrepreneurship & Finance';
  const isCult = society.category === 'Cultural & Performing Arts';

  return [
    {
      id: `${society.id}-alum-1`,
      name: 'Ananya Deshmukh',
      batch: 'Batch of 2024',
      formerRole: `Former Lead • ${society.shortName}`,
      currentRole: isTech
        ? 'SDE II'
        : isBiz
        ? 'Product Manager'
        : isCult
        ? 'Creative Producer'
        : 'Strategy Consultant',
      company: isTech ? 'Amazon' : isBiz ? 'Razorpay' : isCult ? 'Netflix India' : 'Deloitte',
      expertise: ['Sponsorship Pitches', 'Flagship Event Ops', 'Vendor Negotiation'],
      status: 'online',
    },
    {
      id: `${society.id}-alum-2`,
      name: 'Siddharth Menon',
      batch: 'Batch of 2025',
      formerRole: `Ex-Tech & Recruitment Head • ${society.shortName}`,
      currentRole: isTech ? 'Software Engineer' : isBiz ? 'Venture Analyst' : 'UX Designer',
      company: isTech ? 'Microsoft' : isBiz ? 'Peak XV' : 'Swiggy',
      expertise: ['Recruitment Rounds', 'Cloud & GitHub Handover', 'Hackathon Infra'],
      status: 'online',
    },
    {
      id: `${society.id}-alum-3`,
      name: 'Rhea Kapoor',
      batch: 'Batch of 2023',
      formerRole: `Former Media & PR Director • ${society.shortName}`,
      currentRole: 'Brand Strategist',
      company: 'Atlassian',
      expertise: ['Instagram & Reels Growth', 'Sponsor Deliverables', 'Brand Kit'],
      status: 'away',
    },
  ];
}

export function buildSocietyInitialChat(society: SocietyProfile): AlumniChatMessage[] {
  const topEvent = society.events[0]?.title ?? `${society.shortName} Annual Fest`;
  const topDrive = society.recruitmentDrives[0]?.title ?? 'Annual Induction Drive';

  return [
    {
      id: `${society.id}-msg-1`,
      channelId: 'general',
      senderName: 'Ananya Deshmukh',
      senderRole: 'alumni',
      senderBadge: `ALUMNI • BATCH 2024 (${society.shortName})`,
      text: `Hey ${society.shortName} team! Proud to see you prepping for ${topEvent}. Drop any questions on sponsor tiers, KSAC approvals, or vendor contacts right here—happy to review your pitch deck anytime.`,
      timestamp: 'Yesterday, 6:15 PM',
    },
    {
      id: `${society.id}-msg-2`,
      channelId: 'general',
      senderName: 'Rohan Verma',
      senderRole: 'member',
      senderBadge: `LEAD • ${society.shortName}`,
      text: `Thanks Ananya! Quick check—for ${topDrive}, should we keep the take-home task window at 7 days or shorten it to 4 days so interviews don't clash with mid-sems?`,
      timestamp: 'Today, 10:42 AM',
    },
    {
      id: `${society.id}-msg-3`,
      channelId: 'general',
      senderName: 'Siddharth Menon',
      senderRole: 'alumni',
      senderBadge: `ALUMNI • BATCH 2025 (${society.shortName})`,
      text: `Keep it at 5 days max and open submissions over a weekend! In 2025, 7-day tasks pushed our PI panel right into mid-sem week and we lost 30% of shortlisted freshers. Also pin the rubric inside Handover Vault so reviewers grade consistently.`,
      timestamp: 'Today, 11:04 AM',
    },
  ];
}

export function buildSocietySeedData(society: SocietyProfile): {
  dossiers: HandoverDossier[];
  decisions: DecisionNode[];
  credentials: CredentialAsset[];
  activities: ActivityEvent[];
  chatMessages: AlumniChatMessage[];
} {
  const baseChat = buildSocietyInitialChat(society);

  if (society.id === 'kiit-fest') {
    return {
      dossiers: SEED_DOSSIERS,
      decisions: SEED_DECISION_NODES,
      credentials: SEED_CREDENTIALS,
      activities: SEED_ACTIVITIES,
      chatMessages: baseChat,
    };
  }

  const slug = society.id.replace(/[^a-z0-9]/g, '');
  const codePrefix = society.shortName.toUpperCase();

  const tailoredDossiers: HandoverDossier[] = SEED_DOSSIERS.map((d, idx) => ({
    ...d,
    id: `${society.id}-${d.id}`,
    code: `${codePrefix}-2025-0${idx + 1}`,
    summary: `[${society.name}] ${d.summary}`,
    secretPointers: d.secretPointers.map((p) =>
      p
        .replace(/prometheusclub\.org/g, `${slug}.kiit.ac.in`)
        .replace(/prometheus-campus/g, `kiit-${slug}`)
        .replace(/@prometheus\.techclub/g, `@${slug}_kiit`)
    ),
  }));

  const tailoredDecisions: DecisionNode[] = SEED_DECISION_NODES.map((n) => ({
    ...n,
    id: `${society.id}-${n.id}`,
    parentIds: n.parentIds.map((pid) => `${society.id}-${pid}`),
    owner: `${n.owner.split('(')[0].trim()} (${society.shortName})`,
  }));

  const tailoredCredentials: CredentialAsset[] = SEED_CREDENTIALS.map((c) => ({
    ...c,
    id: `${society.id}-${c.id}`,
    name: c.name
      .replace(/prometheus-campus/g, `kiit-${slug}`)
      .replace(/prometheusclub\.org/g, `${slug}.kiit.ac.in`)
      .replace(/@prometheus\.techclub/g, `@${slug}_kiit`),
    incomingOwner: c.incomingOwner.replace(
      /prometheusclub\.org/g,
      `${slug}.kiit.ac.in`
    ),
  }));

  const tailoredActivities: ActivityEvent[] = [
    {
      id: `${society.id}-act-1`,
      timestamp: 'Just synced',
      actor: `${society.shortName} Vault`,
      action: `loaded ${society.events.length} events, ${society.recruitmentDrives.length} recruitment drives & verified social handles`,
      module: 'events',
    },
    ...SEED_ACTIVITIES.slice(0, 3).map((a) => ({
      ...a,
      id: `${society.id}-${a.id}`,
    })),
  ];

  return {
    dossiers: tailoredDossiers,
    decisions: tailoredDecisions,
    credentials: tailoredCredentials,
    activities: tailoredActivities,
    chatMessages: baseChat,
  };
}
