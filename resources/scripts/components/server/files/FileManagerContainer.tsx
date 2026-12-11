import React, { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { httpErrorToHuman } from '@/api/http';
import Spinner from '@/components/elements/Spinner';
import FileObjectRow from '@/components/server/files/FileObjectRow';
import FileManagerBreadcrumbs from '@/components/server/files/FileManagerBreadcrumbs';
import { FileObject } from '@/api/server/files/loadDirectory';
import NewDirectoryButton from '@/components/server/files/NewDirectoryButton';
import { useLocation } from 'react-router-dom';
import Can from '@/components/elements/Can';
import { ServerError } from '@/components/elements/ScreenBlock';
import { ServerContext } from '@/state/server';
import useFileManagerSwr from '@/plugins/useFileManagerSwr';
import FileManagerStatus from '@/components/server/files/FileManagerStatus';
import MassActionsBar from '@/components/server/files/MassActionsBar';
import UploadButton from '@/components/server/files/UploadButton';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import { useStoreActions } from '@/state/hooks';
import ErrorBoundary from '@/components/elements/ErrorBoundary';
import { FileActionCheckbox } from '@/components/server/files/SelectFileCheckbox';
import { hashToPath } from '@/helpers';
import { AdminAlert, AdminLinkButton, AdminPanel } from '@/components/admin/AdminElements';
import style from './style.module.css';

const sortFiles = (files: FileObject[]): FileObject[] => {
    const sortedFiles: FileObject[] = files
        .sort((a, b) => a.name.localeCompare(b.name))
        .sort((a, b) => (a.isFile === b.isFile ? 0 : a.isFile ? 1 : -1));
    return sortedFiles.filter((file, index) => index === 0 || file.name !== sortedFiles[index - 1].name);
};

export default () => {
    const { t } = useTranslation('ui');
    const id = ServerContext.useStoreState((state) => state.server.data!.id);
    const { hash } = useLocation();
    const { data: files, error, mutate } = useFileManagerSwr();
    const directory = ServerContext.useStoreState((state) => state.files.directory);
    const clearFlashes = useStoreActions((actions) => actions.flashes.clearFlashes);
    const setDirectory = ServerContext.useStoreActions((actions) => actions.files.setDirectory);

    const setSelectedFiles = ServerContext.useStoreActions((actions) => actions.files.setSelectedFiles);
    const selectedFilesLength = ServerContext.useStoreState((state) => state.files.selectedFiles.length);

    useEffect(() => {
        clearFlashes('files');
        setSelectedFiles([]);
        setDirectory(hashToPath(hash));
    }, [hash]);

    useEffect(() => {
        mutate();
    }, [directory]);

    const onSelectAll = (checked: boolean) => {
        setSelectedFiles(checked ? files?.map((file) => file.name) || [] : []);
    };

    if (error) {
        return <ServerError message={httpErrorToHuman(error)} onRetry={() => mutate()} />;
    }

    const allChecked = !!files && files.length > 0 && selectedFilesLength === files.length;

    return (
        <ServerContentBlock title={t('server.files.title', 'File Manager')} showFlashKey={'files'}>
            <header
                className={
                    'border-b border-[#1f1f1f] pb-5 mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between'
                }
            >
                <div className={'min-w-0'}>
                    <h1 className={'text-2xl font-semibold tracking-tight text-[#ededed]'}>
                        {t('server.files.title', 'File Manager')}
                    </h1>
                    <div className={'mt-2'}>
                        <ErrorBoundary>
                            <FileManagerBreadcrumbs />
                        </ErrorBoundary>
                    </div>
                </div>
                <Can action={'file.create'}>
                    <div className={style.manager_actions}>
                        <FileManagerStatus />
                        <NewDirectoryButton />
                        <UploadButton />
                        <AdminLinkButton
                            to={`/server/${id}/files/new${window.location.hash}`}
                            variant={'primary'}
                            size={'sm'}
                        >
                            {t('server.files.new_file', 'New File')}
                        </AdminLinkButton>
                    </div>
                </Can>
            </header>

            {!files ? (
                <Spinner size={'large'} centered />
            ) : (
                <>
                    {files.length > 250 && (
                        <AdminAlert
                            type={'warning'}
                            className={'mb-4'}
                            message={
                                'This directory is too large to display in the browser, limiting the output to the first 250 files.'
                            }
                        />
                    )}
                    <AdminPanel noPadding>
                        <div className={'flex items-center border-b border-[#1f1f1f] text-sm text-[#888888] py-3'}>
                            <div className={'flex-none ps-4 pe-2 flex items-center'}>
                                <FileActionCheckbox
                                    ariaLabel={t('common.all', 'All')}
                                    checked={allChecked}
                                    onChange={onSelectAll}
                                />
                            </div>
                            <div className={'flex-1 px-3 font-medium'}>{t('server.files.name', 'Name')}</div>
                            <div className={'w-28 text-end me-4 hidden sm:block font-medium'}>
                                {t('server.files.size', 'Size')}
                            </div>
                            <div className={'w-44 text-end me-2 hidden md:block font-medium'}>
                                {t('server.files.modified', 'Last Modified')}
                            </div>
                            <div className={'w-12 pe-2'} />
                        </div>

                        {!files.length ? (
                            <div className={'p-8 text-sm text-[#888888] text-center'}>
                                {t('server.files.empty_dir', 'This directory is empty.')}
                            </div>
                        ) : (
                            <div className={'divide-y divide-[#1f1f1f]'}>
                                {sortFiles(files.slice(0, 250)).map((file) => (
                                    <FileObjectRow key={file.key} file={file} />
                                ))}
                            </div>
                        )}
                    </AdminPanel>
                    <MassActionsBar />
                </>
            )}
        </ServerContentBlock>
    );
};
