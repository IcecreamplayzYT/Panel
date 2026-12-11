import React from 'react';
import { Actions, State, useStoreActions, useStoreState } from 'easy-peasy';
import { useTranslation } from 'react-i18next';
import { Field, FieldProps, Form, Formik, FormikHelpers } from 'formik';
import * as Yup from 'yup';
import updateAccountPassword from '@/api/account/updateAccountPassword';
import { httpErrorToHuman } from '@/api/http';
import { ApplicationStore } from '@/state';
import { AdminButton, AdminField, AdminInput } from '@/components/admin/AdminElements';

interface Values {
    current: string;
    password: string;
    confirmPassword: string;
}

const schema = Yup.object().shape({
    current: Yup.string().min(1).required('You must provide your current password.'),
    password: Yup.string().min(8).required('A new password of at least 8 characters is required.'),
    confirmPassword: Yup.string().test(
        'password',
        'Password confirmation does not match the password you entered.',
        function (value) {
            return value === this.parent.password;
        }
    ),
});

export default () => {
    const { t } = useTranslation('ui');
    const user = useStoreState((state: State<ApplicationStore>) => state.user.data);
    const { clearFlashes, addFlash } = useStoreActions((actions: Actions<ApplicationStore>) => actions.flashes);

    if (!user) {
        return null;
    }

    const submit = (values: Values, { setSubmitting }: FormikHelpers<Values>) => {
        clearFlashes('account:password');
        updateAccountPassword({ ...values })
            .then(() => {
                // @ts-expect-error this is valid
                window.location = '/auth/login';
            })
            .catch((error) =>
                addFlash({
                    key: 'account:password',
                    type: 'error',
                    title: t('common.error'),
                    message: httpErrorToHuman(error),
                })
            )
            .then(() => setSubmitting(false));
    };

    return (
        <Formik
            onSubmit={submit}
            validationSchema={schema}
            initialValues={{ current: '', password: '', confirmPassword: '' }}
        >
            {({ isSubmitting, isValid }) => (
                <Form className={'space-y-4'}>
                    <Field name={'current'}>
                        {({ field, meta }: FieldProps) => (
                            <AdminField
                                label={t('account.current_password')}
                                htmlFor={'current_password'}
                                error={meta.touched && meta.error ? meta.error : undefined}
                            >
                                <AdminInput
                                    id={'current_password'}
                                    type={'password'}
                                    dir={'ltr'}
                                    autoComplete={'current-password'}
                                    hasError={Boolean(meta.touched && meta.error)}
                                    {...field}
                                />
                            </AdminField>
                        )}
                    </Field>

                    <Field name={'password'}>
                        {({ field, meta }: FieldProps) => (
                            <AdminField
                                label={t('account.new_password')}
                                htmlFor={'new_password'}
                                error={meta.touched && meta.error ? meta.error : undefined}
                            >
                                <AdminInput
                                    id={'new_password'}
                                    type={'password'}
                                    dir={'ltr'}
                                    autoComplete={'new-password'}
                                    hasError={Boolean(meta.touched && meta.error)}
                                    {...field}
                                />
                            </AdminField>
                        )}
                    </Field>

                    <Field name={'confirmPassword'}>
                        {({ field, meta }: FieldProps) => (
                            <AdminField
                                label={t('account.confirm_new_password')}
                                htmlFor={'confirm_new_password'}
                                error={meta.touched && meta.error ? meta.error : undefined}
                            >
                                <AdminInput
                                    id={'confirm_new_password'}
                                    type={'password'}
                                    dir={'ltr'}
                                    autoComplete={'new-password'}
                                    hasError={Boolean(meta.touched && meta.error)}
                                    {...field}
                                />
                            </AdminField>
                        )}
                    </Field>

                    <div className={'pt-2'}>
                        <AdminButton type={'submit'} loading={isSubmitting} disabled={isSubmitting || !isValid}>
                            {t('account.update_password')}
                        </AdminButton>
                    </div>
                </Form>
            )}
        </Formik>
    );
};
