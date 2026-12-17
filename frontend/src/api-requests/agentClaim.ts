import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';

export type ClaimContext = {
  email: string;
  scopes: { id: string; description: string }[];
};

export const fetchClaimContext = async (userCode: string) =>
  (await http.post<ClaimContext>(API_ROUTES.agent.claimContext, { user_code: userCode })).data;

export const completeClaim = async (userCode: string, approvedScopes: string[]) =>
  (
    await http.post<{ approved: boolean }>(API_ROUTES.agent.claimComplete, {
      user_code: userCode,
      approve: approvedScopes.length > 0,
      approved_scopes: approvedScopes,
    })
  ).data.approved;
