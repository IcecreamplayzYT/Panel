import React, { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Spinner from '@/components/elements/Spinner';
import useFlash from '@/plugins/useFlash';
import Can from '@/components/elements/Can';
import CreateBackupButton from '@/components/server/backups/CreateBackupButton';
import FlashMessageRender from '@/components/FlashMessageRender';
import BackupRow from '@/components/server/backups/BackupRow';
import getServerBackups, { Context as ServerBackupContext } from '@/api/swr/getServerBackups';
import { ServerContext } from '@/state/server';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import Pagination from '@/components/elements/Pagination';

const BackupContainer = () => {
    const { t } = useTranslation('ui');
    const { page, setPage } = useContext(ServerBackupContext);
    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const { data: backups, error, isValidating } = getServerBackups();

    const backupLimit = ServerContext.useStoreState((state) => state.server.data!.featureLimits.backups);

    useEffect(() => {
        if (!error) {
            clearFlashes('backups');

            return;
        }

        clearAndAddHttpError({ error, key: 'backups' });
    }, [error]);

    if (!backups || (error && isValidating)) {
        return <Spinner size={'large'} centered />;
    }

    return (
        <ServerContentBlock title={t('server.backups.title', 'Backups')}>
            <div
                className={
                    'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#1f1f1f] pb-5 mb-6'
                }
            >
                <div>
                    <h1 className={'text-2xl font-semibold tracking-tight text-[#ededed]'}>
                        {t('server.backups.title', 'Backups')}
                    </h1>
                    <p className={'mt-1 text-sm text-[#888888] tabular-nums'}>
                        {backupLimit === 0
                            ? t('server.backups.subtitle', 'Create, lock, download, and restore server backups.')
                            : `${backups.backupCount} / ${backupLimit}`}
                    </p>
                </div>
                <Can action={'backup.create'}>
                    {backupLimit > 0 && backupLimit > backups.backupCount && (
                        <div className={'shrink-0'}>
                            <CreateBackupButton />
                        </div>
                    )}
                </Can>
            </div>

            <FlashMessageRender byKey={'backups'} className={'mb-4'} />

            <Pagination data={backups} onPageSelect={setPage}>
                {({ items }) => (
                    <div
                        className={
                            'bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl divide-y divide-[#1f1f1f] overflow-hidden'
                        }
                    >
                        {!items.length ? (
                            <div className={'py-12 px-5 text-center text-sm text-[#888888]'}>
                                {backupLimit === 0
                                    ? t('server.backups.no_backups', 'No backups have been created for this server.')
                                    : page > 1
                                    ? t('common.no_results', 'No results found.')
                                    : t('server.backups.no_backups', 'No backups have been created for this server.')}
                            </div>
                        ) : (
                            items.map((backup) => <BackupRow key={backup.uuid} backup={backup} />)
                        )}
                    </div>
                )}
            </Pagination>
        </ServerContentBlock>
    );
};

export default () => {
    const [page, setPage] = useState<number>(1);
    return (
        <ServerBackupContext.Provider value={{ page, setPage }}>
            <BackupContainer />
        </ServerBackupContext.Provider>
    );
};
