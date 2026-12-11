import React, { useCallback, useEffect, useState } from 'react';
import { Link, useHistory, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import copy from 'copy-to-clipboard';
import http from '@/api/http';
import {
    AdminAllocation,
    AdminLocation,
    AdminNode,
    AdminNodeStats,
    AdminNodeSystemInfo,
    AdminRawPaginatedResponse,
    AdminServer,
    PaginationDataSet,
    toPaginatedResult,
} from '@/api/admin/types';
import {
    AdminAlert,
    AdminButton,
    AdminCheckbox,
    AdminConfirmModal,
    AdminField,
    AdminInput,
    AdminLinkButton,
    AdminPageHeader,
    AdminPagination,
    AdminPanel,
    AdminSelect,
    AdminTextarea,
    extractApiErrors,
    formatMb,
    useDocumentTitle,
} from '@/components/admin/AdminElements';
import { AnimatedCounter, CircularRing, PageTransition, TabTransition } from '@/components/elements/motion';

type NodeTab = 'overview' | 'settings' | 'configuration' | 'allocation' | 'servers';

function resolveTab(pathname: string, id: string, search: string): NodeTab {
    const base = `/admin/nodes/view/${id}`;
    if (pathname.startsWith(`${base}/settings`)) return 'settings';
    if (pathname.startsWith(`${base}/configuration`)) return 'configuration';
    if (pathname.startsWith(`${base}/allocation`)) return 'allocation';
    if (pathname.startsWith(`${base}/servers`)) return 'servers';
    const qTab = new URLSearchParams(search).get('tab');
    if (qTab === 'settings' || qTab === 'configuration' || qTab === 'allocation' || qTab === 'servers') {
        return qTab;
    }
    return 'overview';
}

export const NodeView: React.FC = () => {
    const { t } = useTranslation('ui');
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const history = useHistory();
    const activeTab = resolveTab(location.pathname, id, location.search);

    const [node, setNode] = useState<AdminNode | null>(null);
    const [stats, setStats] = useState<AdminNodeStats>({
        memory: { value: 0, max: 1 },
        disk: { value: 0, max: 1 },
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [sysInfo, setSysInfo] = useState<AdminNodeSystemInfo | null>(null);
    const [sysLoading, setSysLoading] = useState(true);
    const [sysError, setSysError] = useState<string | null>(null);

    useDocumentTitle(node ? node.name : `Node #${id}`);

    const fetchNode = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await http.get<{ data: AdminNode; stats: AdminNodeStats }>(`/admin/api/nodes/${id}`);
            setNode(data.data);
            setStats(data.stats);
        } catch (err) {
            setError(extractApiErrors(err).message);
        } finally {
            setLoading(false);
        }
    }, [id]);

    const fetchSysInfo = useCallback(async () => {
        setSysLoading(true);
        setSysError(null);
        try {
            const { data } = await http.get<AdminNodeSystemInfo>(`/admin/api/nodes/${id}/system-info`);
            setSysInfo(data);
        } catch (err) {
            setSysError(extractApiErrors(err).message);
        } finally {
            setSysLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchNode();
    }, [fetchNode]);

    useEffect(() => {
        if (activeTab === 'overview') {
            fetchSysInfo();
        }
    }, [activeTab, fetchSysInfo]);

    const base = `/admin/nodes/view/${id}`;

    return (
        <PageTransition transitionKey={id}>
            <AdminPageHeader
                title={node ? node.name : `${t('admin.nodes.title', 'Node')} #${id}`}
                description={node ? `${node.scheme}://${node.fqdn}:${node.daemon_listen} — ${node.uuid}` : undefined}
                breadcrumbs={[
                    { label: t('nav.administration', 'Administration'), to: '/admin' },
                    { label: t('admin.nodes.title', 'Nodes'), to: '/admin/nodes' },
                    { label: node ? node.name : `#${id}` },
                ]}
                actions={
                    <AdminLinkButton to={'/admin/nodes'} variant={'secondary'} size={'sm'}>
                        {t('common.back', 'All Nodes')}
                    </AdminLinkButton>
                }
                tabs={[
                    { label: t('admin.nodes.tab_overview', 'Overview'), to: base, active: activeTab === 'overview' },
                    {
                        label: t('admin.nodes.tab_settings', 'Settings'),
                        to: `${base}/settings`,
                        active: activeTab === 'settings',
                    },
                    {
                        label: t('admin.nodes.tab_configuration', 'Configuration'),
                        to: `${base}/configuration`,
                        active: activeTab === 'configuration',
                    },
                    {
                        label: t('admin.nodes.tab_allocations', 'Allocations'),
                        to: `${base}/allocation`,
                        active: activeTab === 'allocation',
                    },
                    {
                        label: t('admin.nodes.tab_servers', 'Servers'),
                        to: `${base}/servers`,
                        active: activeTab === 'servers',
                    },
                ]}
            />

            {error && <AdminAlert type={'error'} message={error} className={'mb-6'} />}

            {loading && !node ? (
                <AdminPanel>
                    <div className={'py-8 text-center text-sm text-[#888888]'}>Loading node details...</div>
                </AdminPanel>
            ) : node ? (
                <TabTransition
                    transitionKey={activeTab}
                    index={['overview', 'settings', 'configuration', 'allocation', 'servers'].indexOf(activeTab)}
                >
                    {activeTab === 'overview' && (
                        <NodeOverviewTab
                            node={node}
                            stats={stats}
                            sysInfo={sysInfo}
                            sysLoading={sysLoading}
                            sysError={sysError}
                            onRefreshSysInfo={fetchSysInfo}
                        />
                    )}
                    {activeTab === 'settings' && (
                        <NodeSettingsTab
                            node={node}
                            onUpdated={(updated) => setNode(updated)}
                            onDeleted={() => history.push('/admin/nodes')}
                        />
                    )}
                    {activeTab === 'configuration' && <NodeConfigurationTab node={node} />}
                    {activeTab === 'allocation' && <NodeAllocationsTab node={node} />}
                    {activeTab === 'servers' && <NodeServersTab node={node} />}
                </TabTransition>
            ) : null}
        </PageTransition>
    );
};

const NodeOverviewTab: React.FC<{
    node: AdminNode;
    stats: AdminNodeStats;
    sysInfo: AdminNodeSystemInfo | null;
    sysLoading: boolean;
    sysError: string | null;
    onRefreshSysInfo: () => void;
}> = ({ node, stats, sysInfo, sysLoading, sysError, onRefreshSysInfo }) => {
    const { t } = useTranslation('ui');

    return (
        <div className={'space-y-6'}>
            <div className={'grid grid-cols-1 lg:grid-cols-3 gap-6'}>
                <AdminPanel
                    title={t('common.allocated', 'Resource Allocation')}
                    description={t('admin.overview.node_capacity', 'Allocated capacity vs physical limit.')}
                >
                    <div className={'flex items-center justify-around py-2 gap-4'}>
                        <CircularRing
                            value={stats.memory.value}
                            max={Math.max(1, stats.memory.max)}
                            size={104}
                            strokeWidth={6}
                            label={t('common.memory', 'Memory')}
                            sublabel={`${formatMb(stats.memory.value)} / ${formatMb(stats.memory.max)}`}
                        />
                        <CircularRing
                            value={stats.disk.value}
                            max={Math.max(1, stats.disk.max)}
                            size={104}
                            strokeWidth={6}
                            label={t('common.disk', 'Disk')}
                            sublabel={`${formatMb(stats.disk.value)} / ${formatMb(stats.disk.max)}`}
                        />
                    </div>
                </AdminPanel>

                <AdminPanel
                    title={t('admin.nodes.wings_telemetry', 'Wings System Telemetry')}
                    actions={
                        <AdminButton variant={'secondary'} size={'sm'} onClick={onRefreshSysInfo} loading={sysLoading}>
                            {t('common.refresh', 'Refresh')}
                        </AdminButton>
                    }
                    className={'lg:col-span-2'}
                >
                    {sysError ? (
                        <AdminAlert type={'warning'} message={sysError} />
                    ) : sysLoading && !sysInfo ? (
                        <div className={'py-6 text-sm text-[#888888]'}>{t('common.loading', 'Loading...')}</div>
                    ) : sysInfo ? (
                        <div className={'grid grid-cols-2 sm:grid-cols-5 gap-4'}>
                            <div>
                                <div className={'text-sm text-[#888888]'}>
                                    {t('admin.nodes.wings_version', 'Wings Version')}
                                </div>
                                <div className={'mt-1 text-sm font-mono text-[#ededed] tabular-nums text-start'}>
                                    <span dir={'ltr'} className={'inline-block'}>
                                        {sysInfo.version || '—'}
                                    </span>
                                </div>
                            </div>
                            <div>
                                <div className={'text-sm text-[#888888]'}>{t('admin.nodes.os', 'OS')}</div>
                                <div className={'mt-1 text-sm text-[#ededed]'}>{sysInfo.system.type}</div>
                            </div>
                            <div>
                                <div className={'text-sm text-[#888888]'}>
                                    {t('admin.nodes.architecture', 'Architecture')}
                                </div>
                                <div className={'mt-1 text-sm font-mono text-[#ededed] text-start'}>
                                    <span dir={'ltr'} className={'inline-block'}>
                                        {sysInfo.system.arch}
                                    </span>
                                </div>
                            </div>
                            <div>
                                <div className={'text-sm text-[#888888]'}>{t('admin.nodes.kernel', 'Kernel')}</div>
                                <div
                                    className={'mt-1 text-sm font-mono text-[#ededed] text-start'}
                                    title={sysInfo.system.release}
                                >
                                    <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                        {sysInfo.system.release}
                                    </span>
                                </div>
                            </div>
                            <div>
                                <div className={'text-sm text-[#888888]'}>
                                    {t('admin.nodes.cpu_threads', 'CPU Threads')}
                                </div>
                                <div className={'mt-1 text-sm font-semibold text-[#ededed]'}>
                                    <AnimatedCounter value={sysInfo.system.cpus} />
                                </div>
                            </div>
                        </div>
                    ) : null}
                </AdminPanel>
            </div>

            <AdminPanel title={t('admin.nodes.tab_overview', 'Node Specification')} noPadding>
                <div
                    className={
                        'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[#1f1f1f]'
                    }
                >
                    <div className={'p-4'}>
                        <div className={'text-sm text-[#888888]'}>{t('admin.nodes.tab_servers', 'Servers Hosted')}</div>
                        <div className={'mt-1 text-lg font-semibold text-[#ededed]'}>
                            <AnimatedCounter value={node.servers_count ?? 0} />
                        </div>
                    </div>
                    <div className={'p-4'}>
                        <div className={'text-sm text-[#888888]'}>{t('admin.locations.title', 'Location')}</div>
                        <div className={'mt-1 text-sm font-medium text-[#ededed]'}>{node.location?.short || '—'}</div>
                    </div>
                    <div className={'p-4'}>
                        <div className={'text-sm text-[#888888]'}>
                            {t('admin.nodes.daemon_port', 'Daemon Port')} / {t('admin.nodes.sftp_port', 'SFTP Port')}
                        </div>
                        <div className={'mt-1 text-sm font-mono tabular-nums text-[#ededed] text-start'}>
                            <span dir={'ltr'} className={'inline-block'}>
                                {node.daemon_listen} / {node.daemon_sftp}
                            </span>
                        </div>
                    </div>
                    <div className={'p-4'}>
                        <div className={'text-sm text-[#888888]'}>
                            {t('admin.nodes.daemon_base', 'Volumes Directory')}
                        </div>
                        <div className={'mt-1 text-sm font-mono text-[#ededed] text-start'} title={node.daemon_base}>
                            <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                {node.daemon_base}
                            </span>
                        </div>
                    </div>
                </div>
            </AdminPanel>
        </div>
    );
};

const NodeSettingsTab: React.FC<{
    node: AdminNode;
    onUpdated: (node: AdminNode) => void;
    onDeleted: () => void;
}> = ({ node, onUpdated, onDeleted }) => {
    const [locations, setLocations] = useState<AdminLocation[]>([]);
    const [name, setName] = useState(node.name);
    const [locationId, setLocationId] = useState(String(node.location_id));
    const [description, setDescription] = useState(node.description || '');
    const [publicNode, setPublicNode] = useState(node.public);
    const [maintenanceMode, setMaintenanceMode] = useState(node.maintenance_mode);
    const [fqdn, setFqdn] = useState(node.fqdn);
    const [scheme, setScheme] = useState<'https' | 'http'>(node.scheme);
    const [behindProxy, setBehindProxy] = useState(node.behind_proxy);
    const [daemonBase, setDaemonBase] = useState(node.daemon_base);
    const [memory, setMemory] = useState(String(node.memory));
    const [memoryOverallocate, setMemoryOverallocate] = useState(String(node.memory_overallocate));
    const [disk, setDisk] = useState(String(node.disk));
    const [diskOverallocate, setDiskOverallocate] = useState(String(node.disk_overallocate));
    const [daemonListen, setDaemonListen] = useState(String(node.daemon_listen));
    const [daemonSFTP, setDaemonSFTP] = useState(String(node.daemon_sftp));
    const [uploadSize, setUploadSize] = useState(String(node.upload_size));
    const [resetSecret, setResetSecret] = useState(false);

    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'warning' | 'error'; message: string } | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        http.get<{ data: AdminLocation[] }>('/admin/api/locations')
            .then((res) => setLocations(res.data.data || []))
            .catch(() => {
                // Ignore
            });
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setNotice(null);
        setFieldErrors({});

        try {
            const { data } = await http.patch<{ data: AdminNode; daemon_synced: boolean; warning?: string }>(
                `/admin/api/nodes/${node.id}`,
                {
                    name,
                    location_id: Number(locationId),
                    description: description || null,
                    public: publicNode,
                    maintenance_mode: maintenanceMode,
                    fqdn,
                    scheme,
                    behind_proxy: behindProxy,
                    daemonBase,
                    memory: Number(memory),
                    memory_overallocate: Number(memoryOverallocate),
                    disk: Number(disk),
                    disk_overallocate: Number(diskOverallocate),
                    daemonListen: Number(daemonListen),
                    daemonSFTP: Number(daemonSFTP),
                    upload_size: Number(uploadSize),
                    reset_secret: resetSecret,
                }
            );
            onUpdated(data.data);
            setResetSecret(false);
            if (!data.daemon_synced && data.warning) {
                setNotice({ type: 'warning', message: `Saved in Panel, but Wings sync failed: ${data.warning}` });
            } else {
                setNotice({ type: 'success', message: 'Node settings saved and synced.' });
            }
        } catch (err) {
            const parsed = extractApiErrors(err);
            setNotice({ type: 'error', message: parsed.message });
            setFieldErrors(parsed.fields);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await http.delete(`/admin/api/nodes/${node.id}`);
            onDeleted();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
            setConfirmDelete(false);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className={'space-y-6'}>
            {notice && <AdminAlert type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

            <form onSubmit={handleSave} className={'space-y-6'}>
                <div className={'grid grid-cols-1 lg:grid-cols-2 gap-6'}>
                    <AdminPanel title={'General Settings'}>
                        <div className={'space-y-4'}>
                            <AdminField label={'Name'} htmlFor={'edit-name'} required error={fieldErrors.name}>
                                <AdminInput
                                    id={'edit-name'}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    hasError={Boolean(fieldErrors.name)}
                                />
                            </AdminField>
                            <AdminField
                                label={'Location'}
                                htmlFor={'edit-location'}
                                required
                                error={fieldErrors.location_id}
                            >
                                <AdminSelect
                                    id={'edit-location'}
                                    value={locationId}
                                    onChange={(e) => setLocationId(e.target.value)}
                                >
                                    {locations.map((loc) => (
                                        <option key={loc.id} value={String(loc.id)}>
                                            {loc.short}
                                        </option>
                                    ))}
                                </AdminSelect>
                            </AdminField>
                            <AdminField label={'Description'} htmlFor={'edit-desc'} error={fieldErrors.description}>
                                <AdminTextarea
                                    id={'edit-desc'}
                                    rows={3}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </AdminField>
                            <div className={'space-y-3 pt-1'}>
                                <AdminCheckbox
                                    id={'edit-public'}
                                    checked={publicNode}
                                    onChange={setPublicNode}
                                    label={'Public'}
                                    description={'Allow automatic server deployment to this node.'}
                                />
                                <AdminCheckbox
                                    id={'edit-maint'}
                                    checked={maintenanceMode}
                                    onChange={setMaintenanceMode}
                                    label={'Maintenance Mode'}
                                    description={'Prevent new servers from being created on this node.'}
                                />
                            </div>
                        </div>
                    </AdminPanel>

                    <AdminPanel title={'Connection & Limits'}>
                        <div className={'space-y-4'}>
                            <div className={'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
                                <AdminField label={'FQDN'} htmlFor={'edit-fqdn'} required error={fieldErrors.fqdn}>
                                    <AdminInput
                                        id={'edit-fqdn'}
                                        value={fqdn}
                                        onChange={(e) => setFqdn(e.target.value)}
                                        required
                                    />
                                </AdminField>
                                <AdminField label={'Scheme'} htmlFor={'edit-scheme'}>
                                    <AdminSelect
                                        id={'edit-scheme'}
                                        value={scheme}
                                        onChange={(e) => setScheme(e.target.value as 'https' | 'http')}
                                    >
                                        <option value={'https'}>HTTPS</option>
                                        <option value={'http'}>HTTP</option>
                                    </AdminSelect>
                                </AdminField>
                            </div>

                            <AdminCheckbox
                                id={'edit-proxy'}
                                checked={behindProxy}
                                onChange={setBehindProxy}
                                label={'Behind Proxy'}
                            />

                            <div className={'grid grid-cols-2 gap-4'}>
                                <AdminField label={'Memory (MB)'} htmlFor={'edit-mem'} error={fieldErrors.memory}>
                                    <AdminInput
                                        id={'edit-mem'}
                                        type={'number'}
                                        value={memory}
                                        onChange={(e) => setMemory(e.target.value)}
                                        className={'tabular-nums'}
                                    />
                                </AdminField>
                                <AdminField label={'Memory Overallocate (%)'} htmlFor={'edit-mem-over'}>
                                    <AdminInput
                                        id={'edit-mem-over'}
                                        type={'number'}
                                        value={memoryOverallocate}
                                        onChange={(e) => setMemoryOverallocate(e.target.value)}
                                        className={'tabular-nums'}
                                    />
                                </AdminField>
                                <AdminField label={'Disk (MB)'} htmlFor={'edit-disk'} error={fieldErrors.disk}>
                                    <AdminInput
                                        id={'edit-disk'}
                                        type={'number'}
                                        value={disk}
                                        onChange={(e) => setDisk(e.target.value)}
                                        className={'tabular-nums'}
                                    />
                                </AdminField>
                                <AdminField label={'Disk Overallocate (%)'} htmlFor={'edit-disk-over'}>
                                    <AdminInput
                                        id={'edit-disk-over'}
                                        type={'number'}
                                        value={diskOverallocate}
                                        onChange={(e) => setDiskOverallocate(e.target.value)}
                                        className={'tabular-nums'}
                                    />
                                </AdminField>
                            </div>

                            <div className={'grid grid-cols-3 gap-4'}>
                                <AdminField label={'Daemon Port'} htmlFor={'edit-listen'}>
                                    <AdminInput
                                        id={'edit-listen'}
                                        type={'number'}
                                        value={daemonListen}
                                        onChange={(e) => setDaemonListen(e.target.value)}
                                        className={'tabular-nums'}
                                    />
                                </AdminField>
                                <AdminField label={'SFTP Port'} htmlFor={'edit-sftp'}>
                                    <AdminInput
                                        id={'edit-sftp'}
                                        type={'number'}
                                        value={daemonSFTP}
                                        onChange={(e) => setDaemonSFTP(e.target.value)}
                                        className={'tabular-nums'}
                                    />
                                </AdminField>
                                <AdminField label={'Max Upload (MB)'} htmlFor={'edit-upload'}>
                                    <AdminInput
                                        id={'edit-upload'}
                                        type={'number'}
                                        value={uploadSize}
                                        onChange={(e) => setUploadSize(e.target.value)}
                                        className={'tabular-nums'}
                                    />
                                </AdminField>
                            </div>

                            <AdminField label={'Daemon Base Directory'} htmlFor={'edit-base'}>
                                <AdminInput
                                    id={'edit-base'}
                                    value={daemonBase}
                                    onChange={(e) => setDaemonBase(e.target.value)}
                                    className={'font-mono'}
                                />
                            </AdminField>

                            <AdminCheckbox
                                id={'edit-reset-secret'}
                                checked={resetSecret}
                                onChange={setResetSecret}
                                label={'Reset Daemon Master Key'}
                                description={'Regenerates the authentication token used by Wings.'}
                            />
                        </div>
                    </AdminPanel>
                </div>

                <div className={'flex items-center justify-between gap-4'}>
                    <AdminButton
                        variant={'danger'}
                        size={'sm'}
                        disabled={(node.servers_count ?? 0) > 0}
                        onClick={() => setConfirmDelete(true)}
                    >
                        Delete Node
                    </AdminButton>
                    <AdminButton type={'submit'} variant={'primary'} size={'sm'} loading={saving}>
                        Save Changes
                    </AdminButton>
                </div>
            </form>

            <AdminConfirmModal
                open={confirmDelete}
                title={`Delete Node "${node.name}"`}
                description={
                    'This permanently removes the node and its unallocated ports. This action cannot be undone.'
                }
                confirmLabel={'Delete Node'}
                loading={deleting}
                onClose={() => setConfirmDelete(false)}
                onConfirm={handleDelete}
            />
        </div>
    );
};

const NodeConfigurationTab: React.FC<{ node: AdminNode }> = ({ node }) => {
    const [yaml, setYaml] = useState('');
    const [loading, setLoading] = useState(true);
    const [tokenCmd, setTokenCmd] = useState<string | null>(null);
    const [generating, setGenerating] = useState(false);
    const [copied, setCopied] = useState<'yaml' | 'cmd' | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setLoading(true);
        http.get<{ yaml: string }>(`/admin/api/nodes/${node.id}/configuration`)
            .then((res) => setYaml(res.data.yaml || ''))
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    }, [node.id]);

    const handleGenerateToken = async () => {
        setGenerating(true);
        setError(null);
        try {
            const { data } = await http.post<{ node: number; token: string }>(`/admin/api/nodes/${node.id}/token`);
            const panelUrl = window.location.origin;
            setTokenCmd(
                `cd /etc/pterodactyl && sudo wings configure --panel-url ${panelUrl} --token ${data.token} --node ${data.node}`
            );
        } catch (err) {
            setError(extractApiErrors(err).message);
        } finally {
            setGenerating(false);
        }
    };

    return (
        <div className={'space-y-6'}>
            {error && <AdminAlert type={'error'} message={error} />}

            <div className={'grid grid-cols-1 lg:grid-cols-3 gap-6'}>
                <AdminPanel
                    title={'Configuration File (config.yml)'}
                    description={'Save to /etc/pterodactyl/config.yml on the host machine.'}
                    className={'lg:col-span-2'}
                    actions={
                        <AdminButton
                            variant={'secondary'}
                            size={'sm'}
                            disabled={!yaml}
                            onClick={() => {
                                copy(yaml);
                                setCopied('yaml');
                                setTimeout(() => setCopied(null), 2000);
                            }}
                        >
                            {copied === 'yaml' ? 'Copied' : 'Copy YAML'}
                        </AdminButton>
                    }
                >
                    {loading ? (
                        <div className={'py-8 text-sm text-[#888888]'}>Loading configuration...</div>
                    ) : (
                        <pre
                            dir={'ltr'}
                            className={
                                'p-4 bg-[#000000] border border-[#1f1f1f] rounded-md text-xs font-mono text-[#ededed] overflow-x-auto leading-relaxed'
                            }
                        >
                            {yaml}
                        </pre>
                    )}
                </AdminPanel>

                <AdminPanel
                    title={'Auto-Deploy'}
                    description={'Generate a one-time CLI command to configure Wings automatically.'}
                >
                    <div className={'space-y-4'}>
                        <AdminButton variant={'primary'} size={'sm'} onClick={handleGenerateToken} loading={generating}>
                            Generate Token
                        </AdminButton>

                        {tokenCmd && (
                            <div className={'space-y-2'}>
                                <pre
                                    dir={'ltr'}
                                    className={
                                        'p-3 bg-[#000000] border border-[#1f1f1f] rounded-md text-xs font-mono text-[#ededed] whitespace-pre-wrap break-all'
                                    }
                                >
                                    {tokenCmd}
                                </pre>
                                <AdminButton
                                    variant={'secondary'}
                                    size={'sm'}
                                    onClick={() => {
                                        copy(tokenCmd);
                                        setCopied('cmd');
                                        setTimeout(() => setCopied(null), 2000);
                                    }}
                                >
                                    {copied === 'cmd' ? 'Copied' : 'Copy Command'}
                                </AdminButton>
                            </div>
                        )}
                    </div>
                </AdminPanel>
            </div>
        </div>
    );
};

const NodeAllocationsTab: React.FC<{ node: AdminNode }> = ({ node }) => {
    const [allocations, setAllocations] = useState<AdminAllocation[]>([]);
    const [ips, setIps] = useState<string[]>([]);
    const [pagination, setPagination] = useState<PaginationDataSet>({
        total: 0,
        count: 0,
        perPage: 50,
        currentPage: 1,
        totalPages: 1,
    });
    const [page, setPage] = useState(1);
    const [filterIp, setFilterIp] = useState('');
    const [unassignedOnly, setUnassignedOnly] = useState(false);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    const [newIp, setNewIp] = useState('127.0.0.1');
    const [newAlias, setNewAlias] = useState('');
    const [newPorts, setNewPorts] = useState('');
    const [creating, setCreating] = useState(false);

    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [editingAliasId, setEditingAliasId] = useState<number | null>(null);
    const [editingAliasValue, setEditingAliasValue] = useState('');
    const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
    const [confirmIpDelete, setConfirmIpDelete] = useState<string | null>(null);
    const [mutating, setMutating] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const fetchAllocations = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await http.get<AdminRawPaginatedResponse<AdminAllocation> & { ips?: string[] }>(
                `/admin/api/nodes/${node.id}/allocations`,
                {
                    params: {
                        page,
                        'filter[ip]': filterIp || undefined,
                        'filter[unassigned]': unassignedOnly ? 1 : undefined,
                        'filter[search]': search.trim() || undefined,
                    },
                }
            );
            const result = toPaginatedResult(data);
            setAllocations(result.items);
            setPagination(result.pagination);
            setIps(data.ips || []);
            setSelectedIds([]);
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
        } finally {
            setLoading(false);
        }
    }, [node.id, page, filterIp, unassignedOnly, search]);

    useEffect(() => {
        fetchAllocations();
    }, [fetchAllocations]);

    const handleCreateAllocations = async (e: React.FormEvent) => {
        e.preventDefault();
        const ports = newPorts
            .split(/[\s,]+/)
            .map((p) => p.trim())
            .filter(Boolean);

        if (ports.length === 0) {
            setNotice({ type: 'error', message: 'Provide at least one port or port range (e.g. 25565, 25570-25575).' });
            return;
        }

        setCreating(true);
        setNotice(null);
        try {
            await http.post(`/admin/api/nodes/${node.id}/allocations`, {
                allocation_ip: newIp.trim(),
                allocation_alias: newAlias.trim() || null,
                allocation_ports: ports,
            });
            setNewPorts('');
            setNewAlias('');
            setNotice({ type: 'success', message: 'Allocations assigned to node.' });
            fetchAllocations();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
        } finally {
            setCreating(false);
        }
    };

    const handleSaveAlias = async (allocationId: number) => {
        try {
            await http.post(`/admin/api/nodes/${node.id}/allocations/alias`, {
                allocation_id: allocationId,
                alias: editingAliasValue.trim() || null,
            });
            setEditingAliasId(null);
            fetchAllocations();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
        }
    };

    const handleDeleteSingle = async (allocationId: number) => {
        try {
            await http.delete(`/admin/api/nodes/${node.id}/allocations/${allocationId}`);
            fetchAllocations();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
        }
    };

    const handleBulkDelete = async () => {
        setMutating(true);
        try {
            await http.post(`/admin/api/nodes/${node.id}/allocations/remove`, {
                allocations: selectedIds,
            });
            setConfirmBulkDelete(false);
            setNotice({ type: 'success', message: `Removed ${selectedIds.length} allocation(s).` });
            fetchAllocations();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
            setConfirmBulkDelete(false);
        } finally {
            setMutating(false);
        }
    };

    const handleDeleteIpBlock = async () => {
        if (!confirmIpDelete) return;
        setMutating(true);
        try {
            await http.post(`/admin/api/nodes/${node.id}/allocations/remove`, {
                ip: confirmIpDelete,
            });
            setNotice({ type: 'success', message: `Removed all unassigned allocations for ${confirmIpDelete}.` });
            setConfirmIpDelete(null);
            fetchAllocations();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
            setConfirmIpDelete(null);
        } finally {
            setMutating(false);
        }
    };

    const selectableIds = allocations.filter((a) => !a.server_id).map((a) => a.id);
    const allSelected = selectableIds.length > 0 && selectableIds.every((id) => selectedIds.includes(id));

    return (
        <div className={'space-y-6'}>
            {notice && <AdminAlert type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

            <div className={'grid grid-cols-1 lg:grid-cols-3 gap-6'}>
                <AdminPanel
                    title={'Assign New Allocations'}
                    description={'Supports single IPs, CIDR blocks, and port ranges.'}
                >
                    <form onSubmit={handleCreateAllocations} className={'space-y-4'}>
                        <AdminField label={'IP Address or CIDR'} htmlFor={'alloc-ip'} required>
                            <AdminInput
                                id={'alloc-ip'}
                                value={newIp}
                                onChange={(e) => setNewIp(e.target.value)}
                                placeholder={'192.168.1.10 or 10.0.0.0/29'}
                                className={'font-mono'}
                                required
                            />
                        </AdminField>
                        <AdminField label={'IP Alias'} htmlFor={'alloc-alias'}>
                            <AdminInput
                                id={'alloc-alias'}
                                value={newAlias}
                                onChange={(e) => setNewAlias(e.target.value)}
                                placeholder={'Optional public hostname/IP'}
                            />
                        </AdminField>
                        <AdminField
                            label={'Ports'}
                            htmlFor={'alloc-ports'}
                            required
                            description={'Comma or space separated ports/ranges (e.g. 25565, 25570-25580).'}
                        >
                            <AdminInput
                                id={'alloc-ports'}
                                value={newPorts}
                                onChange={(e) => setNewPorts(e.target.value)}
                                placeholder={'8085, 25565-25570'}
                                className={'font-mono tabular-nums'}
                                required
                            />
                        </AdminField>
                        <AdminButton
                            type={'submit'}
                            variant={'primary'}
                            size={'sm'}
                            loading={creating}
                            className={'w-full'}
                        >
                            Assign Allocations
                        </AdminButton>
                    </form>
                </AdminPanel>

                <AdminPanel
                    title={'Existing Allocations'}
                    className={'lg:col-span-2'}
                    noPadding
                    actions={
                        <div className={'flex items-center gap-2'}>
                            {selectedIds.length > 0 && (
                                <AdminButton variant={'danger'} size={'sm'} onClick={() => setConfirmBulkDelete(true)}>
                                    Delete Selected ({selectedIds.length})
                                </AdminButton>
                            )}
                            {filterIp && (
                                <AdminButton
                                    variant={'secondary'}
                                    size={'sm'}
                                    onClick={() => setConfirmIpDelete(filterIp)}
                                >
                                    Purge Unassigned ({filterIp})
                                </AdminButton>
                            )}
                        </div>
                    }
                >
                    <div className={'p-4 border-b border-[#1f1f1f] flex flex-wrap items-center gap-3'}>
                        <AdminInput
                            type={'text'}
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder={'Filter port, IP, or alias...'}
                            className={'sm:max-w-[200px]'}
                        />
                        <AdminSelect
                            value={filterIp}
                            onChange={(e) => {
                                setFilterIp(e.target.value);
                                setPage(1);
                            }}
                            className={'sm:max-w-[180px]'}
                        >
                            <option value={''}>All IPs</option>
                            {ips.map((ip) => (
                                <option key={ip} value={ip}>
                                    {ip}
                                </option>
                            ))}
                        </AdminSelect>
                        <AdminCheckbox
                            id={'alloc-unassigned'}
                            checked={unassignedOnly}
                            onChange={(checked) => {
                                setUnassignedOnly(checked);
                                setPage(1);
                            }}
                            label={'Unassigned only'}
                        />
                    </div>

                    <div className={'overflow-x-auto'}>
                        <table className={'w-full text-left border-collapse'}>
                            <thead>
                                <tr className={'border-b border-[#1f1f1f] text-sm font-medium text-[#888888]'}>
                                    <th className={'py-2.5 px-4 w-8'}>
                                        <input
                                            type={'checkbox'}
                                            aria-label={'Select all unassigned'}
                                            checked={allSelected}
                                            onChange={(e) => setSelectedIds(e.target.checked ? selectableIds : [])}
                                            className={
                                                'h-4 w-4 rounded-sm border border-[#333333] bg-[#000000] text-[#ffffff]'
                                            }
                                        />
                                    </th>
                                    <th className={'py-2.5 px-4 font-medium'}>IP Address</th>
                                    <th className={'py-2.5 px-4 font-medium'}>Alias</th>
                                    <th className={'py-2.5 px-4 font-medium'}>Port</th>
                                    <th className={'py-2.5 px-4 font-medium'}>Assigned To</th>
                                    <th className={'py-2.5 px-4 font-medium text-right'}>Action</th>
                                </tr>
                            </thead>
                            <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className={'py-8 px-4 text-center text-[#888888]'}>
                                            Loading allocations...
                                        </td>
                                    </tr>
                                ) : allocations.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className={'py-8 px-4 text-center text-[#888888]'}>
                                            No allocations found.
                                        </td>
                                    </tr>
                                ) : (
                                    allocations.map((alloc) => (
                                        <tr key={alloc.id} className={'hover:bg-[#111111] transition-colors'}>
                                            <td className={'py-2.5 px-4'}>
                                                <input
                                                    type={'checkbox'}
                                                    disabled={Boolean(alloc.server_id)}
                                                    checked={selectedIds.includes(alloc.id)}
                                                    onChange={(e) => {
                                                        setSelectedIds((prev) =>
                                                            e.target.checked
                                                                ? [...prev, alloc.id]
                                                                : prev.filter((item) => item !== alloc.id)
                                                        );
                                                    }}
                                                    className={
                                                        'h-4 w-4 rounded-sm border border-[#333333] bg-[#000000] text-[#ffffff] disabled:opacity-30'
                                                    }
                                                />
                                            </td>
                                            <td className={'py-2.5 px-4 font-mono tabular-nums text-[#ededed]'}>
                                                {alloc.ip}
                                            </td>
                                            <td className={'py-2.5 px-4'}>
                                                {editingAliasId === alloc.id ? (
                                                    <div className={'flex items-center gap-1.5'}>
                                                        <AdminInput
                                                            value={editingAliasValue}
                                                            onChange={(e) => setEditingAliasValue(e.target.value)}
                                                            className={'py-1 px-2 text-xs'}
                                                            placeholder={'Alias'}
                                                        />
                                                        <AdminButton
                                                            size={'sm'}
                                                            variant={'primary'}
                                                            onClick={() => handleSaveAlias(alloc.id)}
                                                        >
                                                            Save
                                                        </AdminButton>
                                                        <AdminButton
                                                            size={'sm'}
                                                            variant={'ghost'}
                                                            onClick={() => setEditingAliasId(null)}
                                                        >
                                                            Cancel
                                                        </AdminButton>
                                                    </div>
                                                ) : (
                                                    <button
                                                        type={'button'}
                                                        onClick={() => {
                                                            setEditingAliasId(alloc.id);
                                                            setEditingAliasValue(alloc.ip_alias || '');
                                                        }}
                                                        className={
                                                            'text-xs text-[#888888] hover:text-[#ededed] underline decoration-dotted'
                                                        }
                                                    >
                                                        {alloc.ip_alias || 'Set alias'}
                                                    </button>
                                                )}
                                            </td>
                                            <td className={'py-2.5 px-4 font-mono tabular-nums text-[#ededed]'}>
                                                {alloc.port}
                                            </td>
                                            <td className={'py-2.5 px-4 text-xs'}>
                                                {alloc.server ? (
                                                    <Link
                                                        to={`/admin/servers/view/${alloc.server.id}`}
                                                        className={'text-[#ededed] hover:underline'}
                                                    >
                                                        {alloc.server.name}
                                                    </Link>
                                                ) : (
                                                    <span className={'text-[#555555]'}>Unassigned</span>
                                                )}
                                            </td>
                                            <td className={'py-2.5 px-4 text-right'}>
                                                {!alloc.server_id && (
                                                    <AdminButton
                                                        variant={'danger'}
                                                        size={'sm'}
                                                        onClick={() => handleDeleteSingle(alloc.id)}
                                                    >
                                                        Delete
                                                    </AdminButton>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    <AdminPagination
                        currentPage={pagination.currentPage}
                        totalPages={pagination.totalPages}
                        total={pagination.total}
                        onPageChange={(p) => setPage(p)}
                    />
                </AdminPanel>
            </div>

            <AdminConfirmModal
                open={confirmBulkDelete}
                title={'Delete Selected Allocations'}
                description={`Remove ${selectedIds.length} unassigned allocation(s) from ${node.name}?`}
                confirmLabel={'Delete'}
                loading={mutating}
                onClose={() => setConfirmBulkDelete(false)}
                onConfirm={handleBulkDelete}
            />

            <AdminConfirmModal
                open={Boolean(confirmIpDelete)}
                title={`Purge Unassigned Allocations for ${confirmIpDelete}`}
                description={'All unassigned ports for this IP address on this node will be removed.'}
                confirmLabel={'Purge'}
                loading={mutating}
                onClose={() => setConfirmIpDelete(null)}
                onConfirm={handleDeleteIpBlock}
            />
        </div>
    );
};

const NodeServersTab: React.FC<{ node: AdminNode }> = ({ node }) => {
    const [servers, setServers] = useState<AdminServer[]>([]);
    const [pagination, setPagination] = useState<PaginationDataSet>({
        total: 0,
        count: 0,
        perPage: 25,
        currentPage: 1,
        totalPages: 1,
    });
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setLoading(true);
        http.get<AdminRawPaginatedResponse<AdminServer>>(`/admin/api/nodes/${node.id}/servers`, {
            params: { page },
        })
            .then((res) => {
                const parsed = toPaginatedResult(res.data);
                setServers(parsed.items);
                setPagination(parsed.pagination);
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    }, [node.id, page]);

    return (
        <AdminPanel title={'Hosted Servers'} noPadding>
            {error && (
                <div className={'p-4'}>
                    <AdminAlert type={'error'} message={error} />
                </div>
            )}
            <div className={'overflow-x-auto'}>
                <table className={'w-full text-left border-collapse'}>
                    <thead>
                        <tr className={'border-b border-[#1f1f1f] text-[11px] uppercase tracking-wider text-[#888888]'}>
                            <th className={'py-3 px-4 font-medium'}>ID</th>
                            <th className={'py-3 px-4 font-medium'}>Server</th>
                            <th className={'py-3 px-4 font-medium'}>Owner</th>
                            <th className={'py-3 px-4 font-medium'}>Memory</th>
                            <th className={'py-3 px-4 font-medium'}>Disk</th>
                            <th className={'py-3 px-4 font-medium'}>Allocation</th>
                        </tr>
                    </thead>
                    <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                        {loading ? (
                            <tr>
                                <td colSpan={6} className={'py-8 px-4 text-center text-[#888888]'}>
                                    Loading servers...
                                </td>
                            </tr>
                        ) : servers.length === 0 ? (
                            <tr>
                                <td colSpan={6} className={'py-8 px-4 text-center text-[#888888]'}>
                                    No servers are currently hosted on this node.
                                </td>
                            </tr>
                        ) : (
                            servers.map((srv) => (
                                <tr key={srv.id} className={'hover:bg-[#111111] transition-colors'}>
                                    <td className={'py-3 px-4 font-mono text-xs text-[#888888] tabular-nums'}>
                                        #{srv.id}
                                    </td>
                                    <td className={'py-3 px-4'}>
                                        <Link
                                            to={`/admin/servers/view/${srv.id}`}
                                            className={'font-medium text-[#ededed] hover:underline'}
                                        >
                                            {srv.name}
                                        </Link>
                                        <div className={'text-xs font-mono text-[#888888]'}>{srv.uuidShort}</div>
                                    </td>
                                    <td className={'py-3 px-4 text-[#888888]'}>{srv.user?.username || '—'}</td>
                                    <td className={'py-3 px-4 tabular-nums text-[#ededed]'}>{formatMb(srv.memory)}</td>
                                    <td className={'py-3 px-4 tabular-nums text-[#ededed]'}>{formatMb(srv.disk)}</td>
                                    <td className={'py-3 px-4 font-mono text-xs tabular-nums text-[#ededed]'}>
                                        {srv.allocation ? `${srv.allocation.ip}:${srv.allocation.port}` : '—'}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            <AdminPagination
                currentPage={pagination.currentPage}
                totalPages={pagination.totalPages}
                total={pagination.total}
                onPageChange={setPage}
            />
        </AdminPanel>
    );
};

export default NodeView;
