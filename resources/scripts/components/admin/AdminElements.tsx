import React, { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { Link, useHistory, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
    Combobox,
    Dialog as HDialog,
    Disclosure,
    Listbox,
    Menu,
    Popover,
    RadioGroup,
    Switch as HSwitch,
    Tab,
    Transition,
} from '@headlessui/react';
import { CheckIcon, ChevronDownIcon, XIcon } from '@heroicons/react/solid';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';
import { httpErrorToHuman } from '@/api/http';
import { store } from '@/state';
import { TabTransition } from '@/components/elements/motion';

export interface AdminNavTab {
    label: string;
    to: string;
    exact?: boolean;
    active?: boolean;
}

/**
 * Renders floating popover/dropdown panels in document.body using fixed viewport
 * coordinates so overflow-hidden panels, overflow-x-auto tables, and scrollable
 * modals never clip dropdown menus.
 */
const FloatingPortal: React.FC<{
    anchorRef: React.RefObject<HTMLElement>;
    open: boolean;
    align?: 'left' | 'right';
    matchWidth?: boolean;
    minWidth?: number;
    children: React.ReactNode;
}> = ({ anchorRef, open, align = 'left', matchWidth = false, minWidth, children }) => {
    const [coords, setCoords] = useState<{
        top?: number;
        bottom?: number;
        left?: number;
        right?: number;
        width?: number;
    } | null>(null);

    const updatePosition = useCallback(() => {
        const el = anchorRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const flipUp = spaceBelow < 220 && rect.top > spaceBelow;

        const next: {
            top?: number;
            bottom?: number;
            left?: number;
            right?: number;
            width?: number;
        } = {};

        if (flipUp) {
            next.bottom = Math.max(8, window.innerHeight - rect.top + 6);
        } else {
            next.top = rect.bottom + 6;
        }

        if (matchWidth) {
            next.left = Math.max(8, rect.left);
            next.width = rect.width;
        } else {
            const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';
            const anchorEnd = align === 'right' ? !isRtl : isRtl;
            if (anchorEnd) {
                next.right = Math.max(8, window.innerWidth - rect.right);
            } else {
                next.left = Math.max(8, rect.left);
            }
        }

        setCoords(next);
    }, [anchorRef, align, matchWidth]);

    useLayoutEffect(() => {
        if (!open) return;
        updatePosition();
        window.addEventListener('scroll', updatePosition, true);
        window.addEventListener('resize', updatePosition);
        return () => {
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition);
        };
    }, [open, updatePosition]);

    if (!open || !coords || typeof document === 'undefined') {
        return null;
    }

    return ReactDOM.createPortal(
        <div
            style={{
                position: 'fixed',
                top: coords.top,
                bottom: coords.bottom,
                left: coords.left,
                right: coords.right,
                width: coords.width,
                minWidth,
                zIndex: 80,
            }}
        >
            {children}
        </div>,
        document.body
    );
};

interface PillRect {
    left: number;
    top: number;
    width: number;
    height: number;
}

function useSlidingTabPill(activeIndex: number, itemCount: number) {
    const containerRef = useRef<HTMLDivElement>(null);
    const { i18n } = useTranslation('ui');
    const [rect, setRect] = useState<PillRect | null>(null);

    const measure = useCallback(() => {
        const container = containerRef.current;
        if (!container || activeIndex < 0) {
            setRect(null);
            return;
        }
        const el = container.querySelector<HTMLElement>(`[data-tab-index="${activeIndex}"]`);
        if (!el) {
            setRect(null);
            return;
        }
        setRect({
            left: el.offsetLeft,
            top: el.offsetTop,
            width: el.offsetWidth,
            height: el.offsetHeight,
        });
    }, [activeIndex]);

    useLayoutEffect(() => {
        measure();
        const raf = window.requestAnimationFrame(measure);
        const observer =
            typeof MutationObserver !== 'undefined' && typeof document !== 'undefined'
                ? new MutationObserver(() => measure())
                : null;
        if (observer) {
            observer.observe(document.documentElement, { attributes: true, attributeFilter: ['dir', 'lang'] });
        }
        window.addEventListener('resize', measure);
        return () => {
            window.cancelAnimationFrame(raf);
            window.removeEventListener('resize', measure);
            observer?.disconnect();
        };
    }, [measure, itemCount, i18n.language]);

    return { containerRef, rect };
}

export const AdminPageHeader: React.FC<{
    title: string;
    description?: string;
    breadcrumbs?: { label: string; to?: string }[];
    actions?: React.ReactNode;
    tabs?: AdminNavTab[];
}> = ({ title, description, breadcrumbs, actions, tabs }) => {
    const location = useLocation();
    const shouldReduceMotion = useReducedMotion();

    const activeTabIndex = useMemo(() => {
        if (!tabs || tabs.length === 0) return -1;
        return tabs.findIndex((tab) =>
            tab.active !== undefined
                ? tab.active
                : tab.exact
                ? location.pathname === tab.to
                : location.pathname.startsWith(tab.to)
        );
    }, [tabs, location.pathname]);

    const { containerRef, rect: pill } = useSlidingTabPill(activeTabIndex, tabs?.length ?? 0);

    return (
        <header className={'border-b border-[#1f1f1f] pb-5 mb-6'}>
            {breadcrumbs && breadcrumbs.length > 0 && (
                <nav aria-label={'Breadcrumb'} className={'flex items-center gap-2 text-sm text-[#888888] mb-2'}>
                    {breadcrumbs.map((crumb, idx) => (
                        <React.Fragment key={`${crumb.label}-${idx}`}>
                            {idx > 0 && <span aria-hidden={'true'}>/</span>}
                            {crumb.to ? (
                                <Link
                                    to={crumb.to}
                                    className={
                                        'hover:text-[#ededed] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white rounded-sm'
                                    }
                                >
                                    {crumb.label}
                                </Link>
                            ) : (
                                <span className={'text-[#ededed]'}>{crumb.label}</span>
                            )}
                        </React.Fragment>
                    ))}
                </nav>
            )}
            <div className={'flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'}>
                <div className={'min-w-0 flex-1'}>
                    <h1 className={'text-2xl font-semibold tracking-tight text-[#ededed] truncate'}>{title}</h1>
                    {description && <p className={'mt-1 text-sm text-[#888888]'}>{description}</p>}
                </div>
                {actions && <div className={'flex flex-wrap items-center gap-2 shrink-0 max-w-full'}>{actions}</div>}
            </div>
            {tabs && tabs.length > 0 && (
                <nav
                    ref={containerRef}
                    aria-label={'Section navigation'}
                    className={'relative flex items-center gap-2 mt-5 overflow-x-auto pb-1'}
                >
                    {pill && (
                        <motion.span
                            aria-hidden={'true'}
                            initial={false}
                            animate={{ x: pill.left, y: pill.top, width: pill.width, height: pill.height }}
                            transition={
                                shouldReduceMotion
                                    ? { duration: 0 }
                                    : { type: 'spring', stiffness: 460, damping: 36, mass: 0.8 }
                            }
                            style={{ position: 'absolute', left: 0, top: 0 }}
                            className={'rounded-full bg-white/10 pointer-events-none'}
                        />
                    )}
                    {tabs.map((tab, idx) => {
                        const isActive = idx === activeTabIndex;

                        return (
                            <Link
                                key={tab.to}
                                data-tab-index={idx}
                                to={tab.to}
                                className={classNames(
                                    'relative z-10 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap transition-colors focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25',
                                    isActive ? 'text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'
                                )}
                            >
                                {tab.label}
                            </Link>
                        );
                    })}
                </nav>
            )}
        </header>
    );
};

export const AdminPanel: React.FC<{
    title?: string;
    description?: string;
    actions?: React.ReactNode;
    footer?: React.ReactNode;
    className?: string;
    noPadding?: boolean;
}> = ({ title, description, actions, footer, className, noPadding, children }) => (
    <section
        className={classNames(
            'bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl min-w-0 max-w-full overflow-hidden',
            className
        )}
    >
        {(title || description || actions) && (
            <div
                className={
                    'px-5 py-4 border-b border-[#1f1f1f] rounded-t-xl flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'
                }
            >
                <div className={'min-w-0 flex-1'}>
                    {title && <h2 className={'text-base font-medium text-[#ededed]'}>{title}</h2>}
                    {description && <p className={'mt-0.5 text-sm text-[#888888]'}>{description}</p>}
                </div>
                {actions && <div className={'flex flex-wrap items-center gap-2 shrink-0 max-w-full'}>{actions}</div>}
            </div>
        )}
        <div className={noPadding ? 'min-w-0' : 'p-5 min-w-0'}>{children}</div>
        {footer && (
            <div
                className={
                    'px-5 py-3.5 border-t border-[#1f1f1f] bg-[#050505] rounded-b-xl flex flex-wrap items-center justify-between gap-3'
                }
            >
                {footer}
            </div>
        )}
    </section>
);

export const AdminFieldset: React.FC<{
    legend?: string;
    description?: string;
    className?: string;
    children: React.ReactNode;
}> = ({ legend, description, className, children }) => (
    <fieldset className={classNames('rounded-xl bg-white/[0.03] p-4 border border-white/10 space-y-3.5', className)}>
        {(legend || description) && (
            <div className={'space-y-1'}>
                {legend && <legend className={'text-sm font-semibold text-white'}>{legend}</legend>}
                {description && <p className={'text-sm text-white/50'}>{description}</p>}
            </div>
        )}
        {children}
    </fieldset>
);

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md';

interface AdminButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
}

export const AdminButton = React.forwardRef<HTMLButtonElement, AdminButtonProps>(
    ({ variant = 'primary', size = 'md', loading, disabled, className, children, type = 'button', ...props }, ref) => {
        const variantClasses: Record<ButtonVariant, string> = {
            primary:
                'bg-[#ffffff] text-[#000000] border border-[#ffffff] hover:bg-[#e5e5e5] hover:border-[#e5e5e5] font-medium',
            secondary:
                'bg-[#0a0a0a] text-[#ededed] border border-[#262626] hover:bg-[#141414] hover:border-[#3a3a3a] font-medium',
            danger: 'bg-transparent text-[#ff6166] border border-transparent hover:bg-[#ff6166]/10 font-medium',
            ghost: 'bg-transparent text-[#888888] border border-transparent hover:text-[#ededed] hover:bg-[#141414] font-medium',
        };

        const sizeClasses: Record<ButtonSize, string> = {
            sm: 'px-3 py-1.5 text-sm',
            md: 'px-3.5 py-2 text-sm',
        };

        return (
            <button
                ref={ref}
                type={type}
                disabled={disabled || loading}
                className={classNames(
                    'inline-flex items-center justify-center gap-2 rounded-md transition-colors whitespace-nowrap select-none',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30',
                    'disabled:opacity-50 disabled:cursor-not-allowed',
                    variantClasses[variant],
                    sizeClasses[size],
                    className
                )}
                {...props}
            >
                {loading && (
                    <span
                        aria-hidden={'true'}
                        className={'w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin'}
                    />
                )}
                {children}
            </button>
        );
    }
);
AdminButton.displayName = 'AdminButton';

export const AdminLinkButton: React.FC<{
    to: string;
    variant?: ButtonVariant;
    size?: ButtonSize;
    className?: string;
    children: React.ReactNode;
}> = ({ to, variant = 'primary', size = 'md', className, children }) => {
    const variantClasses: Record<ButtonVariant, string> = {
        primary:
            'bg-[#ffffff] text-[#000000] border border-[#ffffff] hover:bg-[#e5e5e5] hover:border-[#e5e5e5] font-medium',
        secondary:
            'bg-[#0a0a0a] text-[#ededed] border border-[#262626] hover:bg-[#141414] hover:border-[#3a3a3a] font-medium',
        danger: 'bg-transparent text-[#ff6166] border border-transparent hover:bg-[#ff6166]/10 font-medium',
        ghost: 'bg-transparent text-[#888888] border border-transparent hover:text-[#ededed] hover:bg-[#141414] font-medium',
    };

    const sizeClasses: Record<ButtonSize, string> = {
        sm: 'px-3 py-1.5 text-sm',
        md: 'px-3.5 py-2 text-sm',
    };

    return (
        <Link
            to={to}
            className={classNames(
                'inline-flex items-center justify-center gap-2 rounded-md transition-colors whitespace-nowrap select-none',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30',
                variantClasses[variant],
                sizeClasses[size],
                className
            )}
        >
            {children}
        </Link>
    );
};

export const AdminField: React.FC<{
    label: string;
    htmlFor?: string;
    description?: string;
    error?: string;
    required?: boolean;
    className?: string;
}> = ({ label, htmlFor, description, error, required, className, children }) => (
    <div className={classNames('space-y-1', className)}>
        <label htmlFor={htmlFor} className={'block text-sm font-medium text-white'}>
            {label}
            {required && <span className={'text-white/50 ms-1'}>*</span>}
        </label>
        {description && <p className={'text-sm text-white/50'}>{description}</p>}
        <div className={'pt-1'}>{children}</div>
        {error && (
            <p role={'alert'} className={'pt-1 text-sm text-[#ff6166]'}>
                {error}
            </p>
        )}
    </div>
);

const inputBaseClass =
    'block w-full rounded-lg border-none bg-white/[0.06] py-2 px-3 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-white/25 transition disabled:opacity-50 disabled:cursor-not-allowed';

export const AdminInput = React.forwardRef<
    HTMLInputElement,
    React.InputHTMLAttributes<HTMLInputElement> & { hasError?: boolean }
>(({ className, hasError, ...props }, ref) => (
    <input
        ref={ref}
        className={classNames(inputBaseClass, hasError && 'ring-1 ring-[#ff6166]/60 focus:ring-[#ff6166]', className)}
        {...props}
    />
));
AdminInput.displayName = 'AdminInput';

export const AdminTextarea = React.forwardRef<
    HTMLTextAreaElement,
    React.TextareaHTMLAttributes<HTMLTextAreaElement> & { hasError?: boolean }
>(({ className, hasError, ...props }, ref) => (
    <textarea
        ref={ref}
        className={classNames(inputBaseClass, hasError && 'ring-1 ring-[#ff6166]/60 focus:ring-[#ff6166]', className)}
        {...props}
    />
));
AdminTextarea.displayName = 'AdminTextarea';

export interface AdminSelectOption {
    value: string;
    label: string;
    group?: string;
    disabled?: boolean;
}

function parseSelectChildren(children: React.ReactNode, group?: string): AdminSelectOption[] {
    const items: AdminSelectOption[] = [];
    React.Children.forEach(children, (child) => {
        if (!React.isValidElement(child)) return;
        if (child.type === 'optgroup') {
            const groupLabel = (child.props as { label?: string; children?: React.ReactNode }).label;
            items.push(...parseSelectChildren(child.props.children, groupLabel));
        } else if (child.type === 'option') {
            const props = child.props as { value?: string | number; disabled?: boolean; children?: React.ReactNode };
            const val = props.value !== undefined ? String(props.value) : String(props.children ?? '');
            const lbl =
                typeof props.children === 'string' || typeof props.children === 'number'
                    ? String(props.children)
                    : Array.isArray(props.children)
                    ? props.children
                          .map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : ''))
                          .join('')
                    : val;
            items.push({ value: val, label: lbl, group, disabled: props.disabled });
        } else if (child.props && (child.props as { children?: React.ReactNode }).children) {
            items.push(...parseSelectChildren((child.props as { children?: React.ReactNode }).children, group));
        }
    });
    return items;
}

export interface AdminSelectProps
    extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'onChange' | 'defaultValue'> {
    hasError?: boolean;
    options?: AdminSelectOption[];
    value?: string | number;
    defaultValue?: string | number;
    placeholder?: string;
    onChange?: (e: { target: { value: string; name?: string } }) => void;
    onValueChange?: (value: string) => void;
}

export const AdminSelect = React.forwardRef<HTMLButtonElement, AdminSelectProps>(
    (
        {
            id,
            name,
            className,
            hasError,
            options,
            children,
            value,
            defaultValue,
            disabled,
            placeholder,
            onChange,
            onValueChange,
            'aria-label': ariaLabel,
        },
        ref
    ) => {
        const { t } = useTranslation('ui');
        const resolvedPlaceholder = placeholder ?? t('common.select', 'Select...');
        const triggerRef = useRef<HTMLButtonElement>(null);
        const setButtonRef = useCallback(
            (node: HTMLButtonElement | null) => {
                (triggerRef as React.MutableRefObject<HTMLButtonElement | null>).current = node;
                if (typeof ref === 'function') ref(node);
                else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
            },
            [ref]
        );

        const parsedOptions = useMemo(() => {
            if (options && options.length > 0) return options;
            return parseSelectChildren(children);
        }, [options, children]);

        const currentValue =
            value !== undefined ? String(value) : defaultValue !== undefined ? String(defaultValue) : '';
        const selectedOption = parsedOptions.find((o) => o.value === currentValue);

        const handleChange = (nextVal: string) => {
            if (onValueChange) {
                onValueChange(nextVal);
            }
            if (onChange) {
                onChange({ target: { value: nextVal, name } });
            }
        };

        return (
            <Listbox value={currentValue} onChange={handleChange} disabled={disabled}>
                {({ open }) => (
                    <div className={classNames('relative', className)}>
                        <Listbox.Button
                            ref={setButtonRef}
                            id={id}
                            aria-label={ariaLabel}
                            className={classNames(
                                'relative flex w-full items-center justify-between gap-2 rounded-lg border-none bg-white/[0.06] px-3 py-2 text-start text-sm text-white transition',
                                'focus:outline-none focus:ring-2 focus:ring-white/25',
                                'disabled:opacity-50 disabled:cursor-not-allowed',
                                hasError && 'ring-1 ring-[#ff6166]/60 focus:ring-[#ff6166]'
                            )}
                        >
                            <span className={classNames('block truncate', !selectedOption && 'text-white/40')}>
                                {selectedOption ? selectedOption.label : resolvedPlaceholder}
                            </span>
                            <ChevronDownIcon className={'h-4 w-4 shrink-0 text-white/50'} aria-hidden={'true'} />
                        </Listbox.Button>

                        <FloatingPortal anchorRef={triggerRef} open={open} matchWidth>
                            <Transition
                                show={open}
                                as={Fragment}
                                enter={'transition ease-out duration-100'}
                                enterFrom={'transform opacity-0 scale-95'}
                                enterTo={'transform opacity-100 scale-100'}
                                leave={'transition ease-in duration-75'}
                                leaveFrom={'transform opacity-100 scale-100'}
                                leaveTo={'transform opacity-0 scale-95'}
                            >
                                <Listbox.Options
                                    static
                                    className={
                                        'max-h-64 w-full overflow-auto rounded-xl border border-white/10 bg-[#18181b]/85 backdrop-blur-2xl p-1 shadow-2xl focus:outline-none'
                                    }
                                >
                                    {parsedOptions.length === 0 ? (
                                        <div className={'px-3 py-2 text-sm text-white/40'}>
                                            {t('common.no_results', 'No results found.')}
                                        </div>
                                    ) : (
                                        parsedOptions.map((opt, idx) => {
                                            const prevGroup = idx > 0 ? parsedOptions[idx - 1].group : undefined;
                                            const showGroupHeader = opt.group && opt.group !== prevGroup;

                                            return (
                                                <React.Fragment key={`${opt.group ?? ''}-${opt.value}-${idx}`}>
                                                    {showGroupHeader && (
                                                        <div
                                                            className={
                                                                'px-2.5 pt-2 pb-1 text-xs font-medium uppercase tracking-wider text-white/40 select-none'
                                                            }
                                                        >
                                                            {opt.group}
                                                        </div>
                                                    )}
                                                    <Listbox.Option
                                                        value={opt.value}
                                                        disabled={opt.disabled}
                                                        className={({ active, selected }) =>
                                                            classNames(
                                                                'relative flex cursor-pointer select-none items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors',
                                                                active ? 'bg-white/10 text-white' : 'text-white/80',
                                                                selected && 'font-medium text-white',
                                                                opt.disabled && 'opacity-40 cursor-not-allowed'
                                                            )
                                                        }
                                                    >
                                                        {({ selected }) => (
                                                            <>
                                                                <span
                                                                    className={
                                                                        'w-4 shrink-0 flex items-center justify-center'
                                                                    }
                                                                >
                                                                    {selected && (
                                                                        <CheckIcon
                                                                            className={'h-4 w-4 text-white'}
                                                                            aria-hidden={'true'}
                                                                        />
                                                                    )}
                                                                </span>
                                                                <span className={'block truncate'}>{opt.label}</span>
                                                            </>
                                                        )}
                                                    </Listbox.Option>
                                                </React.Fragment>
                                            );
                                        })
                                    )}
                                </Listbox.Options>
                            </Transition>
                        </FloatingPortal>
                    </div>
                )}
            </Listbox>
        );
    }
);
AdminSelect.displayName = 'AdminSelect';

export interface AdminComboboxOption {
    value: string;
    label: string;
    description?: string;
}

export const AdminCombobox: React.FC<{
    options: AdminComboboxOption[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    disabled?: boolean;
    hasError?: boolean;
    className?: string;
}> = ({ options, value, onChange, placeholder, disabled, hasError, className }) => {
    const { t } = useTranslation('ui');
    const [query, setQuery] = useState('');
    const anchorRef = useRef<HTMLDivElement>(null);
    const selectedOption = options.find((o) => o.value === value) || null;
    const resolvedPlaceholder = placeholder ?? `${t('common.search', 'Search')}...`;

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return options;
        return options.filter(
            (o) =>
                o.label.toLowerCase().includes(q) ||
                o.value.toLowerCase().includes(q) ||
                (o.description && o.description.toLowerCase().includes(q))
        );
    }, [options, query]);

    return (
        <Combobox value={value} onChange={onChange} disabled={disabled}>
            {({ open }) => (
                <div ref={anchorRef} className={classNames('relative', className)}>
                    <div className={'relative'}>
                        <Combobox.Input
                            displayValue={() => selectedOption?.label ?? ''}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={resolvedPlaceholder}
                            className={classNames(
                                inputBaseClass,
                                'pe-9',
                                hasError && 'ring-1 ring-[#ff6166]/60 focus:ring-[#ff6166]'
                            )}
                        />
                        <Combobox.Button
                            className={
                                'absolute inset-y-0 end-0 flex items-center px-2.5 text-white/50 hover:text-white'
                            }
                        >
                            <ChevronDownIcon className={'h-4 w-4'} aria-hidden={'true'} />
                        </Combobox.Button>
                    </div>

                    <FloatingPortal anchorRef={anchorRef} open={open} matchWidth>
                        <Transition
                            show={open}
                            as={Fragment}
                            leave={'transition ease-in duration-100'}
                            leaveFrom={'opacity-100'}
                            leaveTo={'opacity-0'}
                            afterLeave={() => setQuery('')}
                        >
                            <Combobox.Options
                                static
                                className={
                                    'max-h-64 w-full overflow-auto rounded-xl border border-white/10 bg-[#18181b]/85 backdrop-blur-2xl p-1 shadow-2xl focus:outline-none'
                                }
                            >
                                {filtered.length === 0 ? (
                                    <div className={'px-3 py-2 text-sm text-white/40'}>
                                        {t('common.no_results', 'No results found.')}
                                    </div>
                                ) : (
                                    filtered.map((opt) => (
                                        <Combobox.Option
                                            key={opt.value}
                                            value={opt.value}
                                            className={({ active }) =>
                                                classNames(
                                                    'relative flex cursor-pointer select-none items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors',
                                                    active ? 'bg-white/10 text-white' : 'text-white/80'
                                                )
                                            }
                                        >
                                            {({ selected }) => (
                                                <>
                                                    <span className={'w-4 shrink-0 flex items-center justify-center'}>
                                                        {selected && (
                                                            <CheckIcon
                                                                className={'h-4 w-4 text-white'}
                                                                aria-hidden={'true'}
                                                            />
                                                        )}
                                                    </span>
                                                    <div className={'min-w-0'}>
                                                        <div
                                                            className={classNames(
                                                                'truncate',
                                                                selected && 'font-medium text-white'
                                                            )}
                                                        >
                                                            {opt.label}
                                                        </div>
                                                        {opt.description && (
                                                            <div className={'truncate text-xs text-white/50'}>
                                                                {opt.description}
                                                            </div>
                                                        )}
                                                    </div>
                                                </>
                                            )}
                                        </Combobox.Option>
                                    ))
                                )}
                            </Combobox.Options>
                        </Transition>
                    </FloatingPortal>
                </div>
            )}
        </Combobox>
    );
};

export interface AdminRadioOption {
    value: string;
    label: string;
    description?: string;
}

export const AdminRadioGroup: React.FC<{
    value: string;
    onChange: (value: string) => void;
    options: AdminRadioOption[];
    label?: string;
    className?: string;
}> = ({ value, onChange, options, label, className }) => (
    <RadioGroup value={value} onChange={onChange} className={classNames('space-y-2', className)}>
        {label && <RadioGroup.Label className={'sr-only'}>{label}</RadioGroup.Label>}
        {options.map((opt) => (
            <RadioGroup.Option
                key={opt.value}
                value={opt.value}
                className={({ checked }) =>
                    classNames(
                        'relative flex cursor-pointer rounded-lg px-4 py-3 text-sm transition focus:outline-none ring-1 ring-inset',
                        checked
                            ? 'bg-white/10 ring-white/40 text-white'
                            : 'bg-white/5 ring-white/10 text-white/80 hover:bg-white/[0.07]'
                    )
                }
            >
                {({ checked }) => (
                    <div className={'flex w-full items-center justify-between gap-3'}>
                        <div className={'min-w-0'}>
                            <RadioGroup.Label as={'p'} className={'font-medium text-white'}>
                                {opt.label}
                            </RadioGroup.Label>
                            {opt.description && (
                                <RadioGroup.Description as={'p'} className={'text-sm text-white/60 mt-0.5'}>
                                    {opt.description}
                                </RadioGroup.Description>
                            )}
                        </div>
                        <span
                            className={classNames(
                                'h-5 w-5 shrink-0 rounded-full flex items-center justify-center transition',
                                checked ? 'bg-white text-black' : 'bg-white/10 text-transparent'
                            )}
                        >
                            <CheckIcon className={'h-3.5 w-3.5'} aria-hidden={'true'} />
                        </span>
                    </div>
                )}
            </RadioGroup.Option>
        ))}
    </RadioGroup>
);

export const AdminSwitch: React.FC<{
    checked: boolean;
    onChange: (checked: boolean) => void;
    label?: string;
    description?: string;
    disabled?: boolean;
}> = ({ checked, onChange, label, description, disabled }) => (
    <HSwitch.Group as={'div'} className={'flex items-center justify-between gap-4'}>
        {(label || description) && (
            <div className={'min-w-0'}>
                {label && (
                    <HSwitch.Label
                        as={'span'}
                        className={classNames('block text-sm text-[#ededed]', !disabled && 'cursor-pointer')}
                    >
                        {label}
                    </HSwitch.Label>
                )}
                {description && (
                    <HSwitch.Description as={'span'} className={'block text-sm text-[#888888] mt-0.5'}>
                        {description}
                    </HSwitch.Description>
                )}
            </div>
        )}
        <HSwitch
            checked={checked}
            disabled={disabled}
            onChange={onChange}
            className={classNames(
                'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border border-white/10 p-0.5 transition-colors duration-200 ease-in-out',
                'focus:outline-none focus:ring-2 focus:ring-white/25',
                'disabled:opacity-50 disabled:cursor-not-allowed',
                checked ? 'bg-white/30' : 'bg-white/10'
            )}
        >
            <span
                aria-hidden={'true'}
                className={classNames(
                    'pointer-events-none inline-block h-4 w-4 translate-y-[1px] rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out',
                    checked ? 'translate-x-5 rtl:-translate-x-5' : 'translate-x-0.5 rtl:-translate-x-0.5'
                )}
            />
        </HSwitch>
    </HSwitch.Group>
);

export const AdminPopover: React.FC<{
    trigger: React.ReactNode;
    children: React.ReactNode;
    align?: 'left' | 'right';
    className?: string;
}> = ({ trigger, children, align = 'right', className }) => {
    const triggerRef = useRef<HTMLButtonElement>(null);

    return (
        <Popover className={classNames('relative inline-block', className)}>
            {({ open }) => (
                <>
                    <Popover.Button
                        ref={triggerRef}
                        className={
                            'inline-flex items-center gap-1.5 rounded-md bg-transparent px-3 py-1.5 text-sm font-medium text-[#ededed] border border-[#262626] hover:bg-[#141414] hover:border-[#3a3a3a] focus:outline-none focus:ring-2 focus:ring-white/25 transition'
                        }
                    >
                        {trigger}
                    </Popover.Button>
                    <FloatingPortal anchorRef={triggerRef} open={open} align={align}>
                        <Transition
                            show={open}
                            as={Fragment}
                            enter={'transition ease-out duration-150'}
                            enterFrom={'opacity-0 scale-95'}
                            enterTo={'opacity-100 scale-100'}
                            leave={'transition ease-in duration-100'}
                            leaveFrom={'opacity-100 scale-100'}
                            leaveTo={'opacity-0 scale-95'}
                        >
                            <Popover.Panel
                                static
                                className={
                                    'w-72 rounded-xl border border-white/10 bg-[#18181b]/85 backdrop-blur-2xl p-4 shadow-2xl focus:outline-none'
                                }
                            >
                                {children}
                            </Popover.Panel>
                        </Transition>
                    </FloatingPortal>
                </>
            )}
        </Popover>
    );
};

export const AdminTabs: React.FC<{
    tabs: Array<{ label: string; content: React.ReactNode }>;
    defaultIndex?: number;
}> = ({ tabs, defaultIndex = 0 }) => {
    const [selectedIndex, setSelectedIndex] = useState(defaultIndex);
    const shouldReduceMotion = useReducedMotion();
    const safeIndex = Math.min(Math.max(0, selectedIndex), Math.max(0, tabs.length - 1));
    const { containerRef, rect: pill } = useSlidingTabPill(safeIndex, tabs.length);

    return (
        <Tab.Group selectedIndex={safeIndex} onChange={setSelectedIndex}>
            <Tab.List
                ref={containerRef}
                className={'relative flex items-center gap-2 border-b border-white/10 pb-3 mb-4 overflow-x-auto'}
            >
                {pill && (
                    <motion.span
                        aria-hidden={'true'}
                        initial={false}
                        animate={{ x: pill.left, y: pill.top, width: pill.width, height: pill.height }}
                        transition={
                            shouldReduceMotion
                                ? { duration: 0 }
                                : { type: 'spring', stiffness: 460, damping: 36, mass: 0.8 }
                        }
                        style={{ position: 'absolute', left: 0, top: 0 }}
                        className={'rounded-full bg-white/10 pointer-events-none'}
                    />
                )}
                {tabs.map((tab, idx) => (
                    <Tab
                        key={tab.label}
                        data-tab-index={idx}
                        className={({ selected }) =>
                            classNames(
                                'relative z-10 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25 transition-colors',
                                selected ? 'text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'
                            )
                        }
                    >
                        {tab.label}
                    </Tab>
                ))}
            </Tab.List>
            <TabTransition transitionKey={tabs[safeIndex]?.label ?? String(safeIndex)} index={safeIndex}>
                {tabs[safeIndex]?.content}
            </TabTransition>
        </Tab.Group>
    );
};

export interface AdminMenuItem {
    label: string;
    onClick: () => void;
    icon?: React.ReactNode;
    divider?: boolean;
    danger?: boolean;
    disabled?: boolean;
}

export const AdminMenu: React.FC<{
    label?: React.ReactNode;
    items: AdminMenuItem[];
    align?: 'left' | 'right';
    hideChevron?: boolean;
    ariaLabel?: string;
    buttonClassName?: string;
    disabled?: boolean;
    className?: string;
}> = ({ label, items, align = 'right', hideChevron = false, ariaLabel, buttonClassName, disabled, className }) => {
    const { t } = useTranslation('ui');
    const resolvedLabel = label ?? t('common.actions', 'Actions');
    const triggerRef = useRef<HTMLButtonElement>(null);

    return (
        <Menu as={'div'} className={classNames('relative inline-block text-start', className)}>
            {({ open }) => (
                <>
                    <Menu.Button
                        ref={triggerRef}
                        disabled={disabled}
                        aria-label={ariaLabel}
                        className={classNames(
                            'inline-flex items-center justify-center gap-1.5 rounded-md bg-transparent text-sm font-medium text-[#ededed] border border-[#262626] hover:bg-[#141414] hover:border-[#3a3a3a] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed',
                            hideChevron ? 'p-1.5' : 'px-3 py-1.5',
                            buttonClassName
                        )}
                    >
                        {hideChevron ? resolvedLabel : <span>{resolvedLabel}</span>}
                        {!hideChevron && <ChevronDownIcon className={'h-4 w-4 text-[#888888]'} aria-hidden={'true'} />}
                    </Menu.Button>
                    <FloatingPortal anchorRef={triggerRef} open={open} align={align}>
                        <Transition
                            show={open}
                            as={Fragment}
                            enter={'transition ease-out duration-100'}
                            enterFrom={'transform opacity-0 scale-95'}
                            enterTo={'transform opacity-100 scale-100'}
                            leave={'transition ease-in duration-75'}
                            leaveFrom={'transform opacity-100 scale-100'}
                            leaveTo={'transform opacity-0 scale-95'}
                        >
                            <Menu.Items
                                static
                                className={
                                    'w-52 rounded-xl border border-white/10 bg-[#18181b]/85 backdrop-blur-2xl p-1 shadow-2xl focus:outline-none'
                                }
                            >
                                {items.map((item, idx) => (
                                    <React.Fragment key={`${item.label}-${idx}`}>
                                        {item.divider && idx > 0 && <div className={'my-1 h-px bg-white/[0.06]'} />}
                                        <Menu.Item disabled={item.disabled}>
                                            {({ active }) => (
                                                <button
                                                    type={'button'}
                                                    disabled={item.disabled}
                                                    onClick={item.onClick}
                                                    className={classNames(
                                                        'flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm text-start transition-colors',
                                                        item.danger
                                                            ? active
                                                                ? 'bg-[#ff6166]/15 text-[#ff6166]'
                                                                : 'text-[#ff6166]'
                                                            : active
                                                            ? 'bg-white/10 text-white'
                                                            : 'text-white/90',
                                                        item.disabled && 'opacity-40 cursor-not-allowed'
                                                    )}
                                                >
                                                    {item.icon && (
                                                        <span className={'shrink-0 text-white/35'}>{item.icon}</span>
                                                    )}
                                                    <span className={'truncate'}>{item.label}</span>
                                                </button>
                                            )}
                                        </Menu.Item>
                                    </React.Fragment>
                                ))}
                            </Menu.Items>
                        </Transition>
                    </FloatingPortal>
                </>
            )}
        </Menu>
    );
};

export const AdminModal: React.FC<{
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    size?: 'md' | 'lg' | 'xl' | '2xl';
    footer?: React.ReactNode;
    children: React.ReactNode;
}> = ({ open, onClose, title, description, size = 'lg', footer, children }) => {
    const { t } = useTranslation('ui');
    const sizeClasses: Record<'md' | 'lg' | 'xl' | '2xl', string> = {
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
        '2xl': 'max-w-2xl',
    };

    return (
        <Transition appear show={open} as={Fragment}>
            <HDialog as={'div'} className={'relative z-50'} onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter={'ease-out duration-150'}
                    enterFrom={'opacity-0'}
                    enterTo={'opacity-100'}
                    leave={'ease-in duration-100'}
                    leaveFrom={'opacity-100'}
                    leaveTo={'opacity-0'}
                >
                    <div className={'fixed inset-0 bg-black/60 backdrop-blur-md'} aria-hidden={'true'} />
                </Transition.Child>

                <div className={'fixed inset-0 overflow-y-auto p-4 sm:p-6'}>
                    <div className={'flex min-h-full items-center justify-center'}>
                        <Transition.Child
                            as={Fragment}
                            enter={'ease-out duration-150'}
                            enterFrom={'opacity-0 scale-95'}
                            enterTo={'opacity-100 scale-100'}
                            leave={'ease-in duration-100'}
                            leaveFrom={'opacity-100 scale-100'}
                            leaveTo={'opacity-0 scale-95'}
                        >
                            <HDialog.Panel
                                className={classNames(
                                    'w-full rounded-xl bg-[#121215]/90 backdrop-blur-2xl border border-white/10 shadow-2xl overflow-hidden text-start',
                                    sizeClasses[size]
                                )}
                            >
                                <div
                                    className={
                                        'flex items-start justify-between gap-4 px-5 py-3.5 border-b border-white/10'
                                    }
                                >
                                    <div className={'min-w-0'}>
                                        <HDialog.Title className={'text-base font-semibold text-[#ededed]'}>
                                            {title}
                                        </HDialog.Title>
                                        {description && (
                                            <HDialog.Description className={'mt-0.5 text-sm text-[#888888]'}>
                                                {description}
                                            </HDialog.Description>
                                        )}
                                    </div>
                                    <button
                                        type={'button'}
                                        onClick={onClose}
                                        aria-label={t('common.close', 'Close')}
                                        className={
                                            'rounded-lg p-1 text-white/50 hover:bg-white/10 hover:text-white transition-colors focus:outline-none focus:ring-2 focus:ring-white/25'
                                        }
                                    >
                                        <XIcon className={'h-5 w-5'} />
                                    </button>
                                </div>
                                <div className={'px-5 py-4 max-h-[75vh] overflow-y-auto'}>{children}</div>
                                {footer && (
                                    <div
                                        className={
                                            'px-5 py-3 border-t border-white/10 bg-[#08080a] flex items-center justify-end gap-2'
                                        }
                                    >
                                        {footer}
                                    </div>
                                )}
                            </HDialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </HDialog>
        </Transition>
    );
};

export const AdminCheckbox: React.FC<{
    id?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
    description?: string;
    disabled?: boolean;
}> = ({ id, checked, onChange, label, description, disabled }) => (
    <div className={classNames('flex items-start gap-3 select-none', disabled && 'opacity-50 cursor-not-allowed')}>
        <button
            id={id}
            type={'button'}
            role={'checkbox'}
            aria-checked={checked}
            disabled={disabled}
            onClick={() => !disabled && onChange(!checked)}
            className={classNames(
                'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition focus:outline-none focus:ring-2 focus:ring-white/25',
                checked
                    ? 'bg-[#ffffff] text-[#000000] ring-1 ring-inset ring-[#ffffff]'
                    : 'bg-white/10 text-transparent ring-1 ring-inset ring-white/15 hover:bg-white/15'
            )}
        >
            <svg viewBox={'0 0 14 14'} fill={'none'} className={'h-3.5 w-3.5'} aria-hidden={'true'}>
                <path
                    d={'M3 7.5L5.75 10.25L11 4'}
                    stroke={'currentColor'}
                    strokeWidth={2.5}
                    strokeLinecap={'round'}
                    strokeLinejoin={'round'}
                />
            </svg>
        </button>
        <div
            onClick={() => !disabled && onChange(!checked)}
            className={classNames('min-w-0', !disabled && 'cursor-pointer')}
        >
            <span className={'block text-sm font-medium text-white'}>{label}</span>
            {description && <span className={'block text-sm text-white/50 mt-0.5'}>{description}</span>}
        </div>
    </div>
);

export const AdminAlert: React.FC<{
    type: 'error' | 'success' | 'info' | 'warning';
    message: string;
    onDismiss?: () => void;
    className?: string;
}> = ({ type, message, onDismiss, className }) => {
    const { t } = useTranslation('ui');
    const borderByType = {
        error: 'border-[#3d1519] bg-[#120708] text-[#ff6166]',
        success: 'border-[#163822] bg-[#07120b] text-[#4ade80]',
        warning: 'border-[#3d2e12] bg-[#120e06] text-[#f5a623]',
        info: 'border-[#1f1f1f] bg-[#0a0a0a] text-[#ededed]',
    };

    return (
        <div
            role={type === 'error' ? 'alert' : 'status'}
            className={classNames(
                'flex items-start justify-between gap-3 px-4 py-3 border rounded-lg text-sm',
                borderByType[type],
                className
            )}
        >
            <span>{message}</span>
            {onDismiss && (
                <button
                    type={'button'}
                    onClick={onDismiss}
                    className={'text-sm opacity-70 hover:opacity-100 underline shrink-0'}
                >
                    {t('common.close', 'Close')}
                </button>
            )}
        </div>
    );
};

export const AdminPagination: React.FC<{
    currentPage: number;
    totalPages: number;
    total: number;
    perPage?: number;
    onPageChange: (page: number) => void;
}> = ({ currentPage, totalPages, total, onPageChange }) => {
    const { t } = useTranslation('ui');
    if (totalPages <= 1 && total === 0) return null;

    return (
        <div
            className={
                'px-5 py-3 border-t border-[#1f1f1f] bg-[#0a0a0a] rounded-b-xl flex items-center justify-between gap-4 text-sm'
            }
        >
            <span className={'text-[#888888] tabular-nums'}>
                <span className={'text-[#ededed]'}>
                    {t('common.page_of', {
                        current: currentPage,
                        total: Math.max(1, totalPages),
                        defaultValue: `Page ${currentPage} of ${Math.max(1, totalPages)}`,
                    })}
                </span>
                <span className={'mx-2 text-[#333333]'}>|</span>
                <span className={'text-[#ededed]'}>{total}</span> {t('common.total', 'Total').toLowerCase()}
            </span>
            {totalPages > 1 && (
                <div className={'flex items-center gap-1.5'}>
                    <AdminButton
                        variant={'secondary'}
                        size={'sm'}
                        disabled={currentPage <= 1}
                        onClick={() => onPageChange(currentPage - 1)}
                    >
                        {t('common.previous', 'Previous')}
                    </AdminButton>
                    <AdminButton
                        variant={'secondary'}
                        size={'sm'}
                        disabled={currentPage >= totalPages}
                        onClick={() => onPageChange(currentPage + 1)}
                    >
                        {t('common.next', 'Next')}
                    </AdminButton>
                </div>
            )}
        </div>
    );
};

export const AdminConfirmModal: React.FC<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    danger?: boolean;
    loading?: boolean;
    onClose: () => void;
    onConfirm: () => void;
}> = ({ open, title, description, confirmLabel, danger = true, loading, onClose, onConfirm }) => {
    const { t } = useTranslation('ui');
    const resolvedConfirmLabel = confirmLabel ?? t('common.confirm', 'Confirm');
    const cancelRef = useRef<HTMLButtonElement>(null);

    return (
        <AnimatePresence>
            {open && (
                <HDialog
                    static
                    open={open}
                    initialFocus={cancelRef}
                    onClose={() => !loading && onClose()}
                    className={'relative z-50'}
                >
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className={'fixed inset-0 bg-black/60 backdrop-blur-md'}
                        aria-hidden={'true'}
                    />
                    <div className={'fixed inset-0 flex items-center justify-center p-4'}>
                        <HDialog.Panel
                            as={motion.div}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 6 }}
                            transition={{ duration: 0.15 }}
                            className={
                                'w-full max-w-md bg-[#121215]/90 backdrop-blur-2xl border border-white/10 rounded-xl overflow-hidden shadow-2xl text-start'
                            }
                        >
                            <div className={'p-6'}>
                                <HDialog.Title className={'text-base font-semibold text-[#ededed]'}>
                                    {title}
                                </HDialog.Title>
                                <HDialog.Description className={'mt-2 text-sm text-[#888888] leading-relaxed'}>
                                    {description}
                                </HDialog.Description>
                            </div>
                            <div
                                className={
                                    'px-6 py-3.5 border-t border-white/10 bg-[#08080a] flex items-center justify-end gap-2'
                                }
                            >
                                <AdminButton
                                    ref={cancelRef}
                                    variant={'secondary'}
                                    size={'sm'}
                                    disabled={loading}
                                    onClick={onClose}
                                >
                                    {t('common.cancel', 'Cancel')}
                                </AdminButton>
                                <AdminButton
                                    variant={danger ? 'danger' : 'primary'}
                                    size={'sm'}
                                    loading={loading}
                                    onClick={onConfirm}
                                >
                                    {resolvedConfirmLabel}
                                </AdminButton>
                            </div>
                        </HDialog.Panel>
                    </div>
                </HDialog>
            )}
        </AnimatePresence>
    );
};

export const AdminAccordion: React.FC<{
    title: string;
    subtitle?: string;
    open?: boolean;
    onToggle?: () => void;
    children: React.ReactNode;
}> = ({ title, subtitle, open: controlledOpen, onToggle, children }) => {
    const isControlled = controlledOpen !== undefined;

    return (
        <Disclosure
            as={'div'}
            defaultOpen={controlledOpen}
            className={'rounded-xl bg-white/[0.05] backdrop-blur-md divide-y divide-white/[0.06] mb-3 last:mb-0'}
        >
            {({ open: internalOpen }) => {
                const isOpen = isControlled ? controlledOpen : internalOpen;
                return (
                    <>
                        <Disclosure.Button
                            type={'button'}
                            onClick={() => onToggle && onToggle()}
                            className={
                                'w-full px-5 py-3.5 flex items-center justify-between gap-4 text-start hover:bg-white/[0.04] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/25 rounded-xl'
                            }
                        >
                            <div className={'min-w-0'}>
                                <div className={'text-sm font-medium text-white'}>{title}</div>
                                {subtitle && <div className={'text-sm text-white/50 mt-0.5'}>{subtitle}</div>}
                            </div>
                            <ChevronDownIcon
                                className={classNames(
                                    'h-5 w-5 text-white/50 shrink-0 transition-transform duration-150',
                                    isOpen && 'rotate-180'
                                )}
                                aria-hidden={'true'}
                            />
                        </Disclosure.Button>
                        <Transition
                            show={isOpen}
                            enter={'transition duration-150 ease-out'}
                            enterFrom={'opacity-0 -translate-y-1'}
                            enterTo={'opacity-100 translate-y-0'}
                            leave={'transition duration-100 ease-in'}
                            leaveFrom={'opacity-100 translate-y-0'}
                            leaveTo={'opacity-0 -translate-y-1'}
                        >
                            <Disclosure.Panel static className={'px-5 pb-5 pt-3 text-sm text-white/50'}>
                                {children}
                            </Disclosure.Panel>
                        </Transition>
                    </>
                );
            }}
        </Disclosure>
    );
};

export function useUrlQuery(): {
    params: URLSearchParams;
    getParam: (key: string, fallback?: string) => string;
    setParams: (updates: Record<string, string | number | null | undefined>, replace?: boolean) => void;
} {
    const location = useLocation();
    const history = useHistory();
    const params = React.useMemo(() => new URLSearchParams(location.search), [location.search]);

    const getParam = useCallback(
        (key: string, fallback = '') => {
            return params.get(key) ?? fallback;
        },
        [params]
    );

    const setParams = useCallback(
        (updates: Record<string, string | number | null | undefined>, replace = false) => {
            const next = new URLSearchParams(location.search);
            Object.entries(updates).forEach(([key, value]) => {
                if (value === null || value === undefined || value === '') {
                    next.delete(key);
                } else {
                    next.set(key, String(value));
                }
            });
            const search = next.toString();
            const target = `${location.pathname}${search ? `?${search}` : ''}`;
            if (replace) {
                history.replace(target);
            } else {
                history.push(target);
            }
        },
        [history, location.pathname, location.search]
    );

    return { params, getParam, setParams };
}

export function extractApiErrors(error: any): {
    message: string;
    fields: Record<string, string>;
} {
    const fields: Record<string, string> = {};
    const data = error?.response?.data;

    if (data?.errors) {
        if (Array.isArray(data.errors)) {
            data.errors.forEach((err: any) => {
                const field = err?.meta?.field || err?.source?.field;
                if (field && err?.detail && !fields[field]) {
                    fields[field] = err.detail;
                }
            });
        } else if (typeof data.errors === 'object') {
            Object.entries(data.errors).forEach(([field, messages]) => {
                if (Array.isArray(messages) && messages.length > 0) {
                    fields[field] = String(messages[0]);
                } else if (typeof messages === 'string') {
                    fields[field] = messages;
                }
            });
        }
    }

    const message = data?.message || httpErrorToHuman(error) || 'An unexpected error occurred.';

    return { message, fields };
}

export function formatMb(mb: number): string {
    if (!Number.isFinite(mb) || mb <= 0) return '0 MB';
    if (mb >= 1024) {
        const gb = mb / 1024;
        return `${gb >= 100 ? gb.toFixed(0) : gb.toFixed(1)} GB`;
    }
    return `${Math.round(mb)} MB`;
}

export function useDocumentTitle(title: string): void {
    useEffect(() => {
        const siteName = store.getState().settings.data?.name || 'NeoDesigns Hosting';
        document.title = `${title} - ${siteName}`;
    }, [title]);
}
