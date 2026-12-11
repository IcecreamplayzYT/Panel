import React from 'react';
import { useTranslation } from 'react-i18next';
import { ServerContext } from '@/state/server';

export default () => {
    const { t } = useTranslation('ui');
    const status = ServerContext.useStoreState((state) => state.server.data?.status || null);
    const isTransferring = ServerContext.useStoreState((state) => state.server.data?.isTransferring || false);
    const isNodeUnderMaintenance = ServerContext.useStoreState(
        (state) => state.server.data?.isNodeUnderMaintenance || false
    );

    const stateInfo =
        status === 'installing' || status === 'install_failed' || status === 'reinstall_failed'
            ? {
                  title:
                      status === 'installing'
                          ? t('dashboard.status_installing', 'Installing')
                          : t('dashboard.status_install_failed', 'Install Failed'),
                  message:
                      status === 'installing'
                          ? t(
                                'server.console.installing_notice',
                                'This server is currently running its installation process.'
                            )
                          : t(
                                'server.console.server_marked_failed',
                                'This server failed during installation and cannot be started.'
                            ),
                  dotClass: status === 'installing' ? 'bg-[#f5a623]' : 'bg-[#ff6166]',
              }
            : status === 'suspended'
            ? {
                  title: t('dashboard.status_suspended', 'Suspended'),
                  message: t('server.console.suspended_notice', 'This server has been suspended by an administrator.'),
                  dotClass: 'bg-[#ff6166]',
              }
            : isNodeUnderMaintenance
            ? {
                  title: t('admin.nodes.maintenance_mode', 'Node under Maintenance'),
                  message: t(
                      'server.console.node_maintenance',
                      'The node hosting this server is currently under maintenance.'
                  ),
                  dotClass: 'bg-[#f5a623]',
              }
            : {
                  title: isTransferring
                      ? t('dashboard.status_transferring', 'Transferring')
                      : t('dashboard.status_restoring', 'Restoring'),
                  message: isTransferring
                      ? t(
                            'server.console.transferring_notice',
                            'This server is currently being transferred to another node.'
                        )
                      : t('server.console.restoring_notice', 'This server is currently restoring from a backup.'),
                  dotClass: 'bg-[#f5a623]',
              };

    return (
        <div className={'flex items-center justify-center py-16 px-4'}>
            <div className={'w-full max-w-md bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl p-6 text-center'}>
                <div className={'inline-flex items-center gap-2 mb-3 text-sm font-medium text-[#ededed]'}>
                    <span className={`w-2 h-2 rounded-full ${stateInfo.dotClass}`} />
                    <span>{stateInfo.title}</span>
                </div>
                <p className={'text-sm text-[#888888] leading-relaxed'}>{stateInfo.message}</p>
            </div>
        </div>
    );
};
