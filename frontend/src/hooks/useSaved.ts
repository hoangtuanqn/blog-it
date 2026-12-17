import { useMutation } from '@tanstack/react-query';
import { fetchSavedPosts, syncSaved } from '@/api-requests/me';
import { categoryLabel } from '@/lib/format';
import { getSaved, setSaved } from '@/lib/saved';

export const useSyncSaved = () =>
  useMutation({
    mutationFn: async () => {
      await syncSaved(getSaved().map((item) => item.id));
      return fetchSavedPosts();
    },
    onSuccess: (posts) =>
      setSaved(posts.map((p) => ({ id: p.id, title: p.title, url: `/${p.slug}`, cat: categoryLabel(p.category) }))),
  });
