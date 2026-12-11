import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityLogFilters, useActivityLogs } from '@/api/account/activity';
import { useFlashKey } from '@/plugins/useFlash';
import { DesktopComputerIcon, XCircleIcon } from '@heroicons/react/outline';
import Spinner from '@/components/elements/Spinner';
import ActivityLogEntry from '@/components/elements/activity/ActivityLogEntry';
import Tooltip from '@/components/elements/tooltip/Tooltip';
import useLocationHash from '@/plugins/useLocationHash';
import {
    AdminButton,
    AdminPageHeader,
    AdminPagination,
    AdminPanel,
    useDocumentTitle,
} from '@/components/admin/AdminElements';
import DashboardFlash from '@/components/dashboard/DashboardFlash';

export default () => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('account.activity_title'));

    const { hash } = useLocationHash();
    const { clearAndAddHttpError } = useFlashKey('account');
    const [filters, setFilters] = useState<ActivityLogFilters>({ page: 1, sorts: { timestamp: -1 } });
    const { data, isValidating, error } = useActivityLogs(filters, {
        revalidateOnMount: true,
        revalidateOnFocus: false,
    });

    useEffect(() => {
        setFilters((value) => ({ ...value, filters: { ip: hash.ip, event: hash.event } }));
    }, [hash]);

    useEffect(() => {
        clearAndAddHttpError(error);
    }, [error]);

    const hasFilters = Boolean(filters.filters?.event || filters.filters?.ip);

    return (
        <div className={'max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6'}>
            <AdminPageHeader
                title={t('account.activity_title')}
                description={t('account.activity_subtitle')}
                breadcrumbs={[
                    { label: t('nav.client'), to: '/' },
                    { label: t('nav.account'), to: '/account' },
                    { label: t('account.activity_title') },
                ]}
                actions={
                    hasFilters ? (
                        <AdminButton
                            variant={'secondary'}
                            size={'sm'}
                            onClick={() => setFilters((value) => ({ ...value, filters: {} }))}
                        >
                            <XCircleIcon className={'w-4 h-4'} />
                            <span>{t('common.clear')}</span>
                        </AdminButton>
                    ) : undefined
                }
            />

            <DashboardFlash byKey={'account'} />

            <AdminPanel noPadding>
                {!data && isValidating ? (
                    <div className={'py-12'}>
                        <Spinner centered />
                    </div>
                ) : !data || data.items.length === 0 ? (
                    <div className={'py-12 px-5 text-center text-sm text-[#888888]'}>{t('account.no_activity')}</div>
                ) : (
                    <div className={'divide-y divide-[#1f1f1f]'}>
                        {data.items.map((activity) => (
                            <ActivityLogEntry key={activity.id} activity={activity}>
                                {typeof activity.properties.useragent === 'string' && (
                                    <Tooltip content={activity.properties.useragent} placement={'top'}>
                                        <span>
                                            <DesktopComputerIcon className={'w-4 h-4'} />
                                        </span>
                                    </Tooltip>
                                )}
                            </ActivityLogEntry>
                        ))}
                    </div>
                )}

                {data && data.pagination.totalPages > 1 && (
                    <AdminPagination
                        currentPage={data.pagination.currentPage}
                        totalPages={data.pagination.totalPages}
                        total={data.pagination.total}
                        onPageChange={(page) => setFilters((value) => ({ ...value, page }))}
                    />
                )}
            </AdminPanel>
        </div>
    );
};
