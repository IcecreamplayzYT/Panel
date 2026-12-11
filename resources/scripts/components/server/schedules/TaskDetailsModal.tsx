import React, { useEffect, useState } from 'react';
import { Schedule, Task } from '@/api/server/schedules/getServerSchedules';
import { ServerContext } from '@/state/server';
import createOrUpdateScheduleTask from '@/api/server/schedules/createOrUpdateScheduleTask';
import { httpErrorToHuman } from '@/api/http';
import {
    AdminAlert,
    AdminButton,
    AdminField,
    AdminInput,
    AdminModal,
    AdminSelect,
    AdminSwitch,
    AdminTextarea,
} from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

interface Props {
    visible: boolean;
    schedule: Schedule;
    task?: Task;
    onModalDismissed: () => void;
}

const TaskDetailsModal = ({ schedule, task, visible, onModalDismissed }: Props) => {
    const { t } = useTranslation('ui');
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const appendSchedule = ServerContext.useStoreActions((actions) => actions.schedules.appendSchedule);
    const backupLimit = ServerContext.useStoreState((state) => state.server.data!.featureLimits.backups);

    const [action, setAction] = useState<string>(task?.action || 'command');
    const [payload, setPayload] = useState<string>(task?.payload || '');
    const [timeOffset, setTimeOffset] = useState<string>(task?.timeOffset.toString() || '0');
    const [continueOnFailure, setContinueOnFailure] = useState<boolean>(task?.continueOnFailure || false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<{ payload?: string; timeOffset?: string }>({});

    useEffect(() => {
        if (visible) {
            setAction(task?.action || 'command');
            setPayload(task?.payload || '');
            setTimeOffset(task?.timeOffset.toString() || '0');
            setContinueOnFailure(task?.continueOnFailure || false);
            setError(null);
            setFieldErrors({});
        }
    }, [visible, task]);

    const handleActionChange = (nextAction: string) => {
        setAction(nextAction);
        if (nextAction === 'power') {
            setPayload('start');
        } else if (task && nextAction === task.action) {
            setPayload(task.payload || '');
        } else {
            setPayload('');
        }
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const errs: { payload?: string; timeOffset?: string } = {};
        const offsetNum = Number(timeOffset);

        if (timeOffset.trim() === '' || Number.isNaN(offsetNum) || offsetNum < 0 || offsetNum > 900) {
            errs.timeOffset = 'Time offset must be a number between 0 and 900 seconds.';
        }
        if (action !== 'backup' && !payload.trim()) {
            errs.payload = 'A task payload must be provided.';
        }

        if (Object.keys(errs).length > 0) {
            setFieldErrors(errs);
            return;
        }

        if (backupLimit === 0 && action === 'backup') {
            setError("A backup task cannot be created when the server's backup limit is set to 0.");
            return;
        }

        setSubmitting(true);
        setError(null);
        setFieldErrors({});

        createOrUpdateScheduleTask(uuid, schedule.id, task?.id, {
            action,
            payload,
            timeOffset,
            continueOnFailure,
        })
            .then((savedTask) => {
                let tasks = schedule.tasks.map((t) => (t.id === savedTask.id ? savedTask : t));
                if (!schedule.tasks.find((t) => t.id === savedTask.id)) {
                    tasks = [...tasks, savedTask];
                }
                appendSchedule({ ...schedule, tasks });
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
            title={task ? t('common.edit', 'Edit') : t('server.schedules.add_task', 'New Task')}
            size={'lg'}
            footer={
                <>
                    <AdminButton variant={'secondary'} size={'sm'} disabled={submitting} onClick={onModalDismissed}>
                        {t('common.cancel', 'Cancel')}
                    </AdminButton>
                    <AdminButton
                        type={'submit'}
                        form={'task-details-modal-form'}
                        variant={'primary'}
                        size={'sm'}
                        loading={submitting}
                    >
                        {task ? t('common.save_changes', 'Save Changes') : t('common.create', 'Create')}
                    </AdminButton>
                </>
            }
        >
            <form id={'task-details-modal-form'} onSubmit={submit} className={'space-y-4'}>
                {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}

                <div className={'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
                    <AdminField label={t('server.schedules.task_action', 'Action')} htmlFor={'task_action'}>
                        <AdminSelect
                            id={'task_action'}
                            value={action}
                            onChange={(e) => handleActionChange(e.target.value)}
                        >
                            <option value={'command'}>Send command</option>
                            <option value={'power'}>Send power action</option>
                            <option value={'backup'}>Create backup</option>
                        </AdminSelect>
                    </AdminField>

                    <AdminField
                        label={t('server.schedules.time_offset', 'Time Offset (seconds)')}
                        htmlFor={'task_offset'}
                        error={fieldErrors.timeOffset}
                    >
                        <AdminInput
                            id={'task_offset'}
                            dir={'ltr'}
                            type={'number'}
                            value={timeOffset}
                            hasError={!!fieldErrors.timeOffset}
                            onChange={(e) => setTimeOffset(e.target.value)}
                            className={'tabular-nums'}
                        />
                    </AdminField>
                </div>

                {action === 'command' ? (
                    <AdminField
                        label={t('server.schedules.payload', 'Payload')}
                        htmlFor={'task_payload'}
                        error={fieldErrors.payload}
                        required
                    >
                        <AdminTextarea
                            id={'task_payload'}
                            dir={'ltr'}
                            rows={4}
                            value={payload}
                            hasError={!!fieldErrors.payload}
                            onChange={(e) => setPayload(e.target.value)}
                            className={'font-mono'}
                            placeholder={'say Server restarting soon...'}
                        />
                    </AdminField>
                ) : action === 'power' ? (
                    <AdminField
                        label={t('server.schedules.task_action', 'Action')}
                        htmlFor={'task_power'}
                        error={fieldErrors.payload}
                    >
                        <AdminSelect
                            id={'task_power'}
                            value={payload || 'start'}
                            onChange={(e) => setPayload(e.target.value)}
                        >
                            <option value={'start'}>{t('server.console.start', 'Start')}</option>
                            <option value={'restart'}>{t('server.console.restart', 'Restart')}</option>
                            <option value={'stop'}>{t('server.console.stop', 'Stop')}</option>
                            <option value={'kill'}>{t('server.console.kill', 'Kill')}</option>
                        </AdminSelect>
                    </AdminField>
                ) : (
                    <AdminField
                        label={t('server.backups.ignored_files', 'Ignored Files & Directories')}
                        htmlFor={'task_ignored'}
                    >
                        <AdminTextarea
                            id={'task_ignored'}
                            dir={'ltr'}
                            rows={4}
                            value={payload}
                            onChange={(e) => setPayload(e.target.value)}
                            className={'font-mono'}
                        />
                    </AdminField>
                )}

                <div className={'rounded-lg border border-white/10 bg-white/[0.03] p-4'}>
                    <AdminSwitch
                        checked={continueOnFailure}
                        onChange={setContinueOnFailure}
                        label={t('server.schedules.continue_on_failure', 'Continue on Failure')}
                    />
                </div>
            </form>
        </AdminModal>
    );
};

export default TaskDetailsModal;
