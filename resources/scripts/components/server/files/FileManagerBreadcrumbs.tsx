import React, { useEffect, useState } from 'react';
import { ServerContext } from '@/state/server';
import { NavLink, useLocation } from 'react-router-dom';
import { encodePathSegments, hashToPath } from '@/helpers';

interface Props {
    renderLeft?: JSX.Element;
    withinFileEditor?: boolean;
    isNewFile?: boolean;
}

export default ({ renderLeft, withinFileEditor, isNewFile }: Props) => {
    const [file, setFile] = useState<string | null>(null);
    const id = ServerContext.useStoreState((state) => state.server.data!.id);
    const directory = ServerContext.useStoreState((state) => state.files.directory);
    const { hash } = useLocation();

    useEffect(() => {
        const path = hashToPath(hash);
        if (withinFileEditor && !isNewFile) {
            const name = path.split('/').pop() || null;
            setFile(name);
        }
    }, [withinFileEditor, isNewFile, hash]);

    const breadcrumbs = (): { name: string; path?: string }[] =>
        directory
            .split('/')
            .filter((dir) => !!dir)
            .map((dir, index, dirs) => {
                if (!withinFileEditor && index === dirs.length - 1) {
                    return { name: dir };
                }
                return { name: dir, path: `/${dirs.slice(0, index + 1).join('/')}` };
            });

    return (
        <nav
            aria-label={'Directory path'}
            dir={'ltr'}
            className={'flex items-center flex-wrap gap-1 text-sm text-[#666666]'}
        >
            {renderLeft}
            <span>/</span>
            <span className={'px-1 text-[#888888]'}>home</span>
            <span>/</span>
            <NavLink to={`/server/${id}/files`} className={'px-1 text-[#ededed] no-underline hover:underline'}>
                container
            </NavLink>
            <span>/</span>
            {breadcrumbs().map((crumb, index) =>
                crumb.path ? (
                    <React.Fragment key={index}>
                        <NavLink
                            to={`/server/${id}/files#${encodePathSegments(crumb.path)}`}
                            className={'px-1 text-[#ededed] no-underline hover:underline'}
                        >
                            {crumb.name}
                        </NavLink>
                        <span>/</span>
                    </React.Fragment>
                ) : (
                    <span key={index} className={'px-1 text-[#ededed] font-medium'}>
                        {crumb.name}
                    </span>
                )
            )}
            {file && <span className={'px-1 text-[#ededed] font-medium'}>{file}</span>}
        </nav>
    );
};
