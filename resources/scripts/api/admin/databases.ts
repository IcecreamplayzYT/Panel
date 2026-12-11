import http, { getPaginationSet, PaginatedResult } from '@/api/http';
import { AdminDatabaseHost, AdminDatabaseRecord, AdminLocation, AdminRawPaginatedResponse } from '@/api/admin/types';

export interface DatabaseHostListResponse {
    data: AdminDatabaseHost[];
    locations: AdminLocation[];
}

export interface DatabaseHostDetailResponse {
    data: AdminDatabaseHost;
    databases: PaginatedResult<AdminDatabaseRecord>;
    locations: AdminLocation[];
}

export interface DatabaseHostPayload {
    name: string;
    host: string;
    port: number;
    username: string;
    password?: string | null;
    max_databases?: number | null;
    node_id?: number | null;
}

export const getDatabaseHosts = async (): Promise<DatabaseHostListResponse> => {
    const { data } = await http.get<DatabaseHostListResponse>('/admin/api/databases');
    return data;
};

export const getDatabaseHost = async (
    id: number,
    params?: { page?: number; per_page?: number }
): Promise<DatabaseHostDetailResponse> => {
    const { data } = await http.get<{
        data: AdminDatabaseHost;
        databases: AdminRawPaginatedResponse<AdminDatabaseRecord>;
        locations: AdminLocation[];
    }>(`/admin/api/databases/${id}`, { params });

    return {
        data: data.data,
        locations: data.locations || [],
        databases: {
            items: data.databases?.data || [],
            pagination: getPaginationSet(data.databases.meta.pagination),
        },
    };
};

export const createDatabaseHost = async (payload: DatabaseHostPayload): Promise<AdminDatabaseHost> => {
    const { data } = await http.post<{ data: AdminDatabaseHost }>('/admin/api/databases', payload);
    return data.data;
};

export const updateDatabaseHost = async (id: number, payload: DatabaseHostPayload): Promise<AdminDatabaseHost> => {
    const { data } = await http.patch<{ data: AdminDatabaseHost }>(`/admin/api/databases/${id}`, payload);
    return data.data;
};

export const deleteDatabaseHost = async (id: number): Promise<void> => {
    await http.delete(`/admin/api/databases/${id}`);
};
