import React, { useEffect, useState } from 'react';

interface VaultLoadingWindowProps {
  visible: boolean;
  title?: string;
  subtitle?: string;
  durationMs?: number;
  onComplete?: () => void;
}

const STAGE_LABELS = [
  'Connecting to KIIT KSAC archive',
  'Analyzing files & exit interviews',
  'Indexing tenure decisions & socials',
  'Finalizing verified society vault',
];

export const VaultLoadingWindow: React.FC<VaultLoadingWindowProps> = ({
  visible,
  title = 'Synthesizing Senior Handover...',
  subtitle = 'Extracting tribal knowledge & organizing archive records...',
  durationMs = 1750,
  onComplete,
}) => {
  const [progress, setProgress] = useState<number>(8);
  const [fadingOut, setFadingOut] = useState<boolean>(false);

  useEffect(() => {
    if (!visible) return;
    setProgress(8);
    setFadingOut(false);

    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / durationMs);
      // Smooth ease-out curve from 8% -> 100%
      const eased = 1 - Math.pow(1 - ratio, 2.2);
      const pct = Math.min(100, Math.round(8 + eased * 92));
      setProgress(pct);

      if (ratio < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setFadingOut(true);
        window.setTimeout(() => {
          onComplete?.();
        }, 280);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [visible, durationMs, onComplete]);

  if (!visible) return null;

  const stageText =
    progress < 32
      ? STAGE_LABELS[0]
      : progress < 68
      ? STAGE_LABELS[1]
      : progress < 92
      ? STAGE_LABELS[2]
      : STAGE_LABELS[3];

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 vault-canvas transition-opacity duration-300"
      style={{
        opacity: fadingOut ? 0 : 1,
        backdropFilter: 'blur(8px)',
      }}
    >
      {/* Window Frame Matching Image 2 — Adapted to KIIT University Color Scheme */}
      <div
        className="w-full max-w-[660px] rounded-2xl border overflow-hidden animate-page-reveal"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow:
            '0 28px 70px rgba(11, 46, 28, 0.16), 0 4px 18px rgba(31, 193, 102, 0.08)',
        }}
      >
        {/* macOS-style Window Chrome Bar */}
        <div
          className="px-4 py-3 border-b flex items-center justify-between"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-warm-card)',
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: '#0F9D4F' }}
            />
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: '#1FC166' }}
            />
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: '#86EFAC' }}
            />
          </div>

          <button
            type="button"
            onClick={() => onComplete?.()}
            className="text-[11px] font-medium cursor-pointer hover:underline"
            style={{ color: 'var(--text-muted)' }}
          >
            Skip
          </button>
        </div>

        {/* Window Body */}
        <div className="px-6 sm:px-10 py-8 sm:py-10 flex flex-col items-center text-center">
          {/* Top Brand Lockup inside Loader Window */}
          <div className="flex items-center gap-2.5 mb-6">
            <img
              src="/kiit-handover-logo.png"
              alt="Handover Vault Logo"
              className="w-9 h-9 object-contain"
            />
            <div className="text-left">
              <div
                className="text-sm font-extrabold tracking-tight leading-none"
                style={{ color: 'var(--text-primary)' }}
              >
                HANDOVER VAULT
              </div>
              <div
                className="text-[11px] font-medium mt-0.5"
                style={{ color: 'var(--text-secondary)' }}
              >
                Securing KIIT Knowledge
              </div>
            </div>
          </div>

          {/* Animated Center Orbital Emblem (Image 2 recolored to KIIT Green) */}
          <div className="relative w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center my-1">
            {/* Soft radial KIIT green pulse behind emblem */}
            <div
              aria-hidden="true"
              className="absolute inset-4 rounded-full blur-2xl animate-rec"
              style={{ backgroundColor: 'rgba(31, 193, 102, 0.22)' }}
            />
            {/* Slow spinning outer orbital ring */}
            <svg
              viewBox="0 0 220 220"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full animate-loader-spin"
            >
              <circle
                cx="110"
                cy="110"
                r="102"
                fill="none"
                stroke="#1FC166"
                strokeWidth="1.5"
                strokeDasharray="3 8"
                strokeOpacity="0.55"
              />
              <circle cx="110" cy="8" r="4" fill="#1FC166" />
              <circle cx="212" cy="110" r="3" fill="#0F9D4F" />
            </svg>

            <img
              src="/kiit-loader-emblem.png"
              alt="Synthesizing Senior Handover"
              className="relative w-36 h-36 sm:w-44 sm:h-44 object-contain animate-loader-float"
            />
          </div>

          {/* Headline & Subtitle */}
          <h2
            className="text-2xl sm:text-[26px] font-bold tracking-tight mt-4"
            style={{ color: 'var(--text-primary)' }}
          >
            {title}
          </h2>
          <p
            className="text-xs sm:text-sm mt-1.5 max-w-md"
            style={{ color: 'var(--text-secondary)' }}
          >
            {subtitle}
          </p>

          {/* Animated KIIT Green Progress Track */}
          <div
            className="w-full max-w-md h-3 rounded-full p-0.5 mt-6 border overflow-hidden"
            style={{
              backgroundColor: 'var(--bg-warm-card)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div
              className="h-full rounded-full relative transition-[width] duration-75"
              style={{
                width: `${progress}%`,
                background:
                  'linear-gradient(90deg, #0B7D3E 0%, #0F9D4F 45%, #1FC166 85%, #4ADE80 100%)',
                boxShadow: '0 0 12px rgba(31, 193, 102, 0.55)',
              }}
            >
              <span
                className="absolute right-0.5 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white"
                style={{ boxShadow: '0 0 8px #ffffff' }}
              />
            </div>
          </div>

          {/* Status Readout + Percentage */}
          <div
            className="mt-3 text-xs sm:text-[13px] font-medium font-mono-tech"
            style={{ color: 'var(--text-secondary)' }}
          >
            {stageText} • <strong style={{ color: 'var(--accent-primary)' }}>{progress}%</strong>
          </div>

          {/* Bottom 3-Step Checklist Ticker matching Image 2 */}
          <div
            className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px]"
            style={{ color: 'var(--text-muted)' }}
          >
            <span
              style={{
                color: progress >= 30 ? 'var(--accent-primary)' : 'var(--text-muted)',
                fontWeight: progress >= 30 ? 600 : 400,
              }}
            >
              {progress >= 30 ? '✓' : '•'} Organizing vendor contacts
            </span>
            <span
              style={{
                color: progress >= 62 ? 'var(--accent-primary)' : 'var(--text-muted)',
                fontWeight: progress >= 62 ? 600 : 400,
              }}
            >
              {progress >= 62 ? '✓' : '•'} Indexing tenure decisions
            </span>
            <span
              style={{
                color: progress >= 88 ? 'var(--accent-primary)' : 'var(--text-muted)',
                fontWeight: progress >= 88 ? 600 : 400,
              }}
            >
              {progress >= 88 ? '✓' : '•'} Parsing chat archives
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
