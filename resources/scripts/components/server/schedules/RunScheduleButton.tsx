import React, { useCallback, useState } from 'react';
import triggerScheduleExecution from '@/api/server/schedules/triggerScheduleExecution';
import { ServerContext } from '@/state/server';
import useFlash from '@/plugins/useFlash';
import { Schedule } from '@/api/server/schedules/getServerSchedules';
import { AdminButton } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

const RunScheduleButton = ({ schedule }: { schedule: Schedule }) => {
    const { t } = useTranslation('ui');
    const [loading, setLoading] = useState(false);
    const { clearFlashes, clearAndAddHttpError } = useFlash();

    const id = ServerContext.useStoreState((state) => state.server.data!.id);
    const appendSchedule = ServerContext.useStoreActions((actions) => actions.schedules.appendSchedule);

    const onTriggerExecute = useCallback(() => {
        clearFlashes('schedules');
        setLoading(true);
        triggerScheduleExecution(id, schedule.id)
            .then(() => {
                appendSchedule({ ...schedule, isProcessing: true });
            })
            .catch((error) => {
                console.error(error);
                clearAndAddHttpError({ error, key: 'schedules' });
            })
            .finally(() => setLoading(false));
    }, [id, schedule]);

    return (
        <AdminButton
            variant={'secondary'}
            size={'sm'}
            loading={loading}
            disabled={schedule.isProcessing}
            onClick={onTriggerExecute}
        >
            {t('server.schedules.run_now', 'Run Now')}
        </AdminButton>
    );
};

export default RunScheduleButton;
