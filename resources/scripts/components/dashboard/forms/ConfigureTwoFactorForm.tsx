import React, { useEffect, useState } from 'react';
import { useStoreState } from 'easy-peasy';
import { useTranslation } from 'react-i18next';
import { ApplicationStore } from '@/state';
import SetupTOTPDialog from '@/components/dashboard/forms/SetupTOTPDialog';
import RecoveryTokensDialog from '@/components/dashboard/forms/RecoveryTokensDialog';
import DisableTOTPDialog from '@/components/dashboard/forms/DisableTOTPDialog';
import { useFlashKey } from '@/plugins/useFlash';
import { AdminButton } from '@/components/admin/AdminElements';
import classNames from 'classnames';

export default () => {
    const { t } = useTranslation('ui');
    const [tokens, setTokens] = useState<string[]>([]);
    const [visible, setVisible] = useState<'enable' | 'disable' | null>(null);
    const isEnabled = useStoreState((state: ApplicationStore) => state.user.data!.useTotp);
    const { clearAndAddHttpError } = useFlashKey('account:two-step');

    useEffect(() => {
        return () => {
            clearAndAddHttpError();
        };
    }, [visible]);

    const onTokens = (nextTokens: string[]) => {
        setTokens(nextTokens);
        setVisible(null);
    };

    return (
        <div className={'space-y-5 text-start'}>
            <SetupTOTPDialog open={visible === 'enable'} onClose={() => setVisible(null)} onTokens={onTokens} />
            <RecoveryTokensDialog tokens={tokens} open={tokens.length > 0} onClose={() => setTokens([])} />
            <DisableTOTPDialog open={visible === 'disable'} onClose={() => setVisible(null)} />

            <div className={'flex items-center gap-2 text-sm font-medium text-[#ededed]'}>
                <span
                    className={classNames('w-2 h-2 rounded-full shrink-0', isEnabled ? 'bg-[#22c55e]' : 'bg-[#52525b]')}
                />
                <span>{isEnabled ? t('common.enabled') : t('common.disabled')}</span>
            </div>

            <p className={'text-sm text-[#888888] leading-relaxed'}>
                {isEnabled ? t('account.two_factor_enabled') : t('account.two_factor_disabled')}
            </p>

            <div>
                {isEnabled ? (
                    <AdminButton variant={'danger'} onClick={() => setVisible('disable')}>
                        {t('account.disable_2fa')}
                    </AdminButton>
                ) : (
                    <AdminButton variant={'primary'} onClick={() => setVisible('enable')}>
                        {t('account.enable_2fa')}
                    </AdminButton>
                )}
            </div>
        </div>
    );
};
