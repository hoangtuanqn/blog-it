import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseFbPostInput } from '../src/services/fbPost';

test('accepts a group post and normalises line endings', () => {
  const input = parseFbPostInput({
    title: ' A ',
    mode: 'group',
    group_name: 'EBVN',
    post_slug: 'a-b',
    body: 'x\r\ny',
    status: 'posted',
  });
  assert.deepEqual(input, {
    title: 'A',
    mode: 'group',
    group_name: 'EBVN',
    post_slug: 'a-b',
    body: 'x\ny',
    first_comment: '',
    status: 'posted',
  });
});

test('personal posts drop the group name and unknown status becomes draft', () => {
  const input = parseFbPostInput({ title: 'A', mode: 'personal', group_name: 'EBVN', body: 'x', status: 'zzz' });
  assert.ok(!('error' in input) && input.group_name === '' && input.status === 'draft');
});

test('rejects bad mode, empty body and unsafe slug', () => {
  assert.ok('error' in parseFbPostInput({ title: 'A', mode: 'page', body: 'x' }));
  assert.ok('error' in parseFbPostInput({ title: 'A', mode: 'group', body: ' ' }));
  assert.ok('error' in parseFbPostInput(undefined));
  assert.ok('error' in parseFbPostInput({ title: 'A', mode: 'group', body: 'x', post_slug: '../x' }));
});
