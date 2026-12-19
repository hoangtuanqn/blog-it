import assert from 'node:assert/strict';
import { test } from 'node:test';
import { repoInputErrors, type RepoInput } from '../src/services/repoInput';

const good: RepoInput = {
  name: 'ollama/ollama',
  category: 'llm',
  summary: 'Chạy model mở như Qwen, Gemma, DeepSeek trên máy hoặc cloud, có REST API và thư viện.',
  tags: ['local LLM'],
  detail: { intro: 'Chạy **model mở**.', audience: ['Dev'], when: ['Cần riêng tư'], points: ['Có API'] },
};

test('repo đủ nội dung thì đạt', () => assert.deepEqual(repoInputErrors(good), []));

test('báo mọi lỗi', () => {
  const bad = { ...good, category: 'x', summary: 'ngắn **', detail: { ...good.detail, when: [] } };
  assert.equal(repoInputErrors(bad).length, 4);
});
