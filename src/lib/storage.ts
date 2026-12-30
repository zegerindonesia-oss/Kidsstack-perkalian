import { type FactStatus, getFactKey } from '../data/curriculum';
import type { ChildProfile as CambridgeChildProfile } from '../cambridge/lib/storage';
import type { StageId } from '../cambridge/data/curriculum';

export interface CellRecord {
  status: FactStatus;
  bestMs?: number;
  attempts: number;
  lancarDays: string[]; // ISO dates YYYY-MM-DD when answered <= 3000ms
}

export type MasteryGrid = Record<string, CellRecord>;

export interface ChildProfile {
  id: string;
  name: string;
  grade: number;
  age?: number;
  goal?: string;
  avatarColor: string;
  createdAt: string;
  currentDay: number; // 1 to 30
  completedDays: number[];
  streakDays: number;
  lastPlayedDate?: string;
  day0Grid: MasteryGrid;
  currentGrid: MasteryGrid;
  tamedMonsters: string[];
  bonusRoundsCompleted: number;
  cambridge?: CambridgeChildProfile;
}

export function gradeToCambridgeStage(grade: number, age?: number): StageId {
  if (typeof age === 'number' && age <= 5) return 'EY';
  if (grade <= 1) return 'S1';
  if (grade === 2) return 'S2';
  if (grade === 3) return 'S3';
  if (grade === 4) return 'S4';
  if (grade === 5) return 'S5';
  return 'S6';
}

export function getCambridgeProfile(profile: ChildProfile): CambridgeChildProfile {
  const stage = profile.cambridge?.stage ?? gradeToCambridgeStage(profile.grade, profile.age);
  const age = profile.age ?? Math.max(6, profile.grade + 6);
  if (profile.cambridge) {
    return {
      ...profile.cambridge,
      id: profile.id,
      name: profile.name,
      age,
      avatarColor: profile.avatarColor,
    };
  }
  return {
    id: profile.id,
    name: profile.name,
    age,
    stage,
    avatarEmoji: '🦊',
    avatarColor: profile.avatarColor,
    goal: profile.goal || 'Kuasai konsep matematika standar Cambridge tanpa drama',
    streakDays: 0,
    lastActiveDate: null,
    totalCorrect: 0,
    totalAnswered: 0,
    moduleProgress: {},
    dailyActivity: [],
    gameHighScores: {},
    ttsSpeed: 'normal',
    createdAt: profile.createdAt,
  };
}

export interface KidStackStore {
  parentName?: string;
  onboardingCompleted?: boolean;
  profiles: ChildProfile[];
  activeProfileId: string;
}

const STORAGE_KEY = 'kidstack_flowstack_v1';

export function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function createEmptyGrid(): MasteryGrid {
  const grid: MasteryGrid = {};
  for (let r = 1; r <= 10; r++) {
    for (let c = 1; c <= 10; c++) {
      grid[getFactKey(r, c)] = {
        status: 'untested',
        attempts: 0,
        lancarDays: [],
      };
    }
  }
  return grid;
}

export function createDefaultProfile(
  name = 'Raka',
  grade = 4,
  color = '#2563EB',
  age = 9,
  goal = 'Hafal perkalian 1–10 tanpa hitung jari'
): ChildProfile {
  return {
    id: `child_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    grade,
    age,
    goal,
    avatarColor: color,
    createdAt: todayISO(),
    currentDay: 1,
    completedDays: [],
    streakDays: 0,
    day0Grid: createEmptyGrid(),
    currentGrid: createEmptyGrid(),
    tamedMonsters: [],
    bonusRoundsCompleted: 0,
  };
}

export function loadStore(): KidStackStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as KidStackStore;
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  const initial = createDefaultProfile('Raka', 4, '#2563EB');
  return {
    parentName: '',
    onboardingCompleted: false,
    profiles: [initial],
    activeProfileId: initial.id,
  };
}

export function saveStore(store: KidStackStore): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore quota errors
  }
}

export function recordFactAttempt(
  grid: MasteryGrid,
  a: number,
  b: number,
  correct: boolean,
  ms: number
): MasteryGrid {
  const next = { ...grid };
  const today = todayISO();
  const pairs: Array<[number, number]> = a === b ? [[a, b]] : [[a, b], [b, a]];

  for (const [r, c] of pairs) {
    const key = getFactKey(r, c);
    const prev = next[key] || { status: 'untested', attempts: 0, lancarDays: [] };
    let status: FactStatus = 'salah';
    const lancarDays = [...prev.lancarDays];

    if (correct) {
      if (ms <= 3000) {
        status = 'lancar';
        if (!lancarDays.includes(today)) {
          lancarDays.push(today);
        }
      } else {
        status = 'lambat';
      }
    } else {
      status = 'salah';
    }

    next[key] = {
      status,
      bestMs: correct ? (prev.bestMs ? Math.min(prev.bestMs, ms) : ms) : prev.bestMs,
      attempts: prev.attempts + 1,
      lancarDays,
    };
  }
  return next;
}

export function getGridStats(grid: MasteryGrid) {
  let tested = 0;
  let lancar = 0;
  let lambat = 0;
  let salah = 0;
  let fullyMastered3Days = 0;

  for (let r = 1; r <= 10; r++) {
    for (let c = 1; c <= 10; c++) {
      const cell = grid[getFactKey(r, c)];
      if (!cell || cell.status === 'untested') continue;
      tested++;
      if (cell.status === 'lancar') lancar++;
      else if (cell.status === 'lambat') lambat++;
      else if (cell.status === 'salah') salah++;
      if (cell.lancarDays.length >= 3) fullyMastered3Days++;
    }
  }

  return { tested, lancar, lambat, salah, fullyMastered3Days };
}
