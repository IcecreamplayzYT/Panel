import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
    AdminDatabaseHost,
    AdminLocation,
    createDatabaseHost,
    DatabaseHostPayload,
    getDatabaseHosts,
} from '@/api/admin';
import {
    AdminAlert,
    AdminButton,
    AdminField,
    AdminInput,
    AdminModal,
    AdminPageHeader,
    AdminPanel,
    AdminSelect,
    extractApiErrors,
    useDocumentTitle,
} from '@/components/admin/AdminElements';

export default () => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('admin.databases.title', 'Database Hosts'));

    const [hosts, setHosts] = useState<AdminDatabaseHost[]>([]);
    const [locations, setLocations] = useState<AdminLocation[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreate, setShowCreate] = useState(false);
    const [creating, setCreating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [createError, setCreateError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const [form, setForm] = useState<DatabaseHostPayload>({
        name: '',
        host: '',
        port: 3306,
        username: '',
        password: '',
        node_id: null,
    });

    const load = () => {
        setLoading(true);
        getDatabaseHosts()
            .then((res) => {
                setHosts(res.data || []);
                setLocations(res.locations || []);
                setError(null);
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        load();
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
            const created = await createDatabaseHost(form);
            setHosts((prev) => [...prev, created]);
            setForm({ name: '', host: '', port: 3306, username: '', password: '', node_id: null });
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
                title={t('admin.databases.title', 'Database Hosts')}
                description={t('admin.databases.subtitle', 'Manage MySQL database host servers available to nodes.')}
                actions={
                    <AdminButton variant={'primary'} size={'sm'} onClick={() => setShowCreate(true)}>
                        {t('admin.databases.create_host', 'Create Database Host')}
                    </AdminButton>
                }
            />

            {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}

            <AdminModal
                open={showCreate}
                onClose={closeCreate}
                title={t('admin.databases.create_host', 'Create Database Host')}
                description={t('admin.databases.subtitle', 'Manage MySQL database host servers available to nodes.')}
                size={'lg'}
                footer={
                    <>
                        <AdminButton variant={'secondary'} size={'sm'} onClick={closeCreate}>
                            {t('common.cancel', 'Cancel')}
                        </AdminButton>
                        <AdminButton type={'submit'} form={'create-db-host-form'} size={'sm'} loading={creating}>
                            {t('common.create', 'Create')}
                        </AdminButton>
                    </>
                }
            >
                <form id={'create-db-host-form'} onSubmit={onCreate} className={'space-y-4'}>
                    {createError && (
                        <AdminAlert type={'error'} message={createError} onDismiss={() => setCreateError(null)} />
                    )}
                    <div className={'grid grid-cols-1 md:grid-cols-2 gap-5'}>
                        <AdminField
                            label={t('admin.databases.host_name', 'Name')}
                            htmlFor={'db_name'}
                            required
                            error={fieldErrors.name}
                        >
                            <AdminInput
                                id={'db_name'}
                                value={form.name}
                                hasError={!!fieldErrors.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                                required
                            />
                        </AdminField>
                        <AdminField
                            label={t('admin.databases.host_address', 'Host')}
                            htmlFor={'db_host'}
                            required
                            error={fieldErrors.host}
                        >
                            <AdminInput
                                id={'db_host'}
                                dir={'ltr'}
                                value={form.host}
                                hasError={!!fieldErrors.host}
                                onChange={(e) => setForm({ ...form, host: e.target.value })}
                                placeholder={'127.0.0.1'}
                                required
                            />
                        </AdminField>
                        <AdminField
                            label={t('admin.databases.port', 'Port')}
                            htmlFor={'db_port'}
                            required
                            error={fieldErrors.port}
                        >
                            <AdminInput
                                id={'db_port'}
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
                            htmlFor={'db_user'}
                            required
                            error={fieldErrors.username}
                        >
                            <AdminInput
                                id={'db_user'}
                                dir={'ltr'}
                                value={form.username}
                                hasError={!!fieldErrors.username}
                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                required
                            />
                        </AdminField>
                        <AdminField
                            label={t('admin.databases.password', 'Password')}
                            htmlFor={'db_pass'}
                            error={fieldErrors.password}
                        >
                            <AdminInput
                                id={'db_pass'}
                                dir={'ltr'}
                                type={'password'}
                                value={form.password ?? ''}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                            />
                        </AdminField>
                        <AdminField
                            label={t('admin.databases.linked_node', 'Linked Node')}
                            htmlFor={'db_node'}
                            error={fieldErrors.node_id}
                        >
                            <AdminSelect
                                id={'db_node'}
                                value={form.node_id ? String(form.node_id) : ''}
                                onChange={(e) =>
                                    setForm({ ...form, node_id: e.target.value ? Number(e.target.value) : null })
                                }
                            >
                                <option value={''}>{t('common.none', 'None')}</option>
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
                        </AdminField>
                    </div>
                </form>
            </AdminModal>

            <AdminPanel title={t('admin.databases.title', 'Database Hosts')} noPadding>
                {loading ? (
                    <div className={'p-6 text-sm text-[#888888]'}>{t('common.loading', 'Loading...')}</div>
                ) : hosts.length === 0 ? (
                    <div className={'p-6 text-sm text-[#888888]'}>
                        {t('admin.databases.no_hosts', 'No database hosts configured.')}
                    </div>
                ) : (
                    <div className={'overflow-x-auto'}>
                        <table className={'w-full text-start border-collapse'}>
                            <thead>
                                <tr className={'border-b border-[#1f1f1f] text-sm text-[#888888]'}>
                                    <th className={'py-3 px-5 font-medium'}>{t('common.id', 'ID')}</th>
                                    <th className={'py-3 px-5 font-medium'}>
                                        {t('admin.databases.host_name', 'Name')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium'}>
                                        {t('admin.databases.host_address', 'Host')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium'}>
                                        {t('admin.databases.username', 'Username')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium'}>
                                        {t('admin.databases.linked_node', 'Linked Node')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium text-end'}>
                                        {t('admin.databases.databases_count', 'Databases')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                {hosts.map((host) => (
                                    <tr key={host.id} className={'hover:bg-[#0f0f0f] transition-colors'}>
                                        <td
                                            className={
                                                'py-3 px-5 font-mono text-sm text-[#888888] tabular-nums whitespace-nowrap'
                                            }
                                        >
                                            <span dir={'ltr'} className={'inline-block'}>
                                                {host.id}
                                            </span>
                                        </td>
                                        <td className={'py-3 px-5'}>
                                            <Link
                                                to={`/admin/databases/view/${host.id}`}
                                                className={'font-medium text-[#ededed] hover:underline'}
                                            >
                                                {host.name}
                                            </Link>
                                        </td>
                                        <td
                                            className={
                                                'py-3 px-5 font-mono text-sm text-[#ededed] tabular-nums whitespace-nowrap'
                                            }
                                        >
                                            <span dir={'ltr'} className={'inline-block'}>
                                                {host.host}:{host.port}
                                            </span>
                                        </td>
                                        <td className={'py-3 px-5 font-mono text-sm text-[#888888] whitespace-nowrap'}>
                                            <span dir={'ltr'} className={'inline-block'}>
                                                {host.username}
                                            </span>
                                        </td>
                                        <td className={'py-3 px-5 text-[#888888]'}>
                                            {host.node?.name || t('common.none', 'None')}
                                        </td>
                                        <td
                                            className={
                                                'py-3 px-5 text-end tabular-nums text-[#ededed] whitespace-nowrap'
                                            }
                                        >
                                            {host.databases_count ?? 0}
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
