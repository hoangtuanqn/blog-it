import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchTags } from '@/api-requests/posts';
import { fetchHistory, fetchMyComments, fetchNotify, saveNotify, updateProfile } from '@/api-requests/me';
import { QUERY_KEYS } from '@/config/constants';

export const useMyComments = () => useQuery({ queryKey: QUERY_KEYS.myComments, queryFn: fetchMyComments });

export const useHistory = () => useQuery({ queryKey: QUERY_KEYS.history, queryFn: fetchHistory });

export const useTags = () => useQuery({ queryKey: QUERY_KEYS.tags, queryFn: fetchTags });

export const useNotify = () => useQuery({ queryKey: QUERY_KEYS.notify, queryFn: fetchNotify });

export const useUpdateProfile = () => useMutation({ mutationFn: updateProfile });

export function useSaveNotify() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ enabled, topics }: { enabled: boolean; topics: string[] }) => saveNotify(enabled, topics),
    onSuccess: (saved) =>
      queryClient.setQueryData(QUERY_KEYS.notify, (old: { email?: string } | undefined) => ({
        ...saved,
        email: old?.email ?? '',
      })),
  });
}
