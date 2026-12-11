import React, { useCallback, useEffect, useState } from 'react';
import { Link, useHistory, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import http from '@/api/http';
import { AdminNest } from '@/api/admin/types';
import {
    AdminAlert,
    AdminButton,
    AdminConfirmModal,
    AdminField,
    AdminInput,
    AdminLinkButton,
    AdminModal,
    AdminPageHeader,
    AdminPanel,
    AdminTextarea,
    extractApiErrors,
    useDocumentTitle,
} from '@/components/admin/AdminElements';
import { PageTransition } from '@/components/elements/motion';
import EggCreate from '@/components/admin/nests/EggCreate';

export const NestView: React.FC<{ initialCreateOpen?: boolean }> = ({ initialCreateOpen = false }) => {
    const { t } = useTranslation('ui');
    const { id } = useParams<{ id?: string }>();
    const history = useHistory();

    const [nest, setNest] = useState<AdminNest | null>(null);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(Boolean(id));
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [createEggOpen, setCreateEggOpen] = useState(initialCreateOpen);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    useDocumentTitle(nest ? nest.name : id ? `Nest #${id}` : 'Nests');

    const fetchNest = useCallback(async () => {
        if (!id) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const { data } = await http.get<{ data: AdminNest }>(`/admin/api/nests/${id}`);
            setNest(data.data);
            setName(data.data.name);
            setDescription(data.data.description || '');
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchNest();
    }, [fetchNest]);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setNotice(null);
        try {
            const { data } = await http.patch<{ data: AdminNest }>(`/admin/api/nests/${id}`, {
                name,
                description: description.trim() || null,
            });
            setNest((prev) => (prev ? { ...prev, ...data.data } : data.data));
            setNotice({ type: 'success', message: 'Nest updated.' });
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await http.delete(`/admin/api/nests/${id}`);
            history.push('/admin/nests');
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
            setConfirmDelete(false);
        } finally {
            setDeleting(false);
        }
    };

    const eggs = nest?.eggs || [];

    return (
        <PageTransition transitionKey={id}>
            <AdminPageHeader
                title={nest ? nest.name : `${t('admin.nests.nest_name', 'Nest')} #${id}`}
                description={
                    nest ? `UUID: ${nest.uuid} · ${t('admin.nests.author', 'Author')}: ${nest.author}` : undefined
                }
                breadcrumbs={[
                    { label: t('nav.administration', 'Administration'), to: '/admin' },
                    { label: t('admin.nests.title', 'Nests'), to: '/admin/nests' },
                    { label: nest ? nest.name : `#${id}` },
                ]}
                actions={
                    <div className={'flex items-center gap-2'}>
                        <AdminButton variant={'primary'} size={'sm'} onClick={() => setCreateEggOpen(true)}>
                            {t('admin.nests.create_egg', 'New Egg')}
                        </AdminButton>
                        <AdminLinkButton to={'/admin/nests'} variant={'secondary'} size={'sm'}>
                            {t('common.back', 'All Nests')}
                        </AdminLinkButton>
                    </div>
                }
            />

            {notice && (
                <AdminAlert
                    type={notice.type}
                    message={notice.message}
                    onDismiss={() => setNotice(null)}
                    className={'mb-6'}
                />
            )}

            {loading && !nest ? (
                <AdminPanel>
                    <div className={'py-8 text-center text-sm text-[#888888]'}>Loading nest...</div>
                </AdminPanel>
            ) : nest ? (
                <div className={'grid grid-cols-1 lg:grid-cols-3 gap-6'}>
                    <form onSubmit={handleSave}>
                        <AdminPanel
                            title={'Nest Configuration'}
                            footer={
                                <div className={'flex items-center justify-between w-full'}>
                                    <AdminButton
                                        variant={'danger'}
                                        size={'sm'}
                                        disabled={eggs.length > 0}
                                        onClick={() => setConfirmDelete(true)}
                                    >
                                        Delete
                                    </AdminButton>
                                    <AdminButton type={'submit'} variant={'primary'} size={'sm'} loading={saving}>
                                        Save
                                    </AdminButton>
                                </div>
                            }
                        >
                            <div className={'space-y-4'}>
                                <AdminField label={'Name'} htmlFor={'nv-name'} required>
                                    <AdminInput
                                        id={'nv-name'}
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                    />
                                </AdminField>
                                <AdminField label={'Description'} htmlFor={'nv-desc'}>
                                    <AdminTextarea
                                        id={'nv-desc'}
                                        rows={4}
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                    />
                                </AdminField>
                                <div
                                    className={
                                        'pt-2 border-t border-[#1f1f1f] text-sm text-[#888888] space-y-1 text-start'
                                    }
                                >
                                    <div>
                                        UUID:{' '}
                                        <span
                                            dir={'ltr'}
                                            className={
                                                'inline-block max-w-full truncate align-bottom font-mono text-[#ededed]'
                                            }
                                        >
                                            {nest.uuid}
                                        </span>
                                    </div>
                                    <div>
                                        Author:{' '}
                                        <span
                                            dir={'ltr'}
                                            className={'inline-block max-w-full truncate align-bottom text-[#ededed]'}
                                        >
                                            {nest.author}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </AdminPanel>
                    </form>

                    <AdminPanel title={'Nest Eggs'} className={'lg:col-span-2'} noPadding>
                        <div className={'overflow-x-auto'}>
                            <table className={'w-full text-start border-collapse'}>
                                <thead>
                                    <tr className={'border-b border-[#1f1f1f] text-sm font-medium text-[#888888]'}>
                                        <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>ID</th>
                                        <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>Name</th>
                                        <th className={'py-3 px-4 font-medium text-start'}>Description</th>
                                        <th className={'py-3 px-4 font-medium text-end whitespace-nowrap'}>Servers</th>
                                        <th className={'py-3 px-4 font-medium text-end whitespace-nowrap'}>Export</th>
                                    </tr>
                                </thead>
                                <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                    {eggs.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className={'py-8 px-4 text-center text-[#888888]'}>
                                                No eggs in this nest yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        eggs.map((egg) => (
                                            <tr key={egg.id} className={'hover:bg-[#111111] transition-colors'}>
                                                <td
                                                    className={
                                                        'py-3 px-4 font-mono text-sm text-[#888888] tabular-nums text-start whitespace-nowrap'
                                                    }
                                                >
                                                    <span dir={'ltr'} className={'inline-block'}>
                                                        #{egg.id}
                                                    </span>
                                                </td>
                                                <td className={'py-3 px-4 min-w-0 max-w-[200px]'}>
                                                    <Link
                                                        to={`/admin/nests/egg/${egg.id}`}
                                                        className={
                                                            'block truncate font-medium text-[#ededed] hover:underline'
                                                        }
                                                    >
                                                        {egg.name}
                                                    </Link>
                                                </td>
                                                <td
                                                    className={
                                                        'py-3 px-4 text-[#888888] max-w-[220px] lg:max-w-[300px] truncate'
                                                    }
                                                >
                                                    {egg.description || '—'}
                                                </td>
                                                <td className={'py-3 px-4 text-end tabular-nums text-[#ededed]'}>
                                                    {egg.servers_count ?? (egg as any).servers?.length ?? 0}
                                                </td>
                                                <td className={'py-3 px-4 text-end whitespace-nowrap'}>
                                                    <a
                                                        href={`/admin/nests/egg/${egg.id}/export`}
                                                        className={
                                                            'text-sm text-[#888888] hover:text-[#ededed] underline'
                                                        }
                                                    >
                                                        JSON
                                                    </a>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </AdminPanel>
                </div>
            ) : null}

            <AdminModal
                open={createEggOpen}
                onClose={() => {
                    setCreateEggOpen(false);
                    if (!id) {
                        history.push('/admin/nests');
                    }
                }}
                title={'Create Egg'}
                description={'Define a new service egg with Docker images, startup command, and process config.'}
                size={'xl'}
            >
                <EggCreate
                    isModal
                    initialNestId={id}
                    onCancel={() => {
                        setCreateEggOpen(false);
                        if (!id) {
                            history.push('/admin/nests');
                        }
                    }}
                    onSuccess={(egg) => {
                        setCreateEggOpen(false);
                        history.push(`/admin/nests/egg/${egg.id}`);
                    }}
                />
            </AdminModal>

            <AdminConfirmModal
                open={confirmDelete}
                title={`Delete Nest "${nest?.name}"`}
                description={'This permanently deletes the nest. All eggs must be removed first.'}
                confirmLabel={'Delete Nest'}
                loading={deleting}
                onClose={() => setConfirmDelete(false)}
                onConfirm={handleDelete}
            />
        </PageTransition>
    );
};

export default NestView;
