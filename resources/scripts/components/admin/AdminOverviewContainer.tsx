import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AdminOverviewResponse, getAdminOverview } from '@/api/admin';
import { AnimatedCounter, CircularRing } from '@/components/elements/motion';
import {
    AdminAlert,
    AdminLinkButton,
    AdminPageHeader,
    AdminPanel,
    formatMb,
    useDocumentTitle,
} from '@/components/admin/AdminElements';
import { httpErrorToHuman } from '@/api/http';

export default () => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('admin.overview.title', 'Overview'));

    const [data, setData] = useState<AdminOverviewResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        getAdminOverview()
            .then((res) => {
                if (mounted) {
                    setData(res);
                    setError(null);
                }
            })
            .catch((err) => {
                if (mounted) setError(httpErrorToHuman(err));
            })
            .finally(() => {
                if (mounted) setLoading(false);
            });
        return () => {
            mounted = false;
        };
    }, []);

    const activeNodes = data?.nodes.filter((n) => !n.maintenance_mode).length ?? 0;
    const totalNodes = data?.nodes.length ?? 0;
    const nodeHealthPercent = totalNodes > 0 ? Math.round((activeNodes / totalNodes) * 100) : 0;

    return (
        <div className={'space-y-6'}>
            <AdminPageHeader
                title={t('admin.overview.title', 'Overview')}
                description={t('admin.overview.subtitle', 'System capacity, telemetry, and cluster status.')}
                actions={
                    <>
                        <AdminLinkButton to={'/admin/servers/new'} variant={'secondary'} size={'sm'}>
                            {t('admin.servers.create_server', 'New Server')}
                        </AdminLinkButton>
                        <AdminLinkButton to={'/admin/nodes/new'} variant={'primary'} size={'sm'}>
                            {t('admin.nodes.create_node', 'New Node')}
                        </AdminLinkButton>
                    </>
                }
            />

            {error && <AdminAlert type={'error'} message={error} />}

            {loading && !data ? (
                <div className={'border border-[#1f1f1f] bg-[#0a0a0a] rounded-md p-8 text-sm text-[#888888]'}>
                    {t('common.loading', 'Loading...')}
                </div>
            ) : (
                data && (
                    <>
                        {/* Primary Metric Strip: flat bordered panel split by 1px hairline dividers */}
                        <div
                            className={
                                'bg-[#0a0a0a] border border-[#1f1f1f] rounded-md grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x rtl:lg:divide-x-reverse divide-[#1f1f1f]'
                            }
                        >
                            <Link
                                to={'/admin/users'}
                                className={'p-5 hover:bg-[#0f0f0f] transition-colors block no-underline'}
                            >
                                <div className={'text-sm text-[#888888]'}>
                                    {t('admin.overview.users_count', 'Users')}
                                </div>
                                <div className={'mt-2 text-2xl font-semibold text-[#ededed] tracking-tight'}>
                                    <AnimatedCounter value={data.counts.users} />
                                </div>
                                <div className={'mt-1 text-sm text-[#666666]'}>{t('admin.users.title', 'Users')}</div>
                            </Link>

                            <Link
                                to={'/admin/servers'}
                                className={'p-5 hover:bg-[#0f0f0f] transition-colors block no-underline'}
                            >
                                <div className={'text-sm text-[#888888]'}>
                                    {t('admin.overview.active_servers', 'Active Servers')}
                                </div>
                                <div className={'mt-2 text-2xl font-semibold text-[#ededed] tracking-tight'}>
                                    <AnimatedCounter value={data.counts.servers} />
                                </div>
                                <div className={'mt-1 text-sm text-[#666666]'}>
                                    {t('admin.servers.title', 'Servers')}
                                </div>
                            </Link>

                            <Link
                                to={'/admin/nodes'}
                                className={'p-5 hover:bg-[#0f0f0f] transition-colors block no-underline'}
                            >
                                <div className={'text-sm text-[#888888]'}>
                                    {t('admin.overview.nodes_count', 'Nodes')}
                                </div>
                                <div className={'mt-2 text-2xl font-semibold text-[#ededed] tracking-tight'}>
                                    <AnimatedCounter value={data.counts.nodes} />
                                </div>
                                <div className={'mt-1 text-sm text-[#666666] tabular-nums'}>
                                    {data.counts.locations} {t('admin.locations.title', 'Locations')}
                                </div>
                            </Link>

                            <div className={'p-5'}>
                                <div className={'text-sm text-[#888888]'}>
                                    {t('admin.overview.allocations_count', 'Allocations')}
                                </div>
                                <div className={'mt-2 text-2xl font-semibold text-[#ededed] tracking-tight'}>
                                    <AnimatedCounter value={data.counts.allocations} />
                                </div>
                                <div className={'mt-1 text-sm text-[#666666] tabular-nums'}>
                                    {data.counts.allocations_assigned} {t('common.allocated', 'Allocated')}
                                </div>
                            </div>
                        </div>

                        {/* Resource Rings + System Info */}
                        <div className={'grid grid-cols-1 lg:grid-cols-3 gap-6'}>
                            <AdminPanel
                                title={t('admin.overview.node_capacity', 'Node Capacity')}
                                description={t(
                                    'admin.overview.subtitle',
                                    'System capacity, telemetry, and cluster status.'
                                )}
                                className={'lg:col-span-2'}
                                noPadding
                            >
                                <div
                                    className={
                                        'grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[#1f1f1f]'
                                    }
                                >
                                    <div className={'p-6 flex flex-col items-center justify-center'}>
                                        <CircularRing
                                            value={data.resources.memory.allocated}
                                            max={Math.max(1, data.resources.memory.total_with_overallocate)}
                                            size={96}
                                            strokeWidth={5}
                                            label={t('admin.overview.cluster_memory', 'Cluster Memory')}
                                            sublabel={`${formatMb(data.resources.memory.allocated)} / ${formatMb(
                                                data.resources.memory.total_with_overallocate
                                            )}`}
                                        />
                                    </div>
                                    <div className={'p-6 flex flex-col items-center justify-center'}>
                                        <CircularRing
                                            value={data.resources.disk.allocated}
                                            max={Math.max(1, data.resources.disk.total_with_overallocate)}
                                            size={96}
                                            strokeWidth={5}
                                            label={t('admin.overview.cluster_disk', 'Cluster Disk')}
                                            sublabel={`${formatMb(data.resources.disk.allocated)} / ${formatMb(
                                                data.resources.disk.total_with_overallocate
                                            )}`}
                                        />
                                    </div>
                                    <div className={'p-6 flex flex-col items-center justify-center'}>
                                        <CircularRing
                                            value={activeNodes}
                                            max={Math.max(1, totalNodes)}
                                            size={96}
                                            strokeWidth={5}
                                            color={activeNodes === totalNodes && totalNodes > 0 ? '#ededed' : '#f5a623'}
                                            label={t('admin.overview.node_availability', 'Node Availability')}
                                            valueLabel={`${nodeHealthPercent}%`}
                                            sublabel={`${activeNodes} / ${totalNodes} ${t('common.active', 'Active')}`}
                                        />
                                    </div>
                                </div>
                            </AdminPanel>

                            <AdminPanel
                                title={t('admin.overview.panel_version', 'Panel Version')}
                                description={t('common.details', 'Details')}
                                noPadding
                            >
                                <dl className={'divide-y divide-[#1f1f1f] text-sm'}>
                                    <div className={'px-5 py-3 flex items-center justify-between gap-4'}>
                                        <dt className={'text-[#888888]'}>
                                            {t('admin.overview.panel_version', 'Panel Version')}
                                        </dt>
                                        <dd className={'text-[#ededed] font-mono text-sm tabular-nums'} dir={'ltr'}>
                                            {data.version.panel}
                                        </dd>
                                    </div>
                                    <div className={'px-5 py-3 flex items-center justify-between gap-4'}>
                                        <dt className={'text-[#888888]'}>
                                            {t('admin.overview.latest_version', 'Latest Release')}
                                        </dt>
                                        <dd className={'text-[#ededed] font-mono text-sm tabular-nums'}>
                                            <span dir={'ltr'}>{data.version.latest_panel}</span> (
                                            {data.version.is_latest
                                                ? t('admin.overview.up_to_date', 'Up to date')
                                                : t('admin.overview.update_available', 'Update available')}
                                            )
                                        </dd>
                                    </div>
                                    <div className={'px-5 py-3 flex items-center justify-between gap-4'}>
                                        <dt className={'text-[#888888]'}>
                                            {t('admin.nodes.wings_version', 'Wings Version')}
                                        </dt>
                                        <dd className={'text-[#ededed] font-mono text-sm tabular-nums'} dir={'ltr'}>
                                            {data.version.latest_daemon}
                                        </dd>
                                    </div>
                                    <div className={'px-5 py-3 flex items-center justify-between gap-4'}>
                                        <dt className={'text-[#888888]'}>
                                            {t('admin.servers.nest', 'Nest')} / {t('admin.servers.egg', 'Egg')}
                                        </dt>
                                        <dd className={'text-[#ededed] tabular-nums text-sm'} dir={'ltr'}>
                                            {data.counts.nests} / {data.counts.eggs}
                                        </dd>
                                    </div>
                                    <div className={'px-5 py-3 flex items-center justify-between gap-4'}>
                                        <dt className={'text-[#888888]'}>
                                            {t('admin.databases.title', 'Database Hosts')} /{' '}
                                            {t('admin.mounts.title', 'Mounts')}
                                        </dt>
                                        <dd className={'text-[#ededed] tabular-nums text-sm'} dir={'ltr'}>
                                            {data.counts.database_hosts} / {data.counts.mounts}
                                        </dd>
                                    </div>
                                </dl>
                            </AdminPanel>
                        </div>

                        {/* Node Capacity Breakdown Table */}
                        <AdminPanel
                            title={t('admin.overview.node_capacity', 'Node Capacity')}
                            description={t(
                                'admin.nodes.subtitle',
                                'Manage physical and virtual machines running Wings.'
                            )}
                            actions={
                                <AdminLinkButton to={'/admin/nodes'} variant={'secondary'} size={'sm'}>
                                    {t('common.manage', 'Manage')}
                                </AdminLinkButton>
                            }
                            noPadding
                        >
                            {data.nodes.length === 0 ? (
                                <div className={'p-6 text-sm text-[#888888]'}>
                                    {t('admin.nodes.no_nodes', 'No nodes configured.')}
                                </div>
                            ) : (
                                <div className={'overflow-x-auto'}>
                                    <table className={'w-full text-start border-collapse'}>
                                        <thead>
                                            <tr className={'border-b border-[#1f1f1f] text-sm text-[#888888]'}>
                                                <th className={'py-3 px-5 font-medium whitespace-nowrap'}>
                                                    {t('admin.servers.node', 'Node')}
                                                </th>
                                                <th className={'py-3 px-5 font-medium whitespace-nowrap'}>
                                                    {t('admin.locations.title', 'Locations')}
                                                </th>
                                                <th className={'py-3 px-5 font-medium text-end whitespace-nowrap'}>
                                                    {t('admin.locations.servers_count', 'Servers')}
                                                </th>
                                                <th className={'py-3 px-5 font-medium text-end whitespace-nowrap'}>
                                                    {t('common.memory', 'Memory')}
                                                </th>
                                                <th className={'py-3 px-5 font-medium text-end whitespace-nowrap'}>
                                                    {t('common.disk', 'Disk')}
                                                </th>
                                                <th className={'py-3 px-5 font-medium text-end whitespace-nowrap'}>
                                                    {t('common.status', 'Status')}
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                            {data.nodes.map((node) => (
                                                <tr key={node.id} className={'hover:bg-[#0f0f0f] transition-colors'}>
                                                    <td className={'py-3 px-5 min-w-0 max-w-[240px]'}>
                                                        <Link
                                                            to={`/admin/nodes/view/${node.id}`}
                                                            className={
                                                                'font-medium text-[#ededed] hover:underline block truncate'
                                                            }
                                                        >
                                                            {node.name}
                                                        </Link>
                                                        <div className={'text-sm text-[#666666] font-mono'}>
                                                            <span
                                                                dir={'ltr'}
                                                                className={'inline-block max-w-full truncate'}
                                                            >
                                                                {node.fqdn}:{node.daemon_listen}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className={'py-3 px-5 text-[#888888] whitespace-nowrap'}>
                                                        {node.location?.short || '—'}
                                                    </td>
                                                    <td
                                                        className={
                                                            'py-3 px-5 text-end tabular-nums text-[#ededed] whitespace-nowrap'
                                                        }
                                                    >
                                                        {node.servers_count}
                                                    </td>
                                                    <td
                                                        className={
                                                            'py-3 px-5 text-end tabular-nums text-[#ededed] whitespace-nowrap'
                                                        }
                                                    >
                                                        <span dir={'ltr'} className={'inline-block'}>
                                                            {formatMb(node.memory_allocated)} / {formatMb(node.memory)}
                                                        </span>
                                                    </td>
                                                    <td
                                                        className={
                                                            'py-3 px-5 text-end tabular-nums text-[#ededed] whitespace-nowrap'
                                                        }
                                                    >
                                                        <span dir={'ltr'} className={'inline-block'}>
                                                            {formatMb(node.disk_allocated)} / {formatMb(node.disk)}
                                                        </span>
                                                    </td>
                                                    <td className={'py-3 px-5 text-end text-sm whitespace-nowrap'}>
                                                        <span
                                                            className={
                                                                'inline-flex items-center gap-1.5 text-[#ededed]'
                                                            }
                                                        >
                                                            <span
                                                                className={`w-1.5 h-1.5 rounded-full ${
                                                                    node.maintenance_mode
                                                                        ? 'bg-[#f5a623]'
                                                                        : 'bg-[#4ade80]'
                                                                }`}
                                                            />
                                                            {node.maintenance_mode
                                                                ? t('admin.nodes.maintenance_mode', 'Maintenance Mode')
                                                                : t('common.active', 'Active')}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </AdminPanel>
                    </>
                )
            )}
        </div>
    );
};
