import React, { useEffect, useState } from 'react';
import createServerDatabase from '@/api/server/databases/createServerDatabase';
import { ServerContext } from '@/state/server';
import { httpErrorToHuman } from '@/api/http';
import { AdminAlert, AdminButton, AdminField, AdminInput, AdminModal } from '@/components/admin/AdminElements';
import { useTranslation } from 'react-i18next';

export default () => {
    const { t } = useTranslation('ui');
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const appendDatabase = ServerContext.useStoreActions((actions) => actions.databases.appendDatabase);

    const [visible, setVisible] = useState(false);
    const [databaseName, setDatabaseName] = useState('');
    const [connectionsFrom, setConnectionsFrom] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [nameError, setNameError] = useState<string | undefined>();
    const [hostError, setHostError] = useState<string | undefined>();

    useEffect(() => {
        if (visible) {
            setDatabaseName('');
            setConnectionsFrom('');
            setError(null);
            setNameError(undefined);
            setHostError(undefined);
        }
    }, [visible]);

    const validate = (): boolean => {
        let ok = true;
        if (!databaseName.trim()) {
            setNameError('A database name must be provided.');
            ok = false;
        } else if (!/^[\w\-.]{3,48}$/.test(databaseName.trim())) {
            setNameError('Must be 3-48 alphanumeric, underscore, dash, or period characters.');
            ok = false;
        } else {
            setNameError(undefined);
        }

        if (connectionsFrom.trim() && !/^[\w\-/.%:]+$/.test(connectionsFrom.trim())) {
            setHostError('A valid host address must be provided.');
            ok = false;
        } else {
            setHostError(undefined);
        }

        return ok;
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        setSubmitting(true);
        setError(null);

        createServerDatabase(uuid, {
            databaseName: databaseName.trim(),
            connectionsFrom: connectionsFrom.trim() || '%',
        })
            .then((database) => {
                appendDatabase(database);
                setVisible(false);
            })
            .catch((err) => {
                setError(httpErrorToHuman(err));
            })
            .finally(() => {
                setSubmitting(false);
            });
    };

    return (
        <>
            <AdminModal
                open={visible}
                onClose={() => !submitting && setVisible(false)}
                title={t('server.databases.create_database', 'New Database')}
                size={'md'}
                footer={
                    <>
                        <AdminButton
                            variant={'secondary'}
                            size={'sm'}
                            disabled={submitting}
                            onClick={() => setVisible(false)}
                        >
                            {t('common.cancel', 'Cancel')}
                        </AdminButton>
                        <AdminButton
                            type={'submit'}
                            form={'create-server-db-form'}
                            variant={'primary'}
                            size={'sm'}
                            loading={submitting}
                        >
                            {t('server.databases.create_database', 'New Database')}
                        </AdminButton>
                    </>
                }
            >
                <form id={'create-server-db-form'} onSubmit={submit} className={'space-y-4'}>
                    {error && <AdminAlert type={'error'} message={error} onDismiss={() => setError(null)} />}
                    <AdminField
                        label={t('server.databases.database_name', 'Database Name')}
                        htmlFor={'database_name'}
                        error={nameError}
                        required
                    >
                        <AdminInput
                            id={'database_name'}
                            dir={'ltr'}
                            value={databaseName}
                            hasError={!!nameError}
                            onChange={(e) => setDatabaseName(e.target.value)}
                            autoFocus
                        />
                    </AdminField>
                    <AdminField
                        label={t('server.databases.connections_from', 'Connections From')}
                        htmlFor={'connections_from'}
                        error={hostError}
                    >
                        <AdminInput
                            id={'connections_from'}
                            dir={'ltr'}
                            value={connectionsFrom}
                            hasError={!!hostError}
                            onChange={(e) => setConnectionsFrom(e.target.value)}
                            placeholder={'%'}
                        />
                    </AdminField>
                </form>
            </AdminModal>
            <AdminButton variant={'primary'} size={'sm'} onClick={() => setVisible(true)}>
                {t('server.databases.create_database', 'New Database')}
            </AdminButton>
        </>
    );
};
