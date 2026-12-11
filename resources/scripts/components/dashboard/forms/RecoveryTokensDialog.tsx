import React from 'react';
import { useTranslation } from 'react-i18next';
import CopyOnClick from '@/components/elements/CopyOnClick';
import { AdminAlert, AdminButton, AdminModal } from '@/components/admin/AdminElements';

interface RecoveryTokenDialogProps {
    tokens: string[];
    open: boolean;
    onClose: () => void;
}

export default ({ tokens, open, onClose }: RecoveryTokenDialogProps) => {
    const { t } = useTranslation('ui');
    const grouped: [string, string][] = [];
    tokens.forEach((token, index) => {
        if (index % 2 === 0) {
            grouped.push([token, tokens[index + 1] || '']);
        }
    });

    return (
        <AdminModal
            open={open}
            onClose={onClose}
            title={t('account.recovery_tokens')}
            size={'md'}
            footer={
                <AdminButton variant={'primary'} size={'sm'} onClick={onClose}>
                    {t('common.close')}
                </AdminButton>
            }
        >
            <div className={'space-y-4'}>
                <CopyOnClick text={tokens.join('\n')} showInNotification={false}>
                    <pre
                        dir={'ltr'}
                        className={
                            'bg-white/[0.06] border border-white/10 rounded-lg p-4 font-mono text-sm text-[#ededed] tabular-nums cursor-pointer overflow-x-auto'
                        }
                    >
                        {grouped.map((value) => (
                            <span key={value.join('_')} className={'block leading-relaxed'}>
                                {value[0]}
                                {value[1] ? `    ${value[1]}` : ''}
                            </span>
                        ))}
                    </pre>
                </CopyOnClick>
                <AdminAlert type={'warning'} message={t('account.api_key_created')} />
            </div>
        </AdminModal>
    );
};
