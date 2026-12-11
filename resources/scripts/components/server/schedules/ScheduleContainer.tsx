import React, { useEffect, useState } from 'react';
import getServerSchedules from '@/api/server/schedules/getServerSchedules';
import { ServerContext } from '@/state/server';
import Spinner from '@/components/elements/Spinner';
import { Link, useRouteMatch } from 'react-router-dom';
import FlashMessageRender from '@/components/FlashMessageRender';
import ScheduleRow from '@/components/server/schedules/ScheduleRow';
import { httpErrorToHuman } from '@/api/http';
import EditScheduleModal from '@/components/server/schedules/EditScheduleModal';
import Can from '@/components/elements/Can';
import useFlash from '@/plugins/useFlash';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import { AdminButton, AdminPanel } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

export default () => {
    const { t } = useTranslation('ui');
    const match = useRouteMatch();

    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const { clearFlashes, addError } = useFlash();
    const [loading, setLoading] = useState(true);
    const [visible, setVisible] = useState(false);

    const schedules = ServerContext.useStoreState((state) => state.schedules.data);
    const setSchedules = ServerContext.useStoreActions((actions) => actions.schedules.setSchedules);

    useEffect(() => {
        clearFlashes('schedules');
        getServerSchedules(uuid)
            .then((items) => setSchedules(items))
            .catch((error) => {
                addError({ message: httpErrorToHuman(error), key: 'schedules' });
                console.error(error);
            })
            .then(() => setLoading(false));
    }, []);

    return (
        <ServerContentBlock title={t('server.schedules.title', 'Schedules')}>
            <FlashMessageRender byKey={'schedules'} className={'mb-4'} />

            <header
                className={
                    'border-b border-[#1f1f1f] pb-5 mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'
                }
            >
                <div className={'min-w-0'}>
                    <h1 className={'text-2xl font-semibold tracking-tight text-[#ededed]'}>
                        {t('server.schedules.title', 'Schedules')}
                    </h1>
                    <p className={'mt-1 text-sm text-[#888888]'}>
                        {t(
                            'server.schedules.subtitle',
                            'Automate server commands, power actions, and backups with cron schedules.'
                        )}
                    </p>
                </div>
                <Can action={'schedule.create'}>
                    <EditScheduleModal visible={visible} onModalDismissed={() => setVisible(false)} />
                    <AdminButton variant={'primary'} size={'sm'} onClick={() => setVisible(true)}>
                        {t('server.schedules.create_schedule', 'Create Schedule')}
                    </AdminButton>
                </Can>
            </header>

            {!schedules.length && loading ? (
                <Spinner size={'large'} centered />
            ) : (
                <AdminPanel noPadding>
                    {schedules.length === 0 ? (
                        <div className={'p-8 text-sm text-[#888888] text-center'}>
                            {t('server.schedules.no_schedules', 'No schedules configured for this server.')}
                        </div>
                    ) : (
                        <div className={'divide-y divide-[#1f1f1f]'}>
                            {schedules.map((schedule) => (
                                <Link
                                    key={schedule.id}
                                    to={`${match.url}/${schedule.id}`}
                                    className={'block no-underline hover:bg-[#0f0f0f] transition-colors'}
                                >
                                    <ScheduleRow schedule={schedule} />
                                </Link>
                            ))}
                        </div>
                    )}
                </AdminPanel>
            )}
        </ServerContentBlock>
    );
};
