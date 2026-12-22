import React from 'react';
import { CheckSquare, Lock, RefreshCw, TrendingUp } from 'lucide-react';
import { BRAND_LOGO_SRC, PROFILE_AVATAR_SRC } from '../data/seed';
import type { NavTab, ProfileSettings } from '../types/lockedin';

interface AppShellProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  profile: ProfileSettings;
  totalDebt: number;
  onOpenProfile: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'daily', label: 'Daily', subtitle: 'Execution audit', icon: CheckSquare },
  { id: 'lockdown', label: 'Lockdown', subtitle: 'Focus protocol', icon: Lock },
  { id: 'recovery', label: 'Recovery', subtitle: 'Sunday vault', icon: RefreshCw },
  { id: 'monthly', label: 'Monthly', subtitle: '30-day cycle', icon: TrendingUp },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onTabChange,
  profile,
  totalDebt,
  onOpenProfile,
  children,
}) => {
  return (
    <div className="min-h-dvh bg-surface text-on-surface flex flex-col lg:flex-row">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-surface-container-lowest z-40 px-5 py-6 justify-between shadow-[1px_0_24px_rgba(0,0,0,0.45)]">
        <div className="space-y-8">
          {/* Brand Lockup */}
          <button
            type="button"
            onClick={() => onTabChange('recovery')}
            className="flex items-center gap-3 text-left w-full group focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container rounded-lg p-1"
          >
            <div className="w-9 h-9 rounded-lg overflow-hidden bg-surface-container flex-shrink-0 flex items-center justify-center">
              <img
                src={BRAND_LOGO_SRC}
                alt="LockedIn Brand Logo"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="font-[var(--font-display)] text-lg font-semibold tracking-tight text-primary leading-none uppercase truncate">
                LockedIn
              </div>
              <div className="font-mono text-[11px] text-on-surface-variant mt-1 truncate">
                Recovery
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="space-y-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-lg transition-all text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container ${
                    isActive
                      ? 'bg-surface-container-high text-primary-container'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                    <div className="min-w-0">
                      <div
                        className={`font-[var(--font-display)] text-sm leading-tight truncate ${
                          isActive ? 'font-semibold text-primary' : 'font-medium'
                        }`}
                      >
                        {item.label}
                      </div>
                      <div className="font-mono text-[10px] text-on-surface-variant truncate mt-0.5">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  {item.id === 'recovery' && totalDebt > 0 && (
                    <span className="font-mono text-[10px] font-semibold text-error tabular-nums shrink-0 ml-2">
                      {totalDebt.toFixed(1)}h
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Desktop Bottom Cycle Summary + Profile */}
        <div className="space-y-4">
          <div className="rounded-xl bg-surface-container-low p-3.5 space-y-2">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="text-on-surface-variant">Active Cycle</span>
              <span className="text-primary-container font-medium tabular-nums">
                Day {profile.cycleDay} of {profile.cycleTotal}
              </span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
              <div
                className="h-full bg-primary-container rounded-full transition-all duration-300"
                style={{ width: `${(profile.cycleDay / profile.cycleTotal) * 100}%` }}
              />
            </div>
            <div className="flex items-center justify-between font-mono text-[10px] text-on-surface-variant">
              <span>{profile.streakDays}-Day Streak</span>
              <span className={totalDebt > 0 ? 'text-error font-medium' : 'text-primary-container'}>
                {totalDebt > 0 ? `${totalDebt.toFixed(1)}h Debt` : 'Cleared'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenProfile}
            className="w-full flex items-center gap-3 p-2 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          >
            <img
              src={PROFILE_AVATAR_SRC}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover flex-shrink-0 bg-surface-container-high"
            />
            <div className="min-w-0">
              <div className="font-[var(--font-display)] text-sm font-semibold text-primary truncate">
                {profile.name}
              </div>
              <div className="font-mono text-[10px] text-on-surface-variant truncate">
                Cap: {profile.maxSundayCapacity.toFixed(1)}h Sun
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Fixed Top Header (Matches Stitch HTML exactly) */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-50 bg-surface/85 backdrop-blur-xl pt-safe shadow-[0_1px_12px_rgba(0,0,0,0.5)]">
        <div className="h-16 px-5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onTabChange('recovery')}
            className="flex items-center gap-2 min-w-0 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container rounded-lg"
          >
            <img
              src={BRAND_LOGO_SRC}
              alt="LockedIn Brand Logo"
              referrerPolicy="no-referrer"
              className="h-8 w-8 rounded-md object-cover flex-shrink-0 bg-surface-container"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-[var(--font-display)] text-[20px] font-semibold tracking-tight text-primary leading-none uppercase truncate">
                LockedIn
              </span>
              <span className="font-mono text-[11px] leading-[14px] tracking-[0.04em] text-on-surface-variant truncate">
                {activeTab === 'recovery'
                  ? 'Recovery'
                  : activeTab === 'daily'
                  ? 'Daily Audit'
                  : activeTab === 'lockdown'
                  ? 'Lockdown'
                  : 'Monthly'}
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse" />
              <span className="font-mono text-[11px] leading-[14px] text-primary-container font-medium tracking-wide whitespace-nowrap tabular-nums">
                Day {profile.cycleDay} of {profile.cycleTotal}
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenProfile}
              aria-label="User profile and vault settings"
              className="w-11 h-11 flex items-center justify-center rounded-full p-0.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            >
              <img
                src={PROFILE_AVATAR_SRC}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover bg-surface-container-high"
              />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full pt-16 pb-24 lg:pt-8 lg:pb-12 lg:pl-64 min-w-0">
        <div className="w-full max-w-6xl mx-auto px-5 lg:px-10">{children}</div>
      </main>

      {/* Mobile Fixed Bottom Tab Bar (Matches Stitch HTML exactly) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 pb-safe bg-surface/90 backdrop-blur-xl shadow-[0_-2px_16px_rgba(0,0,0,0.6)]"
      >
        <div className="grid grid-cols-4 items-center h-16 px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`flex flex-col items-center justify-center min-w-[64px] min-h-[44px] py-1 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container rounded-lg ${
                  isActive
                    ? 'text-primary-container font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                <Icon className="w-5 h-5 mb-1" />
                <span className="font-mono text-[11px] leading-[14px] tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
