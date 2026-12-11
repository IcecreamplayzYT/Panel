import React, { useEffect, useMemo, useState } from 'react';
import { Route, Switch, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { TabTransition } from '@/components/elements/motion';
import {
    AdvancedSettingsData,
    GeneralSettingsData,
    getAdvancedSettings,
    getGeneralSettings,
    getMailSettings,
    MailSettingsData,
    sendTestMail,
    updateAdvancedSettings,
    updateGeneralSettings,
    updateMailSettings,
} from '@/api/admin';
import {
    AdminAlert,
    AdminButton,
    AdminCheckbox,
    AdminField,
    AdminInput,
    AdminPageHeader,
    AdminPanel,
    AdminSelect,
    extractApiErrors,
    useDocumentTitle,
} from '@/components/admin/AdminElements';
import LanguageSwitcher from '@/components/elements/LanguageSwitcher';

const GeneralSettingsTab: React.FC = () => {
    const { t } = useTranslation('ui');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [languages, setLanguages] = useState<Record<string, string>>({ en: 'English' });
    const [form, setForm] = useState<GeneralSettingsData>({
        'app:name': '',
        'pterodactyl:auth:2fa_required': 0,
        'app:locale': 'en',
    });
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [success, setSuccess] = useState<string | null>(null);
    const [langSaved, setLangSaved] = useState(false);

    useEffect(() => {
        getGeneralSettings()
            .then((res) => {
                setForm(res.settings);
                setLanguages(res.languages || { en: 'English' });
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    }, []);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setFieldErrors({});
        setSuccess(null);
        try {
            const res = await updateGeneralSettings(form);
            setForm(res.settings);
            setSuccess(t('common.success', 'Success'));
        } catch (err) {
            const parsed = extractApiErrors(err);
            setError(parsed.message);
            setFieldErrors(parsed.fields);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <AdminPanel>{t('common.loading', 'Loading...')}</AdminPanel>;
    }

    return (
        <>
            <form onSubmit={onSubmit} className={'space-y-4'}>
                {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}
                {success && <AdminAlert type={'success'} message={success} onDismiss={() => setSuccess(null)} />}

                <AdminPanel
                    title={t('admin.settings.tab_general', 'General')}
                    description={t(
                        'admin.settings.subtitle',
                        'Configure global Panel behavior, SMTP mail, and security.'
                    )}
                    footer={
                        <>
                            <span className={'text-sm text-[#888888]'}></span>
                            <AdminButton type={'submit'} loading={saving}>
                                {t('common.save_changes', 'Save Changes')}
                            </AdminButton>
                        </>
                    }
                >
                    <div className={'grid grid-cols-1 md:grid-cols-2 gap-5'}>
                        <AdminField
                            label={t('admin.settings.company_name', 'Company Name')}
                            htmlFor={'app:name'}
                            required
                            error={fieldErrors['app:name']}
                        >
                            <AdminInput
                                id={'app:name'}
                                value={form['app:name']}
                                hasError={!!fieldErrors['app:name']}
                                onChange={(e) => setForm({ ...form, 'app:name': e.target.value })}
                                required
                            />
                        </AdminField>

                        <AdminField
                            label={t('admin.settings.default_language', 'Default Language')}
                            htmlFor={'app:locale'}
                            required
                            error={fieldErrors['app:locale']}
                        >
                            <AdminSelect
                                id={'app:locale'}
                                value={form['app:locale']}
                                hasError={!!fieldErrors['app:locale']}
                                onChange={(e) => setForm({ ...form, 'app:locale': e.target.value })}
                            >
                                {Object.entries(languages).map(([code, label]) => (
                                    <option key={code} value={code}>
                                        {label}
                                    </option>
                                ))}
                            </AdminSelect>
                        </AdminField>

                        <AdminField
                            label={t('admin.settings.require_2fa', 'Require 2-Factor Authentication')}
                            htmlFor={'pterodactyl:auth:2fa_required'}
                            error={fieldErrors['pterodactyl:auth:2fa_required']}
                            className={'md:col-span-2'}
                        >
                            <AdminSelect
                                id={'pterodactyl:auth:2fa_required'}
                                value={String(form['pterodactyl:auth:2fa_required'])}
                                onChange={(e) =>
                                    setForm({ ...form, 'pterodactyl:auth:2fa_required': Number(e.target.value) })
                                }
                            >
                                <option value={'0'}>{t('admin.settings.require_2fa_none', 'Not Required')}</option>
                                <option value={'1'}>{t('admin.settings.require_2fa_admin', 'Admins Only')}</option>
                                <option value={'2'}>{t('admin.settings.require_2fa_all', 'All Users')}</option>
                            </AdminSelect>
                        </AdminField>
                    </div>
                </AdminPanel>
            </form>

            <AdminPanel
                title={t('account.language_title')}
                description={t('account.language_subtitle')}
                className={'mt-4'}
            >
                <div className={'space-y-4 max-w-md'}>
                    {langSaved && (
                        <AdminAlert
                            type={'success'}
                            message={t('account.language_saved')}
                            onDismiss={() => setLangSaved(false)}
                        />
                    )}
                    <AdminField label={t('account.language_label')}>
                        <LanguageSwitcher fullWidth onChanged={() => setLangSaved(true)} />
                    </AdminField>
                </div>
            </AdminPanel>
        </>
    );
};

const MailSettingsTab: React.FC = () => {
    const { t } = useTranslation('ui');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [testing, setTesting] = useState(false);
    const [disabled, setDisabled] = useState(false);
    const [driver, setDriver] = useState('smtp');
    const [hasPassword, setHasPassword] = useState(false);
    const [form, setForm] = useState<MailSettingsData>({
        'mail:mailers:smtp:host': '',
        'mail:mailers:smtp:port': 587,
        'mail:mailers:smtp:encryption': 'tls',
        'mail:mailers:smtp:username': '',
        'mail:mailers:smtp:password': '',
        'mail:from:address': '',
        'mail:from:name': '',
    });
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        getMailSettings()
            .then((res) => {
                setDisabled(res.disabled);
                setDriver(res.driver);
                setHasPassword(res.has_password);
                setForm({
                    ...res.settings,
                    'mail:mailers:smtp:encryption': res.settings['mail:mailers:smtp:encryption'] ?? '',
                    'mail:mailers:smtp:password': '',
                });
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    }, []);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setFieldErrors({});
        setSuccess(null);
        try {
            const payload: MailSettingsData = {
                ...form,
                'mail:mailers:smtp:encryption':
                    form['mail:mailers:smtp:encryption'] === '' ? null : form['mail:mailers:smtp:encryption'],
            };
            if (!payload['mail:mailers:smtp:password']) {
                delete payload['mail:mailers:smtp:password'];
            }
            const res = await updateMailSettings(payload);
            setForm({
                ...res.settings,
                'mail:mailers:smtp:encryption': res.settings['mail:mailers:smtp:encryption'] ?? '',
                'mail:mailers:smtp:password': '',
            });
            setSuccess(t('common.success', 'Success'));
        } catch (err) {
            const parsed = extractApiErrors(err);
            setError(parsed.message);
            setFieldErrors(parsed.fields);
        } finally {
            setSaving(false);
        }
    };

    const onTestMail = async () => {
        setTesting(true);
        setError(null);
        setSuccess(null);
        try {
            const res = await sendTestMail();
            setSuccess(`${t('admin.settings.test_mail', 'Send Test Email')} -> ${res.recipient}`);
        } catch (err) {
            setError(extractApiErrors(err).message);
        } finally {
            setTesting(false);
        }
    };

    if (loading) {
        return <AdminPanel>{t('common.loading', 'Loading...')}</AdminPanel>;
    }

    return (
        <form onSubmit={onSubmit} className={'space-y-4'}>
            {disabled && (
                <AdminAlert
                    type={'warning'}
                    message={`Mail driver is currently "${driver}". SMTP configuration in the panel is disabled unless MAIL_MAILER=smtp.`}
                />
            )}
            {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}
            {success && <AdminAlert type={'success'} message={success} onDismiss={() => setSuccess(null)} />}

            <AdminPanel
                title={t('admin.settings.tab_mail', 'Mail')}
                description={t('admin.settings.subtitle', 'Configure global Panel behavior, SMTP mail, and security.')}
                footer={
                    <>
                        <AdminButton variant={'secondary'} loading={testing} onClick={onTestMail}>
                            {t('admin.settings.test_mail', 'Send Test Email')}
                        </AdminButton>
                        <AdminButton type={'submit'} loading={saving} disabled={disabled}>
                            {t('common.save_changes', 'Save Changes')}
                        </AdminButton>
                    </>
                }
            >
                <div className={'grid grid-cols-1 md:grid-cols-2 gap-5'}>
                    <AdminField
                        label={t('admin.settings.smtp_host', 'SMTP Host')}
                        htmlFor={'smtp_host'}
                        required
                        error={fieldErrors['mail:mailers:smtp:host']}
                    >
                        <AdminInput
                            id={'smtp_host'}
                            dir={'ltr'}
                            disabled={disabled}
                            value={form['mail:mailers:smtp:host']}
                            hasError={!!fieldErrors['mail:mailers:smtp:host']}
                            onChange={(e) => setForm({ ...form, 'mail:mailers:smtp:host': e.target.value })}
                        />
                    </AdminField>

                    <AdminField
                        label={t('admin.settings.smtp_port', 'SMTP Port')}
                        htmlFor={'smtp_port'}
                        required
                        error={fieldErrors['mail:mailers:smtp:port']}
                    >
                        <AdminInput
                            id={'smtp_port'}
                            dir={'ltr'}
                            type={'number'}
                            disabled={disabled}
                            value={form['mail:mailers:smtp:port']}
                            hasError={!!fieldErrors['mail:mailers:smtp:port']}
                            onChange={(e) => setForm({ ...form, 'mail:mailers:smtp:port': Number(e.target.value) })}
                        />
                    </AdminField>

                    <AdminField
                        label={t('admin.settings.smtp_encryption', 'Encryption')}
                        htmlFor={'smtp_enc'}
                        error={fieldErrors['mail:mailers:smtp:encryption']}
                    >
                        <AdminSelect
                            id={'smtp_enc'}
                            disabled={disabled}
                            value={form['mail:mailers:smtp:encryption'] ?? ''}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    'mail:mailers:smtp:encryption': (e.target.value || '') as 'tls' | 'ssl' | '',
                                })
                            }
                        >
                            <option value={'tls'}>TLS</option>
                            <option value={'ssl'}>SSL</option>
                            <option value={''}>{t('common.none', 'None')}</option>
                        </AdminSelect>
                    </AdminField>

                    <AdminField
                        label={t('admin.settings.smtp_username', 'Username')}
                        htmlFor={'smtp_user'}
                        error={fieldErrors['mail:mailers:smtp:username']}
                    >
                        <AdminInput
                            id={'smtp_user'}
                            dir={'ltr'}
                            disabled={disabled}
                            value={form['mail:mailers:smtp:username'] ?? ''}
                            onChange={(e) => setForm({ ...form, 'mail:mailers:smtp:username': e.target.value })}
                        />
                    </AdminField>

                    <AdminField
                        label={t('admin.settings.smtp_password', 'Password')}
                        htmlFor={'smtp_pass'}
                        error={fieldErrors['mail:mailers:smtp:password']}
                    >
                        <AdminInput
                            id={'smtp_pass'}
                            dir={'ltr'}
                            type={'password'}
                            disabled={disabled}
                            placeholder={hasPassword ? '••••••••' : ''}
                            value={form['mail:mailers:smtp:password'] ?? ''}
                            onChange={(e) => setForm({ ...form, 'mail:mailers:smtp:password': e.target.value })}
                        />
                    </AdminField>

                    <AdminField
                        label={t('admin.settings.mail_from', 'Mail From Address')}
                        htmlFor={'from_addr'}
                        required
                        error={fieldErrors['mail:from:address']}
                    >
                        <AdminInput
                            id={'from_addr'}
                            dir={'ltr'}
                            type={'email'}
                            disabled={disabled}
                            value={form['mail:from:address']}
                            hasError={!!fieldErrors['mail:from:address']}
                            onChange={(e) => setForm({ ...form, 'mail:from:address': e.target.value })}
                        />
                    </AdminField>

                    <AdminField
                        label={t('admin.settings.mail_from_name', 'Mail From Name')}
                        htmlFor={'from_name'}
                        error={fieldErrors['mail:from:name']}
                    >
                        <AdminInput
                            id={'from_name'}
                            disabled={disabled}
                            value={form['mail:from:name'] ?? ''}
                            onChange={(e) => setForm({ ...form, 'mail:from:name': e.target.value })}
                        />
                    </AdminField>
                </div>
            </AdminPanel>
        </form>
    );
};

const AdvancedSettingsTab: React.FC = () => {
    const { t } = useTranslation('ui');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showRecaptchaWarning, setShowRecaptchaWarning] = useState(false);
    const [form, setForm] = useState<AdvancedSettingsData>({
        'recaptcha:enabled': 'false',
        'recaptcha:secret_key': '',
        'recaptcha:website_key': '',
        'pterodactyl:guzzle:timeout': 30,
        'pterodactyl:guzzle:connect_timeout': 10,
        'pterodactyl:client_features:allocations:enabled': 'false',
        'pterodactyl:client_features:allocations:range_start': null,
        'pterodactyl:client_features:allocations:range_end': null,
    });
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        getAdvancedSettings()
            .then((res) => {
                setShowRecaptchaWarning(res.show_recaptcha_warning);
                setForm(res.settings);
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    }, []);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setFieldErrors({});
        setSuccess(null);
        try {
            const res = await updateAdvancedSettings(form);
            setForm(res.settings);
            setSuccess(t('common.success', 'Success'));
        } catch (err) {
            const parsed = extractApiErrors(err);
            setError(parsed.message);
            setFieldErrors(parsed.fields);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <AdminPanel>{t('common.loading', 'Loading...')}</AdminPanel>;
    }

    return (
        <form onSubmit={onSubmit} className={'space-y-6'}>
            {showRecaptchaWarning && (
                <AdminAlert
                    type={'warning'}
                    message={
                        'You are currently using the default shipped reCAPTCHA keys. Replace them with your own keys for production.'
                    }
                />
            )}
            {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}
            {success && <AdminAlert type={'success'} message={success} onDismiss={() => setSuccess(null)} />}

            <AdminPanel title={'reCAPTCHA'}>
                <div className={'space-y-4'}>
                    <AdminCheckbox
                        id={'recaptcha_enabled'}
                        checked={form['recaptcha:enabled'] === 'true'}
                        onChange={(checked) => setForm({ ...form, 'recaptcha:enabled': checked ? 'true' : 'false' })}
                        label={t('admin.settings.recaptcha_enabled', 'reCAPTCHA Enabled')}
                    />
                    <div className={'grid grid-cols-1 md:grid-cols-2 gap-5 pt-2'}>
                        <AdminField
                            label={t('admin.settings.site_key', 'Site Key')}
                            htmlFor={'recaptcha_site'}
                            error={fieldErrors['recaptcha:website_key']}
                        >
                            <AdminInput
                                id={'recaptcha_site'}
                                dir={'ltr'}
                                value={form['recaptcha:website_key']}
                                hasError={!!fieldErrors['recaptcha:website_key']}
                                onChange={(e) => setForm({ ...form, 'recaptcha:website_key': e.target.value })}
                            />
                        </AdminField>
                        <AdminField
                            label={t('admin.settings.secret_key', 'Secret Key')}
                            htmlFor={'recaptcha_secret'}
                            error={fieldErrors['recaptcha:secret_key']}
                        >
                            <AdminInput
                                id={'recaptcha_secret'}
                                dir={'ltr'}
                                value={form['recaptcha:secret_key']}
                                hasError={!!fieldErrors['recaptcha:secret_key']}
                                onChange={(e) => setForm({ ...form, 'recaptcha:secret_key': e.target.value })}
                            />
                        </AdminField>
                    </div>
                </div>
            </AdminPanel>

            <AdminPanel title={'HTTP'}>
                <div className={'grid grid-cols-1 md:grid-cols-2 gap-5'}>
                    <AdminField
                        label={t('admin.settings.connect_timeout', 'Connection Timeout (seconds)')}
                        htmlFor={'guzzle_connect'}
                        error={fieldErrors['pterodactyl:guzzle:connect_timeout']}
                    >
                        <AdminInput
                            id={'guzzle_connect'}
                            dir={'ltr'}
                            type={'number'}
                            value={form['pterodactyl:guzzle:connect_timeout']}
                            onChange={(e) =>
                                setForm({ ...form, 'pterodactyl:guzzle:connect_timeout': Number(e.target.value) })
                            }
                        />
                    </AdminField>
                    <AdminField
                        label={t('admin.settings.http_timeout', 'HTTP Timeout (seconds)')}
                        htmlFor={'guzzle_timeout'}
                        error={fieldErrors['pterodactyl:guzzle:timeout']}
                    >
                        <AdminInput
                            id={'guzzle_timeout'}
                            dir={'ltr'}
                            type={'number'}
                            value={form['pterodactyl:guzzle:timeout']}
                            onChange={(e) => setForm({ ...form, 'pterodactyl:guzzle:timeout': Number(e.target.value) })}
                        />
                    </AdminField>
                </div>
            </AdminPanel>

            <AdminPanel
                title={t('admin.settings.auto_allocations', 'Auto-Create Allocations')}
                footer={
                    <>
                        <span className={'text-sm text-[#888888]'}>1024 - 65535</span>
                        <AdminButton type={'submit'} loading={saving}>
                            {t('common.save_changes', 'Save Changes')}
                        </AdminButton>
                    </>
                }
            >
                <div className={'space-y-4'}>
                    <AdminCheckbox
                        id={'auto_alloc_enabled'}
                        checked={form['pterodactyl:client_features:allocations:enabled'] === 'true'}
                        onChange={(checked) =>
                            setForm({
                                ...form,
                                'pterodactyl:client_features:allocations:enabled': checked ? 'true' : 'false',
                            })
                        }
                        label={t('admin.settings.auto_allocations', 'Auto-Create Allocations')}
                    />
                    <div className={'grid grid-cols-1 md:grid-cols-2 gap-5 pt-2'}>
                        <AdminField
                            label={t('admin.settings.port_range_start', 'Starting Port')}
                            htmlFor={'range_start'}
                            error={fieldErrors['pterodactyl:client_features:allocations:range_start']}
                        >
                            <AdminInput
                                id={'range_start'}
                                dir={'ltr'}
                                type={'number'}
                                value={form['pterodactyl:client_features:allocations:range_start'] ?? ''}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        'pterodactyl:client_features:allocations:range_start': e.target.value
                                            ? Number(e.target.value)
                                            : null,
                                    })
                                }
                            />
                        </AdminField>
                        <AdminField
                            label={t('admin.settings.port_range_end', 'Ending Port')}
                            htmlFor={'range_end'}
                            error={fieldErrors['pterodactyl:client_features:allocations:range_end']}
                        >
                            <AdminInput
                                id={'range_end'}
                                dir={'ltr'}
                                type={'number'}
                                value={form['pterodactyl:client_features:allocations:range_end'] ?? ''}
                                onChange={(e) =>
                                    setForm({
                                        ...form,
                                        'pterodactyl:client_features:allocations:range_end': e.target.value
                                            ? Number(e.target.value)
                                            : null,
                                    })
                                }
                            />
                        </AdminField>
                    </div>
                </div>
            </AdminPanel>
        </form>
    );
};

export default () => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('admin.settings.title', 'Settings'));
    const location = useLocation();
    const settingsTabs = useMemo(
        () => [
            { label: t('admin.settings.tab_general', 'General'), to: '/admin/settings', exact: true },
            { label: t('admin.settings.tab_mail', 'Mail'), to: '/admin/settings/mail' },
            { label: t('admin.settings.tab_advanced', 'Advanced'), to: '/admin/settings/advanced' },
        ],
        [t]
    );
    const activeIndex = Math.max(
        0,
        settingsTabs.findIndex((tab) =>
            tab.exact ? location.pathname === tab.to : location.pathname.startsWith(tab.to)
        )
    );

    return (
        <div className={'space-y-6'}>
            <AdminPageHeader
                title={t('admin.settings.title', 'Settings')}
                description={t('admin.settings.subtitle', 'Configure global Panel behavior, SMTP mail, and security.')}
                tabs={settingsTabs}
            />
            <TabTransition transitionKey={location.pathname} index={activeIndex}>
                <Switch location={location}>
                    <Route path={'/admin/settings'} exact component={GeneralSettingsTab} />
                    <Route path={'/admin/settings/mail'} exact component={MailSettingsTab} />
                    <Route path={'/admin/settings/advanced'} exact component={AdvancedSettingsTab} />
                </Switch>
            </TabTransition>
        </div>
    );
};
