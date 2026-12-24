import { createHmac } from 'node:crypto';
import { findOrderCode, newOrderCode, validBearer, validSignature } from '~/services/sepay';
import assert from 'node:assert';
import test from 'node:test';
import { freePositions, meterAllows, readMeter, teaser, writeMeter } from '~/services/interviewAccess';
import { gradeAnswer } from '~/services/grading';
import { reply, type Turn } from '~/services/interviewer';
import { fromElevenLabs, fromGemini, transcribe } from '~/services/voice';
import { related } from '~/services/related';
import { keyterms } from '~/services/keyterms';
import { dueQuestions } from '~/services/review';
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

test('review: failed comes back next day, passed waits 3 then 7 days, three passes finish', () => {
  const day = 86400;
  const start = 1_700_000_000;
  const at = (n: number, score: number, questionId = 1) => ({ questionId, score, at: start + n * day });
  const due = (attempts: ReturnType<typeof at>[], n: number) => dueQuestions(attempts, start + n * day).length;
  assert.deepEqual([due([at(0, 5)], 0), due([at(0, 5)], 1)], [0, 1]);
  assert.deepEqual([due([at(0, 9)], 2), due([at(0, 9)], 3)], [0, 1]);
  assert.deepEqual([due([at(0, 9), at(3, 8)], 9), due([at(0, 9), at(3, 8)], 10)], [0, 1]);
  assert.equal(due([at(0, 9), at(3, 9), at(10, 9)], 100), 0);
  // hai lần trong một ngày chỉ tính lần cuối
  assert.equal(due([at(0, 9), at(0, 9)], 3), 1);
  assert.deepEqual(dueQuestions([at(5, 2, 1), at(0, 2, 2)], start + 9 * day), [2, 1]);
});

test('talk: stops asking follow-ups once the turn limit is reached', async () => {
  const fake = {
    messages: {
      create: async () => ({
        stop_reason: 'end_turn',
        content: [{ type: 'text', text: '{"reply":"Gì nữa?","followup":true}' }],
      }),
    },
  };
  const rubric = { title: 't', answer_md: '', key_points_md: '', mistakes_md: '' };
  const said: Turn = { who: 'ban', text: 'x' };
  const ask = (turns: Turn[]) => reply(rubric, turns, fake as never);
  assert.equal((await ask([said])).followup, true);
  assert.equal((await ask([said, said, said])).followup, false);
  // lượt cuối không được đọc câu hỏi rồi nhảy câu
  assert.doesNotMatch((await ask([said, said, said])).reply, /\?/);
});

test('đã hỏi thì phải chờ trả lời', async () => {
  const fake = {
    messages: {
      create: async () => ({
        stop_reason: 'end_turn',
        content: [{ type: 'text', text: '{"reply":"Bạn nói thêm được không?","followup":false}' }],
      }),
    },
  };
  const rubric = { title: 't', answer_md: '', key_points_md: '', mistakes_md: '' };
  assert.equal((await reply(rubric, [{ who: 'ban', text: 'x' }], fake as never)).followup, true);
});

test('voice: reads the last audio block and fails loudly without one', async () => {
  const respond = (body: unknown, ok = true) =>
    (async () => ({ ok, status: ok ? 200 : 429, json: async () => body })) as never;
  const audio = {
    steps: [{ type: 'model_output', content: [{ type: 'audio', data: Buffer.from('RIFF').toString('base64') }] }],
  };
  assert.equal((await fromGemini('a', 'm', respond(audio))).toString(), 'RIFF');
  await assert.rejects(fromGemini('a', 'm', respond({ steps: [] })));
  await assert.rejects(fromGemini('a', 'm', respond({}, false)));
});

test('elevenlabs trả nguyên file wav và báo lỗi khi bị từ chối', async () => {
  let asked = '';
  const ok = (async (url: string) => {
    asked = url;
    return new Response('RIFF');
  }) as unknown as typeof fetch;
  assert.equal((await fromElevenLabs('a', ok)).toString(), 'RIFF');
  assert.match(asked, /output_format=wav_24000$/);
  const refused = (async () => new Response('', { status: 402 })) as typeof fetch;
  await assert.rejects(fromElevenLabs('a', refused), /402/);
});

test('chép lời gửi file kèm ngôn ngữ và trả chữ đã cắt khoảng trắng', async () => {
  let sent: FormData | undefined;
  const ok = (async (_url: string, init: RequestInit) => {
    sent = init.body as FormData;
    return Response.json({ text: ' cache response ' });
  }) as unknown as typeof fetch;
  assert.equal(await transcribe(Buffer.from('a'), 'audio/webm', ['goroutine', 'channel'], ok), 'cache response');
  assert.equal(sent!.get('language_code'), 'vi');
  assert.deepStrictEqual(sent!.getAll('keyterms'), ['goroutine', 'channel']);
  const refused = (async () => new Response('', { status: 401 })) as typeof fetch;
  await assert.rejects(transcribe(Buffer.from('a'), 'audio/webm', [], refused), /401/);
});

test('thuật ngữ: lấy từ tiếng Anh và code, bỏ chữ tiếng Việt, khối code, link', () => {
  const terms = keyterms(
    'Goroutine khác thread ra sao?',
    '- Dùng `sync.WaitGroup` khi cho API chạy, tránh deadlock. [xem](https://example.com)\n```go\nfmt.Println()\n```',
    'goroutine',
  );
  assert.deepStrictEqual(terms, ['Goroutine', 'thread', 'sync.WaitGroup', 'sync', 'WaitGroup', 'API', 'deadlock']);
});

test('liên quan: chung thuật ngữ hiếm xếp trước, không chung thì không gợi ý', () => {
  const titles = ['Apollo Server cache ra sao?', 'Context trong Apollo Server là gì?', 'Kể về dự án của bạn'];
  const found = related('Đưa user vào context của Apollo Server', titles, (title) => title, 5);
  assert.deepStrictEqual(found, [titles[1], titles[0]]);
  assert.deepStrictEqual(
    related('GraphQL API', ['Gateway SMS có API'], (title) => title, 5),
    [],
  );
});

test('pay2s webhook accepts only the exact bearer token', () => {
  assert.ok(validBearer('abc', 'Bearer abc'));
  assert.ok(!validBearer('abc', 'Bearer abd'));
  assert.ok(!validBearer('', 'Bearer '));
});
