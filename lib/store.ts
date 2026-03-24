import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { format } from 'date-fns';

export type FrogStatus = 'not_started' | 'in_progress' | 'done';

export interface DailyLog {
  date: string; // YYYY-MM-DD
  frog: {
    title: string;
    time: string;
    location: string;
    status: FrogStatus;
  };
  morningProtocol: {
    noPhone: boolean;
    sunlight: boolean;
    coldShower: boolean;
    ate: boolean;
    startedFrog: boolean;
  };
  morningBonusClaimed: boolean;
  habitsCompleted: {
    habitId: string;
    completed: boolean;
    note: string;
  }[];
  deepWorkSessions: {
    id: string;
    goal: string;
    startTime: string;
    endTime: string;
    type: string;
    completed: boolean;
  }[];
  eveningReview: {
    frogDone: boolean;
    breakdownNote: string;
    tomorrowFrog: string;
  };
  sleepLog: {
    sleepTime: string;
    wakeTime: string;
    afternoonSleepAvoided: boolean;
  };
  beliefEntry: {
    evidenceUsed: string;
    identityStatement: string;
    beliefNoticed: string;
  };
  xpEarned: number;
}

export interface UserProfile {
  name: string;
  avatar: string;
  journeyStartDate: string; // YYYY-MM-DD
  currentPhase: number;
  identityStatements: string[];
}

export interface EvidenceEntry {
  id: string;
  date: string;
  title: string;
  category: string;
}

export interface PivotLogEntry {
  id: string;
  date: string;
  abandoningWhat: string;
  newIdea: string;
  reason: string;
  resolved: boolean;
  resolution: string;
}

export interface Habit {
  id: string;
  title: string;
  category: string;
  frequency: string;
  reminderTime: string;
  isDefault: boolean;
  isArchived: boolean;
  isActive: boolean;
}

export interface AppState {
  userProfile: UserProfile;
  dailyLogs: Record<string, DailyLog>;
  evidenceWall: EvidenceEntry[];
  pivotLog: PivotLogEntry[];
  habits: Habit[];
  
  // Actions
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  getDailyLog: (date: string) => DailyLog;
  updateDailyLog: (date: string, data: Partial<DailyLog>) => void;
  updateMorningProtocol: (date: string, key: keyof DailyLog['morningProtocol'], value: boolean) => void;
  updateFrog: (date: string, data: Partial<DailyLog['frog']>) => void;
  addEvidence: (entry: Omit<EvidenceEntry, 'id'>) => void;
  addPivotLog: (entry: Omit<PivotLogEntry, 'id'>) => void;
  updatePivotLog: (id: string, data: Partial<PivotLogEntry>) => void;
  addHabit: (habit: Omit<Habit, 'id'>) => void;
  updateHabit: (id: string, data: Partial<Habit>) => void;
  addDeepWorkSession: (date: string, session: Omit<DailyLog['deepWorkSessions'][0], 'id'>) => void;
  updateDeepWorkSession: (date: string, id: string, data: Partial<DailyLog['deepWorkSessions'][0]>) => void;
  addXp: (date: string, amount: number) => void;
}

const defaultIdentityStatements = [
  'I am someone who finishes what he starts.',
  'I am a focused student building toward GATE/JAM Biology.',
  'I am someone who does the hard thing when the easy thing is available.',
  'I am building a life where the people I love no longer struggle.',
  'I am someone whose past does not determine his future — because I change it with my actions today.'
];

const defaultEvidenceWall: EvidenceEntry[] = [
  { id: '1', date: '2020-01-01', title: 'Learned rakh from scratch and played in tournaments', category: 'Personal' },
  { id: '2', date: '2020-01-01', title: 'Learned harmonium and performed on stage', category: 'Personal' },
  { id: '3', date: '2020-01-01', title: 'Learned karate and WON first competition bout', category: 'Personal' },
  { id: '4', date: '2020-01-01', title: 'In 6th semester of BSc degree despite obstacles', category: 'Study' },
  { id: '5', date: '2020-01-01', title: 'Built and deployed GMS Geetanjali Makeup Studio website', category: 'Work' },
  { id: '6', date: '2020-01-01', title: 'Built full website for Maddy Unisex Salon', category: 'Work' },
  { id: '7', date: '2020-01-01', title: 'Run a home tuition operation teaching students every day', category: 'Work' },
  { id: '8', date: '2020-01-01', title: 'Had conversations honest enough to produce the DeepSelf blueprint', category: 'Personal' },
];

const defaultHabits: Habit[] = [
  { id: 'h1', title: 'No phone — first 30 min', category: 'Morning Protocol', frequency: 'daily', reminderTime: '', isDefault: true, isArchived: false, isActive: true },
  { id: 'h2', title: 'Morning sunlight + walk', category: 'Morning Protocol', frequency: 'daily', reminderTime: '', isDefault: true, isArchived: false, isActive: true },
  { id: 'h3', title: 'Cold shower (30-60 sec)', category: 'Morning Protocol', frequency: 'daily', reminderTime: '', isDefault: true, isArchived: false, isActive: true },
  { id: 'h4', title: 'Eat the Frog first', category: 'Execution', frequency: 'daily', reminderTime: '', isDefault: true, isArchived: false, isActive: true },
  { id: 'h5', title: 'One 90-min Deep Work block', category: 'Focus', frequency: 'daily', reminderTime: '', isDefault: true, isArchived: false, isActive: true },
  { id: 'h6', title: 'Cold shower (standalone)', category: 'Dopamine', frequency: 'daily', reminderTime: '', isDefault: true, isArchived: false, isActive: true },
  { id: 'h7', title: 'Exercise — any form, 20 min', category: 'Body', frequency: 'daily', reminderTime: '', isDefault: true, isArchived: false, isActive: true },
  { id: 'h8', title: 'Read / English practice — 20 min', category: 'Growth', frequency: 'daily', reminderTime: '', isDefault: true, isArchived: false, isActive: true },
  { id: 'h9', title: 'Evening 5-min review', category: 'Reflection', frequency: 'daily', reminderTime: '', isDefault: true, isArchived: false, isActive: true },
  { id: 'h10', title: 'No phone during deep work', category: 'Focus', frequency: 'daily', reminderTime: '', isDefault: true, isArchived: false, isActive: true },
  { id: 'h11', title: 'Pivot Log check — if urge to quit', category: 'Anti-Pivot', frequency: 'daily', reminderTime: '', isDefault: true, isArchived: false, isActive: true },
  { id: 'h12', title: 'Implementation Intention written', category: 'Planning', frequency: 'daily', reminderTime: '', isDefault: true, isArchived: false, isActive: true },
];

const createEmptyDailyLog = (date: string): DailyLog => ({
  date,
  frog: { title: '', time: '', location: '', status: 'not_started' },
  morningProtocol: { noPhone: false, sunlight: false, coldShower: false, ate: false, startedFrog: false },
  morningBonusClaimed: false,
  habitsCompleted: [],
  deepWorkSessions: [],
  eveningReview: { frogDone: false, breakdownNote: '', tomorrowFrog: '' },
  sleepLog: { sleepTime: '', wakeTime: '', afternoonSleepAvoided: false },
  beliefEntry: { evidenceUsed: '', identityStatement: '', beliefNoticed: '' },
  xpEarned: 0,
});

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      userProfile: {
        name: 'Sumit',
        avatar: 'ð¨âð',
        journeyStartDate: format(new Date(), 'yyyy-MM-dd'),
        currentPhase: 1,
        identityStatements: defaultIdentityStatements,
      },
      dailyLogs: {},
      evidenceWall: defaultEvidenceWall,
      pivotLog: [],
      habits: defaultHabits,

      updateUserProfile: (profile) => set((state) => ({ userProfile: { ...state.userProfile, ...profile } })),
      
      getDailyLog: (date) => {
        const { dailyLogs } = get();
        return dailyLogs[date] || createEmptyDailyLog(date);
      },
      
      updateDailyLog: (date, data) => set((state) => {
        const currentLog = state.dailyLogs[date] || createEmptyDailyLog(date);
        return {
          dailyLogs: {
            ...state.dailyLogs,
            [date]: { ...currentLog, ...data }
          }
        };
      }),

      updateMorningProtocol: (date, key, value) => set((state) => {
        const currentLog = state.dailyLogs[date] || createEmptyDailyLog(date);
        return {
          dailyLogs: {
            ...state.dailyLogs,
            [date]: {
              ...currentLog,
              morningProtocol: { ...currentLog.morningProtocol, [key]: value }
            }
          }
        };
      }),

      updateFrog: (date, data) => set((state) => {
        const currentLog = state.dailyLogs[date] || createEmptyDailyLog(date);
        return {
          dailyLogs: {
            ...state.dailyLogs,
            [date]: {
              ...currentLog,
              frog: { ...currentLog.frog, ...data }
            }
          }
        };
      }),

      addEvidence: (entry) => set((state) => ({
        evidenceWall: [{ ...entry, id: Math.random().toString(36).substr(2, 9) }, ...state.evidenceWall]
      })),

      addPivotLog: (entry) => set((state) => ({
        pivotLog: [{ ...entry, id: Math.random().toString(36).substr(2, 9) }, ...state.pivotLog]
      })),

      updatePivotLog: (id, data) => set((state) => ({
        pivotLog: state.pivotLog.map(log => log.id === id ? { ...log, ...data } : log)
      })),

      addHabit: (habit) => set((state) => ({
        habits: [...state.habits, { ...habit, id: Math.random().toString(36).substr(2, 9) }]
      })),

      updateHabit: (id, data) => set((state) => ({
        habits: state.habits.map(habit => habit.id === id ? { ...habit, ...data } : habit)
      })),

      addDeepWorkSession: (date, session) => set((state) => {
        const currentLog = state.dailyLogs[date] || createEmptyDailyLog(date);
        return {
          dailyLogs: {
            ...state.dailyLogs,
            [date]: {
              ...currentLog,
              deepWorkSessions: [...currentLog.deepWorkSessions, { ...session, id: Math.random().toString(36).substr(2, 9) }]
            }
          }
        };
      }),

      updateDeepWorkSession: (date, id, data) => set((state) => {
        const currentLog = state.dailyLogs[date] || createEmptyDailyLog(date);
        return {
          dailyLogs: {
            ...state.dailyLogs,
            [date]: {
              ...currentLog,
              deepWorkSessions: currentLog.deepWorkSessions.map(s => s.id === id ? { ...s, ...data } : s)
            }
          }
        };
      }),

      addXp: (date, amount) => set((state) => {
        const currentLog = state.dailyLogs[date] || createEmptyDailyLog(date);
        return {
          dailyLogs: {
            ...state.dailyLogs,
            [date]: {
              ...currentLog,
              xpEarned: currentLog.xpEarned + amount
            }
          }
        };
      }),
    }),
    {
      name: 'deepself-storage',
    }
  )
);
