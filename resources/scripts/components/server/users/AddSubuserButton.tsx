import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import EditSubuserModal from '@/components/server/users/EditSubuserModal';
import { AdminButton } from '@/components/admin/AdminElements';

export default () => {
    const { t } = useTranslation('ui');
    const [visible, setVisible] = useState(false);

    return (
        <>
            <EditSubuserModal visible={visible} onModalDismissed={() => setVisible(false)} />
            <AdminButton variant={'primary'} size={'sm'} onClick={() => setVisible(true)}>
                {t('server.users.invite_user', 'New User')}
            </AdminButton>
        </>
    );
};
