import React from 'react';
import { useTranslation } from 'react-i18next';
import CopyOnClick from '@/components/elements/CopyOnClick';
import { AdminAlert, AdminButton, AdminModal } from '@/components/admin/AdminElements';

interface Props {
    apiKey: string;
    visible: boolean;
    onModalDismissed: () => void;
}

const ApiKeyModal: React.FC<Props> = ({ apiKey, visible, onModalDismissed }) => {
    const { t } = useTranslation('ui');

    return (
        <AdminModal
            open={visible}
            onClose={onModalDismissed}
            title={t('account.api_title')}
            description={t('account.api_key_created')}
            size={'md'}
            footer={
                <AdminButton type={'button'} variant={'primary'} size={'sm'} onClick={onModalDismissed}>
                    {t('common.close')}
                </AdminButton>
            }
        >
            <div className={'space-y-4'}>
                <CopyOnClick text={apiKey}>
                    <pre
                        dir={'ltr'}
                        className={
                            'overflow-x-auto text-sm bg-white/[0.06] border border-white/10 rounded-lg py-3 px-4 font-mono text-[#ededed] cursor-pointer select-all'
                        }
                    >
                        <code>{apiKey}</code>
                    </pre>
                </CopyOnClick>
                <AdminAlert type={'info'} message={t('account.api_key_created')} />
            </div>
        </AdminModal>
    );
};

ApiKeyModal.displayName = 'ApiKeyModal';

export default ApiKeyModal;
