import { createHmac } from 'node:crypto';
import { findOrderCode, newOrderCode, validSignature } from '~/services/sepay';
import assert from 'node:assert';
import test from 'node:test';
import { freePositions, meterAllows, readMeter, teaser, writeMeter } from '~/services/interviewAccess';
import { gradeAnswer } from '~/services/grading';
import { parseInterviewFile } from '~/services/interviewImport';

const block = (n: number, title: string) => `<a id="q${n}"></a>

## ${n}. ${title}

**Cấp độ:** Mid · **Loại:** Kỹ thuật · **Chủ đề:** Go · [x](https://example.com)

### Đáp án mẫu

Đoạn một.

\`\`\`md
### không phải mục mới
\`\`\`

### Ý chính

- a

---
`;

test('parses questions, keeps headings inside code, dedupes slugs, rejects a wrong count', () => {
  const file = (count: number) => `# Đề (${count} câu)\r\n\r\n${block(1, 'Đề bài?')}\n${block(2, 'Đề bài?')}`;
  const [first, second] = parseInterviewFile(file(2));
  assert.deepStrictEqual([first.slug, second.slug], ['de-bai', 'de-bai-2']);
  assert.ok(first.answer.includes('### không phải mục mới'));
  assert.deepStrictEqual([first.keyPoints, first.mistakes], ['- a', '']);
  assert.throws(() => parseInterviewFile(file(3)), /3 câu/);
});

test('20% of a set is free, spread over levels', () => {
  const levels = ['Fresher', 'Junior', 'Mid', 'Senior'];
  const questions = Array.from({ length: 150 }, (_, i) => ({ position: i + 1, level: levels[i % 4] }));
  const free = freePositions(questions);
  assert.strictEqual(free.size, 30);
  assert.strictEqual(new Set([...free].map((position) => questions[position - 1].level)).size, 4);
  assert.strictEqual(freePositions(questions.slice(0, 4)).size, 1);
});

test('teaser never reveals a whole answer or any code', () => {
  for (const answer of ['Ngắn thôi nhé bạn.', `Mở đầu dài ${'chữ '.repeat(300)}BIMAT`, '```go\nBIMAT\n```']) {
    const shown = teaser(answer);
    assert.ok(!shown.includes('BIMAT') && shown.length < answer.length + 1 && !shown.includes(answer));
  }
});

test('meter: three per day, forged or stale cookies count as empty', () => {
  const cookie = writeMeter([1, 2, 3], 'secret', '2026-01-01');
  const seen = readMeter(cookie, 'secret', '2026-01-01');
  assert.deepStrictEqual(seen, [1, 2, 3]);
  assert.deepStrictEqual([meterAllows(seen, 2), meterAllows(seen, 4)], [true, false]);
  assert.deepStrictEqual(readMeter(cookie, 'secret', '2026-01-02'), []);
  assert.deepStrictEqual(readMeter(cookie.replace('1.2.3', '4'), 'secret', '2026-01-01'), []);
});

test('payment: order code is found inside bank text, signature covers the raw body', () => {
  assert.equal(findOrderCode('MBVCB.123 pv00012345 chuyen tien'), 'PV00012345');
  assert.equal(findOrderCode('PV123 thieu so'), null);
  assert.match(newOrderCode(), /^PV\d{8}$/);

  const body = Buffer.from('{"id":1}');
  const good = `sha256=${createHmac('sha256', 'key').update('100.{"id":1}').digest('hex')}`;
  assert.ok(validSignature('key', '100', body, good));
  assert.ok(!validSignature('key', '101', body, good));
  assert.ok(!validSignature('key', '100', Buffer.from('{"id":2}'), good));
  assert.ok(!validSignature('key', '100', body, ''));
});

test('grading: score is clamped, a cut-off reply is an error', async () => {
  const rubric = { title: 'q', answer_md: 'a', key_points_md: '- k', mistakes_md: '' };
  const reply = (stop_reason: string) => {
    const text = JSON.stringify({ score: 14, covered: [], missing: ['k'], wrong: [], better: 'x' });
    const create = async () => ({ stop_reason, content: [{ type: 'text', text }] });
    return { messages: { create } } as unknown as Parameters<typeof gradeAnswer>[2];
  };
  assert.equal((await gradeAnswer(rubric, 'trả lời', reply('end_turn'))).score, 10);
  await assert.rejects(gradeAnswer(rubric, 'trả lời', reply('max_tokens')), /max_tokens/);
});
