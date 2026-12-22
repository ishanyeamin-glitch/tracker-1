import React, { useEffect, useState } from 'react';
import { Lock, Pause, Play, RotateCcw, Shield, ShieldCheck } from 'lucide-react';
import type { DailyTask, ProfileSettings, RecoveryBlock, ShieldRule } from '../types/lockedin';

interface LockdownViewProps {
  profile: ProfileSettings;
  shieldRules: ShieldRule[];
  dailyTasks: DailyTask[];
  recoveryBlocks: RecoveryBlock[];
  onToggleShield: (ruleId: string) => void;
  onUpdateProfile: (patch: Partial<ProfileSettings>) => void;
}

const PRESETS = [
  { label: '25m', minutes: 25 },
  { label: '50m', minutes: 50 },
  { label: '90m', minutes: 90 },
  { label: '120m', minutes: 120 },
];

export const LockdownView: React.FC<LockdownViewProps> = ({
  profile,
  shieldRules,
  dailyTasks,
  recoveryBlocks,
  onToggleShield,
  onUpdateProfile,
}) => {
  const focusTargets = [
    ...dailyTasks
      .filter((t) => t.status === 'pending')
      .map((t) => ({ id: t.id, label: `${t.title} (${t.durationHours.toFixed(1)}h · Today)` })),
    ...recoveryBlocks
      .filter((b) => b.type === 'work' && !b.completed)
      .map((b) => ({ id: b.id, label: `${b.title} (${b.durationHours.toFixed(1)}h · Sunday)` })),
  ];

  const [presetMinutes, setPresetMinutes] = useState(90);
  const [secondsLeft, setSecondsLeft] = useState(90 * 60);
  const [running, setRunning] = useState(false);
  const [selectedTargetId, setSelectedTargetId] = useState(focusTargets[0]?.id ?? '');

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const handleSelectPreset = (minutes: number) => {
    setRunning(false);
    setPresetMinutes(minutes);
    setSecondsLeft(minutes * 60);
  };

  const handleReset = () => {
    setRunning(false);
    setSecondsLeft(presetMinutes * 60);
  };

  const totalSeconds = presetMinutes * 60;
  const progress = totalSeconds > 0 ? (totalSeconds - secondsLeft) / totalSeconds : 0;
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const enabledShieldCount = shieldRules.filter((r) => r.enabled).length;

  return (
    <div className="flex flex-col w-full pb-6 space-y-6">
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="space-y-0.5">
          <span className="font-mono text-[11px] uppercase text-on-surface-variant tracking-wider block">
            Focus Enforcement Protocol
          </span>
          <h1 className="font-[var(--font-display)] text-[26px] lg:text-[32px] font-semibold text-primary tracking-tight leading-tight">
            Lockdown Session
          </h1>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-primary-container font-mono text-[11px] font-semibold shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{enabledShieldCount} Shields Active</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Circular Focus Timer */}
        <section className="lg:col-span-7 rounded-xl bg-surface-container-low p-6 flex flex-col items-center space-y-6 shadow-xl">
          {/* Duration Presets */}
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-surface-container">
            {PRESETS.map((preset) => (
              <button
                key={preset.minutes}
                type="button"
                onClick={() => handleSelectPreset(preset.minutes)}
                className={`px-3.5 py-1.5 rounded-md font-mono text-xs font-semibold transition-all cursor-pointer ${
                  presetMinutes === preset.minutes
                    ? 'bg-primary-container text-on-primary-fixed'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>

          {/* Ring Countdown */}
          <div className="relative w-60 h-60 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 240 240" aria-hidden="true">
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                stroke="#2a2a2c"
                strokeWidth="10"
              />
              <circle
                cx="120"
                cy="120"
                r={radius}
                fill="none"
                stroke="#c3f400"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-300"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center space-y-1">
              <span className="font-mono text-[11px] uppercase tracking-widest text-on-surface-variant">
                {running ? 'Locked In' : secondsLeft === 0 ? 'Complete' : 'Ready'}
              </span>
              <span className="font-mono text-[44px] leading-none font-bold text-primary tabular-nums tracking-tight">
                {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
              </span>
              <span className="font-mono text-[11px] text-primary-fixed-dim">
                {profile.strictMode ? 'Strict Shield Mode' : 'Standard Mode'}
              </span>
            </div>
          </div>

          {/* Active Task Binding */}
          <div className="w-full max-w-md space-y-1.5">
            <label
              htmlFor="lockdown-target"
              className="font-mono text-[11px] text-on-surface-variant uppercase tracking-wider block"
            >
              Bound Target Block
            </label>
            <select
              id="lockdown-target"
              value={selectedTargetId}
              onChange={(e) => setSelectedTargetId(e.target.value)}
              className="w-full h-11 px-3 rounded-lg bg-surface-container text-sm text-primary focus:outline-none focus:ring-2 focus:ring-primary-container"
            >
              {focusTargets.length === 0 ? (
                <option value="">All blocks completed</option>
              ) : (
                focusTargets.map((target) => (
                  <option key={target.id} value={target.id}>
                    {target.label}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Primary Controls */}
          <div className="flex items-center gap-3 w-full max-w-md">
            <button
              type="button"
              onClick={() => {
                if (secondsLeft === 0) setSecondsLeft(presetMinutes * 60);
                setRunning((prev) => !prev);
              }}
              className="flex-1 h-12 rounded-lg bg-primary-container text-on-primary-fixed font-[var(--font-display)] text-sm font-bold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(195,244,0,0.2)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer"
            >
              {running ? (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause Lockdown</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>{secondsLeft < totalSeconds && secondsLeft > 0 ? 'Resume Lockdown' : 'Start Lockdown'}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset timer"
              className="h-12 w-12 rounded-lg bg-surface-container-high hover:bg-surface-variant text-on-surface flex items-center justify-center cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Right: Distraction Shields & Strict Mode */}
        <div className="lg:col-span-5 space-y-4">
          <section className="rounded-xl bg-surface-container-low p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-[var(--font-display)] text-lg font-semibold text-primary flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary-container" />
                Distraction Shields
              </h2>
              <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                {enabledShieldCount}/{shieldRules.length} On
              </span>
            </div>

            <div className="space-y-2.5">
              {shieldRules.map((rule) => (
                <button
                  key={rule.id}
                  type="button"
                  onClick={() => onToggleShield(rule.id)}
                  className="w-full rounded-lg bg-surface-container p-3.5 flex items-center justify-between gap-3 text-left hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="font-[var(--font-display)] text-sm font-semibold text-primary">
                      {rule.label}
                    </div>
                    <p className="text-xs text-on-surface-variant mt-0.5">{rule.description}</p>
                  </div>
                  <div
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                      rule.enabled ? 'bg-primary-container' : 'bg-surface-container-highest'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full transition-transform ${
                        rule.enabled
                          ? 'bg-on-primary-fixed translate-x-5'
                          : 'bg-on-surface-variant translate-x-0'
                      }`}
                    />
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl bg-surface-container p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-primary-container/15 text-primary-container flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="font-[var(--font-display)] text-sm font-semibold text-primary">
                  Strict Mode Lock
                </div>
                <p className="text-xs text-on-surface-variant">
                  Prevent early exit without logging a delinquency.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onUpdateProfile({ strictMode: !profile.strictMode })}
              aria-label="Toggle Strict Mode Lock"
              className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                profile.strictMode ? 'bg-primary-container' : 'bg-surface-container-highest'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full transition-transform ${
                  profile.strictMode
                    ? 'bg-on-primary-fixed translate-x-5'
                    : 'bg-on-surface-variant translate-x-0'
                }`}
              />
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
