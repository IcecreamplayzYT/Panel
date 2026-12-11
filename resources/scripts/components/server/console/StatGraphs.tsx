import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { ServerContext } from '@/state/server';
import { SocketEvent } from '@/components/server/events';
import useWebsocketEvent from '@/plugins/useWebsocketEvent';
import { Line } from 'react-chartjs-2';
import { useChart, useChartTickLabel } from '@/components/server/console/chart';
import { bytesToString } from '@/lib/formatters';
import { CloudDownloadIcon, CloudUploadIcon } from '@heroicons/react/solid';
import ChartBlock from '@/components/server/console/ChartBlock';
import Tooltip from '@/components/elements/tooltip/Tooltip';

export default () => {
    const { t } = useTranslation('ui');
    const status = ServerContext.useStoreState((state) => state.status.value);
    const limits = ServerContext.useStoreState((state) => state.server.data!.limits);
    const previous = useRef<Record<'tx' | 'rx', number>>({ tx: -1, rx: -1 });

    const cpu = useChartTickLabel(t('common.cpu', 'CPU'), limits.cpu, '%', 2);
    const memory = useChartTickLabel(t('common.memory', 'Memory'), limits.memory, 'MiB');
    const network = useChart(t('common.network', 'Network'), {
        sets: 2,
        options: {
            scales: {
                y: {
                    ticks: {
                        callback(value) {
                            return bytesToString(typeof value === 'string' ? parseInt(value, 10) : value);
                        },
                    },
                },
            },
        },
        callback(opts, index) {
            return {
                ...opts,
                label: !index ? t('common.inbound', 'Inbound') : t('common.outbound', 'Outbound'),
                borderColor: !index ? '#ededed' : '#737373',
                backgroundColor: !index ? 'rgba(237, 237, 237, 0.08)' : 'rgba(115, 115, 115, 0.06)',
            };
        },
    });

    useEffect(() => {
        if (status === 'offline') {
            cpu.clear();
            memory.clear();
            network.clear();
        }
    }, [status]);

    useWebsocketEvent(SocketEvent.STATS, (data: string) => {
        let values: any = {};
        try {
            values = JSON.parse(data);
        } catch (e) {
            return;
        }
        cpu.push(values.cpu_absolute);
        memory.push(Math.floor(values.memory_bytes / 1024 / 1024));
        network.push([
            previous.current.tx < 0 ? 0 : Math.max(0, values.network.tx_bytes - previous.current.tx),
            previous.current.rx < 0 ? 0 : Math.max(0, values.network.rx_bytes - previous.current.rx),
        ]);

        previous.current = { tx: values.network.tx_bytes, rx: values.network.rx_bytes };
    });

    return (
        <>
            <ChartBlock title={t('server.console.cpu_load', 'CPU Load')}>
                <Line {...cpu.props} />
            </ChartBlock>
            <ChartBlock title={t('common.memory', 'Memory')}>
                <Line {...memory.props} />
            </ChartBlock>
            <ChartBlock
                title={t('server.console.network_traffic', 'Network')}
                legend={
                    <>
                        <Tooltip arrow content={t('common.inbound', 'Inbound')}>
                            <span className={'inline-flex items-center gap-1 text-xs text-[#ededed]'}>
                                <CloudDownloadIcon className={'w-3.5 h-3.5'} />
                                {t('common.inbound', 'Inbound')}
                            </span>
                        </Tooltip>
                        <Tooltip arrow content={t('common.outbound', 'Outbound')}>
                            <span className={'inline-flex items-center gap-1 text-xs text-[#888888]'}>
                                <CloudUploadIcon className={'w-3.5 h-3.5'} />
                                {t('common.outbound', 'Outbound')}
                            </span>
                        </Tooltip>
                    </>
                }
            >
                <Line {...network.props} />
            </ChartBlock>
        </>
    );
};
