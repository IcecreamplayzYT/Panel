import http from '@/api/http';
import { AdminEgg, AdminEggVariable, AdminNest } from '@/api/admin/types';

export interface NestPayload {
    name: string;
    description?: string | null;
}

export interface EggDetailResponse {
    data: AdminEgg;
    images: string[];
    copy_from_options: AdminEgg[];
    rely_on_script: AdminEgg[];
}

export interface EggPayload {
    nest_id?: number;
    name: string;
    description?: string | null;
    docker_images: string;
    force_outgoing_ip?: boolean;
    file_denylist?: string[];
    features?: string[];
    startup: string;
    config_from?: number | null;
    config_stop?: string | null;
    config_startup?: string | null;
    config_logs?: string | null;
    config_files?: string | null;
}

export interface EggVariablePayload {
    name: string;
    description?: string;
    env_variable: string;
    default_value?: string;
    options?: Array<'user_viewable' | 'user_editable'>;
    rules: string;
}

export interface EggScriptPayload {
    copy_script_from?: number | null;
    script_container: string;
    script_entry: string;
    script_install?: string | null;
}

export const getNests = async (includeEggs = false): Promise<AdminNest[]> => {
    const { data } = await http.get<{ data: AdminNest[] }>('/admin/api/nests', {
        params: includeEggs ? { include_eggs: 1 } : undefined,
    });
    return data.data || [];
};

export const getNest = async (id: number): Promise<AdminNest> => {
    const { data } = await http.get<{ data: AdminNest }>(`/admin/api/nests/${id}`);
    return data.data;
};

export const createNest = async (payload: NestPayload): Promise<AdminNest> => {
    const { data } = await http.post<{ data: AdminNest }>('/admin/api/nests', payload);
    return data.data;
};

export const updateNest = async (id: number, payload: NestPayload): Promise<AdminNest> => {
    const { data } = await http.patch<{ data: AdminNest }>(`/admin/api/nests/${id}`, payload);
    return data.data;
};

export const deleteNest = async (id: number): Promise<void> => {
    await http.delete(`/admin/api/nests/${id}`);
};

export const importEgg = async (nestId: number, file: File): Promise<AdminEgg> => {
    const form = new FormData();
    form.append('import_to_nest', String(nestId));
    form.append('import_file', file);
    const { data } = await http.post<{ data: AdminEgg }>('/admin/api/nests/import', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
};

export const getEggs = async (nestId?: number): Promise<AdminEgg[]> => {
    const { data } = await http.get<{ data: AdminEgg[] }>('/admin/api/eggs', {
        params: nestId ? { nest_id: nestId } : undefined,
    });
    return data.data || [];
};

export const getEgg = async (id: number): Promise<EggDetailResponse> => {
    const { data } = await http.get<EggDetailResponse>(`/admin/api/eggs/${id}`);
    return data;
};

export const createEgg = async (payload: EggPayload): Promise<AdminEgg> => {
    const { data } = await http.post<{ data: AdminEgg }>('/admin/api/eggs', payload);
    return data.data;
};

export const updateEgg = async (id: number, payload: EggPayload): Promise<AdminEgg> => {
    const { data } = await http.patch<{ data: AdminEgg }>(`/admin/api/eggs/${id}`, payload);
    return data.data;
};

export const deleteEgg = async (id: number): Promise<void> => {
    await http.delete(`/admin/api/eggs/${id}`);
};

export const createEggVariable = async (eggId: number, payload: EggVariablePayload): Promise<AdminEggVariable> => {
    const { data } = await http.post<{ data: AdminEggVariable }>(`/admin/api/eggs/${eggId}/variables`, payload);
    return data.data;
};

export const updateEggVariable = async (
    eggId: number,
    variableId: number,
    payload: EggVariablePayload
): Promise<AdminEggVariable> => {
    const { data } = await http.patch<{ data: AdminEggVariable }>(
        `/admin/api/eggs/${eggId}/variables/${variableId}`,
        payload
    );
    return data.data;
};

export const deleteEggVariable = async (eggId: number, variableId: number): Promise<void> => {
    await http.delete(`/admin/api/eggs/${eggId}/variables/${variableId}`);
};

export const updateEggScripts = async (eggId: number, payload: EggScriptPayload): Promise<AdminEgg> => {
    const { data } = await http.patch<{ data: AdminEgg }>(`/admin/api/eggs/${eggId}/scripts`, payload);
    return data.data;
};
