import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import http from '@/api/http';
import { AdminLocation, AdminNode } from '@/api/admin/types';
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

export interface NodeCreateProps {
    isModal?: boolean;
    onSuccess?: (node: AdminNode) => void;
    onCancel?: () => void;
}

export const NodeCreate: React.FC<NodeCreateProps> = ({ isModal = false, onSuccess, onCancel }) => {
    const { t } = useTranslation('ui');
    const history = useHistory();
    useDocumentTitle(isModal ? t('admin.nodes.title', 'Nodes') : t('admin.nodes.create_node', 'New Node'));

    const [locations, setLocations] = useState<AdminLocation[]>([]);
    const [loadingLocations, setLoadingLocations] = useState(true);

    const [name, setName] = useState('');
    const [locationId, setLocationId] = useState('');
    const [description, setDescription] = useState('');
    const [publicNode, setPublicNode] = useState(true);
    const [fqdn, setFqdn] = useState('');
    const [scheme, setScheme] = useState<'https' | 'http'>('https');
    const [behindProxy, setBehindProxy] = useState(false);
    const [daemonBase, setDaemonBase] = useState('/var/lib/pterodactyl/volumes');
    const [memory, setMemory] = useState('8192');
    const [memoryOverallocate, setMemoryOverallocate] = useState('0');
    const [disk, setDisk] = useState('51200');
    const [diskOverallocate, setDiskOverallocate] = useState('0');
    const [daemonListen, setDaemonListen] = useState('8080');
    const [daemonSFTP, setDaemonSFTP] = useState('2022');
    const [uploadSize, setUploadSize] = useState('100');

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        http.get<{ data: AdminLocation[] }>('/admin/api/locations')
            .then((res) => {
                const list = res.data.data || [];
                setLocations(list);
                if (list.length > 0) {
                    setLocationId(String(list[0].id));
                }
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoadingLocations(false));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        setFieldErrors({});

        try {
            const { data } = await http.post<{ data: AdminNode }>('/admin/api/nodes', {
                name,
                location_id: Number(locationId),
                description: description || null,
                public: publicNode,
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
            });
            if (onSuccess) {
                onSuccess(data.data);
            } else {
                history.push(`/admin/nodes/view/${data.data.id}/allocation`);
            }
        } catch (err) {
            const parsed = extractApiErrors(err);
            setError(parsed.message);
            setFieldErrors(parsed.fields);
        } finally {
            setSubmitting(false);
        }
    };

    const basicSection = (
        <div className={'space-y-4'}>
            <AdminField label={'Name'} htmlFor={'node-name'} required error={fieldErrors.name}>
                <AdminInput
                    id={'node-name'}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={'us-east-01'}
                    required
                    hasError={Boolean(fieldErrors.name)}
                />
            </AdminField>

            <AdminField label={'Location'} htmlFor={'node-location'} required error={fieldErrors.location_id}>
                <AdminSelect
                    id={'node-location'}
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    disabled={loadingLocations || locations.length === 0}
                    hasError={Boolean(fieldErrors.location_id)}
                >
                    {locations.map((loc) => (
                        <option key={loc.id} value={String(loc.id)}>
                            {loc.short} {loc.long ? `— ${loc.long}` : ''}
                        </option>
                    ))}
                </AdminSelect>
            </AdminField>

            <AdminField label={'Description'} htmlFor={'node-description'} error={fieldErrors.description}>
                <AdminTextarea
                    id={'node-description'}
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={'Optional hardware or region notes'}
                    hasError={Boolean(fieldErrors.description)}
                />
            </AdminField>

            <AdminCheckbox
                id={'node-public'}
                checked={publicNode}
                onChange={setPublicNode}
                label={'Public Node'}
                description={'Allow auto-deployment to select this node.'}
            />
        </div>
    );

    const networkSection = (
        <div className={'space-y-4'}>
            <AdminField
                label={'Fully Qualified Domain Name (FQDN)'}
                htmlFor={'node-fqdn'}
                required
                description={'Domain or IP used to communicate with Wings.'}
                error={fieldErrors.fqdn}
            >
                <AdminInput
                    id={'node-fqdn'}
                    value={fqdn}
                    onChange={(e) => setFqdn(e.target.value)}
                    placeholder={'node1.example.com'}
                    required
                    hasError={Boolean(fieldErrors.fqdn)}
                />
            </AdminField>

            <div className={'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
                <AdminField label={'Communicate Over SSL'} htmlFor={'node-scheme'} error={fieldErrors.scheme}>
                    <AdminSelect
                        id={'node-scheme'}
                        value={scheme}
                        onChange={(e) => setScheme(e.target.value as 'https' | 'http')}
                    >
                        <option value={'https'}>Use SSL Connection (HTTPS)</option>
                        <option value={'http'}>Use HTTP Connection</option>
                    </AdminSelect>
                </AdminField>

                <AdminField label={'Daemon File Directory'} htmlFor={'node-base'} error={fieldErrors.daemonBase}>
                    <AdminInput
                        id={'node-base'}
                        value={daemonBase}
                        onChange={(e) => setDaemonBase(e.target.value)}
                        className={'font-mono'}
                    />
                </AdminField>
            </div>

            <AdminCheckbox
                id={'node-behind-proxy'}
                checked={behindProxy}
                onChange={setBehindProxy}
                label={'Behind Proxy'}
                description={'Enable if Wings sits behind a reverse proxy terminating SSL.'}
            />

            <div className={'grid grid-cols-1 sm:grid-cols-3 gap-4'}>
                <AdminField label={'Daemon Port'} htmlFor={'node-listen'} error={fieldErrors.daemonListen}>
                    <AdminInput
                        id={'node-listen'}
                        type={'number'}
                        value={daemonListen}
                        onChange={(e) => setDaemonListen(e.target.value)}
                        className={'tabular-nums'}
                        required
                    />
                </AdminField>
                <AdminField label={'SFTP Port'} htmlFor={'node-sftp'} error={fieldErrors.daemonSFTP}>
                    <AdminInput
                        id={'node-sftp'}
                        type={'number'}
                        value={daemonSFTP}
                        onChange={(e) => setDaemonSFTP(e.target.value)}
                        className={'tabular-nums'}
                        required
                    />
                </AdminField>
                <AdminField label={'Max Upload (MB)'} htmlFor={'node-upload'} error={fieldErrors.upload_size}>
                    <AdminInput
                        id={'node-upload'}
                        type={'number'}
                        value={uploadSize}
                        onChange={(e) => setUploadSize(e.target.value)}
                        className={'tabular-nums'}
                        required
                    />
                </AdminField>
            </div>
        </div>
    );

    const resourcesSection = (
        <div className={'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
            <AdminField label={'Total Memory (MB)'} htmlFor={'node-memory'} required error={fieldErrors.memory}>
                <AdminInput
                    id={'node-memory'}
                    type={'number'}
                    value={memory}
                    onChange={(e) => setMemory(e.target.value)}
                    className={'tabular-nums'}
                    required
                />
            </AdminField>
            <AdminField
                label={'Memory Over-Allocation (%)'}
                htmlFor={'node-memory-over'}
                description={'Use -1 to disable checking.'}
                error={fieldErrors.memory_overallocate}
            >
                <AdminInput
                    id={'node-memory-over'}
                    type={'number'}
                    value={memoryOverallocate}
                    onChange={(e) => setMemoryOverallocate(e.target.value)}
                    className={'tabular-nums'}
                    required
                />
            </AdminField>
            <AdminField label={'Total Disk Space (MB)'} htmlFor={'node-disk'} required error={fieldErrors.disk}>
                <AdminInput
                    id={'node-disk'}
                    type={'number'}
                    value={disk}
                    onChange={(e) => setDisk(e.target.value)}
                    className={'tabular-nums'}
                    required
                />
            </AdminField>
            <AdminField
                label={'Disk Over-Allocation (%)'}
                htmlFor={'node-disk-over'}
                description={'Use -1 to disable checking.'}
                error={fieldErrors.disk_overallocate}
            >
                <AdminInput
                    id={'node-disk-over'}
                    type={'number'}
                    value={diskOverallocate}
                    onChange={(e) => setDiskOverallocate(e.target.value)}
                    className={'tabular-nums'}
                    required
                />
            </AdminField>
        </div>
    );

    if (isModal) {
        return (
            <form onSubmit={handleSubmit} className={'space-y-5'}>
                {!loadingLocations && locations.length === 0 && (
                    <AdminAlert
                        type={'warning'}
                        message={'You must create at least one Location before adding a Node.'}
                    />
                )}
                {error && <AdminAlert type={'error'} message={error} />}

                <AdminTabs
                    tabs={[
                        { label: t('admin.settings.tab_general', 'General'), content: basicSection },
                        { label: t('admin.nodes.tab_configuration', 'Daemon & SSL'), content: networkSection },
                        { label: t('admin.nodes.memory_limit', 'Resources'), content: resourcesSection },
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
                        disabled={locations.length === 0}
                    >
                        {t('admin.nodes.create_node', 'Create Node')}
                    </AdminButton>
                </div>
            </form>
        );
    }

    return (
        <PageTransition>
            <AdminPageHeader
                title={'Create Node'}
                description={'Register a new Wings daemon node for server hosting.'}
                breadcrumbs={[
                    { label: 'Admin', to: '/admin' },
                    { label: 'Nodes', to: '/admin/nodes' },
                    { label: 'Create' },
                ]}
                actions={
                    <AdminLinkButton to={'/admin/nodes'} variant={'secondary'} size={'sm'}>
                        Back to Nodes
                    </AdminLinkButton>
                }
            />

            {!loadingLocations && locations.length === 0 && (
                <AdminAlert
                    type={'warning'}
                    message={'You must create at least one Location before adding a Node.'}
                    className={'mb-6'}
                />
            )}

            {error && <AdminAlert type={'error'} message={error} className={'mb-6'} />}

            <form onSubmit={handleSubmit} className={'space-y-6'}>
                <div className={'grid grid-cols-1 lg:grid-cols-2 gap-6'}>
                    <AdminPanel title={'Basic Details'} description={'Identity and location assignment for this node.'}>
                        {basicSection}
                    </AdminPanel>
                    <AdminPanel title={'Networking & Daemon'} description={'FQDN, TLS scheme, and Wings ports.'}>
                        {networkSection}
                    </AdminPanel>
                </div>
                <AdminPanel
                    title={'Resource Capacity'}
                    description={'Total memory and disk available to allocate across servers.'}
                    footer={
                        <div className={'flex items-center justify-end gap-3 w-full'}>
                            <AdminLinkButton to={'/admin/nodes'} variant={'secondary'} size={'sm'}>
                                Cancel
                            </AdminLinkButton>
                            <AdminButton
                                type={'submit'}
                                variant={'primary'}
                                size={'sm'}
                                loading={submitting}
                                disabled={locations.length === 0}
                            >
                                Create Node
                            </AdminButton>
                        </div>
                    }
                >
                    {resourcesSection}
                </AdminPanel>
            </form>
        </PageTransition>
    );
};

export default NodeCreate;
