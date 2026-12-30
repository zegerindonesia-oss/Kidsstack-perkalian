import type { StageId } from '../data/curriculum';

export type TtsSpeed = 'slow' | 'normal' | 'fast';

export interface ModuleProgress {
  stars: 0 | 1 | 2 | 3;
  bestAccuracy: number; // 0-100
  attempts: number;
  completedAt?: string;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  questionsAnswered: number;
  minutesSpent: number;
}

export interface ChildProfile {
  id: string;
  name: string;
  age: number;
  stage: StageId;
  avatarEmoji: string;
  avatarColor: string;
  goal: string;
  streakDays: number;
  lastActiveDate: string | null;
  totalCorrect: number;
  totalAnswered: number;
  moduleProgress: Record<string, ModuleProgress>;
  dailyActivity: DailyActivity[];
  gameHighScores: Record<string, number>;
  ttsSpeed: TtsSpeed;
  createdAt: string;
}

export interface CambridgeStore {
  parentName: string;
  onboardingCompleted: boolean;
  profiles: ChildProfile[];
  activeProfileId: string;
}

const STORAGE_KEY = 'cambridge_flowstack_store_v1';

export function getTodayIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDefaultProfile(
  name = 'Aira',
  age = 7,
  stage: StageId = 'S2',
  avatarEmoji = '🦊',
  avatarColor = '#B91C1C'
): ChildProfile {
  return {
    id: `child_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    age,
    stage,
    avatarEmoji,
    avatarColor,
    goal: 'Kuasai konsep matematika standar Cambridge tanpa drama',
    streakDays: 0,
    lastActiveDate: null,
    totalCorrect: 0,
    totalAnswered: 0,
    moduleProgress: {},
    dailyActivity: [],
    gameHighScores: {},
    ttsSpeed: 'normal',
    createdAt: new Date().toISOString(),
  };
}

export function createDefaultStore(): CambridgeStore {
  const first = createDefaultProfile();
  return {
    parentName: '',
    onboardingCompleted: false,
    profiles: [first],
    activeProfileId: first.id,
  };
}

export function loadStore(): CambridgeStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultStore();
    const parsed = JSON.parse(raw) as Partial<CambridgeStore>;
    if (!Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
      return createDefaultStore();
    }
    return {
      parentName: parsed.parentName ?? '',
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
      profiles: parsed.profiles,
      activeProfileId: parsed.activeProfileId || parsed.profiles[0].id,
    };
  } catch {
    return createDefaultStore();
  }
}

export function saveStore(store: CambridgeStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors
  }
}

export function recordActivity(
  profile: ChildProfile,
  questionsDelta: number,
  correctDelta: number,
  minutesDelta: number
): ChildProfile {
  const today = getTodayIso();
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = `${yesterdayDate.getFullYear()}-${String(yesterdayDate.getMonth() + 1).padStart(2, '0')}-${String(yesterdayDate.getDate()).padStart(2, '0')}`;

  let nextStreak = profile.streakDays;
  if (profile.lastActiveDate !== today) {
    nextStreak = profile.lastActiveDate === yesterday ? profile.streakDays + 1 : 1;
  }

  const existingIdx = profile.dailyActivity.findIndex((a) => a.date === today);
  const nextActivity = [...profile.dailyActivity];
  if (existingIdx >= 0) {
    nextActivity[existingIdx] = {
      ...nextActivity[existingIdx],
      questionsAnswered: nextActivity[existingIdx].questionsAnswered + questionsDelta,
      minutesSpent: nextActivity[existingIdx].minutesSpent + minutesDelta,
    };
  } else {
    nextActivity.push({
      date: today,
      questionsAnswered: questionsDelta,
      minutesSpent: minutesDelta,
    });
  }

  return {
    ...profile,
    streakDays: nextStreak,
    lastActiveDate: today,
    totalAnswered: profile.totalAnswered + questionsDelta,
    totalCorrect: profile.totalCorrect + correctDelta,
    dailyActivity: nextActivity.slice(-14),
  };
}
