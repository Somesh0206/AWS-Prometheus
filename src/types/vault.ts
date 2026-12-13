export type VaultTab =
  | 'overview'
  | 'interview'
  | 'graph'
  | 'credentials'
  | 'copilot'
  | 'events'
  | 'alumniChat';

export type SocietyCategory =
  | 'Technical & Innovation'
  | 'Cultural & Performing Arts'
  | 'Literary & Debating'
  | 'Social & Global Impact'
  | 'Entrepreneurship & Finance'
  | 'Fest & Campus Chapters';

export interface SocietySocials {
  instagram?: string;
  linkedin?: string;
  github?: string;
  youtube?: string;
  website?: string;
}

export interface SocietyEvent {
  id: string;
  title: string;
  dateOrSeason: string;
  type:
    | 'Hackathon'
    | 'Competition'
    | 'Workshop'
    | 'Fest'
    | 'Summit'
    | 'Community Drive';
  footfall: string;
  highlights: string;
  status: 'Annual Flagship' | 'Completed' | 'Upcoming';
}

export interface RecruitmentDrive {
  id: string;
  title: string;
  cycle: string;
  status: 'Open' | 'Annual (Aug–Sep)' | 'Closed';
  roles: string[];
  rounds: string[];
  eligibility: string;
  typicalIntake: string;
  notes: string;
}

export interface AlumniMentor {
  id: string;
  name: string;
  batch: string;
  formerRole: string;
  currentRole: string;
  company: string;
  expertise: string[];
  status: 'online' | 'away';
}

export interface AlumniChatMessage {
  id: string;
  channelId: string;
  senderName: string;
  senderRole: 'member' | 'alumni' | 'admin';
  senderBadge: string;
  text: string;
  timestamp: string;
  pinnedToVault?: boolean;
}

export interface SocietyProfile {
  id: string;
  name: string;
  shortName: string;
  category: SocietyCategory;
  tagline: string;
  passcode: string;
  alumniPasscode: string;
  coordinatorEmail: string;
  memberCount: number;
  established: string;
  socials: SocietySocials;
  events: SocietyEvent[];
  recruitmentDrives: RecruitmentDrive[];
  isCustom?: boolean;
}

export interface AuthSession {
  mode: 'society' | 'alumni' | 'admin';
  userName: string;
  userEmail: string;
  userTitle: string;
  societyId: string;
  graduationBatch?: string;
  alumniCompany?: string;
  loggedInAt: string;
}

export type NodeOutcome = 'succeeded' | 'failed' | 'pivoted';
export type NodeCategory = 'sponsorship' | 'tech' | 'events' | 'finance';

export interface LinkedArtifact {
  id: string;
  label: string;
  type: 'email' | 'budget' | 'retro' | 'repo' | 'contract';
  excerpt: string;
  date: string;
}

export interface DecisionNode {
  id: string;
  title: string;
  year: number;
  quarter: string;
  category: NodeCategory;
  outcome: NodeOutcome;
  owner: string;
  budgetPlanned: string;
  budgetActual: string;
  summary: string;
  whatWasTried: string;
  whatHappened: string;
  whyItHappened: string;
  playbookRule: string;
  parentIds: string[];
  x: number;
  y: number;
  artifacts: LinkedArtifact[];
}

export interface DossierVendor {
  name: string;
  category: string;
  contact: string;
  rating: 'recommended' | 'caution' | 'blacklisted';
  notes: string;
}

export interface HandoverDossier {
  id: string;
  code: string;
  leadName: string;
  role: string;
  tenure: string;
  completedAt: string;
  durationMinutes: number;
  verified: boolean;
  summary: string;
  tribalWisdom: string[];
  pitfalls: string[];
  vendors: DossierVendor[];
  secretPointers: string[];
  first30DaysChecklist: string[];
  transcript: {
    speaker: 'bot' | 'senior';
    text: string;
    timestamp: string;
    extractedTag?: string;
  }[];
}

export type AssetPlatform =
  | 'GitHub Org'
  | 'Cloud & Hosting'
  | 'Social Handles'
  | 'Canva & Design'
  | 'Domain & DNS'
  | 'Finance & Payments';

export type AssetStatus = 'exposed' | 'pending' | 'rotated';

export interface CredentialAsset {
  id: string;
  name: string;
  platform: AssetPlatform;
  currentOwner: string;
  incomingOwner: string;
  riskLevel: 'critical' | 'high' | 'medium' | 'low';
  status: AssetStatus;
  findingNote: string;
  rotationSteps: string[];
  lastUpdated: string;
  auditHash?: string;
}

export interface SecretFinding {
  id: string;
  type:
    | 'AWS Access Key'
    | 'API / Bearer Token'
    | 'GitHub Personal Token'
    | 'Private Key / DB URI'
    | 'Personal Email Ownership'
    | 'Hardcoded Password';
  severity: 'critical' | 'high' | 'medium';
  lineNumber: number;
  matchedValue: string;
  redactedValue: string;
  contextLine: string;
  recommendedPlatform: AssetPlatform;
  recommendation: string;
  addedToChecklist?: boolean;
}

export interface RagCitation {
  index: number;
  sourceId: string;
  sourceType: 'dossier' | 'decision' | 'credential';
  sourceTitle: string;
  author: string;
  year: string;
  snippet: string;
  score: number;
}

export interface CopilotMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  citations?: RagCitation[];
  retrievalMeta?: {
    chunksScanned: number;
    topScore: number;
    mode: 'aws-bedrock' | 'vault-rag' | 'live-llm-rag';
    modelId?: string;
  };
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  module: VaultTab;
}
