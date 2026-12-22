import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CornerUpRight,
  Dumbbell,
  Plus,
  Trash2,
} from 'lucide-react';
import type { CycleDay, DailyTask, ProfileSettings, TaskCategory } from '../types/lockedin';

interface DailyViewProps {
  profile: ProfileSettings;
  dailyTasks: DailyTask[];
  cycleHistory: CycleDay[];
  totalDebt: number;
  onToggleTask: (taskId: string) => void;
  onAddTask: (payload: {
    title: string;
    description: string;
    category: TaskCategory;
    scheduledSlot: string;
    durationHours: number;
  }) => void;
  onDeleteTask: (taskId: string) => void;
  onOpenOffload: (task: DailyTask) => void;
  onJumpToRecovery: () => void;
}

export const DailyView: React.FC<DailyViewProps> = ({
  profile,
  dailyTasks,
  cycleHistory,
  totalDebt,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onOpenOffload,
  onJumpToRecovery,
}) => {
  const [selectedDay, setSelectedDay] = useState(profile.cycleDay);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState<TaskCategory>('study');
  const [newSlot, setNewSlot] = useState('19:00 - 20:00');
  const [newDuration, setNewDuration] = useState('1.0');

  const weekStrip = cycleHistory.slice(Math.max(0, profile.cycleDay - 7), profile.cycleDay);
  const activeDayRecord = cycleHistory.find((d) => d.day === selectedDay);

  const studyDone = dailyTasks
    .filter((t) => t.category === 'study' && t.status === 'completed')
    .reduce((acc, t) => acc + t.durationHours, 0);
  const studyTarget = dailyTasks
    .filter((t) => t.category === 'study')
    .reduce((acc, t) => acc + t.durationHours, 0);

  const gymDone = dailyTasks
    .filter((t) => t.category === 'hypertrophy' && t.status === 'completed')
    .reduce((acc, t) => acc + t.durationHours, 0);
  const gymTarget = dailyTasks
    .filter((t) => t.category === 'hypertrophy')
    .reduce((acc, t) => acc + t.durationHours, 0);

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const duration = Math.max(0.5, Number(newDuration) || 1.0);
    onAddTask({
      title: newTitle.trim(),
      description: newDesc.trim() || 'Focused execution block.',
      category: newCategory,
      scheduledSlot: newSlot.trim() || '19:00 - 20:00',
      durationHours: duration,
    });
    setNewTitle('');
    setNewDesc('');
    setShowAddForm(false);
  };

  return (
    <div className="flex flex-col w-full pb-6 space-y-6">
      {/* Sub-banner */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <div className="space-y-0.5">
          <span className="font-mono text-[11px] uppercase text-on-surface-variant tracking-wider block">
            Daily Execution Audit
          </span>
          <h1 className="font-[var(--font-display)] text-[26px] lg:text-[32px] font-semibold text-primary tracking-tight leading-tight">
            Day {selectedDay} Targets
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm((prev) => !prev)}
          className="h-10 px-3.5 rounded-lg bg-primary-container text-on-primary-fixed font-[var(--font-display)] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-105 transition-all shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Block</span>
        </button>
      </div>

      {/* Horizontal Week Strip */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {weekStrip.map((day) => {
          const isSelected = day.day === selectedDay;
          return (
            <button
              key={day.day}
              type="button"
              onClick={() => setSelectedDay(day.day)}
              className={`min-w-[60px] flex-1 flex flex-col items-center py-2.5 px-2 rounded-xl transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container ${
                isSelected
                  ? 'bg-primary-container text-on-primary-fixed'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <span className="font-mono text-[10px] uppercase">{day.weekday}</span>
              <span className="font-[var(--font-display)] text-base font-bold mt-0.5 tabular-nums">
                {day.day}
              </span>
              <span
                className={`w-1.5 h-1.5 rounded-full mt-1 ${
                  isSelected
                    ? 'bg-on-primary-fixed'
                    : day.status === 'deficit'
                    ? 'bg-error'
                    : day.status === 'completed' || day.status === 'recovered'
                    ? 'bg-primary-container'
                    : 'bg-outline-variant'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Daily Progress Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-surface-container-low p-4 space-y-2.5">
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="font-mono text-[11px]">Study</span>
                <BookOpen className="w-4 h-4 text-primary-container" />
              </div>
              <div className="flex items-baseline gap-1 font-[var(--font-display)] tabular-nums">
                <span className="text-2xl font-bold text-primary">{studyDone.toFixed(1)}h</span>
                <span className="text-xs font-mono text-on-surface-variant">
                  / {studyTarget.toFixed(1)}h
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-primary-container rounded-full transition-all duration-300"
                  style={{ width: `${studyTarget > 0 ? Math.min(100, (studyDone / studyTarget) * 100) : 0}%` }}
                />
              </div>
            </div>

            <div className="rounded-xl bg-surface-container-low p-4 space-y-2.5">
              <div className="flex items-center justify-between text-on-surface-variant">
                <span className="font-mono text-[11px]">Hypertrophy</span>
                <Dumbbell className="w-4 h-4 text-secondary-fixed" />
              </div>
              <div className="flex items-baseline gap-1 font-[var(--font-display)] tabular-nums">
                <span className="text-2xl font-bold text-primary">{gymDone.toFixed(1)}h</span>
                <span className="text-xs font-mono text-on-surface-variant">
                  / {gymTarget.toFixed(1)}h
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-secondary-fixed rounded-full transition-all duration-300"
                  style={{ width: `${gymTarget > 0 ? Math.min(100, (gymDone / gymTarget) * 100) : 0}%` }}
                />
              </div>
            </div>
          </div>

          {/* Vault Sync Card */}
          <div className="rounded-xl bg-surface-container p-4 flex items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                Sunday Recovery Vault
              </div>
              <div className="font-[var(--font-display)] text-base font-semibold text-primary tabular-nums">
                {totalDebt > 0 ? `${totalDebt.toFixed(1)}h Debt Queued` : 'Zero Debt Queued'}
              </div>
              <p className="text-xs text-on-surface-variant">
                Offload any skipped block below to auto-rebalance Sunday.
              </p>
            </div>
            <button
              type="button"
              onClick={onJumpToRecovery}
              className="h-10 px-3 rounded-lg bg-surface-container-high hover:bg-surface-variant text-primary-container font-mono text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
            >
              <span>Vault</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Add Task Form */}
          {showAddForm && (
            <form
              onSubmit={handleSubmitAdd}
              className="rounded-xl bg-surface-container-low p-4 space-y-3"
            >
              <div className="font-[var(--font-display)] text-sm font-semibold text-primary">
                New Daily Block
              </div>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Block title (e.g., Operating Systems Lab)"
                className="w-full h-10 px-3 rounded-lg bg-surface-container text-sm text-primary placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary-container"
                required
              />
              <input
                type="text"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                placeholder="Short scope or deliverables"
                className="w-full h-10 px-3 rounded-lg bg-surface-container text-sm text-primary placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as TaskCategory)}
                  className="h-10 px-2 rounded-lg bg-surface-container text-xs font-mono text-primary focus:outline-none focus:ring-2 focus:ring-primary-container"
                >
                  <option value="study">Study</option>
                  <option value="hypertrophy">Hypertrophy</option>
                </select>
                <input
                  type="text"
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  placeholder="19:00 - 20:00"
                  className="h-10 px-2.5 rounded-lg bg-surface-container text-xs font-mono text-primary focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="4"
                  value={newDuration}
                  onChange={(e) => setNewDuration(e.target.value)}
                  className="h-10 px-2.5 rounded-lg bg-surface-container text-xs font-mono text-primary focus:outline-none focus:ring-2 focus:ring-primary-container tabular-nums"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="h-9 px-3 rounded-lg bg-surface-container-high text-xs font-mono text-on-surface-variant cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-4 rounded-lg bg-primary-container text-on-primary-fixed text-xs font-bold font-[var(--font-display)] cursor-pointer"
                >
                  Save Block
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Column: Task Checklist for Selected Day */}
        <div className="lg:col-span-7 space-y-3">
          {selectedDay !== profile.cycleDay && activeDayRecord ? (
            <div className="rounded-xl bg-surface-container-low p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-primary-container uppercase">
                  Historical Audit · {activeDayRecord.dateLabel}
                </span>
                <span
                  className={`font-mono text-[11px] font-semibold uppercase ${
                    activeDayRecord.status === 'deficit'
                      ? 'text-error'
                      : 'text-primary-container'
                  }`}
                >
                  {activeDayRecord.status}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3 font-mono text-xs">
                <div className="rounded-lg bg-surface-container p-3">
                  <div className="text-on-surface-variant text-[10px]">Study</div>
                  <div className="text-primary text-base font-bold mt-1 tabular-nums">
                    {activeDayRecord.studyHours.toFixed(1)}h
                  </div>
                </div>
                <div className="rounded-lg bg-surface-container p-3">
                  <div className="text-on-surface-variant text-[10px]">Hypertrophy</div>
                  <div className="text-primary text-base font-bold mt-1 tabular-nums">
                    {activeDayRecord.hypertrophyHours.toFixed(1)}h
                  </div>
                </div>
                <div className="rounded-lg bg-surface-container p-3">
                  <div className="text-on-surface-variant text-[10px]">Debt Logged</div>
                  <div
                    className={`text-base font-bold mt-1 tabular-nums ${
                      activeDayRecord.debtLogged > 0 ? 'text-error' : 'text-primary-container'
                    }`}
                  >
                    {activeDayRecord.debtLogged.toFixed(1)}h
                  </div>
                </div>
              </div>
              <p className="text-sm text-on-surface-variant">{activeDayRecord.note}</p>
              <button
                type="button"
                onClick={() => setSelectedDay(profile.cycleDay)}
                className="text-xs font-mono text-primary-container hover:underline cursor-pointer"
              >
                Return to Day {profile.cycleDay} active queue
              </button>
            </div>
          ) : (
            dailyTasks.map((task) => {
              const isOffloaded = task.status === 'offloaded';
              const isCompleted = task.status === 'completed';
              return (
                <div
                  key={task.id}
                  className={`rounded-xl p-4 space-y-3 transition-all ${
                    isOffloaded
                      ? 'bg-surface-container shadow-[0_0_16px_-6px_rgba(195,244,0,0.2)]'
                      : isCompleted
                      ? 'bg-surface-container-low opacity-75'
                      : 'bg-surface-container-low'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container rounded"
                    >
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                          isCompleted
                            ? 'bg-primary-container text-on-primary-fixed'
                            : 'bg-surface-container-highest text-on-surface-variant'
                        }`}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-[11px] text-primary-container tabular-nums">
                            {task.scheduledSlot}
                          </span>
                          <span className="font-mono text-[11px] text-on-surface-variant">
                            · {task.category === 'study' ? 'Study' : 'Hypertrophy'} ·{' '}
                            {task.durationHours.toFixed(1)}h
                          </span>
                        </div>
                        <div
                          className={`font-[var(--font-display)] text-base font-semibold ${
                            isCompleted ? 'text-on-surface-variant line-through' : 'text-primary'
                          }`}
                        >
                          {task.title}
                        </div>
                        <p className="text-xs text-on-surface-variant">{task.description}</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      aria-label={`Delete ${task.title}`}
                      className="p-2 rounded-lg text-on-surface-variant hover:text-error hover:bg-surface-container-high transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-surface-container-highest">
                    {isOffloaded ? (
                      <div className="flex items-center justify-between w-full text-[11px] font-mono">
                        <span className="text-primary-fixed-dim flex items-center gap-1.5">
                          <CornerUpRight className="w-3.5 h-3.5" />
                          Offloaded to Sunday Vault ({task.offloadReason || 'Deferred'})
                        </span>
                        <button
                          type="button"
                          onClick={onJumpToRecovery}
                          className="text-primary-container font-semibold hover:underline cursor-pointer shrink-0"
                        >
                          Inspect
                        </button>
                      </div>
                    ) : (
                      <>
                        <span className="font-mono text-[11px] text-on-surface-variant">
                          {isCompleted ? 'Logged complete' : 'Pending execution'}
                        </span>
                        {!isCompleted && (
                          <button
                            type="button"
                            onClick={() => onOpenOffload(task)}
                            className="px-3 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-variant text-xs font-mono text-error flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <CornerUpRight className="w-3.5 h-3.5" />
                            <span>Offload to Sunday</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
