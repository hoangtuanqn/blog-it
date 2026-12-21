import assert from 'node:assert';
import test from 'node:test';
import { extractFaq } from './faq.ts';

const faq = (...pairs: string[]) =>
  `# T\n\nIntro.\n\n## Câu hỏi thường gặp\n\n${pairs.join('\n\n')}\n\n## Kết luận\n\n**Không phải hỏi?** bỏ qua.\n`;

test('no FAQ section returns []', () => {
  assert.deepStrictEqual(extractFaq('# T\n\n## Kết luận\n\n**A?** b'), []);
});

test('one pair is below the threshold', () => {
  assert.deepStrictEqual(extractFaq(faq('**A?** Có.')), []);
});

test('three pairs, stops at next H2', () => {
  const r = extractFaq(faq('**A?** Có.', '**B?** Không.', '**C?** 5 cái.'));
  assert.strictEqual(r.length, 3);
  assert.deepStrictEqual(r[0], { question: 'A?', answer: 'Có.' });
});

test('links, code and emphasis are stripped', () => {
  const r = extractFaq(faq('**Dùng `x` được không?** Có, xem [docs](/a) và *kỹ*.', '**B?** c'));
  assert.strictEqual(r[0].question, 'Dùng x được không?');
  assert.strictEqual(r[0].answer, 'Có, xem docs và kỹ.');
});

test('Windows line endings', () => {
  const r = extractFaq(faq('**A?** Có\r\ntiếp.', '**B?** Không.').replace(/\n/g, '\r\n'));
  assert.strictEqual(r.length, 2);
  assert.strictEqual(r[0].answer, 'Có tiếp.');
});
