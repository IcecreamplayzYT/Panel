import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { useHistory } from 'react-router-dom';
import { Actions, useStoreActions, useStoreState } from 'easy-peasy';
import { useTranslation } from 'react-i18next';
import debounce from 'debounce';
import {
    ChevronRightIcon,
    ChipIcon,
    CogIcon,
    CollectionIcon,
    CubeIcon,
    DatabaseIcon,
    DocumentTextIcon,
    KeyIcon,
    LocationMarkerIcon,
    SearchIcon,
    ServerIcon,
    ShieldCheckIcon,
    UserCircleIcon,
    UsersIcon,
    ViewGridIcon,
} from '@heroicons/react/outline';
import classNames from 'classnames';
import getServers from '@/api/getServers';
import { Server } from '@/api/server/getServer';
import { ApplicationStore } from '@/state';
import { RequiredModalProps } from '@/components/elements/Modal';
import { ip } from '@/lib/formatters';
import Spinner from '@/components/elements/Spinner';

type Props = RequiredModalProps;

interface QuickJumpItem {
    id: string;
    labelKey: string;
    sectionKey: string;
    to: string;
    keywords: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

const CLIENT_QUICK_JUMPS: QuickJumpItem[] = [
    {
        id: 'client-dashboard',
        labelKey: 'dashboard.title',
        sectionKey: 'nav.client',
        to: '/',
        keywords: 'servers home dashboard',
        icon: ViewGridIcon,
    },
    {
        id: 'account-overview',
        labelKey: 'account.overview_title',
        sectionKey: 'search.account_group',
        to: '/account',
        keywords: 'profile password 2fa language',
        icon: UserCircleIcon,
    },
    {
        id: 'account-api',
        labelKey: 'nav.api_credentials',
        sectionKey: 'search.account_group',
        to: '/account/api',
        keywords: 'tokens keys api',
        icon: KeyIcon,
    },
    {
        id: 'account-ssh',
        labelKey: 'nav.ssh_keys',
        sectionKey: 'search.account_group',
        to: '/account/ssh',
        keywords: 'ssh public key',
        icon: ShieldCheckIcon,
    },
    {
        id: 'account-activity',
        labelKey: 'nav.activity',
        sectionKey: 'search.account_group',
        to: '/account/activity',
        keywords: 'audit logs activity',
        icon: DocumentTextIcon,
    },
];

const ADMIN_QUICK_JUMPS: QuickJumpItem[] = [
    {
        id: 'admin-overview',
        labelKey: 'nav.overview',
        sectionKey: 'search.admin_group',
        to: '/admin',
        keywords: 'admin dashboard stats overview',
        icon: ViewGridIcon,
    },
    {
        id: 'admin-settings',
        labelKey: 'nav.settings_nav',
        sectionKey: 'search.admin_group',
        to: '/admin/settings',
        keywords: 'mail recaptcha general settings',
        icon: CogIcon,
    },
    {
        id: 'admin-api',
        labelKey: 'nav.application_api',
        sectionKey: 'search.admin_group',
        to: '/admin/api',
        keywords: 'admin api keys',
        icon: KeyIcon,
    },
    {
        id: 'admin-locations',
        labelKey: 'nav.locations',
        sectionKey: 'search.admin_group',
        to: '/admin/locations',
        keywords: 'regions zones locations',
        icon: LocationMarkerIcon,
    },
    {
        id: 'admin-nodes',
        labelKey: 'nav.nodes',
        sectionKey: 'search.admin_group',
        to: '/admin/nodes',
        keywords: 'wings daemon allocations nodes',
        icon: ChipIcon,
    },
    {
        id: 'admin-servers',
        labelKey: 'nav.servers',
        sectionKey: 'search.admin_group',
        to: '/admin/servers',
        keywords: 'manage servers',
        icon: ServerIcon,
    },
    {
        id: 'admin-users',
        labelKey: 'nav.users',
        sectionKey: 'search.admin_group',
        to: '/admin/users',
        keywords: 'accounts members users',
        icon: UsersIcon,
    },
    {
        id: 'admin-databases',
        labelKey: 'nav.databases',
        sectionKey: 'search.admin_group',
        to: '/admin/databases',
        keywords: 'mysql mariadb databases',
        icon: DatabaseIcon,
    },
    {
        id: 'admin-nests',
        labelKey: 'nav.nests',
        sectionKey: 'search.admin_group',
        to: '/admin/nests',
        keywords: 'eggs docker images nests',
        icon: CollectionIcon,
    },
    {
        id: 'admin-mounts',
        labelKey: 'nav.mounts',
        sectionKey: 'search.admin_group',
        to: '/admin/mounts',
        keywords: 'volumes paths mounts',
        icon: CubeIcon,
    },
];

export default ({ visible, onDismissed }: Props) => {
    const { t } = useTranslation('ui');
    const history = useHistory();
    const inputRef = useRef<HTMLInputElement>(null);
    const isAdmin = useStoreState((state: ApplicationStore) => state.user.data?.rootAdmin ?? false);
    const { clearAndAddHttpError, clearFlashes } = useStoreActions(
        (actions: Actions<ApplicationStore>) => actions.flashes
    );

    const [term, setTerm] = useState('');
    const [servers, setServers] = useState<Server[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    const performSearch = useMemo(
        () =>
            debounce((query: string) => {
                clearFlashes('search');
                setIsSearching(true);
                getServers({ query, type: isAdmin ? 'admin-all' : undefined })
                    .then((res) => {
                        setServers(res.items.slice(0, 6));
                    })
                    .catch((error) => {
                        console.error(error);
                        clearAndAddHttpError({ key: 'search', error });
                    })
                    .finally(() => {
                        setIsSearching(false);
                    });
            }, 250),
        [isAdmin]
    );

    useEffect(() => {
        if (!visible) {
            setTerm('');
            setServers([]);
            setActiveIndex(0);
            setIsSearching(false);
        }
    }, [visible]);

    useEffect(() => {
        const trimmed = term.trim();
        if (trimmed.length >= 2) {
            performSearch(trimmed);
        } else {
            performSearch.clear();
            setServers([]);
            setIsSearching(false);
        }
        setActiveIndex(0);
    }, [term, performSearch]);

    const quickJumps = useMemo(() => {
        const pool = isAdmin ? [...ADMIN_QUICK_JUMPS, ...CLIENT_QUICK_JUMPS] : CLIENT_QUICK_JUMPS;
        const q = term.trim().toLowerCase();
        if (!q) {
            return pool.slice(0, isAdmin ? 8 : 5);
        }
        return pool
            .filter((item) => {
                const label = t(item.labelKey).toLowerCase();
                const section = t(item.sectionKey).toLowerCase();
                return label.includes(q) || section.includes(q) || item.keywords.toLowerCase().includes(q);
            })
            .slice(0, 6);
    }, [isAdmin, term, t]);

    const selectableItems = useMemo(() => {
        const list: Array<{ type: 'server' | 'route'; to: string; key: string }> = [];
        servers.forEach((s) => list.push({ type: 'server', to: `/server/${s.id}`, key: `srv-${s.uuid}` }));
        quickJumps.forEach((q) => list.push({ type: 'route', to: q.to, key: q.id }));
        return list;
    }, [servers, quickJumps]);

    const navigateTo = (to: string) => {
        onDismissed();
        history.push(to);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (selectableItems.length === 0) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex((prev) => (prev + 1) % selectableItems.length);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex((prev) => (prev - 1 + selectableItems.length) % selectableItems.length);
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const target = selectableItems[activeIndex];
            if (target) {
                navigateTo(target.to);
            }
        }
    };

    return (
        <Transition.Root show={visible} as={Fragment}>
            <Dialog as={'div'} className={'relative z-50'} initialFocus={inputRef} onClose={onDismissed}>
                <Transition.Child
                    as={Fragment}
                    enter={'ease-out duration-150'}
                    enterFrom={'opacity-0'}
                    enterTo={'opacity-100'}
                    leave={'ease-in duration-100'}
                    leaveFrom={'opacity-100'}
                    leaveTo={'opacity-0'}
                >
                    <div className={'fixed inset-0 bg-black/60 backdrop-blur-md transition-opacity'} />
                </Transition.Child>

                <div className={'fixed inset-0 z-10 overflow-y-auto p-4 sm:p-6 md:pt-24'}>
                    <Transition.Child
                        as={Fragment}
                        enter={'ease-out duration-150'}
                        enterFrom={'opacity-0 scale-95'}
                        enterTo={'opacity-100 scale-100'}
                        leave={'ease-in duration-100'}
                        leaveFrom={'opacity-100 scale-100'}
                        leaveTo={'opacity-0 scale-95'}
                    >
                        <Dialog.Panel
                            className={
                                'mx-auto max-w-xl rounded-2xl bg-[#121215]/85 backdrop-blur-2xl border border-white/10 shadow-2xl overflow-hidden text-white'
                            }
                        >
                            {/* Rounded Search Input Header */}
                            <div className={'p-3 border-b border-white/[0.08]'}>
                                <div className={'relative flex items-center'}>
                                    <SearchIcon
                                        style={{ insetInlineStart: '0.875rem' }}
                                        className={'pointer-events-none absolute h-4 w-4 text-[#a1a1aa]'}
                                    />
                                    <input
                                        ref={inputRef}
                                        type={'text'}
                                        value={term}
                                        onChange={(e) => setTerm(e.target.value)}
                                        onKeyDown={handleKeyDown}
                                        spellCheck={false}
                                        placeholder={t('search.placeholder')}
                                        style={{ paddingInlineStart: '2.5rem', paddingInlineEnd: '4rem' }}
                                        className={
                                            'w-full rounded-xl border-none bg-white/[0.06] py-2.5 text-sm text-white placeholder:text-white/35 focus:outline-none focus:ring-2 focus:ring-white/25 transition'
                                        }
                                    />
                                    <div
                                        style={{ insetInlineEnd: '0.75rem' }}
                                        className={'absolute flex items-center gap-2'}
                                    >
                                        {isSearching && <Spinner size={'small'} />}
                                        <kbd
                                            dir={'ltr'}
                                            className={
                                                'hidden sm:inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono text-[#a1a1aa] bg-white/5 border border-white/10 rounded-md'
                                            }
                                        >
                                            ESC
                                        </kbd>
                                    </div>
                                </div>
                            </div>

                            {/* Results Body */}
                            <div className={'max-h-[60vh] overflow-y-auto p-2 space-y-3'}>
                                {servers.length > 0 && (
                                    <div>
                                        <div
                                            className={
                                                'px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#888888] text-start'
                                            }
                                        >
                                            {t('search.servers_group')}
                                        </div>
                                        <div className={'space-y-0.5'}>
                                            {servers.map((server, idx) => {
                                                const isActive = activeIndex === idx;
                                                const defaultAlloc = server.allocations.find((a) => a.isDefault);
                                                return (
                                                    <button
                                                        key={server.uuid}
                                                        type={'button'}
                                                        onMouseEnter={() => setActiveIndex(idx)}
                                                        onClick={() => navigateTo(`/server/${server.id}`)}
                                                        className={classNames(
                                                            'w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-start transition-colors',
                                                            isActive
                                                                ? 'bg-white/10 text-white'
                                                                : 'text-[#d4d4d8] hover:bg-white/5'
                                                        )}
                                                    >
                                                        <div className={'flex items-center gap-3 min-w-0'}>
                                                            <ServerIcon
                                                                className={'w-4 h-4 text-[#a1a1aa] flex-shrink-0'}
                                                            />
                                                            <div className={'min-w-0'}>
                                                                <div className={'text-sm font-medium truncate'}>
                                                                    {server.name}
                                                                </div>
                                                                <div
                                                                    className={
                                                                        'text-xs text-[#888888] tabular-nums truncate text-start'
                                                                    }
                                                                >
                                                                    <span
                                                                        dir={'ltr'}
                                                                        className={'inline-block max-w-full truncate'}
                                                                    >
                                                                        {defaultAlloc
                                                                            ? `${
                                                                                  defaultAlloc.alias ||
                                                                                  ip(defaultAlloc.ip)
                                                                              }:${defaultAlloc.port}`
                                                                            : server.id}{' '}
                                                                        · {server.node}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <ChevronRightIcon
                                                            className={classNames(
                                                                'w-4 h-4 flex-shrink-0 transition-colors rtl-flip',
                                                                isActive ? 'text-white' : 'text-[#52525b]'
                                                            )}
                                                        />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {quickJumps.length > 0 && (
                                    <div>
                                        <div
                                            className={
                                                'px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#888888] text-start'
                                            }
                                        >
                                            {t('search.quick_links')}
                                        </div>
                                        <div className={'space-y-0.5'}>
                                            {quickJumps.map((item, idx) => {
                                                const flatIndex = servers.length + idx;
                                                const isActive = activeIndex === flatIndex;
                                                const Icon = item.icon;
                                                return (
                                                    <button
                                                        key={item.id}
                                                        type={'button'}
                                                        onMouseEnter={() => setActiveIndex(flatIndex)}
                                                        onClick={() => navigateTo(item.to)}
                                                        className={classNames(
                                                            'w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-start transition-colors',
                                                            isActive
                                                                ? 'bg-white/10 text-white'
                                                                : 'text-[#d4d4d8] hover:bg-white/5'
                                                        )}
                                                    >
                                                        <div className={'flex items-center gap-3 min-w-0'}>
                                                            <Icon className={'w-4 h-4 text-[#a1a1aa] flex-shrink-0'} />
                                                            <span className={'text-sm truncate'}>
                                                                {t(item.labelKey)}
                                                            </span>
                                                        </div>
                                                        <div className={'flex items-center gap-2 flex-shrink-0'}>
                                                            <span className={'text-xs text-[#71717a]'}>
                                                                {t(item.sectionKey)}
                                                            </span>
                                                            <ChevronRightIcon
                                                                className={classNames(
                                                                    'w-4 h-4 transition-colors rtl-flip',
                                                                    isActive ? 'text-white' : 'text-[#52525b]'
                                                                )}
                                                            />
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}

                                {term.trim().length >= 2 &&
                                    !isSearching &&
                                    servers.length === 0 &&
                                    quickJumps.length === 0 && (
                                        <div className={'py-8 text-center text-sm text-[#888888]'}>
                                            {t('search.no_results')}
                                        </div>
                                    )}
                            </div>
                        </Dialog.Panel>
                    </Transition.Child>
                </div>
            </Dialog>
        </Transition.Root>
    );
};
