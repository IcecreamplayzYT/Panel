import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { ServerContext } from '@/state/server';
import Can from '@/components/elements/Can';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import isEqual from 'react-fast-compare';
import Spinner from '@/components/elements/Spinner';
import Features from '@feature/Features';
import Console from '@/components/server/console/Console';
import StatGraphs from '@/components/server/console/StatGraphs';
import PowerButtons from '@/components/server/console/PowerButtons';
import ServerDetailsBlock from '@/components/server/console/ServerDetailsBlock';
import CopyOnClick from '@/components/elements/CopyOnClick';
import { AdminAlert } from '@/components/admin/AdminElements';
import { ip } from '@/lib/formatters';
import { capitalize } from '@/lib/strings';

export type PowerAction = 'start' | 'stop' | 'restart' | 'kill';

const getStatusDotClass = (status: string | null): string => {
    switch (status) {
        case 'running':
            return 'bg-[#22c55e]';
        case 'starting':
        case 'stopping':
            return 'bg-[#eab308]';
        default:
            return 'bg-[#52525b]';
    }
};

const ServerConsoleContainer = () => {
    const { t } = useTranslation('ui');
    const name = ServerContext.useStoreState((state) => state.server.data!.name);
    const description = ServerContext.useStoreState((state) => state.server.data!.description);
    const status = ServerContext.useStoreState((state) => state.status.value);
    const isInstalling = ServerContext.useStoreState((state) => state.server.isInstalling);
    const isTransferring = ServerContext.useStoreState((state) => state.server.data!.isTransferring);
    const eggFeatures = ServerContext.useStoreState((state) => state.server.data!.eggFeatures, isEqual);
    const isNodeUnderMaintenance = ServerContext.useStoreState((state) => state.server.data!.isNodeUnderMaintenance);
    const allocation = ServerContext.useStoreState((state) => {
        const match = state.server.data!.allocations.find((a) => a.isDefault);
        return !match ? null : `${match.alias || ip(match.ip)}:${match.port}`;
    });

    const translatedStatus = (() => {
        switch (status) {
            case 'running':
                return t('dashboard.status_running', 'Running');
            case 'starting':
                return t('dashboard.status_starting', 'Starting');
            case 'stopping':
                return t('dashboard.status_stopping', 'Stopping');
            case 'offline':
            case null:
                return t('dashboard.status_offline', 'Offline');
            default:
                return capitalize(status);
        }
    })();

    return (
        <ServerContentBlock title={t('server.console.title', 'Console')}>
            {(isNodeUnderMaintenance || isInstalling || isTransferring) && (
                <AdminAlert
                    type={'warning'}
                    className={'mb-5'}
                    message={
                        isNodeUnderMaintenance
                            ? t(
                                  'server.console.node_maintenance',
                                  'The node hosting this server is currently under maintenance.'
                              )
                            : isInstalling
                            ? t(
                                  'server.console.installing_notice',
                                  'This server is currently running its installation process.'
                              )
                            : t(
                                  'server.console.transferring_notice',
                                  'This server is currently being transferred to another node.'
                              )
                    }
                />
            )}

            <header
                className={
                    'border-b border-[#1f1f1f] pb-5 mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'
                }
            >
                <div className={'min-w-0'}>
                    <div className={'flex items-center gap-2.5'}>
                        <span
                            className={`w-2 h-2 rounded-full shrink-0 ${getStatusDotClass(status)}`}
                            aria-hidden={'true'}
                        />
                        <h1 className={'text-2xl font-semibold tracking-tight text-[#ededed] truncate'}>{name}</h1>
                        <span className={'text-sm text-[#888888] shrink-0'}>{translatedStatus}</span>
                    </div>
                    <div className={'mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#888888]'}>
                        {description && <span className={'truncate max-w-xl'}>{description}</span>}
                        {allocation && (
                            <CopyOnClick text={allocation}>
                                <span
                                    dir={'ltr'}
                                    className={'font-mono tabular-nums text-[#ededed] cursor-pointer hover:underline'}
                                >
                                    {allocation}
                                </span>
                            </CopyOnClick>
                        )}
                    </div>
                </div>

                <Can action={['control.start', 'control.stop', 'control.restart']} matchAny>
                    <PowerButtons className={'flex items-center gap-2 shrink-0'} />
                </Can>
            </header>

            <div className={'grid grid-cols-1 lg:grid-cols-4 gap-4 mb-5'}>
                <div className={'flex lg:col-span-3'}>
                    <Spinner.Suspense>
                        <Console />
                    </Spinner.Suspense>
                </div>
                <ServerDetailsBlock className={'lg:col-span-1'} />
            </div>

            <div className={'grid grid-cols-1 md:grid-cols-3 gap-4'}>
                <Spinner.Suspense>
                    <StatGraphs />
                </Spinner.Suspense>
            </div>

            <Features enabled={eggFeatures} />
        </ServerContentBlock>
    );
};

export default memo(ServerConsoleContainer, isEqual);
