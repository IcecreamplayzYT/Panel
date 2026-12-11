import React, { useState } from 'react';
import { Schedule } from '@/api/server/schedules/getServerSchedules';
import TaskDetailsModal from '@/components/server/schedules/TaskDetailsModal';
import { AdminButton } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

interface Props {
    schedule: Schedule;
}

export default ({ schedule }: Props) => {
    const { t } = useTranslation('ui');
    const [visible, setVisible] = useState(false);

    return (
        <>
            <TaskDetailsModal schedule={schedule} visible={visible} onModalDismissed={() => setVisible(false)} />
            <AdminButton variant={'primary'} size={'sm'} onClick={() => setVisible(true)}>
                {t('server.schedules.add_task', 'New Task')}
            </AdminButton>
        </>
    );
};
