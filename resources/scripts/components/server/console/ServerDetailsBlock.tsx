import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { bytesToString, ip, mbToBytes } from '@/lib/formatters';
import { ServerContext } from '@/state/server';
import { SocketEvent, SocketRequest } from '@/components/server/events';
import UptimeDuration from '@/components/server/UptimeDuration';
import useWebsocketEvent from '@/plugins/useWebsocketEvent';
import classNames from 'classnames';
import { capitalize } from '@/lib/strings';
import CopyOnClick from '@/components/elements/CopyOnClick';
import { CircularRing } from '@/components/elements/motion';

type Stats = Record<'memory' | 'cpu' | 'disk' | 'uptime' | 'rx' | 'tx', number>;

const getRingColor = (value: number, max: number): string => {
    if (!max || max <= 0) return '#ededed';
    const ratio = value / max;
    if (ratio > 0.9) return '#ff6166';
    if (ratio > 0.8) return '#f5a623';
    return '#ededed';
};

const ServerDetailsBlock = ({ className }: { className?: string }) => {
    const { t } = useTranslation('ui');
    const [stats, setStats] = useState<Stats>({ memory: 0, cpu: 0, disk: 0, uptime: 0, tx: 0, rx: 0 });

    const status = ServerContext.useStoreState((state) => state.status.value);
    const connected = ServerContext.useStoreState((state) => state.socket.connected);
    const instance = ServerContext.useStoreState((state) => state.socket.instance);
    const limits = ServerContext.useStoreState((state) => state.server.data!.limits);

    const limitBytes = useMemo(
        () => ({
            cpu: limits?.cpu || 100,
            memory: limits?.memory ? mbToBytes(limits.memory) : 0,
            disk: limits?.disk ? mbToBytes(limits.disk) : 0,
        }),
        [limits]
    );

    const allocation = ServerContext.useStoreState((state) => {
        const match = state.server.data!.allocations.find((a) => a.isDefault);
        return !match ? 'n/a' : `${match.alias || ip(match.ip)}:${match.port}`;
    });

    useEffect(() => {
        if (!connected || !instance) return;
        instance.send(SocketRequest.SEND_STATS);
    }, [instance, connected]);

    useWebsocketEvent(SocketEvent.STATS, (data) => {
        let parsed: any = {};
        try {
            parsed = JSON.parse(data);
        } catch (e) {
            return;
        }

        setStats({
            memory: parsed.memory_bytes || 0,
            cpu: parsed.cpu_absolute || 0,
            disk: parsed.disk_bytes || 0,
            tx: parsed.network?.tx_bytes || 0,
            rx: parsed.network?.rx_bytes || 0,
            uptime: parsed.uptime || 0,
        });
    });

    const isOffline = status === 'offline' || status === null;

    return (
        <div
            className={classNames(
                'bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl divide-y divide-[#1f1f1f] flex flex-col',
                className
            )}
        >
            {/* Live Circular Ring Gauges */}
            <div
                className={
                    'p-4 grid grid-cols-3 lg:grid-cols-1 gap-4 divide-x rtl:divide-x-reverse lg:divide-x-0 lg:divide-y divide-[#1f1f1f]'
                }
            >
                <div className={'flex flex-col lg:flex-row items-center gap-3 lg:pb-3'}>
                    <CircularRing
                        value={isOffline ? 0 : stats.cpu}
                        max={limitBytes.cpu}
                        size={60}
                        strokeWidth={4}
                        color={getRingColor(stats.cpu, limitBytes.cpu)}
                        valueLabel={isOffline ? '0%' : `${Math.round(stats.cpu)}%`}
                    />
                    <div className={'text-center lg:text-start min-w-0'}>
                        <div className={'text-sm font-medium text-[#ededed]'}>{t('common.cpu', 'CPU')}</div>
                        <div className={'text-xs text-[#888888] tabular-nums'}>
                            {isOffline ? (
                                t('dashboard.status_offline', 'Offline')
                            ) : (
                                <span dir={'ltr'} className={'inline-block'}>
                                    {`${stats.cpu.toFixed(1)}% / ${limits.cpu ? `${limits.cpu}%` : '∞'}`}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className={'flex flex-col lg:flex-row items-center gap-3 ps-3 lg:ps-0 lg:py-3'}>
                    <CircularRing
                        value={isOffline ? 0 : stats.memory}
                        max={limitBytes.memory || Math.max(1, stats.memory)}
                        size={60}
                        strokeWidth={4}
                        color={getRingColor(stats.memory, limitBytes.memory)}
                    />
                    <div className={'text-center lg:text-start min-w-0'}>
                        <div className={'text-sm font-medium text-[#ededed]'}>{t('common.memory', 'Memory')}</div>
                        <div className={'text-xs text-[#888888] tabular-nums'}>
                            {isOffline ? (
                                t('dashboard.status_offline', 'Offline')
                            ) : (
                                <span dir={'ltr'} className={'inline-block'}>
                                    {`${bytesToString(stats.memory)} / ${
                                        limitBytes.memory ? bytesToString(limitBytes.memory) : '∞'
                                    }`}
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className={'flex flex-col lg:flex-row items-center gap-3 ps-3 lg:ps-0 lg:pt-3'}>
                    <CircularRing
                        value={stats.disk}
                        max={limitBytes.disk || Math.max(1, stats.disk)}
                        size={60}
                        strokeWidth={4}
                        color={getRingColor(stats.disk, limitBytes.disk)}
                    />
                    <div className={'text-center lg:text-start min-w-0'}>
                        <div className={'text-sm font-medium text-[#ededed]'}>{t('common.disk', 'Disk')}</div>
                        <div className={'text-xs text-[#888888] tabular-nums'}>
                            <span dir={'ltr'} className={'inline-block'}>
                                {bytesToString(stats.disk)} / {limitBytes.disk ? bytesToString(limitBytes.disk) : '∞'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Aligned Telemetry Rows */}
            <dl className={'divide-y divide-[#1f1f1f] text-sm'}>
                <div className={'px-4 py-3 flex items-center justify-between gap-3'}>
                    <dt className={'text-[#888888]'}>{t('server.console.address', 'Address')}</dt>
                    <dd className={'font-mono text-[#ededed] tabular-nums truncate'} dir={'ltr'}>
                        <CopyOnClick text={allocation}>
                            <span className={'cursor-pointer hover:underline'}>{allocation}</span>
                        </CopyOnClick>
                    </dd>
                </div>
                <div className={'px-4 py-3 flex items-center justify-between gap-3'}>
                    <dt className={'text-[#888888]'}>{t('server.console.uptime', 'Uptime')}</dt>
                    <dd className={'text-[#ededed] tabular-nums'}>
                        {status === null ? (
                            t('dashboard.status_offline', 'Offline')
                        ) : stats.uptime > 0 ? (
                            <span dir={'ltr'}>
                                <UptimeDuration uptime={stats.uptime / 1000} />
                            </span>
                        ) : status === 'offline' ? (
                            t('dashboard.status_offline', 'Offline')
                        ) : status === 'starting' ? (
                            t('dashboard.status_starting', 'Starting')
                        ) : status === 'stopping' ? (
                            t('dashboard.status_stopping', 'Stopping')
                        ) : status === 'running' ? (
                            t('dashboard.status_running', 'Running')
                        ) : (
                            capitalize(status)
                        )}
                    </dd>
                </div>
                <div className={'px-4 py-3 flex items-center justify-between gap-3'}>
                    <dt className={'text-[#888888]'}>{t('common.inbound', 'Inbound')}</dt>
                    <dd className={'text-[#ededed] tabular-nums'} dir={'ltr'}>
                        {isOffline ? '—' : bytesToString(stats.rx)}
                    </dd>
                </div>
                <div className={'px-4 py-3 flex items-center justify-between gap-3'}>
                    <dt className={'text-[#888888]'}>{t('common.outbound', 'Outbound')}</dt>
                    <dd className={'text-[#ededed] tabular-nums'} dir={'ltr'}>
                        {isOffline ? '—' : bytesToString(stats.tx)}
                    </dd>
                </div>
            </dl>
        </div>
    );
};

export default ServerDetailsBlock;
