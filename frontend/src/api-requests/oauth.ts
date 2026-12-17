import { API_ROUTES } from '@/config/constants';
import { http } from '@/lib/http';

export type ConsentContext = {
  client: { name: string; redirectHost: string };
  scopes: { id: string; description: string }[];
  user: { name: string; email: string };
};

export type AuthorizeParams = Record<string, string>;

export const fetchConsentContext = async (params: AuthorizeParams) =>
  (await http.get<ConsentContext>(API_ROUTES.oauth.context, { params })).data;

export const submitConsent = async (params: AuthorizeParams, approvedScopes: string[]) =>
  (
    await http.post<{ redirect: string }>(API_ROUTES.oauth.decision, {
      ...params,
      approve: approvedScopes.length > 0,
      approved_scopes: approvedScopes,
    })
  ).data.redirect;
