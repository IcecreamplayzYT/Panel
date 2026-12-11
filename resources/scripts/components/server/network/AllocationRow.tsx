import React, { memo, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import isEqual from 'react-fast-compare';
import InputSpinner from '@/components/elements/InputSpinner';
import Can from '@/components/elements/Can';
import { Allocation } from '@/api/server/getServer';
import { debounce } from 'debounce';
import setServerAllocationNotes from '@/api/server/network/setServerAllocationNotes';
import { useFlashKey } from '@/plugins/useFlash';
import { ServerContext } from '@/state/server';
import CopyOnClick from '@/components/elements/CopyOnClick';
import DeleteAllocationButton from '@/components/server/network/DeleteAllocationButton';
import setPrimaryServerAllocation from '@/api/server/network/setPrimaryServerAllocation';
import getServerAllocations from '@/api/swr/getServerAllocations';
import { ip } from '@/lib/formatters';
import { AdminButton, AdminInput } from '@/components/admin/AdminElements';

interface Props {
    allocation: Allocation;
}

const AllocationRow = ({ allocation }: Props) => {
    const { t } = useTranslation('ui');
    const [loading, setLoading] = useState(false);
    const { clearFlashes, clearAndAddHttpError } = useFlashKey('server:network');
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const { mutate } = getServerAllocations();

    const onNotesChanged = useCallback((id: number, notes: string) => {
        mutate((data) => data?.map((a) => (a.id === id ? { ...a, notes } : a)), false);
    }, []);

    const setAllocationNotes = debounce((notes: string) => {
        setLoading(true);
        clearFlashes();

        setServerAllocationNotes(uuid, allocation.id, notes)
            .then(() => onNotesChanged(allocation.id, notes))
            .catch((error) => clearAndAddHttpError(error))
            .then(() => setLoading(false));
    }, 750);

    const setPrimaryAllocation = () => {
        clearFlashes();
        mutate((data) => data?.map((a) => ({ ...a, isDefault: a.id === allocation.id })), false);

        setPrimaryServerAllocation(uuid, allocation.id).catch((error) => {
            clearAndAddHttpError(error);
            mutate();
        });
    };

    const hostDisplay = allocation.alias || ip(allocation.ip);

    return (
        <div
            className={
                'px-5 py-4 flex flex-wrap md:flex-nowrap items-center gap-4 hover:bg-[#111111] transition-colors'
            }
        >
            <div className={'flex items-center gap-6 w-full md:w-auto shrink-0'}>
                <div className={'min-w-[150px]'}>
                    <CopyOnClick text={hostDisplay}>
                        <span
                            dir={'ltr'}
                            className={'font-mono text-sm text-[#ededed] tabular-nums cursor-pointer hover:underline'}
                        >
                            {hostDisplay}
                        </span>
                    </CopyOnClick>
                    <p className={'text-sm text-[#888888] mt-0.5'}>
                        {allocation.alias ? t('common.alias', 'Alias') : t('common.ip_address', 'IP Address')}
                    </p>
                </div>
                <div className={'w-20'}>
                    <CopyOnClick text={String(allocation.port)}>
                        <span
                            dir={'ltr'}
                            className={'font-mono text-sm text-[#ededed] tabular-nums cursor-pointer hover:underline'}
                        >
                            {allocation.port}
                        </span>
                    </CopyOnClick>
                    <p className={'text-sm text-[#888888] mt-0.5'}>{t('common.port', 'Port')}</p>
                </div>
            </div>

            <div className={'w-full md:flex-1'}>
                <InputSpinner visible={loading}>
                    <AdminInput
                        placeholder={t('server.network.allocation_notes', 'Notes')}
                        defaultValue={allocation.notes || undefined}
                        onChange={(e) => setAllocationNotes(e.currentTarget.value)}
                    />
                </InputSpinner>
            </div>

            <div className={'flex items-center justify-end gap-2 w-full md:w-48 shrink-0'}>
                {allocation.isDefault ? (
                    <span className={'inline-flex items-center gap-2 text-sm font-medium text-[#ededed]'}>
                        <span className={'w-2 h-2 rounded-full bg-[#22c55e]'} />
                        {t('server.network.primary_allocation', 'Primary')}
                    </span>
                ) : (
                    <>
                        <Can action={'allocation.update'}>
                            <AdminButton variant={'secondary'} size={'sm'} onClick={setPrimaryAllocation}>
                                {t('server.network.set_primary', 'Make Primary')}
                            </AdminButton>
                        </Can>
                        <Can action={'allocation.delete'}>
                            <DeleteAllocationButton allocation={allocation.id} />
                        </Can>
                    </>
                )}
            </div>
        </div>
    );
};

export default memo(AllocationRow, isEqual);
