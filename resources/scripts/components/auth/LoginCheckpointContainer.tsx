import React, { useState } from 'react';
import { Link, RouteComponentProps } from 'react-router-dom';
import loginCheckpoint from '@/api/auth/loginCheckpoint';
import LoginFormContainer, { AuthField, AuthSubmitButton } from '@/components/auth/LoginFormContainer';
import { ActionCreator } from 'easy-peasy';
import { StaticContext } from 'react-router';
import { useFormikContext, withFormik } from 'formik';
import { useTranslation } from 'react-i18next';
import useFlash from '@/plugins/useFlash';
import { FlashStore } from '@/state/flashes';

interface Values {
    code: string;
    recoveryCode: '';
}

type OwnProps = RouteComponentProps<Record<string, string | undefined>, StaticContext, { token?: string }>;

type Props = OwnProps & {
    clearAndAddHttpError: ActionCreator<FlashStore['clearAndAddHttpError']['payload']>;
};

const LoginCheckpointContainer = () => {
    const { t } = useTranslation('ui');
    const { isSubmitting, setFieldValue } = useFormikContext<Values>();
    const [isMissingDevice, setIsMissingDevice] = useState(false);

    return (
        <LoginFormContainer title={t('auth.two_factor_title')} subtitle={t('auth.two_factor_subtitle')}>
            <AuthField
                name={isMissingDevice ? 'recoveryCode' : 'code'}
                label={isMissingDevice ? t('auth.recovery_code') : t('auth.auth_code')}
                placeholder={isMissingDevice ? 'xxxx-xxxx' : '000000'}
                type={'text'}
                autoComplete={'one-time-code'}
                dir={'ltr'}
                spellCheck={false}
                autoFocus
                disabled={isSubmitting}
            />
            <div className={'pt-1'}>
                <AuthSubmitButton disabled={isSubmitting} isLoading={isSubmitting}>
                    {t('auth.verify_button')}
                </AuthSubmitButton>
            </div>
            <div className={'pt-2 flex items-center justify-between text-xs'}>
                <button
                    type={'button'}
                    onClick={() => {
                        setFieldValue('code', '');
                        setFieldValue('recoveryCode', '');
                        setIsMissingDevice((s) => !s);
                    }}
                    className={'text-[#888888] hover:text-[#ededed] transition-colors'}
                >
                    {!isMissingDevice ? t('auth.use_recovery_code') : t('auth.use_auth_code')}
                </button>
                <Link
                    to={'/auth/login'}
                    className={'text-[#888888] hover:text-[#ededed] no-underline transition-colors'}
                >
                    {t('auth.back_to_login')}
                </Link>
            </div>
        </LoginFormContainer>
    );
};

const EnhancedForm = withFormik<Props, Values>({
    handleSubmit: ({ code, recoveryCode }, { setSubmitting, props: { clearAndAddHttpError, location } }) => {
        loginCheckpoint(location.state?.token || '', code, recoveryCode)
            .then((response) => {
                if (response.complete) {
                    // @ts-expect-error this is valid
                    window.location = response.intended || '/';
                    return;
                }

                setSubmitting(false);
            })
            .catch((error) => {
                console.error(error);
                setSubmitting(false);
                clearAndAddHttpError({ error });
            });
    },

    mapPropsToValues: () => ({
        code: '',
        recoveryCode: '',
    }),
})(LoginCheckpointContainer);

export default ({ history, location, ...props }: OwnProps) => {
    const { clearAndAddHttpError } = useFlash();

    if (!location.state?.token) {
        history.replace('/auth/login');

        return null;
    }

    return (
        <EnhancedForm clearAndAddHttpError={clearAndAddHttpError} history={history} location={location} {...props} />
    );
};
