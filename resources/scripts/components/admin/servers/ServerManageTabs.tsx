import React, { useEffect, useState } from 'react';
import http from '@/api/http';
import {
    AdminAllocation,
    AdminDatabaseHost,
    AdminMount,
    AdminNode,
    AdminRawPaginatedResponse,
    AdminServer,
} from '@/api/admin/types';
import {
    AdminAlert,
    AdminButton,
    AdminCheckbox,
    AdminConfirmModal,
    AdminField,
    AdminInput,
    AdminPanel,
    AdminSelect,
    extractApiErrors,
} from '@/components/admin/AdminElements';

export const ServerDatabasesTab: React.FC<{
    server: AdminServer;
    databaseHosts: AdminDatabaseHost[];
    onRefresh: () => void;
}> = ({ server, databaseHosts, onRefresh }) => {
    const [hostId, setHostId] = useState(databaseHosts[0] ? String(databaseHosts[0].id) : '');
    const [dbName, setDbName] = useState('');
    const [remote, setRemote] = useState('%');
    const [maxConnections, setMaxConnections] = useState('');
    const [creating, setCreating] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);
        setNotice(null);
        try {
            await http.post(`/admin/api/servers/${server.id}/databases`, {
                database_host_id: Number(hostId),
                database: dbName.trim(),
                remote: remote.trim() || '%',
                max_connections: maxConnections ? Number(maxConnections) : null,
            });
            setDbName('');
            setNotice({ type: 'success', message: 'Database created.' });
            onRefresh();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
        } finally {
            setCreating(false);
        }
    };

    const handleResetPassword = async (databaseId: number) => {
        setNotice(null);
        try {
            await http.patch(`/admin/api/servers/${server.id}/databases`, { database_id: databaseId });
            setNotice({ type: 'success', message: 'Database password rotated.' });
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await http.delete(`/admin/api/servers/${server.id}/databases/${deleteTarget}`);
            setDeleteTarget(null);
            setNotice({ type: 'success', message: 'Database deleted.' });
            onRefresh();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
            setDeleteTarget(null);
        } finally {
            setDeleting(false);
        }
    };

    const databases = server.databases || [];

    return (
        <div className={'space-y-6'}>
            {notice && <AdminAlert type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

            <div className={'grid grid-cols-1 lg:grid-cols-3 gap-6'}>
                <AdminPanel title={'Create Database'}>
                    <form onSubmit={handleCreate} className={'space-y-4'}>
                        <AdminField label={'Database Host'} htmlFor={'db-host'} required>
                            <AdminSelect
                                id={'db-host'}
                                value={hostId}
                                onChange={(e) => setHostId(e.target.value)}
                                disabled={databaseHosts.length === 0}
                            >
                                {databaseHosts.length === 0 ? (
                                    <option value={''}>No database hosts configured</option>
                                ) : (
                                    databaseHosts.map((h) => (
                                        <option key={h.id} value={String(h.id)}>
                                            {h.name} ({h.host}:{h.port})
                                        </option>
                                    ))
                                )}
                            </AdminSelect>
                        </AdminField>
                        <AdminField label={'Database Name'} htmlFor={'db-name'} required>
                            <AdminInput
                                id={'db-name'}
                                value={dbName}
                                onChange={(e) => setDbName(e.target.value)}
                                placeholder={'main'}
                                required
                            />
                        </AdminField>
                        <AdminField label={'Connections From'} htmlFor={'db-remote'} required>
                            <AdminInput
                                id={'db-remote'}
                                value={remote}
                                onChange={(e) => setRemote(e.target.value)}
                                placeholder={'%'}
                                className={'font-mono'}
                                required
                            />
                        </AdminField>
                        <AdminField label={'Max Connections'} htmlFor={'db-max'}>
                            <AdminInput
                                id={'db-max'}
                                type={'number'}
                                value={maxConnections}
                                onChange={(e) => setMaxConnections(e.target.value)}
                                placeholder={'Unlimited'}
                                className={'tabular-nums'}
                            />
                        </AdminField>
                        <AdminButton
                            type={'submit'}
                            variant={'primary'}
                            size={'sm'}
                            loading={creating}
                            disabled={databaseHosts.length === 0}
                            className={'w-full'}
                        >
                            Create Database
                        </AdminButton>
                    </form>
                </AdminPanel>

                <AdminPanel title={'Assigned Databases'} className={'lg:col-span-2'} noPadding>
                    <div className={'overflow-x-auto'}>
                        <table className={'w-full text-left border-collapse'}>
                            <thead>
                                <tr className={'border-b border-[#1f1f1f] text-sm font-medium text-[#888888]'}>
                                    <th className={'py-3 px-4 font-medium'}>Database</th>
                                    <th className={'py-3 px-4 font-medium'}>Username</th>
                                    <th className={'py-3 px-4 font-medium'}>Remote</th>
                                    <th className={'py-3 px-4 font-medium'}>Host</th>
                                    <th className={'py-3 px-4 font-medium text-right'}>Actions</th>
                                </tr>
                            </thead>
                            <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                {databases.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className={'py-8 px-4 text-center text-[#888888]'}>
                                            No databases assigned to this server.
                                        </td>
                                    </tr>
                                ) : (
                                    databases.map((db) => (
                                        <tr key={db.id} className={'hover:bg-[#111111] transition-colors'}>
                                            <td className={'py-3 px-4 font-mono text-xs text-[#ededed]'}>
                                                {db.database}
                                            </td>
                                            <td className={'py-3 px-4 font-mono text-xs text-[#888888]'}>
                                                {db.username}
                                            </td>
                                            <td className={'py-3 px-4 font-mono text-xs text-[#888888]'}>
                                                {db.remote}
                                            </td>
                                            <td className={'py-3 px-4 text-xs text-[#888888]'}>
                                                {db.host ? `${db.host.host}:${db.host.port}` : '—'}
                                            </td>
                                            <td className={'py-3 px-4 text-right space-x-2'}>
                                                <AdminButton
                                                    variant={'secondary'}
                                                    size={'sm'}
                                                    onClick={() => handleResetPassword(db.id)}
                                                >
                                                    Rotate Password
                                                </AdminButton>
                                                <AdminButton
                                                    variant={'danger'}
                                                    size={'sm'}
                                                    onClick={() => setDeleteTarget(db.id)}
                                                >
                                                    Delete
                                                </AdminButton>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </AdminPanel>
            </div>

            <AdminConfirmModal
                open={Boolean(deleteTarget)}
                title={'Delete Database'}
                description={'This drops the database and its user on the database host. This cannot be undone.'}
                confirmLabel={'Delete Database'}
                loading={deleting}
                onClose={() => setDeleteTarget(null)}
                onConfirm={handleDelete}
            />
        </div>
    );
};

export const ServerMountsTab: React.FC<{
    server: AdminServer;
    availableMounts: AdminMount[];
    onRefresh: () => void;
}> = ({ server, availableMounts, onRefresh }) => {
    const mountedIds = new Set((server.mounts || []).map((m) => m.id));
    const unmounted = availableMounts.filter((m) => !mountedIds.has(m.id));
    const [mountId, setMountId] = useState(unmounted[0] ? String(unmounted[0].id) : '');
    const [adding, setAdding] = useState(false);
    const [removeId, setRemoveId] = useState<number | null>(null);
    const [removing, setRemoving] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    useEffect(() => {
        if (unmounted.length > 0 && !unmounted.some((m) => String(m.id) === mountId)) {
            setMountId(String(unmounted[0].id));
        }
    }, [unmounted, mountId]);

    const handleAdd = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!mountId) return;
        setAdding(true);
        setNotice(null);
        try {
            await http.post(`/admin/api/servers/${server.id}/mounts`, { mount_id: Number(mountId) });
            setNotice({ type: 'success', message: 'Mount attached.' });
            onRefresh();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
        } finally {
            setAdding(false);
        }
    };

    const handleRemove = async () => {
        if (!removeId) return;
        setRemoving(true);
        try {
            await http.delete(`/admin/api/servers/${server.id}/mounts/${removeId}`);
            setRemoveId(null);
            setNotice({ type: 'success', message: 'Mount detached.' });
            onRefresh();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
            setRemoveId(null);
        } finally {
            setRemoving(false);
        }
    };

    return (
        <div className={'space-y-6'}>
            {notice && <AdminAlert type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

            <div className={'grid grid-cols-1 lg:grid-cols-3 gap-6'}>
                <AdminPanel title={'Attach Mount'}>
                    <form onSubmit={handleAdd} className={'space-y-4'}>
                        <AdminField label={'Available Mount'} htmlFor={'srv-mount'}>
                            <AdminSelect
                                id={'srv-mount'}
                                value={mountId}
                                onChange={(e) => setMountId(e.target.value)}
                                disabled={unmounted.length === 0}
                            >
                                {unmounted.length === 0 ? (
                                    <option value={''}>No additional mounts available</option>
                                ) : (
                                    unmounted.map((m) => (
                                        <option key={m.id} value={String(m.id)}>
                                            {m.name} ({m.source} → {m.target})
                                        </option>
                                    ))
                                )}
                            </AdminSelect>
                        </AdminField>
                        <AdminButton
                            type={'submit'}
                            variant={'primary'}
                            size={'sm'}
                            loading={adding}
                            disabled={unmounted.length === 0}
                            className={'w-full'}
                        >
                            Add Mount
                        </AdminButton>
                    </form>
                </AdminPanel>

                <AdminPanel title={'Attached Mounts'} className={'lg:col-span-2'} noPadding>
                    <div className={'overflow-x-auto'}>
                        <table className={'w-full text-left border-collapse'}>
                            <thead>
                                <tr className={'border-b border-[#1f1f1f] text-sm font-medium text-[#888888]'}>
                                    <th className={'py-3 px-4 font-medium'}>Name</th>
                                    <th className={'py-3 px-4 font-medium'}>Source</th>
                                    <th className={'py-3 px-4 font-medium'}>Target</th>
                                    <th className={'py-3 px-4 font-medium'}>Mode</th>
                                    <th className={'py-3 px-4 font-medium text-right'}>Action</th>
                                </tr>
                            </thead>
                            <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                {(server.mounts || []).length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className={'py-8 px-4 text-center text-[#888888]'}>
                                            No mounts attached to this server.
                                        </td>
                                    </tr>
                                ) : (
                                    (server.mounts || []).map((m) => (
                                        <tr key={m.id} className={'hover:bg-[#111111] transition-colors'}>
                                            <td className={'py-3 px-4 font-medium text-[#ededed]'}>{m.name}</td>
                                            <td className={'py-3 px-4 font-mono text-xs text-[#888888]'}>{m.source}</td>
                                            <td className={'py-3 px-4 font-mono text-xs text-[#888888]'}>{m.target}</td>
                                            <td className={'py-3 px-4 text-xs text-[#888888]'}>
                                                {m.read_only ? 'Read Only' : 'Read / Write'}
                                            </td>
                                            <td className={'py-3 px-4 text-right'}>
                                                <AdminButton
                                                    variant={'danger'}
                                                    size={'sm'}
                                                    onClick={() => setRemoveId(m.id)}
                                                >
                                                    Detach
                                                </AdminButton>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </AdminPanel>
            </div>

            <AdminConfirmModal
                open={Boolean(removeId)}
                title={'Detach Mount'}
                description={'Remove this mount from the server? Restart the server for changes to take effect.'}
                confirmLabel={'Detach'}
                loading={removing}
                onClose={() => setRemoveId(null)}
                onConfirm={handleRemove}
            />
        </div>
    );
};

export const ServerManageTab: React.FC<{
    server: AdminServer;
    onRefresh: () => void;
}> = ({ server, onRefresh }) => {
    const [nodes, setNodes] = useState<AdminNode[]>([]);
    const [targetNodeId, setTargetNodeId] = useState('');
    const [targetAllocations, setTargetAllocations] = useState<AdminAllocation[]>([]);
    const [targetAllocId, setTargetAllocId] = useState('');
    const [targetAdditional, setTargetAdditional] = useState<number[]>([]);

    const [confirmReinstall, setConfirmReinstall] = useState(false);
    const [confirmTransfer, setConfirmTransfer] = useState(false);
    const [loadingAction, setLoadingAction] = useState<string | null>(null);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    useEffect(() => {
        http.get<AdminRawPaginatedResponse<AdminNode>>('/admin/api/nodes', { params: { per_page: 100 } })
            .then((res) => {
                const otherNodes = (res.data.data || []).filter((n) => n.id !== server.node_id);
                setNodes(otherNodes);
                if (otherNodes.length > 0) setTargetNodeId(String(otherNodes[0].id));
            })
            .catch(() => {
                // Ignore
            });
    }, [server.node_id]);

    useEffect(() => {
        if (!targetNodeId) {
            setTargetAllocations([]);
            setTargetAllocId('');
            return;
        }
        http.get<AdminRawPaginatedResponse<AdminAllocation>>(`/admin/api/nodes/${targetNodeId}/allocations`, {
            params: { 'filter[unassigned]': 1, per_page: 100 },
        })
            .then((res) => {
                const list = res.data.data || [];
                setTargetAllocations(list);
                setTargetAllocId(list[0] ? String(list[0].id) : '');
                setTargetAdditional([]);
            })
            .catch(() => {
                setTargetAllocations([]);
                setTargetAllocId('');
            });
    }, [targetNodeId]);

    const runManageAction = async (action: string, payload?: Record<string, any>) => {
        setLoadingAction(action);
        setNotice(null);
        try {
            await http.post(`/admin/api/servers/${server.id}/manage/${action}`, payload);
            setNotice({ type: 'success', message: `Action "${action}" completed.` });
            onRefresh();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
        } finally {
            setLoadingAction(null);
            setConfirmReinstall(false);
            setConfirmTransfer(false);
        }
    };

    const isSuspended = server.status === 'suspended';

    return (
        <div className={'space-y-6'}>
            {notice && <AdminAlert type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

            <div className={'grid grid-cols-1 md:grid-cols-3 gap-6'}>
                <AdminPanel
                    title={'Install Status'}
                    description={'Toggle whether Wings considers this server installed.'}
                    footer={
                        <AdminButton
                            variant={'secondary'}
                            size={'sm'}
                            loading={loadingAction === 'toggle'}
                            onClick={() => runManageAction('toggle')}
                        >
                            Toggle Install Status
                        </AdminButton>
                    }
                >
                    <p className={'text-xs text-[#888888] leading-relaxed'}>
                        Current state:{' '}
                        <span className={'text-[#ededed] font-medium'}>
                            {server.status === 'installing' ? 'Installing' : 'Installed'}
                        </span>
                    </p>
                </AdminPanel>

                <AdminPanel
                    title={'Suspension'}
                    description={'Suspend or restore user and network access to this server.'}
                    footer={
                        <AdminButton
                            variant={isSuspended ? 'primary' : 'danger'}
                            size={'sm'}
                            loading={loadingAction === 'suspension'}
                            onClick={() =>
                                runManageAction('suspension', { action: isSuspended ? 'unsuspend' : 'suspend' })
                            }
                        >
                            {isSuspended ? 'Unsuspend Server' : 'Suspend Server'}
                        </AdminButton>
                    }
                >
                    <p className={'text-xs text-[#888888] leading-relaxed'}>
                        Current state:{' '}
                        <span className={'text-[#ededed] font-medium'}>{isSuspended ? 'Suspended' : 'Active'}</span>
                    </p>
                </AdminPanel>

                <AdminPanel
                    title={'Reinstall Server'}
                    description={'Runs the Egg install script again inside a fresh container.'}
                    footer={
                        <AdminButton variant={'danger'} size={'sm'} onClick={() => setConfirmReinstall(true)}>
                            Reinstall Server
                        </AdminButton>
                    }
                >
                    <p className={'text-xs text-[#888888] leading-relaxed'}>
                        Existing files may be overwritten depending on the Egg installation script.
                    </p>
                </AdminPanel>
            </div>

            <AdminPanel
                title={'Transfer Server'}
                description={'Move this server and its volume archive to another Wings node.'}
                footer={
                    <AdminButton
                        variant={'primary'}
                        size={'sm'}
                        disabled={!targetNodeId || !targetAllocId}
                        onClick={() => setConfirmTransfer(true)}
                    >
                        Transfer Server
                    </AdminButton>
                }
            >
                {nodes.length === 0 ? (
                    <p className={'text-sm text-[#888888]'}>No other nodes are available to transfer this server to.</p>
                ) : (
                    <div className={'grid grid-cols-1 md:grid-cols-2 gap-4'}>
                        <AdminField label={'Destination Node'} htmlFor={'transfer-node'}>
                            <AdminSelect
                                id={'transfer-node'}
                                value={targetNodeId}
                                onChange={(e) => setTargetNodeId(e.target.value)}
                            >
                                {nodes.map((n) => (
                                    <option key={n.id} value={String(n.id)}>
                                        {n.name} ({n.fqdn})
                                    </option>
                                ))}
                            </AdminSelect>
                        </AdminField>
                        <AdminField label={'Primary Allocation on Destination'} htmlFor={'transfer-alloc'}>
                            <AdminSelect
                                id={'transfer-alloc'}
                                value={targetAllocId}
                                onChange={(e) => setTargetAllocId(e.target.value)}
                                disabled={targetAllocations.length === 0}
                            >
                                {targetAllocations.length === 0 ? (
                                    <option value={''}>No unassigned allocations</option>
                                ) : (
                                    targetAllocations.map((a) => (
                                        <option key={a.id} value={String(a.id)}>
                                            {a.ip}:{a.port}
                                        </option>
                                    ))
                                )}
                            </AdminSelect>
                        </AdminField>
                        {targetAllocations.length > 1 && (
                            <div className={'md:col-span-2'}>
                                <AdminField label={'Additional Allocations'}>
                                    <div
                                        className={
                                            'max-h-28 overflow-y-auto border border-[#1f1f1f] rounded-md p-2.5 space-y-1.5 bg-[#000000]'
                                        }
                                    >
                                        {targetAllocations
                                            .filter((a) => String(a.id) !== targetAllocId)
                                            .map((a) => (
                                                <AdminCheckbox
                                                    key={a.id}
                                                    id={`tx-alloc-${a.id}`}
                                                    checked={targetAdditional.includes(a.id)}
                                                    onChange={(checked) =>
                                                        setTargetAdditional((prev) =>
                                                            checked ? [...prev, a.id] : prev.filter((x) => x !== a.id)
                                                        )
                                                    }
                                                    label={`${a.ip}:${a.port}`}
                                                />
                                            ))}
                                    </div>
                                </AdminField>
                            </div>
                        )}
                    </div>
                )}
            </AdminPanel>

            <AdminConfirmModal
                open={confirmReinstall}
                title={`Reinstall "${server.name}"`}
                description={'Are you sure you want to reinstall this server? Some files may be overwritten.'}
                confirmLabel={'Reinstall'}
                loading={loadingAction === 'reinstall'}
                onClose={() => setConfirmReinstall(false)}
                onConfirm={() => runManageAction('reinstall')}
            />

            <AdminConfirmModal
                open={confirmTransfer}
                title={`Transfer "${server.name}"`}
                description={'The server will be stopped and archived for transfer to the destination node.'}
                confirmLabel={'Start Transfer'}
                danger={false}
                loading={loadingAction === 'transfer'}
                onClose={() => setConfirmTransfer(false)}
                onConfirm={() =>
                    runManageAction('transfer', {
                        node_id: Number(targetNodeId),
                        allocation_id: Number(targetAllocId),
                        allocation_additional: targetAdditional,
                    })
                }
            />
        </div>
    );
};

export const ServerDeleteTab: React.FC<{
    server: AdminServer;
    onDeleted: () => void;
}> = ({ server, onDeleted }) => {
    const [forceDelete, setForceDelete] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleDelete = async () => {
        setDeleting(true);
        setError(null);
        try {
            await http.delete(`/admin/api/servers/${server.id}`, {
                params: forceDelete ? { force_delete: 1 } : undefined,
            });
            onDeleted();
        } catch (err) {
            setError(extractApiErrors(err).message);
            setConfirmOpen(false);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className={'space-y-6'}>
            {error && <AdminAlert type={'error'} message={error} />}

            <div className={'grid grid-cols-1 md:grid-cols-2 gap-6'}>
                <AdminPanel
                    title={'Safely Delete Server'}
                    description={'Attempts to delete the server from both Panel and Wings daemon.'}
                    footer={
                        <AdminButton
                            variant={'danger'}
                            size={'sm'}
                            onClick={() => {
                                setForceDelete(false);
                                setConfirmOpen(true);
                            }}
                        >
                            Safely Delete Server
                        </AdminButton>
                    }
                >
                    <p className={'text-xs text-[#888888] leading-relaxed'}>
                        If Wings cannot be reached or returns an error, the deletion will abort safely without orphaning
                        container data.
                    </p>
                </AdminPanel>

                <AdminPanel
                    title={'Force Delete Server'}
                    description={'Removes the server record even if Wings is offline or unreachable.'}
                    footer={
                        <AdminButton
                            variant={'danger'}
                            size={'sm'}
                            onClick={() => {
                                setForceDelete(true);
                                setConfirmOpen(true);
                            }}
                        >
                            Force Delete Server
                        </AdminButton>
                    }
                >
                    <p className={'text-xs text-[#888888] leading-relaxed'}>
                        Warning: If the daemon is offline, orphaned files may remain on the node host until cleaned up
                        manually.
                    </p>
                </AdminPanel>
            </div>

            <AdminConfirmModal
                open={confirmOpen}
                title={forceDelete ? `Force Delete "${server.name}"` : `Delete "${server.name}"`}
                description={
                    'All server files, databases, backups, and allocations associated with this server will be permanently removed.'
                }
                confirmLabel={forceDelete ? 'Force Delete' : 'Delete Server'}
                loading={deleting}
                onClose={() => setConfirmOpen(false)}
                onConfirm={handleDelete}
            />
        </div>
    );
};
