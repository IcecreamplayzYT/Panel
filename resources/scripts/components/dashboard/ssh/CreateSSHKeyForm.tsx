import React from 'react';
import { useTranslation } from 'react-i18next';
import { Field, FieldProps, Form, Formik, FormikHelpers } from 'formik';
import { object, string } from 'yup';
import { useFlashKey } from '@/plugins/useFlash';
import { createSSHKey, useSSHKeys } from '@/api/account/ssh-keys';
import { AdminButton, AdminField, AdminInput, AdminTextarea } from '@/components/admin/AdminElements';

interface Values {
    name: string;
    publicKey: string;
}

export default () => {
    const { t } = useTranslation('ui');
    const { clearAndAddHttpError } = useFlashKey('account');
    const { mutate } = useSSHKeys();

    const submit = (values: Values, { setSubmitting, resetForm }: FormikHelpers<Values>) => {
        clearAndAddHttpError();

        createSSHKey(values.name, values.publicKey)
            .then((key) => {
                resetForm();
                mutate((data) => (data || []).concat(key));
            })
            .catch((error) => clearAndAddHttpError(error))
            .then(() => setSubmitting(false));
    };

    return (
        <Formik
            onSubmit={submit}
            initialValues={{ name: '', publicKey: '' }}
            validationSchema={object().shape({
                name: string().required('An SSH key name is required.'),
                publicKey: string().required('Please enter your public SSH key.'),
            })}
        >
            {({ isSubmitting }) => (
                <Form className={'space-y-4'}>
                    <Field name={'name'}>
                        {({ field, meta }: FieldProps) => (
                            <AdminField
                                label={t('account.key_name')}
                                htmlFor={'ssh-key-name'}
                                error={meta.touched && meta.error ? meta.error : undefined}
                            >
                                <AdminInput
                                    id={'ssh-key-name'}
                                    hasError={Boolean(meta.touched && meta.error)}
                                    {...field}
                                />
                            </AdminField>
                        )}
                    </Field>

                    <Field name={'publicKey'}>
                        {({ field, meta }: FieldProps) => (
                            <AdminField
                                label={t('account.public_key')}
                                htmlFor={'ssh-public-key'}
                                error={meta.touched && meta.error ? meta.error : undefined}
                            >
                                <AdminTextarea
                                    id={'ssh-public-key'}
                                    rows={5}
                                    dir={'ltr'}
                                    placeholder={'ssh-ed25519 AAAAC3...'}
                                    className={'font-mono text-xs'}
                                    hasError={Boolean(meta.touched && meta.error)}
                                    {...field}
                                />
                            </AdminField>
                        )}
                    </Field>

                    <div className={'flex justify-end pt-2'}>
                        <AdminButton type={'submit'} loading={isSubmitting} disabled={isSubmitting}>
                            {t('common.save')}
                        </AdminButton>
                    </div>
                </Form>
            )}
        </Formik>
    );
};
