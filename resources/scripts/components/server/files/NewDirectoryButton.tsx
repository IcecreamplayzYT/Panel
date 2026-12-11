import React, { useEffect, useState } from 'react';
import { ServerContext } from '@/state/server';
import { join, normalize } from 'pathe';
import createDirectory from '@/api/server/files/createDirectory';
import { FileObject } from '@/api/server/files/loadDirectory';
import { useFlashKey } from '@/plugins/useFlash';
import useFileManagerSwr from '@/plugins/useFileManagerSwr';
import { WithClassname } from '@/components/types';
import { useTranslation } from 'react-i18next';
import {
    AdminAlert,
    AdminButton,
    AdminField,
    AdminInput,
    AdminModal,
    extractApiErrors,
} from '@/components/admin/AdminElements';

const displayNameForDirectory = (name: string): string =>
    normalize(name)
        .replace(/^(\.\.\/|\/)+/, '')
        .split('/', 1)[0] || name;

const generateDirectoryData = (name: string): FileObject => {
    const displayName = displayNameForDirectory(name);

    return {
        key: `dir_${displayName}`,
        name: displayName,
        mode: 'drwxr-xr-x',
        modeBits: '0755',
        size: 0,
        isFile: false,
        isSymlink: false,
        mimetype: '',
        createdAt: new Date(),
        modifiedAt: new Date(),
        isArchiveType: () => false,
        isEditable: () => false,
    };
};

export default ({ className }: WithClassname) => {
    const { t } = useTranslation('ui');
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const directory = ServerContext.useStoreState((state) => state.files.directory);
    const { mutate } = useFileManagerSwr();
    const { clearAndAddHttpError } = useFlashKey('files:directory-modal');

    const [open, setOpen] = useState(false);
    const [directoryName, setDirectoryName] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (open) {
            setDirectoryName('');
            setError(null);
            clearAndAddHttpError();
        }
    }, [open]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!directoryName.trim()) {
            setError('A valid directory name must be provided.');
            return;
        }
        setSubmitting(true);
        setError(null);

        createDirectory(uuid, directory, directoryName.trim())
            .then(() => mutate((data) => [...data, generateDirectoryData(directoryName.trim())], false))
            .then(() => setOpen(false))
            .catch((err) => {
                setError(extractApiErrors(err).message);
            })
            .finally(() => setSubmitting(false));
    };

    return (
        <>
            <AdminModal
                open={open}
                onClose={() => !submitting && setOpen(false)}
                title={t('server.files.new_directory', 'New Folder')}
                size={'md'}
                footer={
                    <>
                        <AdminButton
                            variant={'secondary'}
                            size={'sm'}
                            disabled={submitting}
                            onClick={() => setOpen(false)}
                        >
                            {t('common.cancel', 'Cancel')}
                        </AdminButton>
                        <AdminButton
                            type={'submit'}
                            form={'create-directory-form'}
                            variant={'primary'}
                            size={'sm'}
                            loading={submitting}
                        >
                            {t('common.create', 'Create')}
                        </AdminButton>
                    </>
                }
            >
                <form id={'create-directory-form'} onSubmit={submit} className={'space-y-3'}>
                    {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}
                    <AdminField
                        label={t('server.files.directory_name', 'Directory Name')}
                        htmlFor={'directoryName'}
                        required
                    >
                        <AdminInput
                            id={'directoryName'}
                            dir={'ltr'}
                            value={directoryName}
                            onChange={(e) => setDirectoryName(e.target.value)}
                            autoFocus
                            required
                        />
                    </AdminField>
                    <p className={'text-sm text-[#888888] break-all'}>
                        <code className={'font-mono text-[#ededed]'} dir={'ltr'}>
                            /home/container/{join(directory, directoryName).replace(/^(\.\.\/|\/)+/, '')}
                        </code>
                    </p>
                </form>
            </AdminModal>
            <AdminButton variant={'secondary'} size={'sm'} onClick={() => setOpen(true)} className={className}>
                {t('server.files.new_directory', 'New Folder')}
            </AdminButton>
        </>
    );
};
