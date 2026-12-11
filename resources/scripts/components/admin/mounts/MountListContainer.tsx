import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AdminMount, createMount, getMounts, MountPayload } from '@/api/admin';
import {
    AdminAlert,
    AdminButton,
    AdminCheckbox,
    AdminField,
    AdminInput,
    AdminModal,
    AdminPageHeader,
    AdminPanel,
    extractApiErrors,
    useDocumentTitle,
} from '@/components/admin/AdminElements';

export default () => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('admin.mounts.title', 'Mounts'));

    const [mounts, setMounts] = useState<AdminMount[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [createError, setCreateError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const [form, setForm] = useState<MountPayload>({
        name: '',
        description: '',
        source: '',
        target: '',
        read_only: false,
        user_mountable: false,
    });

    useEffect(() => {
        setLoading(true);
        getMounts()
            .then((data) => {
                setMounts(data);
                setError(null);
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    }, []);

    const closeCreate = () => {
        setShowCreate(false);
        setCreateError(null);
        setFieldErrors({});
    };

    const onCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);
        setCreateError(null);
        setFieldErrors({});
        try {
            const created = await createMount({
                ...form,
                description: form.description?.trim() || null,
            });
            setMounts((prev) => [...prev, created]);
            setForm({ name: '', description: '', source: '', target: '', read_only: false, user_mountable: false });
            closeCreate();
        } catch (err) {
            const parsed = extractApiErrors(err);
            setCreateError(parsed.message);
            setFieldErrors(parsed.fields);
        } finally {
            setCreating(false);
        }
    };

    return (
        <div className={'space-y-6'}>
            <AdminPageHeader
                title={t('admin.mounts.title', 'Mounts')}
                description={t('admin.mounts.subtitle', 'Define host filesystem mounts shared across eggs and nodes.')}
                actions={
                    <AdminButton variant={'primary'} size={'sm'} onClick={() => setShowCreate(true)}>
                        {t('admin.mounts.create_mount', 'Create Mount')}
                    </AdminButton>
                }
            />

            {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}

            <AdminModal
                open={showCreate}
                onClose={closeCreate}
                title={t('admin.mounts.create_mount', 'Create Mount')}
                description={t('admin.mounts.subtitle', 'Define host filesystem mounts shared across eggs and nodes.')}
                size={'lg'}
                footer={
                    <>
                        <AdminButton variant={'secondary'} size={'sm'} onClick={closeCreate}>
                            {t('common.cancel', 'Cancel')}
                        </AdminButton>
                        <AdminButton type={'submit'} form={'create-mount-form'} size={'sm'} loading={creating}>
                            {t('common.create', 'Create')}
                        </AdminButton>
                    </>
                }
            >
                <form id={'create-mount-form'} onSubmit={onCreate} className={'space-y-4'}>
                    {createError && (
                        <AdminAlert type={'error'} message={createError} onDismiss={() => setCreateError(null)} />
                    )}
                    <div className={'grid grid-cols-1 md:grid-cols-2 gap-5'}>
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
                                hasError={!!fieldErrors.description}
                                onChange={(e) => setForm({ ...form, description: e.target.value })}
                            />
                        </AdminField>
                        <AdminField
                            label={t('admin.mounts.source_path', 'Source Path')}
                            htmlFor={'m_source'}
                            required
                            error={fieldErrors.source}
                        >
                            <AdminInput
                                id={'m_source'}
                                dir={'ltr'}
                                value={form.source}
                                hasError={!!fieldErrors.source}
                                onChange={(e) => setForm({ ...form, source: e.target.value })}
                                placeholder={'/mnt/shared-data'}
                                required
                            />
                        </AdminField>
                        <AdminField
                            label={t('admin.mounts.target_path', 'Target Path')}
                            htmlFor={'m_target'}
                            required
                            error={fieldErrors.target}
                        >
                            <AdminInput
                                id={'m_target'}
                                dir={'ltr'}
                                value={form.target}
                                hasError={!!fieldErrors.target}
                                onChange={(e) => setForm({ ...form, target: e.target.value })}
                                placeholder={'/shared'}
                                required
                            />
                        </AdminField>
                        <div className={'md:col-span-2 flex flex-col sm:flex-row gap-6 pt-2 border-t border-[#1f1f1f]'}>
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
                </form>
            </AdminModal>

            <AdminPanel title={t('admin.mounts.title', 'Mounts')} noPadding>
                {loading ? (
                    <div className={'p-6 text-sm text-[#888888]'}>{t('common.loading', 'Loading...')}</div>
                ) : mounts.length === 0 ? (
                    <div className={'p-6 text-sm text-[#888888]'}>
                        {t('admin.mounts.no_mounts', 'No mounts configured.')}
                    </div>
                ) : (
                    <div className={'overflow-x-auto'}>
                        <table className={'w-full text-start border-collapse'}>
                            <thead>
                                <tr className={'border-b border-[#1f1f1f] text-sm text-[#888888]'}>
                                    <th className={'py-3 px-5 font-medium whitespace-nowrap'}>
                                        {t('common.id', 'ID')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium whitespace-nowrap'}>
                                        {t('common.name', 'Name')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium'}>
                                        {t('admin.mounts.source_path', 'Source Path')} →{' '}
                                        {t('admin.mounts.target_path', 'Target Path')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium whitespace-nowrap'}>
                                        {t('admin.mounts.read_only', 'Read Only')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium text-end whitespace-nowrap'}>
                                        {t('admin.mounts.attached_eggs', 'Attached Eggs')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium text-end whitespace-nowrap'}>
                                        {t('admin.mounts.attached_nodes', 'Attached Nodes')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                {mounts.map((mount) => (
                                    <tr key={mount.id} className={'hover:bg-[#0f0f0f] transition-colors'}>
                                        <td
                                            className={
                                                'py-3 px-5 font-mono text-sm text-[#888888] tabular-nums whitespace-nowrap'
                                            }
                                        >
                                            <span dir={'ltr'} className={'inline-block'}>
                                                {mount.id}
                                            </span>
                                        </td>
                                        <td className={'py-3 px-5'}>
                                            <Link
                                                to={`/admin/mounts/view/${mount.id}`}
                                                className={'font-medium text-[#ededed] hover:underline'}
                                            >
                                                {mount.name}
                                            </Link>
                                        </td>
                                        <td className={'py-3 px-5 font-mono text-sm text-[#888888] max-w-[280px]'}>
                                            <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                                {mount.source} → {mount.target}
                                            </span>
                                        </td>
                                        <td className={'py-3 px-5 text-sm text-[#888888] whitespace-nowrap'}>
                                            {mount.read_only ? t('common.yes', 'Yes') : t('common.no', 'No')}
                                            {mount.user_mountable
                                                ? ` · ${t('admin.mounts.user_mountable', 'User Mountable')}`
                                                : ''}
                                        </td>
                                        <td
                                            className={
                                                'py-3 px-5 text-end tabular-nums text-[#ededed] whitespace-nowrap'
                                            }
                                        >
                                            {mount.eggs_count ?? 0}
                                        </td>
                                        <td
                                            className={
                                                'py-3 px-5 text-end tabular-nums text-[#ededed] whitespace-nowrap'
                                            }
                                        >
                                            {mount.nodes_count ?? 0}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </AdminPanel>
        </div>
    );
};
