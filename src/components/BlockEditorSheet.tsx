import React, { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { BlockType, RecoveryBlock, TaskCategory } from '../types/lockedin';

interface BlockEditorSheetProps {
  open: boolean;
  blocks: RecoveryBlock[];
  initialBlockId?: string;
  onClose: () => void;
  onSaveBlock: (block: RecoveryBlock) => void;
  onAddBlock: (block: Omit<RecoveryBlock, 'id'>) => void;
  onDeleteBlock: (blockId: string) => void;
}

export const BlockEditorSheet: React.FC<BlockEditorSheetProps> = ({
  open,
  blocks,
  initialBlockId,
  onClose,
  onSaveBlock,
  onAddBlock,
  onDeleteBlock,
}) => {
  const [selectedId, setSelectedId] = useState<string>('new');
  const [type, setType] = useState<BlockType>('work');
  const [category, setCategory] = useState<TaskCategory>('study');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('18:30');
  const [endTime, setEndTime] = useState('19:30');
  const [durationHours, setDurationHours] = useState('1.0');

  useEffect(() => {
    if (!open) return;
    if (initialBlockId) {
      const target = blocks.find((b) => b.id === initialBlockId);
      if (target) {
        loadBlock(target);
        return;
      }
    }
    if (blocks.length > 0) {
      loadBlock(blocks[0]);
    } else {
      startNew();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialBlockId]);

  const loadBlock = (block: RecoveryBlock) => {
    setSelectedId(block.id);
    setType(block.type);
    setCategory(block.category ?? 'study');
    setTitle(block.title);
    setDescription(block.description);
    setStartTime(block.startTime);
    setEndTime(block.endTime);
    setDurationHours(block.durationHours.toFixed(1));
  };

  const startNew = () => {
    setSelectedId('new');
    setType('work');
    setCategory('study');
    setTitle('');
    setDescription('');
    setStartTime('18:30');
    setEndTime('19:30');
    setDurationHours('1.0');
  };

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const duration = Math.max(0.5, Number(durationHours) || 1.0);

    if (selectedId === 'new') {
      onAddBlock({
        type,
        category: type === 'work' ? category : undefined,
        title: title.trim(),
        description: description.trim() || (type === 'buffer' ? 'Rest Interval' : 'Recovery session.'),
        startTime,
        endTime,
        durationHours: duration,
        completed: false,
        isNew: type === 'work',
      });
    } else {
      const existing = blocks.find((b) => b.id === selectedId);
      if (existing) {
        onSaveBlock({
          ...existing,
          type,
          category: type === 'work' ? category : undefined,
          title: title.trim(),
          description: description.trim() || existing.description,
          startTime,
          endTime,
          durationHours: duration,
        });
      }
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-end lg:items-center justify-center p-0 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Adjust Sunday Blueprint Blocks"
    >
      <div className="w-full lg:max-w-lg max-h-[90dvh] rounded-t-3xl lg:rounded-2xl bg-surface-container-low shadow-2xl flex flex-col overflow-hidden">
        {/* Grab Handle on Mobile */}
        <div className="lg:hidden w-10 h-1.5 rounded-full bg-surface-container-highest mx-auto mt-3" />

        <div className="px-5 py-4 flex items-center justify-between border-b border-surface-container-highest">
          <div>
            <h2 className="font-[var(--font-display)] text-lg font-semibold text-primary">
              Adjust Sunday Blocks
            </h2>
            <p className="font-mono text-[11px] text-on-surface-variant">
              Editing unlocks the active Sunday protocol
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close block editor"
            className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Block Selector Strip */}
          <div className="space-y-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant block">
              Select Block or Create New
            </span>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {blocks.map((block) => (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => loadBlock(block)}
                  className={`px-3 py-2 rounded-lg font-mono text-[11px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedId === block.id
                      ? 'bg-primary-container text-on-primary-fixed font-bold'
                      : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                  }`}
                >
                  {block.startTime} · {block.title.slice(0, 14)}
                </button>
              ))}
              <button
                type="button"
                onClick={startNew}
                className={`px-3 py-2 rounded-lg font-mono text-[11px] whitespace-nowrap shrink-0 flex items-center gap-1 transition-colors cursor-pointer ${
                  selectedId === 'new'
                    ? 'bg-primary-container text-on-primary-fixed font-bold'
                    : 'bg-surface-container-high text-primary hover:bg-surface-variant'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                New
              </button>
            </div>
          </div>

          <form id="block-editor-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="font-mono text-[11px] text-on-surface-variant">Block Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as BlockType)}
                  className="w-full h-11 px-3 rounded-lg bg-surface-container text-sm text-primary focus:outline-none focus:ring-2 focus:ring-primary-container"
                >
                  <option value="work">Recovery Work</option>
                  <option value="buffer">Buffer / Rest</option>
                </select>
              </div>
              {type === 'work' && (
                <div className="space-y-1">
                  <label className="font-mono text-[11px] text-on-surface-variant">Pillar</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TaskCategory)}
                    className="w-full h-11 px-3 rounded-lg bg-surface-container text-sm text-primary focus:outline-none focus:ring-2 focus:ring-primary-container"
                  >
                    <option value="study">Study / Deep Work</option>
                    <option value="hypertrophy">Hypertrophy</option>
                  </select>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[11px] text-on-surface-variant">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Afternoon Deep Work Sprint"
                required
                className="w-full h-11 px-3 rounded-lg bg-surface-container text-sm text-primary placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[11px] text-on-surface-variant">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Scope or exercises for this block"
                className="w-full p-3 rounded-lg bg-surface-container text-sm text-primary placeholder:text-on-surface-variant/60 focus:outline-none focus:ring-2 focus:ring-primary-container resize-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="font-mono text-[11px] text-on-surface-variant">Start</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full h-11 px-2.5 rounded-lg bg-surface-container text-sm font-mono text-primary focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
              <div className="space-y-1">
                <label className="font-mono text-[11px] text-on-surface-variant">End</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full h-11 px-2.5 rounded-lg bg-surface-container text-sm font-mono text-primary focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
              <div className="space-y-1">
                <label className="font-mono text-[11px] text-on-surface-variant">Hours</label>
                <input
                  type="number"
                  step="0.5"
                  min="0.5"
                  max="6"
                  value={durationHours}
                  onChange={(e) => setDurationHours(e.target.value)}
                  className="w-full h-11 px-2.5 rounded-lg bg-surface-container text-sm font-mono text-primary focus:outline-none focus:ring-2 focus:ring-primary-container tabular-nums"
                />
              </div>
            </div>
          </form>
        </div>

        <div className="px-5 py-4 border-t border-surface-container-highest flex items-center justify-between gap-3 bg-surface-container-lowest/60 pb-safe">
          {selectedId !== 'new' ? (
            <button
              type="button"
              onClick={() => {
                onDeleteBlock(selectedId);
                onClose();
              }}
              className="h-11 px-3.5 rounded-lg bg-surface-container-high hover:bg-error-container text-error hover:text-on-error-container font-mono text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-4 rounded-lg bg-surface-container-high text-on-surface font-mono text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="block-editor-form"
              className="h-11 px-5 rounded-lg bg-primary-container text-on-primary-fixed font-[var(--font-display)] text-xs font-bold cursor-pointer hover:brightness-105"
            >
              {selectedId === 'new' ? 'Add Block' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
