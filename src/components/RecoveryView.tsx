import React, { useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  Coffee,
  CornerUpRight,
  GitBranch,
  Lock,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  TimerOff,
  Trash2,
  Unlock,
} from 'lucide-react';
import type { DelinquencyEvent, ProfileSettings, RecoveryBlock } from '../types/lockedin';

interface RecoveryMetrics {
  studyActive: number;
  hypertrophyActive: number;
  backlogStudy: number;
  offloadStudy: number;
  totalActiveDebt: number;
  clearedHours: number;
  totalQueuedHours: number;
  maxCapacity: number;
  bufferRemaining: number;
  overCapacity: boolean;
  studyPct: number;
  hypertrophyPct: number;
  clearedPct: number;
  bufferPct: number;
  activeDelinquencies: number;
  workBlockCount: number;
  totalBlockCount: number;
  latestEndTime: string;
}

interface RecoveryViewProps {
  profile: ProfileSettings;
  delinquencies: DelinquencyEvent[];
  recoveryBlocks: RecoveryBlock[];
  scheduleLocked: boolean;
  metrics: RecoveryMetrics;
  onToggleBlockComplete: (blockId: string) => void;
  onToggleDelinquencyCleared: (id: string) => void;
  onDeleteDelinquency: (id: string) => void;
  onLockChange: (locked: boolean) => void;
  onOpenEditor: (blockId?: string) => void;
}

export const RecoveryView: React.FC<RecoveryViewProps> = ({
  profile,
  delinquencies,
  recoveryBlocks,
  scheduleLocked,
  metrics,
  onToggleBlockComplete,
  onToggleDelinquencyCleared,
  onDeleteDelinquency,
  onLockChange,
  onOpenEditor,
}) => {
  const [enforcing, setEnforcing] = useState(false);
  const [expandedDelId, setExpandedDelId] = useState<string | null>(null);

  const handleLockClick = () => {
    if (scheduleLocked) {
      onLockChange(false);
      return;
    }
    setEnforcing(true);
    window.setTimeout(() => {
      setEnforcing(false);
      onLockChange(true);
    }, 650);
  };

  const isCleared = metrics.totalActiveDebt <= 0;

  return (
    <div className="flex flex-col w-full pb-6 space-y-6 lg:space-y-8">
      {/* Header Sub-banner */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2 min-w-0">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-container opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary-container" />
          </span>
          <span className="font-mono text-[11px] uppercase text-on-surface tracking-wider truncate">
            Sunday Recovery Vault
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-primary-container shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span className="font-mono text-[11px] font-semibold tracking-tight whitespace-nowrap tabular-nums">
            {isCleared
              ? 'Cleared • 0.0h Debt'
              : `Rebalanced • ${metrics.totalActiveDebt.toFixed(1)}h Queued`}
          </span>
        </div>
      </div>

      {/* Main Responsive Grid: Single column on mobile (exact Stitch flow), 2-column on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column: Hero Liability Card + Logged Delinquencies */}
        <div className="lg:col-span-7 space-y-6">
          {/* Primary Hero Card: Total Outstanding Liability */}
          <section className="relative overflow-hidden rounded-xl bg-surface-container-low p-5 lg:p-6 space-y-4 shadow-xl">
            <div className="absolute -top-16 -right-16 w-40 h-40 rounded-full bg-primary-container/10 blur-2xl pointer-events-none" />

            <div className="flex items-start justify-between gap-4 relative">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[11px] text-on-surface-variant uppercase tracking-widest">
                    Total Outstanding Liability
                  </span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider ${
                      isCleared
                        ? 'bg-primary-container text-on-primary-fixed'
                        : 'bg-error-container text-on-error-container'
                    }`}
                  >
                    {isCleared ? 'CLEARED' : 'DEFICIT'}
                  </span>
                </div>
                <div className="flex items-baseline gap-2 pt-0.5">
                  <span className="font-[var(--font-display)] text-[28px] lg:text-[40px] leading-none font-bold text-primary tracking-tight tabular-nums">
                    {metrics.totalActiveDebt.toFixed(1)}h
                  </span>
                  <span className="font-mono text-[14px] text-primary-fixed-dim">
                    Discipline Debt
                  </span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="font-mono text-[11px] text-on-surface-variant block">
                  Clearance Deadline
                </span>
                <span
                  className={`font-mono text-[11px] font-semibold flex items-center justify-end gap-1 mt-1 whitespace-nowrap ${
                    isCleared ? 'text-primary-container' : 'text-error'
                  }`}
                >
                  <Clock className="w-3 h-3" />
                  {isCleared ? 'Ledger Rezeroed' : 'Sun 23:59'}
                </span>
              </div>
            </div>

            {/* Breakdown Ledger Sub-bar */}
            <div className="p-3.5 rounded-lg bg-surface-container space-y-2.5 relative">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs font-mono">
                <span className="text-on-surface flex items-center gap-1.5 flex-wrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary-container shrink-0" />
                  <span>
                    Study:{' '}
                    <span className="text-primary font-bold tabular-nums">
                      {metrics.studyActive.toFixed(1)}h
                    </span>
                  </span>
                  {metrics.studyActive > 0 && (
                    <span className="text-[10px] text-on-surface-variant tabular-nums">
                      ({metrics.backlogStudy.toFixed(1)}h backlog + {metrics.offloadStudy.toFixed(1)}h offload)
                    </span>
                  )}
                </span>
                <span className="text-on-surface flex items-center gap-1.5 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary-fixed shrink-0" />
                  <span>
                    Hypertrophy:{' '}
                    <span className="text-primary font-bold tabular-nums">
                      {metrics.hypertrophyActive.toFixed(1)}h
                    </span>
                  </span>
                </span>
              </div>

              {/* Capacity Gauge */}
              <div className="space-y-1.5">
                <div className="w-full h-2.5 rounded-full bg-surface-container-highest overflow-hidden flex">
                  {metrics.studyPct > 0 && (
                    <div
                      className="h-full bg-primary-container transition-all duration-300"
                      style={{ width: `${metrics.studyPct}%` }}
                      title={`Study: ${metrics.studyActive.toFixed(1)}h`}
                    />
                  )}
                  {metrics.hypertrophyPct > 0 && (
                    <div
                      className="h-full bg-secondary-fixed-dim transition-all duration-300"
                      style={{ width: `${metrics.hypertrophyPct}%` }}
                      title={`Hypertrophy: ${metrics.hypertrophyActive.toFixed(1)}h`}
                    />
                  )}
                  {metrics.clearedPct > 0 && (
                    <div
                      className="h-full bg-surface-tint/40 transition-all duration-300"
                      style={{ width: `${metrics.clearedPct}%` }}
                      title={`Cleared: ${metrics.clearedHours.toFixed(1)}h`}
                    />
                  )}
                  {metrics.bufferPct > 0 && (
                    <div
                      className="h-full bg-surface-variant transition-all duration-300"
                      style={{ width: `${metrics.bufferPct}%` }}
                    />
                  )}
                </div>
                <div className="flex flex-wrap justify-between items-center gap-2 text-[10px] font-mono text-on-surface-variant pt-0.5 tabular-nums">
                  <span>
                    {metrics.totalActiveDebt.toFixed(1)}h Active Allocation
                    {metrics.clearedHours > 0 ? ` · ${metrics.clearedHours.toFixed(1)}h Cleared` : ''}
                  </span>
                  <span className={metrics.overCapacity ? 'text-error font-semibold' : ''}>
                    {metrics.overCapacity
                      ? `Over Cap by ${(metrics.totalActiveDebt - metrics.maxCapacity).toFixed(1)}h (Max ${metrics.maxCapacity.toFixed(1)}h)`
                      : `Buffer Remaining: ${metrics.bufferRemaining.toFixed(1)}h (Max ${metrics.maxCapacity.toFixed(1)}h)`}
                  </span>
                </div>
              </div>
            </div>

            {/* Shield Protection Banner */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container-highest/60 text-on-surface relative">
              <div className="w-8 h-8 rounded-full bg-primary-container/15 flex items-center justify-center flex-shrink-0 text-primary-container">
                <ShieldCheck className="w-[18px] h-[18px]" />
              </div>
              <p className="text-[14px] leading-snug text-on-surface-variant">
                <strong className="text-on-surface font-medium">
                  Sunday auto-absorption preserves your {profile.streakDays}-Day Streak.
                </strong>{' '}
                {isCleared
                  ? 'All queued recovery hours are complete and protected through the next cycle.'
                  : 'Failure drops streak balance directly to Day 0.'}
              </p>
            </div>
          </section>

          {/* Delinquency Audit Section */}
          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h2 className="font-[var(--font-display)] text-[20px] font-semibold text-on-surface flex items-center gap-2">
                <ReceiptText className="w-4 h-4 text-primary-container shrink-0" />
                Logged Delinquencies
              </h2>
              <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                {delinquencies.length} Audited {delinquencies.length === 1 ? 'Event' : 'Events'}
              </span>
            </div>

            {delinquencies.length === 0 ? (
              <div className="rounded-xl bg-surface-container-low p-6 text-center space-y-2">
                <CheckCircle2 className="w-6 h-6 text-primary-container mx-auto" />
                <div className="font-[var(--font-display)] text-sm font-semibold text-primary">
                  Zero Delinquencies Logged
                </div>
                <p className="text-xs text-on-surface-variant">
                  Offload skipped sessions from the Daily tab if you need to shift debt into Sunday.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {delinquencies.map((item) => {
                  const isExpanded = expandedDelId === item.id;
                  const isRecentActive = item.isRecent && item.status !== 'cleared';
                  return (
                    <div
                      key={item.id}
                      className={`relative rounded-lg p-3.5 space-y-2 transition-all ${
                        item.status === 'cleared'
                          ? 'bg-surface-container-low/70 opacity-75'
                          : isRecentActive
                          ? 'bg-surface-container shadow-[0_0_16px_-4px_rgba(195,244,0,0.2)]'
                          : 'bg-surface-container-low'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedDelId(isExpanded ? null : item.id)}
                        className="w-full text-left space-y-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container rounded"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2 flex-wrap min-w-0">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wide shrink-0 ${
                                item.status === 'cleared'
                                  ? 'bg-surface-container-highest text-primary-container font-semibold'
                                  : isRecentActive
                                  ? 'bg-primary-container text-on-primary-fixed font-bold'
                                  : 'bg-surface-container-high text-on-surface-variant'
                              }`}
                            >
                              {item.isRecent ? `Just Added • Day ${item.dayNumber}` : `Day ${item.dayNumber}`}
                            </span>
                            <span
                              className={`font-[var(--font-display)] text-sm font-semibold tracking-tight truncate ${
                                item.status === 'cleared'
                                  ? 'text-on-surface-variant line-through'
                                  : isRecentActive
                                  ? 'text-primary'
                                  : 'text-on-surface'
                              }`}
                            >
                              {item.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <span
                              className={`font-mono text-[11px] font-semibold tabular-nums whitespace-nowrap ${
                                item.status === 'cleared' ? 'text-primary-container' : 'text-error'
                              }`}
                            >
                              {item.status === 'cleared' ? 'Cleared' : `+${item.debtHours.toFixed(1)}h Debt`}
                            </span>
                            <ChevronDown
                              className={`w-3.5 h-3.5 text-on-surface-variant transition-transform ${
                                isExpanded ? 'rotate-180' : ''
                              }`}
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 text-xs text-on-surface-variant flex-wrap">
                          <span className="flex items-center gap-1 font-mono">
                            <TimerOff className="w-3 h-3 text-on-surface-variant shrink-0" />
                            {item.summary}
                          </span>
                          <span
                            className={`font-mono flex items-center gap-1 ${
                              isRecentActive ? 'text-primary-fixed-dim' : 'text-on-surface'
                            }`}
                          >
                            <CornerUpRight className="w-3 h-3 shrink-0" />
                            {item.shiftedTo}
                          </span>
                        </div>

                        <div
                          className={`text-[11px] font-mono px-2.5 py-1.5 rounded flex items-center justify-between gap-2 ${
                            isRecentActive
                              ? 'bg-surface-container-high text-on-surface'
                              : 'bg-surface-container text-on-surface-variant'
                          }`}
                        >
                          <span className="truncate">Reason: {item.reason}</span>
                          <span
                            className={`flex items-center gap-1 flex-shrink-0 font-medium ${
                              item.status === 'cleared' || item.status === 'rebalanced'
                                ? 'text-primary-container'
                                : 'text-on-surface-variant'
                            }`}
                          >
                            {(item.status === 'cleared' || item.status === 'rebalanced') && (
                              <BadgeCheck className="w-3 h-3" />
                            )}
                            {item.status === 'cleared'
                              ? 'Resolved'
                              : item.status === 'rebalanced'
                              ? 'Rebalanced'
                              : 'Queued'}
                          </span>
                        </div>
                      </button>

                      {/* Expanded Audit Actions */}
                      {isExpanded && (
                        <div className="pt-2 flex items-center justify-end gap-2 border-t border-surface-container-highest">
                          <button
                            type="button"
                            onClick={() => onToggleDelinquencyCleared(item.id)}
                            className="px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-variant text-xs font-mono text-on-surface transition-colors cursor-pointer"
                          >
                            {item.status === 'cleared' ? 'Reopen Audit' : 'Mark Resolved'}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteDelinquency(item.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-surface-container-high hover:bg-error-container text-error hover:text-on-error-container text-xs font-mono flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Dynamic Sunday Blueprint Timeline + Action Footer */}
        <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-8">
          <section className="space-y-3">
            <div className="flex items-center justify-between px-1 gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <GitBranch className="w-4 h-4 text-primary-container shrink-0" />
                <h2 className="font-[var(--font-display)] text-[20px] font-semibold text-on-surface truncate">
                  Dynamic Sunday Blueprint
                </h2>
              </div>
              <span className="px-2.5 py-0.5 rounded-full font-mono text-[10px] bg-primary-container/20 text-primary-container font-semibold uppercase tracking-tight whitespace-nowrap shrink-0 tabular-nums">
                {metrics.totalBlockCount} Blocks ({metrics.totalQueuedHours.toFixed(1)}h)
              </span>
            </div>

            {/* Connected Timeline List */}
            <div className="relative pl-6 space-y-4">
              {/* Vertical Connecting Line */}
              <div className="absolute left-[10px] top-3 bottom-5 w-0.5 bg-surface-container-highest" />

              {recoveryBlocks.map((block) => {
                if (block.type === 'buffer') {
                  return (
                    <div key={block.id} className="relative group">
                      <div className="absolute -left-6 top-2 w-3 h-3 rounded-full bg-surface-variant ring-4 ring-surface" />
                      <button
                        type="button"
                        onClick={() => onOpenEditor(block.id)}
                        className="w-full text-left rounded-lg bg-surface-container-low hover:bg-surface-container p-2.5 flex items-center justify-between gap-2 opacity-85 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Coffee className="w-4 h-4 text-on-surface-variant shrink-0" />
                          <div className="min-w-0">
                            <span className="font-mono text-[11px] text-on-surface-variant font-medium block tabular-nums">
                              {block.startTime} - {block.endTime} (Buffering)
                            </span>
                            <span className="text-xs text-on-surface truncate block">
                              {block.title}
                            </span>
                          </div>
                        </div>
                        <span className="font-mono text-[10px] text-on-surface-variant shrink-0">
                          {block.description}
                        </span>
                      </button>
                    </div>
                  );
                }

                const isHypertrophy = block.category === 'hypertrophy';
                const isNew = Boolean(block.isNew && !block.completed);
                const dotColorClass = block.completed
                  ? 'bg-surface-tint'
                  : isNew
                  ? 'bg-primary-container shadow-[0_0_8px_rgba(195,244,0,0.8)]'
                  : isHypertrophy
                  ? 'bg-secondary-fixed'
                  : 'bg-primary-container';

                return (
                  <div key={block.id} className="relative group">
                    <div
                      className={`absolute -left-6 top-1.5 w-3 h-3 rounded-full ring-4 ring-surface transition-all ${dotColorClass}`}
                    />
                    <div
                      className={`rounded-lg p-3 space-y-1.5 transition-all ${
                        block.completed
                          ? 'bg-surface-container-low opacity-70'
                          : isNew
                          ? 'bg-surface-container-high shadow-md'
                          : 'bg-surface-container'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`font-mono text-[11px] font-bold tabular-nums ${
                              block.completed
                                ? 'text-on-surface-variant line-through'
                                : isHypertrophy
                                ? 'text-secondary-fixed'
                                : 'text-primary-container'
                            }`}
                          >
                            {block.startTime} - {block.endTime}
                          </span>
                          {isNew && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-primary-container text-on-primary-fixed font-extrabold">
                              NEW QUEUE
                            </span>
                          )}
                        </div>
                        <span
                          className={`font-mono text-[10px] px-1.5 py-0.5 rounded tabular-nums shrink-0 ${
                            block.completed
                              ? 'bg-surface-container-highest text-primary-container'
                              : isNew
                              ? 'bg-surface-container text-primary-container font-semibold'
                              : 'bg-surface-container-high text-primary'
                          }`}
                        >
                          {block.completed ? 'Cleared' : `+${block.durationHours.toFixed(1)}h Recovery`}
                        </span>
                      </div>

                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-1">
                          <div
                            className={`font-[var(--font-display)] text-sm font-semibold leading-snug ${
                              block.completed
                                ? 'text-on-surface-variant line-through'
                                : isNew
                                ? 'text-primary'
                                : 'text-on-surface'
                            }`}
                          >
                            {block.title}
                          </div>
                          <p className="text-xs text-on-surface-variant leading-relaxed">
                            {block.description}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onToggleBlockComplete(block.id)}
                          aria-label={block.completed ? `Mark ${block.title} incomplete` : `Complete ${block.title}`}
                          className={`min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container ${
                            block.completed
                              ? 'bg-primary-container/20 text-primary-container'
                              : 'bg-surface-container-highest/70 text-on-surface-variant hover:text-primary-container hover:bg-surface-container-highest'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Final Completion Milestone */}
              <div className="relative group">
                <div className="absolute -left-6 top-1.5 w-3 h-3 rounded-full bg-surface-tint ring-4 ring-surface" />
                <div className="rounded-lg bg-surface-container-lowest p-3 space-y-1">
                  <div className="flex items-center gap-1.5 text-primary-container font-mono text-[11px] font-semibold tabular-nums">
                    <BadgeCheck className="w-4 h-4 shrink-0" />
                    {metrics.latestEndTime} • Target Met &amp; Ledger Rezeroed
                  </div>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    {isCleared
                      ? `All queued debt cleared. ${profile.cycleTotal}-Day streak baseline protected through next cycle.`
                      : `All ${metrics.totalQueuedHours.toFixed(1)}h Debt Cleared. ${profile.cycleTotal}-Day streak baseline reinstated and protected through next cycle.`}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Action Footer CTAs */}
          <div className="pt-1 space-y-2.5">
            <button
              type="button"
              disabled={enforcing}
              onClick={handleLockClick}
              className={`w-full h-12 rounded-lg font-[var(--font-display)] text-sm font-bold flex items-center justify-center gap-2 tracking-tight transition-all active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container ${
                scheduleLocked
                  ? 'bg-surface-container-high text-primary-container hover:bg-surface-variant'
                  : 'bg-primary-container text-on-primary-fixed shadow-[0_0_20px_rgba(195,244,0,0.25)] hover:brightness-105'
              }`}
            >
              {enforcing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Enforcing Protocol...</span>
                </>
              ) : scheduleLocked ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {metrics.totalActiveDebt.toFixed(1)}h Protocol Locked
                  </span>
                  <Unlock className="w-3.5 h-3.5 ml-1 opacity-70" />
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>
                    Lock Rebalanced Sunday Schedule ({metrics.totalQueuedHours.toFixed(1)}h Total)
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenEditor()}
              className="w-full h-11 rounded-lg bg-surface-container-high text-on-surface font-[var(--font-display)] text-xs font-semibold flex items-center justify-center gap-1.5 tracking-tight hover:bg-surface-variant transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Adjust Blocks Manually</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
