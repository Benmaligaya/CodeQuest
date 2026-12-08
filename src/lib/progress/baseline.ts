import { UserProgress } from './schema';

export const PYTHON_BASELINE_MISSIONS = [
  { key: 'python-chronicles/hello-adventurer', xp: 50 },
  { key: 'python-chronicles/potion-inventory', xp: 60 },
  { key: 'python-chronicles/gatekeeper-riddle', xp: 75 },
  { key: 'python-chronicles/dungeon-torchlight', xp: 100 },
] as const;

const BASELINE_BADGES = [
  'first-quest',
  'clean-sweep',
  'level-2',
  'python-chapter-1',
] as const;

export function applyPythonBaseline(
  progress: UserProgress,
  now: Date = new Date()
): UserProgress {
  const nextCompleted = { ...progress.completedExercises };
  let addedXp = 0;

  for (const mission of PYTHON_BASELINE_MISSIONS) {
    if (!nextCompleted[mission.key]) {
      nextCompleted[mission.key] = {
        completedAt: now.toISOString(),
        xpEarned: mission.xp,
        hintsUsed: 0,
      };
      addedXp += mission.xp;
    }
  }

  const badgeSet = new Set(progress.unlockedBadges);
  for (const badgeId of BASELINE_BADGES) {
    badgeSet.add(badgeId);
  }

  return {
    ...progress,
    syncedPythonBaseline: true,
    xp: progress.xp + addedXp,
    completedExercises: nextCompleted,
    unlockedBadges: Array.from(badgeSet),
  };
}
