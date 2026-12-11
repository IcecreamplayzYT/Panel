import i18n from '@/i18n';
import http from '@/api/http';
import { store } from '@/state';
import { LanguageOption } from '@/state/settings';

export const RTL_LOCALES = ['ar', 'ur', 'fa', 'he'] as const;

export const FALLBACK_LANGUAGES: LanguageOption[] = [
    { code: 'en', name: 'English', rtl: false },
    { code: 'es', name: 'Español', rtl: false },
    { code: 'fr', name: 'Français', rtl: false },
    { code: 'de', name: 'Deutsch', rtl: false },
    { code: 'pt', name: 'Português', rtl: false },
    { code: 'it', name: 'Italiano', rtl: false },
    { code: 'nl', name: 'Nederlands', rtl: false },
    { code: 'pl', name: 'Polski', rtl: false },
    { code: 'ru', name: 'Русский', rtl: false },
    { code: 'tr', name: 'Türkçe', rtl: false },
    { code: 'id', name: 'Bahasa Indonesia', rtl: false },
    { code: 'zh', name: '中文', rtl: false },
    { code: 'hi', name: 'हिन्दी', rtl: false },
    { code: 'ar', name: 'العربية', rtl: true },
    { code: 'bn', name: 'বাংলা', rtl: false },
    { code: 'ur', name: 'اردو', rtl: true },
    { code: 'ja', name: '日本語', rtl: false },
    { code: 'ko', name: '한국어', rtl: false },
    { code: 'vi', name: 'Tiếng Việt', rtl: false },
    { code: 'fa', name: 'فارسی', rtl: true },
    { code: 'he', name: 'עברית', rtl: true },
];

export function isRtlLocale(lng?: string | null): boolean {
    if (!lng) return false;
    const base = lng.toLowerCase().split(/[-_]/)[0];
    return (RTL_LOCALES as readonly string[]).includes(base);
}

export function applyDocumentDirection(lng: string): void {
    if (typeof document === 'undefined') return;
    const rtl = isRtlLocale(lng);
    document.documentElement.lang = lng;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
}

export function readInitialLocale(): string {
    if (typeof window === 'undefined') return 'en';
    const win = window as unknown as {
        PterodactylUser?: { language?: string };
        SiteConfiguration?: { locale?: string };
    };
    let stored: string | null = null;
    try {
        stored = window.localStorage.getItem('nd_locale');
    } catch {
        stored = null;
    }
    if (win.PterodactylUser) {
        return win.PterodactylUser.language || 'en';
    }
    return stored || 'en';
}

export async function changePanelLanguage(lng: string): Promise<void> {
    const rtl = isRtlLocale(lng);

    await i18n.changeLanguage(lng);
    applyDocumentDirection(lng);

    try {
        window.localStorage.setItem('nd_locale', lng);
    } catch {
        // ignore storage restrictions
    }

    if (typeof document !== 'undefined') {
        document.cookie = `nd_locale=${encodeURIComponent(lng)}; path=/; max-age=31536000; SameSite=Lax`;
    }

    const state = store.getState();
    if (state.settings.data) {
        store.getActions().settings.updateLocale({ locale: lng, rtl });
    }
    if (state.user.data) {
        store.getActions().user.updateUserData({ language: lng });
    }

    if (state.user.data?.uuid) {
        await http.put('/api/client/account/language', { language: lng });
    }
}
