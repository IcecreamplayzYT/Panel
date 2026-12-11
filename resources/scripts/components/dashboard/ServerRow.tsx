import React, { useEffect, useRef, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import http from '@/api/http';
import { Server } from '@/api/server/getServer';
import getServerResourceUsage, { ServerPowerState, ServerStats } from '@/api/server/getServerResourceUsage';
import { bytesToString, ip, mbToBytes } from '@/lib/formatters';
import { CircularRing } from '@/components/elements/motion';
import { AdminMenu } from '@/components/admin/AdminElements';
import { DotsHorizontalIcon, PlayIcon, RefreshIcon, StopIcon } from '@heroicons/react/outline';
import classNames from 'classnames';

const isAlarmState = (current: number, limit: number): boolean => limit > 0 && current / (limit * 1024 * 1024) >= 0.9;

type Timer = ReturnType<typeof setInterval>;

export const SERVER_GRID_COLUMNS =
    'lg:grid lg:grid-cols-[minmax(0,1.7fr)_minmax(88px,0.75fr)_minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1fr)_64px] lg:items-center lg:gap-3';

export interface ServerRowProps {
    server: Server;
    className?: string;
    onStatsUpdate?: (uuid: string, status: ServerPowerState | 'suspended' | 'maintenance' | 'unavailable') => void;
}

export default ({ server, className, onStatsUpdate }: ServerRowProps) => {
    const { t } = useTranslation('ui');
    const history = useHistory();
    const interval = useRef<Timer | null>(null);
    const [isSuspended, setIsSuspended] = useState(server.status === 'suspended');
    const [stats, setStats] = useState<ServerStats | null>(null);
    const [sendingPower, setSendingPower] = useState(false);

    const getStats = () =>
        getServerResourceUsage(server.uuid)
            .then((data) => {
                setStats(data);
                onStatsUpdate?.(server.uuid, data.isSuspended ? 'suspended' : data.status);
            })
            .catch((error) => console.error(error));

    const sendPowerSignal = (signal: 'start' | 'restart' | 'stop') => {
        if (sendingPower) return;
        setSendingPower(true);
        http.post(`/api/client/servers/${server.uuid}/power`, { signal })
            .then(() => {
                setTimeout(() => {
                    getStats();
                }, 400);
            })
            .catch((error) => console.error(error))
            .finally(() => setSendingPower(false));
    };

    useEffect(() => {
        const suspended = stats?.isSuspended || server.status === 'suspended';
        setIsSuspended(suspended);
        if (suspended) {
            onStatsUpdate?.(server.uuid, 'suspended');
        } else if (server.isNodeUnderMaintenance) {
            onStatsUpdate?.(server.uuid, 'maintenance');
        }
    }, [stats?.isSuspended, server.status, server.isNodeUnderMaintenance, server.uuid]);

    useEffect(() => {
        if (isSuspended || server.isNodeUnderMaintenance) return;

        getStats().then(() => {
            interval.current = setInterval(() => getStats(), 30000);
        });

        return () => {
            if (interval.current) clearInterval(interval.current);
        };
    }, [isSuspended, server.isNodeUnderMaintenance, server.uuid]);

    const alarms = { cpu: false, memory: false, disk: false };
    if (stats) {
        alarms.cpu = server.limits.cpu === 0 ? false : stats.cpuUsagePercent >= server.limits.cpu * 0.9;
        alarms.memory = isAlarmState(stats.memoryUsageInBytes, server.limits.memory);
        alarms.disk = server.limits.disk === 0 ? false : isAlarmState(stats.diskUsageInBytes, server.limits.disk);
    }

    const diskLimitBytes = server.limits.disk !== 0 ? mbToBytes(server.limits.disk) : 0;
    const memoryLimitBytes = server.limits.memory !== 0 ? mbToBytes(server.limits.memory) : 0;
    const diskLimit = server.limits.disk !== 0 ? bytesToString(diskLimitBytes) : t('common.unlimited');
    const memoryLimit = server.limits.memory !== 0 ? bytesToString(memoryLimitBytes) : t('common.unlimited');
    const cpuLimit = server.limits.cpu !== 0 ? `${server.limits.cpu}%` : t('common.unlimited');

    const defaultAllocation = server.allocations.find((alloc) => alloc.isDefault);
    const endpoint = defaultAllocation
        ? `${defaultAllocation.alias || ip(defaultAllocation.ip)}:${defaultAllocation.port}`
        : null;

    let statusDot = 'bg-[#52525b]';
    let statusText = t('dashboard.status_offline');
    if (isSuspended) {
        statusDot = 'bg-[#ff6166]';
        statusText = server.status === 'suspended' ? t('dashboard.status_suspended') : t('common.error');
    } else if (server.isNodeUnderMaintenance) {
        statusDot = 'bg-[#eab308]';
        statusText = t('server.console.node_maintenance');
    } else if (server.isTransferring) {
        statusDot = 'bg-[#eab308]';
        statusText = t('dashboard.status_transferring');
    } else if (server.status) {
        statusDot = 'bg-[#eab308]';
        statusText =
            server.status === 'installing'
                ? t('dashboard.status_installing')
                : server.status === 'restoring_backup'
                ? t('dashboard.status_restoring')
                : t('dashboard.status_offline');
    } else if (stats?.status === 'running') {
        statusDot = 'bg-[#22c55e]';
        statusText = t('dashboard.status_running');
    } else if (stats?.status === 'starting') {
        statusDot = 'bg-[#eab308]';
        statusText = t('dashboard.status_starting');
    } else if (stats?.status === 'stopping') {
        statusDot = 'bg-[#eab308]';
        statusText = t('dashboard.status_stopping');
    } else if (!stats) {
        statusDot = 'bg-[#52525b]';
        statusText = t('common.loading');
    }

    const showMetrics =
        !!stats && !isSuspended && !server.isNodeUnderMaintenance && !server.isTransferring && !server.status;

    return (
        <div
            onClick={(e) => {
                if ((e.target as HTMLElement).closest('a, button, [role="menu"], [role="menuitem"]')) return;
                history.push(`/server/${server.id}`);
            }}
            className={classNames(
                'px-5 py-4 hover:bg-[#111111]/70 transition-colors flex flex-col gap-4 cursor-pointer',
                SERVER_GRID_COLUMNS,
                className
            )}
        >
            {/* Instance Column */}
            <div className={'min-w-0 flex items-start justify-between gap-3 text-start'}>
                <div className={'min-w-0'}>
                    <Link
                        to={`/server/${server.id}`}
                        className={
                            'block text-sm font-medium text-[#ededed] hover:text-white truncate no-underline focus-visible:outline-none focus-visible:underline'
                        }
                    >
                        {server.name}
                    </Link>
                    <div className={'mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[#888888] tabular-nums'}>
                        <span>{server.node}</span>
                        {endpoint && (
                            <>
                                <span aria-hidden={'true'} className={'text-[#333333]'}>
                                    ·
                                </span>
                                <span dir={'ltr'} className={'font-mono text-[#a1a1aa]'}>
                                    {endpoint}
                                </span>
                            </>
                        )}
                    </div>
                    {!!server.description && (
                        <p className={'mt-1 text-xs text-[#666666] line-clamp-1'}>{server.description}</p>
                    )}
                </div>

                {/* Mobile-only Status */}
                <div className={'flex lg:hidden items-center gap-2 shrink-0 text-sm text-[#ededed]'}>
                    <span className={classNames('w-2 h-2 rounded-full shrink-0', statusDot)} />
                    <span>{statusText}</span>
                </div>
            </div>

            {/* Desktop Status Column */}
            <div className={'hidden lg:flex items-center gap-2 min-w-0 text-sm text-[#ededed]'}>
                <span className={classNames('w-2 h-2 rounded-full shrink-0', statusDot)} />
                <span className={'truncate'}>{statusText}</span>
            </div>

            {/* CPU, Memory, Disk Columns */}
            <div className={'grid grid-cols-1 sm:grid-cols-3 gap-3 lg:contents'}>
                {/* CPU */}
                <div className={'flex items-center gap-2.5 min-w-0'}>
                    {showMetrics ? (
                        <>
                            <CircularRing
                                size={32}
                                strokeWidth={3.5}
                                value={server.limits.cpu > 0 ? stats.cpuUsagePercent : 0}
                                max={server.limits.cpu > 0 ? server.limits.cpu : 100}
                                showCenterText={false}
                                color={alarms.cpu ? '#ff6166' : '#ededed'}
                                trackColor={'#1f1f1f'}
                            />
                            <div className={'min-w-0 text-start'}>
                                <div
                                    className={classNames(
                                        'text-sm font-medium tabular-nums truncate text-start',
                                        alarms.cpu ? 'text-[#ff6166]' : 'text-[#ededed]'
                                    )}
                                >
                                    <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                        {stats.cpuUsagePercent.toFixed(1)}%
                                    </span>
                                </div>
                                <div className={'text-xs text-[#888888] tabular-nums truncate text-start'}>
                                    <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                        <span className={'lg:hidden'}>{t('common.cpu')} · </span>/ {cpuLimit}
                                    </span>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className={'text-xs text-[#666666] tabular-nums text-start'}>
                            <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                <span className={'lg:hidden text-[#888888]'}>{t('common.cpu')}: </span>— / {cpuLimit}
                            </span>
                        </div>
                    )}
                </div>

                {/* Memory */}
                <div className={'flex items-center gap-2.5 min-w-0'}>
                    {showMetrics ? (
                        <>
                            <CircularRing
                                size={32}
                                strokeWidth={3.5}
                                value={memoryLimitBytes > 0 ? stats.memoryUsageInBytes : 0}
                                max={memoryLimitBytes > 0 ? memoryLimitBytes : 100}
                                showCenterText={false}
                                color={alarms.memory ? '#ff6166' : '#ededed'}
                                trackColor={'#1f1f1f'}
                            />
                            <div className={'min-w-0 text-start'}>
                                <div
                                    className={classNames(
                                        'text-sm font-medium tabular-nums truncate text-start',
                                        alarms.memory ? 'text-[#ff6166]' : 'text-[#ededed]'
                                    )}
                                >
                                    <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                        {bytesToString(stats.memoryUsageInBytes)}
                                    </span>
                                </div>
                                <div className={'text-xs text-[#888888] tabular-nums truncate text-start'}>
                                    <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                        <span className={'lg:hidden'}>{t('common.memory')} · </span>/ {memoryLimit}
                                    </span>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className={'text-xs text-[#666666] tabular-nums text-start'}>
                            <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                <span className={'lg:hidden text-[#888888]'}>{t('common.memory')}: </span>— /{' '}
                                {memoryLimit}
                            </span>
                        </div>
                    )}
                </div>

                {/* Disk */}
                <div className={'flex items-center gap-2.5 min-w-0'}>
                    {showMetrics ? (
                        <>
                            <CircularRing
                                size={32}
                                strokeWidth={3.5}
                                value={diskLimitBytes > 0 ? stats.diskUsageInBytes : 0}
                                max={diskLimitBytes > 0 ? diskLimitBytes : 100}
                                showCenterText={false}
                                color={alarms.disk ? '#ff6166' : '#ededed'}
                                trackColor={'#1f1f1f'}
                            />
                            <div className={'min-w-0 text-start'}>
                                <div
                                    className={classNames(
                                        'text-sm font-medium tabular-nums truncate text-start',
                                        alarms.disk ? 'text-[#ff6166]' : 'text-[#ededed]'
                                    )}
                                >
                                    <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                        {bytesToString(stats.diskUsageInBytes)}
                                    </span>
                                </div>
                                <div className={'text-xs text-[#888888] tabular-nums truncate text-start'}>
                                    <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                        <span className={'lg:hidden'}>{t('common.disk')} · </span>/ {diskLimit}
                                    </span>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className={'text-xs text-[#666666] tabular-nums text-start'}>
                            <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                <span className={'lg:hidden text-[#888888]'}>{t('common.disk')}: </span>— / {diskLimit}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* Action Column */}
            <div className={'flex justify-end'} onClick={(e) => e.stopPropagation()}>
                <AdminMenu
                    hideChevron
                    ariaLabel={`${t('common.actions')} ${server.name}`}
                    disabled={
                        sendingPower ||
                        isSuspended ||
                        server.isNodeUnderMaintenance ||
                        server.isTransferring ||
                        !!server.status
                    }
                    label={<DotsHorizontalIcon className={'w-4 h-4'} />}
                    items={[
                        {
                            label: t('dashboard.action_start'),
                            icon: <PlayIcon className={'w-4 h-4'} />,
                            disabled: !stats || stats.status === 'running' || stats.status === 'starting',
                            onClick: () => sendPowerSignal('start'),
                        },
                        {
                            label: t('dashboard.action_restart'),
                            icon: <RefreshIcon className={'w-4 h-4'} />,
                            disabled: !stats || stats.status === 'offline',
                            onClick: () => sendPowerSignal('restart'),
                        },
                        {
                            label: t('dashboard.action_stop'),
                            icon: <StopIcon className={'w-4 h-4'} />,
                            danger: true,
                            disabled: !stats || stats.status === 'offline' || stats.status === 'stopping',
                            onClick: () => sendPowerSignal('stop'),
                        },
                    ]}
                />
            </div>
        </div>
    );
};
