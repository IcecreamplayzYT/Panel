import React, { useEffect, useState } from 'react';
import { Link, useHistory, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    AdminDatabaseHost,
    AdminDatabaseRecord,
    AdminLocation,
    DatabaseHostPayload,
    deleteDatabaseHost,
    getDatabaseHost,
    PaginatedResult,
    updateDatabaseHost,
} from '@/api/admin';
import {
    AdminAlert,
    AdminButton,
    AdminConfirmModal,
    AdminField,
    AdminInput,
    AdminPageHeader,
    AdminPagination,
    AdminPanel,
    AdminSelect,
    extractApiErrors,
    useDocumentTitle,
    useUrlQuery,
} from '@/components/admin/AdminElements';

export default () => {
    const { t } = useTranslation('ui');
    const { id } = useParams<{ id: string }>();
    const history = useHistory();
    const hostId = Number(id);
    const { getParam, setParams } = useUrlQuery();
    const page = Math.max(1, Number(getParam('page', '1')) || 1);

    const [host, setHost] = useState<AdminDatabaseHost | null>(null);
    const [databases, setDatabases] = useState<PaginatedResult<AdminDatabaseRecord> | null>(null);
    const [locations, setLocations] = useState<AdminLocation[]>([]);
    const [form, setForm] = useState<DatabaseHostPayload>({
        name: '',
        host: '',
        port: 3306,
        username: '',
        password: '',
        node_id: null,
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [success, setSuccess] = useState<string | null>(null);

    useDocumentTitle(host ? host.name : t('admin.databases.title', 'Database Hosts'));

    useEffect(() => {
        setLoading(true);
        getDatabaseHost(hostId, { page })
            .then((res) => {
                setHost(res.data);
                setDatabases(res.databases);
                setLocations(res.locations);
                setForm({
                    name: res.data.name,
                    host: res.data.host,
                    port: res.data.port,
                    username: res.data.username,
                    password: '',
                    node_id: res.data.node_id,
                });
                setError(null);
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    }, [hostId, page]);

    const onSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setFieldErrors({});
        setSuccess(null);
        try {
            const payload = { ...form };
            if (!payload.password) delete payload.password;
            const updated = await updateDatabaseHost(hostId, payload);
            setHost(updated);
            setForm((prev) => ({ ...prev, password: '' }));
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
            await deleteDatabaseHost(hostId);
            history.push('/admin/databases');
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
                title={host ? host.name : t('admin.databases.title', 'Database Hosts')}
                description={host ? `${host.host}:${host.port}` : undefined}
                breadcrumbs={[
                    { label: t('admin.databases.title', 'Database Hosts'), to: '/admin/databases' },
                    { label: host ? host.name : `#${id}` },
                ]}
                actions={
                    host && (
                        <AdminButton variant={'danger'} size={'sm'} onClick={() => setConfirmDelete(true)}>
                            {t('common.delete', 'Delete')}
                        </AdminButton>
                    )
                }
            />

            {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}
            {success && <AdminAlert type={'success'} message={success} onDismiss={() => setSuccess(null)} />}

            {loading && !host ? (
                <AdminPanel>{t('common.loading', 'Loading...')}</AdminPanel>
            ) : (
                host && (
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
                                        label={t('admin.databases.host_name', 'Name')}
                                        htmlFor={'name'}
                                        required
                                        error={fieldErrors.name}
                                    >
                                        <AdminInput
                                            id={'name'}
                                            value={form.name}
                                            hasError={!!fieldErrors.name}
                                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                                            required
                                        />
                                    </AdminField>
                                    <AdminField
                                        label={t('admin.databases.host_address', 'Host')}
                                        htmlFor={'host'}
                                        required
                                        error={fieldErrors.host}
                                    >
                                        <AdminInput
                                            id={'host'}
                                            dir={'ltr'}
                                            value={form.host}
                                            hasError={!!fieldErrors.host}
                                            onChange={(e) => setForm({ ...form, host: e.target.value })}
                                            required
                                        />
                                    </AdminField>
                                    <AdminField
                                        label={t('admin.databases.port', 'Port')}
                                        htmlFor={'port'}
                                        required
                                        error={fieldErrors.port}
                                    >
                                        <AdminInput
                                            id={'port'}
                                            dir={'ltr'}
                                            type={'number'}
                                            value={form.port}
                                            hasError={!!fieldErrors.port}
                                            onChange={(e) => setForm({ ...form, port: Number(e.target.value) })}
                                            required
                                        />
                                    </AdminField>
                                    <AdminField
                                        label={t('admin.databases.username', 'Username')}
                                        htmlFor={'username'}
                                        required
                                        error={fieldErrors.username}
                                    >
                                        <AdminInput
                                            id={'username'}
                                            dir={'ltr'}
                                            value={form.username}
                                            hasError={!!fieldErrors.username}
                                            onChange={(e) => setForm({ ...form, username: e.target.value })}
                                            required
                                        />
                                    </AdminField>
                                    <AdminField label={t('admin.databases.password', 'Password')} htmlFor={'password'}>
                                        <AdminInput
                                            id={'password'}
                                            dir={'ltr'}
                                            type={'password'}
                                            placeholder={'••••••••'}
                                            value={form.password ?? ''}
                                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                                        />
                                    </AdminField>
                                    <AdminField
                                        label={t('admin.databases.linked_node', 'Linked Node')}
                                        htmlFor={'node_id'}
                                    >
                                        <AdminSelect
                                            id={'node_id'}
                                            value={form.node_id ? String(form.node_id) : ''}
                                            onChange={(e) =>
                                                setForm({
                                                    ...form,
                                                    node_id: e.target.value ? Number(e.target.value) : null,
                                                })
                                            }
                                        >
                                            <option value={''}>{t('common.none', 'None')}</option>
                                            {locations.map((loc) => (
                                                <optgroup key={loc.id} label={loc.short}>
                                                    {(loc.nodes || []).map((n) => (
                                                        <option key={n.id} value={n.id}>
                                                            {n.name}
                                                        </option>
                                                    ))}
                                                </optgroup>
                                            ))}
                                        </AdminSelect>
                                    </AdminField>
                                </div>
                            </AdminPanel>
                        </form>

                        <AdminPanel
                            title={t('admin.databases.databases_count', 'Databases')}
                            className={'lg:col-span-2'}
                            noPadding
                        >
                            {!databases || databases.items.length === 0 ? (
                                <div className={'p-6 text-sm text-[#888888]'}>
                                    {t(
                                        'server.databases.no_databases',
                                        'No databases have been created for this server.'
                                    )}
                                </div>
                            ) : (
                                <>
                                    <div className={'overflow-x-auto'}>
                                        <table className={'w-full text-start border-collapse'}>
                                            <thead>
                                                <tr
                                                    className={
                                                        'border-b border-[#1f1f1f] text-[11px] uppercase tracking-wider text-[#888888]'
                                                    }
                                                >
                                                    <th className={'py-3 px-5 font-medium'}>
                                                        {t('admin.servers.title', 'Servers')}
                                                    </th>
                                                    <th className={'py-3 px-5 font-medium'}>
                                                        {t('server.databases.database_name', 'Database Name')}
                                                    </th>
                                                    <th className={'py-3 px-5 font-medium'}>
                                                        {t('server.databases.username', 'Username')}
                                                    </th>
                                                    <th className={'py-3 px-5 font-medium'}>
                                                        {t('server.databases.connections_from', 'Connections From')}
                                                    </th>
                                                    <th className={'py-3 px-5 font-medium text-end'}>
                                                        {t('server.databases.max_connections', 'Max Connections')}
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                                {databases.items.map((db) => (
                                                    <tr key={db.id} className={'hover:bg-[#0f0f0f]'}>
                                                        <td className={'py-3 px-5'}>
                                                            {db.server ? (
                                                                <Link
                                                                    to={`/admin/servers/view/${db.server.id}`}
                                                                    className={'text-[#ededed] hover:underline'}
                                                                >
                                                                    {db.server.name}
                                                                </Link>
                                                            ) : (
                                                                <span className={'text-[#888888]'} dir={'ltr'}>
                                                                    #{db.server_id}
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className={'py-3 px-5 font-mono text-xs text-[#ededed]'}>
                                                            <span dir={'ltr'} className={'inline-block'}>
                                                                {db.database}
                                                            </span>
                                                        </td>
                                                        <td className={'py-3 px-5 font-mono text-xs text-[#888888]'}>
                                                            <span dir={'ltr'} className={'inline-block'}>
                                                                {db.username}
                                                            </span>
                                                        </td>
                                                        <td className={'py-3 px-5 font-mono text-xs text-[#888888]'}>
                                                            <span dir={'ltr'} className={'inline-block'}>
                                                                {db.remote}
                                                            </span>
                                                        </td>
                                                        <td
                                                            className={
                                                                'py-3 px-5 text-end tabular-nums text-[#888888] whitespace-nowrap'
                                                            }
                                                        >
                                                            {db.max_connections ?? '∞'}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                    <AdminPagination
                                        currentPage={databases.pagination.currentPage}
                                        totalPages={databases.pagination.totalPages}
                                        total={databases.pagination.total}
                                        onPageChange={(next) => setParams({ page: next })}
                                    />
                                </>
                            )}
                        </AdminPanel>
                    </div>
                )
            )}

            <AdminConfirmModal
                open={confirmDelete}
                title={t('common.delete', 'Delete')}
                description={`${t('common.confirm_action', 'Are you sure you want to proceed?')} (${host?.name ?? ''})`}
                confirmLabel={t('common.delete', 'Delete')}
                loading={deleting}
                onClose={() => setConfirmDelete(false)}
                onConfirm={onDelete}
            />
        </div>
    );
};
