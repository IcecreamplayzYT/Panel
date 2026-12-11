import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Spinner from '@/components/elements/Spinner';
import { useFlashKey } from '@/plugins/useFlash';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import { ServerContext } from '@/state/server';
import AllocationRow from '@/components/server/network/AllocationRow';
import createServerAllocation from '@/api/server/network/createServerAllocation';
import Can from '@/components/elements/Can';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import getServerAllocations from '@/api/swr/getServerAllocations';
import isEqual from 'react-fast-compare';
import { useDeepCompareEffect } from '@/plugins/useDeepCompareEffect';
import { AdminButton } from '@/components/admin/AdminElements';

const NetworkContainer = () => {
    const { t } = useTranslation('ui');
    const [loading, setLoading] = useState(false);
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const allocationLimit = ServerContext.useStoreState((state) => state.server.data!.featureLimits.allocations);
    const allocations = ServerContext.useStoreState((state) => state.server.data!.allocations, isEqual);
    const setServerFromState = ServerContext.useStoreActions((actions) => actions.server.setServerFromState);

    const { clearFlashes, clearAndAddHttpError } = useFlashKey('server:network');
    const { data, error, mutate } = getServerAllocations();

    useEffect(() => {
        mutate(allocations);
    }, []);

    useEffect(() => {
        clearAndAddHttpError(error);
    }, [error]);

    useDeepCompareEffect(() => {
        if (!data) return;

        setServerFromState((state) => ({ ...state, allocations: data }));
    }, [data]);

    const onCreateAllocation = () => {
        clearFlashes();

        setLoading(true);
        createServerAllocation(uuid)
            .then((allocation) => {
                setServerFromState((s) => ({ ...s, allocations: s.allocations.concat(allocation) }));
                return mutate(data?.concat(allocation), false);
            })
            .catch((error) => clearAndAddHttpError(error))
            .then(() => setLoading(false));
    };

    return (
        <ServerContentBlock showFlashKey={'server:network'} title={t('server.network.title', 'Network')}>
            <div
                className={
                    'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#1f1f1f] pb-5 mb-6'
                }
            >
                <div>
                    <h1 className={'text-2xl font-semibold tracking-tight text-[#ededed]'}>
                        {t('server.network.title', 'Network')}
                    </h1>
                    <p className={'mt-1 text-sm text-[#888888] tabular-nums'}>
                        {data
                            ? `${data.length} / ${allocationLimit} — ${t(
                                  'server.network.subtitle',
                                  'Manage assigned IP addresses, ports, and primary endpoint.'
                              )}`
                            : t(
                                  'server.network.subtitle',
                                  'Manage assigned IP addresses, ports, and primary endpoint.'
                              )}
                    </p>
                </div>
                {data && allocationLimit > 0 && allocationLimit > data.length && (
                    <Can action={'allocation.create'}>
                        <div className={'shrink-0'}>
                            <AdminButton variant={'primary'} size={'sm'} loading={loading} onClick={onCreateAllocation}>
                                {t('server.network.create_allocation', 'Create Allocation')}
                            </AdminButton>
                        </div>
                    </Can>
                )}
            </div>

            {!data ? (
                <Spinner size={'large'} centered />
            ) : (
                <div
                    className={
                        'relative bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl divide-y divide-[#1f1f1f] overflow-hidden'
                    }
                >
                    <SpinnerOverlay visible={loading} />
                    {data.length === 0 ? (
                        <div className={'py-12 px-5 text-center text-sm text-[#888888]'}>
                            {t('server.network.no_allocations', 'No allocations assigned to this server.')}
                        </div>
                    ) : (
                        data.map((allocation) => (
                            <AllocationRow key={`${allocation.ip}:${allocation.port}`} allocation={allocation} />
                        ))
                    )}
                </div>
            )}
        </ServerContentBlock>
    );
};

export default NetworkContainer;
