import React from 'react';
import { useTranslation } from 'react-i18next';
import { ServerContext } from '@/state/server';
import { useStoreState } from 'easy-peasy';
import RenameServerBox from '@/components/server/settings/RenameServerBox';
import FlashMessageRender from '@/components/FlashMessageRender';
import Can from '@/components/elements/Can';
import ReinstallServerBox from '@/components/server/settings/ReinstallServerBox';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import isEqual from 'react-fast-compare';
import CopyOnClick from '@/components/elements/CopyOnClick';
import { ip } from '@/lib/formatters';
import { AdminField, AdminInput, AdminPanel } from '@/components/admin/AdminElements';

export default () => {
    const { t } = useTranslation('ui');
    const username = useStoreState((state) => state.user.data!.username);
    const id = ServerContext.useStoreState((state) => state.server.data!.id);
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const node = ServerContext.useStoreState((state) => state.server.data!.node);
    const sftp = ServerContext.useStoreState((state) => state.server.data!.sftpDetails, isEqual);

    return (
        <ServerContentBlock title={t('server.settings.title', 'Settings')}>
            <div className={'border-b border-[#1f1f1f] pb-5 mb-6'}>
                <h1 className={'text-2xl font-semibold tracking-tight text-[#ededed]'}>
                    {t('server.settings.title', 'Settings')}
                </h1>
                <p className={'mt-1 text-sm text-[#888888]'}>
                    {t('server.settings.subtitle', 'Rename your server, access SFTP credentials, or reinstall.')}
                </p>
            </div>

            <FlashMessageRender byKey={'settings'} className={'mb-4'} />

            <div className={'grid grid-cols-1 lg:grid-cols-2 gap-6'}>
                <div className={'space-y-6'}>
                    <Can action={'file.sftp'}>
                        <AdminPanel
                            title={t('server.settings.sftp_details', 'SFTP Details')}
                            description={'Connect using an SFTP client with your panel password.'}
                            footer={
                                <div className={'flex justify-end w-full'}>
                                    <a
                                        href={`sftp://${username}.${id}@${ip(sftp.ip)}:${sftp.port}`}
                                        className={
                                            'inline-flex items-center justify-center h-8 px-3 text-sm rounded-md bg-[#0a0a0a] text-[#ededed] border border-[#262626] hover:bg-[#141414] hover:border-[#3a3a3a] transition-colors'
                                        }
                                    >
                                        {t('server.settings.launch_sftp', 'Launch SFTP')}
                                    </a>
                                </div>
                            }
                        >
                            <div className={'space-y-4'}>
                                <AdminField label={t('server.settings.sftp_address', 'Server Address')}>
                                    <CopyOnClick text={`sftp://${ip(sftp.ip)}:${sftp.port}`}>
                                        <AdminInput
                                            dir={'ltr'}
                                            type={'text'}
                                            value={`sftp://${ip(sftp.ip)}:${sftp.port}`}
                                            readOnly
                                            className={'font-mono cursor-pointer'}
                                        />
                                    </CopyOnClick>
                                </AdminField>
                                <AdminField label={t('server.settings.sftp_username', 'Username')}>
                                    <CopyOnClick text={`${username}.${id}`}>
                                        <AdminInput
                                            dir={'ltr'}
                                            type={'text'}
                                            value={`${username}.${id}`}
                                            readOnly
                                            className={'font-mono cursor-pointer'}
                                        />
                                    </CopyOnClick>
                                </AdminField>
                                <div className={'border-s-2 border-white/25 ps-3.5 py-1.5'}>
                                    <p className={'text-sm text-[#888888]'}>
                                        Your SFTP password is the same as the password you use to access this panel.
                                    </p>
                                </div>
                            </div>
                        </AdminPanel>
                    </Can>

                    <AdminPanel title={t('server.settings.debug_info', 'Debug Information')} noPadding>
                        <div className={'divide-y divide-[#1f1f1f] text-sm'}>
                            <div className={'px-5 py-3.5 flex items-center justify-between gap-4'}>
                                <span className={'text-[#888888]'}>{t('server.settings.node_name', 'Node')}</span>
                                <code dir={'ltr'} className={'font-mono text-sm text-[#ededed]'}>
                                    {node}
                                </code>
                            </div>
                            <CopyOnClick text={uuid}>
                                <div
                                    className={
                                        'px-5 py-3.5 flex items-center justify-between gap-4 cursor-pointer hover:bg-[#111111] transition-colors'
                                    }
                                >
                                    <span className={'text-[#888888]'}>
                                        {t('server.settings.server_id', 'Server ID')}
                                    </span>
                                    <code dir={'ltr'} className={'font-mono text-sm text-[#ededed] truncate'}>
                                        {uuid}
                                    </code>
                                </div>
                            </CopyOnClick>
                        </div>
                    </AdminPanel>
                </div>

                <div className={'space-y-6'}>
                    <Can action={'settings.rename'}>
                        <RenameServerBox />
                    </Can>
                    <Can action={'settings.reinstall'}>
                        <ReinstallServerBox />
                    </Can>
                </div>
            </div>
        </ServerContentBlock>
    );
};
