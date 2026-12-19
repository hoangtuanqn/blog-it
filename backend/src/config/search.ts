export const SEARCH = {
  queryMax: 200,
  termsMax: 12,
  minMatchRatio: 0.6,
  indexTtlMs: 60e3,
  phraseMinLength: 3,
  weights: { title: 8, summary: 4, body: 1 },
  pairBonus: 2,
  phraseBonus: 8,
  allInSummaryFactor: 2,
  titleStartBonus: 4,
  tailRatio: 0.2,
};

// so trước khi bỏ dấu, vì bỏ dấu rồi thì “thế” và “the”, “lỡ” và “lộ” không còn phân biệt được
export const STOPWORDS = new Set(
  (
    'là gì làm sao thế nào như để mà không bằng của và cho có các những được khi thì vì tại cách hay với về ' +
    'ở đâu ra vào bị mình bạn tôi nên cần hãy vậy chưa khác nhau la gi ' +
    'a an the is are was be do does did how what why when where which who of to in on for and or with can i my it work works vs'
  ).split(' '),
);
