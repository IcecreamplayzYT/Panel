import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import I18NextHttpBackend, { HttpBackendOptions } from 'i18next-http-backend';
import { applyDocumentDirection, readInitialLocale } from '@/lib/rtl';

const hash = module.hot ? Date.now().toString(16) : process.env.WEBPACK_BUILD_HASH;
const initialLng = readInitialLocale();

applyDocumentDirection(initialLng);

i18n.use(I18NextHttpBackend)
    .use(initReactI18next)
    .init({
        debug: process.env.DEBUG === 'true',
        lng: initialLng,
        fallbackLng: 'en',
        ns: ['ui', 'strings'],
        defaultNS: 'ui',
        fallbackNS: 'strings',
        keySeparator: '.',
        backend: {
            loadPath: '/locales/locale.json?locale={{lng}}&namespace={{ns}}',
            queryStringParams: hash ? { hash } : undefined,
            parse: (data: string, languages?: string | string[], namespaces?: string | string[]) => {
                const parsed = JSON.parse(data);
                const lng = Array.isArray(languages) ? languages[0] : languages;
                const ns = Array.isArray(namespaces) ? namespaces[0] : namespaces;
                if (lng && ns && parsed && typeof parsed[lng]?.[ns] === 'object') {
                    return parsed[lng][ns];
                }
                return parsed;
            },
        } as HttpBackendOptions,
        interpolation: {
            escapeValue: false,
        },
        react: {
            useSuspense: false,
        },
    });

export default i18n;
