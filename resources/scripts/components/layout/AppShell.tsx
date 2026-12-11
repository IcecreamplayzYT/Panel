import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useStoreState } from 'easy-peasy';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { MenuIcon, SearchIcon } from '@heroicons/react/outline';
import { ApplicationStore } from '@/state';
import useEventListener from '@/plugins/useEventListener';
import SearchModal from '@/components/dashboard/search/SearchModal';
import UnifiedSidebar, { BrandMark, ShellContext } from '@/components/layout/UnifiedSidebar';
import { isRtlLocale } from '@/lib/rtl';
import classNames from 'classnames';

export interface AppShellProps {
    context?: ShellContext;
    title?: string;
    subtitle?: string;
    headerActions?: React.ReactNode;
    children: React.ReactNode;
}

const SIDEBAR_STORAGE_KEY = 'nd:sidebar:collapsed';

const readCollapsedState = (): boolean => {
    try {
        return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1';
    } catch {
        return false;
    }
};

export const AppShell: React.FC<AppShellProps> = ({ context, title, subtitle, headerActions, children }) => {
    const { t, i18n } = useTranslation('ui');
    const shouldReduceMotion = useReducedMotion();
    const siteName = useStoreState((state: ApplicationStore) => state.settings.data?.name) || t('auth.brand_name');
    const isRtl =
        isRtlLocale(i18n.language) || (typeof document !== 'undefined' && document.documentElement.dir === 'rtl');

    const [collapsed, setCollapsed] = useState<boolean>(readCollapsedState);
    const [mobileOpen, setMobileOpen] = useState<boolean>(false);
    const [searchOpen, setSearchOpen] = useState<boolean>(false);

    const toggleCollapse = useCallback(() => {
        setCollapsed((prev) => {
            const next = !prev;
            try {
                window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? '1' : '0');
            } catch {
                // ignore storage errors
            }
            return next;
        });
    }, []);

    useEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Escape' && mobileOpen) {
            setMobileOpen(false);
            return;
        }

        const key = e.key.toLowerCase();
        const isCtrlOrCmdSlash = (e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === '/' || e.code === 'Slash');
        const isCmdK = (e.metaKey || e.ctrlKey) && key === 'k';

        if (!searchOpen && (isCtrlOrCmdSlash || isCmdK)) {
            e.preventDefault();
            setSearchOpen(true);
            return;
        }

        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase() || '';
        const isEditable = tag === 'input' || tag === 'textarea' || tag === 'select' || !!target?.isContentEditable;
        if (isEditable) return;

        const isPlainF = key === 'f' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey;

        if (!searchOpen && isPlainF) {
            e.preventDefault();
            setSearchOpen(true);
        }
    });

    useEffect(() => {
        if (!mobileOpen) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prevOverflow;
        };
    }, [mobileOpen]);

    const drawerOffset = isRtl ? 240 : -240;

    return (
        <div className={'min-h-screen w-full flex flex-col md:flex-row bg-[#000000] text-[#ededed]'}>
            {searchOpen && <SearchModal appear visible={searchOpen} onDismissed={() => setSearchOpen(false)} />}

            {/* Mobile Top Header */}
            <header
                className={
                    'md:hidden sticky top-0 z-30 h-14 flex items-center justify-between px-4 border-b border-[#1f1f1f] bg-[#000000]'
                }
            >
                <div className={'flex items-center gap-3 min-w-0'}>
                    <button
                        type={'button'}
                        onClick={() => setMobileOpen(true)}
                        aria-label={t('nav.open_menu')}
                        className={
                            'p-1.5 rounded-md text-[#888888] hover:text-[#ededed] hover:bg-[#111111] transition-colors'
                        }
                    >
                        <MenuIcon className={'w-5 h-5'} />
                    </button>
                    <Link to={'/'} className={'flex items-center gap-2 no-underline text-[#ededed] min-w-0'}>
                        <BrandMark />
                        <span className={'text-sm font-medium tracking-tight truncate'}>{siteName}</span>
                    </Link>
                </div>

                <button
                    type={'button'}
                    onClick={() => setSearchOpen(true)}
                    aria-label={t('common.search')}
                    className={
                        'flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/10 bg-white/5 text-xs text-[#a1a1aa] hover:text-white hover:bg-white/10 transition-colors'
                    }
                >
                    <SearchIcon className={'w-3.5 h-3.5'} />
                    <span>{t('common.search')}</span>
                </button>
            </header>

            {/* Desktop Sticky Sidebar */}
            <div className={'hidden md:block sticky top-0 h-screen flex-shrink-0 z-20'}>
                <UnifiedSidebar
                    context={context}
                    collapsed={collapsed}
                    onToggleCollapse={toggleCollapse}
                    onOpenSearch={() => setSearchOpen(true)}
                />
            </div>

            {/* Mobile Slide-Over Drawer */}
            <AnimatePresence>
                {mobileOpen && (
                    <div className={classNames('md:hidden fixed inset-0 z-40 flex', isRtl && 'justify-end')}>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: shouldReduceMotion ? 0 : 0.15 }}
                            onClick={() => setMobileOpen(false)}
                            className={'fixed inset-0 bg-black/75'}
                            aria-hidden={'true'}
                        />
                        <motion.div
                            initial={shouldReduceMotion ? { x: 0 } : { x: drawerOffset }}
                            animate={{ x: 0 }}
                            exit={shouldReduceMotion ? { x: 0 } : { x: drawerOffset }}
                            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
                            className={'relative z-10 h-full'}
                        >
                            <UnifiedSidebar
                                context={context}
                                collapsed={false}
                                onToggleCollapse={toggleCollapse}
                                onOpenSearch={() => {
                                    setMobileOpen(false);
                                    setSearchOpen(true);
                                }}
                                onNavigate={() => setMobileOpen(false)}
                                isMobileDrawer
                                onCloseMobile={() => setMobileOpen(false)}
                            />
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Main Content Canvas */}
            <main className={'flex-1 min-w-0 w-full flex flex-col bg-[#000000] overflow-x-hidden'}>
                {(title || headerActions) && (
                    <div
                        className={
                            'border-b border-[#1f1f1f] px-4 sm:px-8 py-4 flex items-center justify-between gap-4'
                        }
                    >
                        <div className={'min-w-0'}>
                            {title && <h1 className={'text-lg font-medium text-[#ededed] truncate'}>{title}</h1>}
                            {subtitle && <p className={'text-xs text-[#888888] mt-0.5 truncate'}>{subtitle}</p>}
                        </div>
                        {headerActions && (
                            <div className={'flex items-center gap-2 flex-shrink-0'}>{headerActions}</div>
                        )}
                    </div>
                )}
                <div className={'flex-1 min-w-0 w-full'}>{children}</div>
            </main>
        </div>
    );
};

export default AppShell;
