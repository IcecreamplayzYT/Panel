import React, { useEffect, useState } from 'react';
import { Link, useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AdminUser, createUser, CreateUserPayload, getUsers, UsersListResponse } from '@/api/admin';
import {
    AdminAlert,
    AdminButton,
    AdminCheckbox,
    AdminField,
    AdminInput,
    AdminModal,
    AdminPageHeader,
    AdminPagination,
    AdminPanel,
    AdminSelect,
    extractApiErrors,
    useDocumentTitle,
    useUrlQuery,
} from '@/components/admin/AdminElements';

export default ({ initialCreateOpen = false }: { initialCreateOpen?: boolean }) => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('admin.users.title', 'Users'));
    const history = useHistory();
    const { getParam, setParams } = useUrlQuery();

    const searchParam = getParam('search', '');
    const roleParam = getParam('role', '');
    const pageParam = Math.max(1, Number(getParam('page', '1')) || 1);

    const [searchInput, setSearchInput] = useState(searchParam);
    const [data, setData] = useState<UsersListResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Create modal state
    const [createOpen, setCreateOpen] = useState(initialCreateOpen);
    const [creating, setCreating] = useState(false);
    const [createError, setCreateError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
    const [form, setForm] = useState<CreateUserPayload>({
        email: '',
        username: '',
        name_first: '',
        name_last: '',
        password: '',
        language: 'en',
        root_admin: false,
    });

    useEffect(() => {
        setSearchInput(searchParam);
    }, [searchParam]);

    useEffect(() => {
        setCreateOpen(initialCreateOpen);
    }, [initialCreateOpen]);

    const loadUsers = () => {
        setLoading(true);
        getUsers({
            search: searchParam || undefined,
            root_admin: roleParam === 'admin' ? 1 : roleParam === 'user' ? 0 : undefined,
            page: pageParam,
        })
            .then((res) => {
                setData(res);
                setError(null);
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadUsers();
    }, [searchParam, roleParam, pageParam]);

    const closeCreate = () => {
        setCreateOpen(false);
        setCreateError(null);
        setFieldErrors({});
        if (initialCreateOpen) {
            history.push('/admin/users');
        }
    };

    const onCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);
        setCreateError(null);
        setFieldErrors({});
        try {
            const payload: CreateUserPayload = {
                ...form,
                root_admin: form.root_admin ? 1 : 0,
            };
            if (!payload.password) delete payload.password;
            const user = await createUser(payload);
            setForm({
                email: '',
                username: '',
                name_first: '',
                name_last: '',
                password: '',
                language: 'en',
                root_admin: false,
            });
            setCreateOpen(false);
            history.push(`/admin/users/view/${user.id}`);
        } catch (err) {
            const parsed = extractApiErrors(err);
            setCreateError(parsed.message);
            setFieldErrors(parsed.fields);
        } finally {
            setCreating(false);
        }
    };

    const onSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setParams({ search: searchInput.trim() || null, page: 1 });
    };

    const languages = data?.languages && Object.keys(data.languages).length > 0 ? data.languages : { en: 'English' };

    return (
        <div className={'space-y-6'}>
            <AdminPageHeader
                title={t('admin.users.title', 'Users')}
                description={t('admin.users.subtitle', 'Create, inspect, and manage Panel user accounts.')}
                actions={
                    <AdminButton variant={'primary'} size={'sm'} onClick={() => setCreateOpen(true)}>
                        {t('admin.users.create_user', 'New User')}
                    </AdminButton>
                }
            />

            {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}

            <AdminPanel noPadding>
                <form
                    onSubmit={onSearchSubmit}
                    className={
                        'p-4 border-b border-[#1f1f1f] flex flex-col sm:flex-row items-stretch sm:items-center gap-3'
                    }
                >
                    <AdminInput
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder={`${t('common.search', 'Search')}...`}
                        className={'sm:flex-1'}
                        aria-label={t('common.search', 'Search')}
                    />
                    <AdminSelect
                        value={roleParam}
                        onChange={(e) => setParams({ role: e.target.value || null, page: 1 })}
                        className={'sm:w-48'}
                        aria-label={t('admin.users.filter_role', 'Role')}
                    >
                        <option value={''}>{t('common.all', 'All')}</option>
                        <option value={'admin'}>{t('admin.users.role_admin', 'Administrator')}</option>
                        <option value={'user'}>{t('admin.users.role_user', 'User')}</option>
                    </AdminSelect>
                    <div className={'flex items-center gap-2'}>
                        <AdminButton type={'submit'} variant={'secondary'} size={'md'}>
                            {t('common.search', 'Search')}
                        </AdminButton>
                        {(searchParam || roleParam) && (
                            <AdminButton
                                variant={'ghost'}
                                size={'md'}
                                onClick={() => setParams({ search: null, role: null, page: null })}
                            >
                                {t('common.reset', 'Reset')}
                            </AdminButton>
                        )}
                    </div>
                </form>

                {loading && !data ? (
                    <div className={'p-6 text-sm text-[#888888]'}>{t('common.loading', 'Loading...')}</div>
                ) : !data || data.items.length === 0 ? (
                    <div className={'p-6 text-sm text-[#888888]'}>{t('admin.users.no_users', 'No users found.')}</div>
                ) : (
                    <>
                        <div className={'overflow-x-auto'}>
                            <table className={'w-full text-start border-collapse'}>
                                <thead>
                                    <tr className={'border-b border-[#1f1f1f] text-sm text-[#888888]'}>
                                        <th className={'py-3 px-5 font-medium whitespace-nowrap'}>
                                            {t('common.id', 'ID')}
                                        </th>
                                        <th className={'py-3 px-5 font-medium whitespace-nowrap'}>
                                            {t('common.user', 'User')}
                                        </th>
                                        <th className={'py-3 px-5 font-medium whitespace-nowrap'}>
                                            {t('common.email', 'Email')}
                                        </th>
                                        <th className={'py-3 px-5 font-medium whitespace-nowrap'}>
                                            {t('common.role', 'Role')}
                                        </th>
                                        <th className={'py-3 px-5 font-medium whitespace-nowrap'}>
                                            {t('admin.users.2fa_status', '2FA')}
                                        </th>
                                        <th className={'py-3 px-5 font-medium text-end whitespace-nowrap'}>
                                            {t('admin.users.servers_owned', 'Servers Owned')}
                                        </th>
                                        <th className={'py-3 px-5 font-medium text-end whitespace-nowrap'}>
                                            {t('admin.users.subuser_of', 'Subuser Of')}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                    {data.items.map((user: AdminUser) => (
                                        <tr key={user.id} className={'hover:bg-[#0f0f0f] transition-colors'}>
                                            <td
                                                className={
                                                    'py-3 px-5 font-mono text-sm text-[#888888] tabular-nums whitespace-nowrap'
                                                }
                                            >
                                                <span dir={'ltr'} className={'inline-block'}>
                                                    {user.id}
                                                </span>
                                            </td>
                                            <td className={'py-3 px-5 min-w-0 max-w-[220px]'}>
                                                <Link
                                                    to={`/admin/users/view/${user.id}`}
                                                    className={'font-medium text-[#ededed] hover:underline block'}
                                                >
                                                    <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                                        {user.username}
                                                    </span>
                                                </Link>
                                                <div className={'text-sm text-[#666666] truncate'}>
                                                    {user.name_first} {user.name_last}
                                                </div>
                                            </td>
                                            <td className={'py-3 px-5 text-[#888888] max-w-[240px]'}>
                                                <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                                    {user.email}
                                                </span>
                                            </td>
                                            <td className={'py-3 px-5 text-sm whitespace-nowrap'}>
                                                <span
                                                    className={
                                                        user.root_admin
                                                            ? 'text-[#ededed] font-medium'
                                                            : 'text-[#888888]'
                                                    }
                                                >
                                                    {user.root_admin
                                                        ? t('admin.users.role_admin', 'Administrator')
                                                        : t('admin.users.role_user', 'User')}
                                                </span>
                                            </td>
                                            <td className={'py-3 px-5 text-sm text-[#888888] whitespace-nowrap'}>
                                                {user.use_totp
                                                    ? t('common.enabled', 'Enabled')
                                                    : t('common.disabled', 'Disabled')}
                                            </td>
                                            <td
                                                className={
                                                    'py-3 px-5 text-end tabular-nums text-[#ededed] whitespace-nowrap'
                                                }
                                            >
                                                {user.servers_count ?? 0}
                                            </td>
                                            <td
                                                className={
                                                    'py-3 px-5 text-end tabular-nums text-[#888888] whitespace-nowrap'
                                                }
                                            >
                                                {user.subuser_of_count ?? 0}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <AdminPagination
                            currentPage={data.pagination.currentPage}
                            totalPages={data.pagination.totalPages}
                            total={data.pagination.total}
                            onPageChange={(next) => setParams({ page: next })}
                        />
                    </>
                )}
            </AdminPanel>

            <AdminModal
                open={createOpen}
                onClose={closeCreate}
                title={t('admin.users.create_user', 'New User')}
                description={t('admin.users.subtitle', 'Create, inspect, and manage Panel user accounts.')}
                size={'lg'}
                footer={
                    <>
                        <AdminButton variant={'secondary'} size={'sm'} onClick={closeCreate}>
                            {t('common.cancel', 'Cancel')}
                        </AdminButton>
                        <AdminButton type={'submit'} form={'create-user-form'} size={'sm'} loading={creating}>
                            {t('common.create', 'Create')}
                        </AdminButton>
                    </>
                }
            >
                <form id={'create-user-form'} onSubmit={onCreate} className={'space-y-5'}>
                    {createError && (
                        <AdminAlert type={'error'} message={createError} onDismiss={() => setCreateError(null)} />
                    )}
                    <div className={'grid grid-cols-1 md:grid-cols-2 gap-5'}>
                        <AdminField
                            label={t('common.email', 'Email')}
                            htmlFor={'u_email'}
                            required
                            error={fieldErrors.email}
                        >
                            <AdminInput
                                id={'u_email'}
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
                            htmlFor={'u_username'}
                            required
                            error={fieldErrors.username}
                        >
                            <AdminInput
                                id={'u_username'}
                                dir={'ltr'}
                                value={form.username}
                                hasError={!!fieldErrors.username}
                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                required
                            />
                        </AdminField>
                        <AdminField
                            label={t('admin.users.first_name', 'First Name')}
                            htmlFor={'u_first'}
                            required
                            error={fieldErrors.name_first}
                        >
                            <AdminInput
                                id={'u_first'}
                                value={form.name_first}
                                hasError={!!fieldErrors.name_first}
                                onChange={(e) => setForm({ ...form, name_first: e.target.value })}
                                required
                            />
                        </AdminField>
                        <AdminField
                            label={t('admin.users.last_name', 'Last Name')}
                            htmlFor={'u_last'}
                            required
                            error={fieldErrors.name_last}
                        >
                            <AdminInput
                                id={'u_last'}
                                value={form.name_last}
                                hasError={!!fieldErrors.name_last}
                                onChange={(e) => setForm({ ...form, name_last: e.target.value })}
                                required
                            />
                        </AdminField>
                        <AdminField
                            label={t('common.language', 'Language')}
                            htmlFor={'u_lang'}
                            error={fieldErrors.language}
                        >
                            <AdminSelect
                                id={'u_lang'}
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
                            htmlFor={'u_pass'}
                            error={fieldErrors.password}
                        >
                            <AdminInput
                                id={'u_pass'}
                                dir={'ltr'}
                                type={'password'}
                                value={form.password ?? ''}
                                hasError={!!fieldErrors.password}
                                onChange={(e) => setForm({ ...form, password: e.target.value })}
                            />
                        </AdminField>
                        <div className={'md:col-span-2 pt-2 border-t border-[#1f1f1f]'}>
                            <AdminCheckbox
                                id={'u_admin'}
                                checked={!!form.root_admin}
                                onChange={(checked) => setForm({ ...form, root_admin: checked })}
                                label={t('admin.users.root_admin', 'Administrator')}
                            />
                        </div>
                    </div>
                </form>
            </AdminModal>
        </div>
    );
};
