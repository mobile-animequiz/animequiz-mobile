export const GUEST_STORAGE_KEY = '@animequiz/guest/v1';

function emptyGuest() {
  return { active: false, settings: {}, favoriteIds: [], history: [] };
}

function parseGuest(value) {
  try {
    const data = JSON.parse(value);
    return {
      active: data?.active === true,
      settings: data?.settings ?? {},
      favoriteIds: Array.isArray(data?.favoriteIds) ? data.favoriteIds : [],
      history: Array.isArray(data?.history) ? data.history : [],
    };
  } catch {
    return emptyGuest();
  }
}

export function createGuestStore(storage) {
  let current;
  let pending = Promise.resolve();

  function queue(operation) {
    const result = pending.then(async () => {
      current ??= parseGuest(await storage.getItem(GUEST_STORAGE_KEY));
      return operation();
    });
    pending = result.catch(() => {});
    return result;
  }

  return {
    read: () => queue(() => current),
    update: (change) => queue(async () => {
      const next = change(current);
      if (next !== current) {
        await storage.setItem(GUEST_STORAGE_KEY, JSON.stringify(next));
        current = next;
      }
      return current;
    }),
  };
}

export function appendGuestAttempt(data, result) {
  if (data.history.some((attempt) => attempt.attemptId === result.attemptId)) return data;
  return { ...data, history: [result, ...data.history] };
}

export function getGuestStats(history) {
  const totals = history.reduce((sum, result) => ({
    xp: sum.xp + result.points,
    correctAnswers: sum.correctAnswers + result.correctAnswers,
    totalAnswers: sum.totalAnswers + result.totalQuestions,
  }), { xp: 0, correctAnswers: 0, totalAnswers: 0 });
  const level = Math.floor(totals.xp / 100) + 1;
  return {
    ...totals,
    level,
    levelStartXp: (level - 1) * 100,
    nextLevelXp: level * 100,
    completedQuizzes: history.length,
    rankTitle: 'guestMode',
  };
}
