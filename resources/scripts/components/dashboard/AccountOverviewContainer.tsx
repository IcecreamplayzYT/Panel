import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import UpdatePasswordForm from '@/components/dashboard/forms/UpdatePasswordForm';
import UpdateEmailAddressForm from '@/components/dashboard/forms/UpdateEmailAddressForm';
import ConfigureTwoFactorForm from '@/components/dashboard/forms/ConfigureTwoFactorForm';
import {
    AdminAlert,
    AdminField,
    AdminPageHeader,
    AdminPanel,
    useDocumentTitle,
} from '@/components/admin/AdminElements';
import DashboardFlash from '@/components/dashboard/DashboardFlash';
import LanguageSwitcher from '@/components/elements/LanguageSwitcher';

export default () => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('account.overview_title'));
    const { state } = useLocation<undefined | { twoFactorRedirect?: boolean }>();
    const [langSaved, setLangSaved] = useState(false);

    return (
        <div className={'max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6'}>
            <AdminPageHeader
                title={t('account.overview_title')}
                description={t('account.overview_subtitle')}
                breadcrumbs={[{ label: t('nav.client'), to: '/' }, { label: t('nav.account') }]}
            />

            {state?.twoFactorRedirect && (
                <AdminAlert
                    type={'error'}
                    message={'Your account must have two-factor authentication enabled in order to continue.'}
                />
            )}

            <div className={'grid grid-cols-1 lg:grid-cols-2 gap-6 items-start'}>
                <AdminPanel title={t('account.update_password')}>
                    <DashboardFlash byKey={'account:password'} className={'mb-4'} />
                    <UpdatePasswordForm />
                </AdminPanel>

                <AdminPanel title={t('account.update_email')}>
                    <DashboardFlash byKey={'account:email'} className={'mb-4'} />
                    <UpdateEmailAddressForm />
                </AdminPanel>

                <AdminPanel title={t('account.two_factor_title')}>
                    <ConfigureTwoFactorForm />
                </AdminPanel>

                <AdminPanel title={t('account.language_title')} description={t('account.language_subtitle')}>
                    <div className={'space-y-4'}>
                        {langSaved && (
                            <AdminAlert
                                type={'success'}
                                message={t('account.language_saved')}
                                onDismiss={() => setLangSaved(false)}
                            />
                        )}
                        <AdminField label={t('account.language_label')}>
                            <LanguageSwitcher
                                fullWidth
                                onChanged={() => {
                                    setLangSaved(true);
                                }}
                            />
                        </AdminField>
                    </div>
                </AdminPanel>
            </div>
        </div>
    );
};
