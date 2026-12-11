import React, { useEffect, useState } from 'react';
import { fileBitsToString } from '@/helpers';
import useFileManagerSwr from '@/plugins/useFileManagerSwr';
import chmodFiles from '@/api/server/files/chmodFiles';
import { ServerContext } from '@/state/server';
import useFlash from '@/plugins/useFlash';
import { AdminButton, AdminField, AdminInput, AdminModal } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

interface File {
    file: string;
    mode: string;
}

interface OwnProps {
    visible: boolean;
    appear?: boolean;
    onDismissed: () => void;
    files: File[];
}

const ChmodFileModal = ({ files, visible, onDismissed }: OwnProps) => {
    const { t } = useTranslation('ui');
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const { mutate } = useFileManagerSwr();
    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const directory = ServerContext.useStoreState((state) => state.files.directory);
    const setSelectedFiles = ServerContext.useStoreActions((actions) => actions.files.setSelectedFiles);

    const [mode, setMode] = useState(files.length > 1 ? '' : files[0]?.mode || '');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (visible) {
            setMode(files.length > 1 ? '' : files[0]?.mode || '');
        }
    }, [visible, files]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!mode.trim()) return;
        setSubmitting(true);
        clearFlashes('files');

        mutate(
            (data) =>
                data.map((f) =>
                    f.name === files[0].file ? { ...f, mode: fileBitsToString(mode, !f.isFile), modeBits: mode } : f
                ),
            false
        );

        const data = files.map((f) => ({ file: f.file, mode }));

        chmodFiles(uuid, directory, data)
            .then((): Promise<any> => (files.length > 0 ? mutate() : Promise.resolve()))
            .then(() => setSelectedFiles([]))
            .catch((error) => {
                mutate();
                clearAndAddHttpError({ key: 'files', error });
            })
            .finally(() => {
                setSubmitting(false);
                onDismissed();
            });
    };

    return (
        <AdminModal
            open={visible}
            onClose={() => !submitting && onDismissed()}
            title={t('server.files.permissions', 'Permissions')}
            size={'md'}
            footer={
                <>
                    <AdminButton variant={'secondary'} size={'sm'} disabled={submitting} onClick={onDismissed}>
                        {t('common.cancel', 'Cancel')}
                    </AdminButton>
                    <AdminButton
                        type={'submit'}
                        form={'chmod-file-modal-form'}
                        variant={'primary'}
                        size={'sm'}
                        loading={submitting}
                    >
                        {t('common.update', 'Update')}
                    </AdminButton>
                </>
            }
        >
            <form id={'chmod-file-modal-form'} onSubmit={submit}>
                <AdminField label={t('server.files.permissions', 'Permissions')} htmlFor={'file_mode'} required>
                    <AdminInput
                        id={'file_mode'}
                        dir={'ltr'}
                        value={mode}
                        onChange={(e) => setMode(e.target.value)}
                        className={'font-mono tabular-nums'}
                        autoFocus
                        required
                    />
                </AdminField>
            </form>
        </AdminModal>
    );
};

export default ChmodFileModal;
