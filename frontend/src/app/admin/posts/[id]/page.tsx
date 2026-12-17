'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { API_ROUTES } from '@/config/constants';
import { useAdminData } from '@/hooks/useAdmin';
import type { AdminPost } from '@/lib/types';
import { PostEditor } from '../../_components/PostEditor';
import { DataState, link } from '../../_components/ui';

export default function EditPostPage() {
  const { id } = useParams<{ id: string }>();
  const query = useAdminData<AdminPost>(API_ROUTES.admin.post(id));
  return (
    <>
      {query.error && (
        <Link href="/admin/posts" className={link}>
          ← Về danh sách bài
        </Link>
      )}
      <DataState query={query} empty="">
        {(post) => <PostEditor key={post.id} post={post} />}
      </DataState>
    </>
  );
}
