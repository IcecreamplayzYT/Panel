import React, { useEffect, useRef, useState } from 'react';
import { Link, RouteComponentProps } from 'react-router-dom';
import login from '@/api/auth/login';
import LoginFormContainer, { AuthField, AuthSubmitButton } from '@/components/auth/LoginFormContainer';
import { useStoreState } from 'easy-peasy';
import { useTranslation } from 'react-i18next';
import { Formik, FormikHelpers } from 'formik';
import { object, string } from 'yup';
import Reaptcha from 'reaptcha';
import useFlash from '@/plugins/useFlash';

interface Values {
    username: string;
    password: string;
}

const LoginContainer = ({ history }: RouteComponentProps) => {
    const { t } = useTranslation('ui');
    const ref = useRef<Reaptcha>(null);
    const [token, setToken] = useState('');

    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const { enabled: recaptchaEnabled, siteKey } = useStoreState((state) => state.settings.data!.recaptcha);

    useEffect(() => {
        clearFlashes();
    }, []);

    const onSubmit = (values: Values, { setSubmitting }: FormikHelpers<Values>) => {
        clearFlashes();

        if (recaptchaEnabled && !token) {
            ref.current!.execute().catch((error) => {
                console.error(error);

                setSubmitting(false);
                clearAndAddHttpError({ error });
            });

            return;
        }

        login({ ...values, recaptchaData: token })
            .then((response) => {
                if (response.complete) {
                    // @ts-expect-error this is valid
                    window.location = response.intended || '/';
                    return;
                }

                history.replace('/auth/login/checkpoint', { token: response.confirmationToken });
            })
            .catch((error) => {
                console.error(error);

                setToken('');
                if (ref.current) ref.current.reset();

                setSubmitting(false);
                clearAndAddHttpError({ error });
            });
    };

    return (
        <Formik
            onSubmit={onSubmit}
            initialValues={{ username: '', password: '' }}
            validationSchema={object().shape({
                username: string().required('A username or email must be provided.'),
                password: string().required('Please enter your account password.'),
            })}
        >
            {({ isSubmitting, setSubmitting, submitForm }) => (
                <LoginFormContainer title={t('auth.sign_in_title')} subtitle={t('auth.sign_in_subtitle')}>
                    <AuthField
                        type={'text'}
                        label={t('auth.username_or_email')}
                        name={'username'}
                        placeholder={'name@domain.com'}
                        autoComplete={'username'}
                        dir={'ltr'}
                        spellCheck={false}
                        autoFocus
                        disabled={isSubmitting}
                    />
                    <AuthField
                        type={'password'}
                        label={t('auth.password')}
                        name={'password'}
                        placeholder={'••••••••'}
                        autoComplete={'current-password'}
                        dir={'ltr'}
                        spellCheck={false}
                        disabled={isSubmitting}
                    />
                    <div className={'pt-1'}>
                        <AuthSubmitButton isLoading={isSubmitting} disabled={isSubmitting}>
                            {t('auth.sign_in_button')}
                        </AuthSubmitButton>
                    </div>
                    {recaptchaEnabled && (
                        <Reaptcha
                            ref={ref}
                            size={'invisible'}
                            sitekey={siteKey || '_invalid_key'}
                            onVerify={(response) => {
                                setToken(response);
                                submitForm();
                            }}
                            onExpire={() => {
                                setSubmitting(false);
                                setToken('');
                            }}
                        />
                    )}
                    <div className={'pt-2 text-center'}>
                        <Link
                            to={'/auth/password'}
                            className={'text-xs text-[#888888] hover:text-[#ededed] no-underline transition-colors'}
                        >
                            {t('auth.forgot_password')}
                        </Link>
                    </div>
                </LoginFormContainer>
            )}
        </Formik>
    );
};

export default LoginContainer;
