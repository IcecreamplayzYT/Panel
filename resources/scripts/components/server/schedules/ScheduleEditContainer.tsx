import React, { useCallback, useEffect, useState } from 'react';
import { Link, useHistory, useParams } from 'react-router-dom';
import getServerSchedule from '@/api/server/schedules/getServerSchedule';
import Spinner from '@/components/elements/Spinner';
import FlashMessageRender from '@/components/FlashMessageRender';
import EditScheduleModal from '@/components/server/schedules/EditScheduleModal';
import NewTaskButton from '@/components/server/schedules/NewTaskButton';
import DeleteScheduleButton from '@/components/server/schedules/DeleteScheduleButton';
import Can from '@/components/elements/Can';
import useFlash from '@/plugins/useFlash';
import { ServerContext } from '@/state/server';
import PageContentBlock from '@/components/elements/PageContentBlock';
import ScheduleTaskRow from '@/components/server/schedules/ScheduleTaskRow';
import isEqual from 'react-fast-compare';
import { format } from 'date-fns';
import RunScheduleButton from '@/components/server/schedules/RunScheduleButton';
import { AdminButton, AdminPanel } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

interface Params {
    id: string;
}

const CronCell = ({ title, value }: { title: string; value: string }) => (
    <div className={'p-4'}>
        <p className={'text-xs text-[#888888]'}>{title}</p>
        <p className={'mt-1 font-mono text-lg font-medium text-[#ededed] tabular-nums'}>
            <span dir={'ltr'} className={'inline-block'}>
                {value}
            </span>
        </p>
    </div>
);

export default () => {
    const { t } = useTranslation('ui');
    const history = useHistory();
    const { id: scheduleId } = useParams<Params>();

    const id = ServerContext.useStoreState((state) => state.server.data!.id);
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);

    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const [isLoading, setIsLoading] = useState(true);
    const [showEditModal, setShowEditModal] = useState(false);

    const schedule = ServerContext.useStoreState(
        (st) => st.schedules.data.find((s) => s.id === Number(scheduleId)),
        isEqual
    );
    const appendSchedule = ServerContext.useStoreActions((actions) => actions.schedules.appendSchedule);

    useEffect(() => {
        if (schedule?.id === Number(scheduleId)) {
            setIsLoading(false);
            return;
        }

        clearFlashes('schedules');
        getServerSchedule(uuid, Number(scheduleId))
            .then((sched) => appendSchedule(sched))
            .catch((error) => {
                console.error(error);
                clearAndAddHttpError({ error, key: 'schedules' });
            })
            .then(() => setIsLoading(false));
    }, [scheduleId]);

    const toggleEditModal = useCallback(() => {
        setShowEditModal((s) => !s);
    }, []);

    return (
        <PageContentBlock title={schedule ? schedule.name : t('server.schedules.title', 'Schedules')}>
            <FlashMessageRender byKey={'schedules'} className={'mb-4'} />
            {!schedule || isLoading ? (
                <Spinner size={'large'} centered />
            ) : (
                <div className={'space-y-6'}>
                    <header
                        className={
                            'border-b border-[#1f1f1f] pb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'
                        }
                    >
                        <div className={'min-w-0'}>
                            <nav className={'flex items-center gap-2 text-sm text-[#888888] mb-2'}>
                                <Link
                                    to={`/server/${id}/schedules`}
                                    className={'hover:text-[#ededed] transition-colors'}
                                >
                                    {t('server.schedules.title', 'Schedules')}
                                </Link>
                                <span aria-hidden={'true'}>/</span>
                                <span className={'text-[#ededed] truncate'}>{schedule.name}</span>
                            </nav>
                            <div className={'flex items-center gap-2.5'}>
                                <span
                                    className={`w-2 h-2 rounded-full shrink-0 ${
                                        schedule.isProcessing
                                            ? 'bg-[#eab308]'
                                            : schedule.isActive
                                            ? 'bg-[#22c55e]'
                                            : 'bg-[#52525b]'
                                    }`}
                                    aria-hidden={'true'}
                                />
                                <h1 className={'text-2xl font-semibold tracking-tight text-[#ededed] truncate'}>
                                    {schedule.name}
                                </h1>
                                <span className={'text-sm text-[#888888]'}>
                                    {schedule.isProcessing
                                        ? t('server.schedules.processing', 'Processing')
                                        : schedule.isActive
                                        ? t('common.active', 'Active')
                                        : t('common.inactive', 'Inactive')}
                                </span>
                            </div>
                            <p className={'mt-1.5 text-sm text-[#888888] tabular-nums'}>
                                {t('server.schedules.last_run', 'Last Run')}:{' '}
                                <span dir={'ltr'}>
                                    {schedule.lastRunAt
                                        ? format(schedule.lastRunAt, "MMM do 'at' h:mma")
                                        : t('common.none', 'None')}
                                </span>
                                <span className={'mx-2 text-[#333333]'}>|</span>
                                {t('server.schedules.next_run', 'Next Run')}:{' '}
                                <span dir={'ltr'}>
                                    {schedule.nextRunAt ? format(schedule.nextRunAt, "MMM do 'at' h:mma") : '—'}
                                </span>
                            </p>
                        </div>

                        <div className={'flex flex-wrap items-center gap-2 shrink-0'}>
                            <Can action={'schedule.update'}>
                                <AdminButton variant={'secondary'} size={'sm'} onClick={toggleEditModal}>
                                    {t('common.edit', 'Edit')}
                                </AdminButton>
                                <NewTaskButton schedule={schedule} />
                            </Can>
                            {schedule.tasks.length > 0 && (
                                <Can action={'schedule.update'}>
                                    <RunScheduleButton schedule={schedule} />
                                </Can>
                            )}
                            <Can action={'schedule.delete'}>
                                <DeleteScheduleButton
                                    scheduleId={schedule.id}
                                    onDeleted={() => history.push(`/server/${id}/schedules`)}
                                />
                            </Can>
                        </div>
                    </header>

                    {/* 5-Column Cron Hairline Strip */}
                    <div
                        className={
                            'bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[#1f1f1f]'
                        }
                    >
                        <CronCell title={t('server.schedules.cron_minute', 'Minute')} value={schedule.cron.minute} />
                        <CronCell title={t('server.schedules.cron_hour', 'Hour')} value={schedule.cron.hour} />
                        <CronCell
                            title={t('server.schedules.cron_day_month', 'Day of Month')}
                            value={schedule.cron.dayOfMonth}
                        />
                        <CronCell title={t('server.schedules.cron_month', 'Month')} value={schedule.cron.month} />
                        <CronCell
                            title={t('server.schedules.cron_day_week', 'Day of Week')}
                            value={schedule.cron.dayOfWeek}
                        />
                    </div>

                    <AdminPanel title={t('server.schedules.tasks', 'Tasks')} noPadding>
                        {schedule.tasks.length === 0 ? (
                            <div className={'p-8 text-sm text-[#888888] text-center'}>
                                {t('server.schedules.no_tasks', 'No tasks added to this schedule.')}
                            </div>
                        ) : (
                            <div className={'divide-y divide-[#1f1f1f]'}>
                                {schedule.tasks
                                    .slice()
                                    .sort((a, b) =>
                                        a.sequenceId === b.sequenceId ? 0 : a.sequenceId > b.sequenceId ? 1 : -1
                                    )
                                    .map((task) => (
                                        <ScheduleTaskRow
                                            key={`${schedule.id}_${task.id}`}
                                            task={task}
                                            schedule={schedule}
                                        />
                                    ))}
                            </div>
                        )}
                    </AdminPanel>

                    <EditScheduleModal visible={showEditModal} schedule={schedule} onModalDismissed={toggleEditModal} />
                </div>
            )}
        </PageContentBlock>
    );
};
