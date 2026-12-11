import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AdminLocation, createLocation, getLocations } from '@/api/admin';
import {
    AdminAlert,
    AdminButton,
    AdminField,
    AdminInput,
    AdminModal,
    AdminPageHeader,
    AdminPanel,
    extractApiErrors,
    useDocumentTitle,
} from '@/components/admin/AdminElements';

export default () => {
    const { t } = useTranslation('ui');
    useDocumentTitle(t('admin.locations.title', 'Locations'));

    const [locations, setLocations] = useState<AdminLocation[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [showCreate, setShowCreate] = useState(false);
    const [shortCode, setShortCode] = useState('');
    const [longDesc, setLongDesc] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [createError, setCreateError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const load = () => {
        setLoading(true);
        getLocations()
            .then((data) => {
                setLocations(data);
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
            const created = await createLocation({
                short: shortCode,
                long: longDesc.trim() || null,
            });
            setLocations((prev) => [...prev, created]);
            setShortCode('');
            setLongDesc('');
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
                title={t('admin.locations.title', 'Locations')}
                description={t(
                    'admin.locations.subtitle',
                    'Organize nodes into geographic or logical deployment zones.'
                )}
                actions={
                    <AdminButton variant={'primary'} size={'sm'} onClick={() => setShowCreate(true)}>
                        {t('admin.locations.create_location', 'Create Location')}
                    </AdminButton>
                }
            />

            {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}

            <AdminModal
                open={showCreate}
                onClose={closeCreate}
                title={t('admin.locations.create_location', 'Create Location')}
                description={t(
                    'admin.locations.subtitle',
                    'Organize nodes into geographic or logical deployment zones.'
                )}
                size={'md'}
                footer={
                    <>
                        <AdminButton variant={'secondary'} size={'sm'} onClick={closeCreate}>
                            {t('common.cancel', 'Cancel')}
                        </AdminButton>
                        <AdminButton type={'submit'} form={'create-location-form'} size={'sm'} loading={creating}>
                            {t('common.create', 'Create')}
                        </AdminButton>
                    </>
                }
            >
                <form id={'create-location-form'} onSubmit={onCreate} className={'space-y-4'}>
                    {createError && (
                        <AdminAlert type={'error'} message={createError} onDismiss={() => setCreateError(null)} />
                    )}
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
                </form>
            </AdminModal>

            <AdminPanel title={t('admin.locations.title', 'Locations')} noPadding>
                {loading ? (
                    <div className={'p-6 text-sm text-[#888888]'}>{t('common.loading', 'Loading...')}</div>
                ) : locations.length === 0 ? (
                    <div className={'p-6 text-sm text-[#888888]'}>
                        {t('admin.locations.no_locations', 'No locations configured.')}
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
                                        {t('admin.locations.short_code', 'Short Code')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium'}>
                                        {t('admin.locations.long_name', 'Description')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium text-end whitespace-nowrap'}>
                                        {t('admin.locations.nodes_count', 'Nodes')}
                                    </th>
                                    <th className={'py-3 px-5 font-medium text-end whitespace-nowrap'}>
                                        {t('admin.locations.servers_count', 'Servers')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody className={'divide-y divide-[#1f1f1f] text-sm'}>
                                {locations.map((loc) => (
                                    <tr key={loc.id} className={'hover:bg-[#0f0f0f] transition-colors'}>
                                        <td
                                            className={
                                                'py-3 px-5 font-mono text-sm text-[#888888] tabular-nums whitespace-nowrap'
                                            }
                                        >
                                            <span dir={'ltr'} className={'inline-block'}>
                                                {loc.id}
                                            </span>
                                        </td>
                                        <td className={'py-3 px-5 whitespace-nowrap'}>
                                            <Link
                                                to={`/admin/locations/view/${loc.id}`}
                                                className={'font-medium text-[#ededed] hover:underline'}
                                            >
                                                <span dir={'ltr'} className={'inline-block'}>
                                                    {loc.short}
                                                </span>
                                            </Link>
                                        </td>
                                        <td
                                            className={
                                                'py-3 px-5 text-[#888888] max-w-[280px] lg:max-w-[360px] truncate'
                                            }
                                        >
                                            {loc.long || '—'}
                                        </td>
                                        <td
                                            className={
                                                'py-3 px-5 text-end tabular-nums text-[#ededed] whitespace-nowrap'
                                            }
                                        >
                                            {loc.nodes_count ?? 0}
                                        </td>
                                        <td
                                            className={
                                                'py-3 px-5 text-end tabular-nums text-[#ededed] whitespace-nowrap'
                                            }
                                        >
                                            {loc.servers_count ?? 0}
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
