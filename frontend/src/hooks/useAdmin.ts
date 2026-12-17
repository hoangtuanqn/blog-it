import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { adminGet, type ListParams } from '@/api-requests/admin';
import { ADMIN_PAGE_SIZE } from '@/config/constants';
import { useDebounce } from '@/hooks/useDebounce';
import { toast } from '@/lib/toast';
import type { Paged } from '@/lib/types';
import { revalidateSite } from '@/app/admin/actions';

export const useAdminData = <T>(path: string, params?: ListParams) =>
  useQuery({
    queryKey: ['admin', path, params ?? null],
    queryFn: () => adminGet<T>(path, params),
    // chỉ giữ dữ liệu cũ khi lật trang hoặc lọc; đổi sang bản ghi khác thì không được hiện bản cũ
    placeholderData: params ? keepPreviousData : undefined,
  });

/** Danh sách phân trang ở server: ô tìm có trễ, đổi điều kiện thì quay về trang 1. */
export function useAdminList<R extends Paged<unknown>>(
  path: string,
  filters: ListParams = {},
  perPage = ADMIN_PAGE_SIZE,
) {
  const [search, setSearch] = useState('');
  const q = useDebounce(search.trim());
  const key = JSON.stringify([q, filters, perPage]);
  const [at, setAt] = useState({ key, page: 1 });
  if (at.key !== key) setAt({ key, page: 1 });
  const page = at.key === key ? at.page : 1;
  const query = useAdminData<R>(path, { ...filters, q, page, perPage });
  const total = query.data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / perPage));
  // xóa hết mục của trang cuối thì lùi về trang còn dữ liệu
  if (query.data && !query.isPlaceholderData && page > pages) setAt({ key, page: pages });
  const setPage = (next: number) => setAt({ key, page: next });
  return { query, q, search, setSearch, page, pages, total, setPage };
}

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
