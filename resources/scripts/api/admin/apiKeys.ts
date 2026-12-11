import http from '@/api/http';
import { AdminApiKey, AdminApiKeysResponse } from '@/api/admin/types';

export type CreateApiKeyPayload = {
    memo: string;
} & Record<string, string | number>;

export const getAdminApiKeys = async (): Promise<AdminApiKeysResponse> => {
    const { data } = await http.get<AdminApiKeysResponse>('/admin/api/api-keys');
    return data;
};

export const createAdminApiKey = async (
    payload: CreateApiKeyPayload
): Promise<{ data: AdminApiKey; secret_token: string }> => {
    const { data } = await http.post<{ data: AdminApiKey; secret_token: string }>('/admin/api/api-keys', payload);
    return data;
};

export const deleteAdminApiKey = async (identifier: string): Promise<void> => {
    await http.delete(`/admin/api/api-keys/${encodeURIComponent(identifier)}`);
};
