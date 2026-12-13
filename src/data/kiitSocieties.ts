import {
  ActivityEvent,
  CredentialAsset,
  DecisionNode,
  HandoverDossier,
  SocietyCategory,
  SocietyProfile,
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

/**
 * Comprehensive KIIT University (KSAC + Technical & Campus Chapters) Societies Directory
 */
export const KIIT_SOCIETIES: SocietyProfile[] = [
  // Technical & Innovation Societies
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

  // Cultural & Performing Arts Societies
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

  // Literary, Debating & Intellectual Societies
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
  },

  // Social Service & Global Communities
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

  // Entrepreneurship, Marketing & Finance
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
  },
  {
    id: 'kiit-ecell',
    name: 'KIIT E-Cell',
    shortName: 'ECELL',
    category: 'Entrepreneurship & Finance',
    tagline: 'Entrepreneurship Cell, Pitch Decks & Campus Startup Funding',
    passcode: 'ECELL-2026',
    coordinatorEmail: 'ecell@kiit.ac.in',
    memberCount: 235,
    established: '2013',
  },

  // Flagship Fest & Activity Centre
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
  },
];

/**
 * Creates a customized initial Handover Vault dataset for any selected KIIT Society
 * so switching societies displays authentic, society-specific institutional memory!
 */
export function buildSocietySeedData(society: SocietyProfile): {
  dossiers: HandoverDossier[];
  decisions: DecisionNode[];
  credentials: CredentialAsset[];
  activities: ActivityEvent[];
} {
  if (society.id === 'kiit-fest') {
    return {
      dossiers: SEED_DOSSIERS,
      decisions: SEED_DECISION_NODES,
      credentials: SEED_CREDENTIALS,
      activities: SEED_ACTIVITIES,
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
        .replace(/@prometheus\.techclub/g, `@${slug}.kiit`)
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
      .replace(/@prometheus\.techclub/g, `@${slug}.kiit`),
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
      action: `initialized institutional memory workspace for ${society.name}`,
      module: 'overview',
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
  };
}
