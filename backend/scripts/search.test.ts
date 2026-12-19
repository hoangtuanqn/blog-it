import assert from 'node:assert/strict';
import test from 'node:test';
import { buildDoc, rankPosts } from '~/services/postSearch';

const docs = [
  buildDoc('oauth', {
    title: 'OAuth là gì? OAuth 2.0 và OIDC',
    summary: 'Cấp quyền cho app mà không đưa mật khẩu. Đăng nhập bằng Google. oauth authentication',
    body: 'Luồng Authorization Code và PKCE.',
  }),
  buildDoc('sso', {
    title: 'SSO là gì?',
    summary: 'Đăng nhập một lần, dùng nhiều ứng dụng. sso',
    body: 'Đăng nhập bằng Google chưa phải SSO.',
  }),
  buildDoc('go', { title: 'Goroutine trong Go', summary: 'concurrency', body: 'Lập lịch.' }),
  buildDoc('micro', { title: 'Microservices', summary: 'Google dùng ra sao', body: 'Tách dịch vụ.' }),
];

const find = (q: string) => rankPosts(docs, q);

test('filler words do not block a match', () => {
  assert.equal(find('OAuth là gì')[0], 'oauth');
  assert.equal(find('how does OAuth work')[0], 'oauth');
});

test('accents and đ are optional', () => {
  assert.equal(find('đăng nhập một lần')[0], 'sso');
  assert.equal(find('dang nhap mot lan')[0], 'sso');
});

test('a long question finds the right posts', () => {
  assert.equal(find('làm sao đăng nhập bằng Google mà không lộ mật khẩu')[0], 'oauth');
});

test('accented words do not match other tones', () => {
  assert.deepEqual(find('lỡ'), []);
});

test('unrelated or empty questions find nothing', () => {
  assert.deepEqual(find('công thức nấu phở'), []);
  assert.deepEqual(find('%%% ??'), []);
});

test('short words match whole words only', () => {
  assert.deepEqual(find('go'), ['go']);
});

test('C# is not C', () => {
  const langs = [
    buildDoc('c', { title: 'Con trỏ trong C', summary: '', body: '' }),
    buildDoc('csharp', { title: 'async trong C#', summary: '', body: '' }),
  ];
  assert.deepEqual(rankPosts(langs, 'C#'), ['csharp']);
});

test('naming a set beats a question that merely contains the words', () => {
  const questions = [
    buildDoc('nginx', { title: 'burst thay đổi hành vi của limit_req', summary: 'DevOps Nginx', body: '' }),
    buildDoc('set', { title: 'Kể về một lần bạn xóa nhầm dữ liệu', summary: 'DevOps Hành vi', body: '' }),
    buildDoc('other', { title: 'Kubernetes là gì', summary: 'DevOps Kubernetes', body: '' }),
  ];
  assert.equal(rankPosts(questions, 'hành vi devops')[0], 'set');
});

test('partial words still match titles and summaries', () => {
  assert.deepEqual(find('microserv'), ['micro']);
});

test('ties keep the incoming (newest first) order and a passing mention is dropped', () => {
  assert.deepEqual(find('google'), ['oauth', 'micro']);
});
