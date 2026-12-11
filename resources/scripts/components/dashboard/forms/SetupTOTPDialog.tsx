import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import getTwoFactorTokenData, { TwoFactorTokenData } from '@/api/account/getTwoFactorTokenData';
import { useFlashKey } from '@/plugins/useFlash';
import QRCode from 'qrcode.react';
import Spinner from '@/components/elements/Spinner';
import CopyOnClick from '@/components/elements/CopyOnClick';
import enableAccountTwoFactor from '@/api/account/enableAccountTwoFactor';
import { Actions, useStoreActions } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import { AdminButton, AdminField, AdminInput, AdminModal } from '@/components/admin/AdminElements';
import DashboardFlash from '@/components/dashboard/DashboardFlash';

interface Props {
    open: boolean;
    onClose: () => void;
    onTokens: (tokens: string[]) => void;
}

export default ({ open, onClose, onTokens }: Props) => {
    const { t } = useTranslation('ui');
    const [submitting, setSubmitting] = useState(false);
    const [value, setValue] = useState('');
    const [password, setPassword] = useState('');
    const [token, setToken] = useState<TwoFactorTokenData | null>(null);
    const { clearAndAddHttpError } = useFlashKey('account:two-step');
    const updateUserData = useStoreActions((actions: Actions<ApplicationStore>) => actions.user.updateUserData);

    useEffect(() => {
        if (!open) {
            setValue('');
            setPassword('');
            setSubmitting(false);
            return;
        }
        setToken(null);
        getTwoFactorTokenData()
            .then(setToken)
            .catch((error) => clearAndAddHttpError(error));
    }, [open]);

    const submit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        e.stopPropagation();

        if (submitting) return;

        setSubmitting(true);
        clearAndAddHttpError();
        enableAccountTwoFactor(value, password)
            .then((tokens) => {
                updateUserData({ useTotp: true });
                onTokens(tokens);
            })
            .catch((error) => {
                clearAndAddHttpError(error);
                setSubmitting(false);
            });
    };

    const canSubmit = Boolean(token && value.length === 6 && password.length > 0 && !submitting);

    return (
        <AdminModal
            open={open}
            onClose={() => !submitting && onClose()}
            title={t('account.setup_2fa_title')}
            description={t('account.scan_qr')}
            size={'md'}
            footer={
                <>
                    <AdminButton variant={'secondary'} size={'sm'} disabled={submitting} onClick={onClose}>
                        {t('common.cancel')}
                    </AdminButton>
                    <AdminButton
                        type={'submit'}
                        form={'enable-totp-form'}
                        size={'sm'}
                        loading={submitting}
                        disabled={!canSubmit}
                    >
                        {t('account.enable_2fa')}
                    </AdminButton>
                </>
            }
        >
            <form id={'enable-totp-form'} onSubmit={submit} className={'space-y-5'}>
                <DashboardFlash byKey={'account:two-step'} />

                <div className={'flex flex-col items-center'}>
                    <div className={'flex items-center justify-center w-48 h-48 p-3 bg-white rounded-xl'}>
                        {!token ? (
                            <Spinner />
                        ) : (
                            <QRCode renderAs={'svg'} value={token.image_url_data} className={'w-full h-full'} />
                        )}
                    </div>
                    <CopyOnClick text={token?.secret}>
                        <button
                            type={'button'}
                            dir={'ltr'}
                            className={
                                'mt-3 font-mono text-sm text-[#ededed] bg-white/[0.06] hover:bg-white/10 px-3 py-1.5 rounded-lg transition-colors tabular-nums'
                            }
                        >
                            {token?.secret.match(/.{1,4}/g)?.join(' ') || t('common.loading')}
                        </button>
                    </CopyOnClick>
                </div>

                <AdminField label={t('auth.auth_code')} htmlFor={'totp-code'}>
                    <AdminInput
                        id={'totp-code'}
                        value={value}
                        onChange={(e) => setValue(e.currentTarget.value)}
                        placeholder={'000000'}
                        type={'text'}
                        dir={'ltr'}
                        inputMode={'numeric'}
                        autoComplete={'one-time-code'}
                        pattern={'\\d{6}'}
                    />
                </AdminField>

                <AdminField label={t('account.current_password')} htmlFor={'totp-enable-password'}>
                    <AdminInput
                        id={'totp-enable-password'}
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
