'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { deleteAttempts } from '@/api-requests/interview';
import { ConfirmButton } from '@/components/ui/ConfirmButton';
import { STORAGE_KEYS } from '@/config/constants';
import { useMe } from '@/hooks/useMe';

// câu đang gõ dở và dấu "đã luyện" nằm trên trình duyệt
function clearLocal() {
  const drafts = STORAGE_KEYS.draft(0).slice(0, -1);
  for (const key of Object.keys(localStorage)) {
    if (key === STORAGE_KEYS.practiced || key.startsWith(drafts)) localStorage.removeItem(key);
  }
}

export function DeleteData() {
  const me = useMe();
  const router = useRouter();
  const queries = useQueryClient();
  const removal = useMutation({
    mutationFn: deleteAttempts,
    onSuccess: () => {
      clearLocal();
      queries.removeQueries({ queryKey: ['attempts'] });
      router.refresh();
    },
  });
  if (!me) return null;
  return (
    <div className="mt-10 text-center text-sm text-muted">
      <ConfirmButton
        label={removal.isPending ? 'Đang xóa...' : 'Xóa dữ liệu phỏng vấn của tôi'}
        title="Xóa dữ liệu phỏng vấn?"
        question="Câu trả lời, điểm, nhận xét, lịch ôn và câu đang gõ dở sẽ mất, không lấy lại được. Lượt chấm đã dùng không được cộng lại."
        onConfirm={() => removal.mutate()}
        className="min-h-11 px-4 underline hover:text-rose-600"
      />
      <p role="status">
        {removal.isSuccess && 'Đã xóa dữ liệu phỏng vấn.'}
        {removal.error?.message}
      </p>
    </div>
  );
}
