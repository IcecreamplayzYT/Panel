import React, { useCallback, useEffect, useState } from 'react';
import { Link, useHistory, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import http from '@/api/http';
import { AdminEgg, AdminEggVariable } from '@/api/admin/types';
import {
    AdminAccordion,
    AdminAlert,
    AdminButton,
    AdminCheckbox,
    AdminConfirmModal,
    AdminField,
    AdminInput,
    AdminLinkButton,
    AdminPageHeader,
    AdminPanel,
    AdminSelect,
    AdminTextarea,
    extractApiErrors,
    useDocumentTitle,
} from '@/components/admin/AdminElements';
import { PageTransition, TabTransition } from '@/components/elements/motion';

type EggTab = 'configuration' | 'variables' | 'scripts';

function resolveTab(pathname: string, id: string, search: string): EggTab {
    const base = `/admin/nests/egg/${id}`;
    if (pathname.startsWith(`${base}/variables`)) return 'variables';
    if (pathname.startsWith(`${base}/scripts`)) return 'scripts';
    const qTab = new URLSearchParams(search).get('tab');
    if (qTab === 'variables' || qTab === 'scripts') return qTab;
    return 'configuration';
}

interface EggShowPayload {
    data: AdminEgg;
    images: string[];
    copy_from_options: AdminEgg[];
    rely_on_script: AdminEgg[];
}

export const EggView: React.FC = () => {
    const { t } = useTranslation('ui');
    const { id } = useParams<{ id: string }>();
    const location = useLocation();
    const history = useHistory();
    const activeTab = resolveTab(location.pathname, id, location.search);

    const [payload, setPayload] = useState<EggShowPayload | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const egg = payload?.data || null;
    useDocumentTitle(egg ? egg.name : `Egg #${id}`);

    const fetchEgg = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await http.get<EggShowPayload>(`/admin/api/eggs/${id}`);
            setPayload(data);
        } catch (err) {
            setError(extractApiErrors(err).message);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchEgg();
    }, [fetchEgg]);

    const base = `/admin/nests/egg/${id}`;

    return (
        <PageTransition transitionKey={id}>
            <AdminPageHeader
                title={egg ? egg.name : `${t('admin.nests.egg_name', 'Egg')} #${id}`}
                description={egg ? `${egg.nest?.name || 'Nest'} · ${egg.uuid}` : undefined}
                breadcrumbs={[
                    { label: t('nav.administration', 'Administration'), to: '/admin' },
                    { label: t('admin.nests.title', 'Nests'), to: '/admin/nests' },
                    ...(egg?.nest ? [{ label: egg.nest.name, to: `/admin/nests/view/${egg.nest.id}` }] : []),
                    { label: egg ? egg.name : `#${id}` },
                ]}
                actions={
                    <div className={'flex items-center gap-2'}>
                        {egg && (
                            <a
                                href={`/admin/nests/egg/${egg.id}/export`}
                                className={
                                    'inline-flex items-center justify-center h-8 px-3 text-sm rounded-md bg-[#0a0a0a] text-[#ededed] border border-[#1f1f1f] hover:border-[#333333] hover:bg-[#111111]'
                                }
                            >
                                {t('admin.nests.export_egg', 'Export JSON')}
                            </a>
                        )}
                        {egg && (
                            <AdminLinkButton to={`/admin/nests/view/${egg.nest_id}`} variant={'secondary'} size={'sm'}>
                                {t('common.back', 'Back to Nest')}
                            </AdminLinkButton>
                        )}
                    </div>
                }
                tabs={[
                    {
                        label: t('admin.nests.tab_config', 'Configuration'),
                        to: base,
                        active: activeTab === 'configuration',
                    },
                    {
                        label: t('admin.nests.tab_variables', 'Variables'),
                        to: `${base}/variables`,
                        active: activeTab === 'variables',
                    },
                    {
                        label: t('admin.nests.tab_scripts', 'Install Script'),
                        to: `${base}/scripts`,
                        active: activeTab === 'scripts',
                    },
                ]}
            />

            {error && <AdminAlert type={'error'} message={error} className={'mb-6'} />}

            {loading && !payload ? (
                <AdminPanel>
                    <div className={'py-8 text-center text-sm text-[#888888]'}>Loading egg...</div>
                </AdminPanel>
            ) : payload && egg ? (
                <TabTransition
                    transitionKey={activeTab}
                    index={['configuration', 'variables', 'scripts'].indexOf(activeTab)}
                >
                    {activeTab === 'configuration' && (
                        <EggConfigTab
                            egg={egg}
                            initialImages={payload.images}
                            copyFromOptions={payload.copy_from_options || []}
                            onRefresh={fetchEgg}
                            onDeleted={() => history.push(`/admin/nests/view/${egg.nest_id}`)}
                        />
                    )}
                    {activeTab === 'variables' && <EggVariablesTab egg={egg} onRefresh={fetchEgg} />}
                    {activeTab === 'scripts' && (
                        <EggScriptsTab
                            egg={egg}
                            copyFromOptions={payload.copy_from_options || []}
                            relyOnScript={payload.rely_on_script || []}
                            onRefresh={fetchEgg}
                        />
                    )}
                </TabTransition>
            ) : null}
        </PageTransition>
    );
};

const EggConfigTab: React.FC<{
    egg: AdminEgg;
    initialImages: string[];
    copyFromOptions: AdminEgg[];
    onRefresh: () => void;
    onDeleted: () => void;
}> = ({ egg, initialImages, copyFromOptions, onRefresh, onDeleted }) => {
    const [name, setName] = useState(egg.name);
    const [description, setDescription] = useState(egg.description || '');
    const [dockerImages, setDockerImages] = useState(initialImages.join('\n'));
    const [forceOutgoingIp, setForceOutgoingIp] = useState(egg.force_outgoing_ip);
    const [startup, setStartup] = useState(egg.startup);
    const [fileDenylist, setFileDenylist] = useState((egg.file_denylist || []).join('\n'));
    const [configFrom, setConfigFrom] = useState(egg.config_from ? String(egg.config_from) : '');
    const [configStop, setConfigStop] = useState(egg.config_stop || '');
    const [configStartup, setConfigStartup] = useState(egg.config_startup || '{}');
    const [configLogs, setConfigLogs] = useState(egg.config_logs || '{}');
    const [configFiles, setConfigFiles] = useState(egg.config_files || '{}');

    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setNotice(null);
        setFieldErrors({});

        try {
            await http.patch(`/admin/api/eggs/${egg.id}`, {
                name,
                description: description.trim() || null,
                docker_images: dockerImages,
                force_outgoing_ip: forceOutgoingIp,
                startup,
                file_denylist: fileDenylist
                    .split(/[\r\n,]+/)
                    .map((s) => s.trim())
                    .filter(Boolean),
                config_from: configFrom ? Number(configFrom) : null,
                config_stop: configStop,
                config_startup: configStartup,
                config_logs: configLogs,
                config_files: configFiles,
            });
            setNotice({ type: 'success', message: 'Egg configuration updated.' });
            onRefresh();
        } catch (err) {
            const parsed = extractApiErrors(err);
            setNotice({ type: 'error', message: parsed.message });
            setFieldErrors(parsed.fields);
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await http.delete(`/admin/api/eggs/${egg.id}`);
            onDeleted();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
            setConfirmDelete(false);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className={'space-y-6'}>
            {notice && <AdminAlert type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

            <form onSubmit={handleSave} className={'space-y-6'}>
                <div className={'grid grid-cols-1 lg:grid-cols-2 gap-6'}>
                    <AdminPanel title={'Egg Details'}>
                        <div className={'space-y-4'}>
                            <AdminField label={'Name'} htmlFor={'eg-name'} required error={fieldErrors.name}>
                                <AdminInput
                                    id={'eg-name'}
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </AdminField>
                            <AdminField label={'Description'} htmlFor={'eg-desc'}>
                                <AdminTextarea
                                    id={'eg-desc'}
                                    rows={3}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </AdminField>
                            <AdminField
                                label={'Docker Images'}
                                htmlFor={'eg-images'}
                                required
                                description={'One per line: Display Name|image:tag'}
                                error={fieldErrors.docker_images}
                            >
                                <AdminTextarea
                                    id={'eg-images'}
                                    rows={4}
                                    value={dockerImages}
                                    onChange={(e) => setDockerImages(e.target.value)}
                                    className={'font-mono'}
                                    required
                                />
                            </AdminField>
                            <AdminField
                                label={'Startup Command'}
                                htmlFor={'eg-startup'}
                                required
                                error={fieldErrors.startup}
                            >
                                <AdminInput
                                    id={'eg-startup'}
                                    value={startup}
                                    onChange={(e) => setStartup(e.target.value)}
                                    className={'font-mono'}
                                    required
                                />
                            </AdminField>
                            <AdminField label={'File Denylist'} htmlFor={'eg-deny'} description={'One path per line.'}>
                                <AdminTextarea
                                    id={'eg-deny'}
                                    rows={2}
                                    value={fileDenylist}
                                    onChange={(e) => setFileDenylist(e.target.value)}
                                    className={'font-mono text-xs'}
                                />
                            </AdminField>
                            <AdminCheckbox
                                id={'eg-fip'}
                                checked={forceOutgoingIp}
                                onChange={setForceOutgoingIp}
                                label={'Force Outgoing IP'}
                            />
                        </div>
                    </AdminPanel>

                    <AdminPanel title={'Process Management'}>
                        <div className={'space-y-4'}>
                            <AdminField label={'Copy Settings From'} htmlFor={'eg-cfrom'}>
                                <AdminSelect
                                    id={'eg-cfrom'}
                                    value={configFrom}
                                    onChange={(e) => setConfigFrom(e.target.value)}
                                >
                                    <option value={''}>None</option>
                                    {copyFromOptions.map((opt) => (
                                        <option key={opt.id} value={String(opt.id)}>
                                            {opt.name}
                                        </option>
                                    ))}
                                </AdminSelect>
                            </AdminField>
                            <AdminField label={'Stop Command'} htmlFor={'eg-stop'} error={fieldErrors.config_stop}>
                                <AdminInput
                                    id={'eg-stop'}
                                    value={configStop}
                                    onChange={(e) => setConfigStop(e.target.value)}
                                    className={'font-mono'}
                                />
                            </AdminField>
                            <AdminField
                                label={'Start Configuration (JSON)'}
                                htmlFor={'eg-cstart'}
                                error={fieldErrors.config_startup}
                            >
                                <AdminTextarea
                                    id={'eg-cstart'}
                                    rows={3}
                                    value={configStartup}
                                    onChange={(e) => setConfigStartup(e.target.value)}
                                    className={'font-mono text-xs'}
                                />
                            </AdminField>
                            <AdminField
                                label={'Log Configuration (JSON)'}
                                htmlFor={'eg-clogs'}
                                error={fieldErrors.config_logs}
                            >
                                <AdminTextarea
                                    id={'eg-clogs'}
                                    rows={3}
                                    value={configLogs}
                                    onChange={(e) => setConfigLogs(e.target.value)}
                                    className={'font-mono text-xs'}
                                />
                            </AdminField>
                            <AdminField
                                label={'Configuration Files (JSON)'}
                                htmlFor={'eg-cfiles'}
                                error={fieldErrors.config_files}
                            >
                                <AdminTextarea
                                    id={'eg-cfiles'}
                                    rows={4}
                                    value={configFiles}
                                    onChange={(e) => setConfigFiles(e.target.value)}
                                    className={'font-mono text-xs'}
                                />
                            </AdminField>
                        </div>
                    </AdminPanel>
                </div>

                <div className={'flex items-center justify-between gap-4'}>
                    <AdminButton variant={'danger'} size={'sm'} onClick={() => setConfirmDelete(true)}>
                        Delete Egg
                    </AdminButton>
                    <AdminButton type={'submit'} variant={'primary'} size={'sm'} loading={saving}>
                        Save Changes
                    </AdminButton>
                </div>
            </form>

            <AdminConfirmModal
                open={confirmDelete}
                title={`Delete Egg "${egg.name}"`}
                description={'Permanently delete this egg? No servers may be using this egg.'}
                confirmLabel={'Delete Egg'}
                loading={deleting}
                onClose={() => setConfirmDelete(false)}
                onConfirm={handleDelete}
            />
        </div>
    );
};

const EggVariablesTab: React.FC<{ egg: AdminEgg; onRefresh: () => void }> = ({ egg, onRefresh }) => {
    const [openVarId, setOpenVarId] = useState<number | null>(null);
    const [newName, setNewName] = useState('');
    const [newDesc, setNewDesc] = useState('');
    const [newEnv, setNewEnv] = useState('');
    const [newDefault, setNewDefault] = useState('');
    const [newRules, setNewRules] = useState('required|string|max:20');
    const [newViewable, setNewViewable] = useState(true);
    const [newEditable, setNewEditable] = useState(true);
    const [creating, setCreating] = useState(false);

    const [deleteVarId, setDeleteVarId] = useState<number | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);
        setNotice(null);
        const options: string[] = [];
        if (newViewable) options.push('user_viewable');
        if (newEditable) options.push('user_editable');

        try {
            await http.post(`/admin/api/eggs/${egg.id}/variables`, {
                name: newName,
                description: newDesc,
                env_variable: newEnv,
                default_value: newDefault,
                rules: newRules,
                options,
            });
            setNewName('');
            setNewDesc('');
            setNewEnv('');
            setNewDefault('');
            setNotice({ type: 'success', message: 'Variable created.' });
            onRefresh();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
        } finally {
            setCreating(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteVarId) return;
        setDeleting(true);
        try {
            await http.delete(`/admin/api/eggs/${egg.id}/variables/${deleteVarId}`);
            setDeleteVarId(null);
            setNotice({ type: 'success', message: 'Variable deleted.' });
            onRefresh();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
            setDeleteVarId(null);
        } finally {
            setDeleting(false);
        }
    };

    const variables = egg.variables || [];

    return (
        <div className={'space-y-6'}>
            {notice && <AdminAlert type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

            <div className={'grid grid-cols-1 lg:grid-cols-3 gap-6'}>
                <AdminPanel title={'Create Variable'}>
                    <form onSubmit={handleCreate} className={'space-y-4'}>
                        <AdminField label={'Name'} htmlFor={'nv-var-name'} required>
                            <AdminInput
                                id={'nv-var-name'}
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                required
                            />
                        </AdminField>
                        <AdminField label={'Environment Variable'} htmlFor={'nv-var-env'} required>
                            <AdminInput
                                id={'nv-var-env'}
                                value={newEnv}
                                onChange={(e) => setNewEnv(e.target.value.toUpperCase())}
                                placeholder={'SERVER_PORT'}
                                className={'font-mono'}
                                required
                            />
                        </AdminField>
                        <AdminField label={'Default Value'} htmlFor={'nv-var-def'}>
                            <AdminInput
                                id={'nv-var-def'}
                                value={newDefault}
                                onChange={(e) => setNewDefault(e.target.value)}
                            />
                        </AdminField>
                        <AdminField label={'Input Rules'} htmlFor={'nv-var-rules'} required>
                            <AdminInput
                                id={'nv-var-rules'}
                                value={newRules}
                                onChange={(e) => setNewRules(e.target.value)}
                                className={'font-mono text-xs'}
                                required
                            />
                        </AdminField>
                        <AdminField label={'Description'} htmlFor={'nv-var-desc'}>
                            <AdminTextarea
                                id={'nv-var-desc'}
                                rows={2}
                                value={newDesc}
                                onChange={(e) => setNewDesc(e.target.value)}
                            />
                        </AdminField>
                        <div className={'space-y-2'}>
                            <AdminCheckbox
                                id={'nv-var-view'}
                                checked={newViewable}
                                onChange={setNewViewable}
                                label={'Users Can View'}
                            />
                            <AdminCheckbox
                                id={'nv-var-edit'}
                                checked={newEditable}
                                onChange={setNewEditable}
                                label={'Users Can Edit'}
                            />
                        </div>
                        <AdminButton
                            type={'submit'}
                            variant={'primary'}
                            size={'sm'}
                            loading={creating}
                            className={'w-full'}
                        >
                            Add Variable
                        </AdminButton>
                    </form>
                </AdminPanel>

                <AdminPanel title={'Egg Variables'} className={'lg:col-span-2'} noPadding>
                    {variables.length === 0 ? (
                        <div className={'py-8 px-5 text-center text-sm text-[#888888]'}>
                            No variables defined for this egg.
                        </div>
                    ) : (
                        variables.map((variable) => (
                            <AdminAccordion
                                key={variable.id}
                                title={variable.name}
                                subtitle={`${variable.env_variable} · ${variable.rules}`}
                                open={openVarId === variable.id}
                                onToggle={() => setOpenVarId((prev) => (prev === variable.id ? null : variable.id))}
                            >
                                <EggVariableEditor
                                    eggId={egg.id}
                                    variable={variable}
                                    onSaved={() => {
                                        setNotice({ type: 'success', message: `Saved ${variable.env_variable}.` });
                                        onRefresh();
                                    }}
                                    onError={(msg) => setNotice({ type: 'error', message: msg })}
                                    onRequestDelete={() => setDeleteVarId(variable.id)}
                                />
                            </AdminAccordion>
                        ))
                    )}
                </AdminPanel>
            </div>

            <AdminConfirmModal
                open={Boolean(deleteVarId)}
                title={'Delete Variable'}
                description={'Permanently remove this variable from the egg and all servers using it?'}
                confirmLabel={'Delete'}
                loading={deleting}
                onClose={() => setDeleteVarId(null)}
                onConfirm={handleDelete}
            />
        </div>
    );
};

const EggVariableEditor: React.FC<{
    eggId: number;
    variable: AdminEggVariable;
    onSaved: () => void;
    onError: (msg: string) => void;
    onRequestDelete: () => void;
}> = ({ eggId, variable, onSaved, onError, onRequestDelete }) => {
    const [name, setName] = useState(variable.name);
    const [description, setDescription] = useState(variable.description || '');
    const [envVariable, setEnvVariable] = useState(variable.env_variable);
    const [defaultValue, setDefaultValue] = useState(variable.default_value || '');
    const [rules, setRules] = useState(variable.rules);
    const [viewable, setViewable] = useState(variable.user_viewable);
    const [editable, setEditable] = useState(variable.user_editable);
    const [saving, setSaving] = useState(false);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        const options: string[] = [];
        if (viewable) options.push('user_viewable');
        if (editable) options.push('user_editable');

        try {
            await http.patch(`/admin/api/eggs/${eggId}/variables/${variable.id}`, {
                name,
                description,
                env_variable: envVariable,
                default_value: defaultValue,
                rules,
                options,
            });
            onSaved();
        } catch (err) {
            onError(extractApiErrors(err).message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSave} className={'space-y-4 pt-3'}>
            <div className={'grid grid-cols-1 sm:grid-cols-2 gap-4'}>
                <AdminField label={'Name'} required>
                    <AdminInput value={name} onChange={(e) => setName(e.target.value)} required />
                </AdminField>
                <AdminField label={'Environment Variable'} required>
                    <AdminInput
                        value={envVariable}
                        onChange={(e) => setEnvVariable(e.target.value.toUpperCase())}
                        className={'font-mono'}
                        required
                    />
                </AdminField>
                <AdminField label={'Default Value'}>
                    <AdminInput value={defaultValue} onChange={(e) => setDefaultValue(e.target.value)} />
                </AdminField>
                <AdminField label={'Input Rules'} required>
                    <AdminInput
                        value={rules}
                        onChange={(e) => setRules(e.target.value)}
                        className={'font-mono text-xs'}
                        required
                    />
                </AdminField>
            </div>
            <AdminField label={'Description'}>
                <AdminTextarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
            </AdminField>
            <div className={'flex flex-wrap items-center gap-6'}>
                <AdminCheckbox
                    id={`ev-v-${variable.id}`}
                    checked={viewable}
                    onChange={setViewable}
                    label={'Users Can View'}
                />
                <AdminCheckbox
                    id={`ev-e-${variable.id}`}
                    checked={editable}
                    onChange={setEditable}
                    label={'Users Can Edit'}
                />
            </div>
            <div className={'flex items-center justify-between pt-2'}>
                <AdminButton variant={'danger'} size={'sm'} onClick={onRequestDelete}>
                    Delete
                </AdminButton>
                <AdminButton type={'submit'} variant={'primary'} size={'sm'} loading={saving}>
                    Save Variable
                </AdminButton>
            </div>
        </form>
    );
};

const EggScriptsTab: React.FC<{
    egg: AdminEgg;
    copyFromOptions: AdminEgg[];
    relyOnScript: AdminEgg[];
    onRefresh: () => void;
}> = ({ egg, copyFromOptions, relyOnScript, onRefresh }) => {
    const [copyFrom, setCopyFrom] = useState(egg.copy_script_from ? String(egg.copy_script_from) : '');
    const [scriptContainer, setScriptContainer] = useState(egg.script_container || 'alpine:3.4');
    const [scriptEntry, setScriptEntry] = useState(egg.script_entry || 'ash');
    const [scriptInstall, setScriptInstall] = useState(egg.script_install || '');
    const [scriptPrivileged, setScriptPrivileged] = useState(Boolean(egg.script_is_privileged));
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setNotice(null);
        try {
            await http.patch(`/admin/api/eggs/${egg.id}/scripts`, {
                copy_script_from: copyFrom ? Number(copyFrom) : null,
                script_container: scriptContainer,
                script_entry: scriptEntry,
                script_install: scriptInstall,
                script_is_privileged: scriptPrivileged,
            });
            setNotice({ type: 'success', message: 'Install script updated.' });
            onRefresh();
        } catch (err) {
            setNotice({ type: 'error', message: extractApiErrors(err).message });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={'space-y-6'}>
            {notice && <AdminAlert type={notice.type} message={notice.message} onDismiss={() => setNotice(null)} />}

            {relyOnScript.length > 0 && (
                <AdminAlert
                    type={'info'}
                    message={`Eggs relying on this script: ${relyOnScript.map((r) => r.name).join(', ')}`}
                />
            )}

            <form onSubmit={handleSave}>
                <AdminPanel
                    title={'Install Script'}
                    footer={
                        <div className={'flex justify-end w-full'}>
                            <AdminButton type={'submit'} variant={'primary'} size={'sm'} loading={saving}>
                                Save Install Script
                            </AdminButton>
                        </div>
                    }
                >
                    <div className={'space-y-4'}>
                        <div className={'grid grid-cols-1 sm:grid-cols-3 gap-4'}>
                            <AdminField label={'Copy Script From'} htmlFor={'sc-copy'}>
                                <AdminSelect
                                    id={'sc-copy'}
                                    value={copyFrom}
                                    onChange={(e) => setCopyFrom(e.target.value)}
                                >
                                    <option value={''}>None</option>
                                    {copyFromOptions.map((opt) => (
                                        <option key={opt.id} value={String(opt.id)}>
                                            {opt.name}
                                        </option>
                                    ))}
                                </AdminSelect>
                            </AdminField>
                            <AdminField label={'Script Container'} htmlFor={'sc-container'}>
                                <AdminInput
                                    id={'sc-container'}
                                    value={scriptContainer}
                                    onChange={(e) => setScriptContainer(e.target.value)}
                                    className={'font-mono'}
                                />
                            </AdminField>
                            <AdminField label={'Script Entrypoint'} htmlFor={'sc-entry'}>
                                <AdminInput
                                    id={'sc-entry'}
                                    value={scriptEntry}
                                    onChange={(e) => setScriptEntry(e.target.value)}
                                    className={'font-mono'}
                                />
                            </AdminField>
                        </div>

                        <AdminCheckbox
                            id={'sc-priv'}
                            checked={scriptPrivileged}
                            onChange={setScriptPrivileged}
                            label={'Run Install Script as Privileged'}
                        />

                        <AdminField label={'Install Script'} htmlFor={'sc-body'}>
                            <AdminTextarea
                                id={'sc-body'}
                                rows={14}
                                value={scriptInstall}
                                onChange={(e) => setScriptInstall(e.target.value)}
                                className={'font-mono text-xs leading-relaxed'}
                                placeholder={'#!/bin/ash\n# Installation commands...'}
                            />
                        </AdminField>

                        {relyOnScript.length > 0 && (
                            <div className={'text-xs text-[#888888]'}>
                                Dependent eggs:{' '}
                                {relyOnScript.map((r, idx) => (
                                    <React.Fragment key={r.id}>
                                        {idx > 0 && ', '}
                                        <Link
                                            to={`/admin/nests/egg/${r.id}`}
                                            className={'text-[#ededed] hover:underline'}
                                        >
                                            {r.name}
                                        </Link>
                                    </React.Fragment>
                                ))}
                            </div>
                        )}
                    </div>
                </AdminPanel>
            </form>
        </div>
    );
};

export default EggView;
