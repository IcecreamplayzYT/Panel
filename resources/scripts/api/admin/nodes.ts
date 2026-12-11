import http, { PaginatedResult } from '@/api/http';
import {
    AdminAllocation,
    AdminNode,
    AdminNodeStats,
    AdminNodeSystemInfo,
    AdminRawPaginatedResponse,
    AdminServer,
    toPaginatedResult,
} from '@/api/admin/types';

export interface GetNodesParams {
    search?: string;
    location_id?: number | string;
    sort?: string;
    page?: number;
    per_page?: number;
}

export interface NodePayload {
    name: string;
    description?: string | null;
    location_id: number;
    public?: boolean | number;
    fqdn: string;
    scheme: 'http' | 'https';
    behind_proxy?: boolean | number;
    maintenance_mode?: boolean | number;
    memory: number;
    memory_overallocate: number;
    disk: number;
    disk_overallocate: number;
    daemon_base?: string;
    daemon_sftp: number;
    daemon_listen: number;
    upload_size?: number;
    reset_secret?: boolean;
}

export const getNodes = async (params: GetNodesParams = {}): Promise<PaginatedResult<AdminNode>> => {
    const query: Record<string, any> = {};
    if (params.search) query['filter[search]'] = params.search;
    if (params.location_id) query['filter[location_id]'] = params.location_id;
    if (params.sort) query.sort = params.sort;
    if (params.page) query.page = params.page;
    if (params.per_page) query.per_page = params.per_page;

    const { data } = await http.get<AdminRawPaginatedResponse<AdminNode>>('/admin/api/nodes', { params: query });
    return toPaginatedResult(data);
};

export const getNode = async (id: number): Promise<{ data: AdminNode; stats: AdminNodeStats }> => {
    const { data } = await http.get<{ data: AdminNode; stats: AdminNodeStats }>(`/admin/api/nodes/${id}`);
    return data;
};

export const createNode = async (payload: NodePayload): Promise<AdminNode> => {
    const { data } = await http.post<{ data: AdminNode }>('/admin/api/nodes', payload);
    return data.data;
};

export const updateNode = async (
    id: number,
    payload: NodePayload
): Promise<{ data: AdminNode; daemon_synced: boolean; warning?: string }> => {
    const { data } = await http.patch<{ data: AdminNode; daemon_synced: boolean; warning?: string }>(
        `/admin/api/nodes/${id}`,
        payload
    );
    return data;
};

export const deleteNode = async (id: number): Promise<void> => {
    await http.delete(`/admin/api/nodes/${id}`);
};

export const getNodeSystemInfo = async (id: number): Promise<AdminNodeSystemInfo> => {
    const { data } = await http.get<AdminNodeSystemInfo>(`/admin/api/nodes/${id}/system-info`);
    return data;
};

export const getNodeConfiguration = async (
    id: number
): Promise<{ configuration: Record<string, any>; yaml: string }> => {
    const { data } = await http.get<{ configuration: Record<string, any>; yaml: string }>(
        `/admin/api/nodes/${id}/configuration`
    );
    return data;
};

export const generateNodeDeployToken = async (id: number): Promise<{ node: number; token: string }> => {
    const { data } = await http.post<{ node: number; token: string }>(`/admin/api/nodes/${id}/token`);
    return data;
};

export const getNodeServers = async (
    id: number,
    params?: { page?: number; per_page?: number }
): Promise<PaginatedResult<AdminServer>> => {
    const { data } = await http.get<AdminRawPaginatedResponse<AdminServer>>(`/admin/api/nodes/${id}/servers`, {
        params,
    });
    return toPaginatedResult(data);
};

export const getNodeAllocations = async (
    id: number,
    params?: { ip?: string; unassigned?: boolean; search?: string; page?: number; per_page?: number }
): Promise<PaginatedResult<AdminAllocation> & { ips: string[] }> => {
    const query: Record<string, any> = {};
    if (params?.ip) query['filter[ip]'] = params.ip;
    if (params?.unassigned) query['filter[unassigned]'] = 1;
    if (params?.search) query['filter[search]'] = params.search;
    if (params?.page) query.page = params.page;
    if (params?.per_page) query.per_page = params.per_page;

    const { data } = await http.get<AdminRawPaginatedResponse<AdminAllocation> & { ips: string[] }>(
        `/admin/api/nodes/${id}/allocations`,
        { params: query }
    );
    return {
        ...toPaginatedResult(data),
        ips: data.ips || [],
    };
};

export const createNodeAllocations = async (
    id: number,
    payload: { allocation_ip: string; allocation_alias?: string | null; allocation_ports: string[] }
): Promise<void> => {
    await http.post(`/admin/api/nodes/${id}/allocations`, payload);
};

export const setNodeAllocationAlias = async (
    nodeId: number,
    allocationId: number,
    alias: string | null
): Promise<AdminAllocation> => {
    const { data } = await http.post<{ data: AdminAllocation }>(`/admin/api/nodes/${nodeId}/allocations/alias`, {
        allocation_id: allocationId,
        alias: alias || '',
    });
    return data.data;
};

export const removeNodeAllocations = async (
    nodeId: number,
    payload: { ip?: string; allocations?: number[] }
): Promise<void> => {
    await http.post(`/admin/api/nodes/${nodeId}/allocations/remove`, payload);
};

export const deleteNodeAllocation = async (nodeId: number, allocationId: number): Promise<void> => {
    await http.delete(`/admin/api/nodes/${nodeId}/allocations/${allocationId}`);
};
