import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Server } from '@/api/server/getServer';
import getServers from '@/api/getServers';
import ServerRow, { SERVER_GRID_COLUMNS } from '@/components/dashboard/ServerRow';
import Spinner from '@/components/elements/Spinner';
import useFlash from '@/plugins/useFlash';
import { useStoreState } from 'easy-peasy';
import { usePersistedState } from '@/plugins/usePersistedState';
import useSWR from 'swr';
import { PaginatedResult } from '@/api/http';
import { useLocation } from 'react-router-dom';
import {
    AdminInput,
    AdminPageHeader,
    AdminPagination,
    AdminPanel,
    AdminSwitch,
    formatMb,
    useDocumentTitle,
} from '@/components/admin/AdminElements';
import { AnimatedCounter } from '@/components/elements/motion';
import DashboardFlash from '@/components/dashboard/DashboardFlash';
import { ServerPowerState } from '@/api/server/getServerResourceUsage';
import classNames from 'classnames';

export default () => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('dashboard.title'));

    const { search } = useLocation();
    const defaultPage = Number(new URLSearchParams(search).get('page') || '1');

    const [page, setPage] = useState(!isNaN(defaultPage) && defaultPage > 0 ? defaultPage : 1);
    const [filterTerm, setFilterTerm] = useState('');
    const [statusByUuid, setStatusByUuid] = useState<
        Record<string, ServerPowerState | 'suspended' | 'maintenance' | 'unavailable'>
    >({});

    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const uuid = useStoreState((state) => state.user.data!.uuid);
    const rootAdmin = useStoreState((state) => state.user.data!.rootAdmin);
    const [showOnlyAdmin, setShowOnlyAdmin] = usePersistedState(`${uuid}:show_all_servers`, false);

    const { data: servers, error } = useSWR<PaginatedResult<Server>>(
        ['/api/client/servers', showOnlyAdmin && rootAdmin, page],
        () => getServers({ page, type: showOnlyAdmin && rootAdmin ? 'admin' : undefined })
    );

    useEffect(() => {
        setPage(1);
    }, [showOnlyAdmin]);

    useEffect(() => {
        if (!servers) return;
        if (servers.pagination.currentPage > 1 && !servers.items.length) {
            setPage(1);
        }
    }, [servers?.pagination.currentPage]);

    useEffect(() => {
        window.history.replaceState(null, document.title, `/${page <= 1 ? '' : `?page=${page}`}`);
    }, [page]);

    useEffect(() => {
        if (error) clearAndAddHttpError({ key: 'dashboard', error });
        if (!error) clearFlashes('dashboard');
    }, [error]);

    const handleStatsUpdate = useCallback(
        (serverUuid: string, status: ServerPowerState | 'suspended' | 'maintenance' | 'unavailable') => {
            setStatusByUuid((prev) => (prev[serverUuid] === status ? prev : { ...prev, [serverUuid]: status }));
        },
        []
    );

    const visibleItems = useMemo(() => {
        const items = servers?.items || [];
        const q = filterTerm.trim().toLowerCase();
        if (!q) return items;
        return items.filter((s) => {
            const allocMatch = s.allocations.some((a) => `${a.alias || a.ip}:${a.port}`.toLowerCase().includes(q));
            return (
                s.name.toLowerCase().includes(q) ||
                s.node.toLowerCase().includes(q) ||
                s.uuid.toLowerCase().includes(q) ||
                allocMatch
            );
        });
    }, [servers?.items, filterTerm]);

    const onlineCount = useMemo(() => {
        const items = servers?.items || [];
        return items.filter((s) => statusByUuid[s.uuid] === 'running').length;
    }, [servers?.items, statusByUuid]);

    const totalMemoryMb = useMemo(
        () => (servers?.items || []).reduce((sum, s) => sum + (s.limits.memory > 0 ? s.limits.memory : 0), 0),
        [servers?.items]
    );

    const totalDiskMb = useMemo(
        () => (servers?.items || []).reduce((sum, s) => sum + (s.limits.disk > 0 ? s.limits.disk : 0), 0),
        [servers?.items]
    );

    return (
        <div className={'max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6'}>
            <AdminPageHeader
                title={t('dashboard.title')}
                description={t('dashboard.subtitle')}
                actions={
                    rootAdmin ? (
                        <div className={'flex items-center gap-3'}>
                            <AdminSwitch
                                checked={!!showOnlyAdmin}
                                onChange={() => setShowOnlyAdmin((s) => !s)}
                                label={t('dashboard.show_others_servers')}
                            />
                        </div>
                    ) : undefined
                }
            />

            <DashboardFlash byKey={'dashboard'} />

            {/* Top 4-Column Flat Hairline Stat Strip */}
            <div
                className={
                    'bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#1f1f1f] overflow-hidden'
                }
            >
                <div className={'p-5 text-start'}>
                    <div className={'text-sm text-[#888888]'}>{t('dashboard.online')}</div>
                    <div className={'mt-2 text-2xl font-semibold text-[#ededed] tracking-tight'}>
                        <AnimatedCounter value={onlineCount} />
                    </div>
                    <div className={'mt-1 text-sm text-[#666666] tabular-nums'}>
                        {servers ? t('dashboard.server_count', { count: servers.items.length }) : t('common.loading')}
                    </div>
                </div>

                <div className={'p-5 text-start'}>
                    <div className={'text-sm text-[#888888]'}>{t('dashboard.total_servers')}</div>
                    <div className={'mt-2 text-2xl font-semibold text-[#ededed] tracking-tight'}>
                        <AnimatedCounter value={servers?.pagination.total ?? 0} />
                    </div>
                    <div className={'mt-1 text-sm text-[#666666]'}>{t('common.total')}</div>
                </div>

                <div className={'p-5 text-start'}>
                    <div className={'text-sm text-[#888888]'}>{t('dashboard.allocated_memory')}</div>
                    <div className={'mt-2 text-2xl font-semibold text-[#ededed] tracking-tight text-start'}>
                        <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                            <AnimatedCounter value={totalMemoryMb} formatter={(v) => formatMb(v)} />
                        </span>
                    </div>
                    <div className={'mt-1 text-sm text-[#666666]'}>{t('common.memory')}</div>
                </div>

                <div className={'p-5 text-start'}>
                    <div className={'text-sm text-[#888888]'}>{t('dashboard.allocated_disk')}</div>
                    <div className={'mt-2 text-2xl font-semibold text-[#ededed] tracking-tight text-start'}>
                        <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                            <AnimatedCounter value={totalDiskMb} formatter={(v) => formatMb(v)} />
                        </span>
                    </div>
                    <div className={'mt-1 text-sm text-[#666666]'}>{t('common.disk')}</div>
                </div>
            </div>

            {/* Server List Panel */}
            <AdminPanel noPadding>
                {/* Filter Toolbar */}
                <div
                    className={
                        'p-4 border-b border-[#1f1f1f] flex flex-col sm:flex-row sm:items-center justify-between gap-3'
                    }
                >
                    <AdminInput
                        type={'text'}
                        value={filterTerm}
                        onChange={(e) => setFilterTerm(e.target.value)}
                        placeholder={t('dashboard.filter_placeholder')}
                        aria-label={t('common.filter')}
                        className={'sm:max-w-sm'}
                    />
                    <div className={'text-sm text-[#888888] tabular-nums'}>
                        {servers
                            ? t('common.showing_results', {
                                  count: visibleItems.length,
                                  total: servers.items.length,
                              })
                            : t('common.loading')}
                    </div>
                </div>

                {/* Aligned Desktop Column Header + Rows */}
                {!servers ? (
                    <div className={'py-12'}>
                        <Spinner centered size={'large'} />
                    </div>
                ) : visibleItems.length > 0 ? (
                    <div className={'overflow-x-auto'}>
                        <div
                            className={classNames(
                                'hidden px-5 py-3 border-b border-[#1f1f1f] text-sm font-medium text-[#888888]',
                                SERVER_GRID_COLUMNS
                            )}
                        >
                            <div className={'min-w-0 text-start'}>{t('dashboard.col_server')}</div>
                            <div className={'min-w-0 text-start'}>{t('dashboard.col_status')}</div>
                            <div className={'min-w-0 text-start'}>{t('dashboard.col_cpu')}</div>
                            <div className={'min-w-0 text-start'}>{t('dashboard.col_memory')}</div>
                            <div className={'min-w-0 text-start'}>{t('dashboard.col_disk')}</div>
                            <div className={'text-end'}>{t('dashboard.col_actions')}</div>
                        </div>
                        <div className={'divide-y divide-[#1f1f1f]'}>
                            {visibleItems.map((server) => (
                                <ServerRow key={server.uuid} server={server} onStatsUpdate={handleStatsUpdate} />
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className={'py-12 px-4 text-center text-sm text-[#888888]'}>
                        {filterTerm.trim()
                            ? t('common.no_results')
                            : showOnlyAdmin
                            ? t('dashboard.no_other_servers')
                            : t('dashboard.no_servers_desc')}
                    </div>
                )}

                {servers && servers.pagination.totalPages > 1 && (
                    <AdminPagination
                        currentPage={servers.pagination.currentPage}
                        totalPages={servers.pagination.totalPages}
                        total={servers.pagination.total}
                        onPageChange={setPage}
                    />
                )}
            </AdminPanel>
        </div>
    );
};
