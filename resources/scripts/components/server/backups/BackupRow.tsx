import React from 'react';
import { useTranslation } from 'react-i18next';
import { format, formatDistanceToNow } from 'date-fns';
import Spinner from '@/components/elements/Spinner';
import { bytesToString } from '@/lib/formatters';
import Can from '@/components/elements/Can';
import useWebsocketEvent from '@/plugins/useWebsocketEvent';
import BackupContextMenu from '@/components/server/backups/BackupContextMenu';
import getServerBackups from '@/api/swr/getServerBackups';
import { ServerBackup } from '@/api/server/types';
import { SocketEvent } from '@/components/server/events';
import classNames from 'classnames';

interface Props {
    backup: ServerBackup;
    className?: string;
}

export default ({ backup, className }: Props) => {
    const { t } = useTranslation('ui');
    const { mutate } = getServerBackups();

    useWebsocketEvent(`${SocketEvent.BACKUP_COMPLETED}:${backup.uuid}` as SocketEvent, (data) => {
        try {
            const parsed = JSON.parse(data);

            mutate(
                (data) => ({
                    ...data,
                    items: data.items.map((b) =>
                        b.uuid !== backup.uuid
                            ? b
                            : {
                                  ...b,
                                  isSuccessful: parsed.is_successful || true,
                                  checksum: (parsed.checksum_type || '') + ':' + (parsed.checksum || ''),
                                  bytes: parsed.file_size || 0,
                                  completedAt: new Date(),
                              }
                    ),
                }),
                false
            );
        } catch (e) {
            console.warn(e);
        }
    });

    const isPending = backup.completedAt === null;
    const isFailed = !isPending && !backup.isSuccessful;

    return (
        <div
            className={classNames(
                'px-5 py-4 flex flex-wrap md:flex-nowrap items-center justify-between gap-4 hover:bg-[#111111] transition-colors',
                className
            )}
        >
            <div className={'flex items-center gap-3.5 min-w-0 flex-1'}>
                <div className={'shrink-0 flex items-center justify-center w-5'}>
                    {isPending ? (
                        <Spinner size={'small'} />
                    ) : (
                        <span
                            className={classNames(
                                'w-2 h-2 rounded-full',
                                isFailed ? 'bg-[#ff6166]' : backup.isLocked ? 'bg-[#f5a623]' : 'bg-[#22c55e]'
                            )}
                        />
                    )}
                </div>
                <div className={'min-w-0 flex-1'}>
                    <div className={'flex items-center gap-3 min-w-0'}>
                        <p className={'text-sm font-medium text-[#ededed] truncate'}>{backup.name}</p>
                        {isFailed && (
                            <span className={'text-sm text-[#ff6166] shrink-0'}>
                                {t('server.backups.backup_failed', 'Failed')}
                            </span>
                        )}
                        {!isPending && backup.isLocked && (
                            <span className={'text-sm text-[#f5a623] shrink-0'}>
                                {t('server.backups.locked', 'Locked')}
                            </span>
                        )}
                        {!isPending && backup.isSuccessful && (
                            <span
                                dir={'ltr'}
                                className={'text-sm text-[#888888] tabular-nums shrink-0 hidden sm:inline'}
                            >
                                {bytesToString(backup.bytes)}
                            </span>
                        )}
                    </div>
                    {backup.checksum && (
                        <p className={'mt-0.5 text-sm text-[#666666] font-mono text-start'}>
                            <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                {backup.checksum}
                            </span>
                        </p>
                    )}
                </div>
            </div>

            <div className={'flex items-center gap-6 shrink-0'}>
                <div className={'text-end'}>
                    <p
                        title={format(backup.createdAt, 'ddd, MMMM do, yyyy HH:mm:ss')}
                        className={'text-sm text-[#ededed] tabular-nums'}
                    >
                        {formatDistanceToNow(backup.createdAt, { includeSeconds: true, addSuffix: true })}
                    </p>
                    <p className={'text-sm text-[#888888] mt-0.5'}>{t('common.created_at', 'Created')}</p>
                </div>

                <Can action={['backup.download', 'backup.restore', 'backup.delete']} matchAny>
                    <div className={'shrink-0'}>
                        {isPending ? <div className={'w-20'} /> : <BackupContextMenu backup={backup} />}
                    </div>
                </Can>
            </div>
        </div>
    );
};
