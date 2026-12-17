import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createComment, deleteComment, fetchComments, reportComment } from '@/api-requests/comments';
import { QUERY_KEYS } from '@/config/constants';

export const useComments = (slug: string) =>
  useQuery({ queryKey: QUERY_KEYS.comments(slug), queryFn: () => fetchComments(slug) });

export function useCreateComment(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ body, parentId }: { body: string; parentId?: number }) => createComment(slug, body, parentId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.comments(slug) }),
  });
}

export function useDeleteComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteComment,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['comments'] }),
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.myComments }),
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.adminReports }),
      ]),
  });
}

export function useReportComment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: reportComment,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['comments'] }),
  });
}
