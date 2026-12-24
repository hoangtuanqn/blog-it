import { API_BASE_PATH, API_ROUTES } from '@/config/constants';
import type { Attempt, Grade, MockQuestion, Turn, Order, SearchResult } from '@/lib/interview';
import { http } from '@/lib/http';

export const recordQuestionView = (id: number) => http.post(API_ROUTES.interview.view(id));

export const searchQuestions = async (q: string) =>
  (await http.get<SearchResult>(API_ROUTES.interview.search, { params: { q } })).data;

export const gradeAnswer = async (id: number, answer: string) =>
  (await http.post<Grade>(API_ROUTES.interview.grade(id), { answer })).data;

export const fetchAttempts = async (id: number) =>
  (await http.get<{ items: Attempt[] }>(API_ROUTES.interview.attempts(id))).data.items;

export const startMock = async (body: { topic: string; set: string; level: string }) =>
  (await http.post<{ items: MockQuestion[] }>(API_ROUTES.interview.mock, body)).data.items;

export const sendFeedback = (body: {
  kind: 'review' | 'report';
  sessionId: string;
  label: string;
  questionId?: number;
  rating?: number;
  score?: number;
  reason?: string;
  message: string;
}) => http.post(API_ROUTES.interview.feedback, body);

export const deleteAttempts = () => http.delete(API_ROUTES.interview.allAttempts);

export const talk = async (id: number, turns: Turn[]) =>
  (await http.post<{ reply: string; followup: boolean; audio?: string }>(API_ROUTES.interview.talk(id), { turns }))
    .data;

// mã câu hỏi để máy chủ gợi ý thuật ngữ cho bên chép lời
export const transcribe = async (id: number, audio: Blob) =>
  (
    await http.post<{ text: string }>(API_ROUTES.interview.transcribe, audio, {
      headers: { 'Content-Type': audio.type || 'audio/webm' },
      timeout: 40_000,
      params: { question: id },
    })
  ).data.text;

export const voiceUrl = (id: number) => `${API_BASE_PATH}${API_ROUTES.interview.voice(id)}?v=8`;
// trình duyệt giữ file một ngày: đổi lời chào thì tăng số để không phát bản cũ
export const introUrl = () => voiceUrl(0);

// tạo tiếng mất vài giây, nên gọi trước để tới lượt là phát được ngay
export const warmVoice = (id: number) =>
  http.get(API_ROUTES.interview.voice(id), { responseType: 'blob' }).catch(() => undefined);

export const createOrder = async (plan: string) =>
  (await http.post<{ code: string }>(API_ROUTES.interview.orders, { plan })).data.code;

export const fetchOrder = async (code: string) => (await http.get<Order>(API_ROUTES.interview.order(code))).data;

export const fetchVip = async () => (await http.get<{ until: string | null }>(API_ROUTES.interview.vip)).data.until;
