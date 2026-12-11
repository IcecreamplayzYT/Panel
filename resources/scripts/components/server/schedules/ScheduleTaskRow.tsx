import React, { useState } from 'react';
import { Schedule, Task } from '@/api/server/schedules/getServerSchedules';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCode, faFileArchive, faToggleOn, IconDefinition } from '@fortawesome/free-solid-svg-icons';
import deleteScheduleTask from '@/api/server/schedules/deleteScheduleTask';
import { httpErrorToHuman } from '@/api/http';
import TaskDetailsModal from '@/components/server/schedules/TaskDetailsModal';
import Can from '@/components/elements/Can';
import useFlash from '@/plugins/useFlash';
import { ServerContext } from '@/state/server';
import { AdminButton, AdminConfirmModal } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

interface Props {
    schedule: Schedule;
    task: Task;
}

const getActionDetails = (action: string): [string, IconDefinition] => {
    switch (action) {
        case 'command':
            return ['Send Command', faCode];
        case 'power':
            return ['Send Power Action', faToggleOn];
        case 'backup':
            return ['Create Backup', faFileArchive];
        default:
            return ['Unknown Action', faCode];
    }
};

export default ({ schedule, task }: Props) => {
    const { t } = useTranslation('ui');
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const { clearFlashes, addError } = useFlash();
    const [visible, setVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const appendSchedule = ServerContext.useStoreActions((actions) => actions.schedules.appendSchedule);

    const onConfirmDeletion = () => {
        setIsLoading(true);
        clearFlashes('schedules');
        deleteScheduleTask(uuid, schedule.id, task.id)
            .then(() =>
                appendSchedule({
                    ...schedule,
                    tasks: schedule.tasks.filter((t) => t.id !== task.id),
                })
            )
            .catch((error) => {
                console.error(error);
                setIsLoading(false);
                addError({ message: httpErrorToHuman(error), key: 'schedules' });
            });
    };

    const [title, icon] = getActionDetails(task.action);

    return (
        <div
            className={
                'flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 hover:bg-[#0f0f0f] transition-colors'
            }
        >
            <TaskDetailsModal
                schedule={schedule}
                task={task}
                visible={isEditing}
                onModalDismissed={() => setIsEditing(false)}
            />
            <AdminConfirmModal
                open={visible}
                onClose={() => !isLoading && setVisible(false)}
                title={t('common.delete', 'Delete')}
                description={t('common.confirm_action', 'Are you sure you want to proceed?')}
                confirmLabel={t('common.delete', 'Delete')}
                loading={isLoading}
                onConfirm={onConfirmDeletion}
            />

            <div className={'flex items-start gap-3.5 min-w-0 flex-1'}>
                <div className={'mt-0.5 text-[#888888] shrink-0'}>
                    <FontAwesomeIcon icon={icon} className={'w-4 h-4'} fixedWidth />
                </div>
                <div className={'min-w-0 flex-1'}>
                    <div className={'flex flex-wrap items-center gap-x-3 gap-y-1'}>
                        <span className={'text-sm font-medium text-[#ededed]'}>{title}</span>
                        {task.sequenceId > 1 && task.timeOffset > 0 && (
                            <span className={'text-sm text-[#888888] tabular-nums'} dir={'ltr'}>
                                +{task.timeOffset}s
                            </span>
                        )}
                        {task.continueOnFailure && (
                            <span className={'text-sm text-[#f5a623]'}>
                                {t('server.schedules.continue_on_failure', 'Continue on Failure')}
                            </span>
                        )}
                    </div>
                    {task.payload && (
                        <div className={'mt-2'}>
                            {task.action === 'backup' && (
                                <p className={'text-xs text-[#888888] mb-1'}>
                                    {t('server.backups.ignored_files', 'Ignored Files & Directories')}:
                                </p>
                            )}
                            <pre
                                dir={'ltr'}
                                className={
                                    'font-mono text-sm text-[#ededed] bg-[#000000] border border-[#1f1f1f] rounded-md px-3 py-1.5 whitespace-pre-wrap break-all inline-block max-w-full'
                                }
                            >
                                {task.payload}
                            </pre>
                        </div>
                    )}
                </div>
            </div>

            <div className={'flex items-center gap-1.5 shrink-0'}>
                <Can action={'schedule.update'}>
                    <AdminButton variant={'secondary'} size={'sm'} onClick={() => setIsEditing(true)}>
                        {t('common.edit', 'Edit')}
                    </AdminButton>
                    <AdminButton variant={'danger'} size={'sm'} onClick={() => setVisible(true)}>
                        {t('common.delete', 'Delete')}
                    </AdminButton>
                </Can>
            </div>
        </div>
    );
};
