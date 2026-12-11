import React, { lazy } from 'react';
import { Route, Switch, useLocation } from 'react-router-dom';
import AppShell from '@/components/layout/AppShell';
import { PageTransition } from '@/components/elements/motion';
import Spinner from '@/components/elements/Spinner';
import { NotFound } from '@/components/elements/ScreenBlock';

const AdminOverviewContainer = lazy(
    () => import(/* webpackChunkName: "admin-overview" */ '@/components/admin/AdminOverviewContainer')
);
const SettingsContainer = lazy(
    () => import(/* webpackChunkName: "admin-settings" */ '@/components/admin/settings/SettingsContainer')
);
const ApiKeyListContainer = lazy(
    () => import(/* webpackChunkName: "admin-api" */ '@/components/admin/api/ApiKeyListContainer')
);
const LocationListContainer = lazy(
    () => import(/* webpackChunkName: "admin-locations" */ '@/components/admin/locations/LocationListContainer')
);
const LocationViewContainer = lazy(
    () => import(/* webpackChunkName: "admin-locations-view" */ '@/components/admin/locations/LocationViewContainer')
);
const DatabaseHostListContainer = lazy(
    () => import(/* webpackChunkName: "admin-databases" */ '@/components/admin/databases/DatabaseHostListContainer')
);
const DatabaseHostViewContainer = lazy(
    () =>
        import(/* webpackChunkName: "admin-databases-view" */ '@/components/admin/databases/DatabaseHostViewContainer')
);
const UserListContainer = lazy(
    () => import(/* webpackChunkName: "admin-users" */ '@/components/admin/users/UserListContainer')
);
const UserViewContainer = lazy(
    () => import(/* webpackChunkName: "admin-users-view" */ '@/components/admin/users/UserViewContainer')
);
const MountListContainer = lazy(
    () => import(/* webpackChunkName: "admin-mounts" */ '@/components/admin/mounts/MountListContainer')
);
const MountViewContainer = lazy(
    () => import(/* webpackChunkName: "admin-mounts-view" */ '@/components/admin/mounts/MountViewContainer')
);

// Infrastructure Admin sections owned by @admin-infra-ui
const NodeList = lazy(() => import(/* webpackChunkName: "admin-nodes" */ '@/components/admin/nodes/NodeList'));
const NodeView = lazy(() => import(/* webpackChunkName: "admin-nodes-view" */ '@/components/admin/nodes/NodeView'));

const ServerList = lazy(() => import(/* webpackChunkName: "admin-servers" */ '@/components/admin/servers/ServerList'));
const ServerView = lazy(
    () => import(/* webpackChunkName: "admin-servers-view" */ '@/components/admin/servers/ServerView')
);

const NestList = lazy(() => import(/* webpackChunkName: "admin-nests" */ '@/components/admin/nests/NestList'));
const NestView = lazy(() => import(/* webpackChunkName: "admin-nests-view" */ '@/components/admin/nests/NestView'));
const EggView = lazy(() => import(/* webpackChunkName: "admin-egg-view" */ '@/components/admin/nests/EggView'));

function getAdminTransitionKey(pathname: string): string {
    if (pathname.startsWith('/admin/settings')) return '/admin/settings';
    const nodeMatch = pathname.match(/^\/admin\/nodes\/view\/(\d+)/);
    if (nodeMatch) return `/admin/nodes/view/${nodeMatch[1]}`;
    const serverMatch = pathname.match(/^\/admin\/servers\/view\/(\d+)/);
    if (serverMatch) return `/admin/servers/view/${serverMatch[1]}`;
    const eggMatch = pathname.match(/^\/admin\/nests\/egg\/(\d+)/);
    if (eggMatch) return `/admin/nests/egg/${eggMatch[1]}`;
    if (pathname === '/admin/api/new') return '/admin/api';
    if (pathname === '/admin/users/new') return '/admin/users';
    if (pathname === '/admin/nodes/new') return '/admin/nodes';
    if (pathname === '/admin/servers/new') return '/admin/servers';
    if (pathname === '/admin/nests/new') return '/admin/nests';
    return pathname;
}

export default () => {
    const location = useLocation();
    const transitionKey = getAdminTransitionKey(location.pathname);

    return (
        <AppShell context={'admin'}>
            <div className={'max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8'}>
                <React.Suspense fallback={<Spinner centered />}>
                    <PageTransition transitionKey={transitionKey}>
                        <Switch location={location}>
                            <Route path={'/admin'} exact component={AdminOverviewContainer} />
                            <Route path={'/admin/settings'} component={SettingsContainer} />

                            <Route path={'/admin/api'} exact component={ApiKeyListContainer} />
                            <Route path={'/admin/api/new'} exact>
                                <ApiKeyListContainer initialCreateOpen />
                            </Route>

                            <Route path={'/admin/locations'} exact component={LocationListContainer} />
                            <Route path={'/admin/locations/view/:id'} exact component={LocationViewContainer} />

                            <Route path={'/admin/databases'} exact component={DatabaseHostListContainer} />
                            <Route path={'/admin/databases/view/:id'} exact component={DatabaseHostViewContainer} />

                            <Route path={'/admin/users'} exact component={UserListContainer} />
                            <Route path={'/admin/users/new'} exact>
                                <UserListContainer initialCreateOpen />
                            </Route>
                            <Route path={'/admin/users/view/:id'} exact component={UserViewContainer} />

                            <Route path={'/admin/mounts'} exact component={MountListContainer} />
                            <Route path={'/admin/mounts/view/:id'} exact component={MountViewContainer} />

                            <Route path={'/admin/nodes'} exact component={NodeList} />
                            <Route path={'/admin/nodes/new'} exact>
                                <NodeList initialCreateOpen />
                            </Route>
                            <Route path={'/admin/nodes/view/:id'} component={NodeView} />

                            <Route path={'/admin/servers'} exact component={ServerList} />
                            <Route path={'/admin/servers/new'} exact>
                                <ServerList initialCreateOpen />
                            </Route>
                            <Route path={'/admin/servers/view/:id'} component={ServerView} />

                            <Route path={'/admin/nests'} exact component={NestList} />
                            <Route path={'/admin/nests/new'} exact>
                                <NestList initialCreateOpen />
                            </Route>
                            <Route path={'/admin/nests/view/:id'} exact component={NestView} />
                            <Route path={'/admin/nests/egg/new'} exact>
                                <NestView initialCreateOpen />
                            </Route>
                            <Route path={'/admin/nests/egg/:id'} component={EggView} />

                            <Route path={'*'}>
                                <NotFound />
                            </Route>
                        </Switch>
                    </PageTransition>
                </React.Suspense>
            </div>
        </AppShell>
    );
};
