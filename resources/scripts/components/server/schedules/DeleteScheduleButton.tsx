import React, { useState } from 'react';
import deleteSchedule from '@/api/server/schedules/deleteSchedule';
import { ServerContext } from '@/state/server';
import { Actions, useStoreActions } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import { httpErrorToHuman } from '@/api/http';
import { AdminButton, AdminConfirmModal } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

interface Props {
    scheduleId: number;
    onDeleted: () => void;
}

export default ({ scheduleId, onDeleted }: Props) => {
    const { t } = useTranslation('ui');
    const [visible, setVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const { addError, clearFlashes } = useStoreActions((actions: Actions<ApplicationStore>) => actions.flashes);

    const onDelete = () => {
        setIsLoading(true);
        clearFlashes('schedules');
        deleteSchedule(uuid, scheduleId)
            .then(() => {
                setIsLoading(false);
                onDeleted();
            })
            .catch((error) => {
                console.error(error);
                addError({ key: 'schedules', message: httpErrorToHuman(error) });
                setIsLoading(false);
                setVisible(false);
            });
    };

    return (
        <>
            <AdminConfirmModal
                open={visible}
                onClose={() => !isLoading && setVisible(false)}
                title={t('server.schedules.delete_schedule', 'Delete Schedule')}
                description={t('common.confirm_action', 'Are you sure you want to proceed?')}
                confirmLabel={t('common.delete', 'Delete')}
                loading={isLoading}
                onConfirm={onDelete}
            />
            <AdminButton variant={'danger'} size={'sm'} onClick={() => setVisible(true)}>
                {t('common.delete', 'Delete')}
            </AdminButton>
        </>
    );
};
