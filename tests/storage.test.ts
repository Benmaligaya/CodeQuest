import { describe, expect, it } from 'vitest';
import { createDefaultProgress } from '@/lib/progress/schema';
import { applyPythonBaseline } from '@/lib/progress/baseline';
import { getLevelInfo } from '@/lib/progress/gamification';
import { exportProgressJson, importProgressJson } from '@/lib/progress/storage';

describe('progress storage serialization', () => {
  it('round-trips valid UserProgress through JSON export and import', () => {
    const progress = createDefaultProgress();
    progress.xp = 110;
    progress.completedExercises['python-chronicles/hello-adventurer'] = {
      completedAt: '2026-12-08T10:00:00.000Z',
      xpEarned: 50,
      hintsUsed: 0,
    };
    progress.revealedHints['python-chronicles/potion-inventory'] = 1;
    progress.savedCode['python-chronicles/potion-inventory'] = 'print(125)';
    progress.streak = { current: 2, longest: 2, lastActiveDate: '2026-12-08' };
    progress.unlockedBadges = ['first-quest', 'level-2'];

    const json = exportProgressJson(progress);
    const imported = importProgressJson(json);

    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.data).toEqual(progress);
    }
  });

  it('migrates legacy legend-of-python keys and populates default welcome fields on import', () => {
    const legacy = {
      version: 1,
      xp: 50,
      completedExercises: {
        'legend-of-python/hello-adventurer': {
          completedAt: '2026-12-08T10:00:00.000Z',
          xpEarned: 50,
          hintsUsed: 0,
        },
      },
      revealedHints: {
        'legend-of-python/potion-inventory': 1,
      },
      savedCode: {
        'legend-of-python/potion-inventory': 'print(125)',
      },
      savedWebFiles: {},
      streak: { current: 1, longest: 1, lastActiveDate: '2026-12-08' },
      unlockedBadges: ['first-quest'],
      settings: { soundEnabled: true },
    };

    const imported = importProgressJson(JSON.stringify(legacy));
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.data.hasSeenWelcome).toBe(false);
      expect(imported.data.heroName).toBe('Adventurer');
      expect(imported.data.completedExercises['python-chronicles/hello-adventurer']).toBeDefined();
      expect(imported.data.revealedHints['python-chronicles/potion-inventory']).toBe(1);
      expect(imported.data.savedCode['python-chronicles/potion-inventory']).toBe('print(125)');
    }
  });

  it('applies Module 1 Python baseline idempotently without double-counting XP', () => {
    const fresh = createDefaultProgress();
    const synced = applyPythonBaseline(fresh, new Date('2026-12-08T15:00:00Z'));

    expect(synced.syncedPythonBaseline).toBe(true);
    expect(synced.xp).toBe(285);
    expect(getLevelInfo(synced.xp).level).toBe(3);
    expect(Object.keys(synced.completedExercises)).toEqual([
      'python-chronicles/hello-adventurer',
      'python-chronicles/potion-inventory',
      'python-chronicles/gatekeeper-riddle',
      'python-chronicles/dungeon-torchlight',
    ]);
    expect(synced.unlockedBadges).toContain('python-chapter-1');

    // Re-applying when Mission 01 was already completed must not double-award XP
    const partial = createDefaultProgress();
    partial.xp = 50;
    partial.completedExercises['python-chronicles/hello-adventurer'] = {
      completedAt: '2026-12-08T10:00:00.000Z',
      xpEarned: 50,
      hintsUsed: 0,
    };
    const syncedFromPartial = applyPythonBaseline(partial, new Date('2026-12-08T15:00:00Z'));
    expect(syncedFromPartial.xp).toBe(285);
    expect(applyPythonBaseline(syncedFromPartial).xp).toBe(285);
  });

  it('rejects malformed JSON and invalid schemas cleanly', () => {
    const badJson = importProgressJson('{not valid json');
    expect(badJson.ok).toBe(false);

    const wrongVersion = importProgressJson(JSON.stringify({ version: 99, xp: 10 }));
    expect(wrongVersion.ok).toBe(false);

    const negativeXp = importProgressJson(
      JSON.stringify({
        ...createDefaultProgress(),
        xp: -50,
      })
    );
    expect(negativeXp.ok).toBe(false);
  });
});
