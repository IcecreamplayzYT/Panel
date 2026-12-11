import React, { useEffect, useState } from 'react';
import { join } from 'pathe';
import renameFiles from '@/api/server/files/renameFiles';
import { ServerContext } from '@/state/server';
import useFileManagerSwr from '@/plugins/useFileManagerSwr';
import useFlash from '@/plugins/useFlash';
import { AdminButton, AdminField, AdminInput, AdminModal } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

interface OwnProps {
    visible: boolean;
    appear?: boolean;
    onDismissed: () => void;
    files: string[];
    useMoveTerminology?: boolean;
}

const RenameFileModal = ({ files, useMoveTerminology, visible, onDismissed }: OwnProps) => {
    const { t } = useTranslation('ui');
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const { mutate } = useFileManagerSwr();
    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const directory = ServerContext.useStoreState((state) => state.files.directory);
    const setSelectedFiles = ServerContext.useStoreActions((actions) => actions.files.setSelectedFiles);

    const [name, setName] = useState(files.length > 1 ? '' : files[0] || '');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (visible) {
            setName(files.length > 1 ? '' : files[0] || '');
        }
    }, [visible, files]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return;
        setSubmitting(true);
        clearFlashes('files');

        const len = name.split('/').length;
        if (files.length === 1) {
            if (!useMoveTerminology && len === 1) {
                mutate((data) => data.map((f) => (f.name === files[0] ? { ...f, name } : f)), false);
            } else if (useMoveTerminology || len > 1) {
                mutate((data) => data.filter((f) => f.name !== files[0]), false);
            }
        }

        const data =
            useMoveTerminology && files.length > 1
                ? files.map((f) => ({ from: f, to: join(name, f) }))
                : files.map((f) => ({ from: f, to: name }));

        renameFiles(uuid, directory, data)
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
            title={useMoveTerminology ? t('server.files.move', 'Move') : t('server.files.rename', 'Rename')}
            size={'md'}
            footer={
                <>
                    <AdminButton variant={'secondary'} size={'sm'} disabled={submitting} onClick={onDismissed}>
                        {t('common.cancel', 'Cancel')}
                    </AdminButton>
                    <AdminButton
                        type={'submit'}
                        form={'rename-file-modal-form'}
                        variant={'primary'}
                        size={'sm'}
                        loading={submitting}
                    >
                        {useMoveTerminology ? t('server.files.move', 'Move') : t('server.files.rename', 'Rename')}
                    </AdminButton>
                </>
            }
        >
            <form id={'rename-file-modal-form'} onSubmit={submit} className={'space-y-3'}>
                <AdminField label={t('server.files.file_name', 'File Name')} htmlFor={'file_name'} required>
                    <AdminInput
                        id={'file_name'}
                        dir={'ltr'}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoFocus
                        required
                    />
                </AdminField>
                {useMoveTerminology && (
                    <p className={'text-sm text-[#888888] break-all'}>
                        <code className={'font-mono text-[#ededed]'} dir={'ltr'}>
                            /home/container/{join(directory, name).replace(/^(\.\.\/|\/)+/, '')}
                        </code>
                    </p>
                )}
            </form>
        </AdminModal>
    );
};

export default RenameFileModal;
