import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TrashIcon } from '@heroicons/react/outline';
import { useFlashKey } from '@/plugins/useFlash';
import { deleteSSHKey, useSSHKeys } from '@/api/account/ssh-keys';
import { AdminButton, AdminConfirmModal } from '@/components/admin/AdminElements';

export default ({ name, fingerprint }: { name: string; fingerprint: string }) => {
    const { t } = useTranslation('ui');
    const { clearAndAddHttpError } = useFlashKey('account');
    const [visible, setVisible] = useState(false);
    const { mutate } = useSSHKeys();

    const onClick = () => {
        clearAndAddHttpError();
        setVisible(false);

        Promise.all([
            mutate((data) => data?.filter((value) => value.fingerprint !== fingerprint), false),
            deleteSSHKey(fingerprint),
        ]).catch((error) => {
            mutate(undefined, true).catch(console.error);
            clearAndAddHttpError(error);
        });
    };

    return (
        <>
            <AdminConfirmModal
                open={visible}
                title={t('account.remove_ssh_key')}
                description={`${t('common.confirm_action')} (${name})`}
                confirmLabel={t('common.delete')}
                onConfirm={onClick}
                onClose={() => setVisible(false)}
            />
            <AdminButton
                variant={'danger'}
                size={'sm'}
                aria-label={`${t('common.delete')} ${name}`}
                onClick={() => setVisible(true)}
            >
                <TrashIcon className={'w-4 h-4'} />
                <span className={'hidden sm:inline'}>{t('common.delete')}</span>
            </AdminButton>
        </>
    );
};
