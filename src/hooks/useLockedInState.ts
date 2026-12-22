import { useCallback, useEffect, useMemo, useState } from 'react';
import { INITIAL_STATE } from '../data/seed';
import type {
  AppState,
  DailyTask,
  DelinquencyEvent,
  ProfileSettings,
  RecoveryBlock,
  TaskCategory,
} from '../types/lockedin';

const STORAGE_KEY = 'lockedin_vault_state_v1';

function loadInitialState(): AppState {
  if (typeof window === 'undefined') return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed.recoveryBlocks || !parsed.delinquencies || !parsed.profile) {
      return INITIAL_STATE;
    }
    return {
      ...INITIAL_STATE,
      ...parsed,
      profile: { ...INITIAL_STATE.profile, ...parsed.profile },
    };
  } catch {
    return INITIAL_STATE;
  }
}

export function useLockedInState() {
  const [state, setState] = useState<AppState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const metrics = useMemo(() => {
    const workBlocks = state.recoveryBlocks.filter((b) => b.type === 'work');
    const pendingWorkBlocks = workBlocks.filter((b) => !b.completed);
    const completedWorkBlocks = workBlocks.filter((b) => b.completed);

    const studyActive = pendingWorkBlocks
      .filter((b) => (b.category ?? 'study') === 'study')
      .reduce((acc, b) => acc + b.durationHours, 0);

    const hypertrophyActive = pendingWorkBlocks
      .filter((b) => b.category === 'hypertrophy')
      .reduce((acc, b) => acc + b.durationHours, 0);

    const totalActiveDebt = Number((studyActive + hypertrophyActive).toFixed(1));
    const clearedHours = Number(
      completedWorkBlocks.reduce((acc, b) => acc + b.durationHours, 0).toFixed(1)
    );
    const totalQueuedHours = Number(
      workBlocks.reduce((acc, b) => acc + b.durationHours, 0).toFixed(1)
    );

    const maxCapacity = state.profile.maxSundayCapacity;
    const bufferRemaining = Number(Math.max(0, maxCapacity - totalActiveDebt).toFixed(1));
    const overCapacity = totalActiveDebt > maxCapacity;

    const studyPct = maxCapacity > 0 ? Math.min(100, (studyActive / maxCapacity) * 100) : 0;
    const hypertrophyPct =
      maxCapacity > 0 ? Math.min(100 - studyPct, (hypertrophyActive / maxCapacity) * 100) : 0;
    const clearedPct =
      maxCapacity > 0
        ? Math.min(100 - studyPct - hypertrophyPct, (clearedHours / maxCapacity) * 100)
        : 0;
    const bufferPct = Math.max(0, 100 - studyPct - hypertrophyPct - clearedPct);

    const backlogStudy = Number(
      state.recoveryBlocks
        .filter((b) => b.type === 'work' && !b.completed && (b.category ?? 'study') === 'study' && !b.isNew)
        .reduce((acc, b) => acc + b.durationHours, 0)
        .toFixed(1)
    );
    const offloadStudy = Number(
      state.recoveryBlocks
        .filter((b) => b.type === 'work' && !b.completed && (b.category ?? 'study') === 'study' && b.isNew)
        .reduce((acc, b) => acc + b.durationHours, 0)
        .toFixed(1)
    );

    const activeDelinquencies = state.delinquencies.filter((d) => d.status !== 'cleared').length;

    const latestEndTime =
      workBlocks.length > 0
        ? [...workBlocks].sort((a, b) => a.endTime.localeCompare(b.endTime)).at(-1)?.endTime ?? '18:00'
        : '18:00';

    return {
      studyActive: Number(studyActive.toFixed(1)),
      hypertrophyActive: Number(hypertrophyActive.toFixed(1)),
      backlogStudy,
      offloadStudy,
      totalActiveDebt,
      clearedHours,
      totalQueuedHours,
      maxCapacity,
      bufferRemaining,
      overCapacity,
      studyPct,
      hypertrophyPct,
      clearedPct,
      bufferPct,
      activeDelinquencies,
      workBlockCount: workBlocks.length,
      totalBlockCount: state.recoveryBlocks.length,
      latestEndTime,
    };
  }, [state.recoveryBlocks, state.delinquencies, state.profile.maxSundayCapacity]);

  const toggleBlockComplete = useCallback((blockId: string) => {
    setState((prev) => {
      const nextBlocks = prev.recoveryBlocks.map((b) =>
        b.id === blockId && b.type === 'work' ? { ...b, completed: !b.completed } : b
      );
      const nextDelinquencies = prev.delinquencies.map((d) => {
        if (!d.linkedBlockIds.length) return d;
        const allLinkedDone = d.linkedBlockIds.every((id) => {
          const block = nextBlocks.find((b) => b.id === id);
          return !block || block.completed;
        });
        if (allLinkedDone && d.status !== 'cleared') {
          return { ...d, status: 'cleared' as const };
        }
        if (!allLinkedDone && d.status === 'cleared') {
          return { ...d, status: d.isRecent ? ('rebalanced' as const) : ('queued' as const) };
        }
        return d;
      });
      return { ...prev, recoveryBlocks: nextBlocks, delinquencies: nextDelinquencies };
    });
  }, []);

  const toggleDelinquencyCleared = useCallback((delinquencyId: string) => {
    setState((prev) => ({
      ...prev,
      delinquencies: prev.delinquencies.map((d) => {
        if (d.id !== delinquencyId) return d;
        const nextStatus =
          d.status === 'cleared' ? (d.isRecent ? 'rebalanced' : 'queued') : 'cleared';
        return { ...d, status: nextStatus };
      }),
    }));
  }, []);

  const deleteDelinquency = useCallback((delinquencyId: string) => {
    setState((prev) => ({
      ...prev,
      delinquencies: prev.delinquencies.filter((d) => d.id !== delinquencyId),
    }));
  }, []);

  const setScheduleLocked = useCallback((locked: boolean) => {
    setState((prev) => ({ ...prev, scheduleLocked: locked }));
  }, []);

  const updateRecoveryBlock = useCallback((updated: RecoveryBlock) => {
    setState((prev) => ({
      ...prev,
      recoveryBlocks: prev.recoveryBlocks
        .map((b) => (b.id === updated.id ? updated : b))
        .sort((a, b) => a.startTime.localeCompare(b.startTime)),
      scheduleLocked: false,
    }));
  }, []);

  const addRecoveryBlock = useCallback((block: Omit<RecoveryBlock, 'id'>) => {
    const newBlock: RecoveryBlock = {
      ...block,
      id: `blk-${Date.now()}`,
    };
    setState((prev) => ({
      ...prev,
      recoveryBlocks: [...prev.recoveryBlocks, newBlock].sort((a, b) =>
        a.startTime.localeCompare(b.startTime)
      ),
      scheduleLocked: false,
    }));
  }, []);

  const deleteRecoveryBlock = useCallback((blockId: string) => {
    setState((prev) => ({
      ...prev,
      recoveryBlocks: prev.recoveryBlocks.filter((b) => b.id !== blockId),
      delinquencies: prev.delinquencies.map((d) => ({
        ...d,
        linkedBlockIds: d.linkedBlockIds.filter((id) => id !== blockId),
      })),
      scheduleLocked: false,
    }));
  }, []);

  const toggleDailyTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          status: t.status === 'completed' ? 'pending' : 'completed',
          offloadReason: t.status === 'completed' ? t.offloadReason : undefined,
        };
      }),
    }));
  }, []);

  const addDailyTask = useCallback(
    (payload: {
      title: string;
      description: string;
      category: TaskCategory;
      scheduledSlot: string;
      durationHours: number;
    }) => {
      const task: DailyTask = {
        id: `dt-${Date.now()}`,
        dayNumber: state.profile.cycleDay,
        status: 'pending',
        ...payload,
      };
      setState((prev) => ({
        ...prev,
        dailyTasks: [...prev.dailyTasks, task],
      }));
    },
    [state.profile.cycleDay]
  );

  const deleteDailyTask = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      dailyTasks: prev.dailyTasks.filter((t) => t.id !== taskId),
    }));
  }, []);

  const offloadTaskToVault = useCallback(
    (task: DailyTask, reason: string, startTime: string, endTime: string) => {
      const blockId = `blk-offload-${Date.now()}`;
      const newBlock: RecoveryBlock = {
        id: blockId,
        type: 'work',
        category: task.category,
        startTime,
        endTime,
        durationHours: task.durationHours,
        title: `Offloaded ${task.category === 'study' ? 'Deep Work' : 'Hypertrophy'} Block`,
        description: `${task.title} — queued from Day ${state.profile.cycleDay} audit.`,
        completed: false,
        isNew: true,
        source: `Day ${state.profile.cycleDay} Audit Offload`,
      };
      const newDelinquency: DelinquencyEvent = {
        id: `del-${Date.now()}`,
        dayNumber: state.profile.cycleDay,
        title: `${task.title.slice(0, 26)}${task.title.length > 26 ? '…' : ''}`,
        summary: `${task.durationHours.toFixed(1)}h ${
          task.category === 'study' ? 'Deep Work' : 'Hypertrophy'
        } Skipped`,
        debtHours: task.durationHours,
        studyHours: task.category === 'study' ? task.durationHours : 0,
        hypertrophyHours: task.category === 'hypertrophy' ? task.durationHours : 0,
        shiftedTo: `Shifted ${startTime} Sun`,
        reason: reason.trim() || 'Deferred for recovery',
        status: 'rebalanced',
        isRecent: true,
        linkedBlockIds: [blockId],
      };

      setState((prev) => ({
        ...prev,
        scheduleLocked: false,
        dailyTasks: prev.dailyTasks.map((t) =>
          t.id === task.id ? { ...t, status: 'offloaded', offloadReason: newDelinquency.reason } : t
        ),
        delinquencies: [newDelinquency, ...prev.delinquencies],
        recoveryBlocks: [...prev.recoveryBlocks, newBlock].sort((a, b) =>
          a.startTime.localeCompare(b.startTime)
        ),
      }));
    },
    [state.profile.cycleDay]
  );

  const toggleShieldRule = useCallback((ruleId: string) => {
    setState((prev) => ({
      ...prev,
      shieldRules: prev.shieldRules.map((r) =>
        r.id === ruleId ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  }, []);

  const updateProfile = useCallback((patch: Partial<ProfileSettings>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const resetAllData = useCallback(() => {
    setState(INITIAL_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    state,
    metrics,
    toggleBlockComplete,
    toggleDelinquencyCleared,
    deleteDelinquency,
    setScheduleLocked,
    updateRecoveryBlock,
    addRecoveryBlock,
    deleteRecoveryBlock,
    toggleDailyTask,
    addDailyTask,
    deleteDailyTask,
    offloadTaskToVault,
    toggleShieldRule,
    updateProfile,
    resetAllData,
  };
}
