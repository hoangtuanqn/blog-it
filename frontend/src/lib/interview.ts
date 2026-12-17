import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { API_ROUTES } from '@/config/constants';
import { serverHttp } from './http';

export type InterviewSet = { slug: string; name: string; total: number; free: number };
export type InterviewTopic = { slug: string; name: string; sets: InterviewSet[] };
export type Plan = { id: string; months: number; price: number };
export type QuestionRow = {
  slug: string;
  title: string;
  level: string;
  position: number;
  free: boolean;
  locked: boolean;
};
export type SetPage = {
  topicName: string;
  name: string;
  total: number;
  free: number;
  matched: number;
  perPage: number;
  vip: boolean;
  items: QuestionRow[];
};
export type Question = {
  id: number;
  slug: string;
  title: string;
  level: string;
  kind: string;
  position: number;
  topicName: string;
  setName: string;
  premium: boolean;
  locked: boolean;
  metered: boolean;
  remaining: number;
  answer: string;
  keyPoints?: string;
  followups?: string;
  mistakes?: string;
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

export const getPlans = async () => (await getAsVisitor<{ items: Plan[] }>(API_ROUTES.interview.plans))!.items;

export const getSet = (topic: string, set: string, query: string) =>
  getAsVisitor<SetPage>(`${API_ROUTES.interview.set(topic, set)}?${query}`);

export const getQuestion = cache((topic: string, set: string, slug: string) =>
  getAsVisitor<Question>(API_ROUTES.interview.question(topic, set, slug)),
);

export const formatPrice = (price: number) => `${price.toLocaleString('vi-VN')}đ`;
