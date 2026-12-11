import http from '@/api/http';
import { AdminLocation, AdminMount, AdminNest } from '@/api/admin/types';

export interface MountPayload {
    name: string;
    description?: string | null;
    source: string;
    target: string;
    read_only?: boolean;
    user_mountable?: boolean;
}

export interface MountDetailResponse {
    data: AdminMount;
    nests: AdminNest[];
    locations: AdminLocation[];
}

export const getMounts = async (): Promise<AdminMount[]> => {
    const { data } = await http.get<{ data: AdminMount[] }>('/admin/api/mounts');
    return data.data || [];
};

export const getMount = async (id: number): Promise<MountDetailResponse> => {
    const { data } = await http.get<MountDetailResponse>(`/admin/api/mounts/${id}`);
    return data;
};

export const createMount = async (payload: MountPayload): Promise<AdminMount> => {
    const { data } = await http.post<{ data: AdminMount }>('/admin/api/mounts', payload);
    return data.data;
};

export const updateMount = async (id: number, payload: MountPayload): Promise<AdminMount> => {
    const { data } = await http.patch<{ data: AdminMount }>(`/admin/api/mounts/${id}`, payload);
    return data.data;
};

export const deleteMount = async (id: number): Promise<void> => {
    await http.delete(`/admin/api/mounts/${id}`);
};

export const addMountEggs = async (id: number, eggs: number[]): Promise<AdminMount> => {
    const { data } = await http.post<{ data: AdminMount }>(`/admin/api/mounts/${id}/eggs`, { eggs });
    return data.data;
};

export const removeMountEgg = async (id: number, eggId: number): Promise<AdminMount> => {
    const { data } = await http.delete<{ data: AdminMount }>(`/admin/api/mounts/${id}/eggs/${eggId}`);
    return data.data;
};

export const addMountNodes = async (id: number, nodes: number[]): Promise<AdminMount> => {
    const { data } = await http.post<{ data: AdminMount }>(`/admin/api/mounts/${id}/nodes`, { nodes });
    return data.data;
};

export const removeMountNode = async (id: number, nodeId: number): Promise<AdminMount> => {
    const { data } = await http.delete<{ data: AdminMount }>(`/admin/api/mounts/${id}/nodes/${nodeId}`);
    return data.data;
};
