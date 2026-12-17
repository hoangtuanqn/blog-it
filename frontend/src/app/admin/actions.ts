'use server';

import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { API_ROUTES } from '@/config/constants';
import { serverHttp } from '@/lib/http';

/** Trang công khai cache 1 giờ; admin sửa bài thì cần thấy ngay. */
export async function revalidateSite() {
  // server action gọi được từ ngoài nên phải tự kiểm quyền
  const res = await serverHttp.get<{ user?: { isAdmin?: boolean } | null }>(API_ROUTES.auth.me, {
    headers: { cookie: (await cookies()).toString() },
    validateStatus: () => true,
    fetchOptions: { cache: 'no-store' },
  });
  if (res.data?.user?.isAdmin) revalidatePath('/', 'layout');
}
