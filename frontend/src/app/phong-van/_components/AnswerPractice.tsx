'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { LuVolume2 } from 'react-icons/lu';
import { gradeAnswer, voiceUrl } from '@/api-requests/interview';
import { STORAGE_KEYS } from '@/config/constants';
import { useMe } from '@/hooks/useMe';
import { unlockSpeech, useSpeech } from '@/hooks/useSpeech';
import { useStorage } from '@/hooks/useStorage';
import { reaction, say } from '@/lib/mascot';
import { ANSWER_MIN, AnswerBox } from './AnswerBox';
import { AttemptHistory } from './AttemptHistory';
import { GradeResult } from './GradeResult';
import { Interviewer } from './Interviewer';
import { VipNote } from './VipNote';

type Props = {
  id: number;
  title: string;
  best: number | null;
  gradesLeft: number | null;
  cloudVoice: boolean;
  cloudText: boolean;
};

/** Trả lời bằng chữ hoặc giọng nói rồi để AI chấm. */
export function AnswerPractice({ id, title, best, gradesLeft, cloudVoice, cloudText }: Props) {
  const me = useMe();
  const vip = Boolean(me?.vip || me?.isAdmin);
  const { speak } = useSpeech();
  const router = useRouter();
  const queries = useQueryClient();
  const [answer, setAnswer] = useStorage(STORAGE_KEYS.draft(id), '');
  const [left, setLeft] = useState(gradesLeft);
  const [top, setTop] = useState(best);
  const [listening, setListening] = useState(false);
  const grading = useMutation({
    mutationFn: () => gradeAnswer(id, answer.trim()),
    onSuccess: ({ score, remaining }) => {
      setTop((old) => Math.max(old ?? 0, score));
      setLeft(remaining);
      queries.invalidateQueries({ queryKey: ['attempts', id] });
      // vòng điểm ở danh sách bên trái do máy chủ dựng
      router.refresh();
    },
  });
  const grade = grading.isPending ? undefined : grading.data;
  const tooShort = answer.trim().length < ANSWER_MIN;

  const react = grade && !listening ? reaction(grade.score) : null;
  const state = listening ? 'listening' : grading.isPending ? 'thinking' : 'idle';

  const submit = () => {
    grading.mutate();
  };

  // chưa biết người dùng là ai thì chưa dựng gì, để VIP không thấy nháy lời mời
  if (me === undefined) return null;
  if (!vip) {
    return (
      <section className="mt-6">
        <h2 className="px-1 font-display text-lg font-bold">Trả lời thử</h2>
        <VipNote className="mt-3" to="nghe câu hỏi, trả lời bằng giọng nói hoặc bằng chữ và được AI chấm điểm" />
        {me && <AttemptHistory id={id} />}
      </section>
    );
  }

  return (
    <section className="mt-6">
      <div className="flex items-baseline justify-between gap-3 px-1">
        <h2 className="font-display text-lg font-bold">Trả lời thử</h2>
        <p className="flex flex-wrap justify-end gap-x-4 text-sm text-muted">
          {left !== null && <span>Còn {left} lượt chấm</span>}
          {top !== null && (
            <span>
              Cao nhất <span className="font-bold text-accent">{top}/10</span>
            </span>
          )}
        </p>
      </div>
      <div className="stage mt-3 rounded-3xl px-4 py-3">
        <Interviewer
          mood={react?.mood ?? state}
          line={react ? say(react.kind, id + grading.submittedAt) : say(state, id)}
        />
      </div>
      <button
        type="button"
        onClick={() => {
          unlockSpeech();
          void speak(title, false, cloudVoice ? voiceUrl(id) : undefined);
        }}
        className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-semibold hover:border-accent hover:text-accent"
      >
        <LuVolume2 aria-hidden="true" />
        Nghe câu hỏi
      </button>
      <AnswerBox
        questionId={id}
        cloud={cloudText}
        value={answer}
        onChange={setAnswer}
        onListening={setListening}
        onSubmit={submit}
        submitLabel={grading.isPending ? 'Đang chấm...' : 'Chấm điểm'}
        disabled={tooShort || left === 0 || grading.isPending}
      />
      {grading.isError && (
        <p role="alert" className="mt-3 px-1 text-sm text-rose-700 dark:text-rose-400">
          {grading.error.message}
        </p>
      )}
      <div aria-live="polite" className="px-1">
        {grade && <GradeResult key={grading.submittedAt} grade={grade} />}
      </div>
      {me && <AttemptHistory id={id} />}
    </section>
  );
}
