import { INTERVIEW } from '~/config/constants';

export const freeMockOpen = (now = Date.now()) => now < INTERVIEW.freeMockUntil.getTime();
