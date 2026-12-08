import { createDefaultProgress, UserProgress, UserProgressSchema } from './schema';

export const STORAGE_KEY = 'codedex_clone_progress_v1';

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') {
    return createDefaultProgress();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw);
    const result = UserProgressSchema.safeParse(parsed);
    if (!result.success) {
      return createDefaultProgress();
    }
    return result.data;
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

  return { ok: true, data: result.data };
}
