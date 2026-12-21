import { HOUR_MS } from '~/config/constants';

export const AI_SEARCH = {
  embedModel: 'text-embedding-3-small',
  dimensions: 1536,
  embedBatch: 64,
  // giới hạn mỗi đầu vào là 8192 token; tiếng Việt có dấu tốn token nên cắt theo ký tự cho chắc
  chunkMax: 6000,
  cardModel: 'claude-haiku-5-5',
  cardSourceMax: 40_000,
  rerankModel: 'claude-haiku-5-5',
  rerankEffort: 'low' as 'low' | 'medium',
  maxTokens: 3000,
  timeoutMs: 8000,
  indexTimeoutMs: 60_000,
  // kho repo và thư viện dài hàng nghìn mục, đọc lại mỗi phút là phí
  corpusTtlMs: 600_000,
  itemText: 2000,
  itemSnippet: 260,
  vectorPool: 50,
  queryMin: 3,
  queryMax: 200,
  candidates: 20,
  // hàng nghìn mục nên cần rộng hơn bài viết: đo ở bộ câu hỏi, 30 hơn 20 thêm một câu đúng
  itemCandidates: 30,
  picks: 5,
  // thẻ chiếm phần lớn token mỗi lượt: chỉ gửi dòng đối tượng và vài vấn đề đầu
  rerankCardLines: 5,
  rrfK: 60,
  cacheMax: 1000,
  // chạm mức này thì ngừng gọi LLM tới hết ngày (giờ máy chủ), vẫn trả kết quả lọc; khoảng 600 lượt
  dailyBudgetUsd: 0.5,
  ipLimit: { max: 10, windowMs: HOUR_MS / 6 },
  ipDailyLimit: { max: 30, windowMs: 24 * HOUR_MS },
  // tool MCP gọi từ server Next nên mọi agent chung một địa chỉ; lượt chỉ lọc gần như không tốn tiền
  retrieveLimit: { max: 300, windowMs: HOUR_MS / 6 },
  logDays: 90,
};

// USD cho mỗi triệu token; đổi model thì thêm giá ở đây, thiếu giá thì trần chi tiêu không còn tác dụng
export const AI_PRICES: Record<string, { input: number; output: number }> = {
  'claude-haiku-5-5': { input: 0.1, output: 0.5 },
  'text-embedding-3-small': { input: 0.02, output: 0 },
};
