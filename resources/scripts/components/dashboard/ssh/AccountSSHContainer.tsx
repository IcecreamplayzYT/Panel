import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useSSHKeys } from '@/api/account/ssh-keys';
import { useFlashKey } from '@/plugins/useFlash';
import { format } from 'date-fns';
import CreateSSHKeyForm from '@/components/dashboard/ssh/CreateSSHKeyForm';
import DeleteSSHKeyButton from '@/components/dashboard/ssh/DeleteSSHKeyButton';
import { AdminPageHeader, AdminPanel, useDocumentTitle } from '@/components/admin/AdminElements';
import DashboardFlash from '@/components/dashboard/DashboardFlash';
import { KeyIcon } from '@heroicons/react/outline';
import Spinner from '@/components/elements/Spinner';

export default () => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('account.ssh_title'));

    const { clearAndAddHttpError } = useFlashKey('account');
    const { data, isValidating, error } = useSSHKeys({
        revalidateOnMount: true,
        revalidateOnFocus: false,
    });

    useEffect(() => {
        clearAndAddHttpError(error);
    }, [error]);

    return (
        <div className={'max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6'}>
            <AdminPageHeader
                title={t('account.ssh_title')}
                description={t('account.ssh_subtitle')}
                breadcrumbs={[
                    { label: t('nav.client'), to: '/' },
                    { label: t('nav.account'), to: '/account' },
                    { label: t('account.ssh_title') },
                ]}
            />

            <DashboardFlash byKey={'account'} />

            <div className={'grid grid-cols-1 lg:grid-cols-5 gap-6 items-start'}>
                <AdminPanel title={t('account.add_ssh_key')} className={'lg:col-span-2'}>
                    <CreateSSHKeyForm />
                </AdminPanel>

                <AdminPanel title={t('account.ssh_title')} className={'lg:col-span-3'} noPadding>
                    {!data && isValidating ? (
                        <div className={'py-10'}>
                            <Spinner centered />
                        </div>
                    ) : !data || !data.length ? (
                        <div className={'py-10 px-5 text-center text-sm text-[#888888]'}>
                            {!data ? t('common.loading') : t('common.no_results')}
                        </div>
                    ) : (
                        <div className={'divide-y divide-[#1f1f1f]'}>
                            {data.map((key) => (
                                <div
                                    key={key.fingerprint}
                                    className={
                                        'px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#111111]/60 transition-colors'
                                    }
                                >
                                    <div className={'flex items-start gap-3.5 min-w-0 text-start'}>
                                        <KeyIcon className={'w-4 h-4 text-[#888888] shrink-0 mt-0.5'} />
                                        <div className={'min-w-0'}>
                                            <div className={'text-sm font-medium text-[#ededed] break-words'}>
                                                {key.name}
                                            </div>
                                            <div
                                                className={
                                                    'mt-1 text-xs font-mono text-[#a1a1aa] truncate tabular-nums text-start'
                                                }
                                            >
                                                <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                                    SHA256:{key.fingerprint}
                                                </span>
                                            </div>
                                            <div className={'mt-1 text-xs text-[#888888] tabular-nums'}>
                                                {format(key.createdAt, 'MMM do, yyyy HH:mm')}
                                            </div>
                                        </div>
                                    </div>
                                    <DeleteSSHKeyButton name={key.name} fingerprint={key.fingerprint} />
                                </div>
                            ))}
                        </div>
                    )}
                </AdminPanel>
            </div>
        </div>
    );
};
