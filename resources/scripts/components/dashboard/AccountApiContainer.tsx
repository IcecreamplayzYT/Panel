import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import CreateApiKeyForm from '@/components/dashboard/forms/CreateApiKeyForm';
import getApiKeys, { ApiKey } from '@/api/account/getApiKeys';
import deleteApiKey from '@/api/account/deleteApiKey';
import { format } from 'date-fns';
import { useFlashKey } from '@/plugins/useFlash';
import {
    AdminButton,
    AdminConfirmModal,
    AdminPageHeader,
    AdminPanel,
    useDocumentTitle,
} from '@/components/admin/AdminElements';
import DashboardFlash from '@/components/dashboard/DashboardFlash';
import { KeyIcon, TrashIcon } from '@heroicons/react/outline';
import Spinner from '@/components/elements/Spinner';

export default () => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('account.api_title'));

    const [deleteIdentifier, setDeleteIdentifier] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [keys, setKeys] = useState<ApiKey[]>([]);
    const [loading, setLoading] = useState(true);
    const { clearAndAddHttpError } = useFlashKey('account');

    useEffect(() => {
        getApiKeys()
            .then((result) => setKeys(result))
            .catch((error) => clearAndAddHttpError(error))
            .finally(() => setLoading(false));
    }, []);

    const doDeletion = (identifier: string) => {
        setDeleting(true);
        clearAndAddHttpError();
        deleteApiKey(identifier)
            .then(() => setKeys((s) => s.filter((key) => key.identifier !== identifier)))
            .catch((error) => clearAndAddHttpError(error))
            .finally(() => {
                setDeleting(false);
                setDeleteIdentifier('');
            });
    };

    return (
        <div className={'max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6'}>
            <AdminPageHeader
                title={t('account.api_title')}
                description={t('account.api_subtitle')}
                breadcrumbs={[
                    { label: t('nav.client'), to: '/' },
                    { label: t('nav.account'), to: '/account' },
                    { label: t('account.api_title') },
                ]}
            />

            <DashboardFlash byKey={'account'} />

            <AdminConfirmModal
                open={!!deleteIdentifier}
                title={t('account.revoke_key')}
                description={`${t('common.confirm_action')} (${deleteIdentifier})`}
                confirmLabel={t('account.revoke_key')}
                loading={deleting}
                onClose={() => !deleting && setDeleteIdentifier('')}
                onConfirm={() => doDeletion(deleteIdentifier)}
            />

            <div className={'grid grid-cols-1 lg:grid-cols-5 gap-6 items-start'}>
                <AdminPanel title={t('account.create_api_key')} className={'lg:col-span-2'}>
                    <CreateApiKeyForm onKeyCreated={(key) => setKeys((s) => [...s, key])} />
                </AdminPanel>

                <AdminPanel title={t('account.api_title')} className={'lg:col-span-3'} noPadding>
                    {loading ? (
                        <div className={'py-10'}>
                            <Spinner centered />
                        </div>
                    ) : keys.length === 0 ? (
                        <div className={'py-10 px-5 text-center text-sm text-[#888888]'}>{t('common.no_results')}</div>
                    ) : (
                        <div className={'divide-y divide-[#1f1f1f]'}>
                            {keys.map((key) => (
                                <div
                                    key={key.identifier}
                                    className={
                                        'px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#111111]/60 transition-colors'
                                    }
                                >
                                    <div className={'flex items-center gap-3.5 min-w-0 text-start'}>
                                        <KeyIcon className={'w-4 h-4 text-[#888888] shrink-0'} />
                                        <div className={'min-w-0'}>
                                            <div className={'text-sm font-medium text-[#ededed] truncate'}>
                                                {key.description}
                                            </div>
                                            <div className={'mt-0.5 text-xs text-[#888888] tabular-nums'}>
                                                {key.lastUsedAt
                                                    ? format(key.lastUsedAt, 'MMM do, yyyy HH:mm')
                                                    : t('common.none')}
                                            </div>
                                        </div>
                                    </div>

                                    <div className={'flex items-center gap-3 shrink-0'}>
                                        <code
                                            dir={'ltr'}
                                            className={
                                                'hidden sm:inline-block font-mono text-xs text-[#a1a1aa] bg-white/[0.05] border border-white/10 rounded-md px-2.5 py-1 tabular-nums'
                                            }
                                        >
                                            {key.identifier}
                                        </code>
                                        <AdminButton
                                            variant={'danger'}
                                            size={'sm'}
                                            aria-label={`${t('common.delete')} ${key.description}`}
                                            onClick={() => setDeleteIdentifier(key.identifier)}
                                        >
                                            <TrashIcon className={'w-4 h-4'} />
                                            <span className={'hidden sm:inline'}>{t('common.delete')}</span>
                                        </AdminButton>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </AdminPanel>
            </div>
        </div>
    );
};
