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
  queryMin: 3,
  queryMax: 200,
  candidates: 20,
  picks: 5,
  // thẻ chiếm phần lớn token mỗi lượt: chỉ gửi dòng đối tượng và vài vấn đề đầu
  rerankCardLines: 5,
  rrfK: 60,
  cacheMax: 1000,
  // shortcut: đếm lượt trong RAM (mất khi restart), khoảng 1 USD/ngày; chặn cứng bằng spend limit trên Console
  dailyRerankMax: 1400,
  ipLimit: { max: 20, windowMs: HOUR_MS / 6 },
  // tool MCP gọi từ server Next nên mọi agent chung một địa chỉ; lượt chỉ lọc gần như không tốn tiền
  retrieveLimit: { max: 300, windowMs: HOUR_MS / 6 },
  logDays: 90,
};
