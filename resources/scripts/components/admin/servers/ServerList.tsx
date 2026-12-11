import React, { useCallback, useEffect, useState } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import http from '@/api/http';
import {
    AdminNode,
    AdminRawPaginatedResponse,
    AdminServer,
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
import ServerCreate from '@/components/admin/servers/ServerCreate';

function getServerStatusDisplay(status: string | null): { label: string; dotClass: string; textClass: string } {
    switch (status) {
        case 'suspended':
            return { label: 'Suspended', dotClass: 'bg-[#ff6166]', textClass: 'text-[#ff6166]' };
        case 'installing':
            return { label: 'Installing', dotClass: 'bg-[#f5a623]', textClass: 'text-[#f5a623]' };
        case 'install_failed':
        case 'reinstall_failed':
            return { label: 'Install Failed', dotClass: 'bg-[#ff6166]', textClass: 'text-[#ff6166]' };
        case 'restoring_backup':
            return { label: 'Restoring', dotClass: 'bg-[#f5a623]', textClass: 'text-[#f5a623]' };
        default:
            return { label: 'Ready', dotClass: 'bg-[#4ade80]', textClass: 'text-[#ededed]' };
    }
}

export const ServerList: React.FC<{ initialCreateOpen?: boolean }> = ({ initialCreateOpen = false }) => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('admin.servers.title', 'Servers'));
    const history = useHistory();
    const location = useLocation();
    const { getParam, setParams } = useUrlQuery();

    const [createOpen, setCreateOpen] = useState(initialCreateOpen || location.pathname === '/admin/servers/new');

    useEffect(() => {
        if (initialCreateOpen || location.pathname === '/admin/servers/new') {
            setCreateOpen(true);
        }
    }, [initialCreateOpen, location.pathname]);

    const handleCloseCreate = () => {
        setCreateOpen(false);
        if (location.pathname === '/admin/servers/new') {
            history.push('/admin/servers');
        }
    };

    const searchParam = getParam('search');
    const nodeParam = getParam('node_id');
    const sortParam = getParam('sort', '-id');
    const pageParam = Math.max(1, parseInt(getParam('page', '1'), 10) || 1);

    const [searchInput, setSearchInput] = useState(searchParam);
    const [servers, setServers] = useState<AdminServer[]>([]);
    const [nodes, setNodes] = useState<AdminNode[]>([]);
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
        http.get<AdminRawPaginatedResponse<AdminNode>>('/admin/api/nodes', { params: { per_page: 100 } })
            .then((res) => setNodes(res.data.data || []))
            .catch(() => {
                // Ignore secondary filter error
            });
    }, []);

    const fetchServers = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await http.get<AdminRawPaginatedResponse<AdminServer>>('/admin/api/servers', {
                params: {
                    'filter[search]': searchParam || undefined,
                    'filter[node_id]': nodeParam || undefined,
                    sort: sortParam || '-id',
                    page: pageParam,
                },
            });
            const result = toPaginatedResult(data);
            setServers(result.items);
            setPagination(result.pagination);
        } catch (err) {
            setError(extractApiErrors(err).message);
        } finally {
            setLoading(false);
        }
    }, [searchParam, nodeParam, sortParam, pageParam]);

    useEffect(() => {
        fetchServers();
    }, [fetchServers]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setParams({ search: searchInput.trim() || null, page: 1 });
    };

    const suspendedCount = servers.filter((s) => s.status === 'suspended').length;

    return (
        <PageTransition>
            <AdminPageHeader
                title={t('admin.servers.title', 'Servers')}
                description={t(
                    'admin.servers.subtitle',
                    'Provision, inspect, resize, and manage hosted server containers.'
                )}
                breadcrumbs={[
                    { label: t('nav.administration', 'Administration'), to: '/admin' },
                    { label: t('admin.servers.title', 'Servers') },
                ]}
                actions={
                    <AdminButton variant={'primary'} size={'sm'} onClick={() => setCreateOpen(true)}>
                        {t('admin.servers.create_server', 'New Server')}
                    </AdminButton>
                }
            />

            <div
                className={
                    'grid grid-cols-1 sm:grid-cols-3 border border-[#1f1f1f] rounded-md bg-[#0a0a0a] mb-6 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[#1f1f1f]'
                }
            >
                <div className={'px-5 py-4'}>
                    <div className={'text-sm text-[#888888]'}>{t('dashboard.total_servers', 'Total Servers')}</div>
                    <div className={'mt-1 text-2xl font-semibold text-[#ededed]'}>
                        <AnimatedCounter value={pagination.total} />
                    </div>
                </div>
                <div className={'px-5 py-4'}>
                    <div className={'text-sm text-[#888888]'}>{t('common.active', 'Visible on Page')}</div>
                    <div className={'mt-1 text-2xl font-semibold text-[#ededed]'}>
                        <AnimatedCounter value={servers.length} />
                    </div>
                </div>
                <div className={'px-5 py-4'}>
                    <div className={'text-sm text-[#888888]'}>{t('dashboard.status_suspended', 'Suspended')}</div>
                    <div className={'mt-1 text-2xl font-semibold text-[#ededed]'}>
                        <AnimatedCounter value={suspendedCount} />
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
                        placeholder={'Search name, UUID, external ID...'}
                        aria-label={'Search servers'}
                        className={'sm:max-w-xs'}
                    />
                    <AdminSelect
                        value={nodeParam}
                        onChange={(e) => setParams({ node_id: e.target.value || null, page: 1 })}
                        aria-label={'Filter by node'}
                        className={'sm:w-52'}
                    >
                        <option value={''}>All Nodes</option>
                        {nodes.map((node) => (
                            <option key={node.id} value={String(node.id)}>
                                {node.name}
                            </option>
                        ))}
                    </AdminSelect>
                    <AdminSelect
                        value={sortParam}
                        onChange={(e) => setParams({ sort: e.target.value, page: 1 })}
                        aria-label={'Sort servers'}
                        className={'sm:w-48'}
                    >
                        <option value={'-id'}>Sort: Newest</option>
                        <option value={'id'}>Sort: Oldest</option>
                        <option value={'name'}>Sort: Name (A-Z)</option>
                        <option value={'-memory'}>Sort: Memory (High)</option>
                        <option value={'-disk'}>Sort: Disk (High)</option>
                    </AdminSelect>
                    <div className={'flex items-center gap-2 sm:ms-auto'}>
                        {(searchParam || nodeParam) && (
                            <AdminButton
                                variant={'ghost'}
                                size={'sm'}
                                onClick={() => {
                                    setSearchInput('');
                                    setParams({ search: null, node_id: null, page: 1 });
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
                                    {t('admin.servers.server_name', 'Server')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>
                                    {t('common.owner', 'Owner')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>
                                    {t('admin.servers.node', 'Node')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>
                                    {t('admin.servers.allocation', 'Allocation')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>
                                    {t('common.memory', 'Resources')}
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
                            ) : servers.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className={'py-10 px-4 text-center text-[#888888]'}>
                                        {t('admin.servers.no_servers', 'No servers found.')}
                                    </td>
                                </tr>
                            ) : (
                                servers.map((srv) => {
                                    const statusInfo = getServerStatusDisplay(srv.status);
                                    return (
                                        <tr key={srv.id} className={'hover:bg-[#111111] transition-colors'}>
                                            <td
                                                className={
                                                    'py-3 px-4 font-mono text-sm text-[#888888] tabular-nums text-start whitespace-nowrap'
                                                }
                                            >
                                                <span dir={'ltr'} className={'inline-block'}>
                                                    #{srv.id}
                                                </span>
                                            </td>
                                            <td className={'py-3 px-4 min-w-0 max-w-[220px]'}>
                                                <Link
                                                    to={`/admin/servers/view/${srv.id}`}
                                                    className={
                                                        'block truncate font-medium text-[#ededed] hover:underline'
                                                    }
                                                >
                                                    {srv.name}
                                                </Link>
                                                <div className={'text-sm text-[#888888] font-mono mt-0.5 text-start'}>
                                                    <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                                        {srv.uuidShort}
                                                        {srv.egg?.name ? ` · ${srv.egg.name}` : ''}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className={'py-3 px-4'}>
                                                {srv.user ? (
                                                    <Link
                                                        to={`/admin/users/view/${srv.user.id}`}
                                                        className={'text-[#ededed] hover:underline'}
                                                    >
                                                        {srv.user.username}
                                                    </Link>
                                                ) : (
                                                    <span className={'text-[#888888]'}>—</span>
                                                )}
                                            </td>
                                            <td className={'py-3 px-4'}>
                                                {srv.node ? (
                                                    <Link
                                                        to={`/admin/nodes/view/${srv.node.id}`}
                                                        className={'text-[#888888] hover:text-[#ededed]'}
                                                    >
                                                        {srv.node.name}
                                                    </Link>
                                                ) : (
                                                    <span className={'text-[#888888]'}>—</span>
                                                )}
                                            </td>
                                            <td
                                                className={
                                                    'py-3 px-4 font-mono text-sm tabular-nums text-[#ededed] text-start whitespace-nowrap'
                                                }
                                            >
                                                <span dir={'ltr'} className={'inline-block'}>
                                                    {srv.allocation
                                                        ? `${srv.allocation.ip}:${srv.allocation.port}`
                                                        : '—'}
                                                </span>
                                            </td>
                                            <td
                                                className={
                                                    'py-3 px-4 text-sm tabular-nums text-[#888888] text-start whitespace-nowrap'
                                                }
                                            >
                                                <span dir={'ltr'} className={'inline-block'}>
                                                    <span className={'text-[#ededed]'}>{formatMb(srv.memory)}</span>
                                                    {' · '}
                                                    <span>{formatMb(srv.disk)}</span>
                                                    {' · '}
                                                    <span>{srv.cpu}%</span>
                                                </span>
                                            </td>
                                            <td className={'py-3 px-4 text-sm'}>
                                                <span
                                                    className={`inline-flex items-center gap-1.5 ${statusInfo.textClass}`}
                                                >
                                                    <span
                                                        className={`w-1.5 h-1.5 rounded-full ${statusInfo.dotClass}`}
                                                    />
                                                    {statusInfo.label}
                                                </span>
                                            </td>
                                            <td className={'py-3 px-4 text-end'}>
                                                <AdminMenu
                                                    label={t('common.manage', 'Manage')}
                                                    items={[
                                                        {
                                                            label: t('admin.servers.tab_overview', 'Overview'),
                                                            onClick: () =>
                                                                history.push(`/admin/servers/view/${srv.id}`),
                                                        },
                                                        {
                                                            label: t('admin.servers.tab_details', 'Details'),
                                                            onClick: () =>
                                                                history.push(`/admin/servers/view/${srv.id}/details`),
                                                        },
                                                        {
                                                            label: t('admin.servers.tab_build', 'Build'),
                                                            onClick: () =>
                                                                history.push(`/admin/servers/view/${srv.id}/build`),
                                                        },
                                                        {
                                                            label: t('admin.servers.tab_startup', 'Startup'),
                                                            onClick: () =>
                                                                history.push(`/admin/servers/view/${srv.id}/startup`),
                                                        },
                                                        {
                                                            label: t('admin.servers.tab_manage', 'Manage'),
                                                            onClick: () =>
                                                                history.push(`/admin/servers/view/${srv.id}/manage`),
                                                        },
                                                        {
                                                            label: t('dashboard.action_console', 'Console'),
                                                            onClick: () => history.push(`/server/${srv.uuidShort}`),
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
                title={'Create Server'}
                description={'Provision a new server instance on a Wings node.'}
                size={'xl'}
            >
                <ServerCreate
                    isModal
                    onCancel={handleCloseCreate}
                    onSuccess={(server) => {
                        setCreateOpen(false);
                        history.push(`/admin/servers/view/${server.id}`);
                    }}
                />
            </AdminModal>
        </PageTransition>
    );
};

export default ServerList;
