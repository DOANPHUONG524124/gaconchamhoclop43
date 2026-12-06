import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_QUESTIONS } from './curriculum.js';
import { evaluateQuestionAnswer } from './grading.js';
import { prepareRandomizedLevelQuestions } from './shuffle.js';

test('Shuffling preserves all questions and remaps single/multi choice correct keys accurately', () => {
  const level1 = INITIAL_QUESTIONS.filter((q) => q.lessonId === 'lesson-01' && q.level === 1);
  const randomized = prepareRandomizedLevelQuestions(level1, 424242);

  assert.equal(randomized.length, level1.length);
  assert.deepEqual(
    new Set(randomized.map((q) => q.id)),
    new Set(level1.map((q) => q.id))
  );

  // Verify Q1 correct text still grades as correct under its remapped letter
  const origQ1 = level1.find((q) => q.id === 'l1-q1')!;
  const randQ1 = randomized.find((q) => q.id === 'l1-q1')!;
  const origCorrectText = origQ1.options!.find((o) => o.id === origQ1.correctOptionIds![0])!.text;
  const randCorrectOpt = randQ1.options!.find((o) => o.text === origCorrectText)!;

  assert.deepEqual(randQ1.correctOptionIds, [randCorrectOpt.id]);
  assert.deepEqual(
    randQ1.options!.map((o) => o.id),
    ['A', 'B', 'C', 'D']
  );

  const evalRes = evaluateQuestionAnswer(randQ1, {
    type: 'single_choice',
    selectedOptionId: randCorrectOpt.id,
  });
  assert.equal(evalRes.isCorrect, true);
});

test('Shuffling remaps matching right column labels and preserves valid grading', () => {
  const level2 = INITIAL_QUESTIONS.filter((q) => q.lessonId === 'lesson-01' && q.level === 2);
  const randomized = prepareRandomizedLevelQuestions(level2, 987654);

  const randQ15 = randomized.find((q) => q.id === 'l1-q15')!;
  assert.deepEqual(
    randQ15.matchingRight!.map((r) => r.id),
    ['A', 'B', 'C', 'D']
  );

  // Pick each left item's remapped correct right ID and verify evaluation passes 100%
  const pairs: Record<string, string> = {};
  for (const left of randQ15.matchingLeft!) {
    pairs[left.id] = randQ15.correctMatches![left.id][0];
  }
  const evalRes = evaluateQuestionAnswer(randQ15, { type: 'matching', pairs });
  assert.equal(evalRes.isCorrect, true);
  assert.equal(evalRes.earnedPoints, randQ15.points);
});

test('Different session seeds produce different question and option orders', () => {
  const level1 = INITIAL_QUESTIONS.filter((q) => q.lessonId === 'lesson-01' && q.level === 1);
  const runA = prepareRandomizedLevelQuestions(level1, 1001);
  const runB = prepareRandomizedLevelQuestions(level1, 2002);

  const orderA = runA.map((q) => q.id).join(',');
  const orderB = runB.map((q) => q.id).join(',');
  assert.notEqual(orderA, orderB);
});
