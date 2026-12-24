import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { API_ROUTES } from '@/config/constants';
import { serverHttp } from './http';

export const LEVELS = ['Fresher', 'Junior', 'Mid', 'Senior'];

export type InterviewSet = {
  slug: string;
  name: string;
  total: number;
  free: number;
  levels: Record<string, number>;
};
export type Card = {
  id: number;
  path: string;
  title: string;
  level: string;
  setName: string;
  topicName: string;
  locked: boolean;
};
export type ReviewCard = Card & { best: number | null };
export type QuestionLink = { path: string; title: string };
export type SearchResult = { items: Card[]; total: number; perPage: number };
export type InterviewTopic = { slug: string; name: string; sets: InterviewSet[] };
export type Plan = { id: string; months: number; price: number };
export type Grade = {
  score: number;
  covered: string[];
  missing: string[];
  wrong: string[];
  better: string;
  remaining: number;
};
export type Attempt = Omit<Grade, 'remaining'> & { id: number; answer: string; at: number };
export type MockQuestion = { id: number; title: string; level: string; path: string };
export type Turn = { who: 'sep' | 'ban'; text: string };
export type Order = {
  code: string;
  plan: string;
  months: number;
  amount: number;
  status: 'pending' | 'paid';
  secondsLeft: number;
  payMinutes: number;
  expiresAt: string | null;
  paidAt: string | null;
  account: string;
  bank: string;
  holder: string;
  qr: string;
};
export type QuestionRow = {
  id: number;
  slug: string;
  title: string;
  level: string;
  position: number;
  free: boolean;
  locked: boolean;
  best: number | null;
};
export type SetPage = {
  topicName: string;
  name: string;
  total: number;
  free: number;
  matched: number;
  perPage: number;
  vip: boolean;
  signedIn: boolean;
  items: QuestionRow[];
};
export type Question = {
  /** Chỉ có khi bị khóa: bản đầy đủ, đặt ẩn cho công cụ tìm kiếm */
  indexed?: { answer: string; keyPoints?: string; followups?: string; mistakes?: string };
  id: number;
  slug: string;
  title: string;
  level: string;
  kind: string;
  position: number;
  total: number;
  topicName: string;
  setName: string;
  premium: boolean;
  locked: boolean;
  metered: boolean;
  gradable: boolean;
  best: number | null;
  gradesLeft: number | null;
  remaining: number;
  answer: string;
  keyPoints?: string;
  followups?: string;
  mistakes?: string;
  related: QuestionLink[];
  posts: { slug: string; title: string }[];
  nearby: { id: number; slug: string; title: string; position: number; locked: boolean; best: number | null }[];
  prev: { slug: string; title: string } | null;
  next: { slug: string; title: string } | null;
};

/** Gửi kèm cookie và IP của người xem, nên kết quả là riêng từng người: không bao giờ cache. */
async function getAsVisitor<T>(path: string): Promise<T | null> {
  const [jar, incoming] = await Promise.all([cookies(), headers()]);
  const res = await serverHttp.get<T>(path, {
    headers: { Cookie: jar.toString(), 'x-real-ip': incoming.get('x-real-ip') ?? '' },
    fetchOptions: { cache: 'no-store' },
  });
  return res.status === 404 ? null : res.data;
}

export const getTopics = async () =>
  (await getAsVisitor<{ items: InterviewTopic[] }>(API_ROUTES.interview.topics))!.items;

export const getPricing = async () =>
  (await getAsVisitor<{
    items: Plan[];
    open: boolean;
    trial: number;
    grading: { vip: number; free: number } | null;
    /** Phỏng vấn thử miễn phí đến trước mốc này; null là không có đợt miễn phí. */
    freeUntil: string | null;
    voice: boolean;
    transcribing: boolean;
  }>(API_ROUTES.interview.plans))!;

export const getSet = (topic: string, set: string, query: string) =>
  getAsVisitor<SetPage>(`${API_ROUTES.interview.set(topic, set)}?${query}`);

export const getQuestionsForPost = async (slug: string) =>
  (await getAsVisitor<{ items: QuestionLink[] }>(API_ROUTES.interview.forPost(slug)))?.items ?? [];

export const getQuestion = cache((topic: string, set: string, slug: string) =>
  getAsVisitor<Question>(API_ROUTES.interview.question(topic, set, slug)),
);

/** Ngày miễn phí cuối cùng, viết theo giờ Việt Nam. */
export const lastFreeDay = (until: string) =>
  new Date(Date.parse(until) - 1).toLocaleDateString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

export const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;

export const searchQuestionsOnServer = async (query: string) =>
  (await getAsVisitor<SearchResult>(`${API_ROUTES.interview.search}?${query}`))!;

export const getReview = async () => (await getAsVisitor<{ items: ReviewCard[] }>(API_ROUTES.interview.review))!.items;
