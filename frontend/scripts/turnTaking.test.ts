import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isVoiced, newTurn, splitQuestion, step, TURN } from '../src/lib/turnTaking.ts';

const feed = (turn: ReturnType<typeof newTurn>, level: number, ms: number, aiSpeaking = false) => {
  const actions = [];
  for (let t = 0; t < ms; t += TURN.tickMs) actions.push(step(turn, level, aiSpeaking));
  return actions.filter(Boolean);
};

test('silence alone or a short noise is never sent', () => {
  const turn = newTurn();
  assert.deepEqual(feed(turn, 0, 10_000), []);
  for (let i = 0; i < 5; i++) assert.deepEqual([...feed(turn, 0.5, 200), ...feed(turn, 0, 3000)], []);
});

test('sends once after speech followed by silence', () => {
  const turn = newTurn();
  assert.deepEqual(feed(turn, 0.5, 2000), []);
  assert.deepEqual(feed(turn, 0, TURN.silenceMs - 200), []);
  assert.deepEqual(feed(turn, 0.5, 300), []);
  assert.deepEqual(feed(turn, 0, 6000), ['send']);
});

test('barge-in needs a loud, sustained voice', () => {
  const turn = newTurn();
  assert.deepEqual(feed(turn, TURN.speech, 3000, true), []);
  assert.deepEqual(feed(turn, 0.6, 200, true), []);
  assert.deepEqual(feed(turn, 0, 1000, true), []);
  assert.deepEqual(feed(turn, 0.6, TURN.bargeMs, true), ['barge']);
});

test('separates the question from the remarks', () => {
  assert.deepEqual(splitQuestion('Ý đó đúng. Vậy index là gì?'), { rest: 'Ý đó đúng.', ask: 'Vậy index là gì?' });
  assert.deepEqual(splitQuestion('Giải thích REST.'), { rest: '', ask: 'Giải thích REST.' });
  assert.deepEqual(splitQuestion('Node.js chạy thế nào?'), { rest: '', ask: 'Node.js chạy thế nào?' });
});

const RATE = 48_000;
const signal = (at: (i: number) => number) => Float32Array.from({ length: 2048 }, (_, i) => at(i));
// số ngẫu nhiên có hạt giống, để test chạy lần nào cũng như nhau
const random = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

test('voice counts, wind and hiss do not', () => {
  for (const pitch of [90, 130, 220, 320]) {
    const voice = signal((i) => [1, 2, 3, 4].reduce((sum, h) => sum + Math.sin((2 * Math.PI * pitch * h * i) / RATE) / h, 0));
    assert.equal(isVoiced(voice, RATE), true, `pitch ${pitch}`);
  }
  let voiced = 0;
  for (let seed = 1; seed <= 50; seed++) {
    const white = random(seed * 7919);
    if (isVoiced(signal(() => white()), RATE)) voiced++;
    const gust = random(seed * 104729);
    let low = 0;
    // gió: nhiễu dồn về tần số thấp
    if (isVoiced(signal(() => (low = low * 0.98 + gust() * 0.02)), RATE)) voiced++;
  }
  assert.ok(voiced <= 5, `${voiced}/100 noise windows passed as voice`);
});
