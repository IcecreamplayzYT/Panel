import React, { forwardRef } from 'react';
import { Field as FormikField, FieldProps, Form } from 'formik';
import { useStoreState } from 'easy-peasy';
import { useTranslation } from 'react-i18next';
import classNames from 'classnames';
import { ApplicationStore } from '@/state';
import { BrandMark } from '@/components/layout/UnifiedSidebar';
import { PageTransition } from '@/components/elements/motion';
import LanguageSwitcher from '@/components/elements/LanguageSwitcher';
import Spinner from '@/components/elements/Spinner';

type Props = React.DetailedHTMLProps<React.FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> & {
    title?: string;
    subtitle?: string;
};

interface AuthFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'name'> {
    name: string;
    label: string;
    description?: string;
}

export const AuthField: React.FC<AuthFieldProps> = ({
    id,
    name,
    label,
    description,
    className,
    spellCheck = false,
    ...props
}) => {
    const inputId = id || `auth-field-${name}`;

    return (
        <FormikField name={name}>
            {({ field, form: { errors, touched } }: FieldProps) => {
                const errorText = touched[field.name] && errors[field.name] ? String(errors[field.name]) : '';

                return (
                    <div>
                        <label htmlFor={inputId} className={'block text-sm font-medium text-white text-start'}>
                            {label}
                        </label>
                        {description && (
                            <p className={'mt-0.5 text-sm text-white/50 leading-relaxed text-start'}>{description}</p>
                        )}
                        <input
                            id={inputId}
                            {...field}
                            {...props}
                            spellCheck={spellCheck}
                            aria-invalid={!!errorText}
                            className={classNames(
                                'mt-2 block w-full h-10 rounded-lg border-none bg-white/[0.06] px-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-2 transition',
                                errorText ? 'ring-2 ring-red-500/60 focus:ring-red-400' : 'focus:ring-white/25',
                                'disabled:opacity-50 disabled:cursor-not-allowed',
                                className
                            )}
                        />
                        {errorText && (
                            <p role={'alert'} className={'mt-1.5 text-xs text-red-400 text-start'}>
                                {errorText.charAt(0).toUpperCase() + errorText.slice(1)}
                            </p>
                        )}
                    </div>
                );
            }}
        </FormikField>
    );
};

interface AuthSubmitButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    isLoading?: boolean;
}

export const AuthSubmitButton: React.FC<AuthSubmitButtonProps> = ({
    isLoading = false,
    disabled,
    children,
    className,
    ...props
}) => (
    <button
        type={'submit'}
        disabled={disabled || isLoading}
        className={classNames(
            'relative w-full h-10 inline-flex items-center justify-center gap-2 rounded-md bg-[#ffffff] px-3.5 py-2 text-sm font-medium text-[#000000] hover:bg-[#e5e5e5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
            className
        )}
        {...props}
    >
        {isLoading ? (
            <span className={'inline-flex items-center gap-2'}>
                <Spinner size={'small'} />
                <span>...</span>
            </span>
        ) : (
            children
        )}
    </button>
);

const AuthFlashList: React.FC = () => {
    const flashes = useStoreState((state: ApplicationStore) => state.flashes.items);

    if (!flashes.length) {
        return null;
    }

    return (
        <div className={'mt-5 space-y-2'}>
            {flashes.map((flash, index) => {
                const isError = flash.type === 'error';
                const isSuccess = flash.type === 'success';
                return (
                    <div
                        key={flash.id || `${flash.type}-${index}`}
                        role={'alert'}
                        className={classNames(
                            'rounded-md border px-3.5 py-2.5 text-xs leading-relaxed text-start',
                            isError
                                ? 'border-red-500/40 bg-red-950/30 text-red-300'
                                : isSuccess
                                ? 'border-emerald-500/40 bg-emerald-950/30 text-emerald-300'
                                : 'border-[#262626] bg-[#0a0a0a] text-[#ededed]'
                        )}
                    >
                        {flash.message}
                    </div>
                );
            })}
        </div>
    );
};

export default forwardRef<HTMLFormElement, Props>(({ title, subtitle, children, className, ...props }, ref) => {
    const { t } = useTranslation('ui');

    return (
        <div className={'min-h-screen w-full flex flex-col lg:flex-row bg-[#000000] text-[#ededed]'}>
            {/* 50% Forest Panel (flips sides automatically in RTL) */}
            <div
                className={
                    'hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 border-e border-[#1f1f1f] overflow-hidden bg-[#050505]'
                }
            >
                <img
                    src={'/assets/images/login-forest.jpg'}
                    alt={t('auth.brand_name')}
                    className={'absolute inset-0 w-full h-full object-cover object-center select-none'}
                />
                <div className={'absolute inset-0 bg-black/45'} aria-hidden={'true'} />
                <div
                    className={'absolute inset-x-0 bottom-0 h-64 pointer-events-none'}
                    style={{ background: 'linear-gradient(to top, rgba(0, 0, 0, 0.85), transparent)' }}
                    aria-hidden={'true'}
                />

                <div className={'relative z-10 flex items-center gap-2.5'}>
                    <BrandMark />
                    <span className={'text-sm font-medium tracking-tight text-[#ededed]'}>{t('auth.brand_name')}</span>
                </div>

                <div className={'relative z-10 max-w-md text-start'}>
                    <h2 className={'text-2xl font-medium tracking-tight text-[#ededed] leading-snug'}>
                        {t('auth.brand_tagline')}
                    </h2>
                </div>
            </div>

            {/* 50% Pure Black Minimalist Form */}
            <div
                className={'w-full lg:w-1/2 min-h-screen flex flex-col justify-between bg-[#000000] px-6 py-8 sm:px-12'}
            >
                <div className={'flex items-center justify-between gap-4'}>
                    <div className={'lg:hidden flex items-center gap-2.5'}>
                        <BrandMark />
                        <span className={'text-sm font-medium tracking-tight text-[#ededed]'}>
                            {t('auth.brand_name')}
                        </span>
                    </div>
                    <div className={'ms-auto'} style={{ marginInlineStart: 'auto' }}>
                        <LanguageSwitcher compact align={'end'} />
                    </div>
                </div>

                <div className={'w-full max-w-[360px] mx-auto my-auto py-8'}>
                    <PageTransition>
                        {title && (
                            <h1 className={'text-2xl font-medium tracking-tight text-[#ededed] text-start'}>{title}</h1>
                        )}
                        {subtitle && <p className={'mt-1.5 text-sm text-[#888888] text-start'}>{subtitle}</p>}
                        <AuthFlashList />
                        <Form {...props} ref={ref} className={classNames('mt-6 space-y-4', className)}>
                            {children}
                        </Form>
                    </PageTransition>
                </div>

                <div
                    className={
                        'flex items-center justify-between text-xs text-[#666666] max-w-[360px] w-full mx-auto lg:max-w-none'
                    }
                >
                    <span>
                        &copy; {new Date().getFullYear()} {t('auth.brand_name')}
                    </span>
                </div>
            </div>
        </div>
    );
});
