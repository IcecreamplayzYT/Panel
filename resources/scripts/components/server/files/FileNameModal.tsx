import React, { useEffect, useState } from 'react';
import { ServerContext } from '@/state/server';
import { join } from 'pathe';
import { AdminButton, AdminField, AdminInput, AdminModal } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

interface Props {
    visible: boolean;
    onDismissed: () => void;
    onFileNamed: (name: string) => void;
}

export default ({ onFileNamed, onDismissed, visible }: Props) => {
    const { t } = useTranslation('ui');
    const directory = ServerContext.useStoreState((state) => state.files.directory);
    const [fileName, setFileName] = useState('');
    const [error, setError] = useState<string | undefined>();

    useEffect(() => {
        if (visible) {
            setFileName('');
            setError(undefined);
        }
    }, [visible]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!fileName.trim()) {
            setError('A file name must be provided.');
            return;
        }
        onFileNamed(join(directory, fileName.trim()));
    };

    return (
        <AdminModal
            open={visible}
            onClose={onDismissed}
            title={t('server.files.create_file', 'Create File')}
            size={'md'}
            footer={
                <>
                    <AdminButton variant={'secondary'} size={'sm'} onClick={onDismissed}>
                        {t('common.cancel', 'Cancel')}
                    </AdminButton>
                    <AdminButton type={'submit'} form={'file-name-modal-form'} variant={'primary'} size={'sm'}>
                        {t('server.files.create_file', 'Create File')}
                    </AdminButton>
                </>
            }
        >
            <form id={'file-name-modal-form'} onSubmit={submit}>
                <AdminField
                    label={t('server.files.file_name', 'File Name')}
                    htmlFor={'fileName'}
                    required
                    error={error}
                >
                    <AdminInput
                        id={'fileName'}
                        dir={'ltr'}
                        value={fileName}
                        hasError={!!error}
                        onChange={(e) => setFileName(e.target.value)}
                        placeholder={'example.txt'}
                        autoFocus
                    />
                </AdminField>
            </form>
        </AdminModal>
    );
};
