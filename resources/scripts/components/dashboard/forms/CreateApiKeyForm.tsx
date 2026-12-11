import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Field, FieldProps, Form, Formik, FormikHelpers } from 'formik';
import { object, string } from 'yup';
import createApiKey from '@/api/account/createApiKey';
import { Actions, useStoreActions } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import { httpErrorToHuman } from '@/api/http';
import { ApiKey } from '@/api/account/getApiKeys';
import ApiKeyModal from '@/components/dashboard/ApiKeyModal';
import { AdminButton, AdminField, AdminInput, AdminTextarea } from '@/components/admin/AdminElements';

interface Values {
    description: string;
    allowedIps: string;
}

export default ({ onKeyCreated }: { onKeyCreated: (key: ApiKey) => void }) => {
    const { t } = useTranslation('ui');
    const [apiKey, setApiKey] = useState('');
    const { addError, clearFlashes } = useStoreActions((actions: Actions<ApplicationStore>) => actions.flashes);

    const submit = (values: Values, { setSubmitting, resetForm }: FormikHelpers<Values>) => {
        clearFlashes('account');
        createApiKey(values.description, values.allowedIps)
            .then(({ secretToken, ...key }) => {
                resetForm();
                setSubmitting(false);
                setApiKey(`${key.identifier}${secretToken}`);
                onKeyCreated(key);
            })
            .catch((error) => {
                console.error(error);

                addError({ key: 'account', message: httpErrorToHuman(error) });
                setSubmitting(false);
            });
    };

    return (
        <>
            <ApiKeyModal visible={apiKey.length > 0} onModalDismissed={() => setApiKey('')} apiKey={apiKey} />
            <Formik
                onSubmit={submit}
                initialValues={{ description: '', allowedIps: '' }}
                validationSchema={object().shape({
                    allowedIps: string(),
                    description: string().required().min(4),
                })}
            >
                {({ isSubmitting }) => (
                    <Form className={'space-y-4'}>
                        <Field name={'description'}>
                            {({ field, meta }: FieldProps) => (
                                <AdminField
                                    label={t('account.api_memo')}
                                    htmlFor={'api-key-description'}
                                    error={meta.touched && meta.error ? meta.error : undefined}
                                >
                                    <AdminInput
                                        id={'api-key-description'}
                                        hasError={Boolean(meta.touched && meta.error)}
                                        {...field}
                                    />
                                </AdminField>
                            )}
                        </Field>

                        <Field name={'allowedIps'}>
                            {({ field, meta }: FieldProps) => (
                                <AdminField
                                    label={t('account.allowed_ips')}
                                    htmlFor={'api-key-allowed-ips'}
                                    error={meta.touched && meta.error ? meta.error : undefined}
                                >
                                    <AdminTextarea
                                        id={'api-key-allowed-ips'}
                                        rows={4}
                                        dir={'ltr'}
                                        placeholder={'192.168.1.1'}
                                        hasError={Boolean(meta.touched && meta.error)}
                                        {...field}
                                    />
                                </AdminField>
                            )}
                        </Field>

                        <div className={'flex justify-end pt-2'}>
                            <AdminButton type={'submit'} loading={isSubmitting} disabled={isSubmitting}>
                                {t('account.create_api_key')}
                            </AdminButton>
                        </div>
                    </Form>
                )}
            </Formik>
        </>
    );
};
