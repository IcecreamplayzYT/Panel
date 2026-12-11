import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useActivityLogs } from '@/api/server/activity';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import { useFlashKey } from '@/plugins/useFlash';
import FlashMessageRender from '@/components/FlashMessageRender';
import Spinner from '@/components/elements/Spinner';
import ActivityLogEntry from '@/components/elements/activity/ActivityLogEntry';
import PaginationFooter from '@/components/elements/table/PaginationFooter';
import { ActivityLogFilters } from '@/api/account/activity';
import { useHistory } from 'react-router-dom';
import { XCircleIcon } from '@heroicons/react/solid';
import useLocationHash from '@/plugins/useLocationHash';
import { AdminButton } from '@/components/admin/AdminElements';

export default () => {
    const { t } = useTranslation('ui');
    const history = useHistory();
    const { hash } = useLocationHash();
    const { clearAndAddHttpError } = useFlashKey('server:activity');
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

    const hasActiveFilter = Boolean(filters.filters?.event || filters.filters?.ip);

    return (
        <ServerContentBlock title={t('server.activity.title', 'Activity')}>
            <div
                className={
                    'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#1f1f1f] pb-5 mb-6'
                }
            >
                <div>
                    <h1 className={'text-2xl font-semibold tracking-tight text-[#ededed]'}>
                        {t('server.activity.title', 'Activity')}
                    </h1>
                    <p className={'mt-1 text-sm text-[#888888]'}>
                        {t('server.activity.subtitle', 'Audit log of actions performed on this server.')}
                    </p>
                </div>
                {hasActiveFilter && (
                    <AdminButton
                        variant={'secondary'}
                        size={'sm'}
                        onClick={() => {
                            setFilters((value) => ({ ...value, filters: {} }));
                            history.replace({ hash: '' });
                        }}
                    >
                        <span>{t('common.clear', 'Clear')}</span>
                        <XCircleIcon className={'w-4 h-4'} />
                    </AdminButton>
                )}
            </div>

            <FlashMessageRender byKey={'server:activity'} className={'mb-4'} />

            {!data && isValidating ? (
                <Spinner centered />
            ) : !data?.items.length ? (
                <div
                    className={
                        'bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl py-12 px-5 text-center text-sm text-[#888888]'
                    }
                >
                    {t('server.activity.no_activity', 'No activity logs found for this server.')}
                </div>
            ) : (
                <div className={'bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl overflow-hidden'}>
                    {data?.items.map((activity) => (
                        <ActivityLogEntry key={activity.id} activity={activity}>
                            <span />
                        </ActivityLogEntry>
                    ))}
                </div>
            )}
            {data && (
                <PaginationFooter
                    pagination={data.pagination}
                    onPageSelect={(page) => setFilters((value) => ({ ...value, page }))}
                />
            )}
        </ServerContentBlock>
    );
};
