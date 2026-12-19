import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setLabel, setSubject, setTitle } from '../src/lib/setLabel.ts';

test('set names carry their topic once', () => {
  assert.equal(setLabel('DevOps', 'Hành vi'), 'DevOps - Hành vi');
  assert.equal(setLabel('BA', 'BA trong Agile'), 'BA trong Agile');
  assert.equal(setLabel('Backend', 'Kiểm thử Backend'), 'Kiểm thử Backend');
  assert.equal(setLabel('BA', 'Bash scripting'), 'BA - Bash scripting');
});

const topics = [
  { name: 'Backend', sets: [{ name: 'Git' }, { name: 'Go' }, { name: 'Hành vi' }] },
  { name: 'DevOps', sets: [{ name: 'Git' }] },
];

test('page titles add the topic only when the set name is unclear alone', () => {
  assert.equal(setSubject(topics, 'Backend', 'Go'), 'Golang');
  assert.equal(setSubject(topics, 'DevOps', 'Git'), 'Git cho DevOps');
  assert.equal(setSubject(topics, 'Backend', 'Hành vi'), 'hành vi Backend');
});

test('small sets leave the count out of the title', () => {
  assert.equal(setTitle('Golang', 65), 'Câu hỏi phỏng vấn Golang: 65 câu kèm đáp án');
  assert.equal(setTitle('hành vi Mobile', 1), 'Câu hỏi phỏng vấn hành vi Mobile kèm đáp án');
});
