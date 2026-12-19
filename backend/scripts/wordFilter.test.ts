import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BANNED_WORDS } from '../src/config/bannedWords';
import { SUSPICIOUS_WORDS } from '../src/config/suspiciousWords';
import { MORE_SUSPICIOUS_WORDS } from '../src/config/moreSuspiciousWords';
import { findBannedWords, findSuspiciousWords } from '../src/services/wordFilter';

test('blocks every listed word, in any case', () => {
  for (const word of BANNED_WORDS) {
    assert.ok(findBannedWords(`bài này ${word} quá`).length, word);
    assert.ok(findBannedWords(word.toUpperCase()).length, word);
  }
});

test('blocks common evasions and reports the exact span', () => {
  for (const text of ['đ.ị.t', 'vclllll', 'v c l', 'đ ị t', 'ditme', 'f*u*c*k', 'l\u200Bồn', '`đcm`']) {
    assert.ok(findBannedWords(text).length, text);
  }
  assert.deepEqual(findBannedWords('hay vcl nha, đm'), [
    { word: 'vcl', start: 4 },
    { word: 'đm', start: 13 },
  ]);
});

test('blocks Gen Z abbreviations, even where tech text uses the same letters', () => {
  for (const text of ['cc', 'lol', 'LOLLL', 'clgt', 'vcc', 'cc test.c', 'gửi DM']) {
    assert.ok(findBannedWords(text).length, text);
  }
});

test('lets ordinary Vietnamese and tech text through', () => {
  const clean = [
    'các bạn ơi, bài này lớn và đủ ý',
    'buổi sáng đi đọc, đụng lỗi lồng nhau',
    'con cac ban, cai lon nuoc',
    'gcc -o app main.c, mô hình CĐM, thuật toán LRU, HTML, CLI, lolcat',
    'class Dickens, shitake, scunthorpe, assert(x), LZ77, sha1 4vl2',
    'con chó nhà mình, ngủ ngon, ngữ cảnh',
    'máy Dell chạy ổn, lệnh DML và redis DEL',
    'bo me toi, con lon nha toi, má ơi đậu phụ, chó điên cắn người',
  ];
  for (const text of clean) assert.deepEqual(findBannedWords(text), [], text);
});

test('sends every doubtful word to review without blocking it', () => {
  for (const word of SUSPICIOUS_WORDS) assert.ok(findSuspiciousWords(`bài này ${word} quá`).length, word);
  for (const text of ['bo me toi', 'con lon nha', 'câu lệnh DML', 'má ơi']) {
    assert.deepEqual(findBannedWords(text), [], text);
    assert.ok(findSuspiciousWords(text).length, text);
  }
  assert.deepEqual(findSuspiciousWords('bài viết rất hay, cảm ơn bạn'), []);
});

test('covers the second round of lists, English included', () => {
  for (const word of MORE_SUSPICIOUS_WORDS) assert.ok(findSuspiciousWords(`bài này ${word} quá`).length, word);
  assert.ok(findSuspiciousWords('what a wanker').length);
  assert.deepEqual(findSuspiciousWords('This tutorial explains the API very clearly, thanks'), []);
});
