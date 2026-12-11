import http, { PaginatedResult } from '@/api/http';
import {
    AdminAllocation,
    AdminDatabaseHost,
    AdminDatabaseRecord,
    AdminMount,
    AdminNest,
    AdminRawPaginatedResponse,
    AdminServer,
    toPaginatedResult,
} from '@/api/admin/types';

export interface GetServersParams {
    search?: string;
    owner_id?: number | string;
    node_id?: number | string;
    sort?: string;
    page?: number;
    per_page?: number;
}

export interface ServerDetailResponse {
    data: AdminServer;
    environment: Record<string, any>;
    unassigned_allocations: AdminAllocation[];
    available_mounts: AdminMount[];
    database_hosts: AdminDatabaseHost[];
    nests: AdminNest[];
}

export const getAdminServers = async (params: GetServersParams = {}): Promise<PaginatedResult<AdminServer>> => {
    const query: Record<string, any> = {};
    if (params.search) query['filter[search]'] = params.search;
    if (params.owner_id) query['filter[owner_id]'] = params.owner_id;
    if (params.node_id) query['filter[node_id]'] = params.node_id;
    if (params.sort) query.sort = params.sort;
    if (params.page) query.page = params.page;
    if (params.per_page) query.per_page = params.per_page;

    const { data } = await http.get<AdminRawPaginatedResponse<AdminServer>>('/admin/api/servers', { params: query });
    return toPaginatedResult(data);
};

export const getAdminServer = async (id: number): Promise<ServerDetailResponse> => {
    const { data } = await http.get<ServerDetailResponse>(`/admin/api/servers/${id}`);
    return data;
};

export const createAdminServer = async (payload: Record<string, any>): Promise<AdminServer> => {
    const { data } = await http.post<{ data: AdminServer }>('/admin/api/servers', payload);
    return data.data;
};

export const deleteAdminServer = async (id: number, forceDelete = false): Promise<void> => {
    await http.delete(`/admin/api/servers/${id}`, {
        params: forceDelete ? { force_delete: 1 } : undefined,
        data: forceDelete ? { force_delete: true } : undefined,
    });
};

export const updateAdminServerDetails = async (
    id: number,
    payload: { name: string; owner_id: number; external_id?: string | null; description?: string | null }
): Promise<AdminServer> => {
    const { data } = await http.patch<{ data: AdminServer }>(`/admin/api/servers/${id}/details`, payload);
    return data.data;
};

export const updateAdminServerBuild = async (id: number, payload: Record<string, any>): Promise<AdminServer> => {
    const { data } = await http.post<{ data: AdminServer }>(`/admin/api/servers/${id}/build`, payload);
    return data.data;
};

export const updateAdminServerStartup = async (
    id: number,
    payload: Record<string, any>
): Promise<{ data: AdminServer; environment: Record<string, any> }> => {
    const { data } = await http.post<{ data: AdminServer; environment: Record<string, any> }>(
        `/admin/api/servers/${id}/startup`,
        payload
    );
    return data;
};

export const createAdminServerDatabase = async (
    serverId: number,
    payload: { database: string; remote: string; database_host_id: number; max_connections?: number | null }
): Promise<AdminDatabaseRecord> => {
    const { data } = await http.post<{ data: AdminDatabaseRecord }>(
        `/admin/api/servers/${serverId}/databases`,
        payload
    );
    return data.data;
};

export const resetAdminServerDatabasePassword = async (
    serverId: number,
    databaseId: number
): Promise<AdminDatabaseRecord> => {
    const { data } = await http.patch<{ data: AdminDatabaseRecord }>(`/admin/api/servers/${serverId}/databases`, {
        database_id: databaseId,
    });
    return data.data;
};

export const deleteAdminServerDatabase = async (serverId: number, databaseId: number): Promise<void> => {
    await http.delete(`/admin/api/servers/${serverId}/databases/${databaseId}`);
};

export const addAdminServerMount = async (serverId: number, mountId: number): Promise<AdminServer> => {
    const { data } = await http.post<{ data: AdminServer }>(`/admin/api/servers/${serverId}/mounts`, {
        mount_id: mountId,
    });
    return data.data;
};

export const deleteAdminServerMount = async (serverId: number, mountId: number): Promise<void> => {
    await http.delete(`/admin/api/servers/${serverId}/mounts/${mountId}`);
};

export const manageAdminServer = async (
    serverId: number,
    action: 'toggle' | 'suspension' | 'reinstall' | 'transfer',
    payload?: Record<string, any>
): Promise<{ data: AdminServer; transfer?: any }> => {
    const { data } = await http.post<{ data: AdminServer; transfer?: any }>(
        `/admin/api/servers/${serverId}/manage/${action}`,
        payload
    );
    return data;
};
