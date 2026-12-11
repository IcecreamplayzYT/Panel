import React, { useEffect, useState } from 'react';
import { Schedule } from '@/api/server/schedules/getServerSchedules';
import createOrUpdateSchedule from '@/api/server/schedules/createOrUpdateSchedule';
import { ServerContext } from '@/state/server';
import { httpErrorToHuman } from '@/api/http';
import ScheduleCheatsheetCards from '@/components/server/schedules/ScheduleCheatsheetCards';
import {
    AdminAlert,
    AdminButton,
    AdminField,
    AdminInput,
    AdminModal,
    AdminSwitch,
} from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

interface Props {
    visible: boolean;
    schedule?: Schedule;
    onModalDismissed: () => void;
}

const EditScheduleModal = ({ schedule, visible, onModalDismissed }: Props) => {
    const { t } = useTranslation('ui');
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const appendSchedule = ServerContext.useStoreActions((actions) => actions.schedules.appendSchedule);

    const [name, setName] = useState(schedule?.name || '');
    const [minute, setMinute] = useState(schedule?.cron.minute || '*/5');
    const [hour, setHour] = useState(schedule?.cron.hour || '*');
    const [dayOfMonth, setDayOfMonth] = useState(schedule?.cron.dayOfMonth || '*');
    const [month, setMonth] = useState(schedule?.cron.month || '*');
    const [dayOfWeek, setDayOfWeek] = useState(schedule?.cron.dayOfWeek || '*');
    const [enabled, setEnabled] = useState(schedule?.isActive ?? true);
    const [onlyWhenOnline, setOnlyWhenOnline] = useState(schedule?.onlyWhenOnline ?? true);
    const [showCheatsheet, setShowCheatsheet] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (visible) {
            setName(schedule?.name || '');
            setMinute(schedule?.cron.minute || '*/5');
            setHour(schedule?.cron.hour || '*');
            setDayOfMonth(schedule?.cron.dayOfMonth || '*');
            setMonth(schedule?.cron.month || '*');
            setDayOfWeek(schedule?.cron.dayOfWeek || '*');
            setEnabled(schedule?.isActive ?? true);
            setOnlyWhenOnline(schedule?.onlyWhenOnline ?? true);
            setError(null);
        }
    }, [visible, schedule]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            setError('A schedule name must be provided.');
            return;
        }
        setSubmitting(true);
        setError(null);

        createOrUpdateSchedule(uuid, {
            id: schedule?.id,
            name: name.trim(),
            cron: { minute, hour, dayOfWeek, month, dayOfMonth },
            onlyWhenOnline,
            isActive: enabled,
        })
            .then((saved) => {
                appendSchedule(saved);
                onModalDismissed();
            })
            .catch((err) => {
                console.error(err);
                setError(httpErrorToHuman(err));
            })
            .finally(() => {
                setSubmitting(false);
            });
    };

    return (
        <AdminModal
            open={visible}
            onClose={() => !submitting && onModalDismissed()}
            title={
                schedule
                    ? t('server.schedules.edit_schedule', 'Edit Schedule')
                    : t('server.schedules.create_schedule', 'Create Schedule')
            }
            size={'lg'}
            footer={
                <>
                    <AdminButton variant={'secondary'} size={'sm'} disabled={submitting} onClick={onModalDismissed}>
                        {t('common.cancel', 'Cancel')}
                    </AdminButton>
                    <AdminButton
                        type={'submit'}
                        form={'edit-schedule-modal-form'}
                        variant={'primary'}
                        size={'sm'}
                        loading={submitting}
                    >
                        {schedule
                            ? t('common.save_changes', 'Save Changes')
                            : t('server.schedules.create_schedule', 'Create Schedule')}
                    </AdminButton>
                </>
            }
        >
            <form id={'edit-schedule-modal-form'} onSubmit={submit} className={'space-y-4'}>
                {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}

                <AdminField
                    label={t('server.schedules.schedule_name', 'Schedule Name')}
                    htmlFor={'schedule_name'}
                    required
                >
                    <AdminInput
                        id={'schedule_name'}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoFocus
                        required
                    />
                </AdminField>

                <div>
                    <div className={'grid grid-cols-2 sm:grid-cols-5 gap-3'} dir={'ltr'}>
                        <AdminField label={t('server.schedules.cron_minute', 'Minute')} htmlFor={'cron_min'}>
                            <AdminInput
                                id={'cron_min'}
                                dir={'ltr'}
                                value={minute}
                                onChange={(e) => setMinute(e.target.value)}
                                className={'font-mono tabular-nums'}
                            />
                        </AdminField>
                        <AdminField label={t('server.schedules.cron_hour', 'Hour')} htmlFor={'cron_hour'}>
                            <AdminInput
                                id={'cron_hour'}
                                dir={'ltr'}
                                value={hour}
                                onChange={(e) => setHour(e.target.value)}
                                className={'font-mono tabular-nums'}
                            />
                        </AdminField>
                        <AdminField label={t('server.schedules.cron_day_month', 'Day of Month')} htmlFor={'cron_dom'}>
                            <AdminInput
                                id={'cron_dom'}
                                dir={'ltr'}
                                value={dayOfMonth}
                                onChange={(e) => setDayOfMonth(e.target.value)}
                                className={'font-mono tabular-nums'}
                            />
                        </AdminField>
                        <AdminField label={t('server.schedules.cron_month', 'Month')} htmlFor={'cron_month'}>
                            <AdminInput
                                id={'cron_month'}
                                dir={'ltr'}
                                value={month}
                                onChange={(e) => setMonth(e.target.value)}
                                className={'font-mono tabular-nums'}
                            />
                        </AdminField>
                        <AdminField label={t('server.schedules.cron_day_week', 'Day of Week')} htmlFor={'cron_dow'}>
                            <AdminInput
                                id={'cron_dow'}
                                dir={'ltr'}
                                value={dayOfWeek}
                                onChange={(e) => setDayOfWeek(e.target.value)}
                                className={'font-mono tabular-nums'}
                            />
                        </AdminField>
                    </div>
                </div>

                <div className={'rounded-lg border border-white/10 bg-white/[0.03] p-4 space-y-4'}>
                    <AdminSwitch
                        checked={showCheatsheet}
                        onChange={setShowCheatsheet}
                        label={t('common.details', 'Details')}
                    />
                    {showCheatsheet && <ScheduleCheatsheetCards />}
                </div>

                <div className={'rounded-lg border border-white/10 bg-white/[0.03] p-4 space-y-4'}>
                    <AdminSwitch
                        checked={onlyWhenOnline}
                        onChange={setOnlyWhenOnline}
                        label={t('server.schedules.only_when_online', 'Only When Server Is Online')}
                    />
                    <div className={'border-t border-white/10 pt-4'}>
                        <AdminSwitch
                            checked={enabled}
                            onChange={setEnabled}
                            label={t('server.schedules.schedule_enabled', 'Schedule Enabled')}
                        />
                    </div>
                </div>
            </form>
        </AdminModal>
    );
};

export default EditScheduleModal;
