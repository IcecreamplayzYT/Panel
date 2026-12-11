import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import http from '@/api/http';
import { AdminEgg, AdminNest } from '@/api/admin/types';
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
    AdminTabs,
    AdminTextarea,
    extractApiErrors,
    useDocumentTitle,
    useUrlQuery,
} from '@/components/admin/AdminElements';
import { PageTransition } from '@/components/elements/motion';

export interface EggCreateProps {
    isModal?: boolean;
    initialNestId?: string;
    onSuccess?: (egg: AdminEgg) => void;
    onCancel?: () => void;
}

export const EggCreate: React.FC<EggCreateProps> = ({ isModal = false, initialNestId, onSuccess, onCancel }) => {
    const { t } = useTranslation('ui');
    const history = useHistory();
    useDocumentTitle(isModal ? t('admin.nests.title', 'Nests') : t('admin.nests.create_egg', 'Create Egg'));
    const { getParam } = useUrlQuery();
    const preselectedNestId = initialNestId || getParam('nest_id');

    const [nests, setNests] = useState<AdminNest[]>([]);
    const [nestId, setNestId] = useState(preselectedNestId);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [dockerImages, setDockerImages] = useState('Python 3.12|python:3.12-slim');
    const [forceOutgoingIp, setForceOutgoingIp] = useState(false);
    const [startup, setStartup] = useState('');
    const [configFrom, setConfigFrom] = useState('');
    const [configStop, setConfigStop] = useState('^C');
    const [configStartup, setConfigStartup] = useState('{\n    "done": "Server marked as running"\n}');
    const [configLogs, setConfigLogs] = useState('{}');
    const [configFiles, setConfigFiles] = useState('{}');

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        http.get<{ data: AdminNest[] }>('/admin/api/nests', { params: { include_eggs: 1 } })
            .then((res) => {
                const list = res.data.data || [];
                setNests(list);
                if (!preselectedNestId && list.length > 0) {
                    setNestId(String(list[0].id));
                }
            })
            .catch((err) => setError(extractApiErrors(err).message));
    }, [preselectedNestId]);

    const selectedNest = nests.find((n) => String(n.id) === nestId);
    const copyOptions = selectedNest?.eggs || [];

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        setFieldErrors({});

        try {
            const { data } = await http.post<{ data: AdminEgg }>('/admin/api/eggs', {
                nest_id: Number(nestId),
                name,
                description: description.trim() || null,
                docker_images: dockerImages,
                force_outgoing_ip: forceOutgoingIp,
                startup,
                config_from: configFrom ? Number(configFrom) : null,
                config_stop: configStop,
                config_startup: configStartup,
                config_logs: configLogs,
                config_files: configFiles,
            });
            if (onSuccess) {
                onSuccess(data.data);
            } else {
                history.push(`/admin/nests/egg/${data.data.id}`);
            }
        } catch (err) {
            const parsed = extractApiErrors(err);
            setError(parsed.message);
            setFieldErrors(parsed.fields);
        } finally {
            setSubmitting(false);
        }
    };

    const configSection = (
        <div className={'space-y-4'}>
            <div className={'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
                <AdminField label={'Associated Nest'} htmlFor={'egg-nest'} required error={fieldErrors.nest_id}>
                    <AdminSelect
                        id={'egg-nest'}
                        value={nestId}
                        onChange={(e) => {
                            setNestId(e.target.value);
                            setConfigFrom('');
                        }}
                    >
                        {nests.map((n) => (
                            <option key={n.id} value={String(n.id)}>
                                {n.name}
                            </option>
                        ))}
                    </AdminSelect>
                </AdminField>

                <AdminField label={'Name'} htmlFor={'egg-name'} required error={fieldErrors.name}>
                    <AdminInput
                        id={'egg-name'}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        hasError={Boolean(fieldErrors.name)}
                    />
                </AdminField>
            </div>

            <AdminField label={'Description'} htmlFor={'egg-desc'} error={fieldErrors.description}>
                <AdminTextarea
                    id={'egg-desc'}
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
            </AdminField>

            <AdminField
                label={'Docker Images'}
                htmlFor={'egg-images'}
                required
                description={'One per line in Display Name|image:tag format.'}
                error={fieldErrors.docker_images}
            >
                <AdminTextarea
                    id={'egg-images'}
                    rows={3}
                    value={dockerImages}
                    onChange={(e) => setDockerImages(e.target.value)}
                    className={'font-mono'}
                    required
                />
            </AdminField>

            <AdminField label={'Startup Command'} htmlFor={'egg-startup'} required error={fieldErrors.startup}>
                <AdminInput
                    id={'egg-startup'}
                    value={startup}
                    onChange={(e) => setStartup(e.target.value)}
                    className={'font-mono'}
                    required
                />
            </AdminField>

            <AdminCheckbox
                id={'egg-force-ip'}
                checked={forceOutgoingIp}
                onChange={setForceOutgoingIp}
                label={'Force Outgoing IP'}
                description={'Forces outgoing network traffic to use the server primary allocation IP.'}
            />
        </div>
    );

    const processSection = (
        <div className={'space-y-4'}>
            <div className={'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
                <AdminField label={'Copy Settings From'} htmlFor={'egg-copy-from'}>
                    <AdminSelect
                        id={'egg-copy-from'}
                        value={configFrom}
                        onChange={(e) => setConfigFrom(e.target.value)}
                    >
                        <option value={''}>None (Configure Manually)</option>
                        {copyOptions.map((eg) => (
                            <option key={eg.id} value={String(eg.id)}>
                                {eg.name}
                            </option>
                        ))}
                    </AdminSelect>
                </AdminField>

                <AdminField label={'Stop Command'} htmlFor={'egg-stop'} error={fieldErrors.config_stop}>
                    <AdminInput
                        id={'egg-stop'}
                        value={configStop}
                        onChange={(e) => setConfigStop(e.target.value)}
                        className={'font-mono'}
                    />
                </AdminField>
            </div>

            <AdminField label={'Start Configuration (JSON)'} htmlFor={'egg-cstart'} error={fieldErrors.config_startup}>
                <AdminTextarea
                    id={'egg-cstart'}
                    rows={3}
                    value={configStartup}
                    onChange={(e) => setConfigStartup(e.target.value)}
                    className={'font-mono text-sm'}
                />
            </AdminField>

            <AdminField label={'Log Configuration (JSON)'} htmlFor={'egg-clogs'} error={fieldErrors.config_logs}>
                <AdminTextarea
                    id={'egg-clogs'}
                    rows={2}
                    value={configLogs}
                    onChange={(e) => setConfigLogs(e.target.value)}
                    className={'font-mono text-sm'}
                />
            </AdminField>

            <AdminField label={'Configuration Files (JSON)'} htmlFor={'egg-cfiles'} error={fieldErrors.config_files}>
                <AdminTextarea
                    id={'egg-cfiles'}
                    rows={2}
                    value={configFiles}
                    onChange={(e) => setConfigFiles(e.target.value)}
                    className={'font-mono text-sm'}
                />
            </AdminField>
        </div>
    );

    if (isModal) {
        return (
            <form onSubmit={handleSubmit} className={'space-y-5'}>
                {error && <AdminAlert type={'error'} message={error} />}

                <AdminTabs
                    tabs={[
                        { label: t('admin.nests.tab_config', 'Configuration'), content: configSection },
                        { label: t('admin.nodes.tab_configuration', 'Process Management'), content: processSection },
                    ]}
                />

                <div className={'flex items-center justify-end gap-3 pt-4 border-t border-white/10'}>
                    {onCancel && (
                        <AdminButton variant={'secondary'} size={'sm'} onClick={onCancel}>
                            {t('common.cancel', 'Cancel')}
                        </AdminButton>
                    )}
                    <AdminButton type={'submit'} variant={'primary'} size={'sm'} loading={submitting}>
                        {t('admin.nests.create_egg', 'Create Egg')}
                    </AdminButton>
                </div>
            </form>
        );
    }

    return (
        <PageTransition>
            <AdminPageHeader
                title={'Create Egg'}
                description={'Define a new service egg with Docker images, startup command, and process config.'}
                breadcrumbs={[
                    { label: 'Admin', to: '/admin' },
                    { label: 'Nests', to: '/admin/nests' },
                    { label: 'New Egg' },
                ]}
                actions={
                    <AdminLinkButton to={'/admin/nests'} variant={'secondary'} size={'sm'}>
                        Back to Nests
                    </AdminLinkButton>
                }
            />

            {error && <AdminAlert type={'error'} message={error} className={'mb-6'} />}

            <form onSubmit={handleSubmit} className={'space-y-6'}>
                <div className={'grid grid-cols-1 lg:grid-cols-2 gap-6'}>
                    <AdminPanel title={'Configuration'}>{configSection}</AdminPanel>
                    <AdminPanel
                        title={'Process Management'}
                        footer={
                            <div className={'flex items-center justify-end gap-3 w-full'}>
                                <AdminLinkButton to={'/admin/nests'} variant={'secondary'} size={'sm'}>
                                    Cancel
                                </AdminLinkButton>
                                <AdminButton type={'submit'} variant={'primary'} size={'sm'} loading={submitting}>
                                    Create Egg
                                </AdminButton>
                            </div>
                        }
                    >
                        {processSection}
                    </AdminPanel>
                </div>
            </form>
        </PageTransition>
    );
};

export default EggCreate;
