import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import VariableBox from '@/components/server/startup/VariableBox';
import ServerContentBlock from '@/components/elements/ServerContentBlock';
import getServerStartup from '@/api/swr/getServerStartup';
import Spinner from '@/components/elements/Spinner';
import { ServerError } from '@/components/elements/ScreenBlock';
import { httpErrorToHuman } from '@/api/http';
import { ServerContext } from '@/state/server';
import { useDeepCompareEffect } from '@/plugins/useDeepCompareEffect';
import isEqual from 'react-fast-compare';
import setSelectedDockerImage from '@/api/server/setSelectedDockerImage';
import InputSpinner from '@/components/elements/InputSpinner';
import useFlash from '@/plugins/useFlash';
import { AdminInput, AdminPanel, AdminSelect } from '@/components/admin/AdminElements';

const StartupContainer = () => {
    const { t } = useTranslation('ui');
    const [loading, setLoading] = useState(false);
    const { clearFlashes, clearAndAddHttpError } = useFlash();

    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const variables = ServerContext.useStoreState(
        ({ server }) => ({
            variables: server.data!.variables,
            invocation: server.data!.invocation,
            dockerImage: server.data!.dockerImage,
        }),
        isEqual
    );

    const { data, error, isValidating, mutate } = getServerStartup(uuid, {
        ...variables,
        dockerImages: { [variables.dockerImage]: variables.dockerImage },
    });

    const setServerFromState = ServerContext.useStoreActions((actions) => actions.server.setServerFromState);
    const isCustomImage =
        data &&
        !Object.values(data.dockerImages)
            .map((v) => v.toLowerCase())
            .includes(variables.dockerImage.toLowerCase());

    useEffect(() => {
        mutate();
    }, []);

    useDeepCompareEffect(() => {
        if (!data) return;

        setServerFromState((s) => ({
            ...s,
            invocation: data.invocation,
            variables: data.variables,
        }));
    }, [data]);

    const updateSelectedDockerImage = useCallback(
        (image: string) => {
            setLoading(true);
            clearFlashes('startup:image');

            setSelectedDockerImage(uuid, image)
                .then(() => setServerFromState((s) => ({ ...s, dockerImage: image })))
                .catch((error) => {
                    console.error(error);
                    clearAndAddHttpError({ key: 'startup:image', error });
                })
                .then(() => setLoading(false));
        },
        [uuid]
    );

    return !data ? (
        !error || (error && isValidating) ? (
            <Spinner centered size={Spinner.Size.LARGE} />
        ) : (
            <ServerError title={'Oops!'} message={httpErrorToHuman(error)} onRetry={() => mutate()} />
        )
    ) : (
        <ServerContentBlock title={t('server.startup.title', 'Startup')} showFlashKey={'startup:image'}>
            <div className={'border-b border-[#1f1f1f] pb-5 mb-6'}>
                <h1 className={'text-2xl font-semibold tracking-tight text-[#ededed]'}>
                    {t('server.startup.title', 'Startup')}
                </h1>
                <p className={'mt-1 text-sm text-[#888888]'}>
                    {t('server.startup.subtitle', 'Inspect startup command, Docker image, and environment variables.')}
                </p>
            </div>

            <div className={'grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8'}>
                <AdminPanel title={t('server.startup.startup_command', 'Startup Command')} className={'lg:col-span-2'}>
                    <div
                        dir={'ltr'}
                        className={
                            'rounded-lg bg-white/[0.04] border border-white/10 px-4 py-3 font-mono text-sm text-[#ededed] break-all'
                        }
                    >
                        {data.invocation}
                    </div>
                </AdminPanel>

                <AdminPanel title={t('server.startup.docker_image', 'Docker Image')}>
                    {Object.keys(data.dockerImages).length > 1 && !isCustomImage ? (
                        <div className={'space-y-2.5'}>
                            <InputSpinner visible={loading}>
                                <AdminSelect
                                    disabled={Object.keys(data.dockerImages).length < 2}
                                    value={variables.dockerImage}
                                    onValueChange={updateSelectedDockerImage}
                                >
                                    {Object.keys(data.dockerImages).map((key) => (
                                        <option key={data.dockerImages[key]} value={data.dockerImages[key]}>
                                            {key}
                                        </option>
                                    ))}
                                </AdminSelect>
                            </InputSpinner>
                        </div>
                    ) : (
                        <div className={'space-y-2.5'}>
                            <AdminInput
                                dir={'ltr'}
                                disabled
                                readOnly
                                value={variables.dockerImage}
                                className={'font-mono'}
                            />
                            {isCustomImage && (
                                <p className={'text-sm text-[#888888]'}>
                                    This server&apos;s Docker image was set by an administrator and cannot be changed
                                    here.
                                </p>
                            )}
                        </div>
                    )}
                </AdminPanel>
            </div>

            <div className={'mb-4'}>
                <h2 className={'text-base font-medium text-[#ededed]'}>{t('server.startup.variables', 'Variables')}</h2>
            </div>
            {data.variables.length === 0 ? (
                <div
                    className={
                        'bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl py-10 px-5 text-center text-sm text-[#888888]'
                    }
                >
                    {t('server.startup.no_variables', 'This server has no configurable environment variables.')}
                </div>
            ) : (
                <div className={'grid gap-6 md:grid-cols-2'}>
                    {data.variables.map((variable) => (
                        <VariableBox key={variable.envVariable} variable={variable} />
                    ))}
                </div>
            )}
        </ServerContentBlock>
    );
};

export default StartupContainer;
