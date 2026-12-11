import React, { useCallback, useEffect, useState } from 'react';
import getFileContents from '@/api/server/files/getFileContents';
import { httpErrorToHuman } from '@/api/http';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import saveFileContents from '@/api/server/files/saveFileContents';
import FileManagerBreadcrumbs from '@/components/server/files/FileManagerBreadcrumbs';
import { useHistory, useLocation, useParams } from 'react-router';
import FileNameModal from '@/components/server/files/FileNameModal';
import Can from '@/components/elements/Can';
import FlashMessageRender from '@/components/FlashMessageRender';
import PageContentBlock from '@/components/elements/PageContentBlock';
import { ServerError } from '@/components/elements/ScreenBlock';
import modes from '@/modes';
import useFlash from '@/plugins/useFlash';
import { ServerContext } from '@/state/server';
import ErrorBoundary from '@/components/elements/ErrorBoundary';
import { encodePathSegments, hashToPath } from '@/helpers';
import { dirname } from 'pathe';
import MonacoEditor from '@/components/elements/MonacoEditor';
import { AdminAlert, AdminButton, AdminSelect } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

const getNewFileDraftKey = (uuid: string, directory: string) => `pterodactyl:new-file:${uuid}:${directory}`;

export default () => {
    const { t } = useTranslation('ui');
    const [error, setError] = useState('');
    const { action } = useParams<{ action: 'new' | string }>();
    const [loading, setLoading] = useState(action === 'edit');
    const [content, setContent] = useState('');
    const [modalVisible, setModalVisible] = useState(false);
    const [mode, setMode] = useState('text/plain');
    const [manualMode, setManualMode] = useState(false);

    const history = useHistory();
    const { hash } = useLocation();

    const id = ServerContext.useStoreState((state) => state.server.data!.id);
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const setDirectory = ServerContext.useStoreActions((actions) => actions.files.setDirectory);
    const { addError, clearFlashes } = useFlash();

    const filePath = hashToPath(hash);
    const directory = action === 'new' ? filePath : dirname(filePath);
    const draftKey = action === 'new' ? getNewFileDraftKey(uuid, directory) : undefined;
    const saveDraft = useCallback(
        (value: string) => {
            if (!draftKey) return;

            if (value.length > 0) {
                sessionStorage.setItem(draftKey, value);
            } else {
                sessionStorage.removeItem(draftKey);
            }
        },
        [draftKey]
    );

    let fetchFileContent: null | (() => Promise<string>) = null;

    useEffect(() => {
        setDirectory(directory);
    }, [directory, setDirectory]);

    useEffect(() => {
        setManualMode(false);
        setMode('text/plain');
    }, [action, filePath]);

    useEffect(() => {
        if (!draftKey) return;
        setContent(sessionStorage.getItem(draftKey) || '');
    }, [draftKey]);

    useEffect(() => {
        if (action === 'new') return;

        setError('');
        setLoading(true);
        getFileContents(uuid, filePath)
            .then(setContent)
            .catch((error) => {
                console.error(error);
                setError(httpErrorToHuman(error));
            })
            .then(() => setLoading(false));
    }, [action, uuid, filePath]);

    const save = async (name?: string) => {
        if (!fetchFileContent) {
            return;
        }

        setLoading(true);
        clearFlashes('files:view');

        let redirecting = false;

        try {
            const content = await fetchFileContent();
            await saveFileContents(uuid, name || filePath, content);

            if (name) {
                if (draftKey) {
                    sessionStorage.removeItem(draftKey);
                }

                history.push(`/server/${id}/files/edit#/${encodePathSegments(name)}`);
                redirecting = true;
                return;
            }
        } catch (error) {
            console.error(error);
            addError({ message: httpErrorToHuman(error), key: 'files:view' });
        } finally {
            if (!redirecting) {
                setLoading(false);
            }
        }
    };

    if (error) {
        return <ServerError message={error} onBack={() => history.goBack()} />;
    }

    return (
        <PageContentBlock
            title={
                action === 'edit' ? t('server.files.edit_file', 'Edit File') : t('server.files.new_file', 'New File')
            }
        >
            <FlashMessageRender byKey={'files:view'} className={'mb-4'} />
            <ErrorBoundary>
                <div
                    className={
                        'mb-4 border-b border-[#1f1f1f] pb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'
                    }
                >
                    <FileManagerBreadcrumbs withinFileEditor isNewFile={action !== 'edit'} />
                    <div className={'flex items-center gap-2 shrink-0'}>
                        <div className={'w-44'}>
                            <AdminSelect
                                value={mode}
                                onChange={(e) => {
                                    setManualMode(true);
                                    setMode(e.target.value);
                                }}
                                aria-label={t('server.files.detect_language', 'Syntax')}
                            >
                                {modes.map((m) => (
                                    <option key={`${m.name}_${m.mime}`} value={m.mime}>
                                        {m.name}
                                    </option>
                                ))}
                            </AdminSelect>
                        </div>
                        {action === 'edit' ? (
                            <Can action={'file.update'}>
                                <AdminButton variant={'primary'} size={'sm'} onClick={() => save()}>
                                    {t('server.files.save_content', 'Save File')}
                                </AdminButton>
                            </Can>
                        ) : (
                            <Can action={'file.create'}>
                                <AdminButton variant={'primary'} size={'sm'} onClick={() => setModalVisible(true)}>
                                    {t('server.files.create_file', 'Create File')}
                                </AdminButton>
                            </Can>
                        )}
                    </div>
                </div>
            </ErrorBoundary>

            {hash.replace(/^#/, '').endsWith('.pteroignore') && (
                <AdminAlert
                    type={'info'}
                    className={'mb-4'}
                    message={
                        'You are editing a .pteroignore file. Listed paths are excluded from backups; use * for wildcards and ! to negate a prior rule.'
                    }
                />
            )}

            <FileNameModal
                visible={modalVisible}
                onDismissed={() => setModalVisible(false)}
                onFileNamed={(name) => {
                    setModalVisible(false);
                    save(name);
                }}
            />

            <div className={'relative rounded-xl border border-[#1f1f1f] overflow-hidden'} dir={'ltr'}>
                <SpinnerOverlay visible={loading} />
                <MonacoEditor
                    mode={mode}
                    manualMode={manualMode}
                    filename={action === 'edit' ? hash.replace(/^#/, '') : undefined}
                    onModeChanged={setMode}
                    initialContent={content}
                    fetchContent={(value) => {
                        fetchFileContent = value;
                    }}
                    onContentSaved={() => {
                        if (action !== 'edit') {
                            setModalVisible(true);
                        } else {
                            save();
                        }
                    }}
                    onContentChanged={action === 'new' ? saveDraft : undefined}
                />
            </div>
        </PageContentBlock>
    );
};
