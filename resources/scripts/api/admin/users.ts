import http, { PaginatedResult } from '@/api/http';
import { AdminRawPaginatedResponse, AdminUser, toPaginatedResult } from '@/api/admin/types';

export interface GetUsersParams {
    search?: string;
    root_admin?: string | number | boolean;
    sort?: string;
    page?: number;
    per_page?: number;
}

export interface UsersListResponse extends PaginatedResult<AdminUser> {
    languages: Record<string, string>;
}

export interface CreateUserPayload {
    email: string;
    username: string;
    name_first: string;
    name_last: string;
    password?: string;
    language: string;
    root_admin: boolean | number;
    external_id?: string | null;
}

export type UpdateUserPayload = CreateUserPayload;

export const getUsers = async (params: GetUsersParams = {}): Promise<UsersListResponse> => {
    const query: Record<string, any> = {};
    if (params.search) query['filter[search]'] = params.search;
    if (params.root_admin !== undefined && params.root_admin !== '') query['filter[root_admin]'] = params.root_admin;
    if (params.sort) query.sort = params.sort;
    if (params.page) query.page = params.page;
    if (params.per_page) query.per_page = params.per_page;

    const { data } = await http.get<AdminRawPaginatedResponse<AdminUser> & { languages: Record<string, string> }>(
        '/admin/api/users',
        { params: query }
    );

    return {
        ...toPaginatedResult(data),
        languages: data.languages || {},
    };
};

export const getUser = async (id: number): Promise<{ data: AdminUser; languages: Record<string, string> }> => {
    const { data } = await http.get<{ data: AdminUser; languages: Record<string, string> }>(`/admin/api/users/${id}`);
    return data;
};

export const createUser = async (payload: CreateUserPayload): Promise<AdminUser> => {
    const { data } = await http.post<{ data: AdminUser }>('/admin/api/users', payload);
    return data.data;
};

export const updateUser = async (id: number, payload: UpdateUserPayload): Promise<AdminUser> => {
    const { data } = await http.patch<{ data: AdminUser }>(`/admin/api/users/${id}`, payload);
    return data.data;
};

export const deleteUser = async (id: number): Promise<void> => {
    await http.delete(`/admin/api/users/${id}`);
};
