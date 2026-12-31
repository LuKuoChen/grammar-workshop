import type { ProgressState } from '../types/grammar';

const STORAGE_KEY = 'grammar_workshop_progress_v1';

export function createInitialProgress(): ProgressState {
  return {
    schemaVersion: 1,
    totalCompleted: 0,
    bestStreak: 0,
    soundEnabled: true,
    questionMisses: {},
    ruleStats: {},
    lessonsSeen: {},
    chapterStars: {},
  };
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function nonNegInt(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;
}

function sanitizeProgress(raw: unknown): ProgressState | null {
  if (!isPlainRecord(raw) || raw.schemaVersion !== 1) return null;
  const questionMisses: Record<string, number> = {};
  if (isPlainRecord(raw.questionMisses)) {
    for (const [k, v] of Object.entries(raw.questionMisses)) {
      if (typeof v === 'number' && Number.isFinite(v) && v >= 0) questionMisses[k] = Math.floor(v);
    }
  }
  const ruleStats: ProgressState['ruleStats'] = {};
  if (isPlainRecord(raw.ruleStats)) {
    for (const [k, v] of Object.entries(raw.ruleStats)) {
      if (isPlainRecord(v)) {
        ruleStats[k] = {
          attempts: nonNegInt(v.attempts),
          misses: nonNegInt(v.misses),
          lastPracticedAt: nonNegInt(v.lastPracticedAt),
        };
      }
    }
  }
  const lessonsSeen: Record<number, boolean> = {};
  if (isPlainRecord(raw.lessonsSeen)) {
    for (const [k, v] of Object.entries(raw.lessonsSeen)) {
      const ch = Number(k);
      if (Number.isInteger(ch) && typeof v === 'boolean') lessonsSeen[ch] = v;
    }
  }
  const chapterStars: Record<number, number> = {};
  if (isPlainRecord(raw.chapterStars)) {
    for (const [k, v] of Object.entries(raw.chapterStars)) {
      const ch = Number(k);
      if (Number.isInteger(ch) && typeof v === 'number' && Number.isFinite(v)) {
        chapterStars[ch] = Math.min(3, Math.max(0, Math.floor(v)));
      }
    }
  }
  return {
    schemaVersion: 1,
    totalCompleted: nonNegInt(raw.totalCompleted),
    bestStreak: nonNegInt(raw.bestStreak),
    soundEnabled: typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : true,
    questionMisses,
    ruleStats,
    lessonsSeen,
    chapterStars,
  };
}

export function loadProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    return sanitizeProgress(JSON.parse(raw)) ?? createInitialProgress();
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode failures
  }
}

export function recordAttempt(
  prev: ProgressState,
  questionId: string,
  ruleId: string,
  hadMistake: boolean,
  currentStreak: number,
): ProgressState {
  const existing = prev.ruleStats[ruleId] ?? { attempts: 0, misses: 0, lastPracticedAt: 0 };
  const nextRuleStats = {
    ...prev.ruleStats,
    [ruleId]: {
      attempts: existing.attempts + 1,
      misses: existing.misses + (hadMistake ? 1 : 0),
      lastPracticedAt: Date.now(),
    },
  };

  const nextMisses = { ...prev.questionMisses };
  if (hadMistake) {
    nextMisses[questionId] = (nextMisses[questionId] ?? 0) + 1;
  } else if (nextMisses[questionId]) {
    nextMisses[questionId] = Math.max(0, nextMisses[questionId] - 1);
  }

  return {
    ...prev,
    totalCompleted: prev.totalCompleted + 1,
    bestStreak: Math.max(prev.bestStreak, currentStreak),
    questionMisses: nextMisses,
    ruleStats: nextRuleStats,
  };
}

export function exportProgressJson(state: ProgressState): string {
  return JSON.stringify(state, null, 2);
}

export function calcStars(total: number, missedCount: number): number {
  if (total <= 0) return 0;
  const ratio = (total - missedCount) / total;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.65) return 2;
  return 1;
}

export function downloadProgressFile(state: ProgressState): void {
  const blob = new Blob([exportProgressJson(state)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'grammar-progress.json';
  a.click();
  URL.revokeObjectURL(url);
}

export function importProgressJson(raw: string): ProgressState | null {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainRecord(parsed) || typeof parsed.totalCompleted !== 'number') return null;
    return sanitizeProgress(parsed);
  } catch {
    return null;
  }
}
