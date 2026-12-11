import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { createUser, CreateUserPayload, getUsers } from '@/api/admin';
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
    extractApiErrors,
    useDocumentTitle,
} from '@/components/admin/AdminElements';

export default () => {
    useDocumentTitle('Create User');
    const history = useHistory();

    const [languages, setLanguages] = useState<Record<string, string>>({ en: 'English' });
    const [form, setForm] = useState<CreateUserPayload>({
        email: '',
        username: '',
        name_first: '',
        name_last: '',
        password: '',
        language: 'en',
        root_admin: false,
    });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        getUsers({ per_page: 1 })
            .then((res) => {
                if (res.languages && Object.keys(res.languages).length > 0) {
                    setLanguages(res.languages);
                }
            })
            .catch(() => undefined);
    }, []);

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setFieldErrors({});
        try {
            const payload: CreateUserPayload = {
                ...form,
                root_admin: form.root_admin ? 1 : 0,
            };
            if (!payload.password) delete payload.password;
            const user = await createUser(payload);
            history.push(`/admin/users/view/${user.id}`);
        } catch (err) {
            const parsed = extractApiErrors(err);
            setError(parsed.message);
            setFieldErrors(parsed.fields);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={'space-y-6'}>
            <AdminPageHeader
                title={'Create User'}
                breadcrumbs={[{ label: 'Users', to: '/admin/users' }, { label: 'Create' }]}
                actions={
                    <AdminLinkButton to={'/admin/users'} variant={'secondary'} size={'sm'}>
                        Cancel
                    </AdminLinkButton>
                }
            />

            {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}

            <form onSubmit={onSubmit} className={'space-y-6'}>
                <AdminPanel
                    title={'Account Identity'}
                    footer={
                        <>
                            <span className={'text-xs text-[#888888]'}>
                                Leave password blank to send a welcome setup email.
                            </span>
                            <AdminButton type={'submit'} loading={saving}>
                                Create User
                            </AdminButton>
                        </>
                    }
                >
                    <div className={'grid grid-cols-1 md:grid-cols-2 gap-5'}>
                        <AdminField label={'Email'} htmlFor={'email'} required error={fieldErrors.email}>
                            <AdminInput
                                id={'email'}
                                type={'email'}
                                value={form.email}
                                hasError={!!fieldErrors.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                                required
                            />
                        </AdminField>
                        <AdminField label={'Username'} htmlFor={'username'} required error={fieldErrors.username}>
                            <AdminInput
                                id={'username'}
                                value={form.username}
                                hasError={!!fieldErrors.username}
                                onChange={(e) => setForm({ ...form, username: e.target.value })}
                                required
                            />
                        </AdminField>
                        <AdminField label={'First Name'} htmlFor={'name_first'} required error={fieldErrors.name_first}>
                            <AdminInput
                                id={'name_first'}
                                value={form.name_first}
                                hasError={!!fieldErrors.name_first}
                                onChange={(e) => setForm({ ...form, name_first: e.target.value })}
                                required
                            />
                        </AdminField>
                        <AdminField label={'Last Name'} htmlFor={'name_last'} required error={fieldErrors.name_last}>
                            <AdminInput
                                id={'name_last'}
                                value={form.name_last}
                                hasError={!!fieldErrors.name_last}
                                onChange={(e) => setForm({ ...form, name_last: e.target.value })}
                                required
                            />
                        </AdminField>
                        <AdminField label={'Language'} htmlFor={'language'} error={fieldErrors.language}>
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
                            label={'Password'}
                            htmlFor={'password'}
                            error={fieldErrors.password}
                            description={'Optional. Minimum 8 characters if set.'}
                        >
                            <AdminInput
                                id={'password'}
                                type={'password'}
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
                                label={'Administrator'}
                                description={'Grants full administrative access to the panel.'}
                            />
                        </div>
                    </div>
                </AdminPanel>
            </form>
        </div>
    );
};
