import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Can from '@/components/elements/Can';
import { ServerContext } from '@/state/server';
import { PowerAction } from '@/components/server/console/ServerConsoleContainer';
import { AdminButton, AdminConfirmModal } from '@/components/admin/AdminElements';

interface PowerButtonProps {
    className?: string;
}

export default ({ className }: PowerButtonProps) => {
    const { t } = useTranslation('ui');
    const [open, setOpen] = useState(false);
    const status = ServerContext.useStoreState((state) => state.status.value);
    const instance = ServerContext.useStoreState((state) => state.socket.instance);

    const killable = status === 'stopping';
    const onButtonClick = (
        action: PowerAction | 'kill-confirmed',
        e?: React.MouseEvent<HTMLButtonElement, MouseEvent>
    ): void => {
        e?.preventDefault();
        if (action === 'kill') {
            return setOpen(true);
        }

        if (instance) {
            setOpen(false);
            instance.send('set state', action === 'kill-confirmed' ? 'kill' : action);
        }
    };

    useEffect(() => {
        if (status === 'offline') {
            setOpen(false);
        }
    }, [status]);

    return (
        <div className={className}>
            <AdminConfirmModal
                open={open}
                onClose={() => setOpen(false)}
                title={t('server.console.kill', 'Kill')}
                description={t('common.confirm_action', 'Are you sure you want to proceed?')}
                confirmLabel={t('server.console.kill', 'Kill')}
                onConfirm={() => onButtonClick('kill-confirmed')}
            />
            <Can action={'control.start'}>
                <AdminButton
                    variant={'primary'}
                    size={'sm'}
                    className={'flex-1 sm:flex-none'}
                    disabled={status !== 'offline'}
                    onClick={(e) => onButtonClick('start', e)}
                >
                    {t('server.console.start', 'Start')}
                </AdminButton>
            </Can>
            <Can action={'control.restart'}>
                <AdminButton
                    variant={'secondary'}
                    size={'sm'}
                    className={'flex-1 sm:flex-none'}
                    disabled={!status}
                    onClick={(e) => onButtonClick('restart', e)}
                >
                    {t('server.console.restart', 'Restart')}
                </AdminButton>
            </Can>
            <Can action={'control.stop'}>
                <AdminButton
                    variant={'danger'}
                    size={'sm'}
                    className={'flex-1 sm:flex-none'}
                    disabled={status === 'offline'}
                    onClick={(e) => onButtonClick(killable ? 'kill' : 'stop', e)}
                >
                    {killable ? t('server.console.kill', 'Kill') : t('server.console.stop', 'Stop')}
                </AdminButton>
            </Can>
        </div>
    );
};
