import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ServerContext } from '@/state/server';
import reinstallServer from '@/api/server/reinstallServer';
import { Actions, useStoreActions } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import { httpErrorToHuman } from '@/api/http';
import { Dialog } from '@/components/elements/dialog';
import { AdminButton, AdminPanel } from '@/components/admin/AdminElements';

export default () => {
    const { t } = useTranslation('ui');
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const skipScripts = ServerContext.useStoreState((state) => state.server.data!.skipScripts);
    const [modalVisible, setModalVisible] = useState(false);
    const { addFlash, clearFlashes } = useStoreActions((actions: Actions<ApplicationStore>) => actions.flashes);

    const reinstall = () => {
        clearFlashes('settings');
        reinstallServer(uuid)
            .then(() => {
                addFlash({
                    key: 'settings',
                    type: 'success',
                    message: 'Your server has begun the reinstallation process.',
                });
            })
            .catch((error) => {
                console.error(error);

                addFlash({ key: 'settings', type: 'error', message: httpErrorToHuman(error) });
            })
            .then(() => setModalVisible(false));
    };

    useEffect(() => {
        clearFlashes();
    }, []);

    if (skipScripts) {
        return (
            <AdminPanel title={t('server.settings.reinstall_server', 'Reinstall Server')}>
                <p className={'text-sm text-[#888888] leading-relaxed'}>
                    Reinstalling this server has been disabled because it is configured to skip its egg&apos;s install
                    script.
                </p>
            </AdminPanel>
        );
    }

    return (
        <AdminPanel
            title={t('server.settings.reinstall_server', 'Reinstall Server')}
            footer={
                <div className={'flex justify-end w-full'}>
                    <AdminButton variant={'danger'} size={'sm'} onClick={() => setModalVisible(true)}>
                        {t('server.settings.reinstall_server', 'Reinstall Server')}
                    </AdminButton>
                </div>
            }
        >
            <Dialog.Confirm
                open={modalVisible}
                title={t('server.settings.reinstall_server', 'Reinstall Server')}
                confirm={t('common.confirm', 'Confirm')}
                onClose={() => setModalVisible(false)}
                onConfirmed={reinstall}
            >
                {t(
                    'server.settings.reinstall_confirm',
                    'Reinstalling will stop the server and re-run its installation script. Some files may be overwritten.'
                )}
            </Dialog.Confirm>
            <p className={'text-sm text-[#888888] leading-relaxed'}>
                {t(
                    'server.settings.reinstall_confirm',
                    'Reinstalling will stop the server and re-run its installation script. Some files may be overwritten.'
                )}
            </p>
        </AdminPanel>
    );
};
