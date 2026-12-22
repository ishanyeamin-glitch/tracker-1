export type NavTab = 'daily' | 'lockdown' | 'recovery' | 'monthly';

export type TaskCategory = 'study' | 'hypertrophy';

export type BlockType = 'work' | 'buffer';

export type DelinquencyStatus = 'rebalanced' | 'queued' | 'cleared';

export interface DelinquencyEvent {
  id: string;
  dayNumber: number;
  title: string;
  summary: string;
  debtHours: number;
  studyHours: number;
  hypertrophyHours: number;
  shiftedTo: string;
  reason: string;
  status: DelinquencyStatus;
  isRecent?: boolean;
  linkedBlockIds: string[];
}

export interface RecoveryBlock {
  id: string;
  type: BlockType;
  category?: TaskCategory;
  startTime: string;
  endTime: string;
  durationHours: number;
  title: string;
  description: string;
  completed: boolean;
  isNew?: boolean;
  source?: string;
}

export interface DailyTask {
  id: string;
  dayNumber: number;
  title: string;
  description: string;
  category: TaskCategory;
  scheduledSlot: string;
  durationHours: number;
  status: 'pending' | 'completed' | 'offloaded';
  offloadReason?: string;
}

export interface ShieldRule {
  id: string;
  label: string;
  description: string;
  category: string;
  enabled: boolean;
}

export interface CycleDay {
  day: number;
  weekday: string;
  dateLabel: string;
  status: 'completed' | 'recovered' | 'deficit' | 'today' | 'upcoming';
  studyHours: number;
  hypertrophyHours: number;
  debtLogged: number;
  note: string;
}

export interface ProfileSettings {
  name: string;
  role: string;
  streakDays: number;
  cycleDay: number;
  cycleTotal: number;
  maxSundayCapacity: number;
  strictMode: boolean;
  autoAbsorb: boolean;
}

export interface AppState {
  delinquencies: DelinquencyEvent[];
  recoveryBlocks: RecoveryBlock[];
  scheduleLocked: boolean;
  dailyTasks: DailyTask[];
  shieldRules: ShieldRule[];
  cycleHistory: CycleDay[];
  profile: ProfileSettings;
}
