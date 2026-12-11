import React, { useMemo, useState } from 'react';
import { Link, matchPath, useLocation } from 'react-router-dom';
import { useStoreState } from 'easy-peasy';
import { useTranslation } from 'react-i18next';
import {
    ArchiveIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ChipIcon,
    ClockIcon,
    CogIcon,
    CollectionIcon,
    CubeIcon,
    DatabaseIcon,
    DocumentTextIcon,
    ExternalLinkIcon,
    FolderIcon,
    GlobeAltIcon,
    KeyIcon,
    LocationMarkerIcon,
    LogoutIcon,
    PlayIcon,
    SearchIcon,
    ServerIcon,
    ShieldCheckIcon,
    TerminalIcon,
    UserCircleIcon,
    UsersIcon,
    ViewGridIcon,
    XIcon,
} from '@heroicons/react/outline';
import classNames from 'classnames';
import styled from 'styled-components/macro';
import { ApplicationStore } from '@/state';
import { ServerContext } from '@/state/server';
import routes from '@/routers/routes';
import Can from '@/components/elements/Can';
import Avatar from '@/components/Avatar';
import LanguageSwitcher from '@/components/elements/LanguageSwitcher';
import http from '@/api/http';

export type ShellContext = 'client' | 'server' | 'admin';

export interface UnifiedSidebarProps {
    context?: ShellContext;
    collapsed: boolean;
    onToggleCollapse: () => void;
    onOpenSearch: () => void;
    onNavigate?: () => void;
    isMobileDrawer?: boolean;
    onCloseMobile?: () => void;
}

interface NavItemProps {
    to: string;
    label: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    exact?: boolean;
    collapsed?: boolean;
    onNavigate?: () => void;
}

const SERVER_ICON_MAP: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
    '/': TerminalIcon,
    '/files': FolderIcon,
    '/databases': DatabaseIcon,
    '/schedules': ClockIcon,
    '/users': UsersIcon,
    '/backups': ArchiveIcon,
    '/network': GlobeAltIcon,
    '/startup': PlayIcon,
    '/settings': CogIcon,
    '/activity': DocumentTextIcon,
};

const SERVER_LABEL_KEY_MAP: Record<string, string> = {
    '/': 'nav.console',
    '/files': 'nav.files',
    '/databases': 'nav.databases',
    '/schedules': 'nav.schedules',
    '/users': 'nav.users',
    '/backups': 'nav.backups',
    '/network': 'nav.network',
    '/startup': 'nav.startup',
    '/settings': 'nav.settings_nav',
    '/activity': 'nav.activity',
};

const ACCOUNT_ICON_MAP: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
    '/': UserCircleIcon,
    '/api': KeyIcon,
    '/ssh': ShieldCheckIcon,
    '/activity': DocumentTextIcon,
};

const ACCOUNT_LABEL_KEY_MAP: Record<string, string> = {
    '/': 'nav.account',
    '/api': 'nav.api_credentials',
    '/ssh': 'nav.ssh_keys',
    '/activity': 'nav.activity',
};

const ADMIN_NAV_ITEMS: Array<{
    to: string;
    labelKey: string;
    fallbackLabel: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
    exact?: boolean;
}> = [
    { to: '/admin', labelKey: 'nav.overview', fallbackLabel: 'Overview', icon: ViewGridIcon, exact: true },
    { to: '/admin/settings', labelKey: 'nav.settings_nav', fallbackLabel: 'Settings', icon: CogIcon },
    { to: '/admin/api', labelKey: 'nav.application_api', fallbackLabel: 'API Keys', icon: KeyIcon },
    { to: '/admin/locations', labelKey: 'nav.locations', fallbackLabel: 'Locations', icon: LocationMarkerIcon },
    { to: '/admin/nodes', labelKey: 'nav.nodes', fallbackLabel: 'Nodes', icon: ChipIcon },
    { to: '/admin/servers', labelKey: 'nav.servers', fallbackLabel: 'Servers', icon: ServerIcon },
    { to: '/admin/users', labelKey: 'nav.users', fallbackLabel: 'Users', icon: UsersIcon },
    { to: '/admin/databases', labelKey: 'nav.databases', fallbackLabel: 'Databases', icon: DatabaseIcon },
    { to: '/admin/nests', labelKey: 'nav.nests', fallbackLabel: 'Nests', icon: CollectionIcon },
    { to: '/admin/mounts', labelKey: 'nav.mounts', fallbackLabel: 'Mounts', icon: CubeIcon },
];

const SidebarNavItem: React.FC<NavItemProps> = ({
    to,
    label,
    icon: Icon,
    exact = false,
    collapsed = false,
    onNavigate,
}) => {
    const location = useLocation();
    const isActive = !!matchPath(location.pathname, { path: to, exact });

    return (
        <Link
            to={to}
            onClick={onNavigate}
            title={collapsed ? label : undefined}
            className={classNames(
                'group flex items-center gap-2.5 rounded-md text-sm no-underline transition-colors duration-150',
                collapsed ? 'w-9 h-9 mx-auto justify-center' : 'px-2.5 py-2',
                isActive
                    ? 'bg-[#1a1a1a] text-[#ededed] font-medium'
                    : 'text-[#888888] hover:text-[#ededed] hover:bg-[#111111]'
            )}
        >
            <Icon
                className={classNames(
                    'w-4 h-4 flex-shrink-0 transition-colors duration-150',
                    isActive ? 'text-[#ededed]' : 'text-[#888888] group-hover:text-[#ededed]'
                )}
            />
            {!collapsed && (
                <>
                    <span className={'truncate flex-1 text-start'}>{label}</span>
                    <ChevronRightIcon
                        className={classNames(
                            'w-3.5 h-3.5 flex-shrink-0 transition-colors duration-150 rtl-flip',
                            isActive ? 'text-[#ededed]' : 'text-[#3a3a3a] group-hover:text-[#888888]'
                        )}
                    />
                </>
            )}
        </Link>
    );
};

interface SectionHeaderProps {
    label: string;
    expanded: boolean;
    onToggle: () => void;
    collapsed: boolean;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ label, expanded, onToggle, collapsed }) => {
    if (collapsed) {
        return <div className={'my-2 border-t border-[#1f1f1f]'} />;
    }

    return (
        <button
            type={'button'}
            onClick={onToggle}
            className={
                'w-full flex items-center justify-between px-2.5 pt-4 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-[#666666] hover:text-[#888888] transition-colors'
            }
        >
            <span className={'truncate'}>{label}</span>
            <ChevronDownIcon
                className={classNames('w-3.5 h-3.5 transition-transform duration-150', !expanded && '-rotate-90')}
            />
        </button>
    );
};

const ServerSidebarSection: React.FC<{
    collapsed: boolean;
    rootAdmin: boolean;
    onNavigate?: () => void;
}> = ({ collapsed, rootAdmin, onNavigate }) => {
    const { t } = useTranslation('ui');
    const server = ServerContext.useStoreState((state) => state.server.data);
    const [expanded, setExpanded] = useState(true);

    if (!server) {
        return null;
    }

    const baseUrl = `/server/${server.id}`;
    const toServerPath = (path: string) => (path === '/' ? baseUrl : `${baseUrl}/${path.replace(/^\/+/, '')}`);

    return (
        <div>
            {!collapsed ? (
                <button
                    type={'button'}
                    onClick={() => setExpanded((v) => !v)}
                    className={
                        'w-full flex items-center justify-between px-2.5 pt-4 pb-1.5 text-[11px] font-medium uppercase tracking-wider text-[#666666] hover:text-[#888888] transition-colors'
                    }
                >
                    <span className={'truncate'} title={server.name}>
                        {server.name}
                    </span>
                    <ChevronDownIcon
                        className={classNames(
                            'w-3.5 h-3.5 flex-shrink-0 transition-transform duration-150',
                            !expanded && '-rotate-90'
                        )}
                    />
                </button>
            ) : (
                <div className={'my-2 border-t border-[#1f1f1f]'} />
            )}
            {(expanded || collapsed) && (
                <div className={'space-y-0.5'}>
                    {routes.server
                        .filter((route) => !!route.name)
                        .map((route) => {
                            const Icon = SERVER_ICON_MAP[route.path] || TerminalIcon;
                            const labelKey = SERVER_LABEL_KEY_MAP[route.path];
                            const label = labelKey ? t(labelKey, { defaultValue: route.name! }) : route.name!;
                            const item = (
                                <SidebarNavItem
                                    key={route.path}
                                    to={toServerPath(route.path)}
                                    label={label}
                                    icon={Icon}
                                    exact={route.exact}
                                    collapsed={collapsed}
                                    onNavigate={onNavigate}
                                />
                            );

                            return route.permission ? (
                                <Can key={route.path} action={route.permission} matchAny>
                                    {item}
                                </Can>
                            ) : (
                                item
                            );
                        })}
                    {rootAdmin && server.internalId && (
                        <Link
                            to={`/admin/servers/view/${server.internalId}`}
                            onClick={onNavigate}
                            title={collapsed ? t('nav.administration') : undefined}
                            className={classNames(
                                'group flex items-center gap-2.5 rounded-md text-sm text-[#888888] hover:text-[#ededed] hover:bg-[#111111] no-underline transition-colors duration-150',
                                collapsed ? 'w-9 h-9 mx-auto justify-center' : 'px-2.5 py-2'
                            )}
                        >
                            <ExternalLinkIcon
                                className={'w-4 h-4 flex-shrink-0 text-[#888888] group-hover:text-[#ededed] rtl-flip'}
                            />
                            {!collapsed && (
                                <span className={'truncate flex-1 text-start'}>{t('nav.administration')}</span>
                            )}
                        </Link>
                    )}
                </div>
            )}
        </div>
    );
};

const SidebarNav = styled.nav`
    scrollbar-width: thin;
    scrollbar-color: #262626 transparent;

    &::-webkit-scrollbar {
        width: 4px;
    }

    &::-webkit-scrollbar-thumb {
        background-color: #262626;
        border-radius: 9999px;
        border: none;
    }
`;

export const BrandMark: React.FC<{ className?: string }> = ({ className }) => (
    <img
        src={'/assets/images/neodesigns-logo.png?v=2'}
        alt={'NeoDesigns Hosting'}
        className={classNames('h-3.5 w-auto object-contain flex-shrink-0 select-none', className)}
    />
);

export const UnifiedSidebar: React.FC<UnifiedSidebarProps> = ({
    context,
    collapsed,
    onToggleCollapse,
    onOpenSearch,
    onNavigate,
    isMobileDrawer = false,
    onCloseMobile,
}) => {
    const { t } = useTranslation('ui');
    const location = useLocation();
    const siteName = useStoreState((state: ApplicationStore) => state.settings.data?.name) || t('auth.brand_name');
    const user = useStoreState((state: ApplicationStore) => state.user.data);
    const rootAdmin = !!user?.rootAdmin;

    const resolvedContext: ShellContext = useMemo(() => {
        if (context) return context;
        if (location.pathname.startsWith('/admin')) return 'admin';
        if (location.pathname.startsWith('/server')) return 'server';
        return 'client';
    }, [context, location.pathname]);

    const [accountOpen, setAccountOpen] = useState<boolean>(
        () => resolvedContext === 'client' || location.pathname.startsWith('/account')
    );
    const [adminOpen, setAdminOpen] = useState<boolean>(() => resolvedContext === 'admin');
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const onTriggerLogout = () => {
        if (isLoggingOut) return;
        setIsLoggingOut(true);
        http.post('/auth/logout').finally(() => {
            window.location.href = '/auth/login';
        });
    };

    const effectiveCollapsed = isMobileDrawer ? false : collapsed;
    const isMac =
        typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
    const shortcutLabel = isMac ? '⌘/' : 'Ctrl+/';

    return (
        <aside
            className={classNames(
                'flex flex-col h-full bg-[#000000] border-e border-[#1f1f1f] select-none transition-all duration-150',
                effectiveCollapsed ? 'w-16' : 'w-60'
            )}
        >
            {/* Top Brand Row */}
            <div
                className={classNames(
                    'h-14 flex items-center border-b border-[#1f1f1f] px-3 flex-shrink-0',
                    effectiveCollapsed ? 'justify-center' : 'justify-between'
                )}
            >
                <Link
                    to={'/'}
                    onClick={onNavigate}
                    className={classNames(
                        'flex items-center gap-2.5 no-underline text-[#ededed] hover:text-white min-w-0',
                        effectiveCollapsed && 'justify-center'
                    )}
                    title={siteName}
                >
                    <BrandMark />
                    {!effectiveCollapsed && (
                        <span className={'text-sm font-medium tracking-tight truncate'}>{siteName}</span>
                    )}
                </Link>

                {isMobileDrawer ? (
                    <button
                        type={'button'}
                        onClick={onCloseMobile}
                        aria-label={t('nav.close_menu')}
                        className={
                            'p-1.5 rounded-md text-[#888888] hover:text-[#ededed] hover:bg-[#111111] transition-colors'
                        }
                    >
                        <XIcon className={'w-4 h-4'} />
                    </button>
                ) : (
                    !effectiveCollapsed && (
                        <button
                            type={'button'}
                            onClick={onToggleCollapse}
                            aria-label={t('nav.collapse_sidebar')}
                            title={t('nav.collapse_sidebar')}
                            className={
                                'p-1 rounded-md text-[#888888] hover:text-[#ededed] hover:bg-[#111111] transition-colors'
                            }
                        >
                            <ChevronLeftIcon className={'w-4 h-4 rtl-flip'} />
                        </button>
                    )
                )}
            </div>

            {!isMobileDrawer && effectiveCollapsed && (
                <div className={'px-2 pt-2.5 flex justify-center'}>
                    <button
                        type={'button'}
                        onClick={onToggleCollapse}
                        aria-label={t('nav.expand_sidebar')}
                        title={t('nav.expand_sidebar')}
                        className={
                            'w-9 h-9 flex items-center justify-center rounded-md text-[#888888] hover:text-[#ededed] hover:bg-[#111111] transition-colors'
                        }
                    >
                        <ChevronRightIcon className={'w-4 h-4 rtl-flip'} />
                    </button>
                </div>
            )}

            {/* Find Search Trigger */}
            <div
                className={classNames(
                    'pt-2.5 pb-2 flex-shrink-0',
                    effectiveCollapsed ? 'px-2 flex justify-center' : 'px-2.5'
                )}
            >
                <button
                    type={'button'}
                    onClick={onOpenSearch}
                    title={effectiveCollapsed ? `${t('nav.find')} (${shortcutLabel})` : undefined}
                    aria-label={t('nav.find')}
                    className={classNames(
                        'flex items-center rounded-full border border-white/10 bg-white/5 text-[#a1a1aa] hover:text-white hover:bg-white/10 transition-colors duration-150 text-sm',
                        effectiveCollapsed ? 'w-9 h-9 justify-center' : 'w-full justify-between px-3 py-1.5'
                    )}
                >
                    {effectiveCollapsed ? (
                        <SearchIcon className={'w-4 h-4 flex-shrink-0'} />
                    ) : (
                        <>
                            <span className={'flex items-center gap-2 min-w-0'}>
                                <SearchIcon className={'w-4 h-4 flex-shrink-0'} />
                                <span className={'truncate'}>{t('nav.find')}</span>
                            </span>
                            <kbd
                                dir={'ltr'}
                                className={
                                    'inline-flex items-center justify-center h-5 px-2 text-[11px] font-mono text-[#a1a1aa] bg-white/5 border border-white/10 rounded-full whitespace-nowrap'
                                }
                            >
                                {shortcutLabel}
                            </kbd>
                        </>
                    )}
                </button>
            </div>

            {/* Scrollable Navigation Sections */}
            <SidebarNav
                className={classNames('flex-1 overflow-y-auto pb-4 space-y-1', effectiveCollapsed ? 'px-2' : 'px-2.5')}
                aria-label={'Primary Navigation'}
            >
                {/* Client Dashboard */}
                <div className={'space-y-0.5 pt-1'}>
                    {!effectiveCollapsed && (
                        <div
                            className={
                                'px-2.5 pb-1 text-[11px] font-medium uppercase tracking-wider text-[#666666] text-start'
                            }
                        >
                            {t('nav.client')}
                        </div>
                    )}
                    <SidebarNavItem
                        to={'/'}
                        label={t('nav.servers')}
                        icon={ViewGridIcon}
                        exact
                        collapsed={effectiveCollapsed}
                        onNavigate={onNavigate}
                    />
                </div>

                {/* Active Server Section (only mounted when inside ServerContext.Provider) */}
                {resolvedContext === 'server' && (
                    <ServerSidebarSection
                        collapsed={effectiveCollapsed}
                        rootAdmin={rootAdmin}
                        onNavigate={onNavigate}
                    />
                )}

                {/* Account Section */}
                <div>
                    <SectionHeader
                        label={t('nav.account')}
                        expanded={accountOpen}
                        onToggle={() => setAccountOpen((v) => !v)}
                        collapsed={effectiveCollapsed}
                    />
                    {(accountOpen || effectiveCollapsed) && (
                        <div className={'space-y-0.5'}>
                            {routes.account
                                .filter((route) => !!route.name)
                                .map((route) => {
                                    const Icon = ACCOUNT_ICON_MAP[route.path] || UserCircleIcon;
                                    const labelKey = ACCOUNT_LABEL_KEY_MAP[route.path];
                                    const label = labelKey ? t(labelKey, { defaultValue: route.name! }) : route.name!;
                                    const to =
                                        `/account/${route.path}`.replace(/\/+/g, '/').replace(/\/$/, '') || '/account';
                                    return (
                                        <SidebarNavItem
                                            key={route.path}
                                            to={to}
                                            label={label}
                                            icon={Icon}
                                            exact={route.exact}
                                            collapsed={effectiveCollapsed}
                                            onNavigate={onNavigate}
                                        />
                                    );
                                })}
                        </div>
                    )}
                </div>

                {/* Admin Section (rootAdmin only) */}
                {rootAdmin && (
                    <div>
                        <SectionHeader
                            label={t('nav.administration')}
                            expanded={adminOpen}
                            onToggle={() => setAdminOpen((v) => !v)}
                            collapsed={effectiveCollapsed}
                        />
                        {(adminOpen || effectiveCollapsed) && (
                            <div className={'space-y-0.5'}>
                                {ADMIN_NAV_ITEMS.map((item) => (
                                    <SidebarNavItem
                                        key={item.to}
                                        to={item.to}
                                        label={t(item.labelKey, { defaultValue: item.fallbackLabel })}
                                        icon={item.icon}
                                        exact={item.exact}
                                        collapsed={effectiveCollapsed}
                                        onNavigate={onNavigate}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </SidebarNav>

            {/* Compact Language Switcher (expanded only) + User / Sign Out Footer */}
            <div className={'border-t border-[#1f1f1f] p-2.5 flex-shrink-0 bg-[#000000] space-y-2'}>
                {!effectiveCollapsed && <LanguageSwitcher compact fullWidth align={'start'} />}

                <div
                    className={classNames(
                        'flex items-center gap-2.5',
                        effectiveCollapsed ? 'flex-col justify-center gap-2' : 'justify-between'
                    )}
                >
                    <Link
                        to={'/account'}
                        onClick={onNavigate}
                        className={classNames(
                            'flex items-center gap-2.5 min-w-0 rounded-md p-1 hover:bg-[#111111] transition-colors no-underline text-start',
                            effectiveCollapsed ? 'justify-center' : 'flex-1'
                        )}
                        title={user ? `${user.username} (${user.email})` : t('nav.account')}
                    >
                        <span className={'w-6 h-6 flex-shrink-0 rounded-full overflow-hidden border border-[#262626]'}>
                            <Avatar.User size={24} />
                        </span>
                        {!effectiveCollapsed && (
                            <div className={'min-w-0 flex-1 text-start'}>
                                <div className={'text-xs font-medium text-[#ededed] truncate text-start'}>
                                    <span dir={'ltr'} className={'inline-block max-w-full truncate align-bottom'}>
                                        {user?.username || t('common.user')}
                                    </span>
                                </div>
                                <div className={'text-[11px] text-[#888888] truncate text-start'}>
                                    <span dir={'ltr'} className={'inline-block max-w-full truncate align-bottom'}>
                                        {user?.email || ''}
                                    </span>
                                </div>
                            </div>
                        )}
                    </Link>
                    <button
                        type={'button'}
                        onClick={onTriggerLogout}
                        disabled={isLoggingOut}
                        title={t('nav.sign_out')}
                        aria-label={t('nav.sign_out')}
                        className={
                            'p-1.5 rounded-md text-[#888888] hover:text-[#ededed] hover:bg-[#111111] transition-colors disabled:opacity-50 flex-shrink-0'
                        }
                    >
                        <LogoutIcon className={'w-4 h-4 rtl-flip'} />
                    </button>
                </div>
            </div>
        </aside>
    );
};

export default UnifiedSidebar;
