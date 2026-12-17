import { useMutation } from '@tanstack/react-query';
import { trackRead } from '@/api-requests/me';

export const useTrackRead = () => useMutation({ mutationFn: trackRead });
