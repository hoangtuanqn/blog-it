'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { sendContact, type ContactInput } from '@/api-requests/contact';
import { track } from '@/lib/track';

const input = 'mt-1 w-full rounded-md bg-bg border border-field px-4 py-2.5 outline-none focus:border-accent';

export function ContactForm() {
  const [msg, setMsg] = useState<{ text: string; ok: boolean }>({ text: '', ok: true });

  const send = useMutation({ mutationFn: sendContact });

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    if (!String(f.get('name')).trim() || !String(f.get('message')).trim())
      return setMsg({ text: 'Bạn điền giúp mình đủ các ô bắt buộc nhé.', ok: false });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(f.get('email')).trim()))
      return setMsg({ text: 'Email chưa đúng định dạng, ví dụ: ban@email.com', ok: false });
    setMsg({ text: '', ok: true });
    send.mutate(Object.fromEntries(f) as ContactInput, {
      onSuccess: () => {
        setMsg({ text: 'Đã nhận lời nhắn! Mình sẽ phản hồi qua email sớm nhất có thể.', ok: true });
        form.reset();
        track('contact_submit');
      },
      onError: (error) => setMsg({ text: error.message, ok: false }),
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-3">
      <div>
        <label htmlFor="c-name" className="text-sm font-medium">
          Tên của bạn
        </label>
        <input id="c-name" name="name" required className={input} />
      </div>
      <div>
        <label htmlFor="c-email" className="text-sm font-medium">
          Email
        </label>
        <input id="c-email" type="email" name="email" required autoComplete="email" className={input} />
      </div>
      <div>
        <label htmlFor="c-msg" className="text-sm font-medium">
          Lời nhắn
        </label>
        <textarea id="c-msg" name="message" rows={4} required className={input} />
      </div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <p
        role="status"
        aria-live="polite"
        className={`min-h-5 text-sm ${msg.ok ? 'text-accent' : 'text-red-600 dark:text-red-400'}`}
      >
        {msg.text}
      </p>
      <button
        disabled={send.isPending}
        className="min-h-11 rounded-full bg-accent px-7 font-semibold text-onacc transition hover:opacity-90 disabled:opacity-60"
      >
        {send.isPending ? 'Đang gửi…' : 'Gửi lời nhắn'}
      </button>
    </form>
  );
}
