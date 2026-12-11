import React, { useEffect, useState } from 'react';
import { ServerContext } from '@/state/server';
import { CloudUploadIcon, XIcon } from '@heroicons/react/solid';
import Tooltip from '@/components/elements/tooltip/Tooltip';
import { AdminButton, AdminModal } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

const svgProps = {
    cx: 16,
    cy: 16,
    r: 14,
    strokeWidth: 3,
    fill: 'none',
    stroke: 'currentColor',
};

const Spinner = ({ progress, className }: { progress: number; className?: string }) => (
    <svg viewBox={'0 0 32 32'} className={className}>
        <circle {...svgProps} className={'opacity-25'} />
        <circle
            {...svgProps}
            stroke={'white'}
            strokeDasharray={28 * Math.PI}
            className={'rotate-[-90deg] origin-[50%_50%] transition-[stroke-dashoffset] duration-300'}
            style={{ strokeDashoffset: ((100 - progress) / 100) * 28 * Math.PI }}
        />
    </svg>
);

export default () => {
    const { t } = useTranslation('ui');
    const [open, setOpen] = useState(false);

    const cancelFileUpload = ServerContext.useStoreActions((actions) => actions.files.cancelFileUpload);
    const clearFileUploads = ServerContext.useStoreActions((actions) => actions.files.clearFileUploads);
    const uploads = ServerContext.useStoreState((state) =>
        Object.entries(state.files.uploads).sort(([a], [b]) => a.localeCompare(b))
    );

    const count = uploads.length;
    const progress = {
        uploaded: uploads.reduce((acc, [, file]) => acc + file.loaded, 0),
        total: uploads.reduce((acc, [, file]) => acc + file.total, 0),
    };

    useEffect(() => {
        if (count === 0) {
            setOpen(false);
        }
    }, [count]);

    return (
        <>
            {count > 0 && (
                <Tooltip content={`${count} files are uploading, click to view`}>
                    <button
                        type={'button'}
                        className={
                            'relative flex items-center justify-center w-9 h-9 rounded-md border border-[#262626] bg-[#0a0a0a] hover:bg-[#141414] text-[#ededed] transition-colors'
                        }
                        onClick={() => setOpen(true)}
                    >
                        <Spinner
                            progress={progress.total > 0 ? (progress.uploaded / progress.total) * 100 : 0}
                            className={'w-6 h-6'}
                        />
                        <CloudUploadIcon className={'h-3 w-3 absolute'} />
                    </button>
                </Tooltip>
            )}

            <AdminModal
                open={open}
                onClose={() => setOpen(false)}
                title={t('server.files.upload', 'Upload')}
                size={'md'}
                footer={
                    <>
                        <AdminButton variant={'danger'} size={'sm'} onClick={() => clearFileUploads()}>
                            {t('common.clear', 'Clear')}
                        </AdminButton>
                        <AdminButton variant={'secondary'} size={'sm'} onClick={() => setOpen(false)}>
                            {t('common.close', 'Close')}
                        </AdminButton>
                    </>
                }
            >
                <div className={'space-y-2'}>
                    {uploads.map(([name, file]) => {
                        const pct = file.total > 0 ? Math.floor((file.loaded / file.total) * 100) : 0;
                        return (
                            <div
                                key={name}
                                className={
                                    'flex items-center gap-3 bg-[#0a0a0a] border border-[#1f1f1f] px-3 py-2.5 rounded-lg'
                                }
                            >
                                <Tooltip content={`${pct}%`} placement={'left'}>
                                    <div className={'flex-shrink-0'}>
                                        <Spinner progress={pct} className={'w-5 h-5'} />
                                    </div>
                                </Tooltip>
                                <code className={'flex-1 truncate font-mono text-sm text-[#ededed]'} dir={'ltr'}>
                                    {name}
                                </code>
                                <span className={'text-xs text-[#888888] tabular-nums'}>{pct}%</span>
                                <button
                                    type={'button'}
                                    onClick={() => cancelFileUpload(name)}
                                    aria-label={`${t('common.cancel', 'Cancel')} ${name}`}
                                    className={'text-[#888888] hover:text-[#ededed] transition-colors'}
                                >
                                    <XIcon className={'w-4 h-4'} />
                                </button>
                            </div>
                        );
                    })}
                </div>
            </AdminModal>
        </>
    );
};
