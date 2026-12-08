const test = require('node:test');
const assert = require('node:assert/strict');

test('the bundled catalogue supports complete rounds at each difficulty', async () => {
  const { guestCatalog, getGuestRound, gradeGuestRound } = await import('../src/data/guestQuizzes.js');
  assert.equal(guestCatalog.length, 3);
  for (const quiz of guestCatalog) {
    const { questions, pointsPerAnswer } = getGuestRound(quiz.id);
    assert.equal(quiz.questionCount, 5);
    assert.equal(questions.length, quiz.questionCount);
    assert.equal(new Set(questions.map(({ id }) => id)).size, quiz.questionCount);
    const answers = questions.map(({ id, options, correctOptionId }) => {
      assert.equal(options.length, 4);
      assert.equal(options.filter(({ id }) => id === correctOptionId).length, 1);
      return { questionId: id, optionId: correctOptionId };
    });
    const result = gradeGuestRound(quiz.id, answers, 'round-1', 123);
    assert.equal(result.points, quiz.questionCount * pointsPerAnswer);
    assert.equal(result.correctAnswers, quiz.questionCount);
    assert.equal(result.answeredQuestions, quiz.questionCount);
    assert.equal(result.completedAt, 123);
  }
});

test('timeouts, wrong choices and invalid requests cannot add guest points', async () => {
  const { getGuestRound, gradeGuestRound } = await import('../src/data/guestQuizzes.js');
  const id = 'local-naruto';
  const [first, second] = getGuestRound(id).questions;
  const timedOut = gradeGuestRound(id, [], 'round-2');
  assert.equal(timedOut.points, 0);
  assert.equal(timedOut.answeredQuestions, 0);
  const result = gradeGuestRound(id, [
    { questionId: first.id, optionId: first.options.find((option) => option.id !== first.correctOptionId).id },
    { questionId: second.id, optionId: 'unknown-option' },
    { questionId: 'unknown-question', optionId: first.correctOptionId },
  ], 'round-3');
  assert.equal(result.answeredQuestions, 1);
  assert.equal(result.correctAnswers, 0);
  assert.equal(result.points, 0);
  assert.equal(result.totalQuestions, 5);
  assert.throws(() => gradeGuestRound('unknown-quiz', [], 'round-4'));
});

test('profile, favorites, XP and history survive a fresh storage instance', async () => {
  const { appendGuestAttempt, createGuestStore, getGuestStats, GUEST_STORAGE_KEY } = await import('../src/services/guestStore.js');
  const values = new Map();
  const storage = { getItem: async (key) => values.get(key), setItem: async (key, value) => values.set(key, value) };
  const store = createGuestStore(storage);
  const result = { attemptId: 'same-attempt', points: 120, correctAnswers: 4, totalQuestions: 5 };
  await Promise.all([
    store.update((data) => ({ ...data, active: true, settings: { displayName: 'Maki' } })),
    store.update((data) => ({ ...data, favoriteIds: ['local-naruto'] })),
    store.update((data) => appendGuestAttempt(data, result)),
    store.update((data) => appendGuestAttempt(data, result)),
  ]);
  const saved = await createGuestStore(storage).read();
  assert.equal(saved.active, true);
  assert.equal(saved.settings.displayName, 'Maki');
  assert.deepEqual(saved.favoriteIds, ['local-naruto']);
  assert.deepEqual(saved.history, [result]);
  assert.deepEqual(getGuestStats(saved.history), {
    xp: 120, level: 2, levelStartXp: 100, nextLevelXp: 200, completedQuizzes: 1,
    correctAnswers: 4, totalAnswers: 5, rankTitle: 'guestMode',
  });
  assert.equal(values.size, 1);
  assert.ok(values.has(GUEST_STORAGE_KEY));
});

test('failed storage writes leave the previous state intact and can be retried', async () => {
  const { createGuestStore } = await import('../src/services/guestStore.js');
  let fail = true;
  const store = createGuestStore({
    getItem: async () => 'broken-json',
    setItem: async () => { if (fail) throw new Error('Disk full'); },
  });
  const activate = (data) => ({ ...data, active: true });
  await assert.rejects(store.update(activate), /Disk full/);
  assert.equal((await store.read()).active, false);
  fail = false;
  assert.equal((await store.update(activate)).active, true);
});
