import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseFeedback } from '../src/services/feedback';
import { freeMockOpen } from '../src/services/freeMock';

test('free through 01/02/2027 Vietnam time, then closed', () => {
  assert.equal(freeMockOpen(Date.parse('2027-02-01T23:59:59+07:00')), true);
  assert.equal(freeMockOpen(Date.parse('2027-02-02T00:00:00+07:00')), false);
});

test('feedback input', () => {
  const sessionId = '3f0c1c1e-7a2b-4c1d-9b0e-1a2b3c4d5e6f';
  assert.equal(typeof parseFeedback(undefined), 'string');
  assert.equal(typeof parseFeedback({ kind: 'review', sessionId, rating: 6 }), 'string');
  assert.equal(typeof parseFeedback({ kind: 'review', sessionId: 'x', rating: 5 }), 'string');
  assert.equal(typeof parseFeedback({ kind: 'report', sessionId, reason: 'other' }), 'string');
  assert.equal(
    typeof parseFeedback({ kind: 'report', sessionId, reason: 'voice', message: 'a'.repeat(1001) }),
    'string',
  );
  const review = parseFeedback({ kind: 'review', sessionId, rating: 4, score: 7.5, questionId: 9 });
  assert.ok(typeof review === 'object' && review.questionId === 0 && review.score === 7.5);
  const report = parseFeedback({ kind: 'report', sessionId, reason: 'voice', questionId: 9 });
  assert.ok(typeof report === 'object' && report.questionId === 9 && report.rating === null);
});
