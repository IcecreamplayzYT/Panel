import { action, Action } from 'easy-peasy';

export interface LanguageOption {
    code: string;
    name: string;
    rtl: boolean;
}

export interface SiteSettings {
    name: string;
    locale: string;
    rtl?: boolean;
    languages?: LanguageOption[];
    recaptcha: {
        enabled: boolean;
        siteKey: string;
    };
}

export interface SettingsStore {
    data?: SiteSettings;
    setSettings: Action<SettingsStore, SiteSettings>;
    updateLocale: Action<SettingsStore, { locale: string; rtl: boolean }>;
}

const settings: SettingsStore = {
    data: undefined,

    setSettings: action((state, payload) => {
        state.data = payload;
    }),

    updateLocale: action((state, payload) => {
        if (state.data) {
            state.data = {
                ...state.data,
                locale: payload.locale,
                rtl: payload.rtl,
            };
        }
    }),
};

export default settings;
