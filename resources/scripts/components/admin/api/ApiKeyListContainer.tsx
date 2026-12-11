import React, { useEffect, useState } from 'react';
import copy from 'copy-to-clipboard';
import { useHistory, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AdminApiKey, createAdminApiKey, deleteAdminApiKey, getAdminApiKeys } from '@/api/admin';
import {
    AdminAlert,
    AdminButton,
    AdminConfirmModal,
    AdminField,
    AdminInput,
    AdminModal,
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

export default ({ initialCreateOpen = false }: { initialCreateOpen?: boolean }) => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('admin.api_keys.title', 'Application API'));
    const history = useHistory();
    const location = useLocation<{ secretToken?: string; identifier?: string } | undefined>();

    const [keys, setKeys] = useState<AdminApiKey[]>([]);
    const [resources, setResources] = useState<string[]>([]);
    const [perms, setPerms] = useState<{ n: number; r: number; rw: number }>({ n: 0, r: 1, rw: 3 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [secretToken, setSecretToken] = useState<string | null>(location.state?.secretToken ?? null);
    const [copied, setCopied] = useState(false);
    const [revokeTarget, setRevokeTarget] = useState<AdminApiKey | null>(null);
    const [revoking, setRevoking] = useState(false);

    // Create modal state
    const [createOpen, setCreateOpen] = useState(initialCreateOpen);
    const [memo, setMemo] = useState('');
    const [selectedPerms, setSelectedPerms] = useState<Record<string, number>>({});
    const [saving, setSaving] = useState(false);
    const [createError, setCreateError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const loadKeys = () => {
        setLoading(true);
        getAdminApiKeys()
            .then((res) => {
                setKeys(res.data || []);
                setResources(res.resources || []);
                setPerms(res.permissions || { n: 0, r: 1, rw: 3 });
                const initial: Record<string, number> = {};
                (res.resources || []).forEach((r) => {
                    initial[r] = res.permissions?.n ?? 0;
                });
                setSelectedPerms(initial);
                setError(null);
            })
            .catch((err) => setError(extractApiErrors(err).message))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadKeys();
    }, []);

    useEffect(() => {
        setCreateOpen(initialCreateOpen);
    }, [initialCreateOpen]);

    const closeCreateModal = () => {
        setCreateOpen(false);
        setCreateError(null);
        setFieldErrors({});
        if (initialCreateOpen) {
            history.push('/admin/api');
        }
    };

    const setAllPermissions = (level: number) => {
        const next: Record<string, number> = {};
        resources.forEach((r) => {
            next[r] = level;
        });
        setSelectedPerms(next);
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setCreateError(null);
        setFieldErrors({});
        try {
            const payload: Record<string, string | number> = { memo };
            resources.forEach((r) => {
                payload[`r_${r}`] = selectedPerms[r] ?? perms.n;
            });
            const res = await createAdminApiKey(payload as { memo: string } & Record<string, string | number>);
            setKeys((prev) => [res.data, ...prev]);
            setSecretToken(res.secret_token);
            setMemo('');
            setAllPermissions(perms.n);
            closeCreateModal();
        } catch (err) {
            const parsed = extractApiErrors(err);
            setCreateError(parsed.message);
            setFieldErrors(parsed.fields);
        } finally {
            setSaving(false);
        }
    };

    const handleRevoke = async () => {
        if (!revokeTarget) return;
        setRevoking(true);
        try {
            await deleteAdminApiKey(revokeTarget.identifier);
            setKeys((prev) => prev.filter((k) => k.identifier !== revokeTarget.identifier));
            setRevokeTarget(null);
        } catch (err) {
            setError(extractApiErrors(err).message);
        } finally {
            setRevoking(false);
        }
    };

    return (
        <div className={'space-y-6'}>
            <AdminPageHeader
                title={t('admin.api_keys.title', 'Application API')}
                description={t('admin.api_keys.subtitle', 'Manage administrative API tokens and resource permissions.')}
                actions={
                    <AdminButton variant={'primary'} size={'sm'} onClick={() => setCreateOpen(true)}>
                        {t('admin.api_keys.create_key', 'Create New Key')}
                    </AdminButton>
                }
            />

            {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}

            {secretToken && (
                <AdminPanel
                    title={t('admin.api_keys.create_key', 'Create New Key')}
                    description={t(
                        'admin.api_keys.token_once_notice',
                        'Copy this token now. It will never be displayed again.'
                    )}
                    actions={
                        <AdminButton
                            variant={'secondary'}
                            size={'sm'}
                            onClick={() => {
                                copy(secretToken);
                                setCopied(true);
                                setTimeout(() => setCopied(false), 2000);
                            }}
                        >
                            {copied ? t('common.copied', 'Copied!') : t('common.copy', 'Copy')}
                        </AdminButton>
                    }
                >
                    <code
                        dir={'ltr'}
                        className={
                            'block w-full p-3 bg-[#000000] border border-[#1f1f1f] rounded text-sm font-mono text-[#ededed] break-all'
                        }
                    >
                        {secretToken}
                    </code>
                    <div className={'mt-3 flex justify-end'}>
                        <AdminButton variant={'ghost'} size={'sm'} onClick={() => setSecretToken(null)}>
                            {t('common.close', 'Close')}
                        </AdminButton>
                    </div>
                </AdminPanel>
            )}

            <AdminPanel title={t('admin.api_keys.title', 'Application API')} noPadding>
                {loading ? (
                    <div className={'p-6 text-sm text-[#888888]'}>{t('common.loading', 'Loading...')}</div>
                ) : keys.length === 0 ? (
                    <div className={'p-6 text-sm text-[#888888]'}>
                        {t('admin.api_keys.no_keys', 'No application API keys exist.')}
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
                                        {t('admin.api_keys.memo', 'Memo / Description')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium whitespace-nowrap'}>
                                        {t('common.user', 'User')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium whitespace-nowrap'}>
                                        {t('server.schedules.last_run', 'Last Run')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium whitespace-nowrap'}>
                                        {t('common.created_at', 'Created At')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium text-end whitespace-nowrap'}>
                                        {t('common.actions', 'Actions')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                {keys.map((key) => (
                                    <tr key={key.identifier} className={'hover:bg-[#0f0f0f] transition-colors'}>
                                        <td className={'py-3 px-5 font-mono text-sm text-[#ededed] whitespace-nowrap'}>
                                            <span dir={'ltr'} className={'inline-block'}>
                                                {key.identifier}
                                            </span>
                                        </td>
                                        <td className={'py-3 px-5 text-[#ededed] max-w-[260px] truncate'}>
                                            {key.memo || '—'}
                                        </td>
                                        <td className={'py-3 px-5 text-[#888888] whitespace-nowrap'}>
                                            <span dir={'ltr'} className={'inline-block'}>
                                                {key.user?.username || '—'}
                                            </span>
                                        </td>
                                        <td
                                            className={
                                                'py-3 px-5 text-sm text-[#888888] tabular-nums whitespace-nowrap'
                                            }
                                        >
                                            <span dir={'ltr'} className={'inline-block'}>
                                                {key.last_used_at
                                                    ? new Date(key.last_used_at).toLocaleString()
                                                    : t('common.none', 'None')}
                                            </span>
                                        </td>
                                        <td
                                            className={
                                                'py-3 px-5 text-sm text-[#888888] tabular-nums whitespace-nowrap'
                                            }
                                        >
                                            <span dir={'ltr'} className={'inline-block'}>
                                                {new Date(key.created_at).toLocaleDateString()}
                                            </span>
                                        </td>
                                        <td className={'py-3 px-5 text-end whitespace-nowrap'}>
                                            <AdminButton
                                                variant={'danger'}
                                                size={'sm'}
                                                onClick={() => setRevokeTarget(key)}
                                            >
                                                {t('admin.api_keys.revoke_key', 'Revoke Key')}
                                            </AdminButton>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </AdminPanel>

            <AdminModal
                open={createOpen}
                onClose={closeCreateModal}
                title={t('admin.api_keys.create_key', 'Create New Key')}
                description={t('admin.api_keys.subtitle', 'Manage administrative API tokens and resource permissions.')}
                size={'lg'}
                footer={
                    <>
                        <AdminButton variant={'secondary'} size={'sm'} onClick={closeCreateModal}>
                            {t('common.cancel', 'Cancel')}
                        </AdminButton>
                        <AdminButton type={'submit'} form={'create-api-key-form'} size={'sm'} loading={saving}>
                            {t('common.create', 'Create')}
                        </AdminButton>
                    </>
                }
            >
                <form id={'create-api-key-form'} onSubmit={handleCreate} className={'space-y-5'}>
                    {createError && (
                        <AdminAlert type={'error'} message={createError} onDismiss={() => setCreateError(null)} />
                    )}

                    <AdminField
                        label={t('admin.api_keys.memo', 'Memo / Description')}
                        htmlFor={'modal_memo'}
                        required
                        error={fieldErrors.memo}
                    >
                        <AdminInput
                            id={'modal_memo'}
                            value={memo}
                            hasError={!!fieldErrors.memo}
                            onChange={(e) => setMemo(e.target.value)}
                            required
                        />
                    </AdminField>

                    <div className={'space-y-3'}>
                        <div className={'flex items-center justify-between gap-2'}>
                            <span className={'text-sm font-medium text-[#ededed]'}>
                                {t('admin.api_keys.permissions', 'Permissions')}
                            </span>
                            <div className={'flex items-center gap-1.5'}>
                                <AdminButton
                                    size={'sm'}
                                    variant={'secondary'}
                                    onClick={() => setAllPermissions(perms.n)}
                                >
                                    {t('admin.api_keys.perm_none', 'None')}
                                </AdminButton>
                                <AdminButton
                                    size={'sm'}
                                    variant={'secondary'}
                                    onClick={() => setAllPermissions(perms.r)}
                                >
                                    {t('admin.api_keys.perm_read', 'Read')}
                                </AdminButton>
                                <AdminButton
                                    size={'sm'}
                                    variant={'secondary'}
                                    onClick={() => setAllPermissions(perms.rw)}
                                >
                                    {t('admin.api_keys.perm_rw', 'Read & Write')}
                                </AdminButton>
                            </div>
                        </div>

                        <div className={'border border-[#1f1f1f] rounded-lg divide-y divide-[#1f1f1f]'}>
                            {resources.map((resource) => {
                                const current = selectedPerms[resource] ?? perms.n;
                                return (
                                    <div
                                        key={resource}
                                        className={
                                            'px-4 py-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'
                                        }
                                    >
                                        <div>
                                            <div className={'text-sm text-[#ededed]'}>
                                                {formatResourceLabel(resource)}
                                            </div>
                                            <div className={'text-sm font-mono text-[#666666]'} dir={'ltr'}>
                                                r_{resource}
                                            </div>
                                        </div>
                                        <div
                                            className={
                                                'inline-flex border border-[#1f1f1f] rounded-lg overflow-hidden divide-x rtl:divide-x-reverse divide-[#1f1f1f]'
                                            }
                                        >
                                            {[
                                                { label: t('admin.api_keys.perm_none', 'None'), val: perms.n },
                                                { label: t('admin.api_keys.perm_read', 'Read'), val: perms.r },
                                                { label: t('admin.api_keys.perm_rw', 'Read & Write'), val: perms.rw },
                                            ].map((opt) => (
                                                <button
                                                    key={opt.val}
                                                    type={'button'}
                                                    onClick={() =>
                                                        setSelectedPerms((prev) => ({ ...prev, [resource]: opt.val }))
                                                    }
                                                    className={`px-3 py-1.5 text-sm transition-colors ${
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
                    </div>
                </form>
            </AdminModal>

            <AdminConfirmModal
                open={!!revokeTarget}
                title={t('admin.api_keys.revoke_key', 'Revoke Key')}
                description={`${t('common.confirm_action', 'Are you sure you want to proceed?')} (${
                    revokeTarget?.identifier ?? ''
                })`}
                confirmLabel={t('admin.api_keys.revoke_key', 'Revoke Key')}
                loading={revoking}
                onClose={() => setRevokeTarget(null)}
                onConfirm={handleRevoke}
            />
        </div>
    );
};
