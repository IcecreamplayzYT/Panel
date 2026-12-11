import React from 'react';
import { Actions, State, useStoreActions, useStoreState } from 'easy-peasy';
import { useTranslation } from 'react-i18next';
import { Field, FieldProps, Form, Formik, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import { httpErrorToHuman } from '@/api/http';
import { ApplicationStore } from '@/state';
import { AdminButton, AdminField, AdminInput } from '@/components/admin/AdminElements';

interface Values {
    email: string;
    password: string;
}

const schema = Yup.object().shape({
    email: Yup.string().email().required(),
    password: Yup.string().required('You must provide your current account password.'),
});

export default () => {
    const { t } = useTranslation('ui');
    const user = useStoreState((state: State<ApplicationStore>) => state.user.data);
    const updateEmail = useStoreActions((state: Actions<ApplicationStore>) => state.user.updateUserEmail);
    const { clearFlashes, addFlash } = useStoreActions((actions: Actions<ApplicationStore>) => actions.flashes);

    const submit = (values: Values, { resetForm, setSubmitting }: FormikHelpers<Values>) => {
        clearFlashes('account:email');

        updateEmail({ ...values })
            .then(() =>
                addFlash({
                    type: 'success',
                    key: 'account:email',
                    message: t('common.success'),
                })
            )
            .catch((error) =>
                addFlash({
                    type: 'error',
                    key: 'account:email',
                    title: t('common.error'),
                    message: httpErrorToHuman(error),
                })
            )
            .then(() => {
                resetForm();
                setSubmitting(false);
            });
    };

    return (
        <Formik onSubmit={submit} validationSchema={schema} initialValues={{ email: user!.email, password: '' }}>
            {({ isSubmitting, isValid }) => (
                <Form className={'space-y-4'}>
                    <Field name={'email'}>
                        {({ field, meta }: FieldProps) => (
                            <AdminField
                                label={t('account.email_label')}
                                htmlFor={'current_email'}
                                error={meta.touched && meta.error ? meta.error : undefined}
                            >
                                <AdminInput
                                    id={'current_email'}
                                    type={'email'}
                                    dir={'ltr'}
                                    autoComplete={'email'}
                                    spellCheck={false}
                                    hasError={Boolean(meta.touched && meta.error)}
                                    {...field}
                                />
                            </AdminField>
                        )}
                    </Field>

                    <Field name={'password'}>
                        {({ field, meta }: FieldProps) => (
                            <AdminField
                                label={t('account.current_password')}
                                htmlFor={'confirm_password'}
                                error={meta.touched && meta.error ? meta.error : undefined}
                            >
                                <AdminInput
                                    id={'confirm_password'}
                                    type={'password'}
                                    dir={'ltr'}
                                    autoComplete={'current-password'}
                                    hasError={Boolean(meta.touched && meta.error)}
                                    {...field}
                                />
                            </AdminField>
                        )}
                    </Field>

                    <div className={'pt-2'}>
                        <AdminButton type={'submit'} loading={isSubmitting} disabled={isSubmitting || !isValid}>
                            {t('account.update_email')}
                        </AdminButton>
                    </div>
                </Form>
            )}
        </Formik>
    );
};
