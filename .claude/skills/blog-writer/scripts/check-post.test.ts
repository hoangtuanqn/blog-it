import test from 'node:test';
import assert from 'node:assert';
import { check, checkLinks, slugify } from './check-post.ts';

const ids = (raw: string, o?: { keyword?: string; slug?: string }) =>
  check(raw, o)
    .filter((r) => r.level === 'FAIL')
    .map((r) => r.id);
const meta = '**Meta description:** ' + 'a'.repeat(150);

test('slugify strips Vietnamese diacritics', () => {
  assert.strictEqual(slugify('Replay Attack là gì?'), 'replay-attack-la-gi');
  assert.strictEqual(slugify('Đăng nhập'), 'dang-nhap');
});

test('flags banned phrase, bad figure order and missing sections', () => {
  const raw =
    `# Replay Attack là gì?\n\n${meta}\n\nTình huống. **Replay Attack là** gì đó. Mình chưa chạy thử.\n\n` +
    `![a](/x.png "Hình 2. sai thứ tự")\n\nXem Hình 5.\n\n## Mục\n\nNội dung.\n`;
  const f = ids(raw, { keyword: 'replay attack' });
  for (const id of ['banned-phrases', 'figure-order', 'figure-ref', 'has-conclusion', 'has-sources'])
    assert.ok(f.includes(id), id);
});

test('flags announcement opening and keyword missing from first 100 words', () => {
  const raw = `# Gì đó là gì?\n\n${meta}\n\nBài viết này của TuanITz.com sẽ giúp bạn hiểu rõ mọi thứ.\n\n## A\n\nb.\n`;
  const f = ids(raw, { keyword: 'replay attack' });
  assert.ok(f.includes('opening-announce'));
  assert.ok(f.includes('kw-lead'));
});

test('passes a clean figure caption and a named source link', () => {
  const raw =
    `# Replay Attack là gì?\n\n${meta}\n\nTình huống. **Replay Attack là** kiểu tấn công. Xem Hình 1.\n\n` +
    `![mô tả](/x.png "Hình 1. đúng")\n\n## Replay Attack hoạt động ra sao?\n\nCâu ngắn.\n\n## Nguồn tham khảo\n\n- [A](https://a.com): dùng cho Hình 1\n`;
  const f = ids(raw, { keyword: 'replay attack' });
  for (const id of ['figure-order', 'figure-ref', 'banned-phrases', 'kw-lead', 'opening-announce'])
    assert.ok(!f.includes(id), id);
});

test('rejects insider wording in the description and warns about jargon', () => {
  const raw = `# X\n\n**Meta description:** Mục chưa có thì cứ để đỏ, còn đăng nhập thì chọn PKCE.\n\nX.\n`;
  const results = check(raw);
  assert.strictEqual(results.find((r) => r.id === 'meta-plain')?.level, 'FAIL');
  assert.strictEqual(results.find((r) => r.id === 'meta-jargon')?.level, 'WARN');
});

test('warns (not fails) when a "là gì" post has no FAQ section', () => {
  const lvl = (raw: string) => check(raw).find((r) => r.id === 'has-faq')?.level;
  assert.strictEqual(lvl(`# Replay Attack là gì?\n\n${meta}\n\nA.\n\n## Kết luận\n\nx\n`), 'WARN');
  assert.strictEqual(lvl(`# Replay Attack là gì?\n\n${meta}\n\nA.\n\n## Câu hỏi thường gặp\n\n**A?** b\n`), 'PASS');
  assert.strictEqual(lvl(`# Tin mới\n\n${meta}\n\nA.\n`), undefined);
});

test('dead links fail, blocked links only warn', async () => {
  const status: Record<string, number> = { 'https://a.test': 404, 'https://b.test': 403, 'https://c.test': 200 };
  const get = (async (url: string) => new Response(null, { status: status[url] })) as typeof fetch;
  const res = await checkLinks('[a](https://a.test) [b](https://b.test) [c](https://c.test)', get);
  assert.deepStrictEqual(
    res.map((r) => r.level),
    ['FAIL', 'WARN'],
  );
});

const level = (raw: string, id: string, o?: { keyword?: string }) => check(raw, o).find((r) => r.id === id)?.level;
const long = 'từ '.repeat(31).trim() + '.';

test('keyword anywhere in the first 65 title characters passes kw-title', () => {
  const title = (h1: string) => level(`# ${h1}\n\n${meta}\n\nA.\n`, 'kw-title', { keyword: 'mua tên miền' });
  assert.strictEqual(title('Đừng vội trả 300K: mua tên miền .com giá rẻ'), 'PASS');
  assert.strictEqual(title('x'.repeat(70) + ' mua tên miền'), 'WARN');
  assert.strictEqual(title('Tên miền .com 100K'), 'FAIL');
});

test('clickbait wording in the title or description warns, never fails', () => {
  for (const [h1, extra] of [
    ['Mua tên miền giá siêu rẻ', ''],
    ['Cách mua tên miền khiến bạn sốc', ''],
    ['Mua tên miền', ' Cách này tốt nhất.'],
  ]) {
    const raw = `# ${h1}\n\n${meta}${extra}\n\nA.\n`;
    assert.strictEqual(level(raw, 'headline-clickbait'), 'WARN', h1 + extra);
  }
  assert.strictEqual(level(`# Mua tên miền .com\n\n${meta}\n\nA.\n`, 'headline-clickbait'), 'PASS');
});

test('one sentence over 30 words warns', () => {
  assert.strictEqual(level(`# T\n\n${meta}\n\n${long}\n`, 'long-sentences'), 'WARN');
});

test('urls, inline code, code blocks and verbatim quotes do not count towards sentence length', () => {
  const thirty = 'từ '.repeat(29).trim();
  for (const [name, part] of [
    ['url', `${thirty} https://example.com/a b.`],
    ['markdown link', `[${'từ '.repeat(3).trim()}](https://example.com/rất dài) ${'từ '.repeat(20).trim()}.`],
    ['inline code', `${thirty} \`npm run build -- --filter web app\`.`],
    ['code block', `Ngắn.\n\n\`\`\`sh\n${long}\n\`\`\``],
    ['straight quotes', `Tài liệu viết "${long.slice(0, -1)}" và hết.`],
    ['curly quotes', `Tài liệu viết “${long.slice(0, -1)}” và hết.`],
    ['quote block', `> ${long}`],
  ]) {
    assert.strictEqual(level(`# T\n\n${meta}\n\n${part}\n`, 'long-sentences'), 'PASS', name);
  }
  assert.strictEqual(
    level(`# T\n\n${meta}\n\n> [!TIP]\n> ${long}\n`, 'long-sentences'),
    'WARN',
    'callout is our prose',
  );
});
