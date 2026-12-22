import React, { useState } from 'react';
import { BarChart3, Calendar, ShieldCheck, TrendingUp } from 'lucide-react';
import type { CycleDay, ProfileSettings } from '../types/lockedin';

interface MonthlyViewProps {
  profile: ProfileSettings;
  cycleHistory: CycleDay[];
  totalDebt: number;
  clearedHours: number;
}

export const MonthlyView: React.FC<MonthlyViewProps> = ({
  profile,
  cycleHistory,
  totalDebt,
  clearedHours,
}) => {
  const [selectedDayNum, setSelectedDayNum] = useState(profile.cycleDay);
  const selectedDay = cycleHistory.find((d) => d.day === selectedDayNum) ?? cycleHistory[13];

  const elapsedDays = cycleHistory.filter((d) => d.status !== 'upcoming');
  const totalStudy = elapsedDays.reduce((acc, d) => acc + d.studyHours, 0);
  const totalGym = elapsedDays.reduce((acc, d) => acc + d.hypertrophyHours, 0);
  const deficitDays = elapsedDays.filter((d) => d.status === 'deficit').length;
  const complianceRate =
    elapsedDays.length > 0
      ? Math.round(((elapsedDays.length - deficitDays) / elapsedDays.length) * 100)
      : 100;

  const week1 = cycleHistory.slice(0, 7);
  const week2 = cycleHistory.slice(7, 14);
  const weekStats = [
    {
      label: 'Week 1',
      study: week1.reduce((a, d) => a + d.studyHours, 0),
      gym: week1.reduce((a, d) => a + d.hypertrophyHours, 0),
    },
    {
      label: 'Week 2',
      study: week2.reduce((a, d) => a + d.studyHours, 0),
      gym: week2.reduce((a, d) => a + d.hypertrophyHours, 0),
    },
  ];
  const maxWeekHours = Math.max(30, ...weekStats.map((w) => w.study + w.gym));

  return (
    <div className="flex flex-col w-full pb-6 space-y-6">
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="space-y-0.5">
          <span className="font-mono text-[11px] uppercase text-on-surface-variant tracking-wider block">
            30-Day Discipline Cycle
          </span>
          <h1 className="font-[var(--font-display)] text-[26px] lg:text-[32px] font-semibold text-primary tracking-tight leading-tight">
            Cycle Analytics
          </h1>
        </div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-primary-container font-mono text-[11px] font-semibold shrink-0 tabular-nums">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{profile.streakDays}-Day Streak</span>
        </div>
      </div>

      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl bg-surface-container-low p-4 space-y-1">
          <span className="font-mono text-[11px] text-on-surface-variant">Compliance</span>
          <div className="font-[var(--font-display)] text-2xl font-bold text-primary-container tabular-nums">
            {complianceRate}%
          </div>
          <span className="font-mono text-[10px] text-on-surface-variant">
            {elapsedDays.length - deficitDays}/{elapsedDays.length} days on target
          </span>
        </div>

        <div className="rounded-xl bg-surface-container-low p-4 space-y-1">
          <span className="font-mono text-[11px] text-on-surface-variant">Study Logged</span>
          <div className="font-[var(--font-display)] text-2xl font-bold text-primary tabular-nums">
            {totalStudy.toFixed(1)}h
          </div>
          <span className="font-mono text-[10px] text-on-surface-variant">
            Deep work total
          </span>
        </div>

        <div className="rounded-xl bg-surface-container-low p-4 space-y-1">
          <span className="font-mono text-[11px] text-on-surface-variant">Hypertrophy</span>
          <div className="font-[var(--font-display)] text-2xl font-bold text-secondary-fixed tabular-nums">
            {totalGym.toFixed(1)}h
          </div>
          <span className="font-mono text-[10px] text-on-surface-variant">
            Training volume
          </span>
        </div>

        <div className="rounded-xl bg-surface-container-low p-4 space-y-1">
          <span className="font-mono text-[11px] text-on-surface-variant">Vault Balance</span>
          <div
            className={`font-[var(--font-display)] text-2xl font-bold tabular-nums ${
              totalDebt > 0 ? 'text-error' : 'text-primary-container'
            }`}
          >
            {totalDebt.toFixed(1)}h
          </div>
          <span className="font-mono text-[10px] text-on-surface-variant tabular-nums">
            {clearedHours.toFixed(1)}h cleared today
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 30-Day Heatmap Grid */}
        <section className="lg:col-span-7 rounded-xl bg-surface-container-low p-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="font-[var(--font-display)] text-lg font-semibold text-primary flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary-container" />
              Cycle Day Matrix
            </h2>
            <div className="flex items-center gap-3 font-mono text-[10px] text-on-surface-variant">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-primary-container" /> Hit
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-primary-fixed-dim/50" /> Recovered
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-xs bg-error-container" /> Deficit
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
            {cycleHistory.map((day) => {
              const isSelected = day.day === selectedDayNum;
              const bgClass =
                day.status === 'completed'
                  ? 'bg-primary-container text-on-primary-fixed'
                  : day.status === 'recovered'
                  ? 'bg-primary-fixed-dim/45 text-primary'
                  : day.status === 'deficit'
                  ? 'bg-error-container text-on-error-container'
                  : day.status === 'today'
                  ? 'bg-surface-container-high text-primary-container ring-1 ring-primary-container'
                  : 'bg-surface-container text-on-surface-variant/60';

              return (
                <button
                  key={day.day}
                  type="button"
                  onClick={() => setSelectedDayNum(day.day)}
                  className={`aspect-square rounded-lg font-mono text-xs font-semibold flex flex-col items-center justify-center transition-transform cursor-pointer tabular-nums focus:outline-none ${bgClass} ${
                    isSelected ? 'scale-105 ring-2 ring-primary' : 'hover:scale-105'
                  }`}
                >
                  <span>{day.day}</span>
                </button>
              );
            })}
          </div>

          {/* Selected Day Inspector */}
          <div className="rounded-lg bg-surface-container p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="font-[var(--font-display)] text-sm font-semibold text-primary tabular-nums">
                Day {selectedDay.day} · {selectedDay.weekday}, {selectedDay.dateLabel}
              </div>
              <span
                className={`font-mono text-[10px] font-bold uppercase ${
                  selectedDay.status === 'deficit'
                    ? 'text-error'
                    : selectedDay.status === 'upcoming'
                    ? 'text-on-surface-variant'
                    : 'text-primary-container'
                }`}
              >
                {selectedDay.status}
              </span>
            </div>
            <p className="text-xs text-on-surface-variant">{selectedDay.note}</p>
            <div className="flex items-center gap-4 font-mono text-[11px] text-on-surface pt-1 tabular-nums">
              <span>Study: {selectedDay.studyHours.toFixed(1)}h</span>
              <span>Hypertrophy: {selectedDay.hypertrophyHours.toFixed(1)}h</span>
              {selectedDay.debtLogged > 0 && (
                <span className="text-error">Debt: +{selectedDay.debtLogged.toFixed(1)}h</span>
              )}
            </div>
          </div>
        </section>

        {/* Weekly Volume Breakdown */}
        <section className="lg:col-span-5 rounded-xl bg-surface-container-low p-5 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-[var(--font-display)] text-lg font-semibold text-primary flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary-container" />
              Weekly Volume Split
            </h2>
            <TrendingUp className="w-4 h-4 text-on-surface-variant" />
          </div>

          <div className="space-y-4">
            {weekStats.map((w) => {
              const total = w.study + w.gym;
              const studyPct = (w.study / maxWeekHours) * 100;
              const gymPct = (w.gym / maxWeekHours) * 100;
              return (
                <div key={w.label} className="space-y-2">
                  <div className="flex items-center justify-between font-mono text-xs tabular-nums">
                    <span className="text-primary font-medium">{w.label}</span>
                    <span className="text-on-surface-variant">
                      {total.toFixed(1)}h total ({w.study.toFixed(1)}h / {w.gym.toFixed(1)}h)
                    </span>
                  </div>
                  <div className="w-full h-5 rounded-lg bg-surface-container-highest overflow-hidden flex">
                    <div
                      className="h-full bg-primary-container transition-all duration-300"
                      style={{ width: `${studyPct}%` }}
                    />
                    <div
                      className="h-full bg-secondary-fixed-dim transition-all duration-300"
                      style={{ width: `${gymPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-lg bg-surface-container p-3.5 space-y-1.5 text-xs text-on-surface-variant">
            <div className="font-mono text-[11px] text-primary font-semibold">
              Cycle Baseline Rule
            </div>
            <p className="leading-relaxed">
              Every uncompleted weekday block is auto-audited into Sunday's Recovery Vault.
              Clearing Sunday before 23:59 locks your streak through Day {profile.cycleTotal}.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
