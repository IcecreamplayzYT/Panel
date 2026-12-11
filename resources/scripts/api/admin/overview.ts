import http from '@/api/http';
import { AdminOverviewResponse } from '@/api/admin/types';

export const getAdminOverview = async (): Promise<AdminOverviewResponse> => {
    const { data } = await http.get<AdminOverviewResponse>('/admin/api/overview');
    return data;
};
