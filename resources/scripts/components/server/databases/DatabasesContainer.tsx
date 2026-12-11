import React, { useEffect, useState } from 'react';
import getServerDatabases from '@/api/server/databases/getServerDatabases';
import { ServerContext } from '@/state/server';
import { httpErrorToHuman } from '@/api/http';
import FlashMessageRender from '@/components/FlashMessageRender';
import DatabaseRow from '@/components/server/databases/DatabaseRow';
import Spinner from '@/components/elements/Spinner';
import CreateDatabaseButton from '@/components/server/databases/CreateDatabaseButton';
import Can from '@/components/elements/Can';
import useFlash from '@/plugins/useFlash';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import { useDeepMemoize } from '@/plugins/useDeepMemoize';
import { AdminPanel } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

export default () => {
    const { t } = useTranslation('ui');
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const databaseLimit = ServerContext.useStoreState((state) => state.server.data!.featureLimits.databases);

    const { addError, clearFlashes } = useFlash();
    const [loading, setLoading] = useState(true);

    const databases = useDeepMemoize(ServerContext.useStoreState((state) => state.databases.data));
    const setDatabases = ServerContext.useStoreActions((state) => state.databases.setDatabases);

    useEffect(() => {
        setLoading(!databases.length);
        clearFlashes('databases');

        getServerDatabases(uuid)
            .then((dbs) => setDatabases(dbs))
            .catch((error) => {
                console.error(error);
                addError({ key: 'databases', message: httpErrorToHuman(error) });
            })
            .then(() => setLoading(false));
    }, []);

    return (
        <ServerContentBlock title={t('server.databases.title', 'Databases')}>
            <FlashMessageRender byKey={'databases'} className={'mb-4'} />

            <header
                className={
                    'border-b border-[#1f1f1f] pb-5 mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'
                }
            >
                <div className={'min-w-0'}>
                    <h1 className={'text-2xl font-semibold tracking-tight text-[#ededed]'}>
                        {t('server.databases.title', 'Databases')}
                    </h1>
                    <p className={'mt-1 text-sm text-[#888888] tabular-nums'}>
                        {databaseLimit > 0
                            ? t('server.databases.limit_notice', {
                                  used: databases.length,
                                  limit: databaseLimit,
                                  defaultValue: `${databases.length} of ${databaseLimit} databases allocated.`,
                              })
                            : t('server.databases.no_databases', 'No databases have been created for this server.')}
                    </p>
                </div>
                <Can action={'database.create'}>
                    {databaseLimit > 0 && databaseLimit !== databases.length && <CreateDatabaseButton />}
                </Can>
            </header>

            {!databases.length && loading ? (
                <Spinner size={'large'} centered />
            ) : (
                <AdminPanel noPadding>
                    {databases.length === 0 ? (
                        <div className={'p-8 text-sm text-[#888888] text-center'}>
                            {t('server.databases.no_databases', 'No databases have been created for this server.')}
                        </div>
                    ) : (
                        <div className={'overflow-x-auto'}>
                            <table className={'w-full text-start border-collapse'}>
                                <thead>
                                    <tr className={'border-b border-[#1f1f1f] text-sm text-[#888888]'}>
                                        <th className={'py-3 px-5 font-medium'}>
                                            {t('server.databases.database_name', 'Database Name')}
                                        </th>
                                        <th className={'py-3 px-5 font-medium hidden md:table-cell'}>
                                            {t('server.databases.host', 'Endpoint')}
                                        </th>
                                        <th className={'py-3 px-5 font-medium hidden md:table-cell'}>
                                            {t('server.databases.connections_from', 'Connections From')}
                                        </th>
                                        <th className={'py-3 px-5 font-medium hidden sm:table-cell'}>
                                            {t('server.databases.username', 'Username')}
                                        </th>
                                        <th className={'py-3 px-5 font-medium text-end'}>
                                            {t('common.actions', 'Actions')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                    {databases.map((database) => (
                                        <DatabaseRow key={database.id} database={database} />
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </AdminPanel>
            )}
        </ServerContentBlock>
    );
};
