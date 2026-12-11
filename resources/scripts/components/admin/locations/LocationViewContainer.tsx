import React, { useEffect, useState } from 'react';
import { Link, useHistory, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AdminLocation, deleteLocation, getLocation, updateLocation } from '@/api/admin';
import {
    AdminAlert,
    AdminButton,
    AdminConfirmModal,
    AdminField,
    AdminInput,
    AdminPageHeader,
    AdminPanel,
    extractApiErrors,
    useDocumentTitle,
} from '@/components/admin/AdminElements';

export default () => {
    const { t } = useTranslation('ui');
    const { id } = useParams<{ id: string }>();
    const history = useHistory();
    const locationId = Number(id);

    const [location, setLocation] = useState<AdminLocation | null>(null);
    const [shortCode, setShortCode] = useState('');
    const [longDesc, setLongDesc] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [success, setSuccess] = useState<string | null>(null);

    useDocumentTitle(location ? location.short : t('admin.locations.title', 'Locations'));

    useEffect(() => {
        setLoading(true);
        getLocation(locationId)
            .then((data) => {
                setLocation(data);
                setShortCode(data.short);
                setLongDesc(data.long ?? '');
                setError(null);
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    }, [locationId]);

    const onSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setFieldErrors({});
        setSuccess(null);
        try {
            const updated = await updateLocation(locationId, {
                short: shortCode,
                long: longDesc.trim() || null,
            });
            setLocation((prev) => (prev ? { ...prev, ...updated } : updated));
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
            await deleteLocation(locationId);
            history.push('/admin/locations');
        } catch (err) {
            setError(extractApiErrors(err).message);
            setConfirmDelete(false);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className={'space-y-6'}>
            <AdminPageHeader
                title={location ? location.short : t('admin.locations.title', 'Locations')}
                description={location?.long || t('admin.locations.subtitle', '')}
                breadcrumbs={[
                    { label: t('admin.locations.title', 'Locations'), to: '/admin/locations' },
                    { label: location ? location.short : `#${id}` },
                ]}
                actions={
                    location && (
                        <AdminButton variant={'danger'} size={'sm'} onClick={() => setConfirmDelete(true)}>
                            {t('common.delete', 'Delete')}
                        </AdminButton>
                    )
                }
            />

            {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}
            {success && <AdminAlert type={'success'} message={success} onDismiss={() => setSuccess(null)} />}

            {loading ? (
                <AdminPanel>{t('common.loading', 'Loading...')}</AdminPanel>
            ) : (
                location && (
                    <div className={'grid grid-cols-1 lg:grid-cols-3 gap-6'}>
                        <form onSubmit={onSave} className={'lg:col-span-1'}>
                            <AdminPanel
                                title={t('common.details', 'Details')}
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
                                        label={t('admin.locations.short_code', 'Short Code')}
                                        htmlFor={'short'}
                                        required
                                        error={fieldErrors.short}
                                    >
                                        <AdminInput
                                            id={'short'}
                                            dir={'ltr'}
                                            value={shortCode}
                                            hasError={!!fieldErrors.short}
                                            onChange={(e) => setShortCode(e.target.value)}
                                            required
                                        />
                                    </AdminField>
                                    <AdminField
                                        label={t('admin.locations.long_name', 'Description')}
                                        htmlFor={'long'}
                                        error={fieldErrors.long}
                                    >
                                        <AdminInput
                                            id={'long'}
                                            value={longDesc}
                                            hasError={!!fieldErrors.long}
                                            onChange={(e) => setLongDesc(e.target.value)}
                                        />
                                    </AdminField>
                                </div>
                            </AdminPanel>
                        </form>

                        <AdminPanel
                            title={t('admin.locations.nodes_count', 'Nodes')}
                            className={'lg:col-span-2'}
                            noPadding
                        >
                            {!location.nodes || location.nodes.length === 0 ? (
                                <div className={'p-6 text-sm text-[#888888]'}>
                                    {t('admin.nodes.no_nodes', 'No nodes configured.')}
                                </div>
                            ) : (
                                <div className={'overflow-x-auto'}>
                                    <table className={'w-full text-start border-collapse'}>
                                        <thead>
                                            <tr className={'border-b border-[#1f1f1f] text-sm text-[#888888]'}>
                                                <th className={'py-3 px-5 font-medium'}>{t('common.id', 'ID')}</th>
                                                <th className={'py-3 px-5 font-medium'}>{t('common.name', 'Name')}</th>
                                                <th className={'py-3 px-5 font-medium'}>
                                                    {t('admin.nodes.fqdn', 'FQDN')}
                                                </th>
                                                <th className={'py-3 px-5 font-medium text-end'}>
                                                    {t('admin.locations.servers_count', 'Servers')}
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                            {location.nodes.map((node) => (
                                                <tr key={node.id} className={'hover:bg-[#0f0f0f]'}>
                                                    <td
                                                        className={
                                                            'py-3 px-5 font-mono text-sm text-[#888888] tabular-nums whitespace-nowrap'
                                                        }
                                                    >
                                                        <span dir={'ltr'} className={'inline-block'}>
                                                            {node.id}
                                                        </span>
                                                    </td>
                                                    <td className={'py-3 px-5'}>
                                                        <Link
                                                            to={`/admin/nodes/view/${node.id}`}
                                                            className={'font-medium text-[#ededed] hover:underline'}
                                                        >
                                                            {node.name}
                                                        </Link>
                                                    </td>
                                                    <td className={'py-3 px-5 font-mono text-sm text-[#888888]'}>
                                                        <span
                                                            dir={'ltr'}
                                                            className={'inline-block max-w-full truncate'}
                                                        >
                                                            {node.fqdn}
                                                        </span>
                                                    </td>
                                                    <td
                                                        className={
                                                            'py-3 px-5 text-end tabular-nums text-[#ededed] whitespace-nowrap'
                                                        }
                                                    >
                                                        {node.servers_count ?? 0}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </AdminPanel>
                    </div>
                )
            )}

            <AdminConfirmModal
                open={confirmDelete}
                title={t('common.delete', 'Delete')}
                description={`${t('common.confirm_action', 'Are you sure you want to proceed?')} (${
                    location?.short ?? ''
                })`}
                confirmLabel={t('common.delete', 'Delete')}
                loading={deleting}
                onClose={() => setConfirmDelete(false)}
                onConfirm={onDelete}
            />
        </div>
    );
};
