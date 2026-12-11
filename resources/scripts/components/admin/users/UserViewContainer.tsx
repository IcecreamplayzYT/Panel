import React, { useEffect, useState } from 'react';
import { Link, useHistory, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AdminUser, deleteUser, getUser, updateUser, UpdateUserPayload } from '@/api/admin';
import {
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
    formatMb,
    useDocumentTitle,
} from '@/components/admin/AdminElements';

export default () => {
    const { t } = useTranslation('ui');
    const { id } = useParams<{ id: string }>();
    const history = useHistory();
    const userId = Number(id);

    const [user, setUser] = useState<AdminUser | null>(null);
    const [languages, setLanguages] = useState<Record<string, string>>({ en: 'English' });
    const [form, setForm] = useState<UpdateUserPayload>({
        email: '',
        username: '',
        name_first: '',
        name_last: '',
        password: '',
        language: 'en',
        root_admin: false,
    });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [success, setSuccess] = useState<string | null>(null);

    useDocumentTitle(user ? user.username : t('admin.users.title', 'Users'));

    useEffect(() => {
        setLoading(true);
        getUser(userId)
            .then((res) => {
                setUser(res.data);
                setLanguages(res.languages || { en: 'English' });
                setForm({
                    email: res.data.email,
                    username: res.data.username,
                    name_first: res.data.name_first,
                    name_last: res.data.name_last,
                    password: '',
                    language: res.data.language || 'en',
                    root_admin: !!res.data.root_admin,
                });
                setError(null);
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    }, [userId]);

    const onSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setFieldErrors({});
        setSuccess(null);
        try {
            const payload: UpdateUserPayload = {
                ...form,
                root_admin: form.root_admin ? 1 : 0,
            };
            if (!payload.password) delete payload.password;
            const updated = await updateUser(userId, payload);
            setUser((prev) => (prev ? { ...prev, ...updated } : updated));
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
            await deleteUser(userId);
            history.push('/admin/users');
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
                title={user ? user.username : t('admin.users.title', 'Users')}
                description={user ? `${user.name_first} ${user.name_last} — ${user.email}` : undefined}
                breadcrumbs={[
                    { label: t('admin.users.title', 'Users'), to: '/admin/users' },
                    { label: user ? user.username : `#${id}` },
                ]}
                actions={
                    user && (
                        <AdminButton variant={'danger'} size={'sm'} onClick={() => setConfirmDelete(true)}>
                            {t('common.delete', 'Delete')}
                        </AdminButton>
                    )
                }
            />

            {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}
            {success && <AdminAlert type={'success'} message={success} onDismiss={() => setSuccess(null)} />}

            {loading && !user ? (
                <AdminPanel>{t('common.loading', 'Loading...')}</AdminPanel>
            ) : (
                user && (
                    <div className={'space-y-6'}>
                        <form onSubmit={onSave}>
                            <AdminPanel
                                title={t('common.details', 'Details')}
                                footer={
                                    <>
                                        <span className={'text-xs font-mono text-[#666666]'} dir={'ltr'}>
                                            {user.uuid}
                                        </span>
                                        <AdminButton type={'submit'} size={'sm'} loading={saving}>
                                            {t('common.save_changes', 'Save Changes')}
                                        </AdminButton>
                                    </>
                                }
                            >
                                <div className={'grid grid-cols-1 md:grid-cols-2 gap-5'}>
                                    <AdminField
                                        label={t('common.email', 'Email')}
                                        htmlFor={'email'}
                                        required
                                        error={fieldErrors.email}
                                    >
                                        <AdminInput
                                            id={'email'}
                                            dir={'ltr'}
                                            type={'email'}
                                            value={form.email}
                                            hasError={!!fieldErrors.email}
                                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                                            required
                                        />
                                    </AdminField>
                                    <AdminField
                                        label={t('common.username', 'Username')}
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
                                    <AdminField
                                        label={t('admin.users.first_name', 'First Name')}
                                        htmlFor={'name_first'}
                                        required
                                        error={fieldErrors.name_first}
                                    >
                                        <AdminInput
                                            id={'name_first'}
                                            value={form.name_first}
                                            hasError={!!fieldErrors.name_first}
                                            onChange={(e) => setForm({ ...form, name_first: e.target.value })}
                                            required
                                        />
                                    </AdminField>
                                    <AdminField
                                        label={t('admin.users.last_name', 'Last Name')}
                                        htmlFor={'name_last'}
                                        required
                                        error={fieldErrors.name_last}
                                    >
                                        <AdminInput
                                            id={'name_last'}
                                            value={form.name_last}
                                            hasError={!!fieldErrors.name_last}
                                            onChange={(e) => setForm({ ...form, name_last: e.target.value })}
                                            required
                                        />
                                    </AdminField>
                                    <AdminField
                                        label={t('common.language', 'Language')}
                                        htmlFor={'language'}
                                        error={fieldErrors.language}
                                    >
                                        <AdminSelect
                                            id={'language'}
                                            value={form.language}
                                            onChange={(e) => setForm({ ...form, language: e.target.value })}
                                        >
                                            {Object.entries(languages).map(([code, label]) => (
                                                <option key={code} value={code}>
                                                    {label}
                                                </option>
                                            ))}
                                        </AdminSelect>
                                    </AdminField>
                                    <AdminField
                                        label={t('common.password', 'Password')}
                                        htmlFor={'password'}
                                        error={fieldErrors.password}
                                    >
                                        <AdminInput
                                            id={'password'}
                                            dir={'ltr'}
                                            type={'password'}
                                            placeholder={'••••••••'}
                                            value={form.password ?? ''}
                                            hasError={!!fieldErrors.password}
                                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                                        />
                                    </AdminField>
                                    <div className={'md:col-span-2 pt-2 border-t border-[#1f1f1f]'}>
                                        <AdminCheckbox
                                            id={'root_admin'}
                                            checked={!!form.root_admin}
                                            onChange={(checked) => setForm({ ...form, root_admin: checked })}
                                            label={t('admin.users.root_admin', 'Administrator')}
                                        />
                                    </div>
                                </div>
                            </AdminPanel>
                        </form>

                        <AdminPanel title={t('admin.users.servers_owned', 'Servers Owned')} noPadding>
                            {!user.servers || user.servers.length === 0 ? (
                                <div className={'p-6 text-sm text-[#888888]'}>
                                    {t('admin.servers.no_servers', 'No servers found.')}
                                </div>
                            ) : (
                                <div className={'overflow-x-auto'}>
                                    <table className={'w-full text-start border-collapse'}>
                                        <thead>
                                            <tr className={'border-b border-[#1f1f1f] text-sm text-[#888888]'}>
                                                <th className={'py-3 px-5 font-medium'}>
                                                    {t('admin.servers.server_name', 'Server Name')}
                                                </th>
                                                <th className={'py-3 px-5 font-medium'}>
                                                    {t('admin.servers.node', 'Node')}
                                                </th>
                                                <th className={'py-3 px-5 font-medium'}>
                                                    {t('admin.servers.allocation', 'Default Allocation')}
                                                </th>
                                                <th className={'py-3 px-5 font-medium text-end'}>
                                                    {t('common.memory', 'Memory')}
                                                </th>
                                                <th className={'py-3 px-5 font-medium text-end'}>
                                                    {t('common.disk', 'Disk')}
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                            {user.servers.map((srv) => (
                                                <tr key={srv.id} className={'hover:bg-[#0f0f0f]'}>
                                                    <td className={'py-3 px-5 min-w-0 max-w-[240px]'}>
                                                        <Link
                                                            to={`/admin/servers/view/${srv.id}`}
                                                            className={
                                                                'font-medium text-[#ededed] hover:underline block truncate'
                                                            }
                                                        >
                                                            {srv.name}
                                                        </Link>
                                                        <div className={'text-sm font-mono text-[#666666]'}>
                                                            <span dir={'ltr'} className={'inline-block'}>
                                                                {srv.uuidShort}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className={'py-3 px-5 text-[#888888]'}>
                                                        {srv.node?.name || '—'}
                                                    </td>
                                                    <td
                                                        className={
                                                            'py-3 px-5 font-mono text-sm text-[#888888] tabular-nums whitespace-nowrap'
                                                        }
                                                    >
                                                        <span dir={'ltr'} className={'inline-block'}>
                                                            {srv.allocation
                                                                ? `${srv.allocation.ip}:${srv.allocation.port}`
                                                                : '—'}
                                                        </span>
                                                    </td>
                                                    <td
                                                        className={
                                                            'py-3 px-5 text-end tabular-nums text-[#ededed] whitespace-nowrap'
                                                        }
                                                    >
                                                        {formatMb(srv.memory)}
                                                    </td>
                                                    <td
                                                        className={
                                                            'py-3 px-5 text-end tabular-nums text-[#ededed] whitespace-nowrap'
                                                        }
                                                    >
                                                        {formatMb(srv.disk)}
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
                    user?.username ?? ''
                })`}
                confirmLabel={t('common.delete', 'Delete')}
                loading={deleting}
                onClose={() => setConfirmDelete(false)}
                onConfirm={onDelete}
            />
        </div>
    );
};
