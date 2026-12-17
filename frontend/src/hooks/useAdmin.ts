import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminGet } from '@/api-requests/admin';
import { toast } from '@/lib/toast';
import { revalidateSite } from '@/app/admin/actions';

export const useAdminData = <T>(path: string) =>
  useQuery({ queryKey: ['admin', path], queryFn: () => adminGet<T>(path) });

/** Mọi thao tác ghi: tải lại dữ liệu admin, làm mới cache trang công khai, báo kết quả. */
export function useAdminAction<V, R = unknown>(action: (input: V) => Promise<R>, done: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: async () => {
      if (done) toast(done);
      await queryClient.invalidateQueries({ queryKey: ['admin'] });
      await revalidateSite();
    },
    onError: (error: Error) => toast(error.message),
  });
}
