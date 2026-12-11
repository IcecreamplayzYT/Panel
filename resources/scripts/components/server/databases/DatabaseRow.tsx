import React, { useEffect, useState } from 'react';
import { ServerContext } from '@/state/server';
import deleteServerDatabase from '@/api/server/databases/deleteServerDatabase';
import { httpErrorToHuman } from '@/api/http';
import RotatePasswordButton from '@/components/server/databases/RotatePasswordButton';
import Can from '@/components/elements/Can';
import { ServerDatabase } from '@/api/server/databases/getServerDatabases';
import CopyOnClick from '@/components/elements/CopyOnClick';
import { AdminAlert, AdminButton, AdminField, AdminInput, AdminModal } from '@/components/admin/AdminElements';
import FlashMessageRender from '@/components/FlashMessageRender';
import { useTranslation } from 'react-i18next';

interface Props {
    database: ServerDatabase;
    className?: string;
}

export default ({ database }: Props) => {
    const { t } = useTranslation('ui');
    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const [visible, setVisible] = useState(false);
    const [connectionVisible, setConnectionVisible] = useState(false);
    const [confirmName, setConfirmName] = useState('');
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

    const appendDatabase = ServerContext.useStoreActions((actions) => actions.databases.appendDatabase);
    const removeDatabase = ServerContext.useStoreActions((actions) => actions.databases.removeDatabase);

    const jdbcConnectionString = `jdbc:mysql://${database.username}${
        database.password ? `:${encodeURIComponent(database.password)}` : ''
    }@${database.connectionString}/${database.name}`;

    useEffect(() => {
        if (visible) {
            setConfirmName('');
            setDeleteError(null);
        }
    }, [visible]);

    const shortName = database.name.split('_', 2)[1];
    const isConfirmValid = confirmName === database.name || (!!shortName && confirmName === shortName);

    const submitDelete = (e: React.FormEvent) => {
        e.preventDefault();
        if (!isConfirmValid) return;
        setDeleting(true);
        setDeleteError(null);

        deleteServerDatabase(uuid, database.id)
            .then(() => {
                setVisible(false);
                setTimeout(() => removeDatabase(database.id), 150);
            })
            .catch((error) => {
                console.error(error);
                setDeleting(false);
                setDeleteError(httpErrorToHuman(error));
            });
    };

    return (
        <>
            <AdminModal
                open={visible}
                onClose={() => !deleting && setVisible(false)}
                title={t('server.databases.delete_database', 'Delete Database')}
                description={`${t('common.confirm_action', 'Are you sure you want to proceed?')} (${database.name})`}
                size={'md'}
                footer={
                    <>
                        <AdminButton
                            variant={'secondary'}
                            size={'sm'}
                            disabled={deleting}
                            onClick={() => setVisible(false)}
                        >
                            {t('common.cancel', 'Cancel')}
                        </AdminButton>
                        <AdminButton
                            type={'submit'}
                            form={`delete-db-form-${database.id}`}
                            variant={'danger'}
                            size={'sm'}
                            loading={deleting}
                            disabled={!isConfirmValid}
                        >
                            {t('server.databases.delete_database', 'Delete Database')}
                        </AdminButton>
                    </>
                }
            >
                <form id={`delete-db-form-${database.id}`} onSubmit={submitDelete} className={'space-y-4'}>
                    {deleteError && <AdminAlert type={'error'} message={deleteError} />}
                    <AdminField
                        label={t('server.databases.database_name', 'Database Name')}
                        htmlFor={`confirm_name_${database.id}`}
                        description={database.name}
                        required
                    >
                        <AdminInput
                            id={`confirm_name_${database.id}`}
                            dir={'ltr'}
                            value={confirmName}
                            onChange={(e) => setConfirmName(e.target.value)}
                            placeholder={database.name}
                            autoFocus
                        />
                    </AdminField>
                </form>
            </AdminModal>

            <AdminModal
                open={connectionVisible}
                onClose={() => setConnectionVisible(false)}
                title={t('common.details', 'Details')}
                size={'lg'}
                footer={
                    <>
                        <Can action={'database.update'}>
                            <RotatePasswordButton databaseId={database.id} onUpdate={appendDatabase} />
                        </Can>
                        <AdminButton variant={'secondary'} size={'sm'} onClick={() => setConnectionVisible(false)}>
                            {t('common.close', 'Close')}
                        </AdminButton>
                    </>
                }
            >
                <div className={'space-y-4'}>
                    <FlashMessageRender byKey={'database-connection-modal'} />
                    <AdminField label={t('server.databases.host', 'Endpoint')}>
                        <CopyOnClick text={database.connectionString}>
                            <AdminInput
                                readOnly
                                dir={'ltr'}
                                value={database.connectionString}
                                className={'font-mono tabular-nums cursor-pointer'}
                            />
                        </CopyOnClick>
                    </AdminField>
                    <AdminField label={t('server.databases.connections_from', 'Connections From')}>
                        <AdminInput
                            readOnly
                            dir={'ltr'}
                            value={database.allowConnectionsFrom}
                            className={'font-mono'}
                        />
                    </AdminField>
                    <AdminField label={t('server.databases.username', 'Username')}>
                        <CopyOnClick text={database.username}>
                            <AdminInput
                                readOnly
                                dir={'ltr'}
                                value={database.username}
                                className={'font-mono cursor-pointer'}
                            />
                        </CopyOnClick>
                    </AdminField>
                    <Can action={'database.view_password'}>
                        <AdminField label={t('server.databases.password', 'Password')}>
                            <CopyOnClick text={database.password} showInNotification={false}>
                                <AdminInput
                                    readOnly
                                    dir={'ltr'}
                                    value={database.password}
                                    className={'font-mono cursor-pointer'}
                                />
                            </CopyOnClick>
                        </AdminField>
                    </Can>
                    <AdminField label={'JDBC'}>
                        <CopyOnClick text={jdbcConnectionString} showInNotification={false}>
                            <AdminInput
                                readOnly
                                dir={'ltr'}
                                value={jdbcConnectionString}
                                className={'font-mono text-xs cursor-pointer'}
                            />
                        </CopyOnClick>
                    </AdminField>
                </div>
            </AdminModal>

            <tr className={'hover:bg-[#0f0f0f] transition-colors'}>
                <td className={'py-3.5 px-5 font-medium text-[#ededed]'}>
                    <CopyOnClick text={database.name}>
                        <span dir={'ltr'} className={'inline-block cursor-pointer hover:underline'}>
                            {database.name}
                        </span>
                    </CopyOnClick>
                </td>
                <td className={'py-3.5 px-5 font-mono text-[#888888] tabular-nums hidden md:table-cell'}>
                    <CopyOnClick text={database.connectionString}>
                        <span dir={'ltr'} className={'inline-block cursor-pointer hover:text-[#ededed]'}>
                            {database.connectionString}
                        </span>
                    </CopyOnClick>
                </td>
                <td className={'py-3.5 px-5 font-mono text-[#888888] hidden md:table-cell'}>
                    <span dir={'ltr'} className={'inline-block'}>
                        {database.allowConnectionsFrom}
                    </span>
                </td>
                <td className={'py-3.5 px-5 font-mono text-[#888888] hidden sm:table-cell'}>
                    <CopyOnClick text={database.username}>
                        <span dir={'ltr'} className={'inline-block cursor-pointer hover:text-[#ededed]'}>
                            {database.username}
                        </span>
                    </CopyOnClick>
                </td>
                <td className={'py-3.5 px-5 text-end whitespace-nowrap'}>
                    <div className={'inline-flex items-center gap-1.5'}>
                        <AdminButton variant={'secondary'} size={'sm'} onClick={() => setConnectionVisible(true)}>
                            {t('common.details', 'Details')}
                        </AdminButton>
                        <Can action={'database.delete'}>
                            <AdminButton variant={'danger'} size={'sm'} onClick={() => setVisible(true)}>
                                {t('common.delete', 'Delete')}
                            </AdminButton>
                        </Can>
                    </div>
                </td>
            </tr>
        </>
    );
};
