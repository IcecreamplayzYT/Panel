import React from 'react';
import { Route, Switch } from 'react-router-dom';
import { useLocation } from 'react-router';
import DashboardContainer from '@/components/dashboard/DashboardContainer';
import { NotFound } from '@/components/elements/ScreenBlock';
import Spinner from '@/components/elements/Spinner';
import AppShell from '@/components/layout/AppShell';
import { TabTransition } from '@/components/elements/motion';
import routes from '@/routers/routes';

export default () => {
    const location = useLocation();

    return (
        <AppShell context={'client'}>
            <React.Suspense fallback={<Spinner centered />}>
                <TabTransition transitionKey={location.pathname}>
                    <Switch location={location}>
                        <Route path={'/'} exact>
                            <DashboardContainer />
                        </Route>
                        {routes.account.map(({ path, component: Component }) => (
                            <Route key={path} path={`/account/${path}`.replace('//', '/')} exact>
                                <Component />
                            </Route>
                        ))}
                        <Route path={'*'}>
                            <NotFound />
                        </Route>
                    </Switch>
                </TabTransition>
            </React.Suspense>
        </AppShell>
    );
};
