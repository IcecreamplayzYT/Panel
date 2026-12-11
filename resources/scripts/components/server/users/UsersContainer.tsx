import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ServerContext } from '@/state/server';
import { Actions, useStoreActions, useStoreState } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import Spinner from '@/components/elements/Spinner';
import AddSubuserButton from '@/components/server/users/AddSubuserButton';
import UserRow from '@/components/server/users/UserRow';
import FlashMessageRender from '@/components/FlashMessageRender';
import getServerSubusers from '@/api/server/users/getServerSubusers';
import { httpErrorToHuman } from '@/api/http';
import Can from '@/components/elements/Can';
import ServerContentBlock from '@/components/elements/ServerContentBlock';

export default () => {
    const { t } = useTranslation('ui');
    const [loading, setLoading] = useState(true);

    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const subusers = ServerContext.useStoreState((state) => state.subusers.data);
    const setSubusers = ServerContext.useStoreActions((actions) => actions.subusers.setSubusers);

    const permissions = useStoreState((state: ApplicationStore) => state.permissions.data);
    const getPermissions = useStoreActions((actions: Actions<ApplicationStore>) => actions.permissions.getPermissions);
    const { addError, clearFlashes } = useStoreActions((actions: Actions<ApplicationStore>) => actions.flashes);

    useEffect(() => {
        clearFlashes('users');
        getServerSubusers(uuid)
            .then((subusers) => {
                setSubusers(subusers);
                setLoading(false);
            })
            .catch((error) => {
                console.error(error);
                addError({ key: 'users', message: httpErrorToHuman(error) });
            });
    }, []);

    useEffect(() => {
        getPermissions().catch((error) => {
            addError({ key: 'users', message: httpErrorToHuman(error) });
            console.error(error);
        });
    }, []);

    if (!subusers.length && (loading || !Object.keys(permissions).length)) {
        return <Spinner size={'large'} centered />;
    }

    return (
        <ServerContentBlock title={t('server.users.title', 'Users')}>
            <div
                className={
                    'flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#1f1f1f] pb-5 mb-6'
                }
            >
                <div>
                    <h1 className={'text-2xl font-semibold tracking-tight text-[#ededed]'}>
                        {t('server.users.title', 'Users')}
                    </h1>
                    <p className={'mt-1 text-sm text-[#888888]'}>
                        {t('server.users.subtitle', 'Invite subusers and configure granular server permissions.')}
                    </p>
                </div>
                <Can action={'user.create'}>
                    <div className={'shrink-0'}>
                        <AddSubuserButton />
                    </div>
                </Can>
            </div>

            <FlashMessageRender byKey={'users'} className={'mb-4'} />

            <div
                className={'bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl divide-y divide-[#1f1f1f] overflow-hidden'}
            >
                {!subusers.length ? (
                    <div className={'py-12 px-5 text-center text-sm text-[#888888]'}>
                        {t('server.users.no_users', 'No additional users have access to this server.')}
                    </div>
                ) : (
                    subusers.map((subuser) => <UserRow key={subuser.uuid} subuser={subuser} />)
                )}
            </div>
        </ServerContentBlock>
    );
};
