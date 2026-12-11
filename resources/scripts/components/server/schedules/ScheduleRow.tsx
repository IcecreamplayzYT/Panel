import React from 'react';
import { useTranslation } from 'react-i18next';
import { Schedule } from '@/api/server/schedules/getServerSchedules';
import { format } from 'date-fns';
import ScheduleCronRow from '@/components/server/schedules/ScheduleCronRow';

export default ({ schedule }: { schedule: Schedule }) => {
    const { t } = useTranslation('ui');
    const dotClass = schedule.isProcessing ? 'bg-[#eab308]' : schedule.isActive ? 'bg-[#22c55e]' : 'bg-[#52525b]';

    const statusLabel = schedule.isProcessing
        ? t('server.schedules.processing', 'Processing')
        : schedule.isActive
        ? t('common.active', 'Active')
        : t('common.inactive', 'Inactive');

    return (
        <div className={'flex flex-col md:flex-row md:items-center justify-between gap-4 px-5 py-4'}>
            <div className={'min-w-0 flex-1'}>
                <div className={'flex items-center gap-2.5'}>
                    <span className={`w-2 h-2 rounded-full shrink-0 ${dotClass}`} aria-hidden={'true'} />
                    <span className={'text-sm font-medium text-[#ededed] truncate'}>{schedule.name}</span>
                </div>
                <p className={'mt-1 text-sm text-[#888888] tabular-nums ps-4.5'}>
                    {t('server.schedules.last_run', 'Last Run')}:{' '}
                    <span dir={'ltr'}>
                        {schedule.lastRunAt
                            ? format(schedule.lastRunAt, "MMM do 'at' h:mma")
                            : t('common.none', 'None')}
                    </span>
                </p>
            </div>

            <ScheduleCronRow cron={schedule.cron} />

            <div className={'text-sm text-[#ededed] md:w-28 md:text-end shrink-0'}>{statusLabel}</div>
        </div>
    );
};
