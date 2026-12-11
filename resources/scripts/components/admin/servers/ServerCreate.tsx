import React, { useEffect, useMemo, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import http from '@/api/http';
import {
    AdminAllocation,
    AdminNest,
    AdminNode,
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
    AdminTabs,
    AdminTextarea,
    extractApiErrors,
    useDocumentTitle,
} from '@/components/admin/AdminElements';
import { PageTransition } from '@/components/elements/motion';

export interface ServerCreateProps {
    isModal?: boolean;
    onSuccess?: (server: AdminServer) => void;
    onCancel?: () => void;
}

export const ServerCreate: React.FC<ServerCreateProps> = ({ isModal = false, onSuccess, onCancel }) => {
    const { t } = useTranslation('ui');
    const history = useHistory();
    useDocumentTitle(isModal ? t('admin.servers.title', 'Servers') : t('admin.servers.create_server', 'Create Server'));

    const [users, setUsers] = useState<AdminUser[]>([]);
    const [nodes, setNodes] = useState<AdminNode[]>([]);
    const [nests, setNests] = useState<AdminNest[]>([]);
    const [allocations, setAllocations] = useState<AdminAllocation[]>([]);
    const [loadingMeta, setLoadingMeta] = useState(true);

    const [name, setName] = useState('');
    const [ownerId, setOwnerId] = useState('');
    const [externalId, setExternalId] = useState('');
    const [description, setDescription] = useState('');
    const [startOnCompletion, setStartOnCompletion] = useState(true);

    const [nodeId, setNodeId] = useState('');
    const [allocationId, setAllocationId] = useState('');
    const [additionalAllocations, setAdditionalAllocations] = useState<number[]>([]);

    const [memory, setMemory] = useState('1024');
    const [swap, setSwap] = useState('0');
    const [disk, setDisk] = useState('2048');
    const [io, setIo] = useState('500');
    const [cpu, setCpu] = useState('100');
    const [threads, setThreads] = useState('');
    const [oomDisabled, setOomDisabled] = useState(true);
    const [databaseLimit, setDatabaseLimit] = useState('0');
    const [allocationLimit, setAllocationLimit] = useState('0');
    const [backupLimit, setBackupLimit] = useState('0');

    const [nestId, setNestId] = useState('');
    const [eggId, setEggId] = useState('');
    const [startup, setStartup] = useState('');
    const [image, setImage] = useState('');
    const [customImage, setCustomImage] = useState('');
    const [skipScripts, setSkipScripts] = useState(false);
    const [environment, setEnvironment] = useState<Record<string, string>>({});

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        Promise.all([
            http.get<AdminRawPaginatedResponse<AdminUser>>('/admin/api/users', { params: { per_page: 100 } }),
            http.get<AdminRawPaginatedResponse<AdminNode>>('/admin/api/nodes', { params: { per_page: 100 } }),
            http.get<{ data: AdminNest[] }>('/admin/api/nests', { params: { include_eggs: 1 } }),
        ])
            .then(([uRes, nRes, nestRes]) => {
                const userList = uRes.data.data || [];
                const nodeList = nRes.data.data || [];
                const nestList = nestRes.data.data || [];
                setUsers(userList);
                setNodes(nodeList);
                setNests(nestList);
                if (userList.length > 0) setOwnerId(String(userList[0].id));
                if (nodeList.length > 0) setNodeId(String(nodeList[0].id));
                if (nestList.length > 0) {
                    setNestId(String(nestList[0].id));
                    const firstEgg = nestList[0].eggs?.[0];
                    if (firstEgg) {
                        setEggId(String(firstEgg.id));
                    }
                }
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoadingMeta(false));
    }, []);

    useEffect(() => {
        if (!nodeId) {
            setAllocations([]);
            setAllocationId('');
            return;
        }
        http.get<AdminRawPaginatedResponse<AdminAllocation>>(`/admin/api/nodes/${nodeId}/allocations`, {
            params: { 'filter[unassigned]': 1, per_page: 100 },
        })
            .then((res) => {
                const list = res.data.data || [];
                setAllocations(list);
                setAllocationId(list.length > 0 ? String(list[0].id) : '');
                setAdditionalAllocations([]);
            })
            .catch(() => {
                setAllocations([]);
                setAllocationId('');
            });
    }, [nodeId]);

    const selectedNest = useMemo(() => nests.find((n) => String(n.id) === nestId) || null, [nests, nestId]);
    const availableEggs = useMemo(() => selectedNest?.eggs || [], [selectedNest]);
    const selectedEgg = useMemo(
        () => availableEggs.find((e) => String(e.id) === eggId) || null,
        [availableEggs, eggId]
    );

    useEffect(() => {
        if (!selectedEgg) return;
        setStartup(selectedEgg.startup || '');
        const images = Object.values(selectedEgg.docker_images || {});
        setImage(images[0] || '');
        const defaults: Record<string, string> = {};
        (selectedEgg.variables || []).forEach((v) => {
            defaults[v.env_variable] = v.default_value ?? '';
        });
        setEnvironment(defaults);
    }, [selectedEgg]);

    const handleNestChange = (newNestId: string) => {
        setNestId(newNestId);
        const nest = nests.find((n) => String(n.id) === newNestId);
        const firstEgg = nest?.eggs?.[0];
        setEggId(firstEgg ? String(firstEgg.id) : '');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        setFieldErrors({});

        try {
            const { data } = await http.post<{ data: AdminServer }>('/admin/api/servers', {
                name,
                owner_id: Number(ownerId),
                external_id: externalId.trim() || null,
                description: description.trim() || null,
                start_on_completion: startOnCompletion,
                node_id: Number(nodeId),
                allocation_id: Number(allocationId),
                allocation_additional: additionalAllocations,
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
                nest_id: Number(nestId),
                egg_id: Number(eggId),
                startup,
                image: customImage.trim() || image,
                custom_image: customImage.trim() || null,
                skip_scripts: skipScripts,
                environment,
            });
            if (onSuccess) {
                onSuccess(data.data);
            } else {
                history.push(`/admin/servers/view/${data.data.id}`);
            }
        } catch (err) {
            const parsed = extractApiErrors(err);
            setError(parsed.message);
            setFieldErrors(parsed.fields);
        } finally {
            setSubmitting(false);
        }
    };

    const dockerImageEntries = Object.entries(selectedEgg?.docker_images || {});

    const detailsSection = (
        <div className={'space-y-4'}>
            <AdminField label={'Server Name'} htmlFor={'srv-name'} required error={fieldErrors.name}>
                <AdminInput
                    id={'srv-name'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={'production-web-01'}
                    required
                    hasError={Boolean(fieldErrors.name)}
                />
            </AdminField>
            <div className={'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
                <AdminField label={'Server Owner'} htmlFor={'srv-owner'} required error={fieldErrors.owner_id}>
                    <AdminSelect
                        id={'srv-owner'}
                        value={ownerId}
                        onChange={(e) => setOwnerId(e.target.value)}
                        disabled={loadingMeta}
                    >
                        {users.map((u) => (
                            <option key={u.id} value={String(u.id)}>
                                {u.username} ({u.email})
                            </option>
                        ))}
                    </AdminSelect>
                </AdminField>
                <AdminField label={'External ID'} htmlFor={'srv-ext'} error={fieldErrors.external_id}>
                    <AdminInput
                        id={'srv-ext'}
                        value={externalId}
                        onChange={(e) => setExternalId(e.target.value)}
                        placeholder={'Optional billing ID'}
                    />
                </AdminField>
            </div>
            <AdminField label={'Description'} htmlFor={'srv-desc'} error={fieldErrors.description}>
                <AdminTextarea
                    id={'srv-desc'}
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
            </AdminField>
            <AdminCheckbox
                id={'srv-start'}
                checked={startOnCompletion}
                onChange={setStartOnCompletion}
                label={'Start Server When Installed'}
            />
        </div>
    );

    const allocationSection = (
        <div className={'space-y-4'}>
            <AdminField label={'Node'} htmlFor={'srv-node'} required error={fieldErrors.node_id}>
                <AdminSelect
                    id={'srv-node'}
                    value={nodeId}
                    onChange={(e) => setNodeId(e.target.value)}
                    disabled={loadingMeta}
                >
                    {nodes.map((n) => (
                        <option key={n.id} value={String(n.id)}>
                            {n.name} ({n.fqdn})
                        </option>
                    ))}
                </AdminSelect>
            </AdminField>

            <AdminField label={'Default Allocation'} htmlFor={'srv-alloc'} required error={fieldErrors.allocation_id}>
                <AdminSelect
                    id={'srv-alloc'}
                    value={allocationId}
                    onChange={(e) => setAllocationId(e.target.value)}
                    disabled={allocations.length === 0}
                >
                    {allocations.length === 0 ? (
                        <option value={''}>No unassigned allocations on this node</option>
                    ) : (
                        allocations.map((a) => (
                            <option key={a.id} value={String(a.id)}>
                                {a.ip}:{a.port}
                                {a.ip_alias ? ` (${a.ip_alias})` : ''}
                            </option>
                        ))
                    )}
                </AdminSelect>
            </AdminField>

            {allocations.length > 1 && (
                <AdminField label={'Additional Allocations'}>
                    <div
                        className={
                            'max-h-28 overflow-y-auto border border-white/10 rounded-lg p-2.5 space-y-1.5 bg-white/[0.03]'
                        }
                    >
                        {allocations
                            .filter((a) => String(a.id) !== allocationId)
                            .map((a) => (
                                <AdminCheckbox
                                    key={a.id}
                                    id={`add-alloc-${a.id}`}
                                    checked={additionalAllocations.includes(a.id)}
                                    onChange={(checked) =>
                                        setAdditionalAllocations((prev) =>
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
    );

    const limitsSection = (
        <div className={'space-y-4'}>
            <div className={'grid grid-cols-2 sm:grid-cols-3 gap-4'}>
                <AdminField label={'Memory (MB)'} htmlFor={'srv-mem'} required error={fieldErrors.memory}>
                    <AdminInput
                        id={'srv-mem'}
                        type={'number'}
                        value={memory}
                        onChange={(e) => setMemory(e.target.value)}
                        className={'tabular-nums'}
                        required
                    />
                </AdminField>
                <AdminField label={'Swap (MB)'} htmlFor={'srv-swap'} required error={fieldErrors.swap}>
                    <AdminInput
                        id={'srv-swap'}
                        type={'number'}
                        value={swap}
                        onChange={(e) => setSwap(e.target.value)}
                        className={'tabular-nums'}
                        required
                    />
                </AdminField>
                <AdminField label={'Disk Space (MB)'} htmlFor={'srv-disk'} required error={fieldErrors.disk}>
                    <AdminInput
                        id={'srv-disk'}
                        type={'number'}
                        value={disk}
                        onChange={(e) => setDisk(e.target.value)}
                        className={'tabular-nums'}
                        required
                    />
                </AdminField>
                <AdminField label={'CPU Limit (%)'} htmlFor={'srv-cpu'} required error={fieldErrors.cpu}>
                    <AdminInput
                        id={'srv-cpu'}
                        type={'number'}
                        value={cpu}
                        onChange={(e) => setCpu(e.target.value)}
                        className={'tabular-nums'}
                        required
                    />
                </AdminField>
                <AdminField label={'Block IO Weight'} htmlFor={'srv-io'} required error={fieldErrors.io}>
                    <AdminInput
                        id={'srv-io'}
                        type={'number'}
                        value={io}
                        onChange={(e) => setIo(e.target.value)}
                        className={'tabular-nums'}
                        required
                    />
                </AdminField>
                <AdminField label={'CPU Pinning'} htmlFor={'srv-threads'} error={fieldErrors.threads}>
                    <AdminInput
                        id={'srv-threads'}
                        value={threads}
                        onChange={(e) => setThreads(e.target.value)}
                        placeholder={'e.g. 0-1,3'}
                        className={'font-mono'}
                    />
                </AdminField>
                <AdminField label={'Database Limit'} htmlFor={'srv-dblim'} error={fieldErrors.database_limit}>
                    <AdminInput
                        id={'srv-dblim'}
                        type={'number'}
                        value={databaseLimit}
                        onChange={(e) => setDatabaseLimit(e.target.value)}
                        className={'tabular-nums'}
                    />
                </AdminField>
                <AdminField label={'Allocation Limit'} htmlFor={'srv-allim'} error={fieldErrors.allocation_limit}>
                    <AdminInput
                        id={'srv-allim'}
                        type={'number'}
                        value={allocationLimit}
                        onChange={(e) => setAllocationLimit(e.target.value)}
                        className={'tabular-nums'}
                    />
                </AdminField>
                <AdminField label={'Backup Limit'} htmlFor={'srv-baklim'} error={fieldErrors.backup_limit}>
                    <AdminInput
                        id={'srv-baklim'}
                        type={'number'}
                        value={backupLimit}
                        onChange={(e) => setBackupLimit(e.target.value)}
                        className={'tabular-nums'}
                    />
                </AdminField>
            </div>
            <AdminCheckbox
                id={'srv-oom'}
                checked={oomDisabled}
                onChange={setOomDisabled}
                label={'OOM Killer Disabled'}
            />
        </div>
    );

    const startupSection = (
        <div className={'space-y-4'}>
            <div className={'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
                <AdminField label={'Nest'} htmlFor={'srv-nest'} required>
                    <AdminSelect id={'srv-nest'} value={nestId} onChange={(e) => handleNestChange(e.target.value)}>
                        {nests.map((nest) => (
                            <option key={nest.id} value={String(nest.id)}>
                                {nest.name}
                            </option>
                        ))}
                    </AdminSelect>
                </AdminField>
                <AdminField label={'Egg'} htmlFor={'srv-egg'} required>
                    <AdminSelect id={'srv-egg'} value={eggId} onChange={(e) => setEggId(e.target.value)}>
                        {availableEggs.map((egg) => (
                            <option key={egg.id} value={String(egg.id)}>
                                {egg.name}
                            </option>
                        ))}
                    </AdminSelect>
                </AdminField>
                <AdminField label={'Docker Image'} htmlFor={'srv-image'} required error={fieldErrors.image}>
                    <AdminSelect id={'srv-image'} value={image} onChange={(e) => setImage(e.target.value)}>
                        {dockerImageEntries.map(([label, img]) => (
                            <option key={img} value={img}>
                                {label} ({img})
                            </option>
                        ))}
                    </AdminSelect>
                </AdminField>
                <AdminField label={'Custom Docker Image'} htmlFor={'srv-custom-img'}>
                    <AdminInput
                        id={'srv-custom-img'}
                        value={customImage}
                        onChange={(e) => setCustomImage(e.target.value)}
                        placeholder={'Optional override'}
                        className={'font-mono'}
                    />
                </AdminField>
            </div>

            <AdminField label={'Startup Command'} htmlFor={'srv-startup'} required error={fieldErrors.startup}>
                <AdminInput
                    id={'srv-startup'}
                    value={startup}
                    onChange={(e) => setStartup(e.target.value)}
                    className={'font-mono'}
                    required
                />
            </AdminField>

            <AdminCheckbox
                id={'srv-skip-scripts'}
                checked={skipScripts}
                onChange={setSkipScripts}
                label={'Skip Egg Install Script'}
                description={'Mark the server as installed immediately without running the install container.'}
            />

            {selectedEgg?.variables && selectedEgg.variables.length > 0 && (
                <div className={'pt-4 border-t border-white/10'}>
                    <div className={'text-sm font-medium text-[#ededed] mb-3'}>Service Variables</div>
                    <div className={'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
                        {selectedEgg.variables.map((v) => (
                            <AdminField
                                key={v.id}
                                label={`${v.name} (${v.env_variable})`}
                                htmlFor={`var-${v.env_variable}`}
                                description={v.description}
                            >
                                <AdminInput
                                    id={`var-${v.env_variable}`}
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
    );

    if (isModal) {
        return (
            <form onSubmit={handleSubmit} className={'space-y-5'}>
                {error && <AdminAlert type={'error'} message={error} />}

                <AdminTabs
                    tabs={[
                        { label: t('admin.servers.tab_details', 'Details'), content: detailsSection },
                        { label: t('admin.servers.allocation', 'Allocation'), content: allocationSection },
                        { label: t('admin.servers.tab_build', 'Limits'), content: limitsSection },
                        { label: t('admin.servers.tab_startup', 'Startup & Egg'), content: startupSection },
                    ]}
                />

                <div className={'flex items-center justify-end gap-3 pt-4 border-t border-white/10'}>
                    {onCancel && (
                        <AdminButton variant={'secondary'} size={'sm'} onClick={onCancel}>
                            {t('common.cancel', 'Cancel')}
                        </AdminButton>
                    )}
                    <AdminButton
                        type={'submit'}
                        variant={'primary'}
                        size={'sm'}
                        loading={submitting}
                        disabled={!allocationId || !eggId}
                    >
                        {t('admin.servers.create_server', 'Create Server')}
                    </AdminButton>
                </div>
            </form>
        );
    }

    return (
        <PageTransition>
            <AdminPageHeader
                title={'Create Server'}
                description={'Provision a new server instance on a Wings node.'}
                breadcrumbs={[
                    { label: 'Admin', to: '/admin' },
                    { label: 'Servers', to: '/admin/servers' },
                    { label: 'Create' },
                ]}
                actions={
                    <AdminLinkButton to={'/admin/servers'} variant={'secondary'} size={'sm'}>
                        Back to Servers
                    </AdminLinkButton>
                }
            />

            {error && <AdminAlert type={'error'} message={error} className={'mb-6'} />}

            <form onSubmit={handleSubmit} className={'space-y-6'}>
                <div className={'grid grid-cols-1 lg:grid-cols-2 gap-6'}>
                    <AdminPanel title={'Core Details'}>{detailsSection}</AdminPanel>
                    <AdminPanel title={'Allocation Management'}>{allocationSection}</AdminPanel>
                </div>

                <AdminPanel title={'Resource & Application Feature Limits'}>{limitsSection}</AdminPanel>

                <AdminPanel
                    title={'Nest, Egg & Startup Configuration'}
                    footer={
                        <div className={'flex items-center justify-end gap-3 w-full'}>
                            <AdminLinkButton to={'/admin/servers'} variant={'secondary'} size={'sm'}>
                                Cancel
                            </AdminLinkButton>
                            <AdminButton
                                type={'submit'}
                                variant={'primary'}
                                size={'sm'}
                                loading={submitting}
                                disabled={!allocationId || !eggId}
                            >
                                Create Server
                            </AdminButton>
                        </div>
                    }
                >
                    {startupSection}
                </AdminPanel>
            </form>
        </PageTransition>
    );
};

export default ServerCreate;
