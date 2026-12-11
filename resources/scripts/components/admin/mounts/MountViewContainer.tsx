import React, { useEffect, useState } from 'react';
import { useHistory, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    addMountEggs,
    addMountNodes,
    AdminLocation,
    AdminMount,
    AdminNest,
    deleteMount,
    getMount,
    MountPayload,
    removeMountEgg,
    removeMountNode,
    updateMount,
} from '@/api/admin';
import {
    AdminAccordion,
    AdminAlert,
    AdminButton,
    AdminCheckbox,
    AdminConfirmModal,
    AdminField,
    AdminInput,
    AdminPageHeader,
    AdminPanel,
    AdminSelect,
    extractApiErrors,
    useDocumentTitle,
} from '@/components/admin/AdminElements';

export default () => {
    const { t } = useTranslation('ui');
    const { id } = useParams<{ id: string }>();
    const history = useHistory();
    const mountId = Number(id);

    const [mount, setMount] = useState<AdminMount | null>(null);
    const [nests, setNests] = useState<AdminNest[]>([]);
    const [locations, setLocations] = useState<AdminLocation[]>([]);
    const [form, setForm] = useState<MountPayload>({
        name: '',
        description: '',
        source: '',
        target: '',
        read_only: false,
        user_mountable: false,
    });
    const [selectedEggId, setSelectedEggId] = useState<string>('');
    const [selectedNodeId, setSelectedNodeId] = useState<string>('');
    const [openSection, setOpenSection] = useState<'eggs' | 'nodes' | null>('eggs');

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [success, setSuccess] = useState<string | null>(null);

    useDocumentTitle(mount ? mount.name : t('admin.mounts.title', 'Mounts'));

    useEffect(() => {
        setLoading(true);
        getMount(mountId)
            .then((res) => {
                setMount(res.data);
                setNests(res.nests || []);
                setLocations(res.locations || []);
                setForm({
                    name: res.data.name,
                    description: res.data.description ?? '',
                    source: res.data.source,
                    target: res.data.target,
                    read_only: res.data.read_only,
                    user_mountable: res.data.user_mountable,
                });
                setError(null);
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    }, [mountId]);

    const onSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setFieldErrors({});
        setSuccess(null);
        try {
            const updated = await updateMount(mountId, {
                ...form,
                description: form.description?.trim() || null,
            });
            setMount(updated);
            setSuccess(t('common.success', 'Success'));
        } catch (err) {
            const parsed = extractApiErrors(err);
            setError(parsed.message);
            setFieldErrors(parsed.fields);
        } finally {
            setSaving(false);
        }
    };

    const onDelete = async () => {
        setDeleting(true);
        try {
            await deleteMount(mountId);
            history.push('/admin/mounts');
        } catch (err) {
            setError(extractApiErrors(err).message);
            setConfirmDelete(false);
        } finally {
            setDeleting(false);
        }
    };

    const onAddEgg = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedEggId) return;
        try {
            const updated = await addMountEggs(mountId, [Number(selectedEggId)]);
            setMount((prev) => (prev ? { ...prev, eggs: updated.eggs } : updated));
            setSelectedEggId('');
        } catch (err) {
            setError(extractApiErrors(err).message);
        }
    };

    const onRemoveEgg = async (eggId: number) => {
        try {
            const updated = await removeMountEgg(mountId, eggId);
            setMount((prev) => (prev ? { ...prev, eggs: updated.eggs } : updated));
        } catch (err) {
            setError(extractApiErrors(err).message);
        }
    };

    const onAddNode = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedNodeId) return;
        try {
            const updated = await addMountNodes(mountId, [Number(selectedNodeId)]);
            setMount((prev) => (prev ? { ...prev, nodes: updated.nodes } : updated));
            setSelectedNodeId('');
        } catch (err) {
            setError(extractApiErrors(err).message);
        }
    };

    const onRemoveNode = async (nodeId: number) => {
        try {
            const updated = await removeMountNode(mountId, nodeId);
            setMount((prev) => (prev ? { ...prev, nodes: updated.nodes } : updated));
        } catch (err) {
            setError(extractApiErrors(err).message);
        }
    };

    return (
        <div className={'space-y-6'}>
            <AdminPageHeader
                title={mount ? mount.name : t('admin.mounts.title', 'Mounts')}
                description={mount ? `${mount.source} → ${mount.target}` : undefined}
                breadcrumbs={[
                    { label: t('admin.mounts.title', 'Mounts'), to: '/admin/mounts' },
                    { label: mount ? mount.name : `#${id}` },
                ]}
                actions={
                    mount && (
                        <AdminButton variant={'danger'} size={'sm'} onClick={() => setConfirmDelete(true)}>
                            {t('common.delete', 'Delete')}
                        </AdminButton>
                    )
                }
            />

            {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}
            {success && <AdminAlert type={'success'} message={success} onDismiss={() => setSuccess(null)} />}

            {loading && !mount ? (
                <AdminPanel>{t('common.loading', 'Loading...')}</AdminPanel>
            ) : (
                mount && (
                    <div className={'grid grid-cols-1 lg:grid-cols-3 gap-6'}>
                        <form onSubmit={onSave} className={'lg:col-span-1'}>
                            <AdminPanel
                                title={t('common.settings', 'Settings')}
                                footer={
                                    <>
                                        <span />
                                        <AdminButton type={'submit'} size={'sm'} loading={saving}>
                                            {t('common.save_changes', 'Save Changes')}
                                        </AdminButton>
                                    </>
                                }
                            >
                                <div className={'space-y-4'}>
                                    <AdminField
                                        label={t('common.name', 'Name')}
                                        htmlFor={'m_name'}
                                        required
                                        error={fieldErrors.name}
                                    >
                                        <AdminInput
                                            id={'m_name'}
                                            value={form.name}
                                            hasError={!!fieldErrors.name}
                                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                                            required
                                        />
                                    </AdminField>
                                    <AdminField
                                        label={t('common.description', 'Description')}
                                        htmlFor={'m_desc'}
                                        error={fieldErrors.description}
                                    >
                                        <AdminInput
                                            id={'m_desc'}
                                            value={form.description ?? ''}
                                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                                        />
                                    </AdminField>
                                    <AdminField
                                        label={t('admin.mounts.source_path', 'Source Path')}
                                        htmlFor={'m_src'}
                                        required
                                        error={fieldErrors.source}
                                    >
                                        <AdminInput
                                            id={'m_src'}
                                            dir={'ltr'}
                                            value={form.source}
                                            hasError={!!fieldErrors.source}
                                            onChange={(e) => setForm({ ...form, source: e.target.value })}
                                            required
                                        />
                                    </AdminField>
                                    <AdminField
                                        label={t('admin.mounts.target_path', 'Target Path')}
                                        htmlFor={'m_tgt'}
                                        required
                                        error={fieldErrors.target}
                                    >
                                        <AdminInput
                                            id={'m_tgt'}
                                            dir={'ltr'}
                                            value={form.target}
                                            hasError={!!fieldErrors.target}
                                            onChange={(e) => setForm({ ...form, target: e.target.value })}
                                            required
                                        />
                                    </AdminField>
                                    <div className={'space-y-3 pt-2 border-t border-[#1f1f1f]'}>
                                        <AdminCheckbox
                                            id={'m_ro'}
                                            checked={!!form.read_only}
                                            onChange={(checked) => setForm({ ...form, read_only: checked })}
                                            label={t('admin.mounts.read_only', 'Read Only')}
                                        />
                                        <AdminCheckbox
                                            id={'m_um'}
                                            checked={!!form.user_mountable}
                                            onChange={(checked) => setForm({ ...form, user_mountable: checked })}
                                            label={t('admin.mounts.user_mountable', 'User Mountable')}
                                        />
                                    </div>
                                </div>
                            </AdminPanel>
                        </form>

                        <AdminPanel title={t('common.details', 'Details')} className={'lg:col-span-2'} noPadding>
                            <AdminAccordion
                                title={`${t('admin.mounts.attached_eggs', 'Attached Eggs')} (${
                                    mount.eggs?.length ?? 0
                                })`}
                                open={openSection === 'eggs'}
                                onToggle={() => setOpenSection(openSection === 'eggs' ? null : 'eggs')}
                            >
                                <form onSubmit={onAddEgg} className={'flex items-center gap-2 mb-4 pt-2'}>
                                    <AdminSelect
                                        value={selectedEggId}
                                        onChange={(e) => setSelectedEggId(e.target.value)}
                                        aria-label={t('admin.servers.egg', 'Egg')}
                                    >
                                        <option value={''}>{t('common.select', 'Select...')}</option>
                                        {nests.map((nest) => (
                                            <optgroup key={nest.id} label={nest.name}>
                                                {(nest.eggs || []).map((egg) => (
                                                    <option key={egg.id} value={egg.id}>
                                                        {egg.name}
                                                    </option>
                                                ))}
                                            </optgroup>
                                        ))}
                                    </AdminSelect>
                                    <AdminButton type={'submit'} size={'md'} disabled={!selectedEggId}>
                                        {t('common.add', 'Add')}
                                    </AdminButton>
                                </form>
                                {!mount.eggs || mount.eggs.length === 0 ? (
                                    <p className={'text-sm text-[#888888]'}>{t('common.none', 'None')}</p>
                                ) : (
                                    <div className={'border border-[#1f1f1f] rounded divide-y divide-[#1f1f1f]'}>
                                        {mount.eggs.map((egg) => (
                                            <div
                                                key={egg.id}
                                                className={'px-4 py-2.5 flex items-center justify-between text-sm'}
                                            >
                                                <span className={'text-[#ededed]'}>{egg.name}</span>
                                                <AdminButton
                                                    variant={'danger'}
                                                    size={'sm'}
                                                    onClick={() => onRemoveEgg(egg.id)}
                                                >
                                                    {t('common.remove', 'Remove')}
                                                </AdminButton>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </AdminAccordion>

                            <AdminAccordion
                                title={`${t('admin.mounts.attached_nodes', 'Attached Nodes')} (${
                                    mount.nodes?.length ?? 0
                                })`}
                                open={openSection === 'nodes'}
                                onToggle={() => setOpenSection(openSection === 'nodes' ? null : 'nodes')}
                            >
                                <form onSubmit={onAddNode} className={'flex items-center gap-2 mb-4 pt-2'}>
                                    <AdminSelect
                                        value={selectedNodeId}
                                        onChange={(e) => setSelectedNodeId(e.target.value)}
                                        aria-label={t('admin.servers.node', 'Node')}
                                    >
                                        <option value={''}>{t('common.select', 'Select...')}</option>
                                        {locations.map((loc) => (
                                            <optgroup key={loc.id} label={loc.short}>
                                                {(loc.nodes || []).map((node) => (
                                                    <option key={node.id} value={node.id}>
                                                        {node.name}
                                                    </option>
                                                ))}
                                            </optgroup>
                                        ))}
                                    </AdminSelect>
                                    <AdminButton type={'submit'} size={'md'} disabled={!selectedNodeId}>
                                        {t('common.add', 'Add')}
                                    </AdminButton>
                                </form>
                                {!mount.nodes || mount.nodes.length === 0 ? (
                                    <p className={'text-sm text-[#888888]'}>{t('common.none', 'None')}</p>
                                ) : (
                                    <div className={'border border-[#1f1f1f] rounded divide-y divide-[#1f1f1f]'}>
                                        {mount.nodes.map((node) => (
                                            <div
                                                key={node.id}
                                                className={'px-4 py-2.5 flex items-center justify-between text-sm'}
                                            >
                                                <span className={'text-[#ededed]'}>{node.name}</span>
                                                <AdminButton
                                                    variant={'danger'}
                                                    size={'sm'}
                                                    onClick={() => onRemoveNode(node.id)}
                                                >
                                                    {t('common.remove', 'Remove')}
                                                </AdminButton>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </AdminAccordion>
                        </AdminPanel>
                    </div>
                )
            )}

            <AdminConfirmModal
                open={confirmDelete}
                title={t('common.delete', 'Delete')}
                description={`${t('common.confirm_action', 'Are you sure you want to proceed?')} (${
                    mount?.name ?? ''
                })`}
                confirmLabel={t('common.delete', 'Delete')}
                loading={deleting}
                onClose={() => setConfirmDelete(false)}
                onConfirm={onDelete}
            />
        </div>
    );
};
