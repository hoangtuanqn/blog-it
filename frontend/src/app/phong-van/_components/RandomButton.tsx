'use client';

import { useRouter } from 'next/navigation';
import { useMutation } from '@tanstack/react-query';
import { fetchRandomQuestion } from '@/api-requests/interview';
import { toast } from '@/lib/toast';

export function RandomButton({ topic, set, className }: { topic: string; set: string; className: string }) {
  const router = useRouter();
  const random = useMutation({
    mutationFn: () => fetchRandomQuestion(topic, set),
    onSuccess: (path) => router.push(`/phong-van/${path}`),
    onError: () => toast('Chưa lấy được câu ngẫu nhiên, thử lại nhé'),
  });
  return (
    <button type="button" onClick={() => random.mutate()} disabled={random.isPending} className={className}>
      Luyện một câu ngẫu nhiên
    </button>
  );
}
