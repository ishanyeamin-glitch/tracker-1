import React from 'react';
import { RotateCcw, ShieldCheck, X } from 'lucide-react';
import { PROFILE_AVATAR_SRC } from '../data/seed';
import type { ProfileSettings } from '../types/lockedin';

interface ProfileSheetProps {
  open: boolean;
  profile: ProfileSettings;
  onClose: () => void;
  onUpdateProfile: (patch: Partial<ProfileSettings>) => void;
  onResetData: () => void;
}

const CAP_OPTIONS = [5.0, 6.0, 7.5, 8.0];

export const ProfileSheet: React.FC<ProfileSheetProps> = ({
  open,
  profile,
  onClose,
  onUpdateProfile,
  onResetData,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-end lg:items-center justify-center p-0 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Profile and Vault Settings"
    >
      <div className="w-full lg:max-w-md rounded-t-3xl lg:rounded-2xl bg-surface-container-low shadow-2xl overflow-hidden">
        <div className="lg:hidden w-10 h-1.5 rounded-full bg-surface-container-highest mx-auto mt-3" />

        <div className="px-5 py-4 flex items-center justify-between border-b border-surface-container-highest">
          <h2 className="font-[var(--font-display)] text-lg font-semibold text-primary">
            Vault Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile sheet"
            className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 pb-safe">
          {/* Athlete Header */}
          <div className="flex items-center gap-3.5">
            <img
              src={PROFILE_AVATAR_SRC}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover bg-surface-container-high shrink-0"
            />
            <div className="min-w-0">
              <div className="font-[var(--font-display)] text-lg font-semibold text-primary truncate">
                {profile.name}
              </div>
              <div className="font-mono text-xs text-on-surface-variant">{profile.role}</div>
              <div className="font-mono text-[11px] text-primary-container flex items-center gap-1 mt-1 tabular-nums">
                <ShieldCheck className="w-3.5 h-3.5" />
                {profile.streakDays}-Day Streak · Day {profile.cycleDay} of {profile.cycleTotal}
              </div>
            </div>
          </div>

          {/* Sunday Capacity Cap */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
                Max Sunday Capacity
              </span>
              <span className="font-mono text-xs text-primary font-semibold tabular-nums">
                {profile.maxSundayCapacity.toFixed(1)}h
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {CAP_OPTIONS.map((cap) => (
                <button
                  key={cap}
                  type="button"
                  onClick={() => onUpdateProfile({ maxSundayCapacity: cap })}
                  className={`h-10 rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    profile.maxSundayCapacity === cap
                      ? 'bg-primary-container text-on-primary-fixed'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {cap.toFixed(1)}h
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2.5">
            <button
              type="button"
              onClick={() => onUpdateProfile({ autoAbsorb: !profile.autoAbsorb })}
              className="w-full rounded-lg bg-surface-container p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div>
                <div className="font-[var(--font-display)] text-sm font-semibold text-primary">
                  Sunday Auto-Absorption
                </div>
                <div className="text-xs text-on-surface-variant">
                  Preserve streak when skipped hours shift to Sunday
                </div>
              </div>
              <div
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                  profile.autoAbsorb ? 'bg-primary-container' : 'bg-surface-container-highest'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full transition-transform ${
                    profile.autoAbsorb
                      ? 'bg-on-primary-fixed translate-x-5'
                      : 'bg-on-surface-variant translate-x-0'
                  }`}
                />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onUpdateProfile({ strictMode: !profile.strictMode })}
              className="w-full rounded-lg bg-surface-container p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div>
                <div className="font-[var(--font-display)] text-sm font-semibold text-primary">
                  Strict Lockdown Enforcement
                </div>
                <div className="text-xs text-on-surface-variant">
                  Lock focus timer sessions against early exit
                </div>
              </div>
              <div
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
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
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              onResetData();
              onClose();
            }}
            className="w-full h-11 rounded-lg bg-surface-container-high hover:bg-error-container text-on-surface hover:text-on-error-container font-mono text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Vault to 5.0h Snapshot</span>
          </button>
        </div>
      </div>
    </div>
  );
};
