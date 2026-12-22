/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AppShell } from './components/AppShell';
import { BlockEditorSheet } from './components/BlockEditorSheet';
import { DailyView } from './components/DailyView';
import { LockdownView } from './components/LockdownView';
import { MonthlyView } from './components/MonthlyView';
import { OffloadModal } from './components/OffloadModal';
import { ProfileSheet } from './components/ProfileSheet';
import { RecoveryView } from './components/RecoveryView';
import { useLockedInState } from './hooks/useLockedInState';
import type { DailyTask, NavTab } from './types/lockedin';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('recovery');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorBlockId, setEditorBlockId] = useState<string | undefined>(undefined);
  const [profileOpen, setProfileOpen] = useState(false);
  const [offloadTask, setOffloadTask] = useState<DailyTask | null>(null);

  const {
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
  } = useLockedInState();

  const openEditor = (blockId?: string) => {
    setEditorBlockId(blockId);
    setEditorOpen(true);
  };

  return (
    <AppShell
      activeTab={activeTab}
      onTabChange={setActiveTab}
      profile={state.profile}
      totalDebt={metrics.totalActiveDebt}
      onOpenProfile={() => setProfileOpen(true)}
    >
      {activeTab === 'recovery' && (
        <RecoveryView
          profile={state.profile}
          delinquencies={state.delinquencies}
          recoveryBlocks={state.recoveryBlocks}
          scheduleLocked={state.scheduleLocked}
          metrics={metrics}
          onToggleBlockComplete={toggleBlockComplete}
          onToggleDelinquencyCleared={toggleDelinquencyCleared}
          onDeleteDelinquency={deleteDelinquency}
          onLockChange={setScheduleLocked}
          onOpenEditor={openEditor}
        />
      )}

      {activeTab === 'daily' && (
        <DailyView
          profile={state.profile}
          dailyTasks={state.dailyTasks}
          cycleHistory={state.cycleHistory}
          totalDebt={metrics.totalActiveDebt}
          onToggleTask={toggleDailyTask}
          onAddTask={addDailyTask}
          onDeleteTask={deleteDailyTask}
          onOpenOffload={(task) => setOffloadTask(task)}
          onJumpToRecovery={() => setActiveTab('recovery')}
        />
      )}

      {activeTab === 'lockdown' && (
        <LockdownView
          profile={state.profile}
          shieldRules={state.shieldRules}
          dailyTasks={state.dailyTasks}
          recoveryBlocks={state.recoveryBlocks}
          onToggleShield={toggleShieldRule}
          onUpdateProfile={updateProfile}
        />
      )}

      {activeTab === 'monthly' && (
        <MonthlyView
          profile={state.profile}
          cycleHistory={state.cycleHistory}
          totalDebt={metrics.totalActiveDebt}
          clearedHours={metrics.clearedHours}
        />
      )}

      <BlockEditorSheet
        open={editorOpen}
        blocks={state.recoveryBlocks}
        initialBlockId={editorBlockId}
        onClose={() => setEditorOpen(false)}
        onSaveBlock={updateRecoveryBlock}
        onAddBlock={addRecoveryBlock}
        onDeleteBlock={deleteRecoveryBlock}
      />

      <OffloadModal
        task={offloadTask}
        onClose={() => setOffloadTask(null)}
        onConfirm={(task, reason, start, end) => {
          offloadTaskToVault(task, reason, start, end);
          setActiveTab('recovery');
        }}
      />

      <ProfileSheet
        open={profileOpen}
        profile={state.profile}
        onClose={() => setProfileOpen(false)}
        onUpdateProfile={updateProfile}
        onResetData={resetAllData}
      />
    </AppShell>
  );
}
