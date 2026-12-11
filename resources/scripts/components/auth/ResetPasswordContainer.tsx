import React, { useState } from 'react';
import { RouteComponentProps } from 'react-router';
import { Link } from 'react-router-dom';
import performPasswordReset from '@/api/auth/performPasswordReset';
import { httpErrorToHuman } from '@/api/http';
import LoginFormContainer, { AuthField, AuthSubmitButton } from '@/components/auth/LoginFormContainer';
import { Actions, useStoreActions } from 'easy-peasy';
import { useTranslation } from 'react-i18next';
import { ApplicationStore } from '@/state';
import { Formik, FormikHelpers } from 'formik';
import { object, ref, string } from 'yup';

interface Values {
    password: string;
    passwordConfirmation: string;
}

export default ({ match, location }: RouteComponentProps<{ token: string }>) => {
    const { t } = useTranslation('ui');
    const [email, setEmail] = useState('');

    const { clearFlashes, addFlash } = useStoreActions((actions: Actions<ApplicationStore>) => actions.flashes);

    const parsed = new URLSearchParams(location.search);
    if (email.length === 0 && parsed.get('email')) {
        setEmail(parsed.get('email') || '');
    }

    const submit = ({ password, passwordConfirmation }: Values, { setSubmitting }: FormikHelpers<Values>) => {
        clearFlashes();
        performPasswordReset(email, { token: match.params.token, password, passwordConfirmation })
            .then(() => {
                // @ts-expect-error this is valid
                window.location = '/';
            })
            .catch((error) => {
                console.error(error);

                setSubmitting(false);
                addFlash({ type: 'error', title: 'Error', message: httpErrorToHuman(error) });
            });
    };

    return (
        <Formik
            onSubmit={submit}
            initialValues={{
                password: '',
                passwordConfirmation: '',
            }}
            validationSchema={object().shape({
                password: string()
                    .required('A new password is required.')
                    .min(8, 'Your new password should be at least 8 characters in length.'),
                passwordConfirmation: string()
                    .required('Your new password does not match.')
                    // @ts-expect-error this is valid
                    .oneOf([ref('password'), null], 'Your new password does not match.'),
            })}
        >
            {({ isSubmitting }) => (
                <LoginFormContainer title={t('auth.reset_password_title')} subtitle={t('auth.reset_password_subtitle')}>
                    <div>
                        <label htmlFor={'reset-email'} className={'block text-sm font-medium text-white text-start'}>
                            {t('auth.email_address')}
                        </label>
                        <input
                            id={'reset-email'}
                            type={'email'}
                            value={email}
                            dir={'ltr'}
                            disabled
                            spellCheck={false}
                            className={
                                'mt-2 block w-full h-10 rounded-lg border-none bg-white/[0.06] px-3 text-sm text-white/60 opacity-75 cursor-not-allowed'
                            }
                        />
                    </div>
                    <AuthField
                        label={t('auth.new_password')}
                        name={'password'}
                        type={'password'}
                        placeholder={'••••••••'}
                        autoComplete={'new-password'}
                        dir={'ltr'}
                        spellCheck={false}
                        autoFocus
                        disabled={isSubmitting}
                    />
                    <AuthField
                        label={t('auth.confirm_password')}
                        name={'passwordConfirmation'}
                        type={'password'}
                        placeholder={'••••••••'}
                        autoComplete={'new-password'}
                        dir={'ltr'}
                        spellCheck={false}
                        disabled={isSubmitting}
                    />
                    <div className={'pt-1'}>
                        <AuthSubmitButton disabled={isSubmitting} isLoading={isSubmitting}>
                            {t('auth.reset_password_button')}
                        </AuthSubmitButton>
                    </div>
                    <div className={'pt-2 text-center'}>
                        <Link
                            to={'/auth/login'}
                            className={'text-xs text-[#888888] hover:text-[#ededed] no-underline transition-colors'}
                        >
                            {t('auth.back_to_login')}
                        </Link>
                    </div>
                </LoginFormContainer>
            )}
        </Formik>
    );
};
