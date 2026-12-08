import { createDefaultProgress, UserProgress, UserProgressSchema } from './schema';
import { applyPythonBaseline } from './baseline';

export const STORAGE_KEY = 'bitward_progress_v1';
export const LEGACY_STORAGE_KEY = 'codedex_clone_progress_v1';

const LEGACY_COURSE_PREFIX = 'legend-of-python/';
const NEW_COURSE_PREFIX = 'python-chronicles/';

function remapRecordKeys<T>(record: Record<string, T>): Record<string, T> {
  const out: Record<string, T> = {};
  for (const [key, value] of Object.entries(record)) {
    const nextKey = key.startsWith(LEGACY_COURSE_PREFIX)
      ? `${NEW_COURSE_PREFIX}${key.slice(LEGACY_COURSE_PREFIX.length)}`
      : key;
    out[nextKey] = value;
  }
  return out;
}

export function migrateLegacyProgress(progress: UserProgress): UserProgress {
  return {
    ...progress,
    completedExercises: remapRecordKeys(progress.completedExercises),
    revealedHints: remapRecordKeys(progress.revealedHints),
    savedCode: remapRecordKeys(progress.savedCode),
    savedWebFiles: remapRecordKeys(progress.savedWebFiles),
  };
}

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') {
    return createDefaultProgress();
  }
  try {
    const currentRaw = window.localStorage.getItem(STORAGE_KEY);
    if (currentRaw) {
      const parsed = JSON.parse(currentRaw);
      const result = UserProgressSchema.safeParse(parsed);
      if (!result.success) return applyPythonBaseline(createDefaultProgress());
      const migrated = migrateLegacyProgress(result.data);
      if (!migrated.syncedPythonBaseline) {
        const synced = applyPythonBaseline(migrated);
        saveProgress(synced);
        return synced;
      }
      return migrated;
    }

    const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!legacyRaw) {
      const seeded = applyPythonBaseline(createDefaultProgress());
      saveProgress(seeded);
      return seeded;
    }

    const parsedLegacy = JSON.parse(legacyRaw);
    const legacyResult = UserProgressSchema.safeParse(parsedLegacy);
    if (!legacyResult.success) {
      const seeded = applyPythonBaseline(createDefaultProgress());
      saveProgress(seeded);
      return seeded;
    }

    const migrated = migrateLegacyProgress(legacyResult.data);
    const synced = migrated.syncedPythonBaseline ? migrated : applyPythonBaseline(migrated);
    saveProgress(synced);
    return synced;
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function exportProgressJson(progress: UserProgress): string {
  return JSON.stringify(progress, null, 2);
}

export function importProgressJson(
  raw: string
): { ok: true; data: UserProgress } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'Invalid JSON syntax. Please check your save file.' };
  }

  const result = UserProgressSchema.safeParse(parsed);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const path = firstIssue ? firstIssue.path.join('.') || 'root' : 'root';
    return {
      ok: false,
      error: `Invalid save data (${path}): ${firstIssue?.message ?? 'schema mismatch'}`,
    };
  }

  return { ok: true, data: migrateLegacyProgress(result.data) };
}
