import http from '@/api/http';
import {
    AdvancedSettingsData,
    AdvancedSettingsResponse,
    GeneralSettingsData,
    GeneralSettingsResponse,
    MailSettingsData,
    MailSettingsResponse,
} from '@/api/admin/types';

export const getGeneralSettings = async (): Promise<GeneralSettingsResponse> => {
    const { data } = await http.get<GeneralSettingsResponse>('/admin/api/settings');
    return data;
};

export const updateGeneralSettings = async (
    payload: GeneralSettingsData
): Promise<{ settings: GeneralSettingsData }> => {
    const { data } = await http.patch<{ settings: GeneralSettingsData }>('/admin/api/settings', payload);
    return data;
};

export const getMailSettings = async (): Promise<MailSettingsResponse> => {
    const { data } = await http.get<MailSettingsResponse>('/admin/api/settings/mail');
    return data;
};

export const updateMailSettings = async (
    payload: MailSettingsData
): Promise<{ updated: boolean; settings: MailSettingsData }> => {
    const { data } = await http.patch<{ updated: boolean; settings: MailSettingsData }>(
        '/admin/api/settings/mail',
        payload
    );
    return data;
};

export const sendTestMail = async (): Promise<{ sent: boolean; recipient: string }> => {
    const { data } = await http.post<{ sent: boolean; recipient: string }>('/admin/api/settings/mail/test');
    return data;
};

export const getAdvancedSettings = async (): Promise<AdvancedSettingsResponse> => {
    const { data } = await http.get<AdvancedSettingsResponse>('/admin/api/settings/advanced');
    return data;
};

export const updateAdvancedSettings = async (
    payload: AdvancedSettingsData
): Promise<{ settings: AdvancedSettingsData }> => {
    const { data } = await http.patch<{ settings: AdvancedSettingsData }>('/admin/api/settings/advanced', payload);
    return data;
};
