import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';
import type { CommentList, ReportedComment } from '@/lib/types';

export const fetchComments = async (slug: string) =>
  (await http.get<CommentList>(API_ROUTES.posts.comments(slug))).data;

export const createComment = (slug: string, body: string, parentId?: number) =>
  http.post(API_ROUTES.posts.comments(slug), { body, parentId });

export const deleteComment = (id: number) => http.delete(API_ROUTES.comments.detail(id));

export const reportComment = (id: number) => http.post(API_ROUTES.comments.report(id), {});

export const fetchReports = async () =>
  (await http.get<{ items: ReportedComment[] }>(API_ROUTES.admin.reports)).data.items;

export const setCommentStatus = (id: number, status: 'visible' | 'hidden') =>
  http.post(API_ROUTES.admin.commentStatus(id), { status });

export const dismissReports = (id: number) => http.post(API_ROUTES.admin.commentDismiss(id), {});
