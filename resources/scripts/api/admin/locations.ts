import http from '@/api/http';
import { AdminLocation } from '@/api/admin/types';

export interface LocationPayload {
    short: string;
    long?: string | null;
}

export const getLocations = async (): Promise<AdminLocation[]> => {
    const { data } = await http.get<{ data: AdminLocation[] }>('/admin/api/locations');
    return data.data || [];
};

export const getLocation = async (id: number): Promise<AdminLocation> => {
    const { data } = await http.get<{ data: AdminLocation }>(`/admin/api/locations/${id}`);
    return data.data;
};

export const createLocation = async (payload: LocationPayload): Promise<AdminLocation> => {
    const { data } = await http.post<{ data: AdminLocation }>('/admin/api/locations', payload);
    return data.data;
};

export const updateLocation = async (id: number, payload: LocationPayload): Promise<AdminLocation> => {
    const { data } = await http.patch<{ data: AdminLocation }>(`/admin/api/locations/${id}`, payload);
    return data.data;
};

export const deleteLocation = async (id: number): Promise<void> => {
    await http.delete(`/admin/api/locations/${id}`);
};
