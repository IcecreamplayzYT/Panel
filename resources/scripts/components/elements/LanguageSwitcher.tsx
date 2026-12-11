import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import ReactDOM from 'react-dom';
import { Combobox, Transition } from '@headlessui/react';
import { CheckIcon, ChevronDownIcon, GlobeAltIcon, SearchIcon } from '@heroicons/react/outline';
import { useTranslation } from 'react-i18next';
import { useStoreState } from 'easy-peasy';
import classNames from 'classnames';
import { ApplicationStore } from '@/state';
import { changePanelLanguage, FALLBACK_LANGUAGES } from '@/lib/rtl';
import { LanguageOption } from '@/state/settings';

export interface LanguageSwitcherProps {
    compact?: boolean;
    fullWidth?: boolean;
    align?: 'start' | 'end';
    className?: string;
    onChanged?: (code: string) => void;
}

const DropdownComboboxPortal: React.FC<{
    open: boolean;
    buttonRef: React.RefObject<HTMLButtonElement>;
    align: 'start' | 'end';
    languages: LanguageOption[];
    query: string;
    onQueryChange: (q: string) => void;
    searchPlaceholder: string;
    noResultsLabel: string;
}> = ({ open, buttonRef, align, languages, query, onQueryChange, searchPlaceholder, noResultsLabel }) => {
    const inputRef = useRef<HTMLInputElement>(null);
    const [pos, setPos] = useState<{ top: number; left: number; width: number; flipUp: boolean } | null>(null);

    useEffect(() => {
        if (!open) {
            onQueryChange('');
            return;
        }

        const computePos = () => {
            const el = buttonRef.current;
            if (!el) return;
            const rect = el.getBoundingClientRect();
            const popoverWidth = Math.max(rect.width, 224);
            const spaceBelow = window.innerHeight - rect.bottom;
            const flipUp = spaceBelow < 320 && rect.top > spaceBelow;
            const isRtl = document.documentElement.dir === 'rtl';

            let left = rect.left;
            if ((align === 'end' && !isRtl) || (align === 'start' && isRtl)) {
                left = rect.right - popoverWidth;
            }
            left = Math.max(8, Math.min(left, window.innerWidth - popoverWidth - 8));

            setPos({
                top: flipUp ? rect.top - 6 : rect.bottom + 6,
                left,
                width: popoverWidth,
                flipUp,
            });
        };

        computePos();
        const focusTimer = setTimeout(() => {
            inputRef.current?.focus();
        }, 20);
        window.addEventListener('resize', computePos);
        window.addEventListener('scroll', computePos, true);
        return () => {
            clearTimeout(focusTimer);
            window.removeEventListener('resize', computePos);
            window.removeEventListener('scroll', computePos, true);
        };
    }, [open, buttonRef, align]);

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return languages;
        return languages.filter((lang) => lang.name.toLowerCase().includes(q) || lang.code.toLowerCase().includes(q));
    }, [languages, query]);

    if (!open || !pos || typeof document === 'undefined') {
        return null;
    }

    return ReactDOM.createPortal(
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
            <div
                style={{
                    position: 'fixed',
                    top: pos.top,
                    left: pos.left,
                    width: pos.width,
                    transform: pos.flipUp ? 'translateY(-100%)' : undefined,
                    zIndex: 9999,
                }}
            >
                <div
                    className={
                        'rounded-xl border border-white/10 bg-[#18181b]/90 backdrop-blur-2xl shadow-2xl overflow-hidden'
                    }
                >
                    <div className={'p-1.5 border-b border-white/[0.08]'}>
                        <div className={'relative flex items-center'}>
                            <SearchIcon
                                style={{ insetInlineStart: '0.625rem' }}
                                className={'pointer-events-none absolute w-3.5 h-3.5 text-white/40'}
                            />
                            <Combobox.Input
                                ref={inputRef}
                                value={query}
                                onChange={(e) => onQueryChange(e.target.value)}
                                displayValue={() => query}
                                placeholder={searchPlaceholder}
                                spellCheck={false}
                                style={{ paddingInlineStart: '2rem', paddingInlineEnd: '0.625rem' }}
                                className={
                                    'w-full rounded-lg border-none bg-white/[0.06] py-1.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-white/25'
                                }
                            />
                        </div>
                    </div>
                    <Combobox.Options static className={'max-h-64 w-full overflow-auto p-1 focus:outline-none'}>
                        {filtered.length === 0 ? (
                            <div className={'px-3 py-2 text-sm text-white/40 text-center'}>{noResultsLabel}</div>
                        ) : (
                            filtered.map((lang) => (
                                <Combobox.Option
                                    key={lang.code}
                                    value={lang.code}
                                    className={({ active }) =>
                                        classNames(
                                            'flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-sm cursor-pointer select-none transition-colors',
                                            active ? 'bg-white/10 text-white' : 'text-white/90'
                                        )
                                    }
                                >
                                    {({ selected }) => (
                                        <>
                                            <span dir={lang.rtl ? 'rtl' : 'ltr'} className={'truncate'}>
                                                {lang.name}
                                            </span>
                                            <span className={'flex items-center gap-1.5 shrink-0'}>
                                                <span className={'text-xs font-mono text-white/40 uppercase'}>
                                                    {lang.code}
                                                </span>
                                                {selected && <CheckIcon className={'w-4 h-4 text-white'} />}
                                            </span>
                                        </>
                                    )}
                                </Combobox.Option>
                            ))
                        )}
                    </Combobox.Options>
                </div>
            </div>
        </Transition>,
        document.body
    );
};

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
    compact = false,
    fullWidth = false,
    align = 'start',
    className,
    onChanged,
}) => {
    const { t, i18n } = useTranslation('ui');
    const configured = useStoreState((state: ApplicationStore) => state.settings.data?.languages);
    const languages: LanguageOption[] = useMemo(
        () => (configured && configured.length > 0 ? configured : FALLBACK_LANGUAGES),
        [configured]
    );

    const activeCode = (i18n.language || 'en').toLowerCase().split(/[-_]/)[0];
    const activeLang = useMemo(
        () => languages.find((l) => l.code === activeCode) || languages[0],
        [languages, activeCode]
    );

    const buttonRef = useRef<HTMLButtonElement>(null);
    const [query, setQuery] = useState('');
    const [saving, setSaving] = useState(false);

    const handleChange = async (code: string) => {
        if (!code || code === activeCode) return;
        setSaving(true);
        try {
            await changePanelLanguage(code);
            setQuery('');
            onChanged?.(code);
        } catch (err) {
            console.error(err);
        } finally {
            setSaving(false);
        }
    };

    return (
        <Combobox value={activeCode} onChange={handleChange} disabled={saving}>
            {({ open }) => (
                <div className={classNames('relative', fullWidth ? 'w-full' : 'inline-block', className)}>
                    <Combobox.Button
                        ref={buttonRef}
                        aria-label={t('common.language')}
                        className={classNames(
                            'flex items-center justify-between gap-2 rounded-lg border-none text-sm text-[#ededed] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white/25 disabled:opacity-50',
                            compact
                                ? 'px-2.5 py-1.5 bg-white/[0.05] hover:bg-white/10 ring-1 ring-inset ring-white/10'
                                : 'w-full px-3 py-2 bg-white/[0.06] hover:bg-white/10',
                            fullWidth && 'w-full'
                        )}
                    >
                        <span className={'flex items-center gap-2 min-w-0 flex-1 text-start'}>
                            <GlobeAltIcon className={'w-4 h-4 text-[#a1a1aa] shrink-0'} />
                            <span dir={activeLang.rtl ? 'rtl' : 'ltr'} className={'truncate'}>
                                {activeLang.name}
                            </span>
                        </span>
                        <ChevronDownIcon className={'w-3.5 h-3.5 text-[#888888] shrink-0'} />
                    </Combobox.Button>

                    <DropdownComboboxPortal
                        open={open}
                        buttonRef={buttonRef}
                        align={align}
                        languages={languages}
                        query={query}
                        onQueryChange={setQuery}
                        searchPlaceholder={t('common.search')}
                        noResultsLabel={t('common.no_results')}
                    />
                </div>
            )}
        </Combobox>
    );
};

export default LanguageSwitcher;
