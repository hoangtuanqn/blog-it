import { useMutation } from '@tanstack/react-query';
import { forgotPasswordRequest, loginRequest, resetPasswordRequest, verifyEmailRequest } from '@/api-requests/auth';
import { unsubscribeNotify } from '@/api-requests/me';
import type { Credentials } from '@/lib/types';

export const useLogin = () =>
  useMutation({
    mutationFn: ({ mode, body }: { mode: 'login' | 'register'; body: Credentials }) => loginRequest(mode, body),
  });

export const useForgotPassword = () => useMutation({ mutationFn: forgotPasswordRequest });

export const useResetPassword = () => useMutation({ mutationFn: resetPasswordRequest });

export const useVerifyEmail = () => useMutation({ mutationFn: verifyEmailRequest });

export const useUnsubscribe = () => useMutation({ mutationFn: unsubscribeNotify });
