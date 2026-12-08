import { describe, expect, it } from 'vitest';
import { createDefaultProgress } from '@/lib/progress/schema';
import { exportProgressJson, importProgressJson } from '@/lib/progress/storage';

describe('progress storage serialization', () => {
  it('round-trips valid UserProgress through JSON export and import', () => {
    const progress = createDefaultProgress();
    progress.xp = 110;
    progress.completedExercises['legend-of-python/hello-adventurer'] = {
      completedAt: '2026-12-08T10:00:00.000Z',
      xpEarned: 50,
      hintsUsed: 0,
    };
    progress.revealedHints['legend-of-python/potion-inventory'] = 1;
    progress.savedCode['legend-of-python/potion-inventory'] = 'print(125)';
    progress.streak = { current: 2, longest: 2, lastActiveDate: '2026-12-08' };
    progress.unlockedBadges = ['first-quest', 'level-2'];

    const json = exportProgressJson(progress);
    const imported = importProgressJson(json);

    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.data).toEqual(progress);
    }
  });

  it('populates default welcome fields when importing legacy v1 save JSON', () => {
    const legacy = {
      version: 1,
      xp: 50,
      completedExercises: {},
      revealedHints: {},
      savedCode: {},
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
    }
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
