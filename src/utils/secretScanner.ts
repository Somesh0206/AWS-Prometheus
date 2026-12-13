import { AssetPlatform, SecretFinding } from '../types/vault';

interface ScanRule {
  type: SecretFinding['type'];
  severity: SecretFinding['severity'];
  regex: RegExp;
  recommendedPlatform: AssetPlatform;
  recommendation: string;
}

const SCAN_RULES: ScanRule[] = [
  {
    type: 'AWS Access Key',
    severity: 'critical',
    regex: /\b(AKIA[0-9A-Z]{16})\b/g,
    recommendedPlatform: 'Cloud & Hosting',
    recommendation:
      'Revoke AWS IAM access key immediately, inspect CloudTrail logs, and migrate workloads to OIDC or club IAM role.',
  },
  {
    type: 'GitHub Personal Token',
    severity: 'critical',
    regex: /\b(gh[pousr]_[A-Za-z0-9]{20,})\b/g,
    recommendedPlatform: 'GitHub Org',
    recommendation:
      'Revoke personal GitHub token and replace with fine-grained Organization Deploy Key or GitHub App.',
  },
  {
    type: 'API / Bearer Token',
    severity: 'critical',
    regex:
      /\b(sk_live_[A-Za-z0-9]{12,}|sk_test_[A-Za-z0-9]{12,}|AIza[0-9A-Za-z_-]{20,}|bearer_[A-Za-z0-9_-]{14,}|AWS_SECRET_ACCESS_KEY=[A-Za-z0-9/+=]{20,})\b/gi,
    recommendedPlatform: 'Cloud & Hosting',
    recommendation:
      'Rotate exposed API secret immediately and move into Doppler / Vercel Environment Secrets.',
  },
  {
    type: 'Private Key / DB URI',
    severity: 'critical',
    regex:
      /\b((?:mongodb\+srv|mongodb|postgres|postgresql|mysql|redis):\/\/[^:\s]+:[^@\s]+@[^\s"']+)\b/gi,
    recommendedPlatform: 'Cloud & Hosting',
    recommendation:
      'Reset database credentials immediately and restrict IP allow-lists before storing URI in club secret manager.',
  },
  {
    type: 'Hardcoded Password',
    severity: 'high',
    regex:
      /\b(?:password|passwd|admin_dashboard_pass|secret_key)\s*[:=]\s*["']?([^\s"']{6,})["']?/gi,
    recommendedPlatform: 'Cloud & Hosting',
    recommendation:
      'Remove plaintext password from handover doc, rotate credential, and save in club Bitwarden/1Password vault.',
  },
  {
    type: 'Personal Email Ownership',
    severity: 'medium',
    regex:
      /\b([a-zA-Z0-9._%+-]+@(?:gmail\.com|outlook\.com|hotmail\.com|yahoo\.com|icloud\.com|student\.edu))\b/gi,
    recommendedPlatform: 'Canva & Design',
    recommendation:
      'Transfer asset ownership from outgoing senior personal email to an official role alias (e.g. council@prometheusclub.org).',
  },
];

function redactSecret(val: string, type: SecretFinding['type']): string {
  if (type === 'Personal Email Ownership') {
    const [user, domain] = val.split('@');
    if (!domain) return val;
    const prefix = user.slice(0, 3);
    return `${prefix}•••@${domain}`;
  }
  if (val.length <= 10) return '••••••••';
  return `${val.slice(0, 6)}••••••••${val.slice(-4)}`;
}

function inferPlatformFromContext(
  line: string,
  fallback: AssetPlatform
): AssetPlatform {
  const lower = line.toLowerCase();
  if (lower.includes('github') || lower.includes('ghp_') || lower.includes('repo')) {
    return 'GitHub Org';
  }
  if (
    lower.includes('instagram') ||
    lower.includes('linkedin') ||
    lower.includes('twitter') ||
    lower.includes('social')
  ) {
    return 'Social Handles';
  }
  if (lower.includes('canva') || lower.includes('figma') || lower.includes('drive')) {
    return 'Canva & Design';
  }
  if (lower.includes('stripe') || lower.includes('razorpay') || lower.includes('bank')) {
    return 'Finance & Payments';
  }
  if (lower.includes('dns') || lower.includes('domain') || lower.includes('namecheap')) {
    return 'Domain & DNS';
  }
  return fallback;
}

export function scanArtifactForSecrets(text: string): SecretFinding[] {
  const lines = text.split(/\r?\n/);
  const findings: SecretFinding[] = [];
  const seen = new Set<string>();

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) return;

    SCAN_RULES.forEach((rule) => {
      const regex = new RegExp(rule.regex.source, rule.regex.flags);
      let match: RegExpExecArray | null;
      while ((match = regex.exec(rawLine)) !== null) {
        const captured = match[1] || match[0];
        const dedupeKey = `${idx + 1}:${rule.type}:${captured}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);

        findings.push({
          id: `find-${idx + 1}-${findings.length + 1}-${Math.random().toString(36).slice(2, 6)}`,
          type: rule.type,
          severity: rule.severity,
          lineNumber: idx + 1,
          matchedValue: captured,
          redactedValue: redactSecret(captured, rule.type),
          contextLine: trimmed.length > 120 ? `${trimmed.slice(0, 120)}…` : trimmed,
          recommendedPlatform: inferPlatformFromContext(
            rawLine,
            rule.recommendedPlatform
          ),
          recommendation: rule.recommendation,
        });
      }
    });
  });

  return findings;
}
