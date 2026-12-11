import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useHistory, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import http from '@/api/http';
import {
    AdminAllocation,
    AdminDatabaseHost,
    AdminMount,
    AdminNest,
    AdminRawPaginatedResponse,
    AdminServer,
    AdminUser,
} from '@/api/admin/types';
import {
    AdminAlert,
    AdminButton,
    AdminCheckbox,
    AdminField,
    AdminInput,
    AdminLinkButton,
    AdminPageHeader,
    AdminPanel,
    AdminSelect,
    AdminTextarea,
    extractApiErrors,
    formatMb,
    useDocumentTitle,
} from '@/components/admin/AdminElements';
import { AnimatedCounter, CircularRing, PageTransition, TabTransition } from '@/components/elements/motion';
import {
    ServerDatabasesTab,
    ServerDeleteTab,
    ServerManageTab,
    ServerMountsTab,
} from '@/components/admin/servers/ServerManageTabs';

type ServerTab = 'overview' | 'details' | 'build' | 'startup' | 'database' | 'mounts' | 'manage' | 'delete';

function resolveTab(pathname: string, id: string, search: string): ServerTab {
    const base = `/admin/servers/view/${id}`;
    if (pathname.startsWith(`${base}/details`)) return 'details';
    if (pathname.startsWith(`${base}/build`)) return 'build';
    if (pathname.startsWith(`${base}/startup`)) return 'startup';
    if (pathname.startsWith(`${base}/database`)) return 'database';
    if (pathname.startsWith(`${base}/mounts`)) return 'mounts';
    if (pathname.startsWith(`${base}/manage`)) return 'manage';
    if (pathname.startsWith(`${base}/delete`)) return 'delete';
    const qTab = new URLSearchParams(search).get('tab');
    if (
        qTab === 'details' ||
        qTab === 'build' ||
        qTab === 'startup' ||
        qTab === 'database' ||
        qTab === 'mounts' ||
        qTab === 'manage' ||
        qTab === 'delete'
    ) {
        return qTab;
    }
    return 'overview';
}

interface ServerShowPayload {
    data: AdminServer;
    environment: Record<string, string>;
    unassigned_allocations: AdminAllocation[];
    available_mounts: AdminMount[];
    database_hosts: AdminDatabaseHost[];
    nests: AdminNest[];
}

export const ServerView: React.FC = () => {
    const { t } = useTranslation('ui');
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const history = useHistory();
    const activeTab = resolveTab(location.pathname, id, location.search);

    const [payload, setPayload] = useState<ServerShowPayload | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const server = payload?.data || null;
    useDocumentTitle(server ? server.name : `Server #${id}`);

    const fetchServer = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await http.get<ServerShowPayload>(`/admin/api/servers/${id}`);
            setPayload(data);
        } catch (err) {
            setError(extractApiErrors(err).message);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchServer();
    }, [fetchServer]);

    const base = `/admin/servers/view/${id}`;

    return (
        <PageTransition transitionKey={id}>
            <AdminPageHeader
                title={server ? server.name : `${t('admin.servers.title', 'Server')} #${id}`}
                description={server ? `${server.uuid} · ${server.node?.name || 'Unknown Node'}` : undefined}
                breadcrumbs={[
                    { label: t('nav.administration', 'Administration'), to: '/admin' },
                    { label: t('admin.servers.title', 'Servers'), to: '/admin/servers' },
                    { label: server ? server.name : `#${id}` },
                ]}
                actions={
                    <div className={'flex items-center gap-2'}>
                        {server && (
                            <AdminLinkButton to={`/server/${server.uuidShort}`} variant={'secondary'} size={'sm'}>
                                {t('dashboard.action_console', 'Open Client Console')}
                            </AdminLinkButton>
                        )}
                        <AdminLinkButton to={'/admin/servers'} variant={'secondary'} size={'sm'}>
                            {t('common.back', 'All Servers')}
                        </AdminLinkButton>
                    </div>
                }
                tabs={[
                    { label: t('admin.servers.tab_overview', 'Overview'), to: base, active: activeTab === 'overview' },
                    {
                        label: t('admin.servers.tab_details', 'Details'),
                        to: `${base}/details`,
                        active: activeTab === 'details',
                    },
                    {
                        label: t('admin.servers.tab_build', 'Build'),
                        to: `${base}/build`,
                        active: activeTab === 'build',
                    },
                    {
                        label: t('admin.servers.tab_startup', 'Startup'),
                        to: `${base}/startup`,
                        active: activeTab === 'startup',
                    },
                    {
                        label: t('admin.servers.tab_databases', 'Databases'),
                        to: `${base}/database`,
                        active: activeTab === 'database',
                    },
                    {
                        label: t('admin.servers.tab_mounts', 'Mounts'),
                        to: `${base}/mounts`,
                        active: activeTab === 'mounts',
                    },
                    {
                        label: t('admin.servers.tab_manage', 'Manage'),
                        to: `${base}/manage`,
                        active: activeTab === 'manage',
                    },
                    {
                        label: t('admin.servers.tab_delete', 'Delete'),
                        to: `${base}/delete`,
                        active: activeTab === 'delete',
                    },
                ]}
            />

            {error && <AdminAlert type={'error'} message={error} className={'mb-6'} />}

            {loading && !payload ? (
                <AdminPanel>
                    <div className={'py-8 text-center text-sm text-[#888888]'}>Loading server configuration...</div>
                </AdminPanel>
            ) : payload && server ? (
                <TabTransition
                    transitionKey={activeTab}
                    index={[
                        'overview',
                        'details',
                        'build',
                        'startup',
                        'database',
                        'mounts',
                        'manage',
                        'delete',
                    ].indexOf(activeTab)}
                >
                    {activeTab === 'overview' && <ServerOverviewTab server={server} />}
                    {activeTab === 'details' && <ServerDetailsTab server={server} onRefresh={fetchServer} />}
                    {activeTab === 'build' && (
                        <ServerBuildTab
                            server={server}
                            unassignedAllocations={payload.unassigned_allocations || []}
                            onRefresh={fetchServer}
                        />
                    )}
                    {activeTab === 'startup' && (
                        <ServerStartupTab server={server} nests={payload.nests || []} onRefresh={fetchServer} />
                    )}
                    {activeTab === 'database' && (
                        <ServerDatabasesTab
                            server={server}
                            databaseHosts={payload.database_hosts || []}
                            onRefresh={fetchServer}
                        />
                    )}
                    {activeTab === 'mounts' && (
                        <ServerMountsTab
                            server={server}
                            availableMounts={payload.available_mounts || []}
                            onRefresh={fetchServer}
                        />
                    )}
                    {activeTab === 'manage' && <ServerManageTab server={server} onRefresh={fetchServer} />}
                    {activeTab === 'delete' && (
                        <ServerDeleteTab server={server} onDeleted={() => history.push('/admin/servers')} />
                    )}
                </TabTransition>
            ) : null}
        </PageTransition>
    );
};

const ServerOverviewTab: React.FC<{ server: AdminServer }> = ({ server }) => {
    const nodeMem = server.node?.memory || Math.max(server.memory, 1);
    const nodeDisk = server.node?.disk || Math.max(server.disk, 1);

    return (
        <div className={'space-y-6'}>
            <div className={'grid grid-cols-1 lg:grid-cols-3 gap-6'}>
                <AdminPanel title={'Allocated Capacity'} description={'Share of host node resources.'}>
                    <div className={'flex items-center justify-around py-2 gap-4'}>
                        <CircularRing
                            value={server.memory}
                            max={nodeMem}
                            size={104}
                            strokeWidth={6}
                            label={'Memory'}
                            sublabel={`${formatMb(server.memory)} / ${formatMb(nodeMem)}`}
                        />
                        <CircularRing
                            value={server.disk}
                            max={nodeDisk}
                            size={104}
                            strokeWidth={6}
                            label={'Disk'}
                            sublabel={`${formatMb(server.disk)} / ${formatMb(nodeDisk)}`}
                        />
                    </div>
                </AdminPanel>

                <AdminPanel title={'Compute & Feature Limits'} className={'lg:col-span-2'} noPadding>
                    <div
                        className={
                            'grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[#1f1f1f]'
                        }
                    >
                        <div className={'p-5'}>
                            <div className={'text-sm text-[#888888]'}>CPU Limit</div>
                            <div className={'mt-1 text-2xl font-semibold text-[#ededed]'}>
                                <AnimatedCounter value={server.cpu} suffix={'%'} />
                            </div>
                        </div>
                        <div className={'p-5'}>
                            <div className={'text-sm text-[#888888]'}>Databases</div>
                            <div className={'mt-1 text-2xl font-semibold text-[#ededed]'}>
                                <AnimatedCounter value={server.database_limit ?? 0} />
                            </div>
                        </div>
                        <div className={'p-5'}>
                            <div className={'text-sm text-[#888888]'}>Allocations</div>
                            <div className={'mt-1 text-2xl font-semibold text-[#ededed]'}>
                                <AnimatedCounter value={server.allocation_limit ?? 0} />
                            </div>
                        </div>
                        <div className={'p-5'}>
                            <div className={'text-sm text-[#888888]'}>Backups</div>
                            <div className={'mt-1 text-2xl font-semibold text-[#ededed]'}>
                                <AnimatedCounter value={server.backup_limit ?? 0} />
                            </div>
                        </div>
                    </div>
                </AdminPanel>
            </div>

            <AdminPanel title={'Server Metadata'} noPadding>
                <div
                    className={
                        'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[#1f1f1f]'
                    }
                >
                    <div className={'p-4'}>
                        <div className={'text-sm text-[#888888]'}>Owner</div>
                        <div className={'mt-1 text-sm text-[#ededed] text-start'}>
                            {server.user ? (
                                <Link to={`/admin/users/view/${server.user.id}`} className={'hover:underline'}>
                                    {server.user.username} (
                                    <span dir={'ltr'} className={'inline-block'}>
                                        {server.user.email}
                                    </span>
                                    )
                                </Link>
                            ) : (
                                '—'
                            )}
                        </div>
                    </div>
                    <div className={'p-4'}>
                        <div className={'text-sm text-[#888888]'}>Node & Primary Allocation</div>
                        <div className={'mt-1 text-sm text-[#ededed] tabular-nums text-start'}>
                            {server.node ? (
                                <Link to={`/admin/nodes/view/${server.node.id}`} className={'hover:underline'}>
                                    {server.node.name}
                                </Link>
                            ) : (
                                '—'
                            )}
                            {server.allocation ? (
                                <>
                                    {' · '}
                                    <span dir={'ltr'} className={'inline-block'}>
                                        {server.allocation.ip}:{server.allocation.port}
                                    </span>
                                </>
                            ) : null}
                        </div>
                    </div>
                    <div className={'p-4'}>
                        <div className={'text-sm text-[#888888]'}>Nest & Egg</div>
                        <div className={'mt-1 text-sm text-[#ededed]'}>
                            {server.nest?.name || '—'} / {server.egg?.name || '—'}
                        </div>
                    </div>
                </div>
            </AdminPanel>
        </div>
    );
};

const ServerDetailsTab: React.FC<{ server: AdminServer; onRefresh: () => void }> = ({ server, onRefresh }) => {
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [name, setName] = useState(server.name);
    const [externalId, setExternalId] = useState(server.external_id || '');
    const [ownerId, setOwnerId] = useState(String(server.owner_id));
    const [description, setDescription] = useState(server.description || '');
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        http.get<AdminRawPaginatedResponse<AdminUser>>('/admin/api/users', { params: { per_page: 100 } })
            .then((res) => setUsers(res.data.data || []))
            .catch(() => {
                // Ignore
            });
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setNotice(null);
        setFieldErrors({});

        try {
            await http.patch(`/admin/api/servers/${server.id}/details`, {
                name,
                external_id: externalId.trim() || null,
                owner_id: Number(ownerId),
                description: description.trim() || null,
            });
            setNotice({ type: 'success', message: 'Server details updated.' });
            onRefresh();
        } catch (err) {
            const parsed = extractApiErrors(err);
            setNotice({ type: 'error', message: parsed.message });
            setFieldErrors(parsed.fields);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={'space-y-6'}>
            {notice && <AdminAlert type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

            <form onSubmit={handleSubmit}>
                <AdminPanel
                    title={'Base Information'}
                    footer={
                        <div className={'flex justify-end w-full'}>
                            <AdminButton type={'submit'} variant={'primary'} size={'sm'} loading={saving}>
                                Update Details
                            </AdminButton>
                        </div>
                    }
                >
                    <div className={'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
                        <AdminField label={'Server Name'} htmlFor={'det-name'} required error={fieldErrors.name}>
                            <AdminInput
                                id={'det-name'}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                hasError={Boolean(fieldErrors.name)}
                            />
                        </AdminField>
                        <AdminField label={'External Identifier'} htmlFor={'det-ext'} error={fieldErrors.external_id}>
                            <AdminInput
                                id={'det-ext'}
                                value={externalId}
                                onChange={(e) => setExternalId(e.target.value)}
                            />
                        </AdminField>
                        <AdminField label={'Server Owner'} htmlFor={'det-owner'} required error={fieldErrors.owner_id}>
                            <AdminSelect id={'det-owner'} value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
                                {users.map((u) => (
                                    <option key={u.id} value={String(u.id)}>
                                        {u.username} ({u.email})
                                    </option>
                                ))}
                            </AdminSelect>
                        </AdminField>
                        <AdminField
                            label={'Description'}
                            htmlFor={'det-desc'}
                            error={fieldErrors.description}
                            className={'sm:col-span-2'}
                        >
                            <AdminTextarea
                                id={'det-desc'}
                                rows={3}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </AdminField>
                    </div>
                </AdminPanel>
            </form>
        </div>
    );
};

const ServerBuildTab: React.FC<{
    server: AdminServer;
    unassignedAllocations: AdminAllocation[];
    onRefresh: () => void;
}> = ({ server, unassignedAllocations, onRefresh }) => {
    const [memory, setMemory] = useState(String(server.memory));
    const [swap, setSwap] = useState(String(server.swap));
    const [disk, setDisk] = useState(String(server.disk));
    const [io, setIo] = useState(String(server.io));
    const [cpu, setCpu] = useState(String(server.cpu));
    const [threads, setThreads] = useState(server.threads || '');
    const [oomDisabled, setOomDisabled] = useState(server.oom_disabled);
    const [databaseLimit, setDatabaseLimit] = useState(
        server.database_limit !== null ? String(server.database_limit) : ''
    );
    const [allocationLimit, setAllocationLimit] = useState(
        server.allocation_limit !== null ? String(server.allocation_limit) : ''
    );
    const [backupLimit, setBackupLimit] = useState(server.backup_limit !== null ? String(server.backup_limit) : '');

    const [allocationId, setAllocationId] = useState(String(server.allocation_id));
    const [addAllocations, setAddAllocations] = useState<number[]>([]);
    const [removeAllocations, setRemoveAllocations] = useState<number[]>([]);

    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const assignedAllocations = server.allocations || (server.allocation ? [server.allocation] : []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setNotice(null);
        setFieldErrors({});

        try {
            await http.post(`/admin/api/servers/${server.id}/build`, {
                allocation_id: Number(allocationId),
                add_allocations: addAllocations,
                remove_allocations: removeAllocations,
                memory: Number(memory),
                swap: Number(swap),
                disk: Number(disk),
                io: Number(io),
                cpu: Number(cpu),
                threads: threads.trim() || null,
                oom_disabled: oomDisabled,
                database_limit: databaseLimit === '' ? null : Number(databaseLimit),
                allocation_limit: allocationLimit === '' ? null : Number(allocationLimit),
                backup_limit: backupLimit === '' ? null : Number(backupLimit),
            });
            setAddAllocations([]);
            setRemoveAllocations([]);
            setNotice({ type: 'success', message: 'Build configuration updated.' });
            onRefresh();
        } catch (err) {
            const parsed = extractApiErrors(err);
            setNotice({ type: 'error', message: parsed.message });
            setFieldErrors(parsed.fields);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={'space-y-6'}>
            {notice && <AdminAlert type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

            <form onSubmit={handleSubmit} className={'space-y-6'}>
                <div className={'grid grid-cols-1 lg:grid-cols-2 gap-6'}>
                    <AdminPanel title={'Resource Management'}>
                        <div className={'grid grid-cols-2 gap-4'}>
                            <AdminField label={'Memory (MB)'} htmlFor={'bld-mem'} required error={fieldErrors.memory}>
                                <AdminInput
                                    id={'bld-mem'}
                                    type={'number'}
                                    value={memory}
                                    onChange={(e) => setMemory(e.target.value)}
                                    className={'tabular-nums'}
                                />
                            </AdminField>
                            <AdminField label={'Swap (MB)'} htmlFor={'bld-swap'} required error={fieldErrors.swap}>
                                <AdminInput
                                    id={'bld-swap'}
                                    type={'number'}
                                    value={swap}
                                    onChange={(e) => setSwap(e.target.value)}
                                    className={'tabular-nums'}
                                />
                            </AdminField>
                            <AdminField
                                label={'Disk Space (MB)'}
                                htmlFor={'bld-disk'}
                                required
                                error={fieldErrors.disk}
                            >
                                <AdminInput
                                    id={'bld-disk'}
                                    type={'number'}
                                    value={disk}
                                    onChange={(e) => setDisk(e.target.value)}
                                    className={'tabular-nums'}
                                />
                            </AdminField>
                            <AdminField label={'CPU Limit (%)'} htmlFor={'bld-cpu'} required error={fieldErrors.cpu}>
                                <AdminInput
                                    id={'bld-cpu'}
                                    type={'number'}
                                    value={cpu}
                                    onChange={(e) => setCpu(e.target.value)}
                                    className={'tabular-nums'}
                                />
                            </AdminField>
                            <AdminField label={'Block IO Weight'} htmlFor={'bld-io'} required error={fieldErrors.io}>
                                <AdminInput
                                    id={'bld-io'}
                                    type={'number'}
                                    value={io}
                                    onChange={(e) => setIo(e.target.value)}
                                    className={'tabular-nums'}
                                />
                            </AdminField>
                            <AdminField label={'CPU Pinning'} htmlFor={'bld-threads'} error={fieldErrors.threads}>
                                <AdminInput
                                    id={'bld-threads'}
                                    value={threads}
                                    onChange={(e) => setThreads(e.target.value)}
                                    className={'font-mono'}
                                />
                            </AdminField>
                        </div>
                        <div className={'mt-4'}>
                            <AdminCheckbox
                                id={'bld-oom'}
                                checked={oomDisabled}
                                onChange={setOomDisabled}
                                label={'OOM Killer Disabled'}
                            />
                        </div>
                    </AdminPanel>

                    <AdminPanel title={'Feature Limits & Allocations'}>
                        <div className={'space-y-4'}>
                            <div className={'grid grid-cols-3 gap-4'}>
                                <AdminField label={'Database Limit'} htmlFor={'bld-db'}>
                                    <AdminInput
                                        id={'bld-db'}
                                        type={'number'}
                                        value={databaseLimit}
                                        onChange={(e) => setDatabaseLimit(e.target.value)}
                                        className={'tabular-nums'}
                                    />
                                </AdminField>
                                <AdminField label={'Allocation Limit'} htmlFor={'bld-alloclim'}>
                                    <AdminInput
                                        id={'bld-alloclim'}
                                        type={'number'}
                                        value={allocationLimit}
                                        onChange={(e) => setAllocationLimit(e.target.value)}
                                        className={'tabular-nums'}
                                    />
                                </AdminField>
                                <AdminField label={'Backup Limit'} htmlFor={'bld-bak'}>
                                    <AdminInput
                                        id={'bld-bak'}
                                        type={'number'}
                                        value={backupLimit}
                                        onChange={(e) => setBackupLimit(e.target.value)}
                                        className={'tabular-nums'}
                                    />
                                </AdminField>
                            </div>

                            <AdminField label={'Primary Allocation'} htmlFor={'bld-primary-alloc'}>
                                <AdminSelect
                                    id={'bld-primary-alloc'}
                                    value={allocationId}
                                    onChange={(e) => setAllocationId(e.target.value)}
                                >
                                    {assignedAllocations.map((a) => (
                                        <option key={a.id} value={String(a.id)}>
                                            {a.ip}:{a.port}
                                        </option>
                                    ))}
                                </AdminSelect>
                            </AdminField>

                            {unassignedAllocations.length > 0 && (
                                <AdminField label={'Assign Additional Allocations'}>
                                    <div
                                        className={
                                            'max-h-24 overflow-y-auto border border-[#1f1f1f] rounded-md p-2.5 space-y-1 bg-[#000000]'
                                        }
                                    >
                                        {unassignedAllocations.map((a) => (
                                            <AdminCheckbox
                                                key={a.id}
                                                id={`bld-add-${a.id}`}
                                                checked={addAllocations.includes(a.id)}
                                                onChange={(checked) =>
                                                    setAddAllocations((prev) =>
                                                        checked ? [...prev, a.id] : prev.filter((x) => x !== a.id)
                                                    )
                                                }
                                                label={`${a.ip}:${a.port}`}
                                            />
                                        ))}
                                    </div>
                                </AdminField>
                            )}

                            {assignedAllocations.length > 1 && (
                                <AdminField label={'Remove Additional Allocations'}>
                                    <div
                                        className={
                                            'max-h-24 overflow-y-auto border border-[#1f1f1f] rounded-md p-2.5 space-y-1 bg-[#000000]'
                                        }
                                    >
                                        {assignedAllocations
                                            .filter((a) => String(a.id) !== allocationId)
                                            .map((a) => (
                                                <AdminCheckbox
                                                    key={a.id}
                                                    id={`bld-rem-${a.id}`}
                                                    checked={removeAllocations.includes(a.id)}
                                                    onChange={(checked) =>
                                                        setRemoveAllocations((prev) =>
                                                            checked ? [...prev, a.id] : prev.filter((x) => x !== a.id)
                                                        )
                                                    }
                                                    label={`${a.ip}:${a.port}`}
                                                />
                                            ))}
                                    </div>
                                </AdminField>
                            )}
                        </div>
                    </AdminPanel>
                </div>

                <div className={'flex justify-end'}>
                    <AdminButton type={'submit'} variant={'primary'} size={'sm'} loading={saving}>
                        Update Build Configuration
                    </AdminButton>
                </div>
            </form>
        </div>
    );
};

const ServerStartupTab: React.FC<{
    server: AdminServer;
    nests: AdminNest[];
    onRefresh: () => void;
}> = ({ server, nests, onRefresh }) => {
    const [startup, setStartup] = useState(server.startup);
    const [nestId, setNestId] = useState(String(server.nest_id));
    const [eggId, setEggId] = useState(String(server.egg_id));
    const [dockerImage, setDockerImage] = useState(server.image);
    const [customDockerImage, setCustomDockerImage] = useState('');
    const [skipScripts, setSkipScripts] = useState(server.skip_scripts);
    const [environment, setEnvironment] = useState<Record<string, string>>(() => {
        const init: Record<string, string> = {};
        (server.variables || []).forEach((v) => {
            init[v.env_variable] = v.server_value ?? v.default_value ?? '';
        });
        return init;
    });

    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const selectedNest = useMemo(() => nests.find((n) => String(n.id) === nestId) || null, [nests, nestId]);
    const eggs = useMemo(() => selectedNest?.eggs || [], [selectedNest]);
    const selectedEgg = useMemo(
        () => eggs.find((e) => String(e.id) === eggId) || server.egg || null,
        [eggs, eggId, server.egg]
    );

    const handleNestChange = (newNestId: string) => {
        setNestId(newNestId);
        const found = nests.find((n) => String(n.id) === newNestId);
        const firstEgg = found?.eggs?.[0];
        if (firstEgg) {
            setEggId(String(firstEgg.id));
            setStartup(firstEgg.startup);
            const firstImg = Object.values(firstEgg.docker_images || {})[0];
            if (firstImg) setDockerImage(firstImg);
        }
    };

    const handleEggChange = (newEggId: string) => {
        setEggId(newEggId);
        const found = eggs.find((e) => String(e.id) === newEggId);
        if (found) {
            setStartup(found.startup);
            const firstImg = Object.values(found.docker_images || {})[0];
            if (firstImg) setDockerImage(firstImg);
            const nextEnv: Record<string, string> = {};
            (found.variables || []).forEach((v) => {
                nextEnv[v.env_variable] = environment[v.env_variable] ?? v.default_value ?? '';
            });
            setEnvironment(nextEnv);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setNotice(null);
        try {
            await http.post(`/admin/api/servers/${server.id}/startup`, {
                startup,
                nest_id: Number(nestId),
                egg_id: Number(eggId),
                docker_image: dockerImage,
                custom_docker_image: customDockerImage.trim() || undefined,
                skip_scripts: skipScripts,
                environment,
            });
            setNotice({ type: 'success', message: 'Startup configuration saved.' });
            onRefresh();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
        } finally {
            setSaving(false);
        }
    };

    const dockerEntries = Object.entries(selectedEgg?.docker_images || {});
    const vars = selectedEgg?.variables || server.variables || [];

    return (
        <div className={'space-y-6'}>
            {notice && <AdminAlert type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

            <form onSubmit={handleSubmit} className={'space-y-6'}>
                <AdminPanel
                    title={'Startup Command & Service'}
                    footer={
                        <div className={'flex justify-end w-full'}>
                            <AdminButton type={'submit'} variant={'primary'} size={'sm'} loading={saving}>
                                Save Startup Settings
                            </AdminButton>
                        </div>
                    }
                >
                    <div className={'space-y-4'}>
                        <AdminField label={'Startup Command'} htmlFor={'st-cmd'} required>
                            <AdminInput
                                id={'st-cmd'}
                                value={startup}
                                onChange={(e) => setStartup(e.target.value)}
                                className={'font-mono'}
                                required
                            />
                        </AdminField>

                        <div className={'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4'}>
                            <AdminField label={'Nest'} htmlFor={'st-nest'}>
                                <AdminSelect
                                    id={'st-nest'}
                                    value={nestId}
                                    onChange={(e) => handleNestChange(e.target.value)}
                                >
                                    {nests.map((n) => (
                                        <option key={n.id} value={String(n.id)}>
                                            {n.name}
                                        </option>
                                    ))}
                                </AdminSelect>
                            </AdminField>
                            <AdminField label={'Egg'} htmlFor={'st-egg'}>
                                <AdminSelect
                                    id={'st-egg'}
                                    value={eggId}
                                    onChange={(e) => handleEggChange(e.target.value)}
                                >
                                    {eggs.map((eg) => (
                                        <option key={eg.id} value={String(eg.id)}>
                                            {eg.name}
                                        </option>
                                    ))}
                                </AdminSelect>
                            </AdminField>
                            <AdminField label={'Docker Image'} htmlFor={'st-img'}>
                                <AdminSelect
                                    id={'st-img'}
                                    value={dockerImage}
                                    onChange={(e) => setDockerImage(e.target.value)}
                                >
                                    {dockerEntries.map(([label, val]) => (
                                        <option key={val} value={val}>
                                            {label} ({val})
                                        </option>
                                    ))}
                                    {!dockerEntries.some(([, val]) => val === dockerImage) && (
                                        <option value={dockerImage}>{dockerImage}</option>
                                    )}
                                </AdminSelect>
                            </AdminField>
                            <AdminField label={'Custom Docker Image'} htmlFor={'st-custom-img'}>
                                <AdminInput
                                    id={'st-custom-img'}
                                    value={customDockerImage}
                                    onChange={(e) => setCustomDockerImage(e.target.value)}
                                    placeholder={'Optional override'}
                                    className={'font-mono'}
                                />
                            </AdminField>
                        </div>

                        <AdminCheckbox
                            id={'st-skip'}
                            checked={skipScripts}
                            onChange={setSkipScripts}
                            label={'Skip Egg Install Script'}
                        />

                        {vars.length > 0 && (
                            <div className={'pt-4 border-t border-[#1f1f1f]'}>
                                <div className={'text-xs font-medium text-[#ededed] mb-3'}>Environment Variables</div>
                                <div className={'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
                                    {vars.map((v) => (
                                        <AdminField
                                            key={v.id}
                                            label={`${v.name} (${v.env_variable})`}
                                            htmlFor={`st-var-${v.env_variable}`}
                                            description={v.description}
                                        >
                                            <AdminInput
                                                id={`st-var-${v.env_variable}`}
                                                value={environment[v.env_variable] ?? ''}
                                                onChange={(e) =>
                                                    setEnvironment((prev) => ({
                                                        ...prev,
                                                        [v.env_variable]: e.target.value,
                                                    }))
                                                }
                                            />
                                        </AdminField>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </AdminPanel>
            </form>
        </div>
    );
};

export default ServerView;
