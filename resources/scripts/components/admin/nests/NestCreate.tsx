import React, { useState } from 'react';
import { useHistory } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import http from '@/api/http';
import { AdminNest } from '@/api/admin/types';
import {
    AdminAlert,
    AdminButton,
    AdminField,
    AdminInput,
    AdminLinkButton,
    AdminPageHeader,
    AdminPanel,
    AdminTextarea,
    extractApiErrors,
    useDocumentTitle,
} from '@/components/admin/AdminElements';
import { PageTransition } from '@/components/elements/motion';

export interface NestCreateProps {
    isModal?: boolean;
    onSuccess?: (nest: AdminNest) => void;
    onCancel?: () => void;
}

export const NestCreate: React.FC<NestCreateProps> = ({ isModal = false, onSuccess, onCancel }) => {
    const { t } = useTranslation('ui');
    const history = useHistory();
    useDocumentTitle(isModal ? t('admin.nests.title', 'Nests') : t('admin.nests.create_nest', 'Create Nest'));

    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        setFieldErrors({});

        try {
            const { data } = await http.post<{ data: AdminNest }>('/admin/api/nests', {
                name,
                description: description.trim() || null,
            });
            if (onSuccess) {
                onSuccess(data.data);
            } else {
                history.push(`/admin/nests/view/${data.data.id}`);
            }
        } catch (err) {
            const parsed = extractApiErrors(err);
            setError(parsed.message);
            setFieldErrors(parsed.fields);
        } finally {
            setSubmitting(false);
        }
    };

    const formBody = (
        <>
            {error && <AdminAlert type={'error'} message={error} className={'mb-6'} />}

            <form onSubmit={handleSubmit} className={isModal ? undefined : 'max-w-2xl'}>
                <AdminPanel
                    title={isModal ? undefined : 'Nest Details'}
                    footer={
                        <div className={'flex items-center justify-end gap-3 w-full'}>
                            {onCancel ? (
                                <AdminButton variant={'secondary'} size={'sm'} onClick={onCancel}>
                                    {t('common.cancel', 'Cancel')}
                                </AdminButton>
                            ) : (
                                <AdminLinkButton to={'/admin/nests'} variant={'secondary'} size={'sm'}>
                                    {t('common.cancel', 'Cancel')}
                                </AdminLinkButton>
                            )}
                            <AdminButton type={'submit'} variant={'primary'} size={'sm'} loading={submitting}>
                                {t('admin.nests.create_nest', 'Create Nest')}
                            </AdminButton>
                        </div>
                    }
                >
                    <div className={'space-y-4'}>
                        <AdminField label={'Name'} htmlFor={'nest-name'} required error={fieldErrors.name}>
                            <AdminInput
                                id={'nest-name'}
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder={'Python Apps'}
                                required
                                hasError={Boolean(fieldErrors.name)}
                            />
                        </AdminField>
                        <AdminField label={'Description'} htmlFor={'nest-desc'} error={fieldErrors.description}>
                            <AdminTextarea
                                id={'nest-desc'}
                                rows={4}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder={'Optional description for this nest'}
                                hasError={Boolean(fieldErrors.description)}
                            />
                        </AdminField>
                    </div>
                </AdminPanel>
            </form>
        </>
    );

    if (isModal) {
        return formBody;
    }

    return (
        <PageTransition>
            <AdminPageHeader
                title={'Create Nest'}
                description={'Create a new nest to group related eggs and services.'}
                breadcrumbs={[
                    { label: 'Admin', to: '/admin' },
                    { label: 'Nests', to: '/admin/nests' },
                    { label: 'Create' },
                ]}
                actions={
                    <AdminLinkButton to={'/admin/nests'} variant={'secondary'} size={'sm'}>
                        Back to Nests
                    </AdminLinkButton>
                }
            />
            {formBody}
        </PageTransition>
    );
};

export default NestCreate;
