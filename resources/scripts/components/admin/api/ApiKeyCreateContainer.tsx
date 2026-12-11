import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { createAdminApiKey, getAdminApiKeys } from '@/api/admin';
import {
    AdminAlert,
    AdminButton,
    AdminField,
    AdminInput,
    AdminLinkButton,
    AdminPageHeader,
    AdminPanel,
    extractApiErrors,
    useDocumentTitle,
} from '@/components/admin/AdminElements';

const formatResourceLabel = (resource: string): string =>
    resource
        .split('_')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');

export default () => {
    useDocumentTitle('Create API Key');
    const history = useHistory();

    const [resources, setResources] = useState<string[]>([]);
    const [perms, setPerms] = useState<{ n: number; r: number; rw: number }>({ n: 0, r: 1, rw: 3 });
    const [memo, setMemo] = useState('');
    const [selected, setSelected] = useState<Record<string, number>>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        getAdminApiKeys()
            .then((res) => {
                setResources(res.resources || []);
                setPerms(res.permissions || { n: 0, r: 1, rw: 3 });
                const initial: Record<string, number> = {};
                (res.resources || []).forEach((r) => {
                    initial[r] = res.permissions?.n ?? 0;
                });
                setSelected(initial);
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    }, []);

    const setAllPermissions = (level: number) => {
        const next: Record<string, number> = {};
        resources.forEach((r) => {
            next[r] = level;
        });
        setSelected(next);
    };

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        setFieldErrors({});
        try {
            const payload: Record<string, string | number> = { memo };
            resources.forEach((r) => {
                payload[`r_${r}`] = selected[r] ?? perms.n;
            });
            const res = await createAdminApiKey(payload as { memo: string } & Record<string, string | number>);
            history.push('/admin/api', {
                secretToken: res.secret_token,
                identifier: res.data.identifier,
            });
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
                title={'Create API Key'}
                breadcrumbs={[{ label: 'Application API', to: '/admin/api' }, { label: 'Create' }]}
                actions={
                    <AdminLinkButton to={'/admin/api'} variant={'secondary'} size={'sm'}>
                        Cancel
                    </AdminLinkButton>
                }
            />

            {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}

            <form onSubmit={onSubmit} className={'space-y-6'}>
                <AdminPanel title={'Key Details'}>
                    <AdminField
                        label={'Description'}
                        htmlFor={'memo'}
                        required
                        error={fieldErrors.memo}
                        description={'A human-readable memo identifying what uses this key.'}
                    >
                        <AdminInput
                            id={'memo'}
                            value={memo}
                            hasError={!!fieldErrors.memo}
                            onChange={(e) => setMemo(e.target.value)}
                            placeholder={'e.g., Billing integration'}
                            required
                        />
                    </AdminField>
                </AdminPanel>

                <AdminPanel
                    title={'Resource Permissions'}
                    description={'Select read/write permissions for each Application API resource.'}
                    actions={
                        <div className={'flex items-center gap-1.5'}>
                            <AdminButton size={'sm'} variant={'secondary'} onClick={() => setAllPermissions(perms.n)}>
                                None
                            </AdminButton>
                            <AdminButton size={'sm'} variant={'secondary'} onClick={() => setAllPermissions(perms.r)}>
                                Read All
                            </AdminButton>
                            <AdminButton size={'sm'} variant={'secondary'} onClick={() => setAllPermissions(perms.rw)}>
                                Read & Write All
                            </AdminButton>
                        </div>
                    }
                    footer={
                        <>
                            <span className={'text-xs text-[#888888]'}>Secret token is shown once upon creation.</span>
                            <AdminButton type={'submit'} loading={saving} disabled={loading}>
                                Create Credentials
                            </AdminButton>
                        </>
                    }
                    noPadding
                >
                    {loading ? (
                        <div className={'p-6 text-sm text-[#888888]'}>Loading permissions...</div>
                    ) : (
                        <div className={'divide-y divide-[#1f1f1f]'}>
                            {resources.map((resource) => {
                                const current = selected[resource] ?? perms.n;
                                return (
                                    <div
                                        key={resource}
                                        className={
                                            'px-5 py-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'
                                        }
                                    >
                                        <div>
                                            <div className={'text-sm text-[#ededed]'}>
                                                {formatResourceLabel(resource)}
                                            </div>
                                            <div className={'text-xs font-mono text-[#666666]'}>r_{resource}</div>
                                        </div>
                                        <div
                                            className={
                                                'inline-flex border border-[#1f1f1f] rounded-md overflow-hidden divide-x divide-[#1f1f1f]'
                                            }
                                        >
                                            {[
                                                { label: 'None', val: perms.n },
                                                { label: 'Read', val: perms.r },
                                                { label: 'Read & Write', val: perms.rw },
                                            ].map((opt) => (
                                                <button
                                                    key={opt.label}
                                                    type={'button'}
                                                    onClick={() =>
                                                        setSelected((prev) => ({ ...prev, [resource]: opt.val }))
                                                    }
                                                    className={`px-3 py-1.5 text-xs transition-colors ${
                                                        current === opt.val
                                                            ? 'bg-[#ffffff] text-[#000000] font-medium'
                                                            : 'bg-[#000000] text-[#888888] hover:text-[#ededed]'
                                                    }`}
                                                >
                                                    {opt.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </AdminPanel>
            </form>
        </div>
    );
};
