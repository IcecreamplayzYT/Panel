import React, { memo, useCallback, useEffect, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faBoxOpen,
    faCopy,
    faEllipsisH,
    faFileArchive,
    faFileCode,
    faFileDownload,
    faLevelUpAlt,
    faPencilAlt,
    faTrashAlt,
    IconDefinition,
} from '@fortawesome/free-solid-svg-icons';
import RenameFileModal from '@/components/server/files/RenameFileModal';
import { ServerContext } from '@/state/server';
import { join } from 'pathe';
import deleteFiles from '@/api/server/files/deleteFiles';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import copyFile from '@/api/server/files/copyFile';
import Can from '@/components/elements/Can';
import getFileDownloadUrl from '@/api/server/files/getFileDownloadUrl';
import useFlash from '@/plugins/useFlash';
import { FileObject } from '@/api/server/files/loadDirectory';
import useFileManagerSwr from '@/plugins/useFileManagerSwr';
import useEventListener from '@/plugins/useEventListener';
import compressFiles from '@/api/server/files/compressFiles';
import decompressFiles from '@/api/server/files/decompressFiles';
import isEqual from 'react-fast-compare';
import ChmodFileModal from '@/components/server/files/ChmodFileModal';
import { AdminConfirmModal } from '@/components/admin/AdminElements';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';

type ModalType = 'rename' | 'move' | 'chmod';

interface MenuActionRowProps {
    icon: IconDefinition;
    title: string;
    danger?: boolean;
    onClick: () => void;
}

const MenuActionRow: React.FC<MenuActionRowProps> = ({ icon, title, danger, onClick }) => (
    <button
        type={'button'}
        onClick={onClick}
        className={classNames(
            'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm text-start transition-colors',
            danger ? 'text-[#ff6166] hover:bg-[#ff6166]/15' : 'text-white/90 hover:bg-white/10 hover:text-white'
        )}
    >
        <FontAwesomeIcon
            icon={icon}
            className={classNames('w-3.5 h-3.5 shrink-0', danger ? 'text-[#ff6166]' : 'text-white/35')}
            fixedWidth
        />
        <span>{title}</span>
    </button>
);

const FileDropdownMenu = ({ file }: { file: FileObject }) => {
    const { t } = useTranslation('ui');
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const [menuPos, setMenuPos] = useState<{ top?: number; bottom?: number; left?: number; right?: number } | null>(
        null
    );
    const [showSpinner, setShowSpinner] = useState(false);
    const [modal, setModal] = useState<ModalType | null>(null);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const { mutate } = useFileManagerSwr();
    const { clearAndAddHttpError, clearFlashes } = useFlash();
    const directory = ServerContext.useStoreState((state) => state.files.directory);

    const openAtTrigger = useCallback(() => {
        const el = triggerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';
        const horizontalPos = isRtl
            ? { left: Math.max(8, rect.left) }
            : { right: Math.max(8, window.innerWidth - rect.right) };

        if (spaceBelow < 240 && rect.top > spaceBelow) {
            setMenuPos({
                bottom: Math.max(8, window.innerHeight - rect.top + 6),
                ...horizontalPos,
            });
        } else {
            setMenuPos({ top: rect.bottom + 6, ...horizontalPos });
        }
    }, []);

    useEventListener(`pterodactyl:files:ctx:${file.key}`, (e: CustomEvent) => {
        const clientX = typeof e.detail === 'number' ? e.detail : null;
        if (clientX !== null && triggerRef.current) {
            const rect = triggerRef.current.getBoundingClientRect();
            const left = Math.min(clientX, window.innerWidth - 208);
            const spaceBelow = window.innerHeight - rect.bottom;
            if (spaceBelow < 240 && rect.top > spaceBelow) {
                setMenuPos({ bottom: Math.max(8, window.innerHeight - rect.top + 4), left: Math.max(8, left) });
            } else {
                setMenuPos({ top: rect.bottom + 4, left: Math.max(8, left) });
            }
        } else {
            openAtTrigger();
        }
    });

    useEffect(() => {
        if (!menuPos) return;
        const onPointerDown = (e: MouseEvent) => {
            const target = e.target as Node;
            if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
            setMenuPos(null);
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMenuPos(null);
        };
        const onScroll = () => setMenuPos(null);

        window.addEventListener('mousedown', onPointerDown);
        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('scroll', onScroll, true);
        return () => {
            window.removeEventListener('mousedown', onPointerDown);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('scroll', onScroll, true);
        };
    }, [menuPos]);

    const doDeletion = () => {
        clearFlashes('files');
        mutate((files) => files.filter((f) => f.key !== file.key), false);
        deleteFiles(uuid, directory, [file.name]).catch((error) => {
            mutate();
            clearAndAddHttpError({ key: 'files', error });
        });
    };

    const doCopy = () => {
        setShowSpinner(true);
        clearFlashes('files');
        copyFile(uuid, join(directory, file.name))
            .then(() => mutate())
            .catch((error) => clearAndAddHttpError({ key: 'files', error }))
            .finally(() => setShowSpinner(false));
    };

    const doDownload = () => {
        setShowSpinner(true);
        clearFlashes('files');
        getFileDownloadUrl(uuid, join(directory, file.name))
            .then((url) => {
                // @ts-expect-error this is valid
                window.location = url;
            })
            .catch((error) => clearAndAddHttpError({ key: 'files', error }))
            .finally(() => setShowSpinner(false));
    };

    const doArchive = () => {
        setShowSpinner(true);
        clearFlashes('files');
        compressFiles(uuid, directory, [file.name])
            .then(() => mutate())
            .catch((error) => clearAndAddHttpError({ key: 'files', error }))
            .finally(() => setShowSpinner(false));
    };

    const doUnarchive = () => {
        setShowSpinner(true);
        clearFlashes('files');
        decompressFiles(uuid, directory, file.name)
            .then(() => mutate())
            .catch((error) => clearAndAddHttpError({ key: 'files', error }))
            .finally(() => setShowSpinner(false));
    };

    return (
        <>
            <AdminConfirmModal
                open={showConfirmation}
                onClose={() => setShowConfirmation(false)}
                title={t('server.files.delete_files', 'Delete')}
                description={`${t('common.confirm_action', 'Are you sure you want to proceed?')} (${file.name})`}
                confirmLabel={t('common.delete', 'Delete')}
                onConfirm={() => {
                    setShowConfirmation(false);
                    doDeletion();
                }}
            />

            {modal === 'chmod' && (
                <ChmodFileModal
                    visible
                    appear
                    files={[{ file: file.name, mode: file.modeBits }]}
                    onDismissed={() => setModal(null)}
                />
            )}
            {(modal === 'rename' || modal === 'move') && (
                <RenameFileModal
                    visible
                    appear
                    files={[file.name]}
                    useMoveTerminology={modal === 'move'}
                    onDismissed={() => setModal(null)}
                />
            )}

            <SpinnerOverlay visible={showSpinner} fixed size={'large'} />

            <button
                ref={triggerRef}
                type={'button'}
                aria-label={`${t('common.actions', 'Actions')}: ${file.name}`}
                onClick={(e) => {
                    e.stopPropagation();
                    if (menuPos) {
                        setMenuPos(null);
                    } else {
                        openAtTrigger();
                    }
                }}
                className={
                    'px-3 py-2 text-[#888888] hover:text-[#ededed] transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-white rounded-md'
                }
            >
                <FontAwesomeIcon icon={faEllipsisH} />
            </button>

            {menuPos &&
                typeof document !== 'undefined' &&
                ReactDOM.createPortal(
                    <div
                        ref={menuRef}
                        style={{
                            position: 'fixed',
                            top: menuPos.top,
                            bottom: menuPos.bottom,
                            left: menuPos.left,
                            right: menuPos.right,
                            zIndex: 80,
                        }}
                        className={
                            'w-48 rounded-xl border border-white/10 bg-[#18181b]/85 backdrop-blur-2xl p-1 shadow-2xl'
                        }
                    >
                        <Can action={'file.update'}>
                            <MenuActionRow
                                onClick={() => {
                                    setMenuPos(null);
                                    setModal('rename');
                                }}
                                icon={faPencilAlt}
                                title={t('server.files.rename', 'Rename')}
                            />
                            <MenuActionRow
                                onClick={() => {
                                    setMenuPos(null);
                                    setModal('move');
                                }}
                                icon={faLevelUpAlt}
                                title={t('server.files.move', 'Move')}
                            />
                            <MenuActionRow
                                onClick={() => {
                                    setMenuPos(null);
                                    setModal('chmod');
                                }}
                                icon={faFileCode}
                                title={t('server.files.permissions', 'Permissions')}
                            />
                        </Can>
                        {file.isFile && (
                            <Can action={'file.create'}>
                                <MenuActionRow
                                    onClick={() => {
                                        setMenuPos(null);
                                        doCopy();
                                    }}
                                    icon={faCopy}
                                    title={t('server.files.copy', 'Copy')}
                                />
                            </Can>
                        )}
                        {file.isArchiveType() ? (
                            <Can action={'file.create'}>
                                <MenuActionRow
                                    onClick={() => {
                                        setMenuPos(null);
                                        doUnarchive();
                                    }}
                                    icon={faBoxOpen}
                                    title={t('server.files.decompress', 'Unarchive')}
                                />
                            </Can>
                        ) : (
                            <Can action={'file.archive'}>
                                <MenuActionRow
                                    onClick={() => {
                                        setMenuPos(null);
                                        doArchive();
                                    }}
                                    icon={faFileArchive}
                                    title={t('server.files.compress', 'Archive')}
                                />
                            </Can>
                        )}
                        {file.isFile && (
                            <MenuActionRow
                                onClick={() => {
                                    setMenuPos(null);
                                    doDownload();
                                }}
                                icon={faFileDownload}
                                title={t('server.files.download', 'Download')}
                            />
                        )}
                        <Can action={'file.delete'}>
                            <div className={'my-1 h-px bg-white/[0.06]'} />
                            <MenuActionRow
                                onClick={() => {
                                    setMenuPos(null);
                                    setShowConfirmation(true);
                                }}
                                icon={faTrashAlt}
                                title={t('server.files.delete_files', 'Delete')}
                                danger
                            />
                        </Can>
                    </div>,
                    document.body
                )}
        </>
    );
};

export default memo(FileDropdownMenu, isEqual);
