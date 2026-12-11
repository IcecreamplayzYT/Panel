import React, { useEffect, useState } from 'react';
import Fade from '@/components/elements/Fade';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import useFileManagerSwr from '@/plugins/useFileManagerSwr';
import useFlash from '@/plugins/useFlash';
import compressFiles from '@/api/server/files/compressFiles';
import { ServerContext } from '@/state/server';
import deleteFiles from '@/api/server/files/deleteFiles';
import RenameFileModal from '@/components/server/files/RenameFileModal';
import Portal from '@/components/elements/Portal';
import { AdminButton, AdminConfirmModal } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

const MassActionsBar = () => {
    const { t } = useTranslation('ui');
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);

    const { mutate } = useFileManagerSwr();
    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const [loading, setLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [showConfirm, setShowConfirm] = useState(false);
    const [showMove, setShowMove] = useState(false);
    const directory = ServerContext.useStoreState((state) => state.files.directory);

    const selectedFiles = ServerContext.useStoreState((state) => state.files.selectedFiles);
    const setSelectedFiles = ServerContext.useStoreActions((actions) => actions.files.setSelectedFiles);

    useEffect(() => {
        if (!loading) setLoadingMessage('');
    }, [loading]);

    const onClickCompress = () => {
        setLoading(true);
        clearFlashes('files');
        setLoadingMessage('Archiving files...');

        compressFiles(uuid, directory, selectedFiles)
            .then(() => mutate())
            .then(() => setSelectedFiles([]))
            .catch((error) => clearAndAddHttpError({ key: 'files', error }))
            .then(() => setLoading(false));
    };

    const onClickConfirmDeletion = () => {
        setLoading(true);
        setShowConfirm(false);
        clearFlashes('files');
        setLoadingMessage('Deleting files...');

        deleteFiles(uuid, directory, selectedFiles)
            .then(() => {
                mutate((files) => files.filter((f) => selectedFiles.indexOf(f.name) < 0), false);
                setSelectedFiles([]);
            })
            .catch((error) => {
                mutate();
                clearAndAddHttpError({ key: 'files', error });
            })
            .then(() => setLoading(false));
    };

    return (
        <div className={'pointer-events-none fixed bottom-0 z-20 left-0 right-0 flex justify-center'}>
            <SpinnerOverlay visible={loading} size={'large'} fixed>
                {loadingMessage}
            </SpinnerOverlay>
            <AdminConfirmModal
                open={showConfirm}
                onClose={() => setShowConfirm(false)}
                title={t('server.files.mass_delete', 'Delete Selected')}
                description={`${t('common.confirm_action', 'Are you sure you want to proceed?')} (${
                    selectedFiles.length
                })`}
                confirmLabel={t('common.delete', 'Delete')}
                onConfirm={onClickConfirmDeletion}
            />
            {showMove && (
                <RenameFileModal
                    files={selectedFiles}
                    visible
                    appear
                    useMoveTerminology
                    onDismissed={() => setShowMove(false)}
                />
            )}
            <Portal>
                <div className={'pointer-events-none fixed bottom-0 mb-6 flex justify-center w-full z-50 px-4'}>
                    <Fade timeout={75} in={selectedFiles.length > 0} unmountOnExit>
                        <div
                            className={
                                'flex items-center gap-2 pointer-events-auto rounded-xl px-4 py-2.5 bg-[#121215]/90 backdrop-blur-2xl border border-white/10 shadow-2xl'
                            }
                        >
                            <span className={'text-sm text-[#888888] me-2 tabular-nums'}>{selectedFiles.length}</span>
                            <AdminButton variant={'secondary'} size={'sm'} onClick={() => setShowMove(true)}>
                                {t('server.files.move', 'Move')}
                            </AdminButton>
                            <AdminButton variant={'secondary'} size={'sm'} onClick={onClickCompress}>
                                {t('server.files.compress', 'Archive')}
                            </AdminButton>
                            <AdminButton variant={'danger'} size={'sm'} onClick={() => setShowConfirm(true)}>
                                {t('common.delete', 'Delete')}
                            </AdminButton>
                        </div>
                    </Fade>
                </div>
            </Portal>
        </div>
    );
};

export default MassActionsBar;
