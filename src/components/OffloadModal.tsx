import React, { useState } from 'react';
import { CornerUpRight, X } from 'lucide-react';
import type { DailyTask } from '../types/lockedin';

interface OffloadModalProps {
  task: DailyTask | null;
  onClose: () => void;
  onConfirm: (task: DailyTask, reason: string, startTime: string, endTime: string) => void;
}

const PRESET_REASONS = [
  'Exam Crunch Exhaustion',
  'Travel Schedule Delay',
  'Recovery Fatigue',
  'Unexpected Work Incident',
];

export const OffloadModal: React.FC<OffloadModalProps> = ({ task, onClose, onConfirm }) => {
  const [reason, setReason] = useState(PRESET_REASONS[0]);
  const [startTime, setStartTime] = useState('18:30');
  const [endTime, setEndTime] = useState('19:30');

  if (!task) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(task, reason, startTime, endTime);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-end lg:items-center justify-center p-0 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Offload Task to Sunday Recovery Vault"
    >
      <div className="w-full lg:max-w-md rounded-t-3xl lg:rounded-2xl bg-surface-container-low shadow-2xl overflow-hidden">
        <div className="lg:hidden w-10 h-1.5 rounded-full bg-surface-container-highest mx-auto mt-3" />

        <div className="px-5 py-4 flex items-center justify-between border-b border-surface-container-highest">
          <div>
            <h2 className="font-[var(--font-display)] text-lg font-semibold text-primary">
              Offload to Sunday Vault
            </h2>
            <p className="font-mono text-[11px] text-error">
              +{task.durationHours.toFixed(1)}h Discipline Debt queued
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close offload dialog"
            className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="rounded-lg bg-surface-container p-3.5 space-y-1">
            <div className="font-[var(--font-display)] text-sm font-semibold text-primary">
              {task.title}
            </div>
            <div className="font-mono text-[11px] text-on-surface-variant">
              {task.category === 'study' ? 'Study' : 'Hypertrophy'} · {task.durationHours.toFixed(1)}h
            </div>
          </div>

          <div className="space-y-2">
            <label className="font-mono text-[11px] text-on-surface-variant block">
              Audit Reason
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_REASONS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReason(preset)}
                  className={`px-2.5 py-1 rounded-md font-mono text-[10px] cursor-pointer transition-colors ${
                    reason === preset
                      ? 'bg-primary-container text-on-primary-fixed font-bold'
                      : 'bg-surface-container-high text-on-surface-variant hover:text-primary'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Custom audit reason"
              className="w-full h-11 px-3 rounded-lg bg-surface-container text-sm text-primary focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="font-mono text-[11px] text-on-surface-variant">Sunday Start</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-surface-container text-sm font-mono text-primary focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>
            <div className="space-y-1">
              <label className="font-mono text-[11px] text-on-surface-variant">Sunday End</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-surface-container text-sm font-mono text-primary focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>
          </div>

          <div className="pt-2 pb-safe flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-4 rounded-lg bg-surface-container-high text-on-surface font-mono text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-11 px-5 rounded-lg bg-primary-container text-on-primary-fixed font-[var(--font-display)] text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-105"
            >
              <CornerUpRight className="w-4 h-4" />
              <span>Shift to Sunday</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
