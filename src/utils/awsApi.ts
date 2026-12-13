import {
  ActivityEvent,
  AlumniChatMessage,
  CredentialAsset,
  DecisionNode,
  HandoverDossier,
  RagCitation,
  SocietyProfile,
} from '../types/vault';

export const AWS_API_URL = (
  import.meta.env.VITE_AWS_API_URL ||
  'https://0bet00xez3.execute-api.ap-south-1.amazonaws.com'
).replace(/\/$/, '');

export interface AwsHealthStatus {
  status: 'ok' | 'offline';
  service?: string;
  region?: string;
  dynamodbTable?: string;
  bedrockEnabled?: boolean;
  bedrockModels?: string[];
  timestamp?: string;
}

export interface CloudWorkspacePayload {
  dossiers: HandoverDossier[];
  decisions: DecisionNode[];
  credentials: CredentialAsset[];
  activities: ActivityEvent[];
  chatMessages: AlumniChatMessage[];
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 12000
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchAwsHealth(): Promise<AwsHealthStatus> {
  try {
    const res = await fetchWithTimeout(`${AWS_API_URL}/health`, { method: 'GET' }, 8000);
    if (!res.ok) return { status: 'offline' };
    return (await res.json()) as AwsHealthStatus;
  } catch {
    return { status: 'offline' };
  }
}

export async function fetchCloudSocieties(): Promise<SocietyProfile[] | null> {
  try {
    const res = await fetchWithTimeout(`${AWS_API_URL}/societies`, { method: 'GET' });
    if (!res.ok) return null;
    const data = (await res.json()) as { found?: boolean; societies?: SocietyProfile[] };
    if (data.found && Array.isArray(data.societies) && data.societies.length > 0) {
      return data.societies;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveCloudSocieties(societies: SocietyProfile[]): Promise<boolean> {
  try {
    const res = await fetchWithTimeout(`${AWS_API_URL}/societies`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ societies }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchCloudWorkspace(
  societyId: string
): Promise<CloudWorkspacePayload | null> {
  try {
    const res = await fetchWithTimeout(
      `${AWS_API_URL}/workspace/${encodeURIComponent(societyId)}`,
      { method: 'GET' }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      found?: boolean;
      workspace?: CloudWorkspacePayload | null;
    };
    if (data.found && data.workspace) {
      return data.workspace;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveCloudWorkspace(
  societyId: string,
  workspace: CloudWorkspacePayload
): Promise<boolean> {
  try {
    const res = await fetchWithTimeout(
      `${AWS_API_URL}/workspace/${encodeURIComponent(societyId)}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workspace }),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function sendCloudChatMessage(
  societyId: string,
  message: AlumniChatMessage,
  fallbackWorkspace: CloudWorkspacePayload
): Promise<AlumniChatMessage[] | null> {
  try {
    const res = await fetchWithTimeout(
      `${AWS_API_URL}/chat/${encodeURIComponent(societyId)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, fallbackWorkspace }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { chatMessages?: AlumniChatMessage[] };
    return Array.isArray(data.chatMessages) ? data.chatMessages : null;
  } catch {
    return null;
  }
}

export async function invokeAwsBedrockRag(params: {
  query: string;
  societyName: string;
  citations: RagCitation[];
}): Promise<{
  mode: 'aws-bedrock' | 'bedrock-unavailable';
  modelId?: string;
  latencyMs?: number;
  answer?: string;
  reason?: string;
}> {
  try {
    const res = await fetchWithTimeout(
      `${AWS_API_URL}/ai/rag`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      },
      25000
    );
    if (!res.ok) return { mode: 'bedrock-unavailable' };
    return await res.json();
  } catch {
    return { mode: 'bedrock-unavailable' };
  }
}
