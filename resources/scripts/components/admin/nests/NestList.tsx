import React, { useCallback, useEffect, useState } from 'react';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import http from '@/api/http';
import { AdminEgg, AdminNest } from '@/api/admin/types';
import {
    AdminAlert,
    AdminButton,
    AdminField,
    AdminInput,
    AdminMenu,
    AdminModal,
    AdminPageHeader,
    AdminPanel,
    AdminSelect,
    extractApiErrors,
    useDocumentTitle,
} from '@/components/admin/AdminElements';
import { AnimatedCounter, PageTransition } from '@/components/elements/motion';
import NestCreate from '@/components/admin/nests/NestCreate';
import EggCreate from '@/components/admin/nests/EggCreate';

export const NestList: React.FC<{ initialCreateOpen?: boolean; initialEggCreateOpen?: boolean }> = ({
    initialCreateOpen = false,
    initialEggCreateOpen = false,
}) => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('admin.nests.title', 'Nests'));
    const history = useHistory();
    const location = useLocation();

    const [createNestOpen, setCreateNestOpen] = useState(initialCreateOpen || location.pathname === '/admin/nests/new');
    const [createEggOpen, setCreateEggOpen] = useState(
        initialEggCreateOpen || location.pathname === '/admin/nests/egg/new'
    );

    useEffect(() => {
        if (initialCreateOpen || location.pathname === '/admin/nests/new') {
            setCreateNestOpen(true);
        }
        if (initialEggCreateOpen || location.pathname === '/admin/nests/egg/new') {
            setCreateEggOpen(true);
        }
    }, [initialCreateOpen, initialEggCreateOpen, location.pathname]);

    const handleCloseNestCreate = () => {
        setCreateNestOpen(false);
        if (location.pathname === '/admin/nests/new') {
            history.push('/admin/nests');
        }
    };

    const handleCloseEggCreate = () => {
        setCreateEggOpen(false);
        if (location.pathname === '/admin/nests/egg/new') {
            history.push('/admin/nests');
        }
    };

    const [nests, setNests] = useState<AdminNest[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [showImport, setShowImport] = useState(false);
    const [importNestId, setImportNestId] = useState('');
    const [importFile, setImportFile] = useState<File | null>(null);
    const [importing, setImporting] = useState(false);
    const [importError, setImportError] = useState<string | null>(null);

    const fetchNests = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await http.get<{ data: AdminNest[] }>('/admin/api/nests', {
                params: { include_eggs: 1 },
            });
            const list = data.data || [];
            setNests(list);
            if (list.length > 0 && !importNestId) {
                setImportNestId(String(list[0].id));
            }
        } catch (err) {
            setError(extractApiErrors(err).message);
        } finally {
            setLoading(false);
        }
    }, [importNestId]);

    useEffect(() => {
        fetchNests();
    }, [fetchNests]);

    const handleImport = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!importFile || !importNestId) {
            setImportError('Select both a JSON egg file and a target nest.');
            return;
        }
        setImporting(true);
        setImportError(null);

        try {
            const formData = new FormData();
            formData.append('import_file', importFile);
            formData.append('import_to_nest', importNestId);

            const { data } = await http.post<{ data: AdminEgg }>('/admin/api/nests/import', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            history.push(`/admin/nests/egg/${data.data.id}`);
        } catch (err) {
            setImportError(extractApiErrors(err).message);
        } finally {
            setImporting(false);
        }
    };

    const totalEggs = nests.reduce((acc, n) => acc + (n.eggs_count ?? n.eggs?.length ?? 0), 0);
    const totalServers = nests.reduce((acc, n) => acc + (n.servers_count ?? 0), 0);

    return (
        <PageTransition>
            <AdminPageHeader
                title={t('admin.nests.title', 'Nests & Eggs')}
                description={t(
                    'admin.nests.subtitle',
                    'Manage service nests, eggs, variables, and installation scripts.'
                )}
                breadcrumbs={[
                    { label: t('nav.administration', 'Administration'), to: '/admin' },
                    { label: t('admin.nests.title', 'Nests') },
                ]}
                actions={
                    <div className={'flex items-center gap-2'}>
                        <AdminButton variant={'secondary'} size={'sm'} onClick={() => setShowImport((v) => !v)}>
                            {showImport ? t('common.close', 'Close') : t('admin.nests.import_egg', 'Import Egg')}
                        </AdminButton>
                        <AdminButton variant={'secondary'} size={'sm'} onClick={() => setCreateEggOpen(true)}>
                            {t('admin.nests.create_egg', 'New Egg')}
                        </AdminButton>
                        <AdminButton variant={'primary'} size={'sm'} onClick={() => setCreateNestOpen(true)}>
                            {t('admin.nests.create_nest', 'New Nest')}
                        </AdminButton>
                    </div>
                }
            />

            <div
                className={
                    'grid grid-cols-1 sm:grid-cols-3 border border-[#1f1f1f] rounded-md bg-[#0a0a0a] mb-6 divide-y sm:divide-y-0 sm:divide-x rtl:sm:divide-x-reverse divide-[#1f1f1f]'
                }
            >
                <div className={'px-5 py-4'}>
                    <div className={'text-sm text-[#888888]'}>{t('admin.nests.title', 'Nests')}</div>
                    <div className={'mt-1 text-2xl font-semibold text-[#ededed]'}>
                        <AnimatedCounter value={nests.length} />
                    </div>
                </div>
                <div className={'px-5 py-4'}>
                    <div className={'text-sm text-[#888888]'}>{t('admin.nests.eggs', 'Eggs')}</div>
                    <div className={'mt-1 text-2xl font-semibold text-[#ededed]'}>
                        <AnimatedCounter value={totalEggs} />
                    </div>
                </div>
                <div className={'px-5 py-4'}>
                    <div className={'text-sm text-[#888888]'}>{t('admin.servers.title', 'Servers')}</div>
                    <div className={'mt-1 text-2xl font-semibold text-[#ededed]'}>
                        <AnimatedCounter value={totalServers} />
                    </div>
                </div>
            </div>

            {showImport && (
                <AdminPanel
                    title={'Import Egg JSON'}
                    description={'Upload a Pterodactyl egg JSON file into an existing Nest.'}
                    className={'mb-6'}
                >
                    {importError && <AdminAlert type={'error'} message={importError} className={'mb-4'} />}
                    <form onSubmit={handleImport} className={'grid grid-cols-1 sm:grid-cols-3 gap-4 items-end'}>
                        <AdminField label={'Egg JSON File'} htmlFor={'egg-import-file'} required>
                            <AdminInput
                                id={'egg-import-file'}
                                type={'file'}
                                accept={'.json,application/json'}
                                onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                                required
                            />
                        </AdminField>
                        <AdminField label={'Target Nest'} htmlFor={'egg-import-nest'} required>
                            <AdminSelect
                                id={'egg-import-nest'}
                                value={importNestId}
                                onChange={(e) => setImportNestId(e.target.value)}
                            >
                                {nests.map((nest) => (
                                    <option key={nest.id} value={String(nest.id)}>
                                        {nest.name}
                                    </option>
                                ))}
                            </AdminSelect>
                        </AdminField>
                        <div>
                            <AdminButton
                                type={'submit'}
                                variant={'primary'}
                                size={'md'}
                                loading={importing}
                                className={'w-full'}
                            >
                                Import Egg
                            </AdminButton>
                        </div>
                    </form>
                </AdminPanel>
            )}

            {error && <AdminAlert type={'error'} message={error} className={'mb-6'} />}

            <AdminPanel noPadding>
                <div className={'overflow-x-auto'}>
                    <table className={'w-full text-start border-collapse'}>
                        <thead>
                            <tr className={'border-b border-[#1f1f1f] text-sm font-medium text-[#888888]'}>
                                <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>
                                    {t('common.id', 'ID')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-start whitespace-nowrap'}>
                                    {t('admin.nests.nest_name', 'Nest')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-start'}>
                                    {t('common.description', 'Description')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-end whitespace-nowrap'}>
                                    {t('admin.nests.eggs', 'Eggs')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-end whitespace-nowrap'}>
                                    {t('admin.servers.title', 'Servers')}
                                </th>
                                <th className={'py-3 px-4 font-medium text-end whitespace-nowrap'}>
                                    {t('common.actions', 'Actions')}
                                </th>
                            </tr>
                        </thead>
                        <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className={'py-10 px-4 text-center text-[#888888]'}>
                                        {t('common.loading', 'Loading...')}
                                    </td>
                                </tr>
                            ) : nests.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className={'py-10 px-4 text-center text-[#888888]'}>
                                        {t('admin.nests.no_nests', 'No nests found.')}
                                    </td>
                                </tr>
                            ) : (
                                nests.map((nest) => (
                                    <tr key={nest.id} className={'hover:bg-[#111111] transition-colors'}>
                                        <td
                                            className={
                                                'py-3 px-4 font-mono text-sm text-[#888888] tabular-nums text-start whitespace-nowrap'
                                            }
                                        >
                                            <span dir={'ltr'} className={'inline-block'}>
                                                #{nest.id}
                                            </span>
                                        </td>
                                        <td className={'py-3 px-4 min-w-0 max-w-[220px]'}>
                                            <Link
                                                to={`/admin/nests/view/${nest.id}`}
                                                className={'block truncate font-medium text-[#ededed] hover:underline'}
                                            >
                                                {nest.name}
                                            </Link>
                                            <div className={'text-sm text-[#888888] font-mono mt-0.5 text-start'}>
                                                <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                                                    {nest.author}
                                                </span>
                                            </div>
                                        </td>
                                        <td
                                            className={
                                                'py-3 px-4 text-[#888888] max-w-[240px] lg:max-w-[320px] truncate'
                                            }
                                        >
                                            {nest.description || '—'}
                                        </td>
                                        <td className={'py-3 px-4 text-end tabular-nums text-[#ededed]'}>
                                            {nest.eggs_count ?? nest.eggs?.length ?? 0}
                                        </td>
                                        <td className={'py-3 px-4 text-end tabular-nums text-[#ededed]'}>
                                            {nest.servers_count ?? 0}
                                        </td>
                                        <td className={'py-3 px-4 text-end whitespace-nowrap'}>
                                            <AdminMenu
                                                label={t('common.manage', 'Manage')}
                                                items={[
                                                    {
                                                        label: t('common.view', 'View Nest & Eggs'),
                                                        onClick: () => history.push(`/admin/nests/view/${nest.id}`),
                                                    },
                                                    {
                                                        label: t('admin.nests.create_egg', 'New Egg'),
                                                        onClick: () =>
                                                            history.push(`/admin/nests/egg/new?nest_id=${nest.id}`),
                                                    },
                                                ]}
                                            />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </AdminPanel>

            <AdminModal
                open={createNestOpen}
                onClose={handleCloseNestCreate}
                title={'Create Nest'}
                description={'Create a new nest to group related eggs and services.'}
                size={'lg'}
            >
                <NestCreate
                    isModal
                    onCancel={handleCloseNestCreate}
                    onSuccess={(nest) => {
                        setCreateNestOpen(false);
                        history.push(`/admin/nests/view/${nest.id}`);
                    }}
                />
            </AdminModal>

            <AdminModal
                open={createEggOpen}
                onClose={handleCloseEggCreate}
                title={'Create Egg'}
                description={'Define a new service egg with Docker images, startup command, and process config.'}
                size={'xl'}
            >
                <EggCreate
                    isModal
                    onCancel={handleCloseEggCreate}
                    onSuccess={(egg) => {
                        setCreateEggOpen(false);
                        history.push(`/admin/nests/egg/${egg.id}`);
                    }}
                />
            </AdminModal>
        </PageTransition>
    );
};

export default NestList;
