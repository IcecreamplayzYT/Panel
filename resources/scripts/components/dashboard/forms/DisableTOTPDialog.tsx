import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import disableAccountTwoFactor from '@/api/account/disableAccountTwoFactor';
import { useFlashKey } from '@/plugins/useFlash';
import { useStoreActions } from '@/state/hooks';
import { AdminButton, AdminField, AdminInput, AdminModal } from '@/components/admin/AdminElements';
import DashboardFlash from '@/components/dashboard/DashboardFlash';

interface Props {
    open: boolean;
    onClose: () => void;
}

export default ({ open, onClose }: Props) => {
    const { t } = useTranslation('ui');
    const [submitting, setSubmitting] = useState(false);
    const [password, setPassword] = useState('');
    const { clearAndAddHttpError } = useFlashKey('account:two-step');
    const updateUserData = useStoreActions((actions) => actions.user.updateUserData);

    useEffect(() => {
        if (!open) {
            setPassword('');
            setSubmitting(false);
        }
    }, [open]);

    const submit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (submitting || !password.length) return;

        setSubmitting(true);
        clearAndAddHttpError();
        disableAccountTwoFactor(password)
            .then(() => {
                updateUserData({ useTotp: false });
                onClose();
            })
            .catch(clearAndAddHttpError)
            .then(() => setSubmitting(false));
    };

    return (
        <AdminModal
            open={open}
            onClose={() => !submitting && onClose()}
            title={t('account.disable_2fa')}
            description={t('common.confirm_action')}
            size={'md'}
            footer={
                <>
                    <AdminButton variant={'secondary'} size={'sm'} disabled={submitting} onClick={onClose}>
                        {t('common.cancel')}
                    </AdminButton>
                    <AdminButton
                        type={'submit'}
                        form={'disable-totp-form'}
                        variant={'danger'}
                        size={'sm'}
                        loading={submitting}
                        disabled={submitting || !password.length}
                    >
                        {t('account.disable_2fa')}
                    </AdminButton>
                </>
            }
        >
            <form id={'disable-totp-form'} onSubmit={submit} className={'space-y-4'}>
                <DashboardFlash byKey={'account:two-step'} />
                <AdminField label={t('account.current_password')} htmlFor={'totp-password'}>
                    <AdminInput
                        id={'totp-password'}
                        type={'password'}
                        dir={'ltr'}
                        autoComplete={'current-password'}
                        value={password}
                        onChange={(e) => setPassword(e.currentTarget.value)}
                    />
                </AdminField>
            </form>
        </AdminModal>
    );
};
