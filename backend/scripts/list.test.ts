import assert from 'node:assert';
import test from 'node:test';
import { listInput, sqlFilter } from '~/services/listQuery';

test('defaults and clamping', () => {
  assert.deepStrictEqual([listInput({}).perPage, listInput({}).offset], [20, 0]);
  assert.deepStrictEqual([listInput({ page: '3', perPage: '10' }).offset, listInput({ page: '-4' }).offset], [20, 0]);
  assert.strictEqual(listInput({ perPage: '99999' }).perPage, 200);
  assert.ok(Number.isSafeInteger(listInput({ page: '1e40' }).offset));
});

test('search text is literal and only strings are accepted', () => {
  assert.strictEqual(listInput({ q: ' 50%_a ' }).like, '%50\\%\\_a%');
  assert.strictEqual(listInput({ q: ['a', 'b'] }).like, '%%');
});

test('filter joins clauses and keeps parameter order', () => {
  const filter = sqlFilter();
  assert.strictEqual(filter.where(), '');
  filter.add('a = ?', 1);
  filter.add('(b LIKE ? OR c LIKE ?)', 2, 3);
  assert.strictEqual(filter.where(), 'WHERE a = ? AND (b LIKE ? OR c LIKE ?)');
  assert.deepStrictEqual(filter.params, [1, 2, 3]);
});
