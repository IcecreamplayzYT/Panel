import React from 'react';
import { useTranslation } from 'react-i18next';
import { Schedule } from '@/api/server/schedules/getServerSchedules';
import classNames from 'classnames';

interface Props {
    cron: Schedule['cron'];
    className?: string;
}

const CronItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
    <div className={'text-center min-w-[3.25rem]'}>
        <p className={'font-mono text-sm font-medium text-[#ededed] tabular-nums'} dir={'ltr'}>
            {value}
        </p>
        <p className={'text-xs text-[#888888] mt-0.5'}>{label}</p>
    </div>
);

const ScheduleCronRow = ({ cron, className }: Props) => {
    const { t } = useTranslation('ui');

    return (
        <div className={classNames('flex items-center gap-4', className)} dir={'ltr'}>
            <CronItem label={t('server.schedules.cron_minute', 'Minute')} value={cron.minute} />
            <CronItem label={t('server.schedules.cron_hour', 'Hour')} value={cron.hour} />
            <CronItem label={t('server.schedules.cron_day_month', 'Day of Month')} value={cron.dayOfMonth} />
            <CronItem label={t('server.schedules.cron_month', 'Month')} value={cron.month} />
            <CronItem label={t('server.schedules.cron_day_week', 'Day of Week')} value={cron.dayOfWeek} />
        </div>
    );
};

export default ScheduleCronRow;
