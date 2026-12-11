import type { PersistedState, ThemeMode } from '@/types/quiz';

export const STORAGE_KEY = 'redacao_intro_state_v1';

export function createDefaultState(theme: ThemeMode = 'light'): PersistedState {
  return {
    version: 1,
    theme,
    cycleNumber: 1,
    seenQuestionIdsInCycle: [],
    lastRoundQuestionIds: [],
    attempts: [],
    activeSession: null,
  };
}

function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function loadState(): PersistedState {
  const defaults = createDefaultState();
  const storage = getSafeLocalStorage();
  if (!storage) {
    return defaults;
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaults;
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return defaults;
    }

    const record = parsed as Partial<PersistedState>;
    const theme: ThemeMode = record.theme === 'dark' ? 'dark' : 'light';
    const cycleNumber =
      typeof record.cycleNumber === 'number' &&
      Number.isInteger(record.cycleNumber) &&
      record.cycleNumber >= 1
        ? record.cycleNumber
        : 1;

    const seenQuestionIdsInCycle = Array.isArray(record.seenQuestionIdsInCycle)
      ? record.seenQuestionIdsInCycle.filter((id): id is string => typeof id === 'string')
      : [];

    const lastRoundQuestionIds = Array.isArray(record.lastRoundQuestionIds)
      ? record.lastRoundQuestionIds.filter((id): id is string => typeof id === 'string')
      : [];

    const attempts = Array.isArray(record.attempts) ? record.attempts : [];
    const activeSession =
      record.activeSession &&
      typeof record.activeSession === 'object' &&
      Array.isArray(record.activeSession.questions)
        ? record.activeSession
        : null;

    return {
      version: 1,
      theme,
      cycleNumber,
      seenQuestionIdsInCycle,
      lastRoundQuestionIds,
      attempts,
      activeSession,
    };
  } catch {
    return defaults;
  }
}

export function saveState(state: PersistedState): boolean {
  const storage = getSafeLocalStorage();
  if (!storage) {
    return false;
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearStoredState(): boolean {
  const storage = getSafeLocalStorage();
  if (!storage) {
    return false;
  }

  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
