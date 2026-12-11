import React, { useCallback, useEffect, useState } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import http from '@/api/http';
import {
    AdminLocation,
    AdminNode,
    AdminRawPaginatedResponse,
    PaginationDataSet,
    toPaginatedResult,
} from '@/api/admin/types';
import {
    AdminAlert,
    AdminButton,
    AdminInput,
    AdminMenu,
    AdminModal,
    AdminPageHeader,
    AdminPagination,
    AdminPanel,
    AdminSelect,
    extractApiErrors,
    formatMb,
    useDocumentTitle,
    useUrlQuery,
} from '@/components/admin/AdminElements';
import { AnimatedCounter, PageTransition } from '@/components/elements/motion';
import NodeCreate from '@/components/admin/nodes/NodeCreate';

export const NodeList: React.FC<{ initialCreateOpen?: boolean }> = ({ initialCreateOpen = false }) => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('admin.nodes.title', 'Nodes'));
    const history = useHistory();
    const location = useLocation();
    const { getParam, setParams } = useUrlQuery();

    const [createOpen, setCreateOpen] = useState(initialCreateOpen || location.pathname === '/admin/nodes/new');

    useEffect(() => {
        if (initialCreateOpen || location.pathname === '/admin/nodes/new') {
            setCreateOpen(true);
        }
    }, [initialCreateOpen, location.pathname]);

    const handleCloseCreate = () => {
        setCreateOpen(false);
        if (location.pathname === '/admin/nodes/new') {
            history.push('/admin/nodes');
        }
    };

    const searchParam = getParam('search');
    const locationParam = getParam('location_id');
    const sortParam = getParam('sort', 'id');
    const pageParam = Math.max(1, parseInt(getParam('page', '1'), 10) || 1);

    const [searchInput, setSearchInput] = useState(searchParam);
    const [nodes, setNodes] = useState<AdminNode[]>([]);
    const [locations, setLocations] = useState<AdminLocation[]>([]);
    const [pagination, setPagination] = useState<PaginationDataSet>({
        total: 0,
        count: 0,
        perPage: 25,
        currentPage: 1,
        totalPages: 1,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setSearchInput(searchParam);
    }, [searchParam]);

    useEffect(() => {
        http.get<{ data: AdminLocation[] }>('/admin/api/locations')
            .then((res) => setLocations(res.data.data || []))
            .catch(() => {
                // Ignore secondary filter list error
            });
    }, []);

    const fetchNodes = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await http.get<AdminRawPaginatedResponse<AdminNode>>('/admin/api/nodes', {
                params: {
                    'filter[search]': searchParam || undefined,
                    'filter[location_id]': locationParam || undefined,
                    sort: sortParam || 'id',
                    page: pageParam,
                },
            });
            const result = toPaginatedResult(data);
            setNodes(result.items);
            setPagination(result.pagination);
        } catch (err) {
            setError(extractApiErrors(err).message);
        } finally {
            setLoading(false);
        }
    }, [searchParam, locationParam, sortParam, pageParam]);

    useEffect(() => {
        fetchNodes();
    }, [fetchNodes]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setParams({ search: searchInput.trim() || null, page: 1 });
    };

    const totalServers = nodes.reduce((acc, n) => acc + (n.servers_count || 0), 0);

    return (
        <PageTransition>
            <AdminPageHeader
                title={t('admin.nodes.title', 'Nodes')}
                description={t('admin.nodes.subtitle', 'Manage physical and virtual machines running Wings.')}
                breadcrumbs={[
                    { label: t('nav.administration', 'Administration'), to: '/admin' },
                    { label: t('admin.nodes.title', 'Nodes') },
                ]}
                actions={
                    <AdminButton variant={'primary'} size={'sm'} onClick={() => setCreateOpen(true)}>
                        {t('admin.nodes.create_node', 'New Node')}
                    </AdminButton>
                }
            />

            <div
                className={
                    'grid grid-cols-1 sm:grid-cols-3 border border-[#1f1f1f] rounded-md bg-[#0a0a0a] mb-6 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[#1f1f1f]'
                }
            >
                <div className={'px-5 py-4'}>
                    <div className={'text-sm text-[#888888]'}>{t('admin.nodes.title', 'Nodes')}</div>
                    <div className={'mt-1 text-2xl font-semibold text-[#ededed]'}>
                        <AnimatedCounter value={pagination.total} />
                    </div>
                </div>
                <div className={'px-5 py-4'}>
                    <div className={'text-sm text-[#888888]'}>{t('admin.nodes.tab_servers', 'Servers')}</div>
                    <div className={'mt-1 text-2xl font-semibold text-[#ededed]'}>
                        <AnimatedCounter value={totalServers} />
                    </div>
                </div>
                <div className={'px-5 py-4'}>
                    <div className={'text-sm text-[#888888]'}>{t('admin.locations.title', 'Locations')}</div>
                    <div className={'mt-1 text-2xl font-semibold text-[#ededed]'}>
                        <AnimatedCounter value={locations.length} />
                    </div>
                </div>
            </div>

            {error && <AdminAlert type={'error'} message={error} className={'mb-6'} />}

            <AdminPanel noPadding>
                <form
                    onSubmit={handleSearchSubmit}
                    className={
                        'p-4 border-b border-[#1f1f1f] flex flex-col sm:flex-row items-stretch sm:items-center gap-3'
                    }
                >
                    <AdminInput
                        type={'text'}
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder={'Search by name, FQDN, or UUID...'}
                        aria-label={'Search nodes'}
                        className={'sm:max-w-xs'}
                    />
                    <AdminSelect
                        value={locationParam}
                        onChange={(e) => setParams({ location_id: e.target.value || null, page: 1 })}
                        aria-label={'Filter by location'}
                        className={'sm:w-52'}
                    >
                        <option value={''}>All Locations</option>
                        {locations.map((loc) => (
                            <option key={loc.id} value={String(loc.id)}>
                                {loc.short}
                            </option>
                        ))}
                    </AdminSelect>
                    <AdminSelect
                        value={sortParam}
                        onChange={(e) => setParams({ sort: e.target.value, page: 1 })}
                        aria-label={'Sort nodes'}
                        className={'sm:w-48'}
                    >
                        <option value={'id'}>Sort: ID (Asc)</option>
                        <option value={'-id'}>Sort: ID (Desc)</option>
                        <option value={'name'}>Sort: Name (A-Z)</option>
                        <option value={'-memory'}>Sort: Memory (High)</option>
                        <option value={'-disk'}>Sort: Disk (High)</option>
                    </AdminSelect>
                    <div className={'flex items-center gap-2 sm:ms-auto'}>
                        {(searchParam || locationParam) && (
                            <AdminButton
                                variant={'ghost'}
                                size={'sm'}
                                onClick={() => {
                                    setSearchInput('');
                                    setParams({ search: null, location_id: null, page: 1 });
                                }}
                            >
                                {t('common.reset', 'Reset')}
                            </AdminButton>
                        )}
                        <AdminButton type={'submit'} variant={'secondary'} size={'sm'}>
                            {t('common.search', 'Search')}
                        </AdminButton>
                    </div>
                </form>

                <div className={'overflow-x-auto'}>
                    <table className={'w-full text-start border-collapse'}>
                        <thead>
                            <tr className={'border-b border-[#1f1f1f] text-sm font-medium text-[#888888]'}>
                                <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>
                                    {t('common.id', 'ID')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>
                                    {t('common.name', 'Name')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>
                                    {t('admin.locations.title', 'Location')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>
                                    {t('common.memory', 'Memory')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>
                                    {t('common.disk', 'Disk')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-end whitespace-nowrap'}>
                                    {t('admin.nodes.tab_servers', 'Servers')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>
                                    {t('common.status', 'Status')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-end whitespace-nowrap'}>
                                    {t('common.actions', 'Actions')}
                                </th>
                            </tr>
                        </thead>
                        <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className={'py-10 px-4 text-center text-[#888888]'}>
                                        {t('common.loading', 'Loading...')}
                                    </td>
                                </tr>
                            ) : nodes.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className={'py-10 px-4 text-center text-[#888888]'}>
                                        {t('admin.nodes.no_nodes', 'No nodes configured.')}
                                    </td>
                                </tr>
                            ) : (
                                nodes.map((node) => {
                                    const memUsed = Number(node.servers_sum_memory || 0);
                                    const diskUsed = Number(node.servers_sum_disk || 0);

                                    return (
                                        <tr key={node.id} className={'hover:bg-[#111111] transition-colors'}>
                                            <td
                                                className={
                                                    'py-3 px-4 tabular-nums text-[#888888] font-mono text-sm text-start whitespace-nowrap'
                                                }
                                            >
                                                <span dir={'ltr'} className={'inline-block'}>
                                                    #{node.id}
                                                </span>
                                            </td>
                                            <td className={'py-3 px-4 min-w-0 max-w-[220px]'}>
                                                <Link
                                                    to={`/admin/nodes/view/${node.id}`}
                                                    className={
                                                        'block truncate font-medium text-[#ededed] hover:underline'
                                                    }
                                                >
                                                    {node.name}
                                                </Link>
                                                <div
                                                    className={
                                                        'text-sm text-[#888888] font-mono mt-0.5 tabular-nums text-start'
                                                    }
                                                >
                                                    <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                                        {node.scheme}://{node.fqdn}:{node.daemon_listen}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className={'py-3 px-4 text-[#888888] whitespace-nowrap'}>
                                                {node.location?.short || '—'}
                                            </td>
                                            <td
                                                className={
                                                    'py-3 px-4 tabular-nums text-[#ededed] text-start whitespace-nowrap'
                                                }
                                            >
                                                <span dir={'ltr'} className={'inline-block'}>
                                                    <span>{formatMb(memUsed)}</span>
                                                    <span className={'text-[#888888]'}> / {formatMb(node.memory)}</span>
                                                </span>
                                            </td>
                                            <td
                                                className={
                                                    'py-3 px-4 tabular-nums text-[#ededed] text-start whitespace-nowrap'
                                                }
                                            >
                                                <span dir={'ltr'} className={'inline-block'}>
                                                    <span>{formatMb(diskUsed)}</span>
                                                    <span className={'text-[#888888]'}> / {formatMb(node.disk)}</span>
                                                </span>
                                            </td>
                                            <td className={'py-3 px-4 tabular-nums text-end text-[#ededed]'}>
                                                {node.servers_count ?? 0}
                                            </td>
                                            <td className={'py-3 px-4 text-sm'}>
                                                {node.maintenance_mode ? (
                                                    <span className={'inline-flex items-center gap-1.5 text-[#f5a623]'}>
                                                        <span className={'w-1.5 h-1.5 rounded-full bg-[#f5a623]'} />
                                                        {t('admin.nodes.maintenance_mode', 'Maintenance')}
                                                    </span>
                                                ) : node.public ? (
                                                    <span className={'inline-flex items-center gap-1.5 text-[#ededed]'}>
                                                        <span className={'w-1.5 h-1.5 rounded-full bg-[#4ade80]'} />
                                                        {t('admin.nodes.public_node', 'Public')}
                                                    </span>
                                                ) : (
                                                    <span className={'inline-flex items-center gap-1.5 text-[#888888]'}>
                                                        <span className={'w-1.5 h-1.5 rounded-full bg-[#555555]'} />
                                                        Private
                                                    </span>
                                                )}
                                            </td>
                                            <td className={'py-3 px-4 text-end'}>
                                                <AdminMenu
                                                    label={t('common.manage', 'Manage')}
                                                    items={[
                                                        {
                                                            label: t('admin.nodes.tab_overview', 'Overview'),
                                                            onClick: () => history.push(`/admin/nodes/view/${node.id}`),
                                                        },
                                                        {
                                                            label: t('admin.nodes.tab_settings', 'Settings'),
                                                            onClick: () =>
                                                                history.push(`/admin/nodes/view/${node.id}/settings`),
                                                        },
                                                        {
                                                            label: t('admin.nodes.tab_allocations', 'Allocations'),
                                                            onClick: () =>
                                                                history.push(`/admin/nodes/view/${node.id}/allocation`),
                                                        },
                                                        {
                                                            label: t('admin.nodes.tab_configuration', 'Configuration'),
                                                            onClick: () =>
                                                                history.push(
                                                                    `/admin/nodes/view/${node.id}/configuration`
                                                                ),
                                                        },
                                                        {
                                                            label: t('admin.nodes.tab_servers', 'Servers'),
                                                            onClick: () =>
                                                                history.push(`/admin/nodes/view/${node.id}/servers`),
                                                        },
                                                    ]}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                <AdminPagination
                    currentPage={pagination.currentPage}
                    totalPages={pagination.totalPages}
                    total={pagination.total}
                    onPageChange={(page) => setParams({ page })}
                />
            </AdminPanel>

            <AdminModal
                open={createOpen}
                onClose={handleCloseCreate}
                title={'Create Node'}
                description={'Register a new Wings daemon node for server hosting.'}
                size={'xl'}
            >
                <NodeCreate
                    isModal
                    onCancel={handleCloseCreate}
                    onSuccess={(node) => {
                        setCreateOpen(false);
                        history.push(`/admin/nodes/view/${node.id}/allocation`);
                    }}
                />
            </AdminModal>
        </PageTransition>
    );
};

export default NodeList;
